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
| `heron.py`, `horse.py` | The great blue herons and the working horses in the Fort Time Machine. The horse starts from the zebra's shape |
| `flamingochick.py`, `gentoochick.py`, `sealion.py`, `elephantcalf.py`, `harpyeagle.py`, `youngeagle.py`, `eaglet.py`, `puma.py` | The chicks from Be the Flamingo and Be the Penguin, the sea lion who chases the penguin, the calf from Be the Forest Elephant, the harpy eagle from Be the Sloth, the young ones from Be the Bald Eagle, and the puma from Be the Guanaco. They aren't among the 50 animals in the journal |
| `longago.py` | What the animals of the World Time Machine share: bumpy skin, plates, round feet, long smooth necks and tails, and a mouth that opens |
| `trex.py`, `triceratops.py`, `stegosaurus.py`, `brachiosaurus.py`, `archaeopteryx.py`, `eohippus.py`, `ambulocetus.py`, `woollymammoth.py`, `groundsloth.py` | The nine animals of the World Time Machine. The mammoth starts from the elephant's shape. `python3 tools/ages/portraits.py` takes their pictures |
| `plesiosaur.py`, `giantpenguin.py`, `sheep.py` | More animals for the World Time Machine's places: Thalassomedon, the giant penguin of Antarctica (from `penguin.py`) and an early farm sheep (from the oryx's shape) |
| `compare.html` | The checking page |
| `sizes.html` | The big animals side by side at their true size, next to a child, with a line every meter |

`FAST=2 python3 tools/animals/zebra.py` makes a quick, rough copy to look at while you work. Run it again without `FAST` before you save.

**True size.** One unit in a model is one real meter, so an animal can go straight into any scene, and it is already as big as the real one. The big ones are sculpted as large grown-ups:

| Animal | Size here | Real ones |
|---|---|---|
| Sperm whale | 16 m long | Bulls about 16 m, cows about 11 m |
| Southern right whale | 16 m long | 14-18 m |
| Humpback whale | 15 m long, flippers 5 m | 14-15 m, record about 18 m |
| Narwhal | 4.7 m, plus a 2.5 m tusk | Males up to about 4.8 m, tusks 2-3 m |
| Desert elephant | 3.3 m at the shoulder | Bulls 3.0-3.4 m, record 3.96 m |
| Forest elephant | 2.4 m at the shoulder | Bulls 1.6-2.8 m |
| Giraffe | 5.2 m tall | Bulls 4.9-5.3 m |
| Hippo | 3.7 m long, 1.6 m at the shoulder | Bulls 3-5 m, 1.5-1.65 m |
| Elephant seal | 5.1 m long | Bulls 4.5-6 m |
| Moose | 2.0 m at the shoulder | 1.4-2.1 m |
| Polar bear | 2.6 m long | Males 2.4-2.6 m |
| Lion | 1.2 m at the shoulder | Males about 1.2 m |

`build(..., scale=1.1)` makes a whole animal bigger, and `barrel=(front, back, extra)` makes only its body longer. Ocean Lab's checks measure the big animals, so none of them can shrink by accident. `sky-dock.js` shows how to use an animal outside Ocean Lab: load `ocean-smooth.js`, then call `W.smooth.load(id)`, `make(id)` and `pose(...)`.

**Markings** stay crisp because the game draws their edges, not the triangles. For spots, `mark` says how far inside a dark spot a point is. For stripes, `stripes` gives a count that runs along the body, with a dark stripe at every whole number.

**A mouth that opens** (the humpback's and the sperm whale's): `cut` takes the lower jaw out of the body, `parts` adds it back as a stiff piece of its own, and `bones` gives it a hinge, so it drops like a trap door and no skin stretches at the sides. `weigh` says what else moves, like the humpback's throat. The game keeps it shut unless something turns the `jaw` bone.

**To add an animal:** start from the one most like it, such as `lion.py` for a cat or `zebra.py` for something with hooves, `gull.py` for a bird or `dolphin.py` for a swimmer, look up its published height and length, compare its outline with photos from the side and the front, and add its name to `NEW` in `orbit-lab/ocean-smooth.js`. Eyes should look calm: almond-shaped, with lowered lids and a dark rim, and no white showing.
