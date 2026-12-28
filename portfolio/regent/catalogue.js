// More listings. Photos are free for commercial use from pexels.com: the first field is the
// photo's number there, so pexels.com/photo/<number> opens the original.
// photo | seller | name | category | price | was | stock | delivery | used | description | details
const ROWS = `
20323501|harbour|Glow Smart Speaker|Electronics|89|109|22|||Fills a room with sound and answers questions. Tap the top to pause.|Height:8 cm;Connection:Wi-Fi and Bluetooth
33797659|harbour|Drop Wireless Earbuds|Electronics|59||48|4||Small, light earbuds that stay put on a run.|Battery:6 hours, 24 with case;Water:Sweat proof
7772548|harbour|Night Over-ear Headphones|Electronics|139|169|15|||Soft cushions and deep bass, with noise cancelling for the commute.|Battery:35 hours;Noise cancelling:Yes
210927|leo|Brown Leather Headphones|Electronics|48||1|6|u|Folds up small and still sounds great. The leather has aged nicely.|Connection:Cable;Condition:Good
1037996|daily|Blush Wired Headphones|Electronics|29||40|4||Light on-ear headphones with a plug that fits any phone jack.|Connection:Cable;Weight:120 g
3945336|leo|Hand-held Cine Camera|Electronics|160||1|8|u|Takes real film. Tested last month and running smoothly.|Film:8 mm;Condition:Good
5966513|harbour|Dome Security Camera|Electronics|79||26|||Sits flat on a ceiling and covers the whole room.|Picture:1080p;Power:Cable
27505236|harbour|Indoor Swivel Camera|Electronics|45|55|31|4||Turns to face a sound and lets you talk back.|Picture:2K;Storage:Memory card
31145644|harbour|Paperlight E-reader|Electronics|119||18|||Reads like paper, even in full sun. Holds thousands of books.|Screen:6 inch;Battery:Several weeks
4218546|harbour|Three-antenna Router|Electronics|65||20|5||Strong Wi-Fi for a small house or a busy flat.|Speed:1,200 Mbps;Ports:4
8858287|harbour|Pebble Earbuds|Electronics|42||37|4||Pocket-size case with enough charge for a long weekend.|Battery:5 hours, 20 with case;Colour:Black
7151696|harbour|Curve Wireless Mouse|Electronics|55||29|4||Shaped for the hand, with a quiet wheel.|Battery:70 days;Works with:Any computer
265144|harbour|Silver 13-inch Laptop|Electronics|899|999|6|||Thin, quiet and quick. A full working day on one charge.|Memory:16 GB;Storage:512 GB
8465818|leo|First Light Telescope|Electronics|240||1|18|u|Shows the craters on the moon clearly. The tripod is included.|Lens:80 mm;Condition:Very good
34513350|leo|Green Rotary Phone|Home|70||1|8|u|Rings loudly and still dials. A lovely thing for a hallway.|Condition:Good;Cable:2 metres
37148209|music|Reel-to-reel Recorder|Music|260||2|20|u|Serviced and playing well. Comes with two empty reels.|Condition:Serviced;Weight:14 kg
28978366|harbour|Pocket Retro Console|Gaming|99||17|4||Hundreds of old favourites in something that fits a coat pocket.|Screen:3.5 inch;Battery:7 hours
7773745|harbour|Classic Gamepad|Gaming|39||44|4||A simple, sturdy pad for computer games.|Connection:Cable or wireless;Battery:20 hours
4099971|maya|Black Game Controller|Gaming|18||1|5|u|The buttons are all crisp. Light wear on the grips.|Connection:Wireless;Condition:Good
7561900|harbour|Drift VR Headset|Gaming|299|349|8|||Look around and you are there. No computer needed.|Storage:128 GB;Battery:2.5 hours
9020272|harbour|Clack Mechanical Keyboard|Gaming|110||13|||Deep keys with a proper click, and lights you can turn off.|Layout:Full size;Switches:Can be swapped
31018745|harbour|Ember Gaming Mouse|Gaming|49|65|34|4||Fast, light and easy to find in the dark.|Weight:78 g;Buttons:7
7862645|harbour|Night Shift Gaming Chair|Gaming|260||7|25||High back, soft arms and a recline deep enough for a nap.|Holds:130 kg;Recline:160 degrees
17112932|harbour|27-inch Monitor|Gaming|280|330|9|||Smooth, sharp picture on a stand that tilts and turns.|Screen:27 inch;Refresh:165 Hz
40167789|oak|Round Vases, Pair|Home|46||19|6||One amber, one cream. The flowers are not included.|Height:22 and 15 cm;Material:Ceramic
7119222|oak|Ridge Clay Vase|Home|38||14|6||Hand-textured clay in a soft, dusty pink.|Height:28 cm;Material:Clay
2266845|oak|Agave in a Clay Pot|Home|24||23|7||Hard to kill. Water it when you remember to.|Height:20 cm;Light:Bright
1612726|oak|Pleated Table Lamp|Home|85||11|8||Warm light through a pleated shade.|Height:48 cm;Bulb:Included
11137699|oak|Slow Burn Candle Set|Home|28|36|42|4||One tall candle and two tins, scented with dried flowers.|Burns for:60 hours in all;Wax:Soy
6633533|oak|Stripe Wool Throw|Home|64||16|5||Bright stripes, long fringe, very warm.|Size:130 by 180 cm;Material:Wool blend
45980|oak|Thick Cotton Towels, Pair|Home|42||38|5||Heavy cotton that gets softer with every wash.|Size:70 by 130 cm;Material:Cotton
15896109|oak|Red Patterned Rug|Home|320|390|4|20||A deep red rug with a short, hard-wearing pile.|Size:160 by 230 cm;Material:Wool
36819963|amara|Handwoven Rug|Home|180||3|18||Woven on a wooden loom. No two are quite the same.|Size:120 by 180 cm;Material:Wool
8681053|oak|Round Wall Mirror|Home|95||12|12||A slim frame that makes a small room feel bigger.|Width:60 cm;Fixings:Included
6758245|oak|Grey Two-seat Sofa|Home|980||3|40||Deep seats and four loose cushions.|Width:172 cm;Legs:Wood
33646085|leo|Wing-back Chairs, Pair|Home|540||1|45|u|Brown leather with years of good evenings in it.|Width:78 cm each;Condition:Good
4107278|oak|Yellow Cylinder Vacuum|Home|140||10|10||Strong pull, quiet motor and a long cable.|Cable:9 metres;Bag:3 litres
9462148|oak|Cordless Stick Vacuum|Home|210|250|13|||Light enough to carry upstairs with one hand.|Battery:45 minutes;Weight:2.4 kg
37808313|leo|Bedside Alarm Clock|Home|22||1|5|u|Wind it up at night. It ticks, and it will wake you.|Power:Wind-up;Condition:Good
3868587|oak|Big Digit Clock|Home|26||33|4||Easy to read from across the room.|Power:Batteries;Width:16 cm
3946250|oak|Soft White Bulbs, Pack of 2|Home|9||80|3||Warm light that uses very little power.|Fitting:Screw;Life:15,000 hours
37554739|leo|Petrol Lawn Mower|Home|230||1|35|u|Starts first time. The blade was sharpened in spring.|Cut width:46 cm;Condition:Good
8762862|amara|Old Hardbacks, Set of 4|Home|18||1|5|u|Four novels with worn covers and clean pages.|Contents:4 books;Condition:Fair
35098073|leo|Leather-bound Books, Shelf of 20|Home|140||1|15|u|From a house clearance. They look wonderful together.|Contents:20 books;Condition:Good
8327968|leo|Vintage Clocks, Box of 10|Home|95||1|10|u|Most of them run. Sold as a lot for parts or display.|Contents:10 clocks;Condition:Mixed
37895915|leo|Small Rush-seat Rocker|Home|65||1|22|u|A solid little rocking chair with a woven seat.|Height:80 cm;Condition:Good
14245932|amara|Succulents, Tray of 12|Home|30||9|8||A mixed tray, ready to plant out or pot up.|Contents:12 plants;Light:Bright
10880512|oak|Stovetop Coffee Pots, Pair|Kitchen|48||24|5||One for two cups, one for six. Strong coffee in five minutes.|Material:Aluminium;Hob:Gas and electric
12974474|amara|Copper Kettle|Kitchen|78||5|7||Polished copper with a turned wooden handle.|Holds:1.8 litres;Hob:Gas
8879615|oak|Glass Electric Kettle|Kitchen|49|59|27|5||Watch it boil. Switches itself off.|Holds:1.7 litres;Power:2,200 W
29287725|oak|Stoneware Plates, Set of 8|Kitchen|72||18|8||Slightly uneven edges, like something from a potter's shelf.|Width:26 cm;Dishwasher:Yes
6996330|oak|Mint Stand Mixer|Kitchen|340|399|8|||Kneads bread while you do something else.|Bowl:4.8 litres;Speeds:10
7936983|oak|Smoothie Blender|Kitchen|89||20|6||Handles ice and frozen fruit without complaint.|Jug:2 litres;Power:1,000 W
8175357|amara|Dial Kitchen Scale|Kitchen|32||12|5||No batteries. A steel bowl and a clear dial.|Weighs up to:5 kg;Material:Steel
7282898|oak|Wine Glasses, Set of 6|Kitchen|36||30|6||Thin rims and tall stems, for red or white.|Holds:450 ml;Dishwasher:Yes
6294382|oak|Cast Iron Skillet|Kitchen|44||35|7||Gets better every time you cook in it.|Width:26 cm;Oven:Yes
22608922|oak|French Press|Kitchen|34||28|5||Four mugs of coffee, no paper filters.|Holds:1 litre;Material:Glass and steel
15841781|amara|Carved Clay Teapot|Kitchen|40||6|6||Made by hand and carved before firing.|Holds:900 ml;Material:Clay
27589853|oak|Espresso Cups, Set of 4|Kitchen|26||41|5||Thick walls keep a small coffee hot.|Holds:90 ml;Dishwasher:Yes
11340975|oak|Pour-over Coffee Jug|Kitchen|30||22|5||Clean, bright coffee, one jug at a time.|Holds:600 ml;Material:Glass
37358121|amara|Painted Plates, Set of 5|Kitchen|60||7|8||Every plate has a different pattern, painted by hand.|Width:18 to 24 cm;Material:Clay
27639594|daily|Cream Lace-up Boots|Fashion|128||14|||Chunky soles and a zip, so the laces are just for show.|Upper:Leather;Heel:5 cm|6,7,8,9
12210270|daily|Tan Leather Shoes|Fashion|145|180|9|||Four eyelets, a neat toe and a sole that can be replaced.|Upper:Leather;Sole:Leather|8,9,10,11
19750710|maya|Tall Western Boots|Fashion|110||1|9|u|Worn to two weddings. Size 9.|Upper:Leather;Condition:Very good
39525839|daily|Side Stripe Trainers|Fashion|68||32|||White trainers with a red and navy stripe.|Upper:Leather;Sole:Rubber|7,8,9,10,11
5352628|daily|Butter Yellow Bag|Fashion|72||17|||Small enough for the evening, bright enough to find.|Width:22 cm;Strap:Comes off
9327162|daily|Structured Leather Bag|Fashion|165||8|||Stiff brown leather that stands up on its own.|Width:28 cm;Material:Leather
6650001|daily|Leather Briefcase|Fashion|190|230|6|||Two pockets, a brass lock and room for a laptop.|Laptop:Up to 14 inch;Material:Leather
4452393|daily|Brown Leather Wallet|Fashion|38||45|3||Six cards, some notes and a button to keep it shut.|Cards:6;Material:Leather
31959214|daily|Leather Belt|Fashion|34||50|3||Full leather with a plain steel buckle.|Width:3.5 cm;Material:Leather|S,M,L
8532616|daily|Plain Black T-shirt|Fashion|22||90|3||Heavy cotton, a straight cut and no logo.|Material:Cotton;Fit:Regular|S,M,L,XL
10133278|daily|Dark Blue Jeans|Fashion|64||36|||Stiff at first, then perfect.|Material:Denim;Fit:Straight|28,30,32,34,36
30569741|amara|Chunky Wool Jumper|Fashion|88||11|6||Knitted from thick, undyed wool.|Material:Wool;Fit:Relaxed|S,M,L
27204296|daily|Black Court Heels|Fashion|84||16|||A classic pointed toe on a slim heel.|Heel:9 cm;Lining:Leather|5,6,7,8
27658707|daily|Block Heel Ankle Boots|Fashion|132|155|10|||A heel you can walk in all day.|Upper:Leather;Heel:7 cm|5,6,7,8
18487320|amara|Woven Straw Hat|Fashion|26||24|5||Light, wide and good for the garden or the beach.|Brim:8 cm;Material:Straw
37924303|daily|Felt Western Hat|Fashion|58||13|6||Soft felt with a leather band.|Material:Wool felt;Brim:9 cm|Rose,Black,Plum
36455711|amara|Yellow Silk Scarf|Fashion|30||15|3||Hand-rolled edges and a bright floral print.|Size:60 by 60 cm;Material:Silk
5202049|daily|Red Reading Glasses|Fashion|24||28|3||Bright frames that are hard to lose.|Frame:Plastic;Case:Included|+1,+1.5,+2,+2.5
1697570|daily|Plain Black Watch|Fashion|90||19|||Three hands, no numbers, no fuss.|Case:40 mm;Strap:Rubber
32452826|daily|Round Digital Watch|Fashion|45||26|4||Alarm, stopwatch and a light for the dark.|Water:50 metres;Strap:Rubber
30094119|leo|Leather Strap Watches, Set of 3|Fashion|75||1|5|u|Three wind-up watches, all keeping time.|Case:34 to 36 mm;Condition:Good
36931056|daily|Red Cabin Suitcase|Fashion|110||12|10||Hard shell, four wheels and a lock.|Holds:38 litres;Weight:2.6 kg
36933446|leo|Black Storage Trunks, Pair|Home|140||2|20||Brass corners and leather straps. They stack.|Width:55 cm;Material:Wood and canvas
11499403|leo|Old Leather Suitcase|Fashion|75||1|12|u|Plenty of miles behind it. Both locks still snap shut.|Width:60 cm;Condition:Fair
12427695|daily|Single Stone Necklace|Fashion|240||9|||One bright stone on a fine silver chain.|Chain:45 cm;Metal:Silver
16853521|amara|Carved Gold-tone Bangle|Fashion|120||6|||A wide cuff carved with leaves and set with red stones.|Width:2 cm;Metal:Gold plated
37485307|amara|Thin Bangles, Set of 3|Fashion|55|70|14|||Wear one, or all three together.|Width:4 mm;Metal:Gold plated
11378845|daily|Rose Gold Ring|Fashion|150||8|||A slim band that goes with everything.|Metal:Rose gold plated;Finish:Polished|6,7,8
11096066|maya|Faded Denim Jacket|Fashion|40||1|6|u|Perfectly worn in. Size medium.|Material:Denim;Condition:Good
35753260|amara|Yellow Baby Shoes|Fashion|24||10|3||Soft soles for first steps, with a friendly face on each toe.|Age:6 to 12 months;Sole:Soft
5201935|daily|Bold Frame Sunglasses|Fashion|39||27|3||Thick frames in three loud colours.|Lens:Full UV protection;Case:Included|Purple,Red,Navy
13516802|daily|Hand Wash and Lotion|Beauty|26||40|4||A matching pair for the side of the sink.|Contents:2 bottles;Size:300 ml each
35899861|daily|Night Repair Serum|Beauty|32|40|38|3||Two drops before bed. Light, not greasy.|Size:30 ml;Skin:All types
40557468|amara|Pressed Rosehip Oil|Beauty|28||21|3||Cold pressed, with nothing added.|Size:50 ml;Skin:Dry
36389336|leo|Glass Perfume Bottle|Beauty|45||1|6|u|Hand-blown and empty, ready for a favourite scent.|Height:18 cm;Condition:Very good
7256082|daily|Everyday Lipstick|Beauty|12||85|3||Three easy shades that do not dry out.|Finish:Satin;Weight:3.5 g|Rose,Coral,Berry
7810603|daily|True Red Lipstick|Beauty|16||60|3||The one red that suits nearly everyone.|Finish:Matt;Lasts:8 hours
34321279|daily|Lipstick Collection, Set of 10|Beauty|68|90|12|||From soft pink to deep plum.|Contents:10 lipsticks;Finish:Mixed
4889720|daily|Four Shade Eye Palette|Beauty|36||24|3||Warm browns, a mirror and a pencil.|Contents:4 shades and a pencil;Finish:Matt and shimmer
15850945|daily|Quick Dry Nail Colour|Beauty|14||47|3||A small bottle with a neat brush.|Size:10 ml;Dries in:60 seconds
4735904|daily|Soft Skin Trio|Beauty|44||18|3||Foundation, blush and cream in matching shades.|Contents:3 pieces;Finish:Natural
6621470|amara|Handmade Soaps, Set of 5|Beauty|20||29|4||Oat, charcoal, clay, coffee and honey.|Contents:5 bars;Weight:90 g each
6690197|amara|Olive Oil Soap|Beauty|7||66|3||Two plain bars that last for weeks.|Contents:2 bars;Weight:100 g each
8558524|daily|Lash Kit|Beauty|18||35|3||Five pairs, a glue and a brush.|Contents:5 pairs;Reusable:Yes
13466251|daily|Family Toothbrushes, Set of 4|Beauty|8||70|3||Four colours, so nobody mixes them up.|Contents:4 brushes;Bristles:Soft
10285256|toys|Puzzle Cubes, Pair|Toys|12||54|3||Two sizes. Both turn smoothly and neither solves itself.|Contents:2 cubes;Age:6 and up
8014537|toys|Dinosaur Pair|Toys|18||26|3||A long neck and a sharp set of teeth.|Length:18 cm;Age:3 and up
8014582|toys|Three-horn Dinosaurs|Toys|16||22|3||Two sturdy figures with proper horns.|Length:15 cm;Age:3 and up
4887162|toys|Pink Bear and Lamb|Toys|42|52|15|4||Two very soft friends, sold together.|Height:35 cm;Wash:By hand
132464|toys|Bath Ducks, Pair|Toys|9||75|3||One green, one yellow. They float the right way up.|Height:8 cm;Age:From birth
38286862|amara|Handmade Rag Dolls|Toys|28||13|4||Sewn from scraps, so each one has her own dress.|Height:30 cm;Age:3 and up
4491702|toys|Big Box of Bricks|Toys|35||30|4||Enough bricks for a castle, a boat and a long argument.|Contents:400 bricks;Age:4 and up
31061855|toys|Wooden Blocks|Toys|22||25|4||Smooth, plain blocks for building anything.|Contents:60 blocks;Age:2 and up
41254542|leo|Tin Toy Cars, Lot of 6|Toys|65||1|6|u|Old tin cars with honest scratches.|Contents:6 cars;Condition:Fair
13047778|leo|White RC Sports Car|Toys|85||1|8|u|Body and working chassis. New battery fitted.|Speed:35 km/h;Condition:Very good
30708395|toys|1,000-piece Puzzle|Toys|15||43|3||A rainy weekend in a box.|Contents:1,000 pieces;Age:10 and up
8111328|toys|Tile Trader Board Game|Toys|32|40|19|4||Easy to learn, and different every time.|Players:2 to 5;Time:45 minutes
18403861|maya|Bag of Soft Toys|Toys|20||1|7|u|About ten, all washed and looking for a new home.|Contents:About 10;Condition:Good
5960157|toys|Folding Chess Set|Toys|45||17|5||A wooden board that folds around its pieces.|Width:30 cm;Material:Wood
27152933|sports|Tennis Rackets, Pair|Sports|90||14|6||Two light rackets and a ball to get started.|Weight:270 g each;Strings:Included
26707860|sports|Leather Football and Tee|Sports|38||23|5||Good grip in the rain, with a kicking tee.|Size:Full;Material:Leather
226584|sports|Tennis Balls, Tube of 4|Sports|9||95|3||A lively bounce on hard courts and grass.|Contents:4 balls;Surface:All
7743320|sports|Rubber Dumbbells, Pair|Sports|58|72|21|12||Six flat sides, so they stay where you put them.|Handle:Steel;Coating:Rubber|5 kg,10 kg,15 kg
15442382|sports|Blue Hand Weights, Pair|Sports|26||33|7||Soft coating, easy to hold.|Weight:2 kg each;Coating:Vinyl
14502821|sports|Kettlebell|Sports|40||28|10||One weight, a whole workout.|Material:Cast iron;Base:Flat|8 kg,12 kg,16 kg
34402745|you|White Roller Skates|Sports|45||2|6|u|Real leather boots and new wheels. Size 7.|Size:7;Condition:Good
33102155|sports|Three-person Tent|Sports|160|199|9|||Goes up in ten minutes and keeps the wind out.|Sleeps:3;Weight:4.1 kg
8755668|sports|Trail Mountain Bike|Sports|780||4|50||Full suspension and big tyres for rough ground.|Wheels:29 inch;Gears:12
17331856|maya|White Mountain Bike|Sports|210||1|45|u|Serviced this year. New tyres and brakes.|Wheels:26 inch;Condition:Good
5037667|leo|Well-used Skateboard|Sports|28||1|6|u|Scratched underneath, sound on top.|Width:8 inch;Condition:Fair
34688570|sports|Indoor Basketballs, Pair|Sports|44||18|6||Soft grip for wooden courts.|Size:7;Contents:2 balls
30401064|sports|Red Cricket Ball|Sports|16||52|3||Hand-stitched leather over a cork centre.|Weight:156 g;Material:Leather
7690201|sports|Sport Bottles, Pair|Sports|24||46|4||Flip straw, no leaks. One red, one blue.|Holds:750 ml;Material:Steel
5274793|sports|White Steel Bottle|Sports|18||58|4||Clips on to a bag and keeps water cold all day.|Holds:600 ml;Material:Steel
35992195|leo|Red Metal Flask|Sports|32||1|6|u|Keeps tea hot from breakfast to lunch.|Holds:2 litres;Condition:Good
9804653|sports|Badminton Set|Sports|34||27|5||Two rackets and three shuttles for the garden.|Contents:5 pieces;Weight:95 g each
33716571|sports|Full-face Helmets, Pair|Sports|220|260|5|12||Two helmets with clear visors.|Weight:1.4 kg;Lining:Washable
11865671|music|Acoustic Guitar|Music|210||7|15||A warm, full sound and an easy neck for new players.|Size:Full;Top:Spruce
5855893|music|Soprano Ukulele|Music|55||24|6||Small, cheerful and quick to learn.|Length:53 cm;Strings:4|Green,White
16743021|amara|Tabla Drums, Pair|Music|190||3|18||Hand-tuned skins and carved bodies.|Contents:2 drums;Includes:Rings and hammer
6521626|music|Belt-drive Record Player|Music|150|185|12|10||Plug in a speaker and put a record on.|Speeds:33 and 45;Output:Cable
9258252|music|Record Player with Built-in Speaker|Music|95||16|10||Everything in one box, with a lid.|Speeds:33, 45 and 78;Speaker:Built in
37210766|leo|Brass Horn Gramophone|Music|420||1|40|u|Wind it, drop the needle and it fills the house.|Height:65 cm;Condition:Very good
27573377|music|Vinyl Records, Box of 12|Music|40||9|8|u|Soul, jazz and a few surprises.|Contents:12 records;Condition:Good
14759050|music|Chrome Stage Microphone|Music|95||18|5||An old look with a clear, modern sound.|Connection:XLR;Material:Metal
4988132|music|Studio Microphone|Music|130|160|11|||For singing, podcasts and late-night calls.|Connection:USB;Includes:Shield and stand
191240|music|88-key Digital Piano|Music|540||4|45||Weighted keys that feel like the real thing.|Keys:88, weighted;Output:Headphones
product-backpack.jpg|you|Waxed Canvas Satchel|Fashion|60||1|5|u|Used for a year of commuting. The straps have softened nicely.|Laptop:Up to 13 inch;Condition:Good
31880175|you|Yellowed Paperbacks, Set of 5|Home|12||3|4|u|Old covers, good stories.|Contents:5 books;Condition:Fair`;
ROWS.trim().split('\n').forEach(row => {
  const [img, seller, name, cat, price, was, stock, ship, used, desc, specs, options] = row.split('|');
  const p = { id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), seller, name, cat, price: +price, stock: +stock, ship: +ship || 0, days: 2 + name.length % 5, photo: true, img: IMG + (img.includes('.') ? img : `px/${img}.webp`), desc, specs: Object.fromEntries(specs.split(';').map(s => s.split(':'))) };
  if (was) p.was = +was;
  if (used) p.used = true;
  if (options) p.option = { label: cat === 'Sports' ? 'Weight' : /^[+]/.test(options) ? 'Strength' : /^(\d|S,)/.test(options) ? 'Size' : 'Colour', items: options.split(',') };
  BASE_PRODUCTS.push(p);
});
// Take one from each category in turn, so a long list always looks varied
(() => {
  const by = {}; BASE_PRODUCTS.forEach(p => (by[p.cat] = by[p.cat] || []).push(p));
  const rows = Object.values(by); BASE_PRODUCTS.length = 0;
  for (let i = 0; rows.some(r => r[i]); i++) rows.forEach(r => r[i] && BASE_PRODUCTS.push(r[i]));
})();
