# Quayfall

One-thumb, portrait 3D third-person tactical shooter in a single file, `index.html`.
Three.js (r170) comes from jsDelivr. The character bodies are embedded; their gear, the music, sounds and both
maps are generated at load.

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

The pause menu has restart, aim assist (light or medium), sound, music and vibration.

## How a run works

Clear a wave, get the next gun, pick one of three field upgrades, repeat. A boss arrives every fifth wave.
Scrap from each run buys permanent upgrades in the armory. The daily run gives everyone the same waves,
upgrade offers and twist, with permanent upgrades switched off.

Tuning lives in tables in `index.html`: `WEAPONS`, `STATS` (enemies), `UPGRADES`, `PERKS`, `TWISTS`,
`MISSIONS`, `OUTFITS` and `ASSIST` (aim help).

## Maps

`MAPS` lists them, `THEME` sets light and fog, and `buildQuay` / `buildFrost` lay them out. `setMap(id)` swaps the arena and
refills collision, lamps, paths and cover. The daily run picks its map from the date.

## Online leaderboard

Off until you connect a score server. Until then the Scores screen shows the best runs on the device. The server is
`online/worker.js`, a Cloudflare Worker with a D1 database. Cloudflare's free plan is enough to start.

In the Cloudflare dashboard, which also works on a phone:

1. Create a free account at cloudflare.com and open **Workers & Pages**.
2. Under **D1 SQL Database**, create a database called `quayfall-scores`.
3. Create a Worker called `quayfall-scores` from the Hello World template. Choose **Edit code**, replace everything with
   `online/worker.js`, and deploy.
4. In the Worker's **Settings > Bindings**, add a D1 database with the variable name `DB`, choose `quayfall-scores`, and deploy.
5. Open the Worker's address. It should say "Quayfall scores are up."
6. Put that address in `online/config.json` (`https://quayfall-scores.yourname.workers.dev`) and rebuild the app.

Or, on a computer, run `npx wrangler deploy` inside `online/`; it creates the database too.

There is no key. Players join by choice, get a generated callsign, and can delete their scores in the game. Scores made
offline are sent later. The server rejects impossible scores, but the game runs on the player's phone, so a determined cheat
can still post a believable false one. Delete it in the D1 console.

## Music and training

Music is played live by `music`: the rock soundtrack from the riffs in `ROCK`, the synth one from the chords in `SONGS`. Layers
come in as the fight heats up. The Music setting switches between Rock, Synth and Off. The first run opens
with the lessons in `LESSONS`. They can be replayed from Settings. While `#debug` is on, add `train` to see them.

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

The character bodies are adapted from "Military Male 03", "Police Male 02" and "Delivery Male 01" in the Microsoft Rocketbox
avatar library (MIT License, text in `licenses/`): insignia removed, simplified, re-posed and re-weighted for this game's
skeleton.

Store text and artwork are in `store/`. The score server serves the privacy policy at `/privacy`.

Add `#debug` to the URL for frame rate, draw calls and quality level.
`#debugq0` to `#debugq4` pins the quality level (0 is highest); otherwise it adapts to the device.
