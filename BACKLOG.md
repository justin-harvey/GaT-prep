# Backlog

What's next for Brain Blasters. The top of each list comes first. Move an item to the README's "Recent updates" when it ships.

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

1. **Playtest on real devices.** Ocean Lab has been tried on one phone. Explorer Mode has only been tested in a desktop browser, including at phone and tablet sizes.
   - Play a voyage and a photo trip on the phone or tablet it will really be used on. Check that the sea, the coasts and the animals move smoothly, and listen to the sounds.
   - Watch how he finds an animal without **Show me**. Are the clue and the direction enough?
   - Is a 3-star photo hard enough to feel good, and easy enough not to frustrate him?
2. **Explorer Mode: the Pacific.** The journal's last page already points there.
   - Start with the Galápagos Islands, where Darwin landed in 1835: giant tortoises, marine iguanas, blue-footed boobies, finches, and the only penguins that live at the Equator.
   - Continue Darwin's voyage on the Pacific side, and compare finch beaks the way he did.
   - Then plan more of the Pacific, using the same camera, journal and animal builder.

### Smooth animals

Resculpt Explorer Mode's 50 animals with smooth surfaces and true proportions, so they match Captain Waffle and Gizmo.

They are sculpted the way the heroes were, as one smooth shape with no visible joints and no ink outline. The tools are in `tools/animals/` (see its README), and the game code is `orbit-lab/ocean-smooth.js`.

**Rules for every milestone**

- Sizes come from published measurements, such as shoulder height and body length. Each animal is compared with photos from the side and the front.
- Every animal keeps what it does now: walking, its special action, being scared, and the way it earns stars.
- Eyes look calm: almond-shaped, with lowered lids and a dark rim, and no white showing. Every animal can blink.
- Each place loads only its own animals, works offline, and keeps today's animal as the fallback if a new one can't load.
- Saved photos, stars, questions and badges don't change.

#### Milestone 1: One finished lion (done)

- Done: the lion walks with his paws planted, looks at the boat, sniffs, roars and blinks. He has calm, half-lowered eyelids. The light matches the heroes, and he has a soft shadow.
- Done: the shared tools for sculpting, skeleton, packing and comparing. One lion is about 195 KB, including a lighter copy for far away.
- Done: 25 smooth lions need fewer drawing steps than 25 of the old ones (78 instead of 333).
- Done: the crowd of 25 ran very smoothly on a real phone.

#### Milestone 2: The safari (7 more, 8 in all) (done)

- Done: zebra, oryx, giraffe, desert elephant, forest elephant, hippo and forest buffalo. The fur seal comes with the sea animals in Milestone 5.
- Done: zebra stripes, giraffe patches and oryx markings that stay crisp up close.
- Done: the elephants lift and curl their trunks and flap their ears, the hippo yawns with his whole mouth, the buffalo shakes his head, and the grazers reach down to eat.
- Done: the two elephants are easy to tell apart. The desert one is bigger and paler, with curved tusks and ears like a map of Africa. The forest one has rounder ears and straight tusks that point down.
- Done: Namibia and Gabon need about as many triangles as before, and less than half as many drawing steps.

#### Milestone 3: Land animals of the Americas and the Arctic (11 more, 19 in all) (done)

- Done: polar bear, Arctic fox, musk ox, moose, black bear, caribou, jaguar, capybara, guanaco, three-toed sloth and alligator.
- Done: flat moose antlers and branching caribou antlers, the musk ox's skirt of hair, and jaguar rosettes that stay crisp up close.
- Done: both bears stand up on their back legs, the fox leaps, the alligator opens his mouth, and the sloth hangs by his claws, turns his head and waves.

#### Milestone 4: Birds (18) (done)

- Done: four penguins, a puffin, the gull, tern, gannet and albatross, two pelicans, the flamingo, spoonbill and scarlet ibis, and the toucan, kingfisher and two eagles.
- Done: wings are made of separate feathers. They fold against the body, then open to flap or fly, and the tips lag a little behind.
- Done: each beak is the right shape, because Darwin's questions compare them. The flamingo feeds with his head upside down, and the spoonbill swings his beak from side to side.

#### Milestone 5: Sea animals (13) (done)

- Done: three whales, two dolphins, the narwhal, the manatee, three seals, the walrus and two turtles.
- Done: a wave runs down each swimmer's body to the tail, the skin shines, and the turtles flap their front flippers like wings.
- Done: the humpback jumps with his long flippers out, the whales lift their tails, and the seals raise their chests and look at the boat.

#### Milestone 6: Everything together

- New journal pictures, gray shapes and Darwin comparisons from the new models.
- Photograph all 50 with the robot photographer, and check loading time and smoothness in every place.
- Update the README and remove the old models that are no longer needed.
- **Done when** all 50 are new, every check passes and it runs well on the device he uses.

### Known gaps

- Coasts on the open ocean are cartoon hills shaped by the real coastline. They don't show real mountains or cities.
- Every port uses the same harbor, and wild coasts share one beach in six kinds of landscape.

## Everything else

Nothing here yet.
