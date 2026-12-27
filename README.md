# Quayfall

One-thumb, portrait 3D third-person tactical shooter in a single file, `index.html`.
Everything except Three.js (r170, from jsDelivr) is generated at load: textures, models, sky, audio.

Run it by opening `index.html`, or serve the folder and open it on a phone:

    python3 -m http.server 8000

| | Phone | Desktop |
|---|---|---|
| Move | Drag anywhere in the lower two thirds; a light drag turns on the spot | WASD / arrows |
| Aim | Turn toward an enemy; the gun settles and fires once they are near your sights | Mouse, or hold left button to fire freely |
| Back off while firing | Pull straight back while locked on | S |
| Dodge | Double-tap or flick | Space / Shift |
| Pause | Button, top right | Esc / P |
| Reload | Automatic | R, or automatic |

The pause menu has restart, aim assist (light or medium), sound and vibration.

## How a run works

Clear a wave, get the next gun, pick one of three field upgrades, repeat. A boss arrives every fifth wave.
Scrap from each run buys permanent upgrades in the armory. The daily run gives everyone the same waves,
upgrade offers and twist, with permanent upgrades switched off.

Tuning lives in tables in `index.html`: `WEAPONS`, `STATS` (enemies), `UPGRADES`, `PERKS`, `TWISTS`,
`MISSIONS`, `OUTFITS` and `ASSIST` (aim help).

## Android app

`index.html` is the whole game. The app wraps it with Capacitor and bundles the 3D engine so it runs offline.

```
npm install
npm run android          # builds www/ and copies it into android/
cd android && ./gradlew assembleDebug bundleRelease
```

The "Android build" workflow does the same on GitHub and attaches a test APK and an unsigned release bundle.
To sign a release, create `android/keystore.properties` with `storeFile`, `storePassword`, `keyAlias` and
`keyPassword`. Never commit it or the keystore, and keep a backup of both.
Raise `versionCode` in `android/app/build.gradle` for every upload.

Fonts (Big Shoulders Stencil and Display, Barlow Semi Condensed) are embedded in `index.html` under the SIL Open
Font License; the license texts are in `licenses/`.

Store text, artwork and the privacy policy are in `store/`.

Add `#debug` to the URL for frame rate, draw calls and quality level.
`#debugq0` to `#debugq4` pins the quality level (0 is highest); otherwise it adapts to the device.
