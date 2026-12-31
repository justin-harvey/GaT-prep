# Brain Blasters

Brain Blasters is a free, comic-book-themed practice site that introduces young children to the question formats used on the Cognitive Abilities Test (CogAT), Level 8. Many school districts give this test in 2nd grade when screening for gifted and talented programs.

The main site is a single self-contained HTML file. The bigger games, Waffle Works, Science Quest, Earth Layers Lab, Orbit Lab and the Time Machine, have their own folders. It needs no account, no server and no installation, and it works without an internet connection.

## Games and labs

Everything opens from the home screen, or from **Explore** (`explore/index.html`), one page with a picture card for almost 200 planets, places, cities, animals, missions and games. Puzzle Maker, the team games and the "Together" labs are inside Team Up.

**CogAT practice**

| Area | What it is | Cost |
|---|---|---|
| [Missions](#how-it-works) | Nine missions, one for each CogAT question type, plus a Surprise Mission that mixes them | Free |
| [Challenge Mode](#challenge-mode) | Harder versions of all nine question types | Free, and earns arcade tokens |

**Words and numbers**

| Game | What it is | Cost |
|---|---|---|
| [Waffle Works](#waffle-works-free-times-tables-game) | Memorize the times tables up to 10 × 10, one waffle at a time | Free, and earns arcade tokens |
| [Word Detective](#word-detective-free-vocabulary-game) | 98 vocabulary puzzles of five kinds, with a Word Notebook | Free, and earns arcade tokens |
| [Number Catcher](#number-catcher-free-math-game) | Catch two falling numbers that add up to the target | Free |

**Labs**

| Lab | What it is | Cost |
|---|---|---|
| [Gear Lab](#gear-lab-free-bonus-game) | 10 gear machines that build a rocket | Free |
| [Circuit Lab](#circuit-lab-free-bonus-game) | 8 electric circuits that build a robot, then a Free Build sandbox | Free |
| [Build Lab](#build-lab-free-bonus-game) | 8 tower and bridge builds with live gravity that build a town, then a Free Build sandbox | Free |
| [Beat Lab](#beat-lab-free-music-maker) | A chiptune music maker with DJ tools and 12 Music Missions | Free |
| [Science Quest](#science-quest-free-3d-science-game) | A 3D lab escape with 12 second-grade science questions and three lab sizes | Free |
| [Earth Layers Lab](#earth-layers-lab-free-earth-science-sandbox) | A falling-sand sandbox through the five layers of the Earth, with 10 missions, fossils, minerals and volcanoes | Free |
| [Orbit Lab](#orbit-lab-free-3d-rocket-lab) | A 3D rocket simulator with 14 missions, including landings on the Moon, Mars and Venus, a gravity assist to Mercury, an orbit around Jupiter and a Grand Tour of the giant planets, plus Free Flight, a tour of all eight planets and a Space Academy | Free |
| [Dig Lab](#dig-lab-free-bulldozer-and-excavator-game) | Drive a 3D bulldozer and excavator, from easy Free Dig to lessons and real two-joystick controls | Free |
| [Time Machine](#the-world-time-machine) | Spin the Earth through 200 million years, or watch Portland, Maine grow from long ago to today | Free |
| [Animal Lab](#animal-lab-and-playing-as-an-animal) | Be 11 real animals: a whale, a fox, a sloth, an elephant and more. All open from the start | Free |

**Arcade and team play**

| Area | What it is | Cost |
|---|---|---|
| [Arcade](#progress-and-rewards) | Sticker Pong, Sticker Invaders, Sticker Dash, Sticker Smash and Sticker Match | Tokens |
| [Team Up](#team-up-two-player-co-op) | For an older and a younger child: Team Puzzles, Puzzle Maker, Team Catcher, and Gear Lab, Circuit Lab and Build Lab Together | Free |
| [Team Up](#team-up-two-player-co-op) arcade games | Team Match and Team Invaders | Tokens |

**Live site:** https://justin-harvey.github.io/GaT-prep/

**Before every commit that changes Orbit Lab files:** run `python3 tools/stamp.py`. It gives each changed file a new address in the pages, so nobody gets a mix of old and new files after an update (`--check` only looks). `orbit-lab/ready.js` is the backup: if a page can't start, it gets fresh files and tries again once, and then shows a **Try again** button.

## Recent updates

- **Dig Lab.** A free 3D game with a bulldozer, an excavator and dirt he can really push and dig. Free Dig is just for fun, Operator School teaches every lever with Gizmo and Captain Waffle, and Real Operator has the full controls and five scored jobs. It has a big picture on the home screen and cards on the Explore page.
- **Explore.** One page with a picture card for everything: visit a planet, fly over a city, find a wild animal, or work at the Fish Pier. Each card goes straight there. The home screen has big picture doors, too, and all 11 animals can be played right away.
- **What's next after a time machine.** When he finishes one side of the harbor, the ending suggests the other. When he finishes both, he earns the Both Sides of the Bay badge, and it suggests the World Time Machine, then the Fish Pier or Portland today. The front page marks the side to try next.
- **Portland Time Machine: its own front door.** A big button on the home screen opens a page with both sides of the harbor: Portland and South Portland. He can also step into the past from his boat or his plane, any time he's in Portland, and come back to the very same spot.
- **Real people in the past.** Wabanaki families, a fisherman, shoppers, soldiers and beach crowds have faces, hands and clothes, and they move. Two horses in harness drink from the tub in Willard Square, and great blue herons fish in the shallows.
- **No more emojis.** Every sticker, badge, button and sign on the main page, in Earth Layers Lab and all through Orbit Lab is now an original drawing in the same comic style. They look the same on every phone, tablet and computer.
- **The Fish Pier.** He can sail up or land the seaplane at the real Fish Pier in Portland, Maine, and step ashore. He tours the *Blueberry*, a fishing boat with a working winch and net. He measures lobsters by Maine's rules. At the Gulf of Maine Research Institute he meets 12 sea animals, builds a food chain, tests a net that lets cod swim free, solves the case of the mystery fish, reads a temperature map, and counts a tank to make a bar graph. See [The Fish Pier](#the-fish-pier) below.
- **The Harbor Time Machine.** A slider that runs Portland's waterfront from long ago to today, seen from the bay. He watches Commercial Street rise out of the water, giant grain elevators come and go, and the Fish Pier get built. He meets the fishing boat of nine different times, solves six time mysteries, and lines boats up from old to new.
- **The Fort Time Machine.** The other side of the water: Fort Preble's giant walls, Willard Beach and its casino, Willard Square, and the fishing shacks on Fisherman's Point. He digs clams at a Wabanaki summer camp, pulls up lobster traps like a fisherman of 1910, and puts the fort's fallen stones back.
- **Christmas in Portland, Maine.** Portland and South Portland are a 13th city in Ocean Lab and Sky Lab, built from real government maps: the true shoreline, hills and streets, and about 7,900 buildings. He sails or flies past Spring Point Light, Bug Light, Fort Gorges, Commercial Street's wharves and the Casco Bay Bridge, which opens for tall ships. Along the Eastern Promenade a little steam train with Christmas lights puffs through the snow to the North Pole, where Santa waves. A button changes winter to summer. See [Portland, Maine](#portland-maine) below.
- **One way to go back.** A white ← button at the top left of every menu and game goes back one step, and it says where. Yellow buttons go forward.
- **Time machines show him how.** The first time, a small sign walks him through GO, STOP, look closer and GO again. The pause menu's **How it works** shows it again.
- **Animal Lab, and 11 animals to be.** Eleven of the animals in the explorer's journal have a 🎮 sign. Photograph one, and a **Be the…** button opens a game where he *is* that animal. **Animal Lab** has all 11 games in one place, open from the start.
- **Be the Guanaco.** He *becomes* the llama's wild cousin in Patagonia. He eats a cactus, stands guard on a hill, spots a puma in the grass, warns everyone with a laughing alarm, and runs 35 miles an hour with the herd. Then there's the family poop pile, a dust bath, a spitting contest, and a brand-new baby who needs help standing up.
- **Be the Sperm Whale.** He *becomes* the biggest hunter in the sea. The deep is pitch black, so he sends out clicks, and each one lights up the sea floor as it goes by: a sunken ship, rock towers, a coral garden, and squid. He wrestles a giant squid, joins a circle of whales to keep the baby safe from orcas (with a poop cloud, which is real), learns to talk in clicks, and naps standing up.
- **Be the Arctic Tern.** He *becomes* the Arctic tern he photographed in Iceland. He hangs still in the air, dives for little fish, brings one to his partner, and chases a fox away from the eggs. Then comes the longest trip any animal makes: he flies with a flock past palm islands, rides an S-shaped river of wind through the night, reaches the icebergs, and comes all the way home.
- **Be the Bald Eagle.** He *becomes* the bald eagle he photographed in Maine. He rides warm air way up high, uses his eagle eyes to find a moose, swoops down and snatches fish, rows a giant one to shore with his wings, builds a nest that ends up heavier than a car, feeds his chicks, and teaches his young one to fly.
- **Be the Alligator.** He *becomes* a mother alligator in the Everglades. She floats like a log until a bird lands on her, snaps up fish, digs a pool that other animals share, builds a nest, and bellows so low that the water dances on her back. Then she carries eight babies to the water in a very gentle mouth.
- **Be the Sloth.** He *becomes* the sloth he photographed in the Amazon. Everything is slow, and that's how he wins: he climbs hand over hand, holds still when a harpy eagle looks his way, turns his head 270 degrees, does the once-a-week poo dance, swims a river, and gives a baby sloth the slowest high five in the world.
- **Be the Forest Elephant.** He *becomes* a forest elephant at Loango in Gabon. His trunk grabs fruit, slurps up water and sprays his cousin. He takes a mud bath, plants a tree the way elephants really do (plop!), calls his family with a rumble, pulls a stuck calf out of the mud, and walks everyone to the beach at sunset.
- **Be the Penguin.** He *becomes* a gentoo penguin in the Falkland Islands. He waddles down the penguin road to the sea, flies underwater at 22 miles an hour, chases fish through the kelp, leaps for air and out-turns a sea lion. Then he surfs a real breaking wave and skids up the beach on his belly. On land he brings pebbles to his partner, catches a neighbor stealing one, and gets chased by his own hungry chicks.
- **Be the Arctic Fox.** He *becomes* a young Arctic fox in Svalbard. A map shows the trip over the sea ice to Greenland. There he trots through the snow leaving paw prints, turns until both ears match, and pounces nose first until only his legs and tail stick out. He buries a snack, sleeps through a snowstorm under the northern lights, waits for a polar bear's leftovers, and walks home while the snow melts and his white coat turns brown. Six pups are waiting in the den.
- **Be the Flamingo.** He *becomes* a flamingo on the Skeleton Coast: gray, young and hungry. He wades a warm lagoon, stomps left, right, left, right until the mud swirls, swings his upside-down beak to catch shrimp, and turns pinker with every meal. Then he copies the flock's dance, builds a mud nest shaped like a little volcano, and hatches a fluffy gray chick who follows him around.
- **Be the Whale.** He *becomes* the humpback whale he photographed off Newfoundland. He swims a bay above and below the water, comes up to blow a giant spout and fill his air, gulps pink krill with a huge open mouth, blows a net of bubbles, leaps out of the sea and dives 200 feet to an old anchor.
- **Sky Lab.** A new part of Orbit Lab where he flies a red seaplane with Captain Waffle over the cities from Ocean Lab. He takes off from the harbor, follows rings past the Opera House, under the Golden Gate Bridge and around the Statue of Liberty, learns a short fact at each famous sight, and splashes down between the buoys. Nothing can crash. Flight School comes first: he checks the plane with Gizmo, learns the controls from Captain Waffle, and earns his pilot wings. He can also just fly around, do loops and rolls, sit in the pilot's seat, and see the city lights at night. It works with a keyboard, or two thumbs on a tablet or phone. Dives have no speed limit.
- **True-to-size animals.** The big animals in Ocean Lab are now as big as large real ones: a 54-foot sperm whale, a 50-foot humpback, an 11-foot elephant and a 17-foot giraffe. `tools/animals/sizes.html` shows them side by side.
- **Ocean Lab.** A new part of Orbit Lab where he sails a small boat in a 3D cartoon ocean. Ten voyages teach how sails work, how to steer by chart, compass and stars, and how to cross the real Atlantic on the trade winds. Storms raise swells more than 5 meters tall. In Free Sail he can cross any ocean, watch the coast rise on the horizon and land at 27 ports or on any wild shore. Open it from Orbit Lab's start screen. See [Ocean Lab](#ocean-lab-part-of-orbit-lab) below.
- **Ocean Lab: Explorer Mode.** He sails to 12 wild places around the Atlantic, photographs 50 animals from the water, and fills an explorer's journal with his own photos, facts and questions. There are polar bears in Svalbard, lions and elephants on the beaches of Africa, jaguars at the mouth of the Amazon, penguins in the Falklands and moose in Maine. **In Darwin's Wake** follows Charles Darwin's Atlantic stops on HMS *Beagle*, comparing animals the way he did. See [Explorer Mode](#explorer-mode) below.
- **Explorer Mode: all 50 animals look real.** Every animal has been sculpted again with a smooth surface and true proportions, in the style of Captain Waffle and Gizmo. Zebras have crisp stripes, wings unfold feather by feather, whales bend their tails to dive, and everyone blinks calm, sleepy eyes. The animals move better, too: feet stay planted, giraffes and flamingos bend their long necks to eat, and the hippo opens his whole mouth to yawn. The journal's pictures and gray shapes match. His photos, stars and badges are unchanged. Also fixed: a rare black screen while following a diving bird.
- **Ocean Lab: real cities.** The 12 mainland ports in Free Sail used to share one round island. Now each is a city with its own coastline, skyline and landmarks: New York, Sydney, San Francisco, Rio, Cape Town, Valparaíso, Lisbon, Mumbai, Dakar, Tokyo, Perth and the Panama Canal. He can sail past the Statue of Liberty and under the Golden Gate Bridge. The skyline rises on the horizon as he gets close, the windows light up at night, the chart names the landmarks, and each city has a short fact. Island ports, voyages and saved games are unchanged.
- **Number Catcher and Word Detective: new art.** Number Catcher is now an apple orchard: the numbers are apples, and Captain Waffle runs along with the basket on his head. In the first two rounds the partner number is a golden apple. Word Detective is a detective agency, with Captain Waffle in a fedora, Gizmo with a mustache and a notebook, cases pinned to a corkboard, and a badge that shows how many words are left until the next rank. The numbers, clues, ranks and saved words are unchanged.
- **Team Up: new art.** Captain Waffle and Gizmo share a high-five on the menu and every time the team wins, with confetti. Each player's sticker sits on a red or blue hero badge, so it's clear whose turn it is. Team Invaders has flying saucers and friendly aliens, Team Catcher is in a sunny meadow, and Team Match has our own characters on the cards. The puzzles, rules, scores and saved puzzles are unchanged.
- **Beat Lab: a band on stage.** Gizmo plays the keyboard, Circuit Lab's robot is on drums and Captain Waffle is the DJ, and each one moves when their notes play. The grid is now a glowing pad machine right under the stage, every sound has its own picture, each scene button shows a small map of its notes, and the next Music Mission is shown beside PLAY. All the sounds, songs, missions and saved music are unchanged.
- **Gear Lab: Orbit Lab's rocket and a rocket factory.** The rocket he builds now has the same shape and colors as the one in Orbit Lab. It stands outside the factory window while he builds a machine: parts he hasn't earned yet show as a blueprint, and each one fills in when its machine works. The gears, fans, pumps, cranes and robot arms are redrawn on a pegboard wall, and Captain Waffle helps in a hard hat. The machines, stars and saved progress are unchanged.
- **Circuit Lab: new art.** The robot he builds is a new character in the same style as Gizmo. Parts he hasn't earned yet show as a blueprint, and each one fills in with color when its circuit works. He now stands beside the board while a circuit is being built, and dances in Free Build. Gizmo helps in lab goggles. The battery, light, motor, buzzer, switch, LED and toy box items are all redrawn, on a blueprint workbench. The circuits, stars and saved progress are unchanged.
- **Waffle Works.** A free times tables game. Every multiplication fact is a waffle (6 rows of 7 pockets is 42), and hard facts are sliced into easy ones. It spaces out practice so facts stick, tells stories that need two steps, and earns arcade tokens for right first tries. It lives in the `waffle-works/` folder. See [Waffle Works](#waffle-works-free-times-tables-game) below.
- **Earth Layers Lab: fossils alive, and two explorers.** Each fossil's Field Guide page now shows the plant or animal when it was alive, with a note on what scientists know and what is a guess. Captain Waffle welcomes new players in a hard hat with a rock hammer, and he and Gizmo explain the science when a mission is finished. `node tools/earth_alive.js` draws the scenes, and `tools/characters/explorers.py` dresses the characters.
- **Captain Waffle and Gizmo in 3D.** The two heroes have been redrawn as 3D models. On the cover they are live: drag to spin them, tap to make them wave or jump. They also celebrate when a mission is finished. The models, stills, comic ink and pixel art versions are in the `characters/` folder for every game to use. See [Characters](#characters) below.
- **Earth Layers Lab: treasures you can recognize.** All 12 fossils and minerals have new drawings, a detailed one in the Field Guide and a bigger one in the ground, and the 7 rock pages have pictures too. When something is dug out, the dust clears and it lifts out before its card opens. Worlds saved earlier get the new drawings wherever there is room around a treasure. `node tools/earth_art.js` rebuilds the pictures.
- **Earth Layers Lab: new world art.** The world now has a painted "Storybook" look: a sun, clouds and hills with a slow day and night, trees and grass, textured rock, a volcano whose cracks glow as pressure builds, ash clouds, slow currents in the mantle, a swirling outer core, a crystal inner core, and warm light around lava. Trees grow back after a fire, and plants wither if their ground is dug away. The rules and colors are in `earth-lab/ART.md`.
- **Orbit Lab.** A free 3D rocket simulator inspired by Kerbal Space Program. Choose engines, fuel, boosters and launch angles, then fly fourteen missions, from a first hop into space to landings on the Moon, Mars and Venus and a Grand Tour of the four giant planets, plus Free Flight. Tour all eight planets in 3D. It lives in the `orbit-lab/` folder and opens from the home screen. See [Orbit Lab](#orbit-lab-free-3d-rocket-lab) below.
- **Earth Layers Lab: saved worlds and Undo.** The world now saves by itself and is still there after closing the page. ↩️ Undo takes back up to 15 steps, including meteors, eruptions and a brand-new Earth. 🗺️ Worlds keeps three more Earths, saves a picture, and holds the Labels and New Earth buttons. The Brain Blasters backup file now includes the Lab's stars, treasures and worlds; older backup files still load and leave the Lab as it is.
- **Earth Layers Lab: safety and fixes.** Blasts now give one soft flash instead of a rapid string of them, and the device's reduced-motion setting turns off flashing and shaking. Quick taps always draw, two fingers no longer draw a bar, and hidden treasure stays hidden until it's dug out or scanned. The volcano and core missions now need a volcano the player built and a real tunnel from the surface. Old lava slowly weathers away, so volcanoes no longer bury the world. Opening `earth-lab/index.html?test` runs a set of checks on a throwaway save.
- **Earth Layers Lab: tilt mode and Field Guide.** Tap 📱 and tilt a phone or tablet to change which way gravity pulls: water, lava, sand and smoke flow the new way and liquids slosh. A quick shake starts an earthquake, and on a computer the arrow keys tilt. The new 📖 Field Guide (under ⭐) has a full page for every fossil, mineral and rock found, with quick facts, how it forms, fun facts and a hint for anything not found yet. See [Earth Layers Lab](#earth-layers-lab-free-earth-science-sandbox) below.
- **Earth Layers Lab.** A free falling-sand sandbox set in a slice of the Earth, from the sky to the inner core. Pour sand, water and lava, plant TNT, call down meteors and build volcanoes that erupt; dig up fossils and minerals hidden in the right layers; and complete 10 missions. It lives in the `earth-lab/` folder and opens from the home screen. See [Earth Layers Lab](#earth-layers-lab-free-earth-science-sandbox) below.
- **Hardstyle in Beat Lab.** A 🔥 Hardstyle drum kit (distorted kick, big clap, open hat), a 🎸 Hard Lead sound, four new samples (reverse bass, screech, hard kick, air horn) and a 150 BPM Hardstyle example song. See [Beat Lab](#beat-lab-free-music-maker) below.
- **Science Quest.** A free 3D science lab game: walk through the lab, answer 12 second-grade science questions to open the doors, and zap silly germs on the way out. Wrong answers cost nothing, and a Read it to me button reads each question aloud. It lives in the `science-quest/` folder and opens from the home screen. See [Science Quest](#science-quest-free-3d-science-game) below.
- **Build Lab.** A free structures game inspired by World of Goo: build towers and bridges from wobbly blobs while gravity pulls on everything, then predict whether they'll survive an earthquake shake, a bird landing, or a truck crossing. Eight builds teach triangles, wide bases, cantilevers, supports and deep bridges, and each adds a building to Blob Town. See [Build Lab](#build-lab-free-bonus-game) below.
- **Progress backup.** The Grown-Up Corner can save all progress to a file and load it back, to keep a safe copy or move to another device. Reset now starts the learning over while keeping the child's creations (Beat Lab songs, loops and recordings, the Free Build circuit, and the Puzzle Book). See [Parent settings](#parent-settings) below.
- **Beat Lab.** A free chiptune music maker inspired by No Man's Sky's ByteBeat: tap a 16-step grid to place notes and drums, then change the tempo, key, octave, scale and sound while it plays. DJ-style tools include four scenes with a Song Mode, a mixer with mute and solo, live effects (echo, reverb, filter, wobble), a Loop Library and a 🎤 sample row that can record sounds from the microphone. Twelve Music Missions teach beat, tempo, pitch, octaves, scales, rhythm, mixing and song structure. See [Beat Lab](#beat-lab-free-music-maker) below.
- **Circuit Lab.** A free bonus game about simple electric circuits: 8 circuits that teach loops, conductors, short circuits, switches, series and parallel lights, batteries and LEDs. Each circuit powers one part of a robot, which wakes up at the end. Finishing the robot unlocks Free Build, a sandbox for building any circuit. See [Circuit Lab](#circuit-lab-free-bonus-game) below.
- **Gear Lab rocket build.** Gear Lab's 10 machines now each build one part of a rocket (launch pad, engine, fins, boosters and so on), and the finished rocket counts down and blasts off. See [Gear Lab](#gear-lab-free-bonus-game) below.
- **Word Detective.** A free vocabulary game built on word relationships: sentence completion, opposites, same meaning, belongs together and word analogies, with a Word Notebook and automatic review of missed words. See [Word Detective](#word-detective-free-vocabulary-game) below.
- **Team Up for siblings.** A new two-player co-op area lets an older child play alongside a younger sibling (around kindergarten age): turn-taking Team Puzzles, a Puzzle Maker where the older child builds puzzles for the younger one, and co-op versions of Number Catcher, Match and Invaders. See [Team Up](#team-up-two-player-co-op) below.
- **Works offline, with a Linux app installer.** The fonts are now built into the page, so it runs with no internet connection and makes no outside requests. A small script adds it to the Linux app menu (see below).
- **Original illustrations throughout.** Every picture in the word puzzles (more than 200 in total) and every counting object in the number puzzles is now an original drawing instead of an emoji. The drawings look the same on every device.
- **Picture names.** A short name appears under each puzzle picture to help with unfamiliar drawings. Parents can turn names off for test-style practice.
- **Easier counting.** Objects in the number puzzles are arranged in rows of five, so a group of seven shows as a row of five and a row of two.
- **Two-player Pong.** Sticker Pong can be played against the computer or as a two-player match on one keyboard or touchscreen. The second player chooses their own sticker.
- **New arcade games.** Sticker Smash (brick breaker) and Sticker Match (memory) joined Pong, Invaders and Dash.
- **Number Catcher.** A free addition game that never costs tokens.
- **Rewards tuned toward weaker areas.** Arcade games cost 2 tokens by default, and Challenge missions in the child's four weakest question types earn double.

## Purpose and limitations

The goal is familiarity, not test preparation in the drilling sense. A child who has seen these question formats before is less likely to be thrown by them on test day. The site is designed around short, low-pressure sessions.

Please keep in mind:

- This is not an official CogAT product, is not affiliated with the test's publisher, and does not predict a score.
- The CogAT compares children to others of the same age, so heavy practice is not recommended. A score inflated by drilling can lead to a placement whose pace doesn't fit the child.
- Districts use different tests and levels. Confirm with your school which assessment it uses.

## How it works

The site is organized into three "worlds," one for each CogAT battery. Each world has three missions, and each mission covers one question type:

| Battery | CogAT question type | Mission name in the site |
|---|---|---|
| Verbal | Picture Analogies | Match Makers |
| Verbal | Sentence Completion | Riddle Room |
| Verbal | Picture Classification | Who Belongs? |
| Quantitative | Number Analogies | Number Machines |
| Quantitative | Number Puzzles | Balance Bridge |
| Quantitative | Number Series | Bead Patterns |
| Nonverbal | Figure Matrices | Shape Swap |
| Nonverbal | Figure Classification | Shape Squad |
| Nonverbal | Paper Folding | Hole Punch Hero |

Each mission is five questions, with no timer and no failing:

- A wrong answer is grayed out, and the child tries again.
- A hint appears after a second miss, and every answer comes with a short explanation of why it's right.
- The first time a child plays a mission, a character gives a strategy tip, such as making a sentence to solve an analogy.
- Number and shape questions are generated fresh each time, so they don't repeat. Word questions come from a hand-written set of about 70, plus about 80 more in Challenge Mode.
- A "Surprise Mission" mixes five random question types.

Each completed mission ends with a short movement break (for example, "do five frog hops"), a collectible sticker, and an optional challenge to invent a similar puzzle for a parent to solve.

The format is designed with active, easily bored learners in mind: short tasks, frequent movement breaks, and the child's choice of what to work on.

## Illustrations

All puzzle pictures are original, hand-made SVG drawings in a consistent comic style: more than 200 pictures for the word puzzles, plus the counting objects used in the number puzzles. Unlike emoji, they look the same on every phone, tablet and computer, and each was checked for whether a young child can recognize it at puzzle size.

- A short name appears under each picture by default. Parents can turn names off in the Grown-Up Corner, since the real test uses unlabeled pictures.
- Counting objects are arranged in rows of five to make groups easier to count accurately.
- Stickers, badges, buttons and signs everywhere on the main page, in Earth Layers Lab and in Orbit Lab come from one file, `pictures.js`, with 352 drawings. The emoji stays in the page's text and the script shows our drawing in its place, so new pages only need to load that file. To add or change one, edit the lists in `tools/pictures/` and run `python3 tools/pictures/build.py`. An emoji with no drawing shows as a plain emoji.
- The shape puzzles (matrices, classification and paper folding) are drawn by the site itself and generated fresh each time.

## Characters

Captain Waffle and Gizmo live in the `characters/` folder as animated 3D models (`.glb`, with Blender files), with stills, comic ink and pixel art made from the same models. Any game can add them with one script; [characters/README.md](characters/README.md) shows how, and `characters/index.html` shows everything in the folder.

The main page has small stills built in, so it still works as a single file. When the `characters/` and `orbit-lab/` folders are next to it and the browser supports 3D graphics, the cover and the Mission Complete screen swap the stills for the live models. With data saver on, the stills stay.

## Challenge Mode

For children who find the standard questions easy, a Challenge Mode toggle on the mission map switches every question type to a harder version, closer to the style of the next level (CogAT Level 9):

| Question type | Challenge version |
|---|---|
| Picture Analogies | Analogies with written words |
| Sentence Completion | Fill-in-the-blank sentences and riddles with several clues |
| Picture Classification | "Which one doesn't belong," with pictures and with words |
| Number Analogies | Two-step rules, such as "double it, then add 1" |
| Number Puzzles | Longer equations, and puzzles where pictures stand for numbers |
| Number Series | Number patterns with growing, alternating or interleaved steps |
| Figure Matrices | 3x3 grids, and shapes that change in two ways at once |
| Figure Classification | Grouping by number of sides, curved vs. straight edges, or two shared traits |
| Paper Folding | Diagonal folds, folds from different sides, and double folds |

## Progress and rewards

**Mission checklist.** The home screen lists all nine missions. A mission is checked off when the child gets all five questions right on the first try, with a separate gold mark for doing the same in Challenge Mode.

**Arcade.** Tokens can be spent on short arcade games. The games use the stickers the child has collected, so the collection carries over into play.

Most tokens come from Challenge Mode. Regular missions don't earn any:

| Challenge mission | Completed | All correct on first try |
|---|---|---|
| Standard | 1 token | 2 tokens |
| Bonus mission | 2 tokens | 4 tokens |
| Surprise Challenge | 2 tokens | 4 tokens |

While the arcade is on, each closed Word Detective case and each finished round of Team Puzzles also earns 1 token. [Waffle Works](#waffle-works-free-times-tables-game) earns up to 3 tokens a shift, plus 3 for each times table learned.

Bonus missions are the four question types with the child's lowest first-try accuracy. They're marked on the mission map, and the list updates automatically as the child improves. This steers rewards toward the areas where practice helps most.

Each game costs 2 tokens by default. Parents can set this to 1, 2 or 3. Every game has a natural end, so a session doesn't turn into open-ended screen time:

| Game | Description | Ends when |
|---|---|---|
| Sticker Pong | Pong against a computer opponent that starts easy and adapts to the child's skill, or a 2-player match on one keyboard (W/S vs. ↑/↓) or touchscreen | 1 player: the child misses 3 times. 2 players: first to 5 points |
| Sticker Invaders | A Space Invaders-style shooter with waves that speed up | The invaders reach the player |
| Sticker Dash | An endless runner similar to the offline dinosaur game in Chrome | The first collision |
| Sticker Smash | A brick breaker with levels | The child misses 3 balls |
| Sticker Match | A memory game with 8 pairs; fewer flips scores higher | All pairs are found |

All games work with a mouse, keyboard or touchscreen.

**Two-player Pong.** On the Pong start screen, players choose one player (against the computer) or two players. In a two-player match, the left player uses W and S and the right player uses the up and down arrow keys. On a touchscreen, each player drags on their own half of the screen. The second player picks their own sticker, both paddles are the same size, and the first to 5 points wins. Two-player results don't affect the one-player best score.

## Waffle Works (free times tables game)

Waffle Works helps a child memorize the multiplication facts up to 10 × 10. Captain Waffle and Gizmo run a waffle kitchen, and every waffle is a fact: 6 rows of 7 pockets is 42. It isn't CogAT content. It opens from the home screen or the arcade.

- **A shift** is 12 orders and a Big Order, about 5 minutes. The child types each answer from memory instead of picking from a list, then taps **Next waffle** when ready.
- **Show me the waffle** slices a hard fact into easy ones. 7 × 8 becomes 5 rows (40) and 2 rows (16), and the child adds them up. A wrong answer shows the same picture.
- **Turned waffles.** 6 × 7 and 7 × 6 count as one fact, so there are 55 to learn, not 100. Tables come in the order 2, 10, 5, 1, 3, 4, 9, 6, 7, 8, and each one brings one fact fewer than the last. The 8s have only one new fact, 8 × 8.
- **The Mega Waffle** is a times table chart that fills in: batter for facts being learned, syrup for facts he knows, and a topping for facts he has memorized. Tapping a pocket explains that fact. Knowing a whole table wins its topping.
- **Mystery orders** ask a memorized fact backwards (? × 7 = 42), which leads into division.
- **Big Orders** are story problems built from facts he has met. Most take two steps, and some are division stories.
- **Waffle Rush** is a 60-second game with facts he has already met. It opens after 8 facts and has no effect on tokens.

**How the practice is planned.** Only a few new facts are in play at a time, and a missed fact returns after three other orders. A known fact comes back the next day, then after about 3, 8 and 30 days. A fact counts as memorized only after quick right answers (about 4 seconds) on at least two different days. No timer is shown during a shift.

| Tokens | Earned for |
|---|---|
| 1 | 6 to 9 of 12 right on the first try |
| 2 | 10 or more of 12 right on the first try |
| +1 | The Big Order right on the first try |
| +3 | Knowing a whole table for the first time |

It's a separate page in the `waffle-works/` folder and saves its progress in the browser. Tokens are added on the next visit to the home screen. `facts.js` decides what to ask and how to explain it, and `game.js` draws the kitchen. `node waffle-works/tests.js` checks every explanation and story, then has pretend children play for up to 60 days. The chef pictures are made by `tools/characters/chefs.py`.

## Word Detective (free vocabulary game)

Word Detective builds vocabulary through word relationships instead of flashcards, which is closer to how the CogAT's verbal questions work. It is free, never costs a token, and is reached from the "Word Detective" button on the home screen or the arcade.

| Case type | What it asks | Related CogAT question type |
|---|---|---|
| Which Word Fits? | Pick the word that makes sense in a sentence with a blank | Sentence Completion |
| Opposites | Pick the word that means the opposite (with a same-meaning "trap" answer) | |
| Same Meaning | Pick the word or phrase that means the same thing | |
| Belongs Together | Three words go together; pick the one that belongs with them | Verbal Classification |
| Word Analogies | "Puppy is to dog as kitten is to ..." | Verbal Analogies |

There are 98 hand-written puzzles built around about 60 grade-appropriate words (such as enormous, fragile, nocturnal, persevere and astonished). Each case is 8 clues of one type, or a Mystery Mix that rotates through all five types. After each answer, a Clue Card gives a kid-friendly definition and an example sentence.

- **Review.** Any clue answered wrong comes back in a later case, marked "Second look," until it is answered right on the first try.
- **Word Notebook.** Words appear in the notebook once he meets them, and earn a star (mastered) after 2 first-try correct answers. Tapping a word reads it aloud with its definition.
- **Ranks** go from Rookie Detective to Master Detective based on words mastered.
- Questions are read aloud when Auto-read is on, and every question has a Read button. If the arcade is on, each closed case earns 1 arcade token.
- The Grown-Up Corner shows cases closed, words mastered, clues waiting for review, and the first-try rate for each puzzle type.

## Gear Lab (free bonus game)

Gear Lab is a set of 10 machine-building puzzles about gears. It isn't CogAT content: the CogAT doesn't include mechanical reasoning. It practices related skills, though: picturing how one part moves another, and following a chain of cause and effect step by step. It is free, never costs a token, and is reached from the "Gear Lab" button on the home screen or the arcade.

Each machine has a motor, one or two goals (a fan, a pump, a robot arm or a crane drum) and empty pegs. The player taps a peg to add a gear and taps again to cycle through small (8 teeth), medium (12) and large (16). Gears only connect when their teeth touch, gears placed too close together crunch (shown in red), and a loop of gears that all touch will jam. A small green dot marks each pair of gears that touch.

Before each run, the player predicts which way the goal will turn (this way, that way, or not at all). Each machine earns up to 3 stars: it works, the prediction was right, and it used the fewest possible gears. Machines unlock in order, and each solved machine adds its rule to a Gear Rule Book.

The machines are a rocket factory: each one builds a part of a rocket, and the crane machines lift their part (the fuel tank, the nose cone) on the rope. The Gear Lab screen shows the rocket filling in, with a blueprint of the parts still to build. Solving the last machine runs a countdown and the rocket takes off, and the finished rocket can be launched again from the Gear Lab screen.

| # | Machine | Rocket part | Idea it teaches |
|---|---|---|---|
| 1 | First Spin | Launch pad | Gears pass motion along when their teeth touch |
| 2 | Size Matters | Engine | Each peg only fits one size of gear |
| 3 | Which Way? | Body (paint pump) | Touching gears turn opposite ways |
| 4 | Same Way | Fins | An odd number of gears in between keeps the direction; an even number flips it |
| 5 | Speed Up | Boosters (fuel pump) | A big gear turning a small gear makes it fast |
| 6 | Slow and Strong | Fuel tank | A small gear turning a big gear makes it slow but strong (how cranes lift) |
| 7 | Jammed! | Crew cabin | A triangle of touching gears jams; fix a broken machine |
| 8 | Fewest Gears | Computer | Big gears cover more distance |
| 9 | Crane Lift | Nose cone | Speed and direction at the same time |
| 10 | Launch Day | Launch tower, then blast-off | One motor driving two machines with different goals |

After the speed machines, the results screen shows the arithmetic (for example, 16 teeth turning 8 teeth is 16 ÷ 8 = 2, so twice as fast) and points out that gears in the middle don't change the speed. Every machine was checked by a brute-force solver so that each one can be solved and the "fewest gears" star is accurate.

The rocket, Captain Waffle in his hard hat and the machine parts are drawn by `tools/characters/gear_lab.py`, using the shapes and colors of Orbit Lab's rocket (`buildShip` in `orbit-lab/world.js`). `gear_embed.py` puts the pictures inside `index.html`, so the game still works as one file with no internet.

In Team Up, "Gear Lab Together" has the older child build the machine while the younger child makes the prediction.

## Circuit Lab (free bonus game)

Circuit Lab is a set of 8 circuit puzzles about how electricity flows. Like Gear Lab, it isn't CogAT content, but it practices following a path step by step and predicting cause and effect. It is free, never costs a token, and is reached from the "Circuit Lab" button on the home screen or the arcade.

Each circuit has a battery, one or two goal parts (a light, a buzzer, a motor or an LED) and gaps. The player taps a gap to add a wire or other part and taps again to change it. Switches flip between ON and OFF, and batteries and LEDs can be flipped around. Before each run, the player predicts what the main part will do (for example bright, dim or off for a light, or which way a motor will spin). Pressing GO sends glowing dots of electricity around the loop out of the battery's + end, and lights, buzzers and motors respond.

Each circuit earns up to 3 stars: it works, the prediction was right, and it used the fewest parts. Circuits unlock in order, each solved circuit adds its rule to a Circuit Rule Book, and a Parts Guide explains each component. Each circuit also powers one part of a robot. The Circuit Lab screen shows the robot filling in, and after the last circuit the robot powers up, waves and says hello.

| # | Circuit | Robot part | Idea it teaches |
|---|---|---|---|
| 1 | Close the Loop | Antenna | Electricity needs a complete loop from the battery and back |
| 2 | Metal or Not? | Control panel | Metals conduct; wood, rubber, wax and cloth are insulators |
| 3 | Short Circuit! | Head lamp | A wire around a light skips it and makes the battery hot; fix a broken circuit |
| 4 | On and Off | Voice box | A switch opens or closes a loop; only parts in a closed loop work |
| 5 | Bright Eyes | Eyes | Lights in series glow dim; lights in parallel each glow bright |
| 6 | Double Power | Wheels | Two batteries pointing the same way give more power; opposite ways cancel |
| 7 | Which Way? | Arms | Flipping the battery reverses the flow, so a motor spins the other way |
| 8 | One-Way Heart | Heart | An LED only lets electricity through one way; one backwards LED stops the loop |

The robot, Gizmo in goggles and the circuit parts are drawn by `tools/characters/circuit_lab.py`, and `circuit_embed.py` puts the pictures inside `index.html` so the game still works as one file with no internet.

The currents come from a small circuit simulator (it solves the circuit the way an engineer would, with Ohm's law at every junction), so lights in series really are dimmer and a short circuit really does draw too much current. Every circuit was checked by trying every way to fill its gaps, so each one can be solved and the "fewest parts" star is accurate.

**Free Build.** Finishing the robot unlocks a sandbox: a 6 × 4 grid where any line can hold any part. The player picks a tool from the toolbar (wire, battery, light, motor, buzzer, switch, LED or eraser) and taps a line to place it. Tapping a battery or LED again flips it, and tapping a switch turns it on or off. The electricity flows live while he builds, a status line says what is working (or warns about a short circuit), and the creation is saved for next time. The Circuit Lab screen suggests things to try, such as lighting 3 lights at once or giving a light its own switch.

In Team Up, "Circuit Lab Together" has the older child build the circuit while the younger child makes the prediction.

## Build Lab (free bonus game)

Build Lab is a set of 8 building challenges about structures and gravity, inspired by World of Goo (with original characters and art). Like the other labs, it isn't CogAT content, but it practices spatial reasoning and predicting cause and effect. It is free, never costs a token, and is reached from the "Build Lab" button on the home screen or the arcade.

The player builds with "blobs" joined by springy strands. Dragging near the structure and letting go adds a blob, which grabs the 2 closest blobs (a ghost shows where it will go and what it will hold onto). Tapping halfway between two unjoined blobs adds a brace. Gravity is on the whole time, so heavy parts sag, squares fold, and lopsided towers tip while he builds. Strands turn red when stretched and blue when squished, darker for harder, which shows where the forces are. Undo and Reset are always available.

Each build has a goal (reach the ⭐, or join both sides of a river) and then a test, which he predicts first: an earthquake shake, a big bird landing on the end of an overhang, or a truck parking in the middle of a bridge. If it fails, Fix It puts everything back the way it was before the test. Each build earns up to 3 stars: it holds, the prediction was right, and it used few blobs. Builds unlock in order, each adds its rule to a Building Rule Book, and each adds a building to Blob Town, which celebrates when it's finished.

| # | Build | Test | Blob Town building | Idea it teaches |
|---|---|---|---|---|
| 1 | First Tower | Gentle shake | Lookout tower | Blobs and strands; build with triangles |
| 2 | Square Trouble | Shake (the scaffold lets go) | School | Squares fold; a diagonal brace makes triangles |
| 3 | Lean Machine | Shake | Leaning tower | A tower tips when its weight hangs past its base |
| 4 | Over the Edge | Bird on the end | Diving board | Cantilevers bend; a strip of triangles keeps them up |
| 5 | Halfway Rock | Truck | Footbridge | A middle support (pier) shortens the span |
| 6 | Meet in the Middle | Truck | Road bridge | Building from both ends means shorter reaches |
| 7 | Heavy Truck | Heavy truck | Truck | Deeper bridges bend less, but only if the extra layer reaches the supports |
| 8 | Sky Tower | Big shake | Sky tower | Tall towers need a wide base and triangles all the way up |

The physics is a real simulation of the kind used in engineering tools and physics games ("XPBD"), so every strand reports its actual force. Weak shapes fail the way real ones do: squares fold, overloaded strands snap, and blobs hanging in the middle of a bridge add weight without adding strength. Every build was checked with scripted solutions (and with weak designs that should fail), and the "few blobs" star is set from those solutions.

**Free Build.** Finishing Blob Town unlocks a sandbox with a river, a rock in the middle and unlimited blobs. He can test anything with a 🚚 truck or a 🌋 shake, and his structure is saved for next time.

## Beat Lab (free music maker)

Beat Lab is a simple music maker inspired by the chiptune sequencers in games like No Man's Sky. Unlike the other labs, it is open-ended: there is no right answer, just music to make. It is free, never costs a token, and is reached from the "Beat Lab" button on the home screen or the arcade.

- **The band.** A stage at the top shows who is playing: Gizmo on keys (melody), the robot from Circuit Lab on drums (boom, clap and tss) and Captain Waffle on the decks (samples). Notes light up the wall behind them from low on the left to high on the right, like a piano. Muted tracks stay still. The lights fade gently and never strobe, and everything holds still if the device is set to reduce motion. The art is made by `tools/characters/beat_lab.py`, and `beat_embed.py` puts it inside `index.html`.
- **The grid.** A loop of 16 steps (shown 8 at a time, with a strip showing where the playhead is). The top 8 rows are melody notes from the chosen scale, labeled with their note names, so whatever is tapped sounds musical. The bottom 4 rows are drums: boom (kick), clap (snare), tss (hi-hat) and a 🎤 sample row. Big numbers above the grid mark the 4 beats. Tapping a square adds or removes a note and plays it.
- **Controls.** Play/stop, tempo (60 to 200 BPM, with a slider), key (C through B), octave (2 to 6), scale (😊 Happy major, 👻 Spooky minor, 🚀 Space pentatonic) sound (square, triangle, saw, smooth sine wave, or 🎸 Hard Lead, three detuned and distorted saws) and drum kit (🕹️ Chiptune or 🔥 Hardstyle). Everything can change while the loop plays. There is also a 🎲 Random button that makes a musical pattern, a Clear button (it asks "SURE?" and clears only the scene being edited), and a button that copies steps 1–8 onto 9–16.
- **Scenes and Song Mode.** A song has four scenes (A–D), like the clips in a DAW's session view. Tapping a scene edits it, and while the loop plays it switches at the end of the loop so the beat never trips. A copy button duplicates a scene into the next empty one. Song Mode plays scenes in an order of up to 8 (for example A A B A) to build verses and choruses.
- **Mixer and effects.** Each track (melody, boom, clap, tss, sample) has 🔇 mute and 🎧 solo. Effects run live on the whole mix: echo (a tempo-synced delay), cave (reverb), bright (a low-pass filter), and wobble (the filter swept in time with the beat).
- **Loop Library.** Saves the scene being edited as a whole loop (with its tempo, key, scale and sound), or just its drums or just its melody, with an optional name. Saved loops load into any scene. Up to 30 loops.
- **Samples.** The fourth drum row (🎤) plays a sample: a built-in sound (cowbell, zap, boing, bongo, or the hardstyle sounds reverse bass, screech, hard kick and air horn) or one the player records with the microphone after a 3-2-1 countdown. Recordings are trimmed, normalized and kept to about a second, and up to 6 can be saved. They are stored only in the browser's local storage on that device and are never uploaded. The browser asks for permission the first time Record is pressed; if the microphone is blocked or unavailable, the built-in sounds still work.
- **Saving.** The song in progress (all four scenes, settings, mixer and effects) is saved automatically.
- **Hardstyle.** The 🔥 Hardstyle drum kit swaps in a distorted kick with a fast pitch drop, a big layered clap and an open hi-hat. The 🌊 Reverse Bass sample is hardstyle's off-beat bass: it swells up and cuts off just before the next kick, and it follows the song's key and tempo. Hardstyle is usually around 150 BPM.
- **Songs.** Four example songs (Space Theme, Robot Dance, Twinkle Star and Hardstyle) show what's possible; Robot Dance and Hardstyle use more than one scene and Song Mode. Loading one replaces the current song, so loops worth keeping should be saved to the Loop Library first.
- **Music Missions.** Twelve short challenges are checked automatically as he builds, and each adds a rule to a Music Rule Book. Missions only count on songs built from a clear grid, so loading an example song or pressing Random can't complete them:

| # | Mission | Idea it teaches |
|---|---|---|
| 1 | Steady Beat | The beat is the steady pulse: 1, 2, 3, 4 |
| 2 | Speed Demon | Tempo is beats per minute; bigger is faster |
| 3 | Up the Stairs | Pitch: higher rows sound higher |
| 4 | Octave Jump | An octave up is the same note, higher |
| 5 | Spooky Song | Major scales sound happy, minor scales sound spooky |
| 6 | Rock Beat | The backbeat: claps on beats 2 and 4 |
| 7 | Echo, Echo | Songs repeat patterns |
| 8 | Hi-Hat Groove | Rhythm: splitting beats into smaller pieces |
| 9 | Mute and Solo | DJs mute and solo parts to build energy |
| 10 | Sound Effects | Echo and reverb change a sound after it's made |
| 11 | Verse and Chorus | Songs have sections |
| 12 | Sample It | A sample is a recorded sound used as an instrument |

All sounds are made in the browser with the Web Audio API (oscillators and filtered noise), so it uses no sound files and works offline. A "Music words" box explains beat, tempo, pitch, octave, key, scale, rhythm, scene, sample and mix. If sound is turned off with the 🔔 button, Beat Lab shows a button to turn it back on.

## Science Quest (free 3D science game)

- Science Quest is a 3D science lab to walk around in. Its 12 second-grade science questions cover solids, liquids and gases, melting, what plants need, animal homes, bees and seeds, the five senses, magnets, weather, landforms, the butterfly life cycle, sorting by how things feel, and the Sun. It isn't CogAT content.
- Each question opens a locked door. A wrong answer costs nothing: it is crossed out and the child picks again. A **Read it to me** button reads the question and answers aloud with the browser's built-in voice.
- Silly germs wander the halls. They can be zapped with Space or the on-screen ZAP button, and bumping into one costs a little energy. A Magic Key hidden in the lab opens any one door.
- The Big Lab hides a secret bonus room (no spoilers on where!). Inside, waves of germs get bigger and faster each round, stinky clouds drift around, and Vitamin C oranges power up the zapper. Losing there never ends the game: the player is sent back to the lab with full energy, and the best wave is shown on the win screen.
- There are three lab sizes: Small Lab and Big Lab (6 questions each) and Super Lab (2 floors, 12 questions).
- Controls: W / A / S / D to walk, the mouse or arrow keys to look, E to answer a question or open a door, and 1–4 to pick an answer. On a tablet, a left stick walks and dragging looks around.
- Unlike the rest of the site, Science Quest is a separate page in the `science-quest/` folder. It opens in the same tab, doesn't save progress, and has a **Back to Brain Blasters** link on its start screen.

## Earth Layers Lab (free Earth science sandbox)

- Earth Layers Lab is a falling-sand sandbox set in a slice of the Earth showing the five classic layers, numbered ① to ⑤: the crust (with soil, sedimentary rock and bedrock), upper mantle, lower mantle, outer core and inner core. A numbered bar down the right edge shows where each layer starts and ends. The slice is squished to fit the screen, and the game says so. It isn't CogAT content.
- Materials: sand, water, lava, soil, seeds, rock, ice, oil, fire and TNT, plus meteors and volcanoes. They react: water on lava makes obsidian and steam, lava and the liquid outer core melt sand into glass, seeds grow in soil when watered, fire spreads through plants and oil and sets off TNT, and digging into the mantle releases magma.
- Volcanoes: the Volcano tool builds a cone with a pipe down to a magma chamber in the mantle. Pressure builds until it erupts (or press **Erupt**), and glowing cracks spread down the cone as it rises, and cooled lava builds up the cone. Volcanoes rest longer between eruptions as they grow, and once a lot of cooled lava has piled up, the top slowly weathers away. Rock the player draws never does. **Quake** shakes loose material and collapses caves.
- Treasure: six fossils are hidden in the sedimentary rock, five minerals in the bedrock of the crust, and diamonds in the upper mantle. **Scan** shows them for a few seconds. Digging one up shows a fact card and adds it to the collection.
- Learning: tapping a layer's label, or the globe at the top, shows its depth, temperature and a fact. The line under the game names the layer and material under the pointer, and melted rock shows as magma underground and lava on the surface.
- **Tilt mode:** tap 📱 and tilt a phone or tablet to change which way gravity pulls. Water, lava, sand, seeds and oil flow the new way, smoke and steam rise the opposite way, and liquids keep a little momentum so they slosh. The rock layers and the starting ground stay put. A quick shake starts an earthquake. An arrow in the corner shows which way gravity points. iPhones and iPads ask for permission the first time; turning on rotation lock works best. On a computer, hold the arrow keys to tilt.
- **Field Guide:** under ⭐, tabs for Fossils, Minerals and Rocks (19 pages). Each page has quick facts (where it's found, age or hardness, size), how it forms, fun facts and something to try in the lab. Seven rock and reaction pages (sedimentary rock, granite, basalt, obsidian, glass, magma and lava, steam) unlock when the player digs or makes them. Fossil pages also show the living plant or animal. Pages not yet found show a hint.
- Ten missions earn stars (make obsidian, grow a plant, erupt a volcano, dig to the outer core, complete the fossil collection, and more). Missions, the collection and the Field Guide are saved in the browser.
- **Saving:** the world saves itself every few seconds and when the page closes. 🗺️ **Worlds** has three slots for keeping favorite Earths, a 📷 button that downloads a picture, a switch for the layer labels, and 🌱 New Earth. 🔄 **Reset** in the bottom row also starts a new Earth, after asking "Sure?". ↩️ **Undo** (or Ctrl+Z) puts the whole world back to how it was before the last step, up to 15 steps. Treasure already found stays in the collection, and digging the same piece out again doesn't count twice.
- Like Science Quest, it's a separate page, in the `earth-lab/` folder. It opens in the same tab and has a **Back to Brain Blasters** link at the top.

## Orbit Lab (free 3D rocket lab)

- Orbit Lab teaches the basics of orbits by flying. It's inspired by Kerbal Space Program, with its own art, parts and missions. It isn't CogAT content.
- **Build:** pick an engine and fuel for each of two stages, add boosters, and set the launch angles (compass direction, when to start tilting, when to lie flat, and the high point to aim for). A speed budget (delta-v) bar shows whether the rocket can make the trip, and push power (thrust-to-weight) shows whether it can lift off.
- **Fly:** throttle, tilt and compass, eight pointing directions (forward/prograde, backward/retrograde, north, south, out, in, by hand, and at the planned burn), a ball compass (navball), dropping stages, and time skipping up to 1,000,000x. A map shows the path ahead, including through the Moon's gravity.
- **Plan burns:** set when to burn and how hard in each direction, and see the new path as a dashed line before using any fuel. Buttons work out common moves such as making an orbit round or going to the Moon.

| # | Mission | Goal | Idea it teaches |
|---|---|---|---|
| 1 | Touch Space | Go above 60 km and land | Thrust, gravity and coasting |
| 2 | Around the World | Reach orbit | Orbit, high point (apoapsis), low point (periapsis) |
| 3 | Weather Watcher | Satellite at 300 km | The two-burn move (Hohmann transfer) |
| 4 | Map Maker | Satellite over the poles | Orbit tilt (inclination) and launch direction |
| 5 | Sky Phone | Satellite at 3,579 km | Lap time and geostationary orbit |
| 6 | Goodbye, Earth | Never come back | Escape speed |
| 7 | Moon Loop | Satellite around the Moon | Aiming ahead, aim fixes, catch burns |
| 8 | Moon Landing | Touch down gently | Landing on engine power |
| 9 | Mission to Mars | Land on another planet | Launch windows, phase angle, orbits around the Sun, landing with thin air |
| 10 | Venus Dive | Aerobrake into orbit, then land | Flying toward the Sun, aerobraking, landing in very thick air |
| 11 | Mercury Slingshot | Fly past Mercury by way of Venus | Gravity assist, hyperbolic paths |
| 12 | Jupiter Deep Dive | Put an orbiter around Jupiter | The Oberth effect |
| 13 | Saturn Express | Fly past Saturn's rings by way of Jupiter | Using a gravity assist to speed up |
| 14 | The Grand Tour | Fly past Jupiter, Saturn, Uranus and Neptune | Chaining gravity assists, like Voyager 2 |
| 15 | Free Flight | Anything | Anything |

- Each mission starts with a guess, and the end screen explains the answer. Missions earn up to 3 stars: finish it, guess right, and use a small amount of fuel. All missions are open from the start, and most can skip the launch and begin in orbit.
- **Guided flights:** every mission is a list of named steps with a flight plan to look at. After LAUNCH, the guide gives time to read each step, starts it, says what is happening while the rocket flies (with live numbers and a progress bar), and then says what changed, such as "Low point: 12 km → 80 km. That's an orbit!" **Not yet** stops the countdown, and the flight plan has switches for starting steps by hand and for reading every step out loud.
- **Never stuck:** the first touch on the controls only asks, so a bump doesn't switch the helper off, and **Let the helper fly** hands them back. A missed launch window, an empty tank or a compass set the wrong way each get an explanation and a button that fixes it.
- **Help:** the coach explains each step in short sentences and can fly any step. Highlighted words open cards from a book of 70 space words. **Go back a step** rewinds, so a crash never costs much. Nobody is ever on board.
- **Space Academy:** seven milestones, each with study cards and a 10-question terminology test. 8 out of 10 earns the badge and 10 out of 10 earns a trophy. Questions change every time, many use pictures ("Which letter is the apogee?"), every answer is explained, and missed words come back first. Tests can be taken in any order and repeated freely.

| Milestone | Covers |
|---|---|
| 1. Rocket Rookie | Thrust, drag, stages, payload, thrust-to-weight ratio |
| 2. Orbit Flyer | Apogee and perigee, apoapsis and periapsis, prograde and retrograde, inclination |
| 3. Planet Spotter | The eight planets: names, order and what each is known for |
| 4. Burn Planner | Delta-v, maneuver nodes, Hohmann transfers, eccentricity, specific impulse |
| 5. Moon Navigator | Escape velocity, sphere of influence, trans-lunar injection, orbit insertion, apolune and perilune |
| 6. Orbit Scientist (advanced) | Kepler's three laws, semi-major axis, true anomaly, ascending node, plane changes, the Oberth effect, the rocket equation, vis-viva |
| 7. Deep Space Captain (advanced) | Launch windows, phase angle, gravity assists, aerobraking, rendezvous, hyperbolic paths, Lagrange points, aphelion and perihelion |

- **Real words on the dials:** a switch in the Academy changes the kid words to engineering terms: High point becomes Apogee (Apolune at the Moon), Forward becomes Prograde, and so on. It also adds semi-major axis and true anomaly to the Orbit panel.
- **Visit the planets:** a tour of the Sun and all eight planets as 3D models in the same comic style, with real landmarks (Olympus Mons and Valles Marineris on Mars, Jupiter's Great Red Spot, Saturn's six-sided storm, Uranus tipped on its side), the biggest moons, facts, and how long a thrifty trip from Earth takes. "Put Earth beside it" shows the true size difference. **Mystery planet** hides the name and asks which one it is.
- **What's real:** the laws of motion, the burns and the words. **What's changed:** the Earth, the Moon and the distance between them are 1/10 of real size with real surface gravity, so orbits are about 3.2 times slower and quicker to finish. The planets start in helpful places, so the first launch windows open within a few weeks and the outer planets line up the way they did for the Voyager probes. The air ends at 60 km, the Moon and planets move in circles in one flat plane above the Equator, and mountains, trees and clouds are drawn far too big. The game explains the size change too.
- Stars, badges, words to practise, satellites and rockets are saved in the browser and included in the Brain Blasters backup file. A flight in progress can be picked up again from the lab's start screen.
- Opening `orbit-lab/index.html?test` flies every mission automatically, checks that the guide can finish one by itself, and runs other checks on a throwaway save.
- It's a separate page in the `orbit-lab/` folder. It loads nothing from the internet and needs a browser with 3D graphics (WebGL 2). `sim.js` is the physics, `missions.js` the missions and words, `guide.js` the step names and the live commentary, `academy.js` the milestones and tests, `world.js` the drawing, `planets.js` the planet pictures (loaded only when needed, and made by `tools/orbit_planets.py`) and `game.js` the controls.

## Ocean Lab (part of Orbit Lab)

- Ocean Lab teaches sailing and navigation. It opens from Orbit Lab's start screen. The idea of a cozy 3D sailing game with a chart came from [Storm Fishers](https://github.com/TheAlexPG/storm-fishers) by Alex Bromson. Ocean Lab has its own code, art and lessons, and nothing from Storm Fishers is included.

| # | Voyage | What it teaches |
|---|---|---|
| 1 | First Sail | Parts of the boat, trimming the sail, steering, stopping |
| 2 | All Around the Wind | Beam reach, running, close-hauled and the no-go zone |
| 3 | Zigzag Upwind | Tacking and jibing |
| 4 | Lost in the Fog | Chart, bearing, heading and compass |
| 5 | The Sneaky Current | Drift, and aiming upstream |
| 6 | Where Are We? | Finding your place from two bearings (a fix) |
| 7 | Follow the North Star | Latitude and the sextant |
| 8 | Storm Coming! | Reefing, the Beaufort scale, and riding big swells |
| 9 | Cross the Atlantic | Trade winds, dead reckoning, longitude from a clock, swell from a faraway storm |
| 10 | The Way Home | Westerlies, the Gulf Stream and the gyre |

- **Free Sail** starts in a home harbor or in four seas around the world, with fair weather, giant swells or a storm. The chart has 28 ports. Coasts come into view about 40 sea miles away and grow as he gets closer, and he can go ashore at any port or on any wild coast. Captain Waffle plans routes around land, and uses a motor when the wind pins him against a shore.
- **Help:** every step says what to do and gives live hints. **Show me** lets Captain Waffle do it. Voyages earn up to 3 stars.
- **Sailor's School** has three badges covering 49 sea words, with 10 questions in each test.
- **GPS from his own satellites:** a satellite he has put in orbit in Orbit Lab turns on GPS on the ocean chart.
- **What's real:** the way wind, sail, keel and rudder work, the belts of wind and the main currents, the coastlines, the bright stars, and the star's height matching the latitude. **What's simpler:** winds and currents follow an average pattern, the North Star sits exactly over the pole, the Sun stays over the Equator, and nobody can sink.
- Progress is saved inside Orbit Lab's save, so the backup file includes it. A long voyage can be picked up again. Journal photos are saved separately (about 1 MB for all 50) and are in the backup file too.
- The arrow on the message card folds it down to one line, in Ocean Lab and in Sky Lab. Each lab remembers. `fold.js` does it.
- Opening `orbit-lab/ocean.html?test` runs the checks on a throwaway save. It sails voyages, lands at ports and photographs all 50 animals. `ocean-sim.js` is the physics, `ocean-missions.js` the voyages, words and tests, `ocean-world.js` the drawing, `ocean-cities.js` the city ports (coastlines, hills, skylines and landmarks), `ocean-map.js` the coastlines (made by `tools/ocean_map.js`) and `ocean-game.js` the controls, chart and sextant. For Explorer Mode, `ocean-wild.js` holds the places, facts, questions, Darwin's stops and badges, `ocean-animals.js` builds and moves the animals, `ocean-smooth.js` loads the smooth, sculpted ones from `animals/` (made by `tools/animals/`; all 50 of them), and `ocean-explorer.js` is the camera, journal and maps.

### Portland, Maine

The harbor of Portland and South Portland, for Ocean Lab and Sky Lab. In Ocean Lab, tap **Christmas in Portland, Maine**. In Sky Lab, it's the first city on the list. `orbit-lab/ocean.html#portland` and `orbit-lab/sky.html#portland` open it directly.

- **By boat:** he starts beside Spring Point Light and looks for ten things: Spring Point Light, Fort Preble, Willard Beach, Bug Light, Fort Gorges, the Christmas train, Santa at the North Pole, Commercial Street, the Fish Pier and the Casco Bay Bridge. Each one has a short fact. **Take me there** lets Captain Waffle steer.
- **By plane:** a tour of 39 rings follows the train tracks, passes the Observatory, flies down Commercial Street, flies between the raised arms of the Casco Bay Bridge and comes home past both lighthouses and Fort Gorges.
- **Winter and summer:** the ❄️ and ☀️ buttons add or take away the snow, the lights, the tree in Monument Square and Santa. The train runs all year.
- **What's real:** the shoreline, wharves, hills, streets and where the buildings stand come from US Geological Survey maps. The little railroad really runs along the Eastern Promenade, on the East End, and runs Christmas trains to the "North Pole" each winter. Its rails are two feet apart. **What's simpler:** the maps don't say how tall buildings are, so most heights are guesses. The famous places are built by hand. The train is bigger than the real one so he can see it from the water, and the boat and plane are toy-sized next to a real harbor. The train here is our own design.
- **Files:** `portland-map.js` is the map (made by `tools/portland/`), `portland.js` the ground, streets, houses and snow, `portland-sights.js` the lighthouses, forts, bridge, train and boats, and `portland-pier.js` the Fish Pier and its buildings.

### The Fish Pier

Its own page, `orbit-lab/pier.html`. In Ocean Lab, sail to the Fish Pier and tap **Tie up**. In Sky Lab, land on the water beside it and tap the same button, or choose it at the end of the Portland tour. He goes back to the same boat or plane when he leaves.

- **Tour the boat:** eight stops on the *Blueberry*: the life raft, the fish finder, letting out the net, the net doors, the winch, the cod end, sorting haddock, flounder and cod, and icing the fish.
- **Keep or toss?** Six lobsters to measure. Too small, too big, carrying eggs, or marked with a V: back to sea.
- **Meet the animals:** plant plankton, copepod, herring, pogy (menhaden), lobster, soft-shell clam, oyster, scallop, baby eel, cod, haddock and flounder. Each one is a 3D model with a fact, its part in Maine's fishing, and a trick to tap.
- **Who eats who?** He builds a food chain from the sun to the fishing crew, then sees what happens when the copepods go away.
- **Fix the net:** a tall net against a low one. The low one lets half of the cod swim over the top.
- **The mystery fish:** a lobster crew finds a strange fish in a trap. He looks for three clues, matches them in a fish book, and works out why a black sea bass has come so far north. Then he sends in his report.
- **Temperature map:** a map of the real coast from Virginia to Nova Scotia. He makes a guess, slides a thermometer, and watches lobsters and sea bass follow the water they like.
- **Count the tank:** he taps and counts four kinds of animals while a bar graph grows, answers two questions about it (such as how many more), and compares it with the count from one year later.
- **What's real:** the pier, the auction, the ice house and the institute stand where they really do. The lobster sizes (3¼ to 5 inches, eye socket to the back of the shell) are Maine law. The low net is a real project of the institute: its opening is about 2 feet instead of 6, and in tests it caught about half as many cod and about as many flatfish. **What's made up:** the *Blueberry*, the insides of the boat and the lab, and the numbers of fish. **What's simpler:** on the temperature map, summer water gets cooler in a smooth way toward the north. In the real sea, currents, depth and seasons matter too, and some recent years were cooler than the ones before, even though the long trend is warmer. The institute didn't make or check this game. The mystery fish, the map and the count were inspired by the topics of its LabVenture program, with our own words, pictures and activities. The real building opens to the public only for some events and planned visits.
- **Sources:** NOAA Fisheries, Maine Department of Marine Resources, Maine law (Title 12, section 6431), Maine Sea Grant, the Gulf of Maine Research Institute, NPR (the net), Island Institute (the ice house), NOAA Climate.gov and Northeastern University (lobsters, sea bass and warming).
- Opening `orbit-lab/pier.html?test` runs the checks. `pier-life.js` sculpts the animals, `pier-world.js` builds the places, and `pier-game.js` is what he does there.

### The World Time Machine

`orbit-lab/ages.html`. Tap **Time Machine** on the home screen, then **The Whole World**.

- **What he does:** spins the Earth and slides through 12 stops, from 200 million years ago to today. Each stop has stories, and many open a real place at ground level, where Gizmo stands next to life-size animals. Gizmo is 4 feet tall there, so he shows how big they were. He waves, and he jumps when an animal does something. A pin shows Maine the whole way.
- **Five badges:** ride through all of time, Fit the pieces, Who lived when, Time detective and One big day.
- **How it works:** `ages-maps.js` holds the old maps, `ages-globe.js` the globe, `ages-stories.js` the words, `ages-places.js` and `ages-lands.js` the places, `ages-games.js` the games, and `ages-game.js` runs it all. Add `?test` to the address to run its checks.
- **What's known and what's a guess:** see "The World Time Machine" in [BACKLOG.md](BACKLOG.md).

### The Harbor Time Machine

Tap **Time Machine** on the home screen, or **Time machine** at the Fish Pier, in the boat or in the plane. The front page is `time-machine/index.html`, and this side is `orbit-lab/harbor.html`. The address remembers how he got here (`#from=plane.pier`), so Back takes him there again (`orbit-lab/way-back.js`).

- **The slider** has nine stops: long ago, 1826, 1853, 1866, 1883, 1916, 1956, 1987 and today. He can stop at any year in between. **▶** lets time run, and holding **👁 Today** shows the harbor now.
- **Look closer:** every stop has one place and one fishing boat to visit, each with a short story he can have read to him.
- **Three bridges:** a wooden toll bridge, the Million Dollar Bridge of 1916 and today's Casco Bay Bridge. He can open the ones with a moving middle, and a ship sails through while the cars wait.
- **Time detective:** he slides to find six moments, such as the brand-new street or the two grain elevators.
- **Line them up:** he puts four boats in order, from old to new, three times.
- **The big idea:** the boats changed and the fish changed, but fishing never left.
- **How it works:** every building, wharf, tree and boat has a year it came and a year it went (`a` and `b` in `harbor-world.js`). `harbor-game.js` is what he does there. Opening `orbit-lab/harbor.html?test` runs the checks, including one that looks for buildings standing in the water.
- **The container port:** at Today he brings in the Reykjafoss, the ship that linked Maine straight to Europe again in March 2013, and then two harbor cranes unload her. The same port is in Ocean Lab and Sky Lab (`portland-port.js`).
- **What's known and what's a guess:** see "The Harbor Time Machine" in [BACKLOG.md](BACKLOG.md).

### The Fort Time Machine

Its own page, `orbit-lab/shore.html`: Spring Point, Willard Beach, Fisherman's Point and Willard Square in South Portland. Tap **South Portland** on the Time Machine's front page, **The old fort** in the Harbor Time Machine, or **See it long ago** when he sails near the fort.

- **The slider** has twelve stops: long ago, 1735, 1812, 1863, 1886, 1897, 1910, 1926, 1943, 1953, 2023 and today, with 24 places to look at closely.
- **The first people:** a Wabanaki summer camp, a clam dig, the place of herons and the People of the Dawn. It says honestly what happened when Europeans came, and that the Wabanaki are still here.
- **The fort:** Fort Preble's granite walls are traced from the air and built stone by stone. At Today some stones have fallen, and he can put them back.
- **The fisherman of 1910:** he pulls up lobster traps by hand, and can paint a name on the boat. The name stays on his device.
- **The people:** sculpted by `tools/people/cast.py` and moved by `orbit-lab/folk.js`. The Wabanaki clothes follow museum sources, but their patterns and colors are guesses. A device that can't open the models shows simple figures instead.
- **The shacks:** on the sand, then ten on the point, five, three, and none after the storm of January 13, 2024. He can bring them back by remembering.
- **Willard Beach and Willard Square:** the casino of 1896 to 1898, the trolley, and horses drinking in the square.
- **How it works:** `shore-world.js` says what stood there and when, and `harbor-world.js` runs the clock, the boats and the camera for both time machines. `shore-game.js` is what he does there. `portland-shore.js` holds the walls, the beach and the shacks, which Ocean Lab and Sky Lab draw too. Both pages share `time-machine.css`. Checks: `orbit-lab/shore.html?test`.
- **What's known and what's a guess:** see "The Fort Time Machine" in [BACKLOG.md](BACKLOG.md).

### Explorer Mode

| Part of the Atlantic | Places | Animals |
|---|---|---|
| Home Waters | The Canary Islands | 3: bottlenose dolphin, sperm whale, yellow-legged gull |
| The Arctic | Iceland, East Greenland, Svalbard | 8: polar bear, Arctic fox, puffin, walrus, narwhal, harp seal, Arctic tern, musk ox |
| Africa | The Skeleton Coast (Namibia), Loango (Gabon) | 14: lion, zebra, desert and forest elephants, giraffe, oryx, fur seal, hippo, forest buffalo and 5 birds |
| South America | The Amazon's mouth, Patagonia, the Falkland Islands | 14: jaguar, capybara, sloth, toucan, scarlet ibis, pink river dolphin, green turtle, guanaco, right whale, elephant seal, albatross and 3 penguins |
| North America | The Everglades, Maine, Newfoundland | 11: manatee, alligator, spoonbill, brown pelican, loggerhead turtle, bald eagle, moose, black bear, humpback whale, gannet, caribou |

- **Photos** earn 1 to 3 stars for being close, centered and steady, and for catching the animal doing something. Rushing in scares animals away, so patience wins. The camera turns gently with a moving animal, and big waves make it harder to hold still.
- **The journal** has a page for each animal, with his best photo, where and when he took it, a fact and a question. Animals he hasn't found show as a gray shape with a clue.
- **The small boat** is a rowboat for lagoons and beaches. It needs no wind and scares animals less.
- **Show me** sails to a good spot for the next animal and opens the camera.
- **A mystery:** the puffin looks like a penguin, but no penguins live in the Arctic. Finding all four kinds in the south solves it.
- **In Darwin's Wake** has nine stops from Plymouth to the Azores, each with a question and most with two animals to compare. The last page of the journal points to the Pacific and the Galápagos Islands.
- **12 badges:** one for each part of the Atlantic, plus Night Watch, Steady Hands, Bird Spotter, Penguin Detective, Field Scientist, In Darwin's Wake and Master Naturalist.
- **What's real:** where each animal lives, the facts, and Darwin's dates and stories. **What's simpler:** animals from the same region share one small bay, and small ones such as puffins and kingfishers are drawn larger than life so he can see them.

### Animal Lab and playing as an animal

- **How to open them:** 11 of the 50 animals in Explorer Mode have a 🎮 sign in the journal. A photo of one opens its game, from the photo itself, from its page in the journal, and from a button at the place where it lives. A game always goes back to where he came from.
- **Animal Lab** (`orbit-lab/animal-lab.html`) opens from Explore, the journal and Orbit Lab, and every game is open from the start. It has all 11 games on one page, with portraits of the real 3D models, a count of what he has done in each, and a **Surprise me!** button that picks one he hasn't finished.
- `orbit-lab/animal-list.js` is the one list of playable animals. The journal, the menus and Animal Lab all read it. To add an animal, add a line there, its colors (`.plunge`) in `ocean.html`, and its page. Then run `tools/animals/portraits.py`, which photographs the 3D models for `orbit-lab/icons` (cards, buttons and browser tab icons).
- The newer games share `animal-rules.js` (rules), `animal-stage.js` (ground, water, plants, camera), `animal-plants.js`, `animal-play.js` (buttons and maps), `animal-kit.js` (goals, facts, sounds) and `animal-checks.js`.

### Be the Whale

Photograph the humpback whale at Newfoundland in Explorer Mode to open it. It's its own page, `orbit-lab/whale.html`.

- **Six things to do:** swim, breathe, gulp krill, blow a bubble net, leap, and find the anchor at the bottom. Each one teaches a short fact. Then he can swim as long as he likes, through the stone arch and past the silver fish.
- **Controls:** the same speed lever and stick as Sky Lab, or W and S with the arrow keys. **Gulp!** (Space) aims itself at krill that are close. **Bubbles** (B) swims a ring around them.
- **Air:** a full breath is 10 whale minutes, about 75 seconds in the game. Each blow fills part of it. When it's nearly gone the whale swims up without help, so he can't lose.
- **What's real:** his size and long flippers, the 10 to 16 foot blow, several breaths after a dive, bristles called baleen, the throat that stretches, bubble nets, and water that gets bluer and darker with depth. **What's simpler:** he swims faster than a real humpback, one whale makes the whole net, krill are drawn many times too big, and the bay is made up.
- Opening `orbit-lab/whale.html?test` runs the checks on a throwaway save. A robot plays the whole game, and another mashes every button. `whale-sim.js` is the swimming, breathing and krill, `whale-world.js` draws the bay, `whale-game.js` is the game, and `ocean-explorer.js` has the secret way in.

### Be the Flamingo

Photograph a flamingo at the Skeleton Coast in Namibia in Explorer Mode to open it. It's its own page, `orbit-lab/flamingo.html`.

- **Seven things to do:** wade, stomp, eat upside down, rest on one leg, turn pink, dance and build a nest. Each one teaches a short fact. Going from gray to all pink takes about 4 to 8 meals.
- **Controls:** a stick to wade (or the arrow keys), two big foot buttons for stomping, dancing and swinging the beak (or left and right), and one yellow button that changes with where he stands: Stomp, Dance, Build, Mud, Sit (or Space). In the dance, **Look** and **Wings** are the up and down arrows.
- **The dance:** the flock shows 2 moves, then 3, then 4, and waits as long as he needs. After a wrong move they show the same dance again. Nothing is ever lost.
- **What's real:** the stomping, the upside-down beak that works like a strainer, pink that comes from food, resting on one leg, group dances before nesting, the 17-inch mud nest, one egg, about 28 days of sitting with mom and dad taking turns, and a gray chick with a straight beak. **What's simpler:** real flamingos take a few years to turn pink, shrimp are drawn many times too big, the 28 days pass in 12 seconds, the chick leaves the nest right away, and the lagoon is made up.
- Opening `orbit-lab/flamingo.html?test` runs the checks on a throwaway save. A robot plays the whole game, and another mashes every button. `flamingo-sim.js` is the rules, `flamingo-world.js` draws the lagoon, and `flamingo-game.js` is the game. `animal-kit.js` and `animal-kit.css` hold what the next animal can reuse: the stick, sounds, cards, facts, saving and the ending.

### Be the Arctic Fox

Photograph an Arctic fox at Svalbard in Explorer Mode to open it. It's its own page, `orbit-lab/fox.html`.

- **Eight things to do:** trot, listen, pounce, bury a snack, sleep through a storm, find the snack again, follow the polar bear, and open the den. Each one teaches a short fact.
- **Listening:** something scratches under the snow. He turns until both ears on the dial light up the same. The sound really does come from the left or the right, but the dial and the rings on the snow show it too, so it works with the sound off.
- **Pouncing:** hold the paw button to crouch, and let go when the circle is on the rings. Two taps work as well. After a miss he gets a face full of snow, and the next try is a little easier.
- **Controls:** a stick (or the arrow keys), the paw button (or hold Space), and one yellow button that changes with what's nearby: Listen, Bury, Curl up, Dig, Eat.
- **What's real:** foxes hear lemmings under the snow and dive in headfirst, and their pointy noses make that safe. They have furry feet, use their tails as blankets, bury food for later, follow polar bears for leftovers, turn from white to brown, and reuse dens for up to 300 years. Svalbard has no lemmings, but Northeast Greenland does. In 2018 a young fox really walked from Svalbard to Greenland, about 940 miles in 21 days. **What's simpler:** winter turns to summer in one walk home, the valley is made up, and the bear is very patient.
- Opening `orbit-lab/fox.html?test` runs the checks on a throwaway save. A robot plays the whole game, and another mashes every button. `fox-sim.js` is the rules, `fox-world.js` draws the valley, and `fox-game.js` is the game.

### Be the Penguin

Photograph a gentoo penguin at the Falkland Islands in Explorer Mode to open it. It's its own page, `orbit-lab/penguin.html`.

- **Eight things to do:** waddle to the sea, hit 22 miles an hour, eat six fish, leap three times, dodge the sea lion, surf a wave, build a nest, and run from the chicks. Each one teaches a short fact.
- **Controls:** a stick (or the arrow keys), a speed button to hold (or hold Space), and one yellow button that changes with what's nearby: Surf, Push, Pick it up, Give, Take it back, Feed.
- **Surfing:** he floats where the waves break and taps **Surf** when the WAVE bar turns green. Tapping early is fine: he paddles until the wave comes. Good timing and a few **Push** taps make a longer belly slide, and his best one is saved.
- **The sea lion** never catches him. When the arrow says TURN, a hard turn either way shakes him off. If he doesn't turn, he only loses a tail feather.
- **What's real:** gentoos are the fastest swimming birds, at about 22 miles an hour. In the Falklands they ride waves to the beach and skid in on their bellies, sea lions hunt them, they give each other pebbles and steal them, and chicks chase their parents for food. **What's simpler:** the belly slides are longer than real ones, ten weeks pass in nine seconds, four pebbles finish the nest (a real one can take over a thousand), and the beach is made up.
- Opening `orbit-lab/penguin.html?test` runs the checks on a throwaway save. A robot plays the whole game, and another mashes every button. `penguin-sim.js` is the rules and the waves, `penguin-world.js` draws the beach and the sea, and `penguin-game.js` is the game.

### Be the Forest Elephant

Photograph a forest elephant at Loango in Gabon in Explorer Mode to open it. It's its own page, `orbit-lab/elephant.html`.

- **Eight things to do:** walk the elephant road, eat fruit, win a water fight, get muddy, plant a tree, call the family, save a calf, and go to the beach.
- **Controls:** a stick (or the arrow keys), one yellow button that changes with what's nearby (Shake, Grab, Throw mud, Plop, Help, Pull), and a round button to hold for the trunk: Slurp by the water, Spray when it's full, Rumble to call the family.
- **What's real:** the trunk has about 40,000 muscles and holds more than a gallon. Seeds in elephant dung grow into new trees. Elephants make rumbles too low for people to hear and feel them through their feet. Mud keeps off sun and bugs. In Loango they really walk on the beach. **What's simpler:** the tree grows in six seconds, and Loango is squeezed into a place you can cross in half a minute.
- The trunk isn't a recorded movement. Its seven joints bend by themselves until the tip touches the fruit, the water or the calf (`reach` in `animal-stage.js`).
- Opening `orbit-lab/elephant.html?test` runs the checks. A robot plays the whole game, and another mashes every button.

**Shared by this game and the newer ones:** `animal-rules.js` (math, bumpy ground, walking, friends who follow), `animal-stage.js` (ground, water, plants, splashes, shadows and the camera), `animal-play.js` (buttons, dials, arrow and map) and `animal-checks.js` (the robot's helpers). Each game adds its own `-sim.js` (the rules), `-world.js` (the pictures), `-game.js` (goals, facts and sounds) and `-tests.js`.

### Be the Sloth

Photograph the sloth at the Amazon's mouth in Explorer Mode to open it. It's its own page, `orbit-lab/sloth.html`.

- **Eight things to do:** climb, munch five bunches of leaves, sneak past the eagle, warm up in the sun, find three friends, climb down for the once-a-week poo, swim the river, and give a high five.
- **Controls:** a stick (or the arrow keys) and one yellow button. We watch from the side, so up on the stick is up in the tree. Letting go of the stick means holding still, and that matters: when the eagle's eye opens, FREEZE. If she sees him move, he only slips back a little way.
- **What's real:** sloths are the slowest mammals. A meal can take a month to digest. Harpy eagles hunt them. Algae turns their fur green. Three-toed sloths have extra neck bones and climb down about once a week to poop. They swim about three times as fast as they crawl, and babies ride on Mom for about six months. **What's simpler:** he climbs about 16 times faster than a real sloth, and the sunshine moves along the branch in seconds.
- His four hands and feet hold on to real spots on the branch, one after the other. The climbing path is a small map of branches, trunks, ground and water in `sloth-sim.js`, and the yellow arrow always knows the way.
- Opening `orbit-lab/sloth.html?test` runs the checks.

### Be the Alligator

Photograph an alligator at the Everglades in Explorer Mode to open it. It's its own page, `orbit-lab/gator.html`. She's a mother, because only mother alligators guard the nest.

- **Eight things to do:** swim, float like a log, catch four fish, dig a gator hole, build a nest, bellow at a rival, dig up the eggs, and carry the babies.
- **Controls:** a stick (or the arrow keys), one yellow button (Snap, Dig, Bite, Pile it up, Pick them up, Let them swim), and a round button to hold for the bellow.
- **Being sneaky:** fish swim away from splashes and come close to anything that floats still, so letting go of the stick is a good way to hunt.
- **What's real:** eyes and nose on top, ripple-feeling bumps on the jaw, gator holes that other animals depend on, nests that heat up as they rot (warmer ones make boys), the "water dance," eggs that peep, and a mouth gentle enough for babies. **What's simpler:** nine weeks go by in five seconds, and a real mother has 20 to 50 eggs.
- The ending reminds him to stay far away from real alligators.
- Opening `orbit-lab/gator.html?test` runs the checks.

### Be the Bald Eagle

Photograph the bald eagle at Maine in Explorer Mode to open it. It's its own page, `orbit-lab/eagle.html`.

- **Eight things to do:** take off, soar, use eagle eyes, catch three fish, row to shore, build a giant nest, feed the chicks, and give a flying lesson.
- **Controls:** a stick (or the arrow keys: up climbs, down dives), one yellow button (Take off, Swoop, Grab, Row, Land, Share), and a round button to hold for eagle eyes (Shift on a keyboard). He can't crash: near the treetops or the water he levels off by himself.
- **Swooping:** when a ring marks a fish or a stick, tap **Swoop**. He dives on his own, and the job is to tap **Grab** when the ring turns green.
- **What's real:** eagles soar on warm rising air, see much better than people, and really do row to shore when a fish is too heavy to lift. The biggest nest on record was 20 feet deep and weighed over two tons. Young ones stay brown for about five years. **What's simpler:** four sticks stand for 20 years of building, and the chicks grow up in seconds.
- The woods have more than 3,000 trees. Each one switches between three versions, from detailed to very simple, as he flies past.
- Opening `orbit-lab/eagle.html?test` runs the checks.

### Be the Arctic Tern

Photograph an Arctic tern at Iceland in Explorer Mode to open it. It's its own page, `orbit-lab/tern.html`.

- **Eight things to do:** hover, catch four fish, give a fish as a gift, chase off a fox, leave with the flock, ride the wind, find krill in Antarctica, and fly home.
- **Controls:** a stick (or the arrow keys: up climbs, down dives), a round button to hold for hovering (Space on a keyboard), and one yellow button (Land, Give, Take off, Dive at him, Fly south, Fly home). While he hovers, the stick nudges him sideways. When the circle on the water turns green, let go to dive. He can't crash.
- **The trip:** about a minute and a half stands for about three months. A counter shows the real miles, and a map draws the way down and the way back.
- **What's real:** Arctic terns fly about 44,000 miles a year, farther than any other animal. They follow the wind in a giant S, see more daylight than anyone, and dive at foxes (and people) who come near their nest. The nest is a shallow dent in the ground, so nobody builds anything. **What's simpler:** the chick grows up in seconds, and Africa and South America are too far away to see.
- Opening `orbit-lab/tern.html?test` runs the checks.

### Be the Sperm Whale

Photograph the sperm whale in Home Waters in Explorer Mode to open it. It's its own page, `orbit-lab/deep.html`.

- **Eight things to do:** fill up with air, dive 2,000 feet, find three hidden things, catch four squid, wrestle a giant squid, keep the baby safe, learn click talk, and take a nap standing up.
- **Seeing with sound:** in the dark, hold **CLICK** (Space on a keyboard). Each click is a ball of sound that grows, and whatever it touches lights up and fades. Near a squid the clicks speed up into a buzz, as they do in real life. The round map only shows what his clicks have found.
- **What's real:** sperm whales make the loudest clicks of any animal, hold their breath for more than an hour, sleep upright for 10 to 15 minutes, form a circle around their young with their heads in and tails out, and have been seen using poop clouds when orcas come near. Each group has its own click pattern. **What's simpler:** the sea is about 3,000 feet deep here and the dive takes 15 seconds instead of half an hour, he never runs out of air, and the circle forms under the water so he can see the flower shape.
- Opening `orbit-lab/deep.html?test` runs the checks.

### Be the Guanaco

Photograph a guanaco in Patagonia in Explorer Mode to open it. It's its own page, `orbit-lab/guanaco.html`.

- **Eight things to do:** eat lunch, stand guard, sound the alarm, outrun a puma, use the family poop pile, take a dust bath, win a spitting contest, and help a baby take its first steps.
- **Controls:** a stick (or the arrow keys), one yellow button, and a round button that changes: LOOK on the hill, JUMP in the run, ROLL in the dust, and SPIT in the contest (hold to fill up, let go on green). The puma can get close but never catches anyone.
- **What's real:** guanacos can run about 35 miles an hour on soft, padded feet, get most of their water from food, use shared dung piles to mark their land, spit up to 6 feet, and sound an alarm that's a bit like a laugh. A newborn, called a chulengo, can stand and run very soon. **What's simpler:** pumas do catch guanacos in real life, and a real baby takes longer than three nudges.
- Opening `orbit-lab/guanaco.html?test` runs the checks.

### Sky Lab

A sightseeing seaplane game over the 13 cities of Ocean Lab. Open it from Orbit Lab.

- **The cockpit** (`sky-cockpit.js`) is the inside of the plane: two yokes, pedals, a throttle, a start key and six dials that all work. It is the third camera (🎥) on every flight, and he can take hold of the real yoke and throttle. Pulling the yoke back always points the nose up.
- **The cockpit lesson** comes after Gizmo's six outside checks, and it is check number seven. It also has its own card (`sky.html#cockpit`). Captain Waffle teaches the four forces (lift, weight, thrust, drag), then the yoke, pedals, key, throttle and five dials. A little window shows the plane from outside, and the part he's moving lights up green. Then comes a quiz: six questions from a bank of 18, with two to do, two to tap and two to choose. A miss gets a hint and another try. The words follow NASA's Beginner's Guide to Aeronautics and the FAA's pilot handbooks.
- **The Real Cockpit** (`skyhawk.html`) is the next step: the whole panel of a Cessna 172S Skyhawk with round dials, with all 43 numbered items from the airplane's own handbook (Pilot's Operating Handbook, Model 172S, Figure 7-2) in their real places, plus the yoke, pedals, brakes, compass and talk button. He taps one of eight areas to go closer, and taps any part for its real name, how to say it and what it does. "Point to it!" practices each area, and the check ride asks 12 questions across the whole cockpit. The drawing is ours, and it's made in code (`skyhawk-panel.js`). `skyhawk.html?test` checks that everything is there and in the right order.
- **Flight School** is the first mission. Gizmo helps him do a pre-flight check at the dock: pump out the floats, test the tail, shoo a pelican off the wing, fill the tank, look over the propeller (never touch it!) and read the windsock. Then Captain Waffle shows what the stick, lever and dials do, with the real flaps moving on the plane. Last, he takes off, climbs, turns by compass, flies five rings and lands to earn his pilot wings. It takes about five minutes, and **Skip ahead** is in the pause menu.
- **Ring tours:** each city has 13 to 18 rings and 2 or 3 famous sights with a short fact (Portland, Maine is bigger: 39 rings and 8 sights). A tour takes about a minute and a half, or about three in Portland, and earns up to 3 stars: one for the rings, one for the sights and one for landing. Landing neatly between the buoys earns a 🎯.
- **Just fly:** no rings and no goals. White name tags show where the sights are.
- **Easter egg:** in Just Fly only, every tall tower is made of toy blocks. If he flies into one, it tumbles, then stacks itself back up. That's every tower over 40 meters, about 500 in all, including the Skytree, Tokyo Tower, Sydney Tower, the Empire State and Chrysler buildings and San Francisco's pyramid. The tallest in New York is a made-up blue tower by the water, which takes the place of One World Trade Center in Sky Lab. Ocean Lab keeps the real skyline. Valparaíso has no towers that tall, so its three tallest crumble. Lisbon and the Panama Canal have none. Low buildings, bridges, statues, the mosque and the Taj Mahal Palace are always solid. A tower's blocks are only made when he hits it, so this uses almost no extra memory.
- **Another secret (spoiler!):** a giant footprint in the water of Tokyo and New York, in Just Fly. Parking the plane on it wakes a T. rex ten times bigger than a real one, and he gets to be it. `sky-stomp.js` is the giant. Low buildings squish flat and pop back up, and towers use the same toy blocks. Bridges and statues are always solid.
- **Controls:** a speed lever for the left thumb and a stick for the right, or W and S with the arrow keys. L and R do a loop and a roll, C changes the camera, and dragging looks around. The sun button switches between day, sunset and night.
- **Help:** with **Captain Waffle helps** on, letting go of the stick lets the plane steer itself to the next ring, and it pulls up before it hits something. **Fly like a real pilot** makes pulling back go up.
- **What he learns:** a plane needs speed before it can fly, climbing slows it down and diving speeds it up (there's no speed limit: a dive from the 1,400-foot top of the sky with the lever on FAST reaches about 380 mph), and tipping the wings turns it. The numbers show speed, height and compass heading. **What's simpler:** she can't stall or crash, and the cities are smaller than real life.
- **Credit:** the way it flies, the ring course, the landing score and the sounds are adapted from [Skyward](https://github.com/arjunemirchandani/skyward-flight-simulator) by Arjune Mirchandani (MIT license, in `orbit-lab/SKYWARD-LICENSE.txt`), slowed down to fit the cities. The cities, the plane and the pictures are our own.
- Opening `orbit-lab/sky.html?test` runs the checks on a throwaway save. A robot flies every tour twice, and a wild pilot mashes the controls in every city. `sky-sim.js` is the flying, `sky-world.js` the drawing, `sky-tours.js` the rings, sights and facts, `sky-school.js` and `sky-dock.js` Flight School, `sky-crumble.js` the block towers, `sky-stomp.js` the giant, and `sky-game.js` the controls. The city shapes come from `ocean-cities.js`.

## Dig Lab (free bulldozer and excavator game)

Its own page, `dig-lab/index.html`. Three levels of realism:

- **Free Dig:** one stick and big buttons. Buried treasure, box towers, a dump truck to fill, and both machines to switch between. There is also a block building to demolish: five sections, each its own color. Knock out the bottom of a section and it shakes, then comes down floor by floor.
- **Operator School:** Gizmo does the walk-around check. Captain Waffle teaches the cab one lever at a time, then a first real push or scoop, parking, a quiz and a license.
- **Real Operator:** two joysticks, a startup checklist and five jobs: level a pad, fill a hole, build a ramp, dig a trench and load a truck. Each is scored on accuracy and safety.

How it works:

- **Controls:** touch, keyboard or a game controller. The excavator uses the ISO pattern, and Settings has SAE. The layouts follow common machines, but the cabs are simplified.
- **The dirt:** a grid of heights. Moving dirt never makes or loses any. `sim.js` is the physics, `jobs.js` the jobs and their scores, `world.js` the pictures, `game.js` the levels and controls, and `school.js` the lessons.
- **Links:** `#free=dozer`, `#free=digger`, `#school=dozer`, `#school=digger` and `#job=pad` (or `fill`, `ramp`, `trench`, `load`) open one thing.
- Licenses and stars are saved in the browser as `bb-dig-lab-v1` and are part of the backup file.
- It has its own copy of three.js (r128), because the look was tuned on that version.

## Team Up (two-player co-op)

Team Up is for an older child and a younger sibling to play together on one device. It is reached from the "Team Up" button on the home screen (and from the arcade). Everything in it is cooperative: the two players share a score and win together.

On the Team Up screen, parents can enter each player's name. The older player's sticker is their arcade hero, and the younger player picks their own sticker from a separate set.

The big kid's color is red and the little kid's is blue in every game. The art is made by `tools/characters/team_up.py`, and `team_embed.py` puts it inside `index.html`.

**Team Puzzles.** A round is six puzzles, and the players take turns, younger player first. A "your turn" screen between puzzles makes it easy to pass the device back and forth.

- The younger player gets kindergarten-level puzzles: same color, same shape, counting to 10, which group has more, simple patterns (AB, AAB, ABB, ABC), which one doesn't belong, and what goes together. These are always read aloud, use three large answer buttons, and don't depend on reading.
- The older player gets his usual question types (the Challenge versions if Challenge Mode is on).
- On the younger player's turn, a Help button lets the older player remove one wrong answer.
- After each correct answer, the screen prompts the older player to give a high-five or to explain how he solved his puzzle. Explaining reasoning to someone younger is good practice in itself.
- A finished round earns a team sticker for a shared Team Sticker Book and, if the arcade is on, 1 arcade token. Team turns are not counted in the older child's progress report.

**Puzzle Maker.** The older player builds a puzzle and the younger player solves it. There are four kinds:

| Puzzle | What the older player builds |
|---|---|
| Who Doesn't Belong? | Picks 3 pictures that go together and 1 that doesn't |
| Goes Together | Picks a picture, its partner, and 2 wrong answers |
| How Many? | Picks a picture and a number from 1 to 10 |
| What Comes Next? | Builds a shape pattern of 4 to 8 shapes and picks the next shape |

He can add an optional sentence about why the answer is right, which is shown and read aloud after the younger player solves it. Saved puzzles go into a Puzzle Book (up to 24) so they can be replayed or deleted. Building a puzzle requires the same reasoning the CogAT asks for, from the other side.

**Team games.**

| Game | How it works | Cost | Ends when |
|---|---|---|---|
| Team Catcher | The screen is split in two. The younger player catches any number from 1 to 5 (shown with dots for counting), then the older player catches its partner to make the target (10, then 8, 9 and so on) | Free | 3 wrong pairs, or after 4 minutes |
| Team Match | 6 pairs. Players take turns flipping two cards. A match means another turn; a miss passes the turn. Each found pair is marked with the finder's sticker | Usual token cost | All pairs are found |
| Team Invaders | Two blasters and slower invaders. A freeze-ray freezes one blaster, and the other player thaws it by flying over for a "high-five" | Usual token cost | The invaders land |

**Lab games together.** "Gear Lab Together", "Circuit Lab Together" and "Build Lab Together" are free. The older child builds the machine, circuit or structure, and the younger child predicts what will happen before it runs. They use the same levels (and the same stars) as the one-player labs.

Team Catcher, Team Match and Team Invaders can also be started from the arcade by choosing "Team, 2 players" on the game's start screen. Team scores are kept separately from the older child's own best scores.

Controls on one keyboard: the left player uses A and D (and W to fire in Invaders); the right player uses the arrow keys (and the up arrow or space to fire). On a touchscreen, each player uses their own side of the screen.

## Number Catcher (free math game)

Number Catcher is a math game that never costs tokens. It's meant to encourage extra practice with addition facts, which support the quantitative section.

- Numbers fall from the top of the screen, and the child catches two that add up to a target.
- The target starts at 10 and changes after every five correct pairs, eventually reaching 20.
- In the first two rounds, the correct partner number is a golden apple to support learning.
- Three incorrect pairs end the game.

It has a button on the home screen and stays available even when the arcade is turned off. The art for this game and Word Detective is made by `tools/characters/catch_words.py`, and `catch_embed.py` puts it inside `index.html`.

## Parent settings

A "Grown-Up Corner" (linked from the home screen) explains each question type and each bonus game, and contains:

- **Read-aloud.** Questions are read aloud by the device's text-to-speech. This matches the 2nd-grade CogAT, where directions are typically read aloud.
- **Arcade on/off.** When off, the arcade is hidden. Tokens earned in the meantime are kept.
- **Tokens per game** (1, 2 or 3).
- **Number Catcher on/off.**
- **Picture names on/off.** A short name appears under each puzzle picture by default. The real test uses unlabeled pictures, so this can be turned off for test-style practice.
- **Sound effects on/off** (the 🔔 button). This also silences Beat Lab, which shows a button to turn sound back on.
- **Progress report.** For each question type, the report shows questions answered, first-try accuracy, and missions completed without errors, for both standard and Challenge Mode. It also shows arcade scores, Number Catcher results, Team Up rounds, Word Detective cases and words mastered, Waffle Works facts memorized, Gear Lab, Circuit Lab and Build Lab stars and prediction accuracy, and Beat Lab missions completed.
- **Backup.** "Save a backup file" downloads one small file with everything: missions, stickers, tokens, stats, Team Up, every lab (with the worlds saved in Earth Layers Lab and the satellites in Orbit Lab), Waffle Works, and Beat Lab songs, loops and recordings. "Load a backup" restores it, after showing what's in it and asking before replacing anything. Use it to keep a safe copy or to move progress to another device or browser.
- **Reset all progress.** Starts the learning over: clears missions, stickers, tokens, scores, Team Up rounds and team stickers, Word Detective, Gear Lab, Circuit Lab and Build Lab stars, and Beat Lab's Music Missions. It keeps the things the child made: Beat Lab songs, loops and recordings, the Circuit Lab and Build Lab Free Build creations, and the Team Up Puzzle Book. Waffle Works, Earth Layers Lab and Orbit Lab keep their own progress too. The confirmation suggests saving a backup first.

## Suggested use

- Keep sessions to one or two missions, about 5 to 10 minutes, and stop while it's still enjoyable.
- Let the child choose which mission to play.
- Ask "How did you figure that out?" Explaining reasoning out loud builds the underlying skills more than getting answers right.
- Use the progress report to see which formats feel unfamiliar, not as a grade. Low first-try accuracy on a new format is normal.
- A few short sessions a week over a couple of weeks is plenty.
- The bonus labs (Gear, Circuit, Build and Beat Lab) aren't test practice. They work well as free-time activities, and the prediction step in Gear, Circuit and Build Lab is a good moment to ask "Why do you think that?"

## Privacy

All progress is stored in the browser's local storage on the device being used. There are no accounts, no analytics, and no data is sent anywhere. The page doesn't load anything from other websites: the fonts and artwork are built into the file, and the 3D heroes come from the `characters/` and `orbit-lab/` folders next to it.

Beat Lab can record short sounds from the microphone, but only when the Record button is pressed and the browser's permission prompt is accepted. Recordings are stored in the same local storage, are never uploaded, and can be deleted from the Samples panel.

Progress doesn't sync between devices or browsers, and clearing the browser's data will erase it, including Beat Lab songs and recordings. A backup file from the Grown-Up Corner keeps a copy; it is created on the device and saved wherever the browser puts downloads, never sent anywhere.

## Running it offline on Linux

The main site is one file, `index.html`, and it runs without an internet connection. Waffle Works, Science Quest, Earth Layers Lab and Orbit Lab are in the `waffle-works/`, `science-quest/`, `earth-lab/` and `orbit-lab/` folders next to it, and the live 3D heroes are in `characters/`.

**Quickest:** download `index.html` and open it in any browser. (To include Waffle Works, Science Quest, Earth Layers Lab, Orbit Lab and the live 3D heroes, download the whole repository as a ZIP instead.)

**As an app in the menu** (no sudo needed):

1. On the GitHub page, click **Code → Download ZIP** and unzip it.
2. Open a terminal in the unzipped folder and run:
   ```
   bash linux/install.sh
   ```
3. "Brain Blasters" now appears in the app menu with its own icon. It opens in its own app window in Brave, Chrome, Chromium, Edge or Vivaldi, or in a new window in Firefox.

The installer copies the game (and the `waffle-works/`, `science-quest/`, `earth-lab/`, `orbit-lab/` and `characters/` folders) to `~/BrainBlasters/` and adds a launcher at `~/.local/bin/brain-blasters`. To update, download the new ZIP and run the installer again; saved progress is kept. To remove it, run `bash linux/install.sh --uninstall`.

Notes:

- **Progress is separate from the online site.** The installed copy keeps its own stickers, checkmarks and tokens in the browser. To move progress between them, save a backup file in one and load it in the other (Grown-Up Corner → Backup).
- **Read-aloud** uses the computer's built-in voices, and voices that need the internet won't work offline. On Ubuntu or Debian, `sudo apt install speech-dispatcher espeak-ng` adds offline voices.
- **Sandboxed browsers:** the game is installed in a visible folder in your home directory so that snap-packaged browsers can open it. A Flatpak browser may need permission to read your home folder.

## What's in this repository

| Path | What it is |
|---|---|
| `index.html` | The main site: missions, Challenge Mode, the arcade, Word Detective, Number Catcher, Gear Lab, Circuit Lab, Build Lab, Beat Lab and Team Up |
| `waffle-works/` | Waffle Works |
| `science-quest/` | Science Quest |
| `earth-lab/` | Earth Layers Lab |
| `orbit-lab/` | Orbit Lab |
| `pictures.js` | The drawings that replace emojis on every page |
| `time-machine/` | The front page of the Time Machine: the world and Portland |
| `characters/` | Captain Waffle and Gizmo, for any game to use |
| `linux/` | The Linux app installer and icon |
| `tools/` | The scripts that generate the artwork |
| `fonts/` | Font licenses |
| `BACKLOG.md` | What's planned next |

## Using or hosting your own copy

Download `index.html` and open it in any modern browser (or the whole repository, to include Waffle Works, Science Quest, Earth Layers Lab, Orbit Lab and the live 3D heroes), or fork this repository and turn on GitHub Pages:

**Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)`**

The characters, artwork and questions are original. The puzzle drawings are generated by the scripts in `tools/` (`art.py` builds all of them). Everything, including the fonts, is contained in the single HTML file, except Waffle Works, Science Quest, Earth Layers Lab and Orbit Lab, which are in the `waffle-works/`, `science-quest/`, `earth-lab/` and `orbit-lab/` folders. Orbit Lab's planet pictures are generated by `tools/orbit_art.py` and `tools/orbit_planets.py`. The 3D heroes are in `characters/` and are built by the scripts in `tools/characters/`.

## Credits

- The Pong game's physics and computer opponent are adapted from [justin-harvey/test](https://github.com/justin-harvey/test).
- Fonts: [Bangers](https://github.com/googlefonts/bangers) and [Comic Neue](https://github.com/crozynski/comicneue), plus [Fredoka](https://github.com/hafontia/Fredoka-One) for the numbers (the 1 and 7 in Bangers look nearly alike), all under the SIL Open Font License 1.1. The licenses are in `fonts/`.
- The World Time Machine's old maps are made from Scotese, C.R., and Wright, N.M., 2018, PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic, [doi:10.5281/zenodo.5460860](https://doi.org/10.5281/zenodo.5460860), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We made them smaller and smoother, filled tiny lakes, and added ice, plants and colors. Where each piece of land was comes from the [GPlates Web Service](https://gws.gplates.org) with the same PALEOMAP model.
- Orbit Lab draws with [three.js](https://threejs.org) r160 (MIT License, included in `orbit-lab/three.min.js`). Its Earth and Ocean Lab's chart use coastlines from [Natural Earth](https://www.naturalearthdata.com) (public domain).
