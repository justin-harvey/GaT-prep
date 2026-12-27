// The stories of the World Time Machine, stop by stop. Where the facts come from is in BACKLOG.md, under "What's known".
// Each stop has cards. n: its button. pic: a drawing, or who: an animal (tools/animals makes them). at: [lon, lat] on that time's map, or 'maine'. h: title. sz: how big. d: words. go: [button, what he does]
// in: [place, spot]: the card opens a place he can stand in (ages-lands.js). No `in`: the card stays on the globe
window.AGESTORY=[
[ // 200 million years ago
 {n:'Hot lava',in:['lava','fountain'],pic:'🌋',at:[-9.5,24.5],h:'Rivers of hot rock',d:'The land began to crack. Hot melted rock poured out of the crack. Much later, water filled it up. That’s how the Atlantic Ocean began!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Maine is in the middle',d:'Maine was as far south as Florida is today! At Christmas Cove, Maine, you can still see dark rock that was hot and melted back then.'}],
[ // 150
 {n:'Brachiosaurus',in:['ferns','brachiosaurus'],who:'brachiosaurus',at:[-56.6,37.5],h:'Brachiosaurus',sz:'70 feet long, like two school buses',d:'That’s with her neck stretched out! She could reach as high as the roof of a four-story building! Her long neck helped her munch leaves from tall trees.',go:['🍃 Snack time!','headup']},
 {n:'Stegosaurus',in:['ferns','stegosaurus'],who:'stegosaurus',at:[-50,28],h:'Stegosaurus',sz:'21 feet long, more than a car',d:'Look at those plates! Maybe they were for showing off. The four spikes on the tail were for saying “stay away!”',go:['👋 Say hi!','headup']},
 {n:'First bird',in:['lagoon','archaeopteryx'],who:'archaeopteryx',at:[18.7,41],h:'Archaeopteryx',sz:'As big as a raven',d:'Say “ar-kee-OP-ter-ix.” It had feathers and wings like a bird. But it had teeth, claws and a long bony tail like a dinosaur!',go:['🪶 Flap!','flap']},
 {n:'Maine',pic:'📍',at:'maine',h:'Dinosaurs in Maine?',d:'Probably! But nobody has ever found their bones here. Over millions of years, rain, rivers and ice wore those rocks away.'}],
[ // 95
 {n:'Sea in the middle',in:['sea','plesiosaur'],pic:'🌊',at:[-62.5,40.2],h:'A sea over Kansas',sz:'37 feet long, about like a school bus',d:'Warm, salty water covered the middle of North America. Thalassomedon swam there. Its name means “sea lord,” and more than half of it was neck!',go:['👋 Say hi!','look']},
 {n:'New flowers',pic:'🌸',at:[-20.6,-14.7],h:'Flowers are brand new',d:'For a long time, the world had no flowers at all. Now they were popping up everywhere! Beetles were some of the first bugs to visit them.'},
 {n:'Maine',pic:'📍',at:'maine',h:'Warm Maine',d:'Maine was as far south as Virginia is today. The whole world was warmer, too. No snow days!'}],
[ // 66
 {n:'T. rex',in:['creek','trex'],who:'trex',at:[-84.2,55.7],h:'Tyrannosaurus rex',sz:'40 feet long, like a big school bus',d:'Its biggest teeth were longer than your hand, but its arms were tiny! Nobody knows how T. rex sounded. Maybe it was a deep, low rumble.',go:['🔊 Rumble!','yawn']},
 {n:'Triceratops',in:['creek','triceratops'],who:'triceratops',at:[-74,46],h:'Triceratops',sz:'26 feet long, almost two cars',d:'Three horns, a beak like a parrot’s and a head as long as a grown-up is tall. Triceratops only ate plants.',go:['👋 Say hi!','headup']},
 {n:'The big rock',pic:'☄️',at:[-71.8,25.7],drop:true,h:'A rock from space',d:'A rock about 6 miles wide hit Earth near Mexico. Dust hid the sun, and most dinosaurs died out. But some small birds lived. Every bird you see today is a dinosaur cousin!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Almost home',d:'By now, Maine was almost as far north as it is today. The Atlantic was a real ocean, and it kept growing.'}],
[ // 50
 {n:'Walking whale',in:['beach','ambulocetus'],who:'ambulocetus',at:[66.3,7.1],h:'The walking whale',sz:'10 feet long, like a rowboat',d:'Whales used to have legs! Ambulocetus could walk on the beach and swim with its big back feet. Its great-great-grandkids stayed in the sea.',go:['👋 Say hi!','headup']},
 {n:'Tiny horse',in:['jungle','eohippus'],who:'eohippus',at:[-92.7,47.2],h:'The first horses',sz:'As big as a fox',d:'This little horse hid in the forest and ate leaves. It had toes instead of big hooves. Its spots are a guess!',go:['🌿 Snack time!','graze']},
 {n:'The big bump',pic:'⛰️',at:[77,12],h:'India bumps into Asia',d:'The land in between crumpled up, like a rug when you push it. That made the tallest mountains in the world. They are still growing today!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Pages are missing',d:'Rocks are like the pages of a book about Earth. In Maine, the pages from this time are gone. Ice scraped them away much later.'}],
[ // 34
 {n:'Icy land',in:['ice','giantpenguin'],pic:'🧊',at:[55.5,-77.1],h:'Antarctica gets its ice',sz:'A penguin over 5 feet tall!',d:'Antarctica used to have forests! Then the world cooled down, and snow turned into thick ice. Penguins as tall as a grown-up lived there around that time. Their colors are a guess.',go:['👋 Say hi!','headup']},
 {n:'New whales',pic:'🐋',at:[5,-48],h:'Whales lose their legs',d:'By now, whales lived in the sea all the time. Some were starting to catch food in a new way. They strained it out of the water, like you drain spaghetti!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Colder in Maine, too',d:'All around the world, it was getting cooler. How do we know? Scientists read clues in tiny shells from the bottom of the sea!'}],
[ // 3
 {n:'Meet Lucy',in:['ash','steps'],pic:'🦶',at:[38,10.5],h:'Meet Lucy',sz:'3 and a half feet tall, like a kindergartner',d:'Lucy lived in Africa 3.2 million years ago, and she walked on two feet, like you! Her kind probably left footprints like these in Tanzania. She is part of our very old family.'},
 {n:'A new bridge',pic:'🌎',at:[-80,8.5],h:'Two lands join up',d:'A thin strip of land rose out of the sea and joined North and South America. Animals walked across, both ways!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Far from Africa',d:'Remember when Maine was right beside Africa? Now there’s an ocean more than 3,000 miles wide between them!'}],
[ // 20,000 years
 {n:'Woolly mammoth',in:['steppe','woollymammoth'],who:'woollymammoth',at:[-158,66],h:'Woolly mammoth',sz:'10 feet tall, like a basketball hoop',d:'Mammoths were elephants with winter coats. Some of their hairs were three feet long! Tiny ears helped them stay warm.',go:['🐘 Trunk up!','trunk']},
 {n:'Giant sloth',in:['pampas','groundsloth'],who:'groundsloth',at:[-61,-34],h:'Giant ground sloth',sz:'20 feet long',d:'Today’s sloths are small and live in trees. Megatherium was as heavy as an elephant! It stood up tall to reach the leaves.',go:['🧍 Stand up!','rear']},
 {n:'The first people',pic:'🛶',at:[-172,63],h:'People come to America',d:'People came to the Americas a very long time ago. Some may have walked, and some may have come by boat. Many Native people say their families have always been here.'},
 {n:'Maine',pic:'📍',at:'maine',h:'Maine is under the ice',d:'The ice was more than a mile thick! It was so heavy that it pushed the land down. It scraped rocks along and helped shape Maine’s hills, lakes and coast.'}],
[ // 11,000
 {n:'First farms',in:['farm','wheat'],pic:'🌾',at:[40,36.5],h:'The first farms',d:'Here, people began to plant wheat and barley and to raise sheep and goats. Later, people in China grew rice, and people in Mexico grew squash and corn.'},
 {n:'Maine’s mammoth',in:['pond','woollymammoth'],who:'woollymammoth',at:'maine',h:'Maine’s own mammoth',sz:'About 14,000 years ago',d:'In 1959, a family was digging a pond in Scarborough, right next to South Portland. They found a huge tusk! It came from a real woolly mammoth.',go:['🐘 Trunk up!','trunk']},
 {n:'Maine',pic:'📍',at:'maine',h:'People in Maine',d:'People have lived in Maine for about 13,000 years. They came to a cold land with few trees. Slowly, forests grew and the animals changed.'}],
[ // 5,500
 {n:'The first cities',in:['city','temple'],pic:'🏛️',at:[45.6,31.3],h:'One of the first cities',d:'Thousands of people lived in Uruk, in the land we call Iraq today. People there made some of the first writing. They pressed little marks into wet clay!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Swordfish hunters',d:'Around this time, people on the coast of Maine paddled out to sea to hunt giant swordfish! Penobscot people today call these hunters their ancestors.'}],
[ // 500
 {n:'New ships',pic:'⛵',at:[-48,27],h:'Ships from Europe',d:'In 1492, Christopher Columbus sailed from Spain to the Americas. Millions of people already lived there! The ships brought sickness, and many Native people were hurt. That was not fair.'},
 {n:'Star sailors',in:['stars','canoe'],pic:'🛶',at:[-140,2],h:'Star sailors',d:'Long before that, people crossed the Pacific, the biggest ocean of all. They found tiny islands by watching the stars, the waves and the birds!'},
 {n:'Maine',pic:'📍',at:'maine',h:'Wabanaki homeland',d:'Wabanaki families fished, hunted and traveled in birchbark canoes. They still live in Maine today, and Maine is still their homeland.'}],
[ // today
 {n:'So many people',pic:'👫',at:[-74,33],h:'Eight billion people',d:'There are more than 8 billion people on Earth now. When farming began, there were maybe a few million. That’s fewer than live in New York City today!'},
 {n:'Still moving',pic:'🌍',at:[-32,32],h:'The land is still moving',d:'The land moves about as fast as your fingernails grow. Every year, Maine gets a tiny bit farther from Africa. What will the map look like next?'},
 {n:'Clues in Maine',pic:'🔍',in:['shore','puffin'],at:[-69,42.5],h:'A dinosaur’s cousin',d:'You made it home! This puffin is a bird, so it’s a dinosaur’s cousin. Can you find three more clues from long ago on this shore?',go:['👋 Say hi!','headup']},
 {n:'Maine',pic:'📍',at:'maine',h:'Home!',d:'That was 200 million years! Want to see how Portland and South Portland grew up?',door:['⏳ Portland',WAYBACK.DOOR+'#portland']}]];
// More to look at inside each place. The names match the spots in ages-lands.js, and pic is the drawing on its button. go works like it does above
window.AGESPOTS={
lava:{crack:{pic:'🌋',h:'The long crack',d:'Pangaea is pulling apart, a tiny bit every year. The land here sinks and splits, and hot rock comes up from below.'},cool:{pic:'🪨',h:'Brand-new rock',d:'When the hot rock cools, it gets hard and dark. You can still find rock from this time in Maine, New Jersey, Africa and Brazil!'}},
ferns:{grass:{pic:'🌿',h:'Where’s the grass?',d:'There wasn’t any! Grass and flowers weren’t here yet. Ferns covered the ground, under trees with cones, a bit like pine trees.'}},
lagoon:{mud:{pic:'🐟',h:'Soft mud, hard stone',d:'Animals sank into soft mud at the bottom of the lagoon. The mud slowly turned into flat stone. It saved tiny things, even the shapes of feathers!'}},
sea:{ammonite:{pic:'🐚',h:'Ammonites',d:'These swimmers were cousins of the squid, but they had curly shells. People find their shells in Kansas today, far from any ocean!'},clam:{pic:'🫧',h:'Super clams',d:'Some clams in this sea grew as big as the hood of a car!'}},
creek:{flowers:{pic:'🌸',h:'Flowers everywhere',d:'Now there are flowers! They need bugs to carry their pollen, so flowers and bugs changed the world together.'}},
beach:{paws:{pic:'🐾',h:'Big back feet',d:'Look at these tracks! Its back feet were huge. It may have paddled with them, like an otter does. The tracks are pretend, but its foot bones are real.'}},
jungle:{toes:{pic:'🐾',h:'Count the toes',d:'Four toes in front and three in back! Today’s horses stand on just one big toe on each foot. That toe is the hoof.'}},
ice:{berg:{pic:'🧊',h:'Ice as big as a house',d:'Thick ice slides slowly down to the sea. Big pieces break off and float away. Those are icebergs, and most of each one hides underwater!'},shrub:{pic:'🌱',h:'The last little bushes',d:'Small, tough plants held on near the coast for a long time. In the end it got too cold for them, too.'}},
ash:{volcano:{pic:'🌋',h:'A volcano made this',d:'The volcano dropped soft, gray ash. Then it rained, and the ash was like wet cement. When it dried, the footprints stayed!'},tracks:{pic:'🐾',h:'Who else walked here?',d:'Elephants, giraffes, rhinos and even little birds left tracks in this ash. There are thousands of them!'}},
steppe:{muskox:{h:'Musk ox',sz:'Still here today!',d:'Musk oxen lived next to the mammoths. The mammoths are gone, but musk oxen still live in the cold far north.',go:['👋 Say hi!','headup']},grassland:{pic:'🌼',h:'Cold and dry, but full of food',d:'Grass and little flowers grew here, and hardly any trees. It was like a giant cold meadow. Mammoths ate all day long!'}},
pampas:{guanaco:{h:'Guanaco',sz:'Still here today!',d:'Guanacos are wild cousins of the llama. They lived with the giant sloths, and they still live in South America today.',go:['👋 Say hi!','headup']}},
farm:{sheep:{h:'Where’s the wool?',d:'The first farm sheep had hair, not fluffy wool! They looked a lot like wild sheep, with big curly horns. Woolly sheep came thousands of years later.',go:['👋 Say hi!','headup']},house:{pic:'🏠',h:'Houses made of mud',d:'People here stopped moving around so much. They built round houses out of mud and stone, and stayed to watch their plants grow.'}},
pond:{tusk:{pic:'🐘',h:'The tusk in the ground',d:'After this mammoth died, mud covered it. Its tusk waited in the ground for about 14,000 years, until a family dug a pond!'}},
city:{tablet:{pic:'✏️',h:'Writing on wet clay',d:'She is keeping a list, maybe of barley or sheep. People drew small pictures and dots in clay. After hundreds of years, that turned into real writing!'},boat:{pic:'🛶',h:'A boat made of reeds',d:'Reeds are tall, hollow grass, so they float! People tied big bunches together to make boats. Rivers and canals were their roads.'}},
stars:{sky:{pic:'🌟',h:'A map in the sky',d:'Each star comes up at the same spot every night. Sailors learned where hundreds of stars rise and set. That told them which way to go!'},island:{pic:'🏝️',h:'Find the island',d:'An island is tiny in a huge ocean. Sailors looked for birds flying home, clouds that sit still, and waves that bend around land.'}},
shore:{stripe:{pic:'🪨',h:'Clue: the dark stripe',d:'Hot rock filled a crack here when the Atlantic was just starting to open. That was 200 million years ago! Christmas Cove, Maine, has a real one.'},scratches:{pic:'🧊',h:'Clue: long scratches',d:'The big ice dragged stones over this rock and scratched it, like sandpaper. All the scratches point the way the ice was going.'},light:{pic:'🌊',h:'Clue: the sea came up',d:'When the big ice melted, all that water ran into the sea. The water rose, and hilltops along the coast turned into islands.'}}};
