// Lux Rentals: shared fleet and customer data.
// rental-overview.html reads ?id=<slug> against FLEET, like a product-detail template.
// Every date is a number of days from today (-3 is three days ago), so the demo always looks current.
// store.js works out every status, total and history from the rentals below. Do not type totals in here.
// Rules the sample data keeps: no car or customer is in two places at once, and every repair matches its damage report.

// Set avatar to a picture path (for example 'assets/images/avatar-ryan-lisbon.jpg') to replace the initials.
const USER = { name: 'Ryan Lisbon', role: 'Fleet Manager', avatar: 'assets/images/avatar-ryan-lisbon.jpg' };

const PART_NAMES = ['Roof', 'Hood', 'Doors', 'Windows', 'Trunk', 'Headlights', 'Tail Lights', 'Bumpers', 'Mirrors', 'Rims', 'Paint Job'];

function buildParts(overrides) {
  overrides = overrides || {};
  return PART_NAMES.map(function (part) {
    const o = overrides[part] || {};
    return {
      part: part,
      condition: o.condition || 'Good',
      note: o.note || 'Checked at the last return. No visible wear, chips or misalignment.',
      photo: o.photo || ''
    };
  });
}

// rentals: [customer, first day, number of days, 'open' or 'unpaid' when it applies]
const FLEET = [
  {
    slug: 'toyota-gr-supra',
    name: 'Toyota GR Supra',
    category: 'Sports Coupe',
    color: 'Red',
    paint: '#c8161d',
    year: 2021,
    dailyRate: 240,
    mileage: 18400,
    plate: 'LUX-1042',
    images: ['assets/images/cars/toyota-gr-supra.webp'],
    thumb: 'assets/images/cars/toyota-gr-supra-sm.webp',
    alt: 'Red Toyota GR Supra',
    rentals: [
      ['Andre Lucas', -4, 3], ['Kenji Oyama', -12, 7], ['Daniel Cross', -18, 3], ['Linda Hayes', -23, 4],
      ['Nadia Khan', -26, 2], ['Natalia Brandt', -29, 2], ['Daniel Cross', -34, 4], ['Andre Lucas', -41, 5],
      ['Renita Williams', -47, 3], ['Natalia Brandt', -51, 3], ['Priya Nair', -56, 4], ['Daniel Cross', -60, 3],
      ['Linda Hayes', -64, 3], ['Devon Persaud', -71, 5], ['Daniel Cross', -82, 7], ['Caleb Stone', -90, 2],
      ['Marcus Reed', -94, 3], ['Linda Hayes', -98, 3], ['Amara Okoye', -103, 3], ['Simone Fraser', -110, 5],
      ['Jasmine Boyd', -115, 3], ['Amara Okoye', -121, 3], ['Andre Lucas', -130, 7], ['Renita Williams', -136, 3],
      ['Andre Lucas', -141, 3], ['Ravi Narine', -148, 5], ['Andre Lucas', -154, 2], ['Ravi Narine', -159, 3],
      ['Devon Persaud', -165, 3], ['Sofia Marin', -174, 7], ['Priya Nair', -181, 2], ['Rafael Costa', -185, 2],
      ['Caleb Stone', -190, 3], ['Priya Nair', -195, 3], ['Nadia Khan', -201, 4], ['Natalia Brandt', -208, 5],
      ['Andre Lucas', -215, 3], ['Rafael Costa', -219, 3], ['Omar Baksh', -222, 2], ['Rafael Costa', -226, 3],
      ['Natalia Brandt', -232, 4], ['Victoria Lee', -238, 3], ['Renita Williams', -244, 5], ['Simone Fraser', -250, 3],
      ['Jasmine Boyd', -255, 2], ['Ravi Narine', -260, 3], ['Priya Nair', -267, 3], ['Kenji Oyama', -274, 3],
      ['Jasmine Boyd', -279, 2], ['Simone Fraser', -284, 3], ['Alicia Ramnarine', -291, 5], ['Nadia Khan', -297, 3],
      ['Omar Baksh', -305, 5], ['Natalia Brandt', -316, 4], ['Devon Persaud', -327, 4], ['Trevor Gonsalves', -336, 2],
      ['Amara Okoye', -342, 3], ['Alicia Ramnarine', -348, 4], ['Ravi Narine', -355, 3], ['Simone Fraser', -360, 2],
      ['Rafael Costa', -366, 3], ['Daniel Cross', -375, 4], ['Natalia Brandt', -383, 3], ['Priya Nair', -392, 5],
      ['Amara Okoye', -402, 3]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'cadillac-escalade',
    name: 'Cadillac Escalade',
    category: 'SUV',
    color: 'White',
    paint: '#f1f0ec',
    year: 2022,
    dailyRate: 260,
    mileage: 31800,
    plate: 'LUX-2287',
    images: ['assets/images/cars/cadillac-escalade.webp'],
    thumb: 'assets/images/cars/cadillac-escalade-sm.webp',
    alt: 'White Cadillac Escalade',
    rentals: [
      ['Caleb Stone', -3, 5, 'open'], ['Alicia Ramnarine', -8, 4], ['Amara Okoye', -14, 5], ['Omar Baksh', -19, 3],
      ['Priya Nair', -24, 4], ['Omar Baksh', -29, 3], ['Sofia Marin', -33, 3], ['Priya Nair', -39, 5],
      ['Jasmine Boyd', -47, 4], ['Rafael Costa', -50, 2], ['Kwame Benjamin', -53, 2], ['Linda Hayes', -59, 5],
      ['Omar Baksh', -67, 5], ['Natalia Brandt', -72, 3], ['Sofia Marin', -77, 3], ['Linda Hayes', -84, 5],
      ['Daniel Cross', -90, 3], ['Keisha Adams', -96, 4], ['Rafael Costa', -103, 4], ['Caleb Stone', -108, 2],
      ['Victoria Lee', -113, 4], ['Trevor Gonsalves', -120, 5], ['Kwame Benjamin', -127, 5], ['Daniel Cross', -132, 2],
      ['Nadia Khan', -137, 4], ['Caleb Stone', -145, 5], ['Marcus Reed', -150, 2], ['Daniel Cross', -153, 2],
      ['Keisha Adams', -156, 2], ['Nadia Khan', -163, 5], ['Renita Williams', -173, 5], ['Kwame Benjamin', -180, 5],
      ['Trevor Gonsalves', -190, 5], ['Marcus Reed', -198, 2], ['Amara Okoye', -203, 3], ['Amara Okoye', -208, 3],
      ['Sofia Marin', -213, 4], ['Jasmine Boyd', -218, 4], ['Victoria Lee', -225, 5], ['Simone Fraser', -231, 2],
      ['Andre Lucas', -235, 3], ['Simone Fraser', -238, 2], ['Nadia Khan', -243, 4], ['Victoria Lee', -250, 5],
      ['Marcus Reed', -257, 4], ['Natalia Brandt', -264, 4], ['Shania Singh', -272, 4], ['Kwame Benjamin', -281, 5],
      ['Omar Baksh', -290, 2], ['Shania Singh', -297, 5], ['Amara Okoye', -308, 4], ['Daniel Cross', -319, 3],
      ['Kenji Oyama', -326, 3], ['Shania Singh', -333, 2], ['Ravi Narine', -337, 2], ['Renita Williams', -342, 3],
      ['Daniel Cross', -347, 2], ['Omar Baksh', -354, 5], ['Trevor Gonsalves', -363, 5], ['Jasmine Boyd', -375, 4],
      ['Kwame Benjamin', -384, 2], ['Linda Hayes', -392, 5]
    ],
    partsOverview: buildParts({ Bumpers: { condition: 'Needs Attention', note: 'Scuffed lower front bumper from a steep driveway, booked for a touch-up (DR-1079).' } })
  },
  {
    slug: 'ford-bronco',
    name: 'Ford Bronco',
    category: 'SUV',
    color: 'Olive Green',
    paint: '#3f4a33',
    year: 2021,
    dailyRate: 180,
    mileage: 38900,
    plate: 'LUX-4470',
    images: ['assets/images/cars/ford-bronco.webp'],
    thumb: 'assets/images/cars/ford-bronco-sm.webp',
    alt: 'Green Ford Bronco with a roof rack',
    rentals: [
      ['Victoria Lee', -5, 4, 'unpaid'], ['Ravi Narine', -16, 10], ['Renita Williams', -22, 4], ['Marcus Reed', -33, 10],
      ['Daniel Cross', -46, 10], ['Victoria Lee', -56, 5], ['Shania Singh', -69, 10], ['Kenji Oyama', -81, 7],
      ['Alicia Ramnarine', -88, 4], ['Omar Baksh', -96, 5], ['Shania Singh', -107, 7], ['Rafael Costa', -118, 5],
      ['Sofia Marin', -132, 10], ['Marcus Reed', -146, 7], ['Kwame Benjamin', -156, 5], ['Natalia Brandt', -163, 4],
      ['Victoria Lee', -169, 4], ['Linda Hayes', -177, 5], ['Omar Baksh', -185, 4], ['Simone Fraser', -192, 4],
      ['Kwame Benjamin', -200, 5], ['Ravi Narine', -208, 4], ['Renita Williams', -215, 5], ['Andre Lucas', -223, 5],
      ['Victoria Lee', -230, 4], ['Kwame Benjamin', -240, 7], ['Nadia Khan', -251, 5], ['Keisha Adams', -259, 4],
      ['Victoria Lee', -269, 5], ['Rafael Costa', -275, 4], ['Linda Hayes', -284, 4], ['Marcus Reed', -292, 5],
      ['Jasmine Boyd', -303, 7], ['Keisha Adams', -315, 7], ['Linda Hayes', -328, 7], ['Jasmine Boyd', -344, 4],
      ['Priya Nair', -354, 4], ['Marcus Reed', -368, 7], ['Kenji Oyama', -380, 7], ['Simone Fraser', -397, 5]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'volkswagen-atlas',
    name: 'Volkswagen Atlas',
    category: 'SUV',
    color: 'Gray',
    paint: '#5d6066',
    year: 2021,
    dailyRate: 125,
    mileage: 42300,
    plate: 'LUX-5518',
    images: ['assets/images/cars/volkswagen-atlas.webp'],
    thumb: 'assets/images/cars/volkswagen-atlas-sm.webp',
    alt: 'Gray Volkswagen Atlas',
    rentals: [
      ['Rafael Costa', -4, 3], ['Nadia Khan', -14, 10], ['Caleb Stone', -25, 7], ['Kwame Benjamin', -38, 10],
      ['Devon Persaud', -53, 10], ['Keisha Adams', -59, 3], ['Ravi Narine', -64, 3], ['Rafael Costa', -70, 3],
      ['Kwame Benjamin', -75, 3], ['Amara Okoye', -83, 7], ['Devon Persaud', -95, 7], ['Daniel Cross', -105, 5],
      ['Renita Williams', -117, 7], ['Linda Hayes', -127, 5], ['Priya Nair', -132, 3], ['Kenji Oyama', -144, 10],
      ['Shania Singh', -154, 5], ['Daniel Cross', -162, 5], ['Marcus Reed', -170, 3], ['Ravi Narine', -175, 3],
      ['Kenji Oyama', -188, 10], ['Trevor Gonsalves', -202, 5], ['Alicia Ramnarine', -212, 5], ['Keisha Adams', -222, 7],
      ['Omar Baksh', -228, 3], ['Amara Okoye', -240, 10], ['Andre Lucas', -253, 7], ['Amara Okoye', -267, 10],
      ['Ravi Narine', -282, 5], ['Amara Okoye', -291, 5], ['Ravi Narine', -304, 7], ['Priya Nair', -311, 3],
      ['Simone Fraser', -320, 5], ['Sofia Marin', -329, 5], ['Victoria Lee', -342, 10], ['Sofia Marin', -368, 10],
      ['Simone Fraser', -381, 5], ['Amara Okoye', -389, 5], ['Andre Lucas', -404, 10]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'honda-odyssey-silver',
    name: 'Silver Honda Odyssey',
    category: 'Minivan',
    color: 'Silver',
    paint: '#9fabbb',
    year: 2022,
    dailyRate: 120,
    mileage: 29600,
    plate: 'LUX-6623',
    images: ['assets/images/cars/honda-odyssey-silver.webp'],
    thumb: 'assets/images/cars/honda-odyssey-silver-sm.webp',
    alt: 'Silver Honda Odyssey',
    rentals: [
      ['Linda Hayes', -8, 14, 'open'], ['Priya Nair', -14, 5], ['Trevor Gonsalves', -26, 10], ['Rafael Costa', -41, 10],
      ['Kenji Oyama', -51, 7], ['Alicia Ramnarine', -64, 10], ['Jasmine Boyd', -76, 7], ['Rafael Costa', -86, 7],
      ['Trevor Gonsalves', -103, 14], ['Devon Persaud', -115, 7], ['Natalia Brandt', -125, 5], ['Alicia Ramnarine', -132, 5],
      ['Trevor Gonsalves', -141, 5], ['Rafael Costa', -159, 14], ['Jasmine Boyd', -178, 7], ['Marcus Reed', -189, 7],
      ['Shania Singh', -204, 7], ['Victoria Lee', -214, 7], ['Devon Persaud', -221, 5], ['Devon Persaud', -230, 7],
      ['Linda Hayes', -243, 10], ['Rafael Costa', -259, 10], ['Nadia Khan', -276, 7], ['Kenji Oyama', -289, 7],
      ['Linda Hayes', -301, 7], ['Rafael Costa', -313, 7], ['Andre Lucas', -326, 7], ['Simone Fraser', -338, 7],
      ['Nadia Khan', -358, 10], ['Devon Persaud', -379, 5], ['Rafael Costa', -398, 10]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'mini-cooper',
    name: 'Mini Cooper',
    category: 'Hatchback',
    color: 'Dark Green',
    paint: '#0f5132',
    year: 2019,
    dailyRate: 90,
    mileage: 36400,
    plate: 'LUX-7741',
    images: ['assets/images/cars/mini-cooper.webp'],
    thumb: 'assets/images/cars/mini-cooper-sm.webp',
    alt: 'Green Mini Cooper with a black roof',
    rentals: [
      ['Priya Nair', -3, 7, 'open'], ['Keisha Adams', -8, 4], ['Linda Hayes', -15, 5], ['Kenji Oyama', -22, 5],
      ['Keisha Adams', -30, 7], ['Caleb Stone', -38, 4], ['Marcus Reed', -45, 5], ['Caleb Stone', -52, 5],
      ['Rafael Costa', -61, 7], ['Keisha Adams', -70, 5], ['Caleb Stone', -83, 10], ['Linda Hayes', -91, 4],
      ['Jasmine Boyd', -103, 10], ['Kenji Oyama', -112, 4], ['Daniel Cross', -125, 10], ['Keisha Adams', -144, 10],
      ['Devon Persaud', -152, 4], ['Marcus Reed', -158, 4], ['Priya Nair', -167, 5], ['Simone Fraser', -180, 10],
      ['Devon Persaud', -197, 5], ['Marcus Reed', -205, 4], ['Kenji Oyama', -216, 7], ['Simone Fraser', -224, 7],
      ['Jasmine Boyd', -232, 4], ['Devon Persaud', -242, 7], ['Jasmine Boyd', -250, 4], ['Linda Hayes', -262, 10],
      ['Priya Nair', -278, 7], ['Rafael Costa', -286, 4], ['Andre Lucas', -300, 10], ['Caleb Stone', -314, 7],
      ['Nadia Khan', -335, 7], ['Andre Lucas', -353, 10], ['Caleb Stone', -371, 7], ['Andre Lucas', -381, 5],
      ['Ravi Narine', -399, 10]
    ],
    partsOverview: buildParts({ Headlights: { condition: 'Fair', note: 'Slight haze on the passenger side lens. Polish at the next service.' } })
  },
  {
    slug: 'ram-1500',
    name: 'Ram 1500',
    category: 'Pickup',
    color: 'Black',
    paint: '#17181a',
    year: 2025,
    dailyRate: 150,
    mileage: 14200,
    plate: 'LUX-8802',
    images: ['assets/images/cars/ram-1500.webp'],
    thumb: 'assets/images/cars/ram-1500-sm.webp',
    alt: 'Black Ram 1500 pickup',
    rentals: [
      ['Natalia Brandt', -12, 7, 'unpaid'], ['Alicia Ramnarine', -22, 7], ['Linda Hayes', -30, 5], ['Simone Fraser', -39, 7],
      ['Amara Okoye', -46, 3], ['Daniel Cross', -51, 3], ['Sofia Marin', -62, 10], ['Priya Nair', -74, 10],
      ['Ravi Narine', -82, 3], ['Priya Nair', -88, 3], ['Nadia Khan', -100, 10], ['Kwame Benjamin', -111, 3],
      ['Omar Baksh', -118, 5], ['Caleb Stone', -127, 5], ['Linda Hayes', -135, 5], ['Priya Nair', -140, 3],
      ['Jasmine Boyd', -151, 10], ['Amara Okoye', -167, 10], ['Daniel Cross', -185, 10], ['Alicia Ramnarine', -194, 3],
      ['Andre Lucas', -200, 3], ['Jasmine Boyd', -213, 10], ['Amara Okoye', -221, 7], ['Shania Singh', -232, 7],
      ['Omar Baksh', -241, 5], ['Rafael Costa', -248, 3], ['Simone Fraser', -258, 7], ['Renita Williams', -270, 3],
      ['Alicia Ramnarine', -275, 3], ['Renita Williams', -285, 7], ['Priya Nair', -297, 3], ['Devon Persaud', -305, 5],
      ['Natalia Brandt', -311, 3], ['Priya Nair', -322, 7], ['Rafael Costa', -336, 7], ['Shania Singh', -351, 5],
      ['Linda Hayes', -358, 3], ['Victoria Lee', -366, 5], ['Renita Williams', -380, 7], ['Daniel Cross', -400, 7]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'honda-accord-gray',
    name: 'Gray Honda Accord',
    category: 'Sedan',
    color: 'Gray',
    paint: '#6c6c70',
    year: 2018,
    dailyRate: 75,
    mileage: 61500,
    plate: 'LUX-1120',
    images: ['assets/images/cars/honda-accord-gray.webp'],
    thumb: 'assets/images/cars/honda-accord-gray-sm.webp',
    alt: 'Gray Honda Accord',
    rentals: [
      ['Marcus Reed', -8, 7, 'open'], ['Rafael Costa', -16, 7], ['Ravi Narine', -33, 14], ['Omar Baksh', -40, 4],
      ['Trevor Gonsalves', -52, 10], ['Kwame Benjamin', -63, 7], ['Ravi Narine', -74, 7], ['Devon Persaud', -80, 4],
      ['Sofia Marin', -89, 7], ['Kwame Benjamin', -99, 7], ['Nadia Khan', -120, 10], ['Natalia Brandt', -133, 4],
      ['Amara Okoye', -141, 4], ['Priya Nair', -158, 14], ['Devon Persaud', -181, 14], ['Rafael Costa', -195, 7],
      ['Simone Fraser', -202, 4], ['Trevor Gonsalves', -211, 7], ['Shania Singh', -221, 7], ['Rafael Costa', -234, 7],
      ['Shania Singh', -248, 10], ['Andre Lucas', -267, 10], ['Keisha Adams', -282, 10], ['Rafael Costa', -294, 4],
      ['Rafael Costa', -303, 7], ['Marcus Reed', -322, 10], ['Caleb Stone', -345, 7], ['Marcus Reed', -354, 4],
      ['Linda Hayes', -370, 10], ['Keisha Adams', -387, 7], ['Nadia Khan', -406, 7]
    ],
    partsOverview: buildParts()
  },
  {
    slug: 'honda-odyssey-red',
    name: 'Red Honda Odyssey',
    category: 'Minivan',
    color: 'Dark Red',
    paint: '#6f1520',
    year: 2021,
    dailyRate: 115,
    mileage: 37200,
    plate: 'LUX-3355',
    inWorkshop: true,
    images: ['assets/images/cars/honda-odyssey-red.webp'],
    thumb: 'assets/images/cars/honda-odyssey-red-sm.webp',
    alt: 'Dark red Honda Odyssey',
    rentals: [
      ['Devon Persaud', -9, 7], ['Shania Singh', -16, 5], ['Simone Fraser', -24, 7], ['Andre Lucas', -30, 5],
      ['Amara Okoye', -38, 7], ['Ravi Narine', -51, 10], ['Renita Williams', -57, 4], ['Simone Fraser', -65, 7],
      ['Simone Fraser', -72, 5], ['Rafael Costa', -78, 4], ['Renita Williams', -90, 10], ['Andre Lucas', -100, 7],
      ['Jasmine Boyd', -111, 5], ['Marcus Reed', -123, 10], ['Shania Singh', -135, 4], ['Shania Singh', -148, 10],
      ['Shania Singh', -159, 4], ['Shania Singh', -172, 10], ['Victoria Lee', -180, 4], ['Andre Lucas', -188, 5],
      ['Renita Williams', -197, 7], ['Victoria Lee', -203, 4], ['Simone Fraser', -212, 7], ['Alicia Ramnarine', -226, 10],
      ['Priya Nair', -243, 10], ['Devon Persaud', -256, 10], ['Trevor Gonsalves', -272, 10], ['Andre Lucas', -285, 4],
      ['Victoria Lee', -298, 10], ['Trevor Gonsalves', -312, 4], ['Renita Williams', -320, 5], ['Kwame Benjamin', -338, 10],
      ['Devon Persaud', -359, 4], ['Shania Singh', -373, 10], ['Victoria Lee', -390, 10]
    ],
    partsOverview: buildParts({ Rims: { condition: 'Needs Attention', note: 'Wheel scraped and tire torn on a deep pothole. Being replaced now (DR-1084).', photo: 'assets/images/damage/wheel.webp' } })
  },
  {
    slug: 'honda-accord-blue',
    name: 'Blue Honda Accord',
    category: 'Sedan',
    color: 'Blue',
    paint: '#1d4fa3',
    year: 2019,
    dailyRate: 80,
    mileage: 48900,
    plate: 'LUX-9915',
    inWorkshop: true,
    images: ['assets/images/cars/honda-accord-blue.webp'],
    thumb: 'assets/images/cars/honda-accord-blue-sm.webp',
    alt: 'Blue Honda Accord',
    rentals: [
      ['Renita Williams', -10, 5], ['Andre Lucas', -19, 7], ['Amara Okoye', -27, 5], ['Shania Singh', -32, 3],
      ['Keisha Adams', -38, 5], ['Keisha Adams', -42, 3], ['Shania Singh', -46, 3], ['Victoria Lee', -50, 3],
      ['Simone Fraser', -56, 5], ['Victoria Lee', -65, 7], ['Victoria Lee', -74, 7], ['Victoria Lee', -83, 7],
      ['Shania Singh', -94, 7], ['Omar Baksh', -104, 7], ['Andre Lucas', -114, 7], ['Keisha Adams', -125, 7],
      ['Rafael Costa', -132, 5], ['Victoria Lee', -141, 7], ['Simone Fraser', -151, 7], ['Simone Fraser', -162, 5],
      ['Simone Fraser', -168, 3], ['Natalia Brandt', -174, 5], ['Natalia Brandt', -184, 7], ['Amara Okoye', -194, 5],
      ['Rafael Costa', -201, 5], ['Nadia Khan', -210, 7], ['Nadia Khan', -215, 3], ['Linda Hayes', -224, 7],
      ['Nadia Khan', -231, 3], ['Nadia Khan', -235, 3], ['Ravi Narine', -244, 7], ['Omar Baksh', -255, 5],
      ['Jasmine Boyd', -267, 7], ['Omar Baksh', -278, 3], ['Devon Persaud', -289, 7], ['Simone Fraser', -301, 7],
      ['Kwame Benjamin', -314, 7], ['Jasmine Boyd', -331, 7], ['Nadia Khan', -342, 5], ['Kenji Oyama', -353, 5],
      ['Amara Okoye', -364, 7], ['Natalia Brandt', -374, 3], ['Rafael Costa', -386, 7], ['Devon Persaud', -402, 7]
    ],
    partsOverview: buildParts({ Bumpers: { condition: 'Needs Attention', note: 'Front bumper broken in a collision. Being repaired now (DR-1083).', photo: 'assets/images/damage/blue-front.webp' }, 'Paint Job': { condition: 'Needs Attention', note: 'Front fender crumpled in the same collision, to be resprayed (DR-1083).', photo: 'assets/images/damage/blue-front.webp' } })
  }
];

// Contact details only. Rental counts, spend and history are worked out in store.js.
const CUSTOMERS = [
  { slug: 'daniel-cross', name: 'Daniel Cross', avatar: 'assets/images/avatar-daniel-cross.jpg', phone: '+1 305 555 0148', email: 'daniel.cross@example.com' },
  { slug: 'marcus-reed', name: 'Marcus Reed', avatar: 'assets/images/avatar-marcus-reed.jpg', phone: '+1 212 555 0110', email: 'marcus.reed@example.com' },
  { slug: 'andre-lucas', name: 'Andre Lucas', avatar: 'assets/images/avatar-andre-lucas.jpg', phone: '+1 415 555 0193', email: 'andre.lucas@example.com' },
  { slug: 'kenji-oyama', name: 'Kenji Oyama', avatar: 'assets/images/avatar-kenji-oyama.jpg', phone: '+1 415 555 0176', email: 'kenji.oyama@example.com' },
  { slug: 'rafael-costa', name: 'Rafael Costa', avatar: 'assets/images/avatar-rafael-costa.jpg', phone: '+1 786 555 0184', email: 'rafael.costa@example.com' },
  { slug: 'sofia-marin', name: 'Sofia Marin', avatar: 'assets/images/avatar-sofia-marin.jpg', phone: '+1 646 555 0121', email: 'sofia.marin@example.com' },
  { slug: 'linda-hayes', name: 'Linda Hayes', avatar: 'assets/images/avatar-linda-hayes.jpg', phone: '+1 312 555 0157', email: 'linda.hayes@example.com' },
  { slug: 'amara-okoye', name: 'Amara Okoye', avatar: 'assets/images/avatar-amara-okoye.jpg', phone: '+1 832 555 0139', email: 'amara.okoye@example.com' },
  { slug: 'priya-nair', name: 'Priya Nair', avatar: 'assets/images/avatar-priya-nair.jpg', phone: '+1 510 555 0162', email: 'priya.nair@example.com' },
  { slug: 'jasmine-boyd', name: 'Jasmine Boyd', avatar: 'assets/images/avatar-jasmine-boyd.jpg', phone: '+1 702 555 0105', email: 'jasmine.boyd@example.com' },
  { slug: 'caleb-stone', name: 'Caleb Stone', avatar: '', phone: '+1 404 555 0126', email: 'caleb.stone@example.com' },
  { slug: 'renita-williams', name: 'Renita Williams', avatar: '', phone: '+1 718 555 0163', email: 'renita.williams@example.com' },
  { slug: 'victoria-lee', name: 'Victoria Lee', avatar: '', phone: '+1 206 555 0117', email: 'victoria.lee@example.com' },
  { slug: 'natalia-brandt', name: 'Natalia Brandt', avatar: '', phone: '+1 617 555 0189', email: 'natalia.brandt@example.com' },
  { slug: 'devon-persaud', name: 'Devon Persaud', avatar: '', phone: '+592 555 0112', email: 'devon.persaud@example.com' },
  { slug: 'alicia-ramnarine', name: 'Alicia Ramnarine', avatar: '', phone: '+592 555 0119', email: 'alicia.ramnarine@example.com' },
  { slug: 'kwame-benjamin', name: 'Kwame Benjamin', avatar: '', phone: '+592 555 0126', email: 'kwame.benjamin@example.com' },
  { slug: 'shania-singh', name: 'Shania Singh', avatar: '', phone: '+592 555 0133', email: 'shania.singh@example.com' },
  { slug: 'trevor-gonsalves', name: 'Trevor Gonsalves', avatar: '', phone: '+592 555 0140', email: 'trevor.gonsalves@example.com' },
  { slug: 'nadia-khan', name: 'Nadia Khan', avatar: '', phone: '+592 555 0147', email: 'nadia.khan@example.com' },
  { slug: 'keisha-adams', name: 'Keisha Adams', avatar: '', phone: '+592 555 0154', email: 'keisha.adams@example.com' },
  { slug: 'ravi-narine', name: 'Ravi Narine', avatar: '', phone: '+592 555 0161', email: 'ravi.narine@example.com' },
  { slug: 'simone-fraser', name: 'Simone Fraser', avatar: '', phone: '+592 555 0168', email: 'simone.fraser@example.com' },
  { slug: 'omar-baksh', name: 'Omar Baksh', avatar: '', phone: '+592 555 0175', email: 'omar.baksh@example.com' }
];

// day: when it was reported
const DAMAGE_REPORTS = [
  { id: 'DR-1084', vehicle: 'Red Honda Odyssey', slug: 'honda-odyssey-red', day: -2, description: 'Wheel scraped and tire torn on a deep pothole. In the workshop for a new tire and wheel.', severity: 'Medium', status: 'Open', photo: 'assets/images/damage/wheel.webp' },
  { id: 'DR-1083', vehicle: 'Blue Honda Accord', slug: 'honda-accord-blue', day: -5, description: 'Front-end collision. Bumper broken and front fender crumpled. In the workshop for repair.', severity: 'High', status: 'Open', photo: 'assets/images/damage/blue-front.webp' },
  { id: 'DR-1079', vehicle: 'Cadillac Escalade', slug: 'cadillac-escalade', day: -34, description: 'Lower front bumper scuffed on a steep driveway. Cosmetic only, booked for a touch-up.', severity: 'Low', status: 'Open', photo: '' },
  { id: 'DR-1074', vehicle: 'Silver Honda Odyssey', slug: 'honda-odyssey-silver', day: -54, description: 'Driver door crushed and mirror torn off in a side impact. Both replaced and back in service.', severity: 'High', status: 'Resolved', photo: 'assets/images/damage/silver-door.webp' },
  { id: 'DR-1071', vehicle: 'Ram 1500', slug: 'ram-1500', day: -64, description: 'Windshield shattered by a rock on the highway. Replaced and back in service.', severity: 'Medium', status: 'Resolved', photo: 'assets/images/damage/windshield.webp' },
  { id: 'DR-1052', vehicle: 'Gray Honda Accord', slug: 'honda-accord-gray', day: -110, description: 'Hit from behind. Rear bumper cracked, tail light broken and rear quarter panel dented. Repaired and back in service.', severity: 'High', status: 'Resolved', photo: 'assets/images/damage/gray-rear.webp' }
];

// day: when the work started. nextDueDay: null when there is no follow-up.
const MAINTENANCE_REPORTS = [
  { vehicle: 'Red Honda Odyssey', slug: 'honda-odyssey-red', serviceType: 'Tire & Wheel Replacement', day: -1, cost: 420, nextDueDay: null, status: 'In Progress' },
  { vehicle: 'Blue Honda Accord', slug: 'honda-accord-blue', serviceType: 'Front-End Collision Repair', day: -4, cost: 1950, nextDueDay: null, status: 'In Progress' },
  { vehicle: 'Toyota GR Supra', slug: 'toyota-gr-supra', serviceType: 'Oil Change & Inspection', day: -24, cost: 160, nextDueDay: 64, status: 'Completed' },
  { vehicle: 'Volkswagen Atlas', slug: 'volkswagen-atlas', serviceType: 'Tire Rotation & Balance', day: -43, cost: 90, nextDueDay: 44, status: 'Completed' },
  { vehicle: 'Silver Honda Odyssey', slug: 'honda-odyssey-silver', serviceType: 'Door & Mirror Replacement', day: -54, cost: 1380, nextDueDay: null, status: 'Completed' },
  { vehicle: 'Mini Cooper', slug: 'mini-cooper', serviceType: 'Oil Change & Inspection', day: -62, cost: 145, nextDueDay: 32, status: 'Completed' },
  { vehicle: 'Cadillac Escalade', slug: 'cadillac-escalade', serviceType: 'Transmission Service', day: -62, cost: 610, nextDueDay: 116, status: 'Completed' },
  { vehicle: 'Ram 1500', slug: 'ram-1500', serviceType: 'Windshield Replacement', day: -64, cost: 480, nextDueDay: null, status: 'Completed' },
  { vehicle: 'Ford Bronco', slug: 'ford-bronco', serviceType: 'Suspension Bushings', day: -83, cost: 540, nextDueDay: 97, status: 'Completed' },
  { vehicle: 'Gray Honda Accord', slug: 'honda-accord-gray', serviceType: 'Rear Collision Repair', day: -109, cost: 2240, nextDueDay: null, status: 'Completed' }
];
