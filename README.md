# Nytherix Craft

**Version 0.8 — first 3D prototype**

Nytherix Craft is moving from the original 2D experiment into a browser-based 3D block sandbox. The earlier 2D version is preserved in `legacy-2d-0.7.html`.

## Run
Open `index.html` in a modern browser with an internet connection. The 3D renderer is loaded from the Three.js CDN. For local testing, use a small local web server rather than opening the file directly if the browser blocks JavaScript modules.

GitHub Pages can be enabled from Settings → Pages → Deploy from a branch → `main` → `/(root)`.

## In 0.8
- First-person 3D camera and keyboard movement.
- Generated block terrain, trees, leaves, stone, coal, and iron.
- Break blocks and collect them into inventory.
- Place selected blocks from the hotbar.
- Basic jump, sprint, mobile movement buttons, and touch-look.
- Simple day/night lighting cycle.
- Local save/load in the same browser.

## Controls
- Desktop: WASD / arrow keys to move, mouse to look, left click to mine, right click to place, Space to jump, Shift to sprint, keys 1–8 to select a block.
- Mobile: on-screen movement buttons, drag on the game view to look, and use the mine/place buttons.

## Roadmap
This is an early playable 3D foundation, **not a complete Minecraft clone**. Survival health, enemies, full crafting, caves, water, farming, portals, multiplayer, accounts, and advanced world generation are not implemented yet. They will be developed in separate tested updates.
