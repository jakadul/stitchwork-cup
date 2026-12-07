// Sixteen original clubs of the Stitchwork Cup, each with its own kit, crowd colour, formation and
// a strength (0..1). Names, crests and kits are made up for this game.

export const CLUBS = [
  { id: 'kel', name: 'Kelpmouth Rovers', short: 'KEL', town: 'Kelpmouth', shirt: '#e8432e', trim: '#ffffff', shorts: '#ffffff', socks: '#e8432e', pattern: 'hoops', formation: '4-3-3', rating: 0.78, keeper: '#1fbf8f' },
  { id: 'brn', name: 'Brindle Athletic', short: 'BRN', town: 'Brindle', shirt: '#1f5fd1', trim: '#ffd23a', shorts: '#12213f', socks: '#ffd23a', pattern: 'plain', formation: '4-4-2', rating: 0.72, keeper: '#f08a24' },
  { id: 'hal', name: 'Halloway Lanterns', short: 'HAL', town: 'Halloway', shirt: '#ffb81c', trim: '#202020', shorts: '#202020', socks: '#ffb81c', pattern: 'sash', formation: '4-2-3-1', rating: 0.75, keeper: '#7a4fd6' },
  { id: 'wym', name: 'Wymark Wanderers', short: 'WYM', town: 'Wymark', shirt: '#2f9e44', trim: '#ffffff', shorts: '#ffffff', socks: '#2f9e44', pattern: 'stripes', formation: '3-5-2', rating: 0.66, keeper: '#e8432e' },
  { id: 'osp', name: 'Osprey Quay', short: 'OSP', town: 'Osprey Quay', shirt: '#14a3c7', trim: '#0b2a3a', shorts: '#0b2a3a', socks: '#14a3c7', pattern: 'halves', formation: '4-3-3', rating: 0.7, keeper: '#ffd23a' },
  { id: 'tan', name: 'Tannery Town', short: 'TAN', town: 'Tannery', shirt: '#8b4a2b', trim: '#f3d9a4', shorts: '#f3d9a4', socks: '#8b4a2b', pattern: 'plain', formation: '4-4-2', rating: 0.61, keeper: '#2f9e44' },
  { id: 'cin', name: 'Cinder Hill', short: 'CIN', town: 'Cinder Hill', shirt: '#2b2b2b', trim: '#ff6a1a', shorts: '#2b2b2b', socks: '#ff6a1a', pattern: 'stripes', formation: '4-2-3-1', rating: 0.69, keeper: '#14a3c7' },
  { id: 'mar', name: 'Marram Dunes', short: 'MAR', town: 'Marram', shirt: '#f2e6c9', trim: '#c23b6b', shorts: '#c23b6b', socks: '#f2e6c9', pattern: 'sash', formation: '3-5-2', rating: 0.63, keeper: '#1f5fd1' },
  { id: 'gul', name: 'Gullstone United', short: 'GUL', town: 'Gullstone', shirt: '#ffffff', trim: '#1b3a8a', shorts: '#1b3a8a', socks: '#ffffff', pattern: 'plain', formation: '4-3-3', rating: 0.74, keeper: '#e8432e' },
  { id: 'fen', name: 'Fenwick Harriers', short: 'FEN', town: 'Fenwick', shirt: '#6c3fc2', trim: '#ffffff', shorts: '#ffffff', socks: '#6c3fc2', pattern: 'hoops', formation: '4-4-2', rating: 0.64, keeper: '#ffb81c' },
  { id: 'aln', name: 'Alnmoor Forge', short: 'ALN', town: 'Alnmoor', shirt: '#b3262e', trim: '#ffd23a', shorts: '#b3262e', socks: '#111111', pattern: 'stripes', formation: '4-2-3-1', rating: 0.77, keeper: '#2f9e44' },
  { id: 'sel', name: 'Selby Mill', short: 'SEL', town: 'Selby Mill', shirt: '#7fc8a9', trim: '#0d3b2e', shorts: '#0d3b2e', socks: '#7fc8a9', pattern: 'halves', formation: '4-3-3', rating: 0.6, keeper: '#c23b6b' },
  { id: 'pen', name: 'Penrook Pilots', short: 'PEN', town: 'Penrook', shirt: '#0d2a5c', trim: '#7ed3ff', shorts: '#7ed3ff', socks: '#0d2a5c', pattern: 'sash', formation: '4-4-2', rating: 0.68, keeper: '#ffd23a' },
  { id: 'dov', name: 'Dovecote Dynamo', short: 'DOV', town: 'Dovecote', shirt: '#ff7aa8', trim: '#2a1830', shorts: '#2a1830', socks: '#ff7aa8', pattern: 'plain', formation: '3-5-2', rating: 0.65, keeper: '#14a3c7' },
  { id: 'rok', name: 'Rookery Park', short: 'ROK', town: 'Rookery', shirt: '#1d1d2b', trim: '#d9d9e8', shorts: '#d9d9e8', socks: '#1d1d2b', pattern: 'hoops', formation: '4-3-3', rating: 0.71, keeper: '#ff6a1a' },
  { id: 'cop', name: 'Copperbeck', short: 'COP', town: 'Copperbeck', shirt: '#d9822b', trim: '#103c48', shorts: '#103c48', socks: '#d9822b', pattern: 'halves', formation: '4-2-3-1', rating: 0.67, keeper: '#6c3fc2' },
];

export function clubById(id) {
  return CLUBS.find((c) => c.id === id) ?? CLUBS[0];
}

/** True when two kits would be hard to tell apart; the away side then wears its change kit. */
export function kitsClash(a, b) {
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255);
  };
  return Math.abs(lum(a.shirt) - lum(b.shirt)) < 40;
}

/** The change kit: shirt and shorts swapped to the trim colour. */
export function changeKit(club) {
  return { ...club, shirt: club.trim, trim: club.shirt, shorts: club.shirt, socks: club.trim, pattern: 'plain' };
}
