# Safety check

Last run on 2026-12-25 with Electron 45.8.2 on Windows 11, using practice folders in place of the real Desktop and Downloads.

| Check | How | Result |
|---|---|---|
| Code that deletes, moves or runs things | Searched all app code in `episode1` | None |
| Code that writes to disk | Same search | One line, in `save-image.js`. Runs only after you press `Save image` and pick a place |
| Saving over an existing file | Replaced the save dialog's answer in a test | Refused, file untouched |
| Cancelling, a missing folder, a name that isn't `.png` | Same | Nothing written |
| File functions really used | Watched the running app | Listing folders, reading sizes and dates, loading the app's own screens |
| Network connections | Checked 68 times over 17 seconds | 0 |
| Attempts to connect | Chromium's own network log | 0 |
| Airplane mode | Used by hand: permission, verdict, saving the picture, closing | Works the same |
| Files before and after | Compared number, size and dates of the practice files | Identical |
| Before permission | Times a folder was looked at | 0 |
| A folder that wasn't ticked | Allowed only `Desktop`, counted looks at `Downloads` | 0 |
| Subfolders | Times one was entered | 0 |
| After closing | Processes left | 0 |
| Files Electron leaves behind | Looked after closing | 34 files, about 0.1 MB |

Airplane mode was tested by hand with the v1.0.0 download itself, built by GitHub Actions. Its VirusTotal result on 2026-12-25 was [0 of 64](https://www.virustotal.com/gui/file/2d5538a4bbb4b18bc6ab9a5920d7e15e5257c168587ced100116196646827126).

## Found and fixed along the way

1. Chromium looked for a proxy on the local network at every start. Turned off with `no-proxy-server`.
2. About 5 MB of graphics cache piled up on disk. Turned off graphics acceleration and its cache.

## What Electron leaves behind

- Where: `%APPDATA%\YOUR COMPUTER IS SUING YOU`
- What: empty databases and settings files the engine makes when it starts.
- No counts and no file names. Three log files contain the path of this folder, which includes your Windows user name. They stay on your computer.
- Blocking these files completely stopped the app from closing properly. Deleting them on exit would need code that deletes files, and this app has none.

## Run the tests

`node --test tools/evidence.test.mjs`
