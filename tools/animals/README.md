# Smooth animals

These scripts sculpt the animals of Ocean Lab's Explorer Mode the way Captain Waffle and Gizmo were made: as one smooth shape, with true proportions, a skeleton and no visible joints.

```
pip install numpy scikit-image fast-simplification
python3 tools/animals/lion.py
```

That writes `orbit-lab/animals/lion.js`. Then open `compare.html` in a browser to see the old and new animal side by side, in every pose and close up (`?i=lion` picks the animal, `?v=face&w=880` shows only its face, larger).

| File | What it does |
|---|---|
| `sculpt.py` | Shared by every animal: rounded shapes that melt together, a magnifying lens for faces, eyelids that blink, bone weights, shading in tucked-away spots, a lighter copy for far away, and packing |
| `lion.py` | The lion's measurements, shape, colors and skeleton |
| `compare.html` | The checking page |

**To add an animal:** start from `lion.py`, look up its published height and length, compare its outline with photos from the side and the front, and add its name to `NEW` in `orbit-lab/ocean-smooth.js`. Eyes should look calm: almond-shaped, with lowered lids and a dark rim, and no white showing.
