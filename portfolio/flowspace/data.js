// Flowspace sample data. Everything here is made up for the demo.
// Days are counted from today (0 = today, -3 = three days ago), so the demo never goes stale.

const PEOPLE = [
  { id: 'victoria', name: 'Victoria Bryant', role: 'Managing Director', rate: 0, photo: 'user-avatar', boss: true },
  { id: 'priya', name: 'Priya Anand', role: 'Site Supervisor', rate: 40, photo: 'priya-anand' },
  { id: 'andres', name: 'Andrés Solano', role: 'Electrical Engineer', rate: 46, photo: 'andres-solano' },
  { id: 'mei', name: 'Mei Lin', role: 'Interior Designer', rate: 42, photo: 'mei-lin' },
  { id: 'marco', name: 'Marco Díaz', role: 'Installer', rate: 30, photo: 'marco-diaz' },
  { id: 'daniel', name: 'Daniel Cross', role: 'Installer', rate: 30, photo: 'daniel-cross' },
  { id: 'marisol', name: 'Marisol Vega', role: 'Estimator', rate: 38, photo: 'marisol-vega' },
  { id: 'camila', name: 'Camila Rios', role: 'Client Manager', rate: 36, photo: 'camila-rios' },
  { id: 'layla', name: 'Layla Haddad', role: 'Safety Consultant', rate: 44, photo: 'layla-haddad' }
];

// Task: [title, person, planned hours, due day, done, [[hours, day], ...]]
const SEED_JOBS = [
  { id: 'office', name: 'Office Fit-Out', client: 'Harbour Legal', lead: 'priya', stage: 'working', price: 48000, due: 16,
    about: 'Partitions, joinery and lighting for a new 20-desk office.',
    costs: [['Joinery', 13800], ['Lighting', 5600], ['Partitions and glass', 6900]],
    tasks: [
      ['Measure and draw the plans', 'mei', 40, -20, true, [[38, -21]]],
      ['Order the joinery', 'marisol', 12, -9, true, [[8, -10], [2, -2]]],
      ['Build the partitions', 'marco', 90, 3, false, [[44, -9], [8, -4], [8, -3], [6, -1]]],
      ['Fit the lighting', 'andres', 36, 0, false, [[8, -2], [6, -1]]],
      ['Supervise the site', 'priya', 60, 14, false, [[14, -9], [6, -4], [7, -3], [7, -2], [6, -1]]],
      ['Walk the site with the client', 'priya', 4, 0, false, []],
      ['Final checks', 'priya', 10, 14, false, []]
    ] },
  { id: 'solar', name: 'Solar Installation', client: 'Bright Clinic', lead: 'andres', stage: 'working', price: 62000, due: 24,
    about: 'Roof panels, inverter and battery backup for a day clinic.',
    costs: [['Panels and inverter', 31200], ['Scaffolding', 2600]],
    tasks: [
      ['Survey the roof', 'andres', 16, -18, true, [[15, -19]]],
      ['Design the system', 'andres', 44, -5, true, [[30, -10], [8, -5], [4, -4]]],
      ['Install the roof rails', 'daniel', 40, 2, false, [[8, -4], [8, -3], [8, -2]]],
      ['Fit and wire the panels', 'daniel', 80, 14, false, []],
      ['Test and hand over', 'andres', 12, 23, false, []]
    ] },
  { id: 'cafe', name: 'Café Refit', client: 'Corner Café', lead: 'mei', stage: 'working', price: 15000, due: 4,
    about: 'New counter, seating and wall finishes, done while the café stays open.',
    costs: [['Counter and seating', 8900], ['Paint and tiles', 1750]],
    tasks: [
      ['Design the layout', 'mei', 24, -16, true, [[41, -17]]],
      ['Build the counter', 'marco', 40, -6, true, [[66, -8]]],
      ['Tile and paint', 'daniel', 36, 0, false, [[34, -9], [8, -1]]],
      ['Fix the counter lighting', 'andres', 6, 1, false, [[4, -2]]],
      ['Client walk-through', 'mei', 3, 3, false, []]
    ] },
  { id: 'safety', name: 'Warehouse Safety Review', client: 'Mason Freight', lead: 'layla', stage: 'approval', since: -4, price: 14000, due: 5,
    about: 'Site inspection, risk report and staff briefing for two warehouses.',
    costs: [['Equipment testing', 1450]],
    tasks: [
      ['Inspect both warehouses', 'layla', 60, -12, true, [[58, -13]]],
      ['Write the report', 'layla', 64, -4, true, [[34, -9], [8, -5], [8, -4], [7, -3]]],
      ['Check the figures', 'marisol', 14, -4, true, [[6, -5], [6, -4]]]
    ] },
  { id: 'lab', name: 'Science Lab Refurbishment', client: 'Oakfield School', lead: 'priya', stage: 'planned', price: 36000, due: 46,
    about: 'Benches, gas points and storage for two teaching labs.',
    costs: [['Benches and storage', 14200]],
    tasks: [
      ['Agree the layout with the school', 'mei', 20, 1, false, [[6, -2], [5, -1]]],
      ['Book the gas contractor', 'camila', 4, 0, false, []],
      ['Strip out the old labs', 'marco', 48, 15, false, []],
      ['Install the benches', 'marco', 90, 34, false, []],
      ['Supervise and sign off', 'priya', 50, 44, false, []]
    ] },
  { id: 'signs', name: 'Gym Signage', client: 'Lakeside Gym', lead: 'camila', stage: 'approved', since: -2, price: 9600, due: -2,
    about: 'Shopfront sign, wayfinding and window graphics.',
    costs: [['Sign making', 3100]],
    tasks: [
      ['Design the signs', 'mei', 28, -10, true, [[20, -11], [7, -5]]],
      ['Install on site', 'daniel', 24, -3, true, [[18, -8], [4, -5]]],
      ['Agree the artwork', 'camila', 10, -8, true, [[7, -9], [3, -3]]]
    ] },
  { id: 'dental', name: 'Reception Redesign', client: 'Elm Dental', lead: 'mei', stage: 'invoiced', since: -36, price: 16400, due: -38,
    about: 'New reception desk, waiting area and lighting.',
    costs: [['Desk and furniture', 6300]],
    tasks: [
      ['Design the reception', 'mei', 48, -60, true, [[46, -61]]],
      ['Install and finish', 'marco', 70, -40, true, [[74, -42]]]
    ] },
  { id: 'energy', name: 'Energy Survey', client: 'Weston Foods', lead: 'andres', stage: 'invoiced', since: -8, price: 7500, due: -10,
    about: 'Usage survey and savings plan for a food plant.',
    costs: [['Meter hire', 420]],
    tasks: [
      ['Survey the plant', 'andres', 40, -20, true, [[42, -22]]],
      ['Write the savings plan', 'andres', 36, -11, true, [[34, -13]]]
    ] },
  { id: 'books', name: 'Shopfront', client: 'Pine Books', lead: 'priya', stage: 'paid', since: -15, price: 12800, due: -48,
    about: 'New timber shopfront and window display.',
    costs: [['Timber and glass', 4650]],
    tasks: [
      ['Draw the shopfront', 'mei', 22, -70, true, [[21, -72]]],
      ['Build and fit', 'marco', 80, -50, true, [[84, -52]]]
    ] }
];

const SEED_REQUESTS = [
  { id: 'r-hotel', client: 'Tidewater Hotel', name: 'Lobby Lighting', art: 'bulb', budget: 21000, day: 0,
    message: 'Our lobby feels dark at night. Can you design and fit new lighting before the season starts?',
    costs: [['Light fittings', 7800]],
    tasks: [['Visit and measure', 'andres', 8, 1], ['Design the lighting', 'mei', 36, 7], ['Install and test', 'andres', 70, 18]] },
  { id: 'r-bakery', client: 'Fern Bakery', name: 'Kitchen Extraction', art: 'oven', budget: 15500, day: -1,
    message: 'We are adding two ovens and need better extraction. We can close on Sundays for the work.',
    costs: [['Hood and ducting', 6100]],
    tasks: [['Survey the kitchen', 'priya', 6, 2], ['Order the hood', 'marisol', 8, 5], ['Fit the ducting', 'daniel', 72, 16]] }
];
