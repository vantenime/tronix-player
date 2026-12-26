# BUTR Music Player

An offline Android music player with a monochrome, frosted-glass interface and a choice of accent colours.

## Features
- Library: songs, albums, artists, playlists, genres and folders, with sorting and search
- Home: continue listening, recently played, favourites, albums, playlists, recently added, artists
- Now Playing: cover or vinyl artwork, swipe gestures, seek, shuffle, repeat, favourite
- Queue: previously played, now playing, drag to reorder, remove, reset order
- Playlists: create, rename, delete, add several songs at once (press and hold)
- Five-band equalizer with presets, sleep timer
- Voice note filter (by folder, name or length) with review
- Background playback, media notification, three home screen widgets
- Dark, light or system theme; portrait and landscape; accent colour
- No internet permission

## Install
Open the **Actions** tab, pick the newest successful run and download **butr-apk**. Unzip it and open the APK on the phone (Android 10 or newer), then allow access to your music.

## Project layout
| Path | Contents |
| --- | --- |
| `web/css` | Design tokens and styles |
| `web/js` | Interface: screens, components, navigation, state |
| `web/build.py` | Joins them into `app/src/main/assets/index.html` |
| `app/src/main/java/com/butr/music` | Playback, library, notification and widgets |
| `test/ui-test.js` | Drives every screen in a desktop browser |

## Develop
    python3 web/build.py preview.html    # opens in any browser with sample music and no sound
    node test/ui-test.js preview.html shots

## Signing
`app/butr-test.keystore` (password `android`) is a public test key so that test builds can update each other. Do not use it for a store release; create a private key first.

Playback code is adapted from Tronix Music Player by the same owner.
