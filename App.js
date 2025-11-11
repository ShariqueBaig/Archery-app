import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration, SafeAreaView, Button } from 'react-native';

// Simple archery training app implementing three modes: Hold=Rest, Max Hold/Double Rest, Stopwatch

const MODES = {
  HOLD_REST: 'Hold=Rest',
  MAX_DOUBLE: 'Max Hold / Double Rest',
  STOPWATCH: 'Stopwatch',
};

export default function App() {
  const [mode, setMode] = useState(MODES.HOLD_REST);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.sidebar}>
        {Object.values(MODES).map(m => (
          <TouchableOpacity
            key={m}
            style={[styles.modeButton, mode === m && styles.modeButtonActive]}
            onPress={() => setMode(m)}
          >
            <Text style={styles.modeButtonText}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.content}>
        {mode === MODES.HOLD_REST && <HoldRest />}
        {mode === MODES.MAX_DOUBLE && <MaxHoldDouble />}
        {mode === MODES.STOPWATCH && <Stopwatch />}
      </View>
    </SafeAreaView>
  );
}

// Utility hook: accurate timer using timestamps to survive background/pauses
function useAccurateTimer() {
  const intervalRef = useRef(null);

  const startInterval = (cb, ms = 100) => {
    if (intervalRef.current) return;
    intervalRef.current = setInterval(cb, ms);
  };

  const stopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => stopInterval, []);

  return { startInterval, stopInterval };
}

function beep() {
  // Use vibration as a fallback beep for cross-platform simplicity
  Vibration.vibrate(200);
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const mm = Math.floor(s / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

function HoldRest() {
  const [holdSec, setHoldSec] = useState(7);
  const [restSec, setRestSec] = useState(7);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'hold' | 'rest' | 'idle' | 'paused'
  const [reps, setReps] = useState(0);

  const startTsRef = useRef(null);
  const remainingRef = useRef(holdSec * 1000);
  const { startInterval, stopInterval } = useAccurateTimer();
  const [, tick] = useState(0); // force update

  useEffect(() => {
    remainingRef.current = holdSec * 1000;
  }, [holdSec]);

  useEffect(() => {
    if (!running) {
      stopInterval();
      return;
    }

    startTsRef.current = Date.now();
    startInterval(() => {
      const now = Date.now();
      const elapsed = now - startTsRef.current;
      const rem = Math.max(0, remainingRef.current - elapsed);
      tick(r => r + 1);
      if (rem <= 0) {
        // phase ended
        if (phase === 'hold') {
          beep();
          // start rest
          remainingRef.current = restSec * 1000;
          startTsRef.current = Date.now();
          setPhase('rest');
        } else if (phase === 'rest') {
          beep();
          setReps(r => r + 1);
          // start hold again
          remainingRef.current = holdSec * 1000;
          startTsRef.current = Date.now();
          setPhase('hold');
        }
      }
    }, 100);

    return () => stopInterval();
  }, [running, phase]);

  const getRemaining = () => {
    if (!running || !startTsRef.current) return remainingRef.current;
    const now = Date.now();
    const elapsed = now - startTsRef.current;
    return Math.max(0, remainingRef.current - elapsed);
  };

  const onStart = () => {
    remainingRef.current = holdSec * 1000;
    startTsRef.current = Date.now();
    setPhase('hold');
    setRunning(true);
  };

  const onPause = () => {
    // capture remaining
    const rem = getRemaining();
    remainingRef.current = rem;
    setRunning(false);
    setPhase('paused');
  };

  const onResume = () => {
    startTsRef.current = Date.now();
    setRunning(true);
    // if was paused and had no phase, default to hold
    if (phase === 'paused') setPhase('hold');
  };

  const onReset = () => {
    setRunning(false);
    stopInterval();
    remainingRef.current = holdSec * 1000;
    setPhase('idle');
    setReps(0);
  };

  const rem = getRemaining();
  const remDisplay = (rem / 1000).toFixed(1);

  const bgColor = phase === 'hold' ? '#d1e7dd' : phase === 'rest' ? '#f8d7da' : '#fff';

  return (
    <View style={[styles.modeContainer, { backgroundColor: bgColor }]}>
      <Text style={styles.title}>Hold = Rest</Text>

      <View style={styles.pickersRow}>
        <View style={styles.picker}>
          <Text>Hold (s)</Text>
          <View style={styles.spinRow}>
            <Button title="-" onPress={() => setHoldSec(h => Math.max(1, h - 1))} />
            <Text style={styles.value}>{holdSec}</Text>
            <Button title="+" onPress={() => setHoldSec(h => Math.min(300, h + 1))} />
          </View>
        </View>
        <View style={styles.picker}>
          <Text>Rest (s)</Text>
          <View style={styles.spinRow}>
            <Button title="-" onPress={() => setRestSec(r => Math.max(1, r - 1))} />
            <Text style={styles.value}>{restSec}</Text>
            <Button title="+" onPress={() => setRestSec(r => Math.min(300, r + 1))} />
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.bigTap}
        onPress={() => {
          if (!running) onStart();
          else onPause();
        }}
      >
        <Text style={styles.bigTapText}>{running ? 'Tap to Pause' : 'Tap to Start'}</Text>
        <Text style={styles.timerText}>{remDisplay}s</Text>
      </TouchableOpacity>

      <View style={styles.controlsRow}>
        {phase === 'paused' && <Button title="Resume" onPress={onResume} />}
        <Button title="Reset" onPress={onReset} />
        <Text style={styles.reps}>Reps: {reps}</Text>
      </View>
    </View>
  );
}

function MaxHoldDouble() {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'holding' | 'resting' | 'idle' | 'paused'
  const [holdMs, setHoldMs] = useState(0);
  const [reps, setReps] = useState(0);

  const startTsRef = useRef(null);
  const restEndTsRef = useRef(null);
  const intervalRef = useRef(null);
  const [, tick] = useState(0);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const getElapsed = () => {
    if (!startTsRef.current) return holdMs;
    return Date.now() - startTsRef.current;
  };

  const onTap = () => {
    if (phase === 'idle') {
      // start hold
      startTsRef.current = Date.now();
      setHoldMs(0);
      setPhase('holding');
      setRunning(true);
      intervalRef.current = setInterval(() => tick(n => n + 1), 100);
    } else if (phase === 'holding') {
      // stop hold, start rest double
      const finalHold = getElapsed();
      setHoldMs(finalHold);
      // rest is 2x
      restEndTsRef.current = Date.now() + finalHold * 2;
      // clear hold timer
      if (intervalRef.current) clearInterval(intervalRef.current);
      setPhase('resting');
      // start rest interval
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        if (now >= restEndTsRef.current) {
          // rest ended
          if (intervalRef.current) clearInterval(intervalRef.current);
          beep();
          setReps(r => r + 1);
          setPhase('idle');
          setRunning(false);
        } else {
          tick(n => n + 1);
        }
      }, 100);
    }
  };

  const onPause = () => {
    if (phase === 'holding') {
      // pause holding: capture elapsed
      const elapsed = getElapsed();
      setHoldMs(elapsed);
      startTsRef.current = null;
      if (intervalRef.current) clearInterval(intervalRef.current);
      setPhase('paused');
    } else if (phase === 'resting') {
      // pause rest
      const remaining = restEndTsRef.current - Date.now();
      restEndTsRef.current = Date.now() + remaining;
      if (intervalRef.current) clearInterval(intervalRef.current);
      setPhase('paused');
    }
  };

  const onResume = () => {
    if (phase !== 'paused') return;
    if (startTsRef.current == null && holdMs > 0) {
      // resume holding: set start timestamp
      startTsRef.current = Date.now() - holdMs;
      setPhase('holding');
      intervalRef.current = setInterval(() => tick(n => n + 1), 100);
    } else if (restEndTsRef.current) {
      // resume rest: leave restEndTsRef as-is if we preserved time; restart interval
      setPhase('resting');
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        if (now >= restEndTsRef.current) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          beep();
          setReps(r => r + 1);
          setPhase('idle');
          setRunning(false);
        } else tick(n => n + 1);
      }, 100);
    }
  };

  const onReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    startTsRef.current = null;
    restEndTsRef.current = null;
    setHoldMs(0);
    setPhase('idle');
    setRunning(false);
  };

  const displayHold = phase === 'holding' ? Math.max(0, (Date.now() - startTsRef.current) / 1000).toFixed(1) : (holdMs / 1000).toFixed(1);
  const displayRestRem = phase === 'resting' && restEndTsRef.current ? Math.max(0, ((restEndTsRef.current - Date.now()) / 1000)).toFixed(1) : '0.0';

  return (
    <View style={[styles.modeContainer, { backgroundColor: phase === 'resting' ? '#f8d7da' : '#fff' }]}>
      <Text style={styles.title}>Max Hold / Double Rest</Text>

      <TouchableOpacity style={styles.bigTap} onPress={onTap} onLongPress={onPause}>
        <Text style={styles.bigTapText}>{phase === 'idle' ? 'Tap to Start Hold' : phase === 'holding' ? 'Tap to Stop (start Rest)' : phase === 'resting' ? 'Resting' : 'Paused'}</Text>
        <Text style={styles.timerText}>{phase === 'holding' ? `${displayHold}s` : phase === 'resting' ? `${displayRestRem}s` : `${(holdMs/1000).toFixed(1)}s`}</Text>
      </TouchableOpacity>

      <View style={styles.controlsRow}>
        {phase === 'paused' && <Button title="Resume" onPress={onResume} />}
        <Button title="Reset" onPress={onReset} />
        <Text style={styles.reps}>Sessions: {reps}</Text>
      </View>

    </View>
  );
}

function Stopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const onStart = () => {
    startRef.current = Date.now() - elapsed;
    intervalRef.current = setInterval(() => setElapsed(Date.now() - startRef.current), 100);
    setRunning(true);
  };
  const onStop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
  };
  const onReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setElapsed(0);
    setRunning(false);
    startRef.current = null;
  };

  return (
    <View style={styles.modeContainer}>
      <Text style={styles.title}>Stopwatch</Text>
      <View style={styles.stopwatchBox}>
        <Text style={styles.timerText}>{formatTime(elapsed)}</Text>
      </View>

      <View style={styles.controlsRow}>
        {!running ? <Button title="Start" onPress={onStart} /> : <Button title="Stop" onPress={onStop} />}
        <Button title="Reset" onPress={onReset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 160, backgroundColor: '#222', padding: 10 },
  modeButton: { padding: 10, marginVertical: 6, backgroundColor: '#444', borderRadius: 6 },
  modeButtonActive: { backgroundColor: '#0a84ff' },
  modeButtonText: { color: '#fff', fontSize: 12 },
  content: { flex: 1, padding: 12 },
  modeContainer: { flex: 1, borderRadius: 8, padding: 12 },
  title: { fontSize: 20, marginBottom: 10, fontWeight: '600' },
  pickersRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  picker: { flex: 1, alignItems: 'center' },
  spinRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  value: { marginHorizontal: 12, fontSize: 18 },
  bigTap: { flex: 1, borderRadius: 8, borderWidth: 2, borderColor: '#ccc', alignItems: 'center', justifyContent: 'center' },
  bigTapText: { fontSize: 18, marginBottom: 8 },
  timerText: { fontSize: 28, fontWeight: '700' },
  controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  reps: { fontSize: 16 },
  stopwatchBox: { alignItems: 'center', justifyContent: 'center', padding: 20, borderRadius: 8, borderWidth: 1, borderColor: '#ccc' }
});
