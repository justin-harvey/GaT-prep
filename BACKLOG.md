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

## Ocean Lab: Explorer Mode

Sail to wild places around the Atlantic, photograph the animals from the boat, and fill an explorer's journal. The journal is a nod to Charles Darwin, who sailed on HMS *Beagle* from 1831 to 1836 and wrote down what he saw at every stop.

**Rules for every milestone**

- Every animal lives in the real place where he finds it, and the journal says where that is.
- Photos are taken from the water. Going too close makes an animal look up, move away or hide, so patience wins. Nothing gets hurt.
- Each region loads only when he sails there, works offline, and matches Ocean Lab's cartoon style.

### Milestone 1: The camera and the journal

- A camera view with zoom. A photo earns 1 to 3 stars for being close enough, centered and steady, and for catching the animal doing something. Swell makes a steady shot harder.
- A journal with a page for each animal: his best photo, its name, where he found it, one surprising fact and a question to answer. Animals he hasn't found yet show as a gray shape with a clue.
- First animals: the dolphins, whale and gulls that are already in Ocean Lab.
- **Done when** he can photograph all three, see the photos in his journal after closing the game, and the backup file includes the journal.

### Milestone 2: The Arctic

- **Places:** Iceland, East Greenland and Svalbard, with sea ice to steer around and northern lights at night.
- **Animals (8):** polar bear, Arctic fox, Atlantic puffin, walrus, narwhal, harp seal, Arctic tern, musk ox.
- **A mystery to solve:** where are the penguins? None live in the Arctic. The puffin gets the clue, and the penguins wait in Milestones 3 and 4.
- **Done when** all 8 can be found and photographed, and the mystery sends him south.

### Milestone 3: Africa

- **Skeleton Coast, Namibia (9):** lion, zebra, desert elephant, giraffe, oryx, Cape fur seal, flamingo, great white pelican, African penguin. Lions really do hunt on this beach.
- **Loango, Gabon (5):** forest elephant, hippo in the surf, forest buffalo, African fish eagle, malachite kingfisher.
- A safari by water: sail along the beach, then take the small boat into a river mouth or lagoon.
- **Done when** all 14 can be found, and he can tell the desert elephant from the forest elephant.

### Milestone 4: South America

- **Brazil: the Amazon's mouth and Bahia (7):** jaguar, capybara, three-toed sloth, toucan, scarlet ibis, pink river dolphin, green sea turtle.
- **Patagonia and the Falkland Islands (7):** Magellanic penguin, gentoo penguin, king penguin, southern elephant seal, southern right whale, guanaco, black-browed albatross.
- **Done when** all 14 can be found, and the penguin mystery is solved.

### Milestone 5: North America

- **Florida and the Everglades (5):** manatee, alligator, roseate spoonbill, brown pelican, loggerhead turtle.
- **Maine to Labrador (6):** bald eagle, humpback whale, moose, black bear, northern gannet, caribou.
- **Done when** all 11 can be found, from the warm swamp to the cold north.

### Milestone 6: In Darwin's Wake

- Follow the *Beagle*'s Atlantic stops: Tenerife (where a quarantine kept Darwin from landing), Cape Verde, St. Paul's Rocks, Bahia, the Falkland Islands, St. Helena, Ascension and the Azores.
- At each stop, compare animals the way Darwin did: which beak, foot or color fits which place?
- **Achievements:** a badge for each region, Night Watch (a photo under the northern lights), Steady Hands (3 stars in big swell), Bird Spotter (every bird) and Master Naturalist (all 50 animals).
- **Done when** the whole Atlantic journal can be finished, and the last page points to the Pacific.

### Later: the Pacific

- The Galápagos Islands, where Darwin landed in 1835: giant tortoises, marine iguanas, blue-footed boobies, finches, and the only penguins that live at the Equator. They're in the Pacific, so they open this expansion.
- Then more of the Pacific, to be planned after the Atlantic is done.

## Everything else

Nothing here yet.
