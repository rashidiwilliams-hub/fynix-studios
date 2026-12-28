// Regent: one marketplace. Anyone can buy, anyone can list. This file holds the
// categories, sample sellers and starting listings. Anything that changes lives in store.js.
const IMG = 'assets/images/', CUT = IMG + 'cut/';
const FEE = 0.08; // what Regent keeps from each sale

const CATS = {
  Electronics: { img: CUT + 'headphones-clean.webp', tone: '#8ebcf5' },
  Gaming: { img: CUT + 'controller.webp', tone: '#c9b8f5' },
  Home: { img: CUT + 'chair-rattan.webp', tone: '#a9d8b8' },
  Kitchen: { img: IMG + 'pexels-dauphotographer-31110049.jpg', tone: '#e6e8ec', photo: true },
  Fashion: { img: CUT + 'backpack-clean.webp', tone: '#ffb98f' },
  Beauty: { img: CUT + 'makeup.webp', tone: '#f6cfd6' },
  Toys: { img: CUT + 'teddy.webp', tone: '#ffd84d' },
  Sports: { img: IMG + 'px/226584.webp', tone: '#d5e86a', photo: true },
  Music: { img: IMG + 'px/5855893.webp', tone: '#b7c4ff', photo: true }
};

const SELLERS = {
  you: { name: 'Your shop', kind: 'You' },
  harbour: { name: 'Harbour Electronics', kind: 'Shop' },
  oak: { name: 'Oak Street Home', kind: 'Shop' },
  daily: { name: 'Daily Style', kind: 'Shop' },
  toys: { name: 'Toy Corner', kind: 'Shop' },
  sports: { name: 'Sports Locker', kind: 'Shop' },
  music: { name: 'Music Room', kind: 'Shop' },
  maya: { name: 'Maya Collins', kind: 'Person' },
  leo: { name: 'Leo Hart', kind: 'Person' },
  amara: { name: 'Amara Diallo', kind: 'Person' }
};

// "same" links listings of one item from different sellers. "was" is an earlier price.
const BASE_PRODUCTS = [
  { id: 'canvas-backpack', seller: 'daily', name: 'Canvas Roll-top Backpack', cat: 'Fashion', price: 84, stock: 17, days: 3, tone: '#ffb98f', img: CUT + 'backpack-clean.webp', more: ['product-backpack-2.jpg'],
    desc: 'Heavy blue canvas with leather straps. The top rolls down to keep the rain out.', specs: { Size: '22 litres', Laptop: 'Up to 15 inch', Material: 'Canvas and leather' } },
  { id: 'cloud-headphones', seller: 'harbour', name: 'Cloud Wireless Headphones', cat: 'Electronics', price: 119, was: 149, stock: 24, days: 2, tone: '#8ebcf5', img: CUT + 'headphones-clean.webp', more: ['product-headphones-2.jpg'],
    desc: 'Light over-ear headphones that last the whole week on one charge.', specs: { Battery: '40 hours', 'Noise cancelling': 'No', Weight: '228 g' } },
  { id: 'court-runners', seller: 'daily', name: 'Ice Runners', cat: 'Fashion', price: 96, stock: 13, days: 3, tone: '#ff8d80', img: CUT + 'sneakers.webp', more: ['product-shoes-3.jpg'],
    desc: 'Pale blue trainers with a thick, soft sole. Made for walking all day.', option: { label: 'Size', items: ['7', '8', '9', '10', '11'] }, specs: { Upper: 'Knit and suede', Sole: 'Foam', Fit: 'True to size' } },
  { id: 'trail-truck', seller: 'toys', name: 'Trail Crawler RC Truck', cat: 'Toys', price: 139, was: 179, stock: 8, days: 4, tone: '#ffd84d', img: CUT + 'truck-clean.webp', more: ['rc-car2.jpg'],
    desc: 'A remote control truck with four-wheel drive and big soft tyres. It climbs rocks, roots and stairs.', specs: { Range: '80 metres', Battery: '35 minutes', Age: '8 and up' } },
  { id: 'slate-phone', seller: 'harbour', name: 'Slate Phone', cat: 'Electronics', price: 799, stock: 14, days: 2, tone: '#c9b8f5', img: CUT + 'phone-clean.webp', more: ['product-smartphone-3.jpg'],
    desc: 'A bright 6.1 inch screen, a camera that handles low light, and a battery that lasts past bedtime.', option: { label: 'Storage', items: ['128 GB', '256 GB', '512 GB'], add: [0, 100, 300] }, specs: { Battery: '22 hours of video', Screen: '6.1 inch', Weight: '172 g' } },
  { id: 'ribbon-chair', seller: 'oak', name: 'Ribbon Lounge Chair', cat: 'Home', price: 390, stock: 12, days: 6, ship: 25, tone: '#a9d8b8', img: CUT + 'chair-yellow.webp', more: ['chair-2.jpg'],
    desc: 'A padded channel seat on a slim steel frame. Low, wide and hard to leave.', specs: { Width: '64 cm', Depth: '78 cm', Height: '76 cm' } },
  { id: 'square-shades', seller: 'daily', name: 'Square Sunglasses', cat: 'Fashion', price: 45, was: 60, stock: 30, days: 3, ship: 4, tone: '#f6b3c4', img: CUT + 'podium-shades.webp', more: ['product-sunglasses-3.jpg'],
    desc: 'Oversized frames with a soft fade in the lens. A hard case is included.', specs: { Lens: 'Full UV protection', Frame: 'Metal', Includes: 'Case and cloth' } },
  { id: 'pulse-watch', seller: 'harbour', name: 'Pulse Watch', cat: 'Electronics', price: 199, was: 249, stock: 4, days: 2, tone: '#f6cfd6', img: CUT + 'watch-clean.webp', more: ['product-smartwatch.jpg'],
    desc: 'Tracks sleep, heart rate and workouts, and shows your messages at a glance.', specs: { Battery: '2 days', Screen: '1.8 inch', Weight: '39 g' } },
  { id: 'big-bear', seller: 'toys', name: 'Big Bear in a Jumper', cat: 'Toys', price: 38, stock: 21, days: 4, ship: 4, tone: '#ffe48a', img: CUT + 'teddy.webp', more: ['teddy-3.jpg'],
    desc: 'A big, floppy bear with his own knitted jumper. The jumper comes off for washing.', specs: { Height: '45 cm', Wash: 'By hand', Age: 'From birth' } },
  { id: 'studio-headphones', seller: 'harbour', same: 'studio-headphones', name: 'Studio Headphones', cat: 'Electronics', price: 329, stock: 9, days: 2, tone: '#c9b8f5', img: CUT + 'headset.webp', more: ['product-headphones-3.jpg'],
    desc: 'Metal cups, deep sound and noise cancelling for flights and open offices. The stand is included.', specs: { Battery: '24 hours', 'Noise cancelling': 'Yes', Weight: '385 g' } },
  { id: 'studio-headphones-used', seller: 'maya', same: 'studio-headphones', used: true, name: 'Studio Headphones', cat: 'Electronics', price: 185, stock: 1, days: 4, ship: 6, photo: true, img: IMG + 'product-headphones.jpg',
    desc: 'Used for a year, working perfectly. One small mark on the left cup. No stand.', specs: { Battery: '24 hours', 'Noise cancelling': 'Yes', Weight: '385 g' } },
  { id: 'skyline-drone', seller: 'harbour', name: 'Skyline Camera Drone', cat: 'Electronics', price: 499, stock: 3, days: 2, tone: '#a9cdf2', img: CUT + 'drone-clean.webp', more: ['product-drone1.jpg'],
    desc: 'Steady 4K video from above. It holds its place in the wind and flies home by itself.', specs: { Picture: '4K', Flight: '25 minutes', Weight: '1.2 kg' } },
  { id: 'arc-console', seller: 'harbour', name: 'Arc Game Console', cat: 'Gaming', price: 349, stock: 11, days: 2, tone: '#9fd6bd', img: CUT + 'console.webp', more: ['product-gaming1.jpg'],
    desc: 'A small, quiet console with one controller in the box. Games load in seconds.', option: { label: 'Storage', items: ['512 GB', '1 TB'], add: [0, 80] }, specs: { Output: '1440p', 'In the box': 'Console, 1 controller', Weight: '1.9 kg' } },
  { id: 'arc-controller', seller: 'harbour', same: 'arc-controller', name: 'Arc Controller', cat: 'Gaming', price: 49, was: 59, stock: 36, days: 2, ship: 5, tone: '#c9b8f5', img: CUT + 'controller.webp', more: ['product-gaming3.jpg'],
    desc: 'A second controller for the sofa. Connects to the Arc Console, a computer or a phone.', specs: { Battery: '40 hours', Connection: 'Wireless or cable', Weight: '287 g' } },
  { id: 'arc-controller-used', seller: 'maya', same: 'arc-controller', used: true, name: 'Arc Controllers, White and Red', cat: 'Gaming', price: 55, stock: 1, days: 4, ship: 6, photo: true, img: IMG + 'product-gaming2.jpg',
    desc: 'Two controllers, sold together. Both work well. The kids moved on to other things.', specs: { Battery: '40 hours', Connection: 'Wireless or cable' } },
  { id: 'cane-armchair', seller: 'oak', name: 'Cane Armchair', cat: 'Home', price: 540, stock: 5, days: 6, ship: 25, tone: '#cfe3d4', img: CUT + 'chair-rattan.webp', more: ['pexels-q-w-763920162-33724903.jpg'],
    desc: 'Woven cane sides let the light through, so it sits easily in a small room.', specs: { Width: '68 cm', Depth: '76 cm', Height: '84 cm' } },
  { id: 'marlow-armchair', seller: 'oak', name: 'Marlow Wood Armchair', cat: 'Home', price: 410, was: 480, stock: 7, days: 6, ship: 25, tone: '#d9dce3', img: CUT + 'accent-chair.webp', more: ['chair-3.jpg'],
    desc: 'Solid wood arms and deep, soft cushions. The covers come off for washing.', specs: { Width: '74 cm', Depth: '80 cm', Height: '82 cm' } },
  { id: 'tub-pair', seller: 'oak', name: 'Tub Chairs, Pair', cat: 'Home', price: 620, stock: 6, days: 6, ship: 25, tone: '#dfe3ea', img: CUT + 'tub-chairs.webp', more: ['category-home-living.jpg'],
    desc: 'Two round chairs in grey wool blend, sold together. The plant is not included.', specs: { Width: '76 cm each', Depth: '72 cm', Height: '70 cm' } },
  { id: 'harbour-sofa', seller: 'oak', name: 'Blue Three-seat Sofa', cat: 'Home', price: 1290, stock: 3, days: 8, ship: 40, photo: true, img: IMG + 'pexels-curtis-adams-1694007-36777527.jpg',
    desc: 'Hard-wearing blue weave. The legs screw on, so it fits through narrow doors.', specs: { Width: '208 cm', Depth: '88 cm', Height: '84 cm' } },
  { id: 'lookout-camera', seller: 'harbour', name: 'Lookout Home Camera', cat: 'Electronics', price: 69, stock: 18, days: 2, tone: '#ffcfa6', img: CUT + 'camera.webp', more: ['product-home-security2.jpg'],
    desc: 'Turns to follow movement and sends the clip to your phone. Sees clearly at night.', specs: { Picture: '1080p, day and night', Power: 'Plug in', Weight: '290 g' } },
  { id: 'steel-pan-set', seller: 'oak', name: 'Steel Pan Set', cat: 'Kitchen', price: 210, was: 260, stock: 21, days: 5, photo: true, img: IMG + 'pexels-cookware-veg-31110009.jpg',
    desc: 'Eight pots, pans and glass lids with thick bases that heat evenly on gas or electric.', specs: { Contents: '8 pieces', Hob: 'Gas and electric', Dishwasher: 'Yes' } },
  { id: 'table-cutlery', seller: 'oak', name: 'Table Cutlery, 36 Pieces', cat: 'Kitchen', price: 48, stock: 40, days: 5, ship: 5, photo: true, img: IMG + 'cutlery1.jpg',
    desc: 'Knives, forks and spoons in polished steel, twelve of each.', specs: { Contents: '36 pieces', Material: 'Stainless steel', Dishwasher: 'Yes' } },
  { id: 'glow-set', seller: 'daily', name: 'Everyday Glow Set', cat: 'Beauty', price: 52, stock: 26, days: 3, tone: '#f3d9c4', img: CUT + 'makeup.webp', more: ['makeup-2.jpg'],
    desc: 'Foundation, concealer and a soft blending sponge, in one small box.', option: { label: 'Shade', items: ['Light', 'Medium', 'Deep'] }, specs: { Contents: '3 pieces', Finish: 'Natural', Skin: 'All types' } },
  { id: 'pressed-powder', seller: 'daily', name: 'Pressed Powder Trio', cat: 'Beauty', price: 34, stock: 19, days: 3, ship: 4, photo: true, img: IMG + 'makeup-3.jpg',
    desc: 'Three small powders in slim black cases. Easy to carry, easy to blend.', specs: { Contents: '3 powders', Finish: 'Matt', Skin: 'All types' } },
  { id: 'field-pack', seller: 'maya', used: true, name: 'Field Backpack', cat: 'Fashion', price: 40, stock: 1, days: 4, ship: 8, tone: '#d6d8c4', img: CUT + 'camo-bag.webp', more: ['product-backpack-3.jpg'],
    desc: 'Been on three hikes and has plenty left in it. All the buckles work.', specs: { Size: '35 litres', Material: 'Nylon' } },
  { id: 'number-blocks', seller: 'toys', name: 'Number Blocks', cat: 'Toys', price: 24, stock: 33, days: 4, ship: 4, photo: true, img: IMG + 'pexels-digitalbuggu-311268.jpg',
    desc: 'Chunky foam blocks for counting, stacking and knocking down.', specs: { Contents: '20 blocks', Material: 'Foam', Age: '3 and up' } }
];
