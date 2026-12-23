# Smooth animals

These scripts sculpt the animals of Ocean Lab's Explorer Mode the way Captain Waffle and Gizmo were made: as one smooth shape, with true proportions, a skeleton and no visible joints.

```
pip install numpy scipy scikit-image fast-simplification
python3 tools/animals/lion.py
```

That writes `orbit-lab/animals/lion.js`. Then open `compare.html` in a browser to see the old and new animal side by side, in every pose and close up (`?i=lion` picks the animal, `?v=face&w=880` shows only its face, larger).

| File | What it does |
|---|---|
| `sculpt.py` | Shared by every animal: rounded shapes that melt together, a magnifying lens for faces, eyelids that blink, bone weights, shading in tucked-away spots, a lighter copy for far away, and packing |
| `hoofed.py` | What hoofed animals share: tilted heads, legs, hooves, cupped ears, manes, horns and a skeleton |
| `lion.py`, `zebra.py`, `hippo.py` and so on | One animal's measurements, shape, colors and skeleton |
| `bird.py` | What birds share: a body, a beak, legs with webbed or gripping toes, folded wings, and open wings made of separate feathers |
| `penguin.py`, `seabird.py`, `standing.py`, `eagle.py` | One shape each for the four penguins, the birds that are always in the air, the birds that stand or perch, and the two eagles |
| `swimmer.py`, `seal.py`, `seaturtle.py` | One shape each for the whales, dolphins and manatee, the seals and the walrus, and the two turtles |
| `elephant.py` | Both elephants. `desertelephant.py` and `forestelephant.py` each make one |
| `compare.html` | The checking page |

`FAST=2 python3 tools/animals/zebra.py` makes a quick, rough copy to look at while you work. Run it again without `FAST` before you save.

**Markings** stay crisp because the game draws their edges, not the triangles. For spots, `mark` says how far inside a dark spot a point is. For stripes, `stripes` gives a count that runs along the body, with a dark stripe at every whole number.

**To add an animal:** start from the one most like it, such as `lion.py` for a cat or `zebra.py` for something with hooves, `gull.py` for a bird or `dolphin.py` for a swimmer, look up its published height and length, compare its outline with photos from the side and the front, and add its name to `NEW` in `orbit-lab/ocean-smooth.js`. Eyes should look calm: almond-shaped, with lowered lids and a dark rim, and no white showing.
