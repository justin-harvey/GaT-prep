# Backlog

What's next for Brain Blasters. The top of each list comes first. Move an item to the README's "Recent updates" when it ships.


## Explore: one page for everything

✅ Built. Everything has a front door now, and the ways to find things while playing still work, too.

- **The page:** `explore/index.html`, with eight tabs. Each card opens the exact thing (a planet, a city, an animal, a job at the Fish Pier), not just its lab. The list is in `explore/things.js`, and `explore/index.html?test` checks it against the labs.
- **Add new things there.** When something new is built, add its card to `things.js` and a picture to `explore/pics/`.
- **Two real secrets stay secret** (Justin's choice). Don't put them on the page or in the menus: being the giant T. rex in Sky Lab, and the towers that crumble when the plane hits them.
- **All 11 animals are open** in Animal Lab from the start. A photo still puts a button in the journal.
- **To decide:** Science Quest has a hidden bonus room. Should it stay a secret?
- **Next:** a card for each stop in Portland's two time machines, and a search with pictures if the list grows a lot.

## Sky Lab: the cockpit

✅ Built: the inside of the plane, the cockpit lesson and the pilot quiz.

- **Next, maybe:** the pedals could really steer. Today Captain Waffle works them in the air, because turning with one stick is easier.
- **Next, maybe:** more cockpit jobs, like wing flaps for landing and talking on the radio.

### The Real Cockpit

✅ Built: a true-to-life Skyhawk panel to learn by heart. Layout first, not flying: he learns where each part is, what it's called and what it does.

- **Next, maybe:** a map of the panel to print and take along to a real airplane or an air museum.
- **Next, maybe:** the newer Skyhawk with two big screens, side by side with the round dials.
- **Next, maybe:** the start-up checklist, touching each switch in the real order.

## Going back, and first-time help

✅ Built. We looked at every menu, pop-up and game on the site.

- **What was wrong:** more than 12 words for going back (Cities, Journal, Places, All voyages, Close, OK, Quit, Exit, ✕ and more), in five different spots. Some games had no way back except the pause menu. Yellow meant both "go" and "close".
- **The rule now:** a white **←** button at the top left goes back one step and says where it goes, like "← Sky Lab". Yellow goes forward. While he plays, ← goes up one step or opens the pause menu. ⏸ always pauses, and the menu is always called "Taking a break".
- **For anything new in Orbit Lab's folder:** give the button `class="btn back"` and call `NAV.bar(sheet)`, and call `NAV.corner(up)` in a game (`orbit-lab/nav.js`). The checks look at every pop-up they open. `explore/index.html?test` looks for the old words on every page.
- **Time machines:** a sign shows him the ride the first time: GO, STOP, tap something, GO again. He learns by doing it, and he can skip it. "How it works" in the pause menu brings it back. GO glows after he looks at something (`orbit-lab/time-hint.js`).
- **Next, maybe:** time could stop by itself at each new story the first time, so he never has to press STOP.

## The Time Machine's front door

It has its own page (`time-machine/`), a big button on the main page, and doors from the boat, the plane and the Fish Pier. Back always goes the way he came (`orbit-lab/way-back.js`).

### Next

1. **Links to share.** Open right at a place and year, like Willard Beach in 1910, with a Share button for family and teachers, and a picture that shows in a text message.
2. **Tidy the main page.** Group the big buttons: Puzzles, Games, Labs, Explore Maine.
3. **Maybe later: its own website,** if a school or a museum wants it.

## The World Time Machine

All nine milestones are built (`orbit-lab/ages.html`). A globe he can spin while he slides from the Jurassic to now. It uses the same slider, stories, badges and "Look closer" places as the Portland one. The working name is **World Time Machine**.

### The big idea

The land moves, the seas rise and fall, and animals come and go. People arrive only at the very end. If the whole ride were one day, people would show up in the last two minutes or so (300,000 of 201 million years), and the first cities in the last three seconds.

### The stops

He slides between stops that are evenly spaced, so the short human part still has room. A small "real time" line under the slider shows how far apart they truly are.

| Stop | When | What he sees |
|---|---|---|
| One big land | 200 million years ago | Pangaea cracks, and the Atlantic starts as a long valley |
| Giants | 150 million years ago | Long-necked dinosaurs, Stegosaurus, the first birds, a narrow new ocean |
| Warm seas | 95 million years ago | No ice at the poles, a sea across the middle of North America, the first flowers |
| The big rock | 66 million years ago | T. rex and Triceratops, then the asteroid. Birds make it through |
| Hot world | 50 million years ago | India bumps into Asia, whales that walk, tiny horses |
| Ice comes back | 34 million years ago | Antarctica freezes, and grasslands spread later on |
| On two feet | about 3 million years ago | Early human relatives walk upright in Africa |
| Ice Age | 20,000 years ago | Mammoths, a land bridge to Alaska, and Maine under ice |
| First farms | about 11,000 years ago | Seeds, sheep and villages |
| First cities | about 5,500 years ago | Walls, boats and writing in Uruk, and other cities after it |
| A world of ships | about 500 to 100 years ago | Sails, then steam. Honest that new ships also brought harm to people who already lived there |
| Today | now | City lights, and a door to Portland |

**Where's Maine?** A pin marks Maine at every stop. It starts beside Africa, has rock on its coast from when the Atlantic opened, and spends the Ice Age under more than a mile of ice.

### Five badges

1. **Ride through time.** Visit every stop.
2. **Fit the pieces.** Slide South America and Africa together like a puzzle.
3. **Who lived when?** Put animals at the right stop. Stegosaurus and T. rex never met!
4. **Time detective.** Find moments from clues, like in Portland.
5. **The day of time.** Place the asteroid, the mammoths and the first cities on a one-day clock.

### Milestones

1. ✅ **Real maps of the old Earth.** Turn the PALEOMAP elevation maps (every 5 million years, free to use with credit) into about 40 small height maps that blend smoothly. About 15 minutes, once the map file is here.
2. ✅ **The globe and the slider.** Orbit Lab's comic-style globe, with moving land, seas and polar ice. He can drag to spin it. Show it to Justin here. About 30 minutes.
3. ✅ **The stories.** All 12 stops, with every fact checked, "Read it" and the Maine pin. About 25 minutes.
4. ✅ **The animals.** Nine sculpted with `tools/animals`: a long-necked dinosaur, Stegosaurus, Archaeopteryx, Triceratops, T. rex, a small early horse, a walking whale, a mammoth and a ground sloth. About 45 minutes.
5. ✅ **Look closer, the wild part.** Eleven small places at the first nine stops: hot rock, a fern forest, a lagoon, the sea over Kansas, T. rex's river, a beach with walking whales, a steamy forest, the ice edge, the footprints in ash, the mammoths' cold grass (and Maine's pond), and the giant sloth's plains.
6. ✅ **Look closer, the people part.** The first farm, the city of Uruk, a canoe that follows the stars, and a Maine shore today with clues from the whole trip. The canoe took the place of a harbor, since the Portland machine already has one.
7. ✅ **The badges and games.** The 🎮 button on the globe opens four games, and riding through all twelve stops earns the fifth badge. All five end with a tip to try the Portland machine.
8. ✅ **The front door.** The page is now just called **Time Machine**, with the world on top and Portland below. Both Portland sides have a **Whole world** button. After both sides, the ending suggests the world. After the world, it suggests Portland, then whatever he hasn't finished.
9. ✅ **Check everything.** Phone and tablet sizes, speed, notes and the private copy. About 20 minutes.

About four hours in all. Milestones 1 and 2 are the test: if the globe feels right, the rest is worth doing.

### The games

- **Fit the pieces:** drag and turn South America, then North America, until they snap onto Africa. The shapes are cut from today's real map at the edge of the shallow sea (900 meters deep), which is where they fit best. `tools/ages/pieces.py` makes them. Dots show where Mesosaurus is found, and where Maine was.
- **Who lived when?** Seven animals, always with Stegosaurus and T. rex, so he sees they never met.
- **Time detective:** six clues to find on the globe with the slider.
- **One big day:** he guesses when things happened if all 200 million years were one day, on a clock. Any guess is fine.
- The code is in `ages-games.js` and `ages-pieces.js`.

### Standing next to them

Justin asked for a small arena, so the animals don't look like towers on top of the globe. Every animal story now opens a real place at ground level, with Gizmo, who is 4 feet tall there, a tape on the ground, a pole with feet on it, and something he knows: a school bus, a car, a rowboat, a basketball hoop or a soccer ball. **Size** hides or shows them. A little globe in the corner shows where the place was, and leads back.

- `ages-places.js` is the engine (camera, size tools, going in and out). `ages-lands.js` has the sixteen places. The words are in `ages-stories.js` (`AGESPOTS`). They use the same stage as the animal games.
- The models are grown to their published length (`LONG` in `ages-places.js`), so the tape and the card agree.
- Only one place is built at a time, and it's thrown away when he leaves.
- New models: a long-necked sea reptile, a giant penguin, an early farm sheep, two sets of villagers and a sailor. Their clothes, colors and patterns are guesses.

### What's known

- About 90 percent of an iceberg is underwater (US Geological Survey). Giraffe tracks are in the ash at Laetoli, near the footprints (Masao and others, eLife, 2016). Full-size school buses are mostly 35 to 40 feet long; ours is 35.
- The puzzle: the continents fit best at about 900 meters deep (Bullard, Everett and Smith, 1965; Open University). Abraham Ortelius noticed the fit in 1596. Mesosaurus, about 1 meter long, is found only in southern Africa and South America (Earth@Home, US Geological Survey).
- Places: no grass or flowers in the Morrison Formation, but ferns, cycads, horsetails and conifers (National Park Service). Thalassomedon lived about 95 million years ago, about 37 feet long and more than half neck (Wikipedia, citing Welles). Kansas ammonites and their squid cousins (Kansas Geological Survey, GeoKansas). Clams as big as car hoods (Sternberg Museum, on NPR; that was about 80 million years ago). Soft lagoon mud kept Archaeopteryx's feathers (UC Museum of Paleontology).
- The giant penguin of Seymour Island is about 37 to 40 million years old and stood about 5 feet 3 inches (Discover magazine), so a little older than this stop. Its colors come from Inkayacu, a giant penguin from Peru with reddish brown and gray feathers (University of Texas). Small beech shrubs and tundra lasted in Antarctica long after 34 million years ago (PNAS, 2011). Forests grew there 90 million years ago (Imperial College London).
- The Laetoli footprints are about 3.6 million years old, probably from Lucy's kind (Smithsonian). Tens of thousands of animal tracks are in the same ash (Scientific American). Guanacos and Megatherium are both known from Argentina in the Ice Age.
- Early farm sheep had hair like wild sheep, and wool came thousands of years later (Moore, 2020). The first village houses were round (University of Hamburg, Alloprof). Uruk's White Temple stood on a high platform of mud brick (Smarthistory). Its first clay tablets had pictures and round marks (Metropolitan Museum).
- Polynesian voyaging canoes had two hulls and were about 20 meters long. Sailors steered by where stars rise and set, by swells, birds and clouds (Te Ara, Polynesian Voyaging Society, Te Papa).
- Rock from 201 million years ago is found in North and South America and Africa (Columbia University). The Himalaya still rises (US Geological Survey). Tiny shells on the sea floor tell how warm the sea was (NASA). Early horses had four toes in front and three in back (Science News). Ice scratched Maine's rock, and the rising sea made islands of its ridges (Maine Geological Survey, NASA). World population is over 8 billion (US Census Bureau); when farming began it was somewhere between 1 and 15 million.
- The Jurassic began 201.4 million years ago, and the dinosaurs' time ended 66 million years ago (International Commission on Stratigraphy).
- Pangaea began to break up in the Jurassic, and lava erupted where the North Atlantic was opening about 201 million years ago (National Park Service, American Museum of Natural History).
- A dike at Christmas Cove, Maine, is about 201 million years old. Its melted rock came up through cracks as the Atlantic began to open (McHone and others, 2014; Maine Geological Survey).
- Warm Cretaceous seas split North America (National Park Service).
- India reached Asia about 50 million years ago, when Earth was very warm. Antarctica's big ice sheets began about 34 million years ago (Kent and Muttoni, 2008). Some scientists put the crash closer to 34 million.
- Stegosaurus had been gone about 80 million years before T. rex (US Geological Survey).
- Our species began in Africa about 300,000 years ago (Natural History Museum, London; Smithsonian).
- In the Ice Age the sea was about 300 to 400 feet lower, and dry land joined Asia and Alaska (National Park Service, UC Santa Cruz). Ice covered all of Maine, at least 1.5 miles deep (University of Maine).
- Uruk was one of the first cities, about 5,500 years ago.
- **Maine has no dinosaur bones.** Dinosaurs probably lived here, but mountains wearing down and glaciers took away every rock from about 360 million to 1 million years ago (Maine Geological Survey).
- **A woolly mammoth was found in Scarborough** in 1959, when a family dug a pond (Portland Monthly). The bones are 12,200 radiocarbon years old (USGS), which is about 14,000 calendar years.
- People have lived in Maine for about 13,000 years (Maine Historic Preservation Commission). About 5,000 years ago, people on the coast hunted swordfish (Turner Farm, North Haven). Penobscot people call them ancestors.
- Archaeopteryx: about as big as a raven, with teeth, claws and a bony tail (Natural History Museum, London; Field Museum).
- Stegosaurus: "Sophie" in London is 5.6 m long. T. rex: up to 40 feet long and 12 feet at the hips. Triceratops: 20 to 28 feet (American Museum of Natural History).
- The asteroid was about 6 miles wide and landed by Mexico's Yucatán. Some small birds lived through it (American Museum of Natural History, Cornell University).
- The first flowers came about 130 million years ago and spread quickly around 100 million years ago. Beetles visited them before there were many bees (Western Australian Museum, National Geographic).
- Ambulocetus: a whale with legs, about 10 feet long, 49 million years ago in Pakistan (American Museum of Natural History). Eohippus: about 14 inches at the shoulder (PBS Eons).
- By about 34 million years ago, some whales had begun to filter their food (Natural History Museum, London).
- Lucy lived 3.2 million years ago in Ethiopia, walked upright, and was about 3 and a half feet tall (Smithsonian, National Geographic).
- Woolly mammoths were 9 to 10 feet at the shoulder (National Park Service), with very small ears and hair up to 3 feet long. Megatherium was about 20 feet long and as heavy as an elephant (Manitoba Museum).
- Farming began about 11,000 to 12,000 years ago with wheat, barley, sheep and goats in the Middle East, and on its own in China, Mexico and other places (World History Encyclopedia, National Geographic).
- Millions of people lived in the Americas in 1492, and new sicknesses hurt them badly (US National Library of Medicine).
- The plates move about as fast as fingernails grow (USGS).
- North and South America joined up about 3 million years ago, and animals crossed both ways (Smithsonian Tropical Research Institute).
- Pacific Islanders steered by the stars, the waves and the birds (PBS Wayfinders, National Park Service).

### What's a guess

- The old maps are scientists' best estimates, and each square is about 70 miles wide. Mountains and coastlines are blurry.
- The colors and sounds of dinosaurs. The spots on the tiny horse, the walking whale's fur, and what the plates on Stegosaurus were for.
- The length of Brachiosaurus. No complete skeleton has been found.
- How and when people first came to the Americas. The story says that many Native people say their families have always been here.

### Decided

- **The front page.** One **Time Machine** button on the main page, opening a page with the World on top and Portland below it.
- **The asteroid** is seen from far away in space, with nobody getting hurt on screen.

### How the globe works

- `tools/ages/build.py` turns the old maps into `orbit-lab/ages-maps.js` (2.5 MB: 40 maps from the past and 4 finer ones for the last 3 million years).
- Land slides instead of fading. `tools/ages/plates.py` holds where 40 places were, from the GPlates Web Service with the same PALEOMAP model, and moves every map pixel along with its land. The Maine pin uses the same numbers.
- Deserts, forests and snow are our own guess from how far north the land is, how high it is and how near the sea. The Ice Age ice sheets are drawn by hand, so they're close, not exact.
- Open `ages.html?test` for the checks.

### Map credit

Scotese, C.R., and Wright, N.M., 2018, PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic, doi:10.5281/zenodo.5460860, CC BY 4.0. The credit goes on the page and in the README.

## Link to the real DOOM Chemistry

Not started. **Science Quest** (`science-quest/`) is a copy of an early version of Justin's DOOM Chemistry with second-grade questions put in. The goal is one game, not two: the home screen should open the full game at https://d00med-chemistry.netlify.app, and the copy should go away. The code is in the `D00MEDchemistry` project on GitHub.

### Why

The copy is stuck in time. The full game has kept growing: a four-floor Full Facility and two boss levels, Ferrum Rex in the Foundry and Mohstrosity in the Geode.

### What the copy has that the full game doesn't

- **Second-grade questions.** The full game asks high school (IB) chemistry.
- **Read it to me,** the silly germs, and the secret germ room.
- **A Back to Brain Blasters button.**
- **It works offline.** A link needs the internet.

### Milestones

1. **Kid mode in the full game.** Move the second-grade questions, Read it to me and the germs into DOOM Chemistry, with easy questions for both bosses. An address like `?kids` opens straight into it. About 40 minutes.
2. **A way back.** A Back to Brain Blasters button when he comes from there. About 5 minutes.
3. **The link.** The home screen button opens the full game in kid mode. If there's no internet, it says so nicely. About 10 minutes.
4. **Say goodbye to the copy.** Remove `science-quest/`, send its old address to the new game, and update the README, the grown-ups page and the Linux installer. About 10 minutes.
5. **Check it.** Tablet and phone sizes, and both sites. About 10 minutes.

### Decided

- **The name on the button** stays **Science Quest** for kid mode, since the full game's title screen says DOOM in big red letters.

## Fix soon

- ✅ **Whale photos on an upright phone or tablet.** The camera zoomed for the whole screen, but the picture frame is a smaller part of an upright one, so big whales didn't fit. Now it zooms to fit the frame. When a whale dives and lifts his tail, the photo is judged from the tail, not from his middle under the water.
- ✅ **Better mountains in Ocean Lab.** (Justin's idea.) The sides used to end at different heights, so there was a slit at the top. Now every side meets at one summit, and each land has its own kind: sharp snowy peaks, green hills in pairs, round granite tops in Maine, sand dunes in Namibia and sea cliffs. The whale game uses them too. The checks look for holes.
- ✅ **Messages that fold away.** (Justin's idea.) A small arrow folds the message card in Sky Lab and Ocean Lab down to one line, and a tap opens it again. Each lab remembers. A yellow dot means there's a new message. A step with a button he must press opens by itself. On a sideways phone, Explorer Mode's bottom panel gets smaller too. It's in `fold.js`, so the animal games could use it later.
- ✅ **Whale mouths that open like a trap door.** (Justin's idea.) Both lower jaws are now pieces of their own that swing from a hinge under the eye, with open space at the sides.
  - **Sperm whale:** a long, thin jaw with teeth along it. It rests in a groove under his head. In real life there are 18 to 26 pairs of teeth, which fit into sockets in the top jaw (Smithsonian Ocean, Duke University). Ours has 14 bigger pairs, so he can see them.
  - **Humpback:** a wide scoop, with longer baleen hanging from the top. Only the throat under the jaw is one skin with the belly. Real ones open nearly 90 degrees (American Scientist); ours opens about 65. His eye moved to its real place, just above the corner of his mouth.
  - There's no true blue whale on the site yet. She could be the next model, with the same kind of jaw.

## People and horses

The Fort Time Machine has sculpted people, horses and herons, and both time machines have real-looking crowds.

### Next

1. **Show the Wabanaki families to Wabanaki educators** and fix what they find. The clothes follow museum sources, but the patterns and colors are guesses.
2. **The canoe crews, the Christmas train crowd and the wagon.** They're still the older, simple figures.
3. **More to do.** People who walk down the street, and children who play on the beach.
4. **A crowd on Commercial Street up close,** with horses and wagons, for the walk down the street.
5. **Willard Square up close.** Stores with real windows and signs, a paved square, the trolley and the old cars.

## T. rex moves better

`giant()` in `ocean-smooth.js` moves any big animal that walks on two legs, so it works in the World Time Machine and in Sky Lab.

- **Walk:** his weight rolls from foot to foot, his hips sway, his head stays steady, and his tail follows a little late. His heels lift, and his toes hang and curl. His feet hardly slide, even in a turn.
- **Stomp** (Sky Lab only): crouch, push off, tuck, reach, land with bent knees and a tail whip. If he's walking, he leaps forward.
- **Rumble:** a big breath in, then his head goes forward and his mouth opens.
- **Little things:** his arms move, he leans into turns, and he shifts his weight when he stands.
- **Next:** let him take a walk in his World Time Machine place. Give the other dinosaurs the same springy tails.

## Sky Lab

### The giant footprint

A secret in Just Fly. There's a giant footprint in the water in **Tokyo** (straight in front of Tokyo Tower, as a nod to old monster movies) and in **New York** (off the tip of Manhattan). Park on it, tap **Wake the giant!** and he's a T. rex ten times too big. Towers tumble, low buildings go flat and pop back up, and everything fixes itself once he walks away. He can stomp, rumble and wade across rivers. Bridges, statues and temples stay up, and nobody gets hurt. A 🦖 shows on the city's card once he's found it. The code is in `sky-stomp.js`.

### Next

1. **Tilt to steer on the iPad.** Tip the iPad to bank and climb, like holding a real control wheel.
   - Add a **Tilt to fly** button. iPads ask for permission, and only after a tap on a secure (https) page.
   - Whatever way he's holding it when he taps becomes "level", with a button to set it again.
   - Tilt feeds the same two numbers as the stick on the screen (`inp.sx` and `inp.sy` in `sky-game.js`), so nothing else has to change. Handle the screen being turned either way.
2. **Playtest on the real iPad.** So far it has only been tested in a desktop browser at tablet and phone sizes. Is it smooth? Is the lever easy to find? Is the help too much or too little?
3. **Animals from the air.** Whales, dolphins and flocks of birds from Ocean Lab, with a spotting list.
4. **Weather.** Skyward has wind, rain and low clouds. Add a gentle version to the time-of-day button.
5. **Fly between cities.** Choose a city on a globe and see the trip on the way.
6. **More places.** The islands and wild coasts from Explorer Mode.

## Portland, Maine

### Next

1. **Playtest on the real iPad.** It's the biggest city in the game, with up to twice as much to draw as the others. Is it smooth, by boat and by plane? If it stutters, draw fewer trees and houses on small screens.
2. **Ride the train.** Sit by the window, or drive the engine and blow the whistle, all the way to the North Pole.
3. **More of the coast.** Portland Head Light in Cape Elizabeth, Ram Island Ledge Light, and Peaks Island.
4. **His own places.** Home, school or a favorite park. Send the spot and it can be built by hand.
5. **Fireworks** over the Eastern Promenade in summer.

6. **The Fish Pier: what could come next.** Go out on the *Blueberry* for a real day of fishing. Haul lobster traps. Dig clams at low tide. Add seals, puffins and right whales to the food chain. A microscope to sort plankton. A field notebook that keeps his guesses, clues and graphs in one place.

Facts to keep right at the Fish Pier: lobster sizes are Maine law and can change, so check them now and then. Lobster was about three quarters of the value of Maine's catch in 2024 and 2025 (Maine DMR). Don't use the institute's logo or say it made the game.

Facts to keep right: the narrow gauge railroad runs along the **Eastern** Promenade (the East End). Spring Point Ledge Light stands at the end of a 900-foot breakwater. The Christmas ride's real name belongs to a film, so the game calls it the Christmas train.

## The Harbor Time Machine

### Next

1. **Playtest on the real iPad.** Does the slider feel smooth? Does he read the stories, or just love moving time?
2. **Compare it with the old maps.** The 1826, 1852 and 1858 maps are in the Maine Memory Network, and the 1876 bird's-eye picture is at the Library of Congress. Their pages couldn't be opened while this was built, so the shore and the wharves came from today's map and written histories. Lay the old maps over ours and fix what's off.
3. **Walk down Commercial Street.** Stand on the sidewalk and slide through time from there.
4. **Then and now photos.** Real old photos next to our picture of the same spot. Ask the Maine Historical Society first.
5. **A fishing count.** A graph of how many boats there were in each age.
6. **People and jobs.** Sail makers, barrel makers, sardine packers, train crews.
7. **Ask the experts.** Show it to the Maine Historical Society, Greater Portland Landmarks and Wabanaki educators, and fix what they find.

### What's known

| What | When | Where it's from |
|---|---|---|
| Wabanaki people fish and dig clams in Casco Bay | For about 4,000 years, and still here | Casco Bay Estuary Partnership waterfront signs |
| Union Wharf; Widgery Wharf | 1793; the 1760s or 1770s | Maine Memory Network; Wikipedia |
| Commercial Street finished on filled land, about a mile long | 1853 | Greater Portland Landmarks |
| The Great Fire. Most of the water side of Fore Street and much of Commercial Street stayed standing | July 4, 1866 | Press Herald; Maine Historical Society |
| 113 big fishing schooners and 38 smaller boats | 1883 | *The New Waterfront* study (core.ac.uk 56689613) |
| Grain elevators: a wooden one, and a steel one 175 feet high | 1896 to 1943; 1902 to 1974 | *American Colossus: The Grain Elevator* blog |
| 37 million bushels of grain loaded | 1916 | Press Herald |
| Portland Bridge, a flat wooden toll bridge about 25 feet wide. Two cents to walk, six for a horse, free after 1851 | 1822 or 1823 | Press Herald; Maine Memory Network 25606 |
| The Million Dollar Bridge: concrete arches and a steel drawbridge, with streetcars | 1916 to 1997 or 1998 | Maine Memory Network 76186; Wikipedia |
| The Reykjafoss, 416 feet long, is Eimskip's first ship at the International Marine Terminal, and the first direct link with Europe in more than 30 years | March 13, 2013 | Press Herald; Mainebiz; Bangor Daily News |
| Two Liebherr mobile harbor cranes, each able to lift 124 tons | July 2018 and January 2021 | Press Herald; Federal Register |
| Casco Bay Bridge | 1997 | Wikipedia; Press Herald |
| Grand Trunk station; its office, still standing | 1903 to 1966; 1903 | Wikipedia; SAH Archipedia |
| Canada moves its grain trade to its own ports | 1923 | Press Herald |
| Two to three dozen draggers; 92 fishing boats | 1956; 1987 | *The New Waterfront* study |
| Fish Pier finished; the vote to save the waterfront for marine work | 1983; May 1987 | Greater Portland Landmarks; Island Journal |
| As many as 250 lobster boats in a busy season | 2010s | National Fisherman |

### What's a guess

- Ordinary houses, stores and sheds. Their spots come from today's map, and their years from the neighborhood they're in.
- The exact line of the old shore, the length of the old wharves, and the years for the wharves not in the table.
- The edges of the fire, and where the tents stood.
- The Reykjafoss's green paint comes from a 2006 photo, so her colors in 2013 are a guess. So are the cranes' colors and exactly where each container stands. The game shows one crane from 2013 and two from 2018.
- When the wooden bridge got its iron swinging middle. A photo shows it around 1890, so the game says 1880. The number of arches on the 1916 bridge, and what its little towers looked like, are guesses too.
- The sheds at the west end of Commercial Street, before the container yard.
- The colors of nearly everything, and how many ships were tied up on any one day.
- The camp long ago stands for many camps over thousands of years. It isn't a real place on the map.
- Buildings look taller than they should, because the harbor is a bit over half its real size and the heights are full size.

## The Fort Time Machine

### Next

1. **Show it to people who know.** Wabanaki educators first, then the South Portland Historical Society and the college. Fix what they find.
2. **Family stories.** A place for a photo or a story about a fisherman from the point, saved only on this device.
3. **The real shack drawings.** In 2022 an architecture firm measured the last shacks for the historical society. Ask to use the drawings.
4. **Walk inside the walls.** Stand in one of the nineteen gun rooms and look out at the bay.
5. **The storms of 1978 and 2024.** Watch the tide rise.

### What's known

| What | When | Where it's from |
|---|---|---|
| People harvest shellfish in Casco Bay and leave shell heaps | For at least 4,000 years | Casco Bay Estuary Partnership waterfront signs |
| Wabanaki families camp on the coast by season, with birchbark canoes and wigwams. The Park Service page is about Mount Desert Island | Thousands of years, and still here | National Park Service; Casco Bay Estuary Partnership |
| The people of Casco Bay are called the Aucocisco. The name may mean "place of herons." Other meanings are "marshy place" and "slimy mud," and some historians use a different name for the group | 1614 on | Falmouth Historical Society; Wikipedia; Maine Audubon |
| A sickness kills up to nine out of ten people on this coast. English families settle from the 1630s | 1616 to 1619 | Falmouth Historical Society |
| The Simonton family's wharf and warehouse on Wharf Point | 1718 on | Press Herald; Willard neighborhood history |
| Fort Preble: brick, stone and sod, with 14 heavy guns | 1808 to about 1906 | Wikipedia; Coast Defense Study Group |
| The granite walls, begun and never finished | 1863 | Coast Defense Study Group |
| The Caleb Cushing is taken, and caught the same day | June 26 and 27, 1863 | Wikipedia |
| Ten to fifteen fishing schooners in the cove, also called Gurry Cove | 1870s and 1880s | Press Herald |
| Shacks on the beach, then moved to the point | 1860s; 1880s | Maine Boats, Homes & Harbors; Press Herald |
| Nine or ten shacks at most, five after World War Two, three after the 1978 storm, none after January 13, 2024 | | Maine Boats, Homes & Harbors; Press Herald |
| The Willard Beach Casino: three floors, turrets, dance hall, salty baths, roof garden, 10,000 people on the first day | June 1896 to January 1898 | Maine Memory Network |
| Spring Point Ledge Light; its 900-foot breakwater, 50,000 tons | 1897; 1951 | US Coast Guard; Wikipedia |
| Two 6-inch guns that sink out of sight | 1906 to 1917 | Wikipedia; Coast Defense Study Group |
| Navy net depot | Early 1940s | Wikipedia |
| The fort closes; a school moves in | 1950; 1952 | Wikipedia |
| Willard Square, once Dog Square in Point Village. A horse trough in the 1920s, a trolley in the 1930s | Named Willard in 1884 | Press Herald (South Portland Historical Society) |
| Six stones of about 6,000 pounds taken off the walls. Their spots were written down | 2023 | Island Institute; Press Herald |

### What's a guess

- How the camp looked, and where it was. It stands for many camps over thousands of years.
- The rows and sizes of the wall's stones, how tall the walls are, which stones fell and when. The zigzag and the gun windows come from air photos.
- The exact spot of the casino, and its colors. The front copies a written description, not a photo.
- The look and the spots of the stores in Willard Square, and the path of the trolley.
- Which shack was which, and when each one was lost before 1978.
- The first fort's exact spot, just behind the walls, and the log house of the 1730s near it.
- Where the net boat and its net were. The years most houses were built.

Left out: some lists say Wabanaki people here ate lobster. The Park Service says they mostly avoided it, so the camp has clams and fish. Also left out: the soldier who was put to death at the fort in 1863.

## Be the Whale

### Next

1. **Playtest on the real iPad.** Is it smooth? Is the jump easy?
2. **A team bubble net.** Other humpbacks join the ring, as they do in real life.
3. **Whale song.** A button to sing, and a far-away whale who answers.

Facts to keep right: a humpback's blow is 10 to 16 feet high (a fin whale's can pass 40). Humpbacks usually dive for 4 to 15 minutes and can stay down about 45. A sperm whale's dive often reaches 2,000 feet and lasts about 45 minutes, and its blow leans forward and to the left (NOAA, Alaska Department of Fish and Game).

## Be the Flamingo

### Next

1. **Playtest on the real iPad.** Do the two foot buttons feel good with two thumbs? Is the dance too easy or too hard?
2. **Take turns on the egg.** His partner sits while he goes out for shrimp, then they swap.
3. **Feed the chick.** Flamingo parents make a red milk for their chicks.
4. **The chick grows up.** He turns pink too, one meal at a time.

## One animal to be in every biome

Done: every kind of wild place in Explorer Mode has one animal he can become. A photo in the journal opens its game, and a full journal opens Animal Lab. Each game has one big trick that no other game has.

### Animal Lab: what could come next

1. **Playtest on the real iPad.** All 11 games, one at a time. Which are too easy or too hard?
2. **More animals.** Every other animal in the journal could get a game. Polar bear, narwhal, manatee and jaguar would each bring a new trick.
3. **A trophy shelf.** A small statue in Animal Lab for each game he finishes.

| Biome | Place | Animal | The big trick | Status |
|---|---|---|---|---|
| Open ocean | Newfoundland | Humpback whale | Bubble nets and giant leaps | Built |
| Desert lagoon | Skeleton Coast | Flamingo | Stomp, eat upside down, dance | Built |
| Arctic snow | Svalbard, then Greenland | Arctic fox | Listen, then pounce headfirst | Built |
| Cold southern islands | Falklands | Gentoo penguin | Surfing waves, 22 mph swimming, a nest of pebbles | Built |
| Rainforest | The Amazon's mouth | Sloth | Everything in slow motion | Built |
| African forest | Loango | Forest elephant | A trunk that grabs, sprays and shakes down fruit | Built |
| Swamp | The Everglades | Alligator | Float like a log, then carry the babies in a gentle mouth | Built |
| Northern woods | Maine | Bald eagle | Swoop for sticks and build a nest until it's huge | Built |
| Sea cliffs | Iceland | Arctic tern | Hover, dive for fish, then fly to Antarctica | Built |
| Deep sea | Home Waters | Sperm whale | Hunt squid in the dark with clicks | Built |
| Dry grassland | Patagonia | Guanaco | Lookout duty, running and spitting | Built |

### Be the Arctic fox: what could come next

1. **Playtest on the real iPad.** Does holding and letting go feel right? Can he hear left and right through the iPad's speakers? (Headphones make it clearer.)
2. **Teach the pups to pounce.** They copy whatever he does.
3. **Camouflage.** A snowy owl flies over, and he freezes to hide in the snow.
4. **Walk on to Canada.** The real fox kept going: 2,179 miles in 76 days.

Facts to keep right for the fox: Svalbard has **no lemmings** (Norwegian Polar Institute). In Northeast Greenland the collared lemming is the only small rodent. Pointy noses make the dive safe (Cornell, 2024). Up to 14 pups, and dens as old as 300 years (National Geographic).

### Be the Penguin: what could come next

1. **Playtest on the real iPad.** Is holding the speed button while steering easy with two thumbs? Do the waves run smoothly?
2. **Belly slide contest.** Other penguins slide too, with flags in the sand for the longest ones.
3. **Bigger waves.** A stormy day with waves twice as tall.
4. **Teach the chicks to swim.** First splash, first fish, first wave.
5. **The other penguins.** King, Magellanic and rockhopper penguins live in the Falklands, too.

Facts to keep right for the penguin: Falkland gentoos live on sandy beaches and grass, **not snow**, so his belly slides are on wet sand. They nest in a ring of stones, grass and feathers, and lay two eggs. The eggs take about 5 weeks to hatch, and the chicks stay in the nest for about 4 to 5 more (Smithsonian, National Geographic, Audubon).

### Be the Forest Elephant: what could come next

1. **Paint with mud.** Aim the trunk and spray mud pictures on a rock.
2. **Surfing hippos.** Loango is famous for them. One could ride a wave past the family at the end.
3. **Teach the calf to use his trunk.** Baby elephants trip over theirs at first.

Facts to keep right for the elephant: 40,000 muscles is the usual number (some scientists count far more small bundles). A trunk holds about 5.5 liters (Georgia Tech). Calves have no tusks yet.

### Be the Sloth: what could come next

1. **A nap game.** Find the comfiest branch before the rain starts.
2. **Sloth moths.** Tiny moths really do live in a sloth's fur. He could count them.
3. **A slow race** against a tortoise.

Facts to keep right for the sloth: wild sloths sleep about 8 to 10 hours a day, not 20 (Sloth Conservation Foundation, Max Planck). Only moms carry babies.

### Be the Alligator: what could come next

1. **Sticks on the snout.** Alligators have been seen balancing sticks to fool nest-building birds.
2. **Night eyes.** A dark swamp where eyes shine red in the moonlight.
3. **Alligator or crocodile?** Spot the difference by the snout. The Everglades has both.

Facts to keep right for the alligator: only mothers care for the nest and babies. How fast they swim isn't well measured (University of Florida), so the game doesn't give a number.

### Be the Bald Eagle: what could come next

1. **Sky pirates.** Eagles steal fish from ospreys. An osprey could be a friendly rival.
2. **Cartwheels.** Two eagles lock feet and spin down through the sky together.
3. **Winter.** Fishing through a hole in the ice.

Facts to keep right for the eagle: sources disagree on how sharp its eyes are (three to eight times as good as ours), so the game says "about four times." Both parents build, hunt and feed.

### Be the Arctic Tern: what could come next

1. **Teach the chick to fly.** It follows him on its first trip south.
2. **More of the way.** Whales off Africa, a stormy night, a rest on a floating log.
3. **Find the leg band.** Scientists put tiny tags on terns to learn where they go.

Facts to keep right for the tern: they don't build with sticks. The nest is a shallow scrape on the ground, and they hover before they dive (Cornell Lab, Audubon). The 44,000 miles come from tiny trackers on birds from Greenland and Iceland (Egevang, 2010). The way home is a giant S that follows the wind.

### Be the Sperm Whale: what could come next

1. **More to find in the dark.** A whale skeleton full of little animals, a hot spring, a sleeping shark.
2. **The baby's first dive.** It follows him down a little deeper each time.
3. **Make up a pattern.** He taps his own click pattern, and the family answers with it.

Facts to keep right for the sperm whale: only family groups in warm water have babies, so the game is set near the Canary Islands. Orcas really do hunt sperm whales. The circle is called a marguerite, the French word for daisy (International Whaling Commission). Naps are 10 to 15 minutes. A giant squid's eye is up to 10 inches across (Smithsonian).

### Be the Guanaco: what could come next

1. **Neck wrestling.** Males push with their necks and chests to win land.
2. **Snow.** The herd walks down from the hills before winter.
3. **Swim.** Guanacos are strong swimmers.

Facts to keep right for the guanaco: zoos give 35 to 40 miles an hour, so the game says "about 35." Spit goes up to 6 feet (San Diego Zoo). Male guanacos lead the family groups, and lookouts are often males.

## Orbit Lab

### Next

1. **Playtest on real devices.** So far Orbit Lab has only been tested in a desktop browser, including at phone and tablet sizes.
   - Play it on the phone or tablet it will really be used on. Check that the planet tour, launches and Saturn's rings run smoothly.
   - Watch a guided flight all the way through. Is there enough time to read each step before it starts?
   - Note where a player gets stuck, skips the reading or loses interest. Use that to choose what to do next.
   - If it's slow, start with fewer trees, clouds and ring rocks, and smaller planet pictures on small screens.
2. **Captain Waffle or Gizmo as the coach.** The hero stands by the guide card, waves at the start, jumps for a good step and cheers at the end.
   - Use the kit in `characters/` (`BrainCharacters.load`). It already shares Orbit Lab's copy of three.js.
   - Keep the card small on phones, stand still with Reduce Motion on, and leave the lab working if the models don't load.
3. **Space station docking.** A mission to catch up with a station in orbit and dock gently.
   - Teaches rendezvous: same place, same time, same speed. A lower orbit is faster, so you catch up by going lower.
   - Needs a second ship to fly to, a "distance and closing speed" dial, and a planner for the meeting burn.
4. **Easier and harder settings.** For example: more or less help from the coach, a wider or narrower safe landing speed, and fuel to spare or just enough. It could suggest a change after a few crashes or a run of easy wins.

### Known gaps

- Some Space Academy words are only in the study cards and tests, and no mission uses them: **rendezvous** (see docking, above), **Lagrange point**, **plane change**, **eccentricity**, **semi-major axis**, **true anomaly**, **ascending node**, the **rocket equation**, **vis-viva**, and **Kepler's first and third laws**. Work them into coach steps where they fit.
- No mission needs a plane change, because the Moon and planets all line up with Earth's Equator in the game. A satellite mission to a tilted orbit would teach it.
- The Mercury slingshot and the Grand Tour each line up only once per flight. After a missed window, the guide offers to go back in time.

## Ocean Lab

### Next

1. **Playtest on real devices.** Ocean Lab has been tried on one phone, and the new lion ran smoothly on it. The other new animals have only been tested in a desktop browser, including at phone and tablet sizes.
   - Play a voyage and a photo trip on the phone or tablet it will really be used on. Check that the sea, the coasts and the animals move smoothly, and listen to the sounds.
   - Watch how he finds an animal without **Show me**. Are the clue and the direction enough?
   - Is a 3-star photo hard enough to feel good, and easy enough not to frustrate him?
   - Sail into Portland, Valparaíso and Tokyo, the busiest cities. If they stutter, draw fewer houses on small screens.
2. **Explorer Mode: the Pacific.** The journal's last page already points there.
   - Start with the Galápagos Islands, where Darwin landed in 1835: giant tortoises, marine iguanas, blue-footed boobies, finches, and the only penguins that live at the Equator.
   - Continue Darwin's voyage on the Pacific side, and compare finch beaks the way he did.
   - Then plan more of the Pacific, using the same camera, journal and animal builder.

### Known gaps

- On a phone lying on its side, the controls cover most of a city's skyline, and the city's fact is only read aloud by the 🔈 button.
- Coasts on the open ocean are cartoon hills shaped by the real coastline. Only the 13 city ports show their real skyline.
- The 15 island ports share one harbor, and wild coasts share one beach in six kinds of landscape.

## Everything else

Nothing here yet.
