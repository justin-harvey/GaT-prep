# Captain Waffle & Gizmo: character kit

The two Brain Blasters heroes as reusable, animated 3D models, plus stills, comic ink and pixel art made from them. Open `index.html` in this folder to see everything.

Nothing here loads from the internet, and it all works offline from a folder.

## Put both heroes in a page

```html
<script src="../characters/characters.js"></script>
<div id="heroes" style="position:relative;height:280px"></div>
<script>BrainCharacters.show(document.getElementById('heroes'))</script>
```

Drag spins a hero, and a tap makes it wave or jump. On a keyboard, the arrow keys spin them and Enter says hi.

- The element needs a height and `position:relative`. It gets the class `live` once the 3D is running, so pictures inside it can be hidden then (`.live img{display:none}`) and stay as the fallback if 3D can't run.
- Options: `BrainCharacters.show(el, {act:'Jump', onTap:id=>{}})`. `act` is `Idle`, `Wave` or `Jump`.
- There is one stage per page. Calling `show` again moves it to the new element.
- With Reduce Motion on, the heroes stand still until someone taps or drags them.

## Put one hero in your own three.js scene

```js
const gizmo = await BrainCharacters.load('gizmo');   // or 'waffle'
scene.add(gizmo.object);
gizmo.play('Wave', {once: true});                    // goes back to Idle afterwards
gizmo.update(seconds);                               // call every frame
```

A hero is about 4 units tall, stands on y = -2 and faces +z. The loader uses the page's own `THREE` if there is one, and otherwise Orbit Lab's copy (r160).

## Files

| Path | What it is |
|---|---|
| `models/*.glb` | The models: mesh, skeleton and the Idle, Wave and Jump animations. They open in Blender, Godot, Unity and other tools with glTF support. |
| `models/*.js` | The same models as text, which `characters.js` uses because browsers block `.glb` files on pages opened from a folder |
| `stills/*.png` | 3D renders with transparent backgrounds |
| `ink/*.png` | Comic ink versions with transparent backgrounds |
| `pixel/*.png` | Pixel art: 8 idle frames in a row, each 72 × 72. Play them at about 6 frames a second and scale by whole numbers with `image-rendering: pixelated`. |
| `source/*.blend` | Blender files with the skeleton and animations, for new poses |
| `characters.js` | The loader and the drag-to-spin stage |
| `vendor/three-addons.js` | Two three.js add-ons the loader needs |

## Changing the models

For a new pose or animation, edit the file in `source/` in Blender and export it over the `.glb`. For a change to the shapes, edit `tools/characters/model.py` and follow the steps in `tools/characters/README.md`. Either way, finish with:

```
python3 tools/characters/pack.py
```

That rebuilds `models/*.js` from the `.glb` files.
