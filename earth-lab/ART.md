# Earth Layers Lab art guide: the "Storybook" look

Soft daylight on painted rock, in chunky pixels. Follow this page when adding a material, a treasure or a scene, so everything still looks like one picture.

## Rules

1. **One cell is one pixel.** The world is 180 × 280. Don't draw anything finer than a cell.
2. **Light comes from the upper left.** Edges facing up or left are lighter; edges facing down or right are darker. The game does this for rock by itself (`updateRelief`).
3. **No outlines.** Shapes separate by brightness, not by lines.
4. **Every material is a ramp of 3 to 6 colors**, dark to light, in the `RAMP` table in `index.html`. Pick from a ramp; don't invent colors in the drawing code.
5. **Blend with the checker pattern** (`level`), kept light. Smooth gradients are only for the glow around hot things.
6. **Only hot things glow:** lava, fire, meteors, vents and volcano cracks.
7. **Movement means something.** The mantle creeps because its rock really does flow, very slowly. The outer core swirls because it is liquid. The inner core holds still because it is solid.
8. **Quiet by default.** No flicker, and no flashes beyond the one soft flash per blast. Everything decorative stops when the device asks for reduced motion.

## Treasures and rock samples

- They are drawn by `tools/earth_art.js`, which writes `art.js`. Change a drawing there and run `node tools/earth_art.js`; don't edit `art.js` by hand.
- Each treasure has two pictures: 64 × 64 for the Field Guide, and 12 × 12 for the ground, where one pixel is one cell.
- Show things as they come out of the ground: natural crystals, not cut jewels, and fossils the color of stone.
- Check a small picture against every rock it can sit in. If it fades into limestone or granite, give it darker shadows, not an outline.

## When it was alive

- Each fossil page has a scene of the living plant or animal, drawn by `tools/earth_alive.js` into `alive/`. They are 152 × 88 and follow the rules above. Only the plant or animal and its home are in them, no characters.
- The line under a scene says what is known and what is a guess, such as an animal's colors.

## Captain Waffle and Gizmo

- They are the only things here in the comic style, with black outlines, because they come from the rest of Brain Blasters. They stay on cards, never in the world or the scenes.
- `tools/characters/explorers.py` dresses the 3D models from the character kit in explorer gear and writes `heroes/`. If the characters are redesigned, run it again.

## Main colors

| Where | Dark | Middle | Light |
|---|---|---|---|
| Day sky | `#4f9fd6` | `#93cdea` | `#f7ecc9` |
| Dusk sky | `#4a5a9c` | `#b87592` | `#ffe0a0` |
| Night sky | `#0f1540` | `#202e73` | `#5a74b0` |
| Grass and trees | `#2f6b34` | `#47903d` | `#9ed65f` |
| Soil | `#3a2519` | `#65432c` | `#96704a` |
| Sandstone | `#c08f4c` | `#d3a55f` | `#f1d397` |
| Mudstone | `#7a5541` | `#8d664e` | `#b28b6d` |
| Limestone | `#c2b798` | `#d4caab` | `#f1ead2` |
| Red sandstone | `#9c4a35` | `#b15a41` | `#d88766` |
| Shale | `#4e5b6b` | `#5d6b7c` | `#8493a2` |
| Granite (with pink feldspar and dark mica) | `#5d555c` | `#958d94` | `#cbc2c0` |
| Upper mantle | `#4a2419` | `#783a20` | `#c46c2c` |
| Lower mantle | `#6d1f1a` | `#a1341e` | `#e4752c` |
| Outer core | `#c9420f` | `#f07f1a` | `#ffd96b` |
| Inner core | `#f0b63c` | `#fcdd7c` | `#fffdf0` |
| Volcano | `#38302f` | `#5f534d` | `#aa9a8b` |
| Lava | `#c02a0a` | `#f66d14` | `#ffe88c` |
| Water | `#1c5f9c` | `#348fca` | `#d8f2fb` |

## Speed

Rock textures are painted once when the page loads. Each frame only looks colors up, so new detail belongs in the painted textures, not in `render()`. The sky updates every 4th frame and the edge light every 8th. If a device can't keep up, the game draws every second frame, so the world itself keeps its speed.
