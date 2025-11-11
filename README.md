# SteadyShot — Archery Training App (Expo Starter)

This is a minimal Expo React Native starter implementing the three modes you requested:

- Hold = Rest (default 7s/7s) with repeating cycles and reps counter
- Max Hold / Double Rest (tap to start/stop hold, then 2x rest)
- Stopwatch

Files created:

- `App.js` — main app implementing the three modes
- `package.json` — minimal Expo project manifest

How to run (Windows, cmd.exe):

1. Install Node.js and `npm` if you don't have them: https://nodejs.org/
2. Install Expo CLI globally (optional but recommended):

```cmd
npm install -g expo-cli
```

3. Install dependencies in the project folder:

```cmd
cd "c:\Users\admin\OneDrive - Institute of Business Administration\Desktop\Sharique\Archery app"
npm install
```

4. Start the app:

```cmd
npm start
```

Then open in Expo Go on your phone (scan QR) or run in an emulator.

Notes & next steps:

- This starter uses `Vibration` for cues. You can integrate `expo-av` for audio beeps and more advanced haptics.
- Timers use timestamps to be resilient to backgrounding, but OS-level sleep and background restrictions may still affect short-interval accuracy. For production, consider native background modes or platform-specific APIs.
- Want me to: add audio beeps, session history, or convert to a full project with CI/build scripts? Reply which one and I will continue.
