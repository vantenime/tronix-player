# BUTR Video Player

An offline Android video player with the same monochrome, frosted-glass design as BUTR Music Player.

## Features
- Home: continue watching, shuffle play, recently watched, favourites, folders, recently added
- Library with search, sorting, list or grid; Recent and Favourites; folders
- Press and hold to select several videos: hide, favourite, share, delete
- Private folder protected by a PIN, rename, details, Android Trash
- Player: resume, 0.25x to 8x speed, aspect ratios and zoom, subtitles (files and built-in) with size, colour,
  position and delay, audio tracks, A-B repeat, repeat and shuffle, filters, equalizer, sleep timer, bookmarks,
  queue with drag to reorder, screenshot, picture-in-picture, background audio, lock, night and mirror modes
- Gestures: brightness, volume, seek, double-tap skip, pinch to zoom, hold for 2x
- Dark, light or system theme, accent colour, three text sizes
- No internet permission

## Project layout
| Path | Contents |
| --- | --- |
| `web/css` | Design tokens and styles (shared with BUTR Music, plus `video.css`) |
| `web/js` | Interface: screens, player, gestures, state |
| `web/build.py` | Joins them into `app/src/main/assets/index.html` |
| `app/src/main/java/com/butr/video` | Playback (Media3), private folder, Android bridge |
| `test/` | Browser tests of every screen and gesture |

## Develop
    python3 web/build.py preview.html    # opens in any browser with sample videos and no sound
    node test/ui-test.js preview.html shots
    node test/gesture-test.js preview.html

## Build
Every push builds the APK with GitHub Actions (artifact `butr-video-apk`). Needs Android 10 or newer.
`app/butr-test.keystore` (password `android`) is a public test key. Do not use it for a store release.

Playback code is adapted from Tronix Video Player by the same owner.
