# Rebuilding Captain Waffle & Gizmo

The models are built by code in `model.py` and rendered with Blender's Python package. You need Python 3.13 and Node.

```
pip install bpy OpenEXR numpy scikit-image opencv-python
mkdir -p build && cd build
T=../tools/characters

# models: skeleton, Idle/Wave/Jump, then a smaller file for the web
python3 $T/rig.py waffle blend
npx @gltf-transform/cli resample waffle.glb small.glb
npx @gltf-transform/cli quantize small.glb ../characters/models/captain-waffle.glb --quantize-normal 10
python3 $T/pack.py

# stills
python3 $T/render.py waffle pbr 1300 72                 # waffle_pbr.png

# comic ink (both characters)
for c in waffle gizmo; do python3 $T/render.py $c toon 2200 6; mv ${c}_toon.exr ${c}_P.exr; done
python3 $T/toon.py                                      # waffle_toon.png, gizmo_toon.png

# pixel art (both characters)
for c in waffle gizmo; do python3 $T/render.py $c pix 1440 8; done
python3 $T/pixel.py                                     # waffle_strip.png, gizmo_strip.png at 6x
```

Use `gizmo` in place of `waffle` for the robot. The home page's small stills are built into the root `index.html` as `WAFFLE` and `GIZMO`.
