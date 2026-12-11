# Salem 3D Walk — desktop app (Windows `.exe`)

The desktop app is a thin [Electron](https://www.electronjs.org/) shell around the same web build in `dist/3d`.
It serves the game and its GIS cells from its own files under a private `salem://app/` address. So it needs
no web server and no internet, keeps the saved quality and game clock between runs, and uses the desktop GPU
(discrete GPU preferred, GPU blocklist ignored, no throttling in the background).

The game code stays in `dist/`. Do not fork it here: anything that works in the browser works in the app.

## Build

```bash
cd desktop
npm install
node build.mjs win32 x64      # out/Salem 3D Walk-win32-x64/Salem3DWalk.exe + out/Salem-3D-Walk-Windows-x64.zip
node build.mjs linux x64      # a Linux copy, for testing the shell in a cloud session
npm start                     # stage and run unpacked with the local Electron
```

Windows builds work from Linux or macOS. The packager writes the `.exe` icon (`icon.ico`) and version info
itself, so no Wine is needed. `out/` and `node_modules/` are not committed. Each build writes `BUILD.txt`
inside the app with the game commit it was built from.

## Shell behaviour (`main.js`)

- Opens maximised. F11 or the game's own F key toggles full screen; Ctrl+R reloads.
- Only `salem://app/` pages load in the window. `https://` links open in the normal browser.
- One window at a time: starting the `.exe` again focuses the running one.

## Not done yet

- The `.exe` is not code-signed, so Windows SmartScreen asks once ("More info" → "Run anyway").
- No installer or auto-update: the zip is unpacked and run in place.
- WebGPU is not enabled. The renderer is WebGL2 (three.js r180), as in the browser.
