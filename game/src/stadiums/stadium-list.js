// Grounds of the Stitchwork Cup and the weather a match can be played in. A ground sets the sky,
// the stand colours and the boards; the weather sets the light, the rain and how far a pass rolls.

export const STADIUMS = [
  { id: 'loom', name: 'The Loom', town: 'Kelpmouth', sky: ['#ff9a5a', '#ffd9a0', '#ffe9c8'], roof: '#2b3a55', seats: '#3c4f73', capacity: 31000 },
  { id: 'saltyard', name: 'Saltyard Road', town: 'Osprey Quay', sky: ['#5ec4e8', '#a8e0f2', '#e6f7fb'], roof: '#24464f', seats: '#2f6470', capacity: 18500 },
  { id: 'kiln', name: 'Kiln Lane', town: 'Cinder Hill', sky: ['#1c1f3d', '#3a2d5c', '#7a4a6b'], roof: '#141626', seats: '#2a2d48', capacity: 24000 },
  { id: 'bobbin', name: 'Bobbin Park', town: 'Halloway', sky: ['#8fb7ff', '#c7dbff', '#eef3ff'], roof: '#3b3355', seats: '#57507a', capacity: 27200 },
  { id: 'heron', name: 'Heron Meadow', town: 'Fenwick', sky: ['#b7c7d6', '#d6dee6', '#eef1f4'], roof: '#3d4650', seats: '#56616d', capacity: 14000 },
  { id: 'anvil', name: 'The Anvil', town: 'Alnmoor', sky: ['#ff6f61', '#ffb38a', '#ffe0b5'], roof: '#43242a', seats: '#6b3138', capacity: 35500 },
  { id: 'dunes', name: 'Dune End', town: 'Marram', sky: ['#ffcf73', '#ffe7ad', '#fff6dc'], roof: '#5a4a2e', seats: '#7d6a44', capacity: 12800 },
  { id: 'copper', name: 'Copper Works', town: 'Copperbeck', sky: ['#2d1e3e', '#5c2f4f', '#c0605e'], roof: '#1d1424', seats: '#3c2a45', capacity: 22600 },
];

export const WEATHERS = [
  { id: 'clear', label: 'CLEAR', wet: false, rain: 0, dusk: 0 },
  { id: 'evening', label: 'FLOODLIT', wet: false, rain: 0, dusk: 0.6 },
  { id: 'drizzle', label: 'DRIZZLE · QUICK GRASS', wet: true, rain: 0.35, dusk: 0.25 },
  { id: 'downpour', label: 'DOWNPOUR · BALL SKIDS', wet: true, rain: 1, dusk: 0.45 },
];

export function stadiumById(id) {
  return STADIUMS.find((s) => s.id === id) ?? STADIUMS[0];
}

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) ?? WEATHERS[0];
}
