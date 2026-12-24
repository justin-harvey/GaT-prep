# The map of Portland, Maine

These scripts turn public maps into `orbit-lab/portland-map.js`, the real harbor that Ocean Lab and Sky Lab draw: about 7,900 buildings, the streets, the hills, the trees and the shoreline.

All the pictures come from the US government and are free for everyone:

| Picture | Where it's from | What it's used for |
|---|---|---|
| `topo_*.jpg`, `wide_topo.jpg` | US Geological Survey, The National Map: the topographic base map | Shoreline, wharves and building shapes |
| `air_*.jpg` | NAIP air photos (US Department of Agriculture), from The National Map | Roof colors, trees and parking lots |
| `dem.jpg`, `wide_dem.jpg` | 3DEP elevation, stretched so black is 0 m and white is 60 m | Hills |
| `road_*.jpg` | The National Map's transportation layers (`road_urls.py` prints the addresses) | Streets, highways and rails |

`python3 frame.py` prints the corners of each square, in web map meters (EPSG:3857). There are nine squares, 1200 × 990 dots each. The pictures aren't kept here because they add up to about 5 MB. Save them in a folder called `src`, then run these from the folder that holds `src`:

```
pip install numpy opencv-python-headless
for s in masks extract boxes coast ground roads pack; do python3 /path/to/tools/portland/$s.py; done
```

| File | What it does |
|---|---|
| `masks.py` | Joins the squares and finds the water and the buildings by color |
| `extract.py` | Takes the words and lines off the map |
| `boxes.py` | Turns each building into one or more boxes |
| `coast.py` | Traces the shoreline and the islands |
| `ground.py` | Hills, trees and lawns |
| `roads.py` | Turns the streets into lines |
| `pack.py` | Gives each building a height, a color and a roof, then writes the small file the game loads |

**What's a guess:** the maps don't say how tall a building is. Heights come from its size and neighborhood. The famous places are built by hand in `orbit-lab/portland-sights.js`.
