# Blackwater Quay

One-thumb, portrait 3D third-person tactical shooter in a single file, `index.html`.
Everything except Three.js (r170, from jsDelivr) is generated at load: textures, models, sky, audio.

Run it by opening `index.html`, or serve the folder and open it on a phone:

    python3 -m http.server 8000

| | Phone | Desktop |
|---|---|---|
| Move | Drag anywhere in the lower two thirds | WASD / arrows |
| Aim and fire | Automatic | Automatic; hold left mouse to fire at the cursor |
| Dodge | Double-tap or flick | Space / Shift |
| Turn camera | Follows movement and target | Q / E, or right-drag |
| Reload / pause | Automatic | R / Esc |

Add `#debug` to the URL for frame rate, draw calls and quality level.
`#debugq0` to `#debugq4` pins the quality level (0 is highest); otherwise it adapts to the device.
