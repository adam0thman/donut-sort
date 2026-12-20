# Fun Games 🎈

A tiny arcade of colorful games for little kids. No ads, no tracking, no dependencies — just open and play.

**Play it:** https://adam0thman.github.io/donut-sort/

## Install on iPad

Open the play link in Safari. Tap Share → More → Add to Home Screen, enable Open as Web App and tap Add. Launch Fun Games from its icon while online and wait for **✓ Ready offline**. Repeat on each iPad. If site data is cleared, reopen online to download the games again.

Use **Check for Update** on the picker while online. The picker reloads when a new version is installed.

## Games
- **Sunny Speedway** — race 1,500 metres, collect stars and avoid cars. Hold the arrows to steer and BRAKE to slow down. On an iPad, tap Tilt, allow motion access if prompted, then hold the iPad in your normal position and tap Center.
- **Potion Quest** — use the purple stick to explore the island and hold CAST to throw magic bottles. Follow the gold arrow, level up and defeat the crowned slime.
- **Melon Grove** — slide and release fruit into the basket. Matching fruit merge into larger fruit until you grow a watermelon.
- **Bubble Pop** — tap rising bubbles in three increasingly fast 20-second rounds. Golden bubbles give three stars.
- **Star Patrol** — drag or use arrow keys to aim an auto-firing spaceship. Avoid comets and clear three accelerating waves. Earn alternating six-second Triple Shot and Rapid Fire upgrades.
- **🍩 Donut Sort** (ages ~5–7) — sort the donut towers so each pole holds one flavor. 8 levels, undo / restart / new deal, every level verified solvable.
- **🍓 Yummy Match** (ages ~3–5) — a gentle memory game: tap two cards to find the matching treats. 4 levels that grow from 3 to 8 pairs.
- **🐾 Baby Animals** (ages ~4–7) — see a hand-drawn animal and tap the right baby name (a baby cow is a Calf!). The question is read aloud for pre-readers, with gentle retry-until-right. 11 animals, 8 questions a round.
- **🌍 Flag Quiz** (ages ~6+) — a flag appears and you tap the country it belongs to. Played in short **rounds of 10** with a results screen (stars + best streak, saved on the device). Choices grow from 3 to 5 as your streak climbs. 24 countries.
- **🔢 Math Quest** (ages ~5–8) — a math trainer in **3 levels of 8 questions** with a celebration between each. Mixes addition, subtraction, counting pictures, "tap the bigger number", missing numbers, number patterns, and simple times tables, getting harder each level. Questions are read aloud.
- **🦈 Typing Shark** (💻 keyboard) — words swim down; type each one before it reaches the bottom. 3 lives, levels and speed that ramp up, word lengths that grow. Keyboard-typing practice. Use the on-screen keyboard or a connected keyboard.
- **🔨 Whack-a-Mole** (🖱️ mouse) — a 30-second reflex round: click the moles, dodge the bombs. Tracks score, accuracy %, and best score (saved on the device). Works with taps, a mouse or a trackpad.
- **🔐 Codebreaker** (ages ~7+) — numbers hide a secret word (1=A, 2=B…); crack it before the 90-second timer runs out. Faster = more points. **5 words per level, up to 16 levels**, and the cipher twists as you climb: straight code → **backwards** → **shifted (Caesar)** → **fully scrambled**. A peek-able 🔑 key helps, and best score is saved.
- **🍕 Pizzeria** (ages ~4+) — a multi-stage pizza maker: **make the dough** (add flour/water/yeast on the tabletop, then knead), **build it** (pick a sauce, sprinkle cheese, and **drag & drop** savory + sweet toppings from a drawer), then **bake it** in the oven and hit "Take it out!" at the right moment — your timing decides undercooked / perfect / overcooked. Drag works with mouse or touch.

Every quiz game has a **dopamine layer**: floating praise ("🔥3 Awesome!"), combo sounds that rise in pitch as you build a streak, and confetti bursts at milestones.

A big friendly **Back** button on every game returns to the game-picker hub. Cheerful sound effects are built in (toggle with the 🔊 button) and work with no audio files — generated with the Web Audio API.

## Development

The original nine games are self-contained HTML files. Bubble Pop and Star Patrol share arcade.html and arcade.js. All sounds use Web Audio. Serve the root on localhost or HTTPS for offline installation. GitHub Pages publishes the root of main.

When updating games, bump the cache version in `sw.js` and the displayed version in `index.html` and add any new pages or assets to its file list. Test by loading the picker online, waiting for the offline indicator, then reopening offline and launching each game.
