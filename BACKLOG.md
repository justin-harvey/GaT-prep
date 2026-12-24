# Backlog

What's next for Brain Blasters. The top of each list comes first. Move an item to the README's "Recent updates" when it ships.

## Sky Lab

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

## Be the Whale (an Ocean Lab easter egg)

He swims as the humpback in a small bay off Newfoundland, above and below the water. Not started.

1. **Under the sea.** A small bay with a sea floor, rocks, kelp, light from above and water that gets bluer with depth. Today the sea is only a surface, so this is the biggest piece.
2. **Swim, breathe, jump.** Sky Lab's stick and lever, steering a whale. An air bar empties on a dive (about 10 whale minutes in 60 to 90 seconds). At the surface, each big blow fills part of it. Swimming up fast makes the whale jump. When the air gets low, the whale heads up without help, so nothing can go wrong.
3. **Krill.** Pink drifting clouds to gulp with a wide-open mouth, then a ring of bubbles to round them up.
4. **The secret way in.** Found in Explorer Mode at Newfoundland. Short facts along the way, and checks.
5. **Later: the sperm whale.** The same game, but deep and dark. Clicks light up what's ahead, and he hunts squid.

Facts to keep right: a humpback's blow is 10 to 16 feet high (a fin whale's can pass 40). Humpbacks usually dive for 4 to 15 minutes and can stay down about 45. A sperm whale's dive often reaches 2,000 feet and lasts about 45 minutes, and its blow leans forward and to the left (NOAA, Alaska Department of Fish and Game).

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
   - Sail into Valparaíso and Tokyo, the two busiest cities. If they stutter, draw fewer houses on small screens.
2. **Explorer Mode: the Pacific.** The journal's last page already points there.
   - Start with the Galápagos Islands, where Darwin landed in 1835: giant tortoises, marine iguanas, blue-footed boobies, finches, and the only penguins that live at the Equator.
   - Continue Darwin's voyage on the Pacific side, and compare finch beaks the way he did.
   - Then plan more of the Pacific, using the same camera, journal and animal builder.

### Known gaps

- On a phone lying on its side, the controls cover most of a city's skyline, and the city's fact is only read aloud by the 🔈 button.
- Coasts on the open ocean are cartoon hills shaped by the real coastline. Only the 12 city ports show their real skyline.
- The 15 island ports share one harbor, and wild coasts share one beach in six kinds of landscape.

## Everything else

Nothing here yet.
