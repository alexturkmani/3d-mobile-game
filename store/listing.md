# Play Store listing draft

**App name:** Quayfall

**Short description (80 characters max):**
One-thumb 3D shooter. Clear a wave, earn a better gun, beat the boss.

**Full description:**
Hold a rain-soaked dock or a snowbound fuel depot against wave after wave of raiders, using one thumb.

Drag to move and turn. Line up a target and your soldier opens fire. Flick to dodge, and time it well to slow the fight and score big.

- Two maps: The Quay at dusk, and Frostline under the northern lights
- A better gun after every wave: 12 weapons, from pistol to minigun
- Pick one of three upgrades between waves and build a different soldier each run
- A boss every five waves
- Bombers, snipers and armored heavies that each need a different answer
- Permanent upgrades, missions, ranks and outfits
- A new daily run every day, with the same waves for everyone, to compare with friends
- Online leaderboards for each map and for today's run (leave this line out while `online/config.json` is empty)
- A retro rock soundtrack that builds with the fight
- Plays offline. No adverts, no purchases, no account

**Category:** Action
**Tags to consider:** Shooter, Roguelike, Offline, Single player

## Files here
- `icon-512.png`: app icon
- `feature-1024x500.png`: feature graphic
- `screenshot-1.png` to `screenshot-5.png`: phone screenshots, 1080 x 1920

## Form answers that match the current build
- **Data safety, online scores off** (`online/config.json` empty): no data collected, no data shared.
- **Data safety, online scores on:** check these against the form's own wording. Data collected: yes. "App activity: other actions" (scores) and "Device or other IDs" (the random player ID), both optional, for app functionality. Encrypted in transit: yes. Users can delete it: yes, in the game.
- **Ads:** none. **In-app purchases:** none.
- **Content rating questionnaire:** realistic-style gun violence against human characters, no blood or gore, no gambling, no user interaction. With online scores on, players see each other's generated callsigns and scores but cannot write to each other.
- **Privacy policy:** the score server's address followed by `/privacy`. The text is at the end of `online/worker.js`.
