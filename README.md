# Blackwater Quay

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

Each wave you clear hands you the next of 12 guns, from pistol to minigun, after which they return as
stronger marks. The ladder is the `WEAPONS` table; aim help is the `ASSIST` table.

Add `#debug` to the URL for frame rate, draw calls and quality level.
`#debugq0` to `#debugq4` pins the quality level (0 is highest); otherwise it adapts to the device.
