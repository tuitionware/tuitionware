# TUITIONWARE

Dumb apps, made by a student, until tuition and ramen are paid for.

## Episode 1: YOUR COMPUTER IS SUING YOU

Your computer takes you to court. With evidence.

A judge sleeps in the corner of your screen. When your files pile up, he wakes up, says one thing about it, and goes back to sleep. If it gets bad enough, he loses his wig.

### Run it (Windows)

1. Download the zip from Releases.
2. Right-click it and choose **Extract All**.
3. Open the folder and run `YOUR COMPUTER IS SUING YOU.exe`.

Nothing gets installed. To remove the app, delete the folder.

Windows may show a warning because I'm a solo student developer and the app is new. Don't take my word for it: the source code is right here, and every release comes with a checksum.

### What this app does NOT do

- It never goes online. Try it in airplane mode.
- It never deletes, moves, changes or opens your files.
- It counts files on your Desktop and in Downloads, only if you say yes. Names, sizes and dates only.
- It doesn't start by itself. Close it and it's gone.
- It never saves what it counts. The engine it runs on (Electron) leaves about 0.1 MB of settings files in `%APPDATA%\YOUR COMPUTER IS SUING YOU`. Close the app and delete that folder any time.

The only file the app writes itself is the picture you get when you press **Save image** and choose where to put it.

### Check it yourself

- `episode1/evidence.js` is the only file that looks at your folders.
- `episode1/save-image.js` is the only file that writes anything.
- The download is built by GitHub Actions from this code: see `.github/workflows/release.yml`.
- Compare the checksum in PowerShell: `Get-FileHash .\your-computer-is-suing-you-1.0.0-windows.zip`

### Run it from source

You need [Node.js](https://nodejs.org) 22.

```
cd episode1
npm ci
npm start
```

### Using this code

Copy it, change it, build something dumber with it. Just say where it came from: keep the copyright line and the license text from [LICENSE](LICENSE) in your copy. That's the MIT License, and that's the one rule.

The video is made from the real app and a few pretend files: see `tools/video`. Its music is a public domain recording, not part of the MIT License: "In the Hall of the Mountain King" by Edvard Grieg, performed by the Czech National Symphony Orchestra for [Musopen](https://commons.wikimedia.org/wiki/File:Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg).

Made with help from Claude.

Parody. Not a real court. Your computer still loves you.
