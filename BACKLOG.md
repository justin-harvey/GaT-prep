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

1. **Playtest on real devices.** Ocean Lab has been tried on one phone, and the new lion ran smoothly on it. The other new animals have only been tested in a desktop browser, including at phone and tablet sizes.
   - Play a voyage and a photo trip on the phone or tablet it will really be used on. Check that the sea, the coasts and the animals move smoothly, and listen to the sounds.
   - Watch how he finds an animal without **Show me**. Are the clue and the direction enough?
   - Is a 3-star photo hard enough to feel good, and easy enough not to frustrate him?
2. **Explorer Mode: the Pacific.** The journal's last page already points there.
   - Start with the Galápagos Islands, where Darwin landed in 1835: giant tortoises, marine iguanas, blue-footed boobies, finches, and the only penguins that live at the Equator.
   - Continue Darwin's voyage on the Pacific side, and compare finch beaks the way he did.
   - Then plan more of the Pacific, using the same camera, journal and animal builder.

### City ports

Turn the 12 mainland ports into real cities, each with its own coastline, skyline and landmarks. Today every port is the same round island with one hill.

The city code is `orbit-lab/ocean-cities.js`. Nothing is merged until all six milestones are done.

**Rules for every milestone**

- He sails in the way ships really do, such as north into New York and west into Sydney, so left, right and the compass are true.
- Buildings are smaller than in real life, so the tops fit on the screen, but landmarks keep their real shapes and look right next to each other.
- The 15 island ports keep today's harbor: Antigua, Alaska (Kodiak), the Azores, Bermuda, the Canary Islands, Cape Horn, the Falklands, the Galápagos, Hawaii, Iceland, Ireland, Madagascar, New Zealand, the Philippines and Tahiti.
- He can sail anywhere in the harbor, bump gently into any shore, and go back out to sea. Voyages, saved games and Explorer Mode don't change.
- Each city runs smoothly on a phone, works offline and needs no picture files.

#### Milestone 1: The city kit and New York

- A mainland that can have any shape, starting from three kinds: a straight waterfront, a round bay and a river mouth. The chart, the shallow water and the shore bumps all follow it.
- Skylines made of hundreds of buildings drawn in one go, with windows that light up at night.
- New York: Lower Manhattan and Midtown, the Statue of Liberty, One World Trade Center, the Empire State Building, the Chrysler Building and the Brooklyn Bridge.

#### Milestone 2: Sydney and San Francisco

- Sydney: the Opera House, the Harbour Bridge and Sydney Tower.
- San Francisco: sail under the Golden Gate Bridge, then past Alcatraz to the pyramid tower.

#### Milestone 3: Cities under mountains

- Rio: Sugarloaf with its cable car, and the statue on Corcovado.
- Cape Town: Table Mountain, Lion's Head, the red clock tower and the big wheel.
- Chile (Valparaíso): bright houses all the way up the hills, and a hillside railway.

#### Milestone 4: Old harbors

- Lisbon: Belém Tower, the red bridge, the castle and orange roofs on the hills.
- Mumbai: the Gateway of India, the Taj Mahal Palace hotel and towers behind.
- Senegal (Dakar): the seaside mosque, the two round hills, the lighthouse and painted fishing boats.

#### Milestone 5: Tokyo, Perth and Panama

- Tokyo: Tokyo Tower, the Skytree, the Rainbow Bridge and Mount Fuji far away.
- Perth: glass towers on the Swan River, the Bell Tower and black swans.
- Panama: the canal, with locks, a container ship and jungle on both sides.

#### Milestone 6: Everything together

- Skylines rise on the horizon as he sails closer, instead of plain hills.
- Landmark names on the chart, and one short fact in each city.
- Check landing, leaving, saving, speed and phone screens in all 27 ports. Update the README, then merge.

### Known gaps

- Coasts on the open ocean are cartoon hills shaped by the real coastline. They don't show real mountains or cities.
- Every port uses the same harbor, and wild coasts share one beach in six kinds of landscape.

## Everything else

Nothing here yet.
