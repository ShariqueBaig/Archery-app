SteadyShot — Quick web tester

This small single-file web app (index.html) implements the three modes so you can test on your phone without Expo.

How to open locally on your phone (fastest):

1. Start a simple static server from the project folder. From cmd.exe run:

```cmd
cd "c:\Users\admin\OneDrive - Institute of Business Administration\Desktop\Sharique\Archery app\web"

:: if you have npm, install a tiny static server once (or use npx):
npm install -g serve

:: serve the folder (default port 3000)
serve -s . -l 3000
```

Or using npx (no global install):

```cmd
npx serve -s . -l 3000
```

2. Find your PC's local IP address (Windows cmd):

```cmd
ipconfig
```

Look for the IPv4 address on the Wi‑Fi/Ethernet adapter (e.g., 192.168.1.42).

3. On your phone open the browser and go to:

http://<PC_IP>:3000

Example: http://192.168.1.42:3000

4. Add to home screen (optional):

- Android Chrome: Menu -> Add to Home screen.
- iOS Safari: Share -> Add to Home Screen.

Notes & limitations:

- Vibration: uses navigator.vibrate; it works on most Android browsers, not always on iOS Safari.
- Sound: uses WebAudio; some browsers block autoplay until a user gesture is detected — tap the page if you don't hear beeps.
- Background timing: browsers may throttle timers in background tabs. For best results keep the screen on and app in the foreground during timed holds.

If you want, I can:

- Start the static server here and paste the accessible local URL (if your network allows it).
- Add a simple manifest/service-worker to make it a PWA for installing to home screen.
- Convert this into a small React app or host it for you (GitHub Pages / Netlify).

I added PWA support (manifest + service worker), a settings panel (sound / vibrate / keep-screen-awake), tap debounce, and local session history stored in localStorage. Use the settings button (⚙️) in the top-right to toggle options and view history.

Which one next?
