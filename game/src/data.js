// All written content for THE LONG LIGHT: system and body names, the archive
// of discoveries, jump events, missions, refits, crew and factions. No names,
// places or lines are borrowed from any existing game.

// The twelve systems of the Ember Reach, in chart order from the home gate.
export const SYSTEM_NAMES = [
  'Vesper Gate', 'Halcyon Deep', 'The Amber Verge', 'Kestrel Reach',
  'Morrow Sound', 'The Pale Choir', 'Ilyria Drift', 'Cinder Hollow',
  'The Glass Tide', 'Orun’s Lantern', 'The Quiet Shelf', 'Ember Terminus',
];

export const SYSTEM_THEMES = [
  { star: 'G-type yellow', color: '#ffd27a', nebula: '#2a1e3f' },
  { star: 'B-type blue giant', color: '#8fc4ff', nebula: '#12233d' },
  { star: 'K-type amber dwarf', color: '#ffb066', nebula: '#3d2412' },
  { star: 'A-type white', color: '#eaf2ff', nebula: '#1c2436' },
  { star: 'M-type red dwarf', color: '#ff9a7a', nebula: '#33141a' },
  { star: 'Binary pair', color: '#ffe9b0', nebula: '#241a33' },
  { star: 'Neutron remnant', color: '#c9d6ff', nebula: '#101a2e' },
  { star: 'T Tauri young star', color: '#ffc46b', nebula: '#3a1f10' },
  { star: 'White dwarf', color: '#dfe9ff', nebula: '#141c2c' },
  { star: 'F-type bright', color: '#fff3c4', nebula: '#2c2618' },
  { star: 'Brown dwarf', color: '#d8a077', nebula: '#241812' },
  { star: 'Black hole edge', color: '#b9a7ff', nebula: '#120a24' },
];

export const BODY_FIRST = [
  'Aurel', 'Bex', 'Cal', 'Doru', 'Ember', 'Fenn', 'Garr', 'Hale', 'Ivo',
  'Juno', 'Keth', 'Lira', 'Marn', 'Nessa', 'Odo', 'Pell', 'Quill', 'Rhea',
  'Sable', 'Tove', 'Ulm', 'Vey', 'Wren', 'Xan', 'Ysol', 'Zev',
];

export const BODY_TYPES = {
  garden: { label: 'Garden world', ore: 1, ice: 2, bio: 3, color: '#58c98a', hazard: 'pollen storms' },
  desert: { label: 'Desert world', ore: 3, ice: 0, bio: 1, color: '#d8a55e', hazard: 'glass storms' },
  ice: { label: 'Ice world', ore: 1, ice: 3, bio: 1, color: '#a8d8e8', hazard: 'white-outs' },
  volcanic: { label: 'Volcanic world', ore: 3, ice: 0, bio: 0, color: '#e06a3a', hazard: 'lava flows' },
  ocean: { label: 'Ocean world', ore: 0, ice: 2, bio: 3, color: '#3a8fd8', hazard: 'rogue swells' },
  barren: { label: 'Barren rock', ore: 2, ice: 1, bio: 0, color: '#9a94a0', hazard: 'micrometeorites' },
  toxic: { label: 'Toxic world', ore: 2, ice: 0, bio: 1, color: '#a8c94a', hazard: 'acid rain' },
  gasmoon: { label: 'Gas giant moon', ore: 2, ice: 2, bio: 1, color: '#c9a7e8', hazard: 'radiation belts' },
  relic: { label: 'Relic world', ore: 1, ice: 1, bio: 2, color: '#e8c85e', hazard: 'dead machines' },
};

export const BODY_TYPE_KEYS = Object.keys(BODY_TYPES);

// The archive: 48 written discoveries, each with a title and one line of text.
// Bodies draw from this list by theme; relic worlds draw the six relics below.
export const DISCOVERIES = [
  { title: 'Choir Stones', text: 'Basalt pillars hum a fifth apart when the wind crosses them.' },
  { title: 'Glass Desert Rose', text: 'A flower of fused sand, still warm, blooming once a century.' },
  { title: 'The Drowned Bell', text: 'A buoy-bell rings under the ice every 41 minutes. No one wound it.' },
  { title: 'Salt Script', text: 'Evaporite flats spell a repeating glyph in three-metre letters.' },
  { title: 'Ember Lichen', text: 'Lichen that photosynthesises in starlight and glows at dusk.' },
  { title: 'The Long Footprint', text: 'One track, two metres long, crossing a dune sea in a straight line.' },
  { title: 'Sky Whales', text: 'Gas-bag drifters ride the jet stream, singing in infrasound.' },
  { title: 'Iron Rain', text: 'Meteoric iron falls like rain here; the locals roof with magnets.' },
  { title: 'The Frozen Choir', text: 'Ice caves amplify the wind into chords. The crew recorded an hour.' },
  { title: 'Root Ocean', text: 'A fungal mat spans the whole continent, one organism, one mind?' },
  { title: 'Mirror Lake', text: 'A lake so still it reflects stars at noon. Depth unknown.' },
  { title: 'The Cartographer’s Grave', text: 'A surveyor’s cairn, 200 years old, still flying a faded flag.' },
  { title: 'Storm Lanterns', text: 'Ball lightning nests in the storm wall and drifts like lanterns.' },
  { title: 'The Hollow Mountain', text: 'A mountain with no inside: a shell, a door, and a warning.' },
  { title: 'Tide Gardens', text: 'Coral that grows in spirals, spelling tide tables in its rings.' },
  { title: 'The Silent Apiary', text: 'Hexagonal hives, empty, each cell holding a single black pearl.' },
  { title: 'Aurora Script', text: 'The aurora writes the same word every night. Translation pending.' },
  { title: 'Bone Field', text: 'Skeletons of a species with six legs and no skull. All facing east.' },
  { title: 'The Seed Vault', text: 'A vault of seeds from a dead world, still viable after millennia.' },
  { title: 'Cloud Harvesters', text: 'Kite-like creatures tow rainclouds across the plains.' },
  { title: 'The Rust Sea', text: 'An ocean of iron oxide, shallow, red, and full of old machines.' },
  { title: 'Lantern Fish', text: 'Fish that light the deep in patterns, like a city underwater.' },
  { title: 'The First Fence', text: 'A fence line, 40 km long, guarding nothing. The posts are older than us.' },
  { title: 'Snow That Falls Up', text: 'Charged flakes rise from the plains into the storm ceiling.' },
  { title: 'The Singing Dunes', text: 'Dunes that sing in chorus when the rover crosses them.' },
  { title: 'Ghost Forest', text: 'Trees of glass, grown, not made. They ring like bells in wind.' },
  { title: 'The Amber Womb', text: 'Insects perfectly preserved in amber the size of boulders.' },
  { title: 'River of Light', text: 'A river of bioluminescent algae, visible from orbit at night.' },
  { title: 'The Stone Library', text: 'Tablets stacked like books, each carved with star charts.' },
  { title: 'Wind Harps', text: 'Natural rock arches strung with crystal filaments. They play.' },
  { title: 'The Pale Garden', text: 'White flowers that open only in eclipse. Pollen like snow.' },
  { title: 'Crater Choir', text: 'A crater lake that echoes voices back a half-second late.' },
  { title: 'The Driftwood Star', text: 'A fallen satellite, grown over with moss, still blinking.' },
  { title: 'Sulphur Bells', text: 'Vents that ring like bells as gas escapes. The crew set a watch.' },
  { title: 'The Twin Suns Myth', text: 'Cave paintings of two suns. This system has one. The paint is old.' },
  { title: 'Frost Flowers', text: 'Ice crystals that bloom each dawn and shatter by noon.' },
  { title: 'The Undertow Road', text: 'A causeway under the sea, walked at low tide by something large.' },
  { title: 'The Last Lighthouse', text: 'A beacon on a dead moon, still sweeping the dark, still waiting.' },
  { title: 'Mushroom City', text: 'Fungi the size of houses, hollow, with doorways. Someone lived here.' },
  { title: 'The Quiet Herd', text: 'Six-legged grazers that migrate with the terminator line.' },
  { title: 'Starfall Glass', text: 'Impact glass in every colour, sorted by the wind into bands.' },
  { title: 'The Old Road', text: 'Paving stones under the dust, laid in a pattern no survey knows.' },
  { title: 'Rain That Remembers', text: 'Rain that falls warm here, and tastes of a sea that dried up.' },
  { title: 'The Hollow Bell', text: 'A bell the size of a house, buried to its lip, still humming.' },
  { title: 'The Map Room', text: 'A chamber whose floor is a map of the Reach — with one extra star.' },
  { title: 'The Gardener’s Hand', text: 'A fossilised hand, twelve fingers, holding a seed that still glows.' },
  { title: 'The Long Night Choir', text: 'During eclipse the whole plain sings. We recorded it. Play it back.' },
  { title: 'The Weaver’s Loom', text: 'A machine that weaves light into thread. It still works. We did not touch it.' },
];

// Six Precursor Relics, one per relic world, forming a chain.
export const RELICS = [
  { id: 'relic-1', title: 'Relic I — The Compass Star', text: 'A star chart etched in metal that moves. It points at the next relic.' },
  { id: 'relic-2', title: 'Relic II — The Hollow Crown', text: 'A crown of black glass. It is warm, and it remembers being worn.' },
  { id: 'relic-3', title: 'Relic III — The Seed Engine', text: 'An engine that grows worlds instead of burning fuel. It hums our name.' },
  { id: 'relic-4', title: 'Relic IV — The Quiet Bell', text: 'A bell that rings in no air. Every crew member hears a different note.' },
  { id: 'relic-5', title: 'Relic V — The Long Mirror', text: 'A mirror showing the Reach as it will be in a thousand years.' },
  { id: 'relic-6', title: 'Relic VI — The First Word', text: 'A word, carved once, in a language older than light. Say it and the dark answers.' },
];

// Eighteen jump events: a situation and 2–3 choices with outcomes.
export const JUMP_EVENTS = [
  { id: 'ev-derelict', title: 'Derelict Freighter', text: 'A freighter drifts, lights dead, cargo bay open.',
    choices: [
      { label: 'Board her (risk hull)', effect: { ore: 14, hull: -8, log: 'Salvaged 14 ore from the derelict; a hull plate tore loose.' } },
      { label: 'Tow her to a station (+credits)', effect: { credits: 30, fuel: -6, log: 'Towed the derelict in. The station paid 30 credits.' } },
      { label: 'Leave her adrift', effect: { log: 'Left the derelict to the dark. The crew said nothing.' } },
    ] },
  { id: 'ev-signal', title: 'A Signal, Repeating', text: 'A beacon repeats prime numbers. It is not in any chart.',
    choices: [
      { label: 'Answer it (+data)', effect: { data: 12, log: 'Answered the beacon. It sent back a star chart fragment (+12 data).' } },
      { label: 'Trace it to source', effect: { fuel: -8, data: 20, log: 'Traced the beacon to a dead relay. Its archive held 20 data.' } },
      { label: 'Ignore it', effect: { log: 'Let the beacon repeat. Some doors are better left shut.' } },
    ] },
  { id: 'ev-stowaway', title: 'Stowaway', text: 'A stowaway is found in the ice hold: a girl, a map, no name.',
    choices: [
      { label: 'Take her aboard (crew)', effect: { crew: 'stowaway', log: 'The stowaway joined the crew. She knows these stars better than we do.' } },
      { label: 'Drop her at a station', effect: { credits: 10, log: 'Left her at Vesper Anchorage with 10 credits and a warning.' } },
      { label: 'Turn her in (+faction)', effect: { faction: { helion: 8 }, log: 'The Combine paid for the tip. The crew does not meet your eye.' } },
    ] },
  { id: 'ev-storm', title: 'Ion Storm', text: 'An ion storm boils across the jump lane. The hull sings.',
    choices: [
      { label: 'Ride it out (hull)', effect: { hull: -12, log: 'Rode the storm. The hull held, barely, at -12.' } },
      { label: 'Burn around it (fuel)', effect: { fuel: -14, log: 'Burned around the storm, 14 fuel gone, hull intact.' } },
      { label: 'Harvest the charge (+data)', effect: { hull: -6, data: 15, log: 'Dipped the collectors in. 15 data, 6 hull. Worth it.' } },
    ] },
  { id: 'ev-pirates', title: 'Pirates on the Lane', text: 'A raider cuts across your bow, guns warm, asking for ore.',
    choices: [
      { label: 'Pay them off (ore)', effect: { ore: -10, log: 'Paid the raider 10 ore. They let us pass, laughing.' } },
      { label: 'Outrun them (fuel)', effect: { fuel: -12, log: 'Outran the raider on a full burn. 12 fuel gone.' } },
      { label: 'Fight (risk hull)', effect: { hull: -10, credits: 25, log: 'Drove the raider off. 25 credits in salvage, 10 hull lost.' } },
    ] },
  { id: 'ev-garden', title: 'A Garden, Adrift', text: 'A seed-pod the size of a house drifts by, green inside.',
    choices: [
      { label: 'Harvest it (+bio)', effect: { bio: 16, log: 'Harvested the drifting garden: 16 bio-samples.' } },
      { label: 'Tow it to a garden world', effect: { garden: 1, log: 'Planted the drifting garden. One world greener.' } },
      { label: 'Study it (+data)', effect: { data: 14, log: 'Studied the pod without touching it. 14 data, and a mystery.' } },
    ] },
  { id: 'ev-wreck', title: 'Survey Wreck', text: 'A survey ship, ours once, broken on a rock that is not on the chart.',
    choices: [
      { label: 'Recover its archive (+data)', effect: { data: 18, hull: -4, log: 'Recovered the survey archive: 18 data. The rock stays uncharted.' } },
      { label: 'Salvage its drive (+fuel)', effect: { fuel: 16, log: 'Salvaged a full drive cell: +16 fuel.' } },
      { label: 'Mark it and move on', effect: { log: 'Marked the wreck on the chart. Someone should come back.' } },
    ] },
  { id: 'ev-trader', title: 'Wandering Trader', text: 'A trader hails you, hold full of curios, prices strange.',
    choices: [
      { label: 'Buy a star chart (+data, -credits)', effect: { credits: -20, data: 16, log: 'Bought a trader’s chart: 16 data for 20 credits.' } },
      { label: 'Trade ore for fuel', effect: { ore: -8, fuel: 12, log: 'Traded 8 ore for 12 fuel. Fair, by trader standards.' } },
      { label: 'Decline, politely', effect: { log: 'Waved the trader on. The crew keeps the joke going for days.' } },
    ] },
  { id: 'ev-whale', title: 'Void Whale', text: 'A void whale crosses the lane, vast, slow, singing.',
    choices: [
      { label: 'Follow its song (+data)', effect: { data: 10, fuel: -4, log: 'Followed the whale’s song to a rich field. 10 data.' } },
      { label: 'Harvest a scale (+ore)', effect: { ore: 12, hull: -5, log: 'Took a fallen scale: 12 ore. The whale did not seem to mind.' } },
      { label: 'Give it right of way', effect: { log: 'Waited for the whale. The whole crew came to watch.' } },
    ] },
  { id: 'ev-cult', title: 'The Pale Choir', text: 'A choir-ship hails you, singing, offering a blessing for a tithe.',
    choices: [
      { label: 'Pay the tithe (-credits)', effect: { credits: -15, hull: 10, log: 'Paid the Choir 15 credits. They sang the hull whole again.' } },
      { label: 'Ask for their charts (+data)', effect: { data: 12, faction: { verdant: 5 }, log: 'The Choir shared their charts. 12 data, and goodwill.' } },
      { label: 'Decline the blessing', effect: { log: 'Declined. The singing followed us for an hour anyway.' } },
    ] },
  { id: 'ev-mine', title: 'Minefield', text: 'Old war mines drift in the lane, blinking, patient.',
    choices: [
      { label: 'Pick through slowly (time)', effect: { day: 1, log: 'Picked through the minefield. Lost a day, kept the ship.' } },
      { label: 'Burn past (risk hull)', effect: { hull: -14, log: 'Burned through the field. Two mines kissed the hull: -14.' } },
      { label: 'Disarm one (+ore)', effect: { ore: 10, hull: -4, log: 'Disarmed a mine for parts: 10 ore, one singed glove.' } },
    ] },
  { id: 'ev-ice', title: 'Iceberg Field', text: 'A field of icebergs, glittering, rich with frozen water.',
    choices: [
      { label: 'Pump the field (+ice)', effect: { ice: 18, fuel: -5, log: 'Pumped the field: 18 ice, 5 fuel.' } },
      { label: 'Chart a safe lane (+data)', effect: { data: 10, log: 'Charted a safe lane through the ice. 10 data for the archive.' } },
      { label: 'Thread it fast (risk)', effect: { hull: -6, fuel: 6, log: 'Threaded the field fast. A graze, -6 hull, but 6 fuel saved.' } },
    ] },
  { id: 'ev-ghost', title: 'Ghost Signal', text: 'Your own transponder echoes back, from a ship that is not there.',
    choices: [
      { label: 'Answer it (+data)', effect: { data: 16, log: 'Answered the ghost. It sent our own logs back, annotated. 16 data.' } },
      { label: 'Go dark and listen', effect: { fuel: -3, data: 8, log: 'Went dark. The ghost whispered jump coordinates. 8 data.' } },
      { label: 'Jam it and move on', effect: { log: 'Jammed the ghost signal. The silence afterwards felt loud.' } },
    ] },
  { id: 'ev-colony', title: 'A Colony in Trouble', text: 'A colony hails: their water plant failed. They ask for ice.',
    choices: [
      { label: 'Give them ice (-ice, +faction)', effect: { ice: -12, faction: { verdant: 12 }, credits: 15, log: 'Gave the colony 12 ice. They paid 15 credits and told everyone.' } },
      { label: 'Sell them ice at a price', effect: { ice: -12, credits: 40, log: 'Sold 12 ice for 40 credits. Business is business.' } },
      { label: 'Promise to return', effect: { log: 'Promised to return with ice. A promise is a cargo too.' } },
    ] },
  { id: 'ev-comet', title: 'Comet on the Lane', text: 'A comet crosses the lane, tail full of frozen volatiles.',
    choices: [
      { label: 'Scoop the tail (+ice)', effect: { ice: 14, log: 'Scooped the comet’s tail: 14 ice.' } },
      { label: 'Ride the tail (save fuel)', effect: { fuel: 10, log: 'Rode the comet’s gravity. 10 fuel saved, one fine view.' } },
      { label: 'Sample the core (+data)', effect: { data: 14, hull: -4, log: 'Sampled the comet core: 14 data, a scorched sampler.' } },
    ] },
  { id: 'ev-quarantine', title: 'Quarantine Buoy', text: 'A buoy warns of plague on the world ahead. Its light is still on.',
    choices: [
      { label: 'Heed it, reroute (fuel)', effect: { fuel: -8, log: 'Rerouted around the quarantine. 8 fuel, no regrets.' } },
      { label: 'Investigate (+bio, risk)', effect: { bio: 15, hull: -6, log: 'Investigated the plague world: 15 bio, a decontamination bill.' } },
      { label: 'Salvage the buoy (+ore)', effect: { ore: 8, log: 'Salvaged the buoy’s beacon: 8 ore. The warning stays on the chart.' } },
    ] },
  { id: 'ev-race', title: 'A Race, Unofficial', text: 'A courier challenges you to the next gate. Winner takes a purse.',
    choices: [
      { label: 'Race them (fuel, win credits)', effect: { fuel: -10, credits: 30, log: 'Won the race. 30 credits, and the courier’s respect.' } },
      { label: 'Race them, lose gracefully', effect: { fuel: -10, log: 'Lost the race by a nose. The courier bought the drinks.' } },
      { label: 'Decline the race', effect: { log: 'Declined the race. The courier called us wise. Or slow.' } },
    ] },
  { id: 'ev-seed', title: 'The Seed Ship', text: 'Another seedship hails: they are bound for the same garden worlds.',
    choices: [
      { label: 'Share charts (+data, +faction)', effect: { data: 12, faction: { drifters: 10 }, log: 'Shared charts with the sister ship. 12 data, and a friend.' } },
      { label: 'Race them to the gardens', effect: { garden: 0, fuel: -6, log: 'Raced the sister ship. No gardens yet — but the crew is fired up.' } },
      { label: 'Trade seeds (+bio)', effect: { bio: 12, credits: -10, log: 'Traded seeds with the sister ship: 12 bio for 10 credits.' } },
    ] },
];

// Twelve mission templates offered at stations.
export const MISSIONS = [
  { id: 'm-ore', title: 'Ore Run', text: 'Deliver 20 ore to the station.', need: { ore: 20 }, pay: 45, rep: { helion: 6 } },
  { id: 'm-ice', title: 'Water for the Gardens', text: 'Deliver 15 ice to the hydroponics bay.', need: { ice: 15 }, pay: 40, rep: { verdant: 8 } },
  { id: 'm-bio', title: 'Specimen Run', text: 'Deliver 10 bio-samples to the xenolab.', need: { bio: 10 }, pay: 50, rep: { verdant: 6 } },
  { id: 'm-data', title: 'Archive Delivery', text: 'Deliver 25 data to the archive.', need: { data: 25 }, pay: 55, rep: { drifters: 6 } },
  { id: 'm-survey', title: 'Survey Contract', text: 'Scan 5 uncharted bodies, then return.', need: { scans: 5 }, pay: 60, rep: { drifters: 8 } },
  { id: 'm-relic', title: 'Relic Hunt', text: 'Recover any Precursor Relic and bring it home.', need: { relics: 1 }, pay: 80, rep: { helion: 10 } },
  { id: 'm-garden', title: 'Greening Contract', text: 'Sow a garden on any garden world.', need: { gardens: 1 }, pay: 70, rep: { verdant: 12 } },
  { id: 'm-escort', title: 'Escort Run', text: 'Escort a freighter one jump. Fuel is on them.', need: { jumps: 1 }, pay: 35, rep: { helion: 5 } },
  { id: 'm-chart', title: 'Chart the Verge', text: 'Visit 3 systems you have never entered.', need: { systems: 3 }, pay: 65, rep: { drifters: 10 } },
  { id: 'm-mine', title: 'Deep Mining', text: 'Mine 30 ore from any surface.', need: { mined: 30 }, pay: 50, rep: { helion: 6 } },
  { id: 'm-rescue', title: 'Rescue Call', text: 'Answer a distress call on your next jump.', need: { jumps: 1 }, pay: 45, rep: { verdant: 8 } },
  { id: 'm-first', title: 'First Footfall', text: 'Land on a body no one has landed on.', need: { landings: 1 }, pay: 40, rep: { drifters: 8 } },
];

// Ten refit tracks, each to Mk 4.
export const REFITS = [
  { id: 'engine', name: 'Ion Drive', desc: 'Thrust up, fuel burn down.', costs: [20, 35, 55, 80] },
  { id: 'tanks', name: 'Fuel Tanks', desc: '+40 max fuel per mark.', costs: [18, 30, 50, 75] },
  { id: 'hull', name: 'Hull Plating', desc: '+25 max hull per mark.', costs: [22, 38, 58, 85] },
  { id: 'scanner', name: 'Deep Scanner', desc: 'Scan further, find more.', costs: [25, 40, 60, 90] },
  { id: 'drill', name: 'Rover Drill', desc: 'Mine faster, richer nodes.', costs: [20, 35, 55, 80] },
  { id: 'pump', name: 'Ice Pump', desc: 'Pump more ice per pass.', costs: [18, 32, 52, 78] },
  { id: 'lab', name: 'Xenolab', desc: 'Bio-samples worth more data.', costs: [24, 42, 62, 92] },
  { id: 'sails', name: 'Solar Sails', desc: 'Free fuel on every jump.', costs: [26, 44, 66, 95] },
  { id: 'shield', name: 'Dust Shield', desc: 'Hazards hurt less.', costs: [20, 36, 56, 82] },
  { id: 'archive', name: 'Archive Core', desc: 'Discoveries worth more data.', costs: [22, 38, 60, 88] },
];

// Four crew members, each with a passive bonus.
export const CREW = [
  { id: 'pilot', name: 'Ilya Voss', role: 'Pilot', bonus: 'Burns 1 less fuel per jump.' },
  { id: 'engineer', name: 'Maren Sol', role: 'Engineer', bonus: 'Repairs 4 hull at every station.' },
  { id: 'xeno', name: 'Dr. Asha Renn', role: 'Xenobiologist', bonus: '+2 bio from every harvest.' },
  { id: 'archivist', name: 'Old Thom', role: 'Archivist', bonus: '+3 data from every discovery.' },
];

export const FACTIONS = [
  { id: 'verdant', name: 'Verdant Compact', color: '#58c98a', desc: 'Gardeners and growers. Pay well for ice and bio.' },
  { id: 'helion', name: 'Helion Combine', color: '#ffb066', desc: 'Miners and builders. Pay well for ore and relics.' },
  { id: 'drifters', name: 'Free Drifters', color: '#8fc4ff', desc: 'Couriers and chart-makers. Pay well for data and charts.' },
];

// Four stations, one per faction hub plus the home anchorage.
export const STATIONS = [
  { id: 'vesper', name: 'Vesper Anchorage', system: 0, faction: 'drifters', desc: 'Home gate. The Long Light was built here.' },
  { id: 'amber', name: 'Amber Stack', system: 2, faction: 'helion', desc: 'A mining stack hung over the Amber Verge.' },
  { id: 'choir', name: 'Choir Spire', system: 5, faction: 'verdant', desc: 'A garden spire that sings at dusk.' },
  { id: 'lantern', name: 'Lantern Docks', system: 9, faction: 'drifters', desc: 'The last lit docks before the dark.' },
];

export const VICTORIES = [
  { id: 'gardens', name: 'The Greening', text: 'Sow gardens on 3 garden worlds.', need: 3 },
  { id: 'relics', name: 'The Relic Chain', text: 'Recover all 6 Precursor Relics.', need: 6 },
  { id: 'archive', name: 'The Full Archive', text: 'Log 54 written discoveries.', need: 54 },
];
