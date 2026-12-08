// Seventy-two original clubs across four competitive Stitchwork League divisions (18 clubs per
// division, 18-player squads = 1,296 named players total). Each club has its own kit, crest colours,
// formation, rating and division tier. Names, towns and kits are wholly original to Stitchwork Cup.

export const DIVISIONS = [
  { tier: 1, name: 'DIVISION ONE', short: 'DIV 1', promoSpots: 0, titleSpots: 1, relegSpots: 3 },
  { tier: 2, name: 'DIVISION TWO', short: 'DIV 2', promoSpots: 3, titleSpots: 1, relegSpots: 3 },
  { tier: 3, name: 'DIVISION THREE', short: 'DIV 3', promoSpots: 3, titleSpots: 1, relegSpots: 3 },
  { tier: 4, name: 'DIVISION FOUR', short: 'DIV 4', promoSpots: 3, titleSpots: 1, relegSpots: 0 },
];

export const CLUBS = [
  // Division One (18 clubs)
  { id: 'kel', div: 1, name: 'Kelpmouth Rovers', short: 'KEL', town: 'Kelpmouth', shirt: '#e8432e', trim: '#ffffff', shorts: '#ffffff', socks: '#e8432e', pattern: 'hoops', formation: '4-3-3', rating: 0.78, keeper: '#1fbf8f' },
  { id: 'brn', div: 1, name: 'Brindle Athletic', short: 'BRN', town: 'Brindle', shirt: '#1f5fd1', trim: '#ffd23a', shorts: '#12213f', socks: '#ffd23a', pattern: 'plain', formation: '4-4-2', rating: 0.72, keeper: '#f08a24' },
  { id: 'hal', div: 1, name: 'Halloway Lanterns', short: 'HAL', town: 'Halloway', shirt: '#ffb81c', trim: '#202020', shorts: '#202020', socks: '#ffb81c', pattern: 'sash', formation: '4-2-3-1', rating: 0.75, keeper: '#7a4fd6' },
  { id: 'wym', div: 1, name: 'Wymark Wanderers', short: 'WYM', town: 'Wymark', shirt: '#2f9e44', trim: '#ffffff', shorts: '#ffffff', socks: '#2f9e44', pattern: 'stripes', formation: '3-5-2', rating: 0.66, keeper: '#e8432e' },
  { id: 'osp', div: 1, name: 'Osprey Quay', short: 'OSP', town: 'Osprey Quay', shirt: '#14a3c7', trim: '#0b2a3a', shorts: '#0b2a3a', socks: '#14a3c7', pattern: 'halves', formation: '4-3-3', rating: 0.7, keeper: '#ffd23a' },
  { id: 'tan', div: 1, name: 'Tannery Town', short: 'TAN', town: 'Tannery', shirt: '#8b4a2b', trim: '#f3d9a4', shorts: '#f3d9a4', socks: '#8b4a2b', pattern: 'plain', formation: '4-4-2', rating: 0.61, keeper: '#2f9e44' },
  { id: 'cin', div: 1, name: 'Cinder Hill', short: 'CIN', town: 'Cinder Hill', shirt: '#2b2b2b', trim: '#ff6a1a', shorts: '#2b2b2b', socks: '#ff6a1a', pattern: 'stripes', formation: '4-2-3-1', rating: 0.69, keeper: '#14a3c7' },
  { id: 'mar', div: 1, name: 'Marram Dunes', short: 'MAR', town: 'Marram', shirt: '#f2e6c9', trim: '#c23b6b', shorts: '#c23b6b', socks: '#f2e6c9', pattern: 'sash', formation: '3-5-2', rating: 0.63, keeper: '#1f5fd1' },
  { id: 'gul', div: 1, name: 'Gullstone United', short: 'GUL', town: 'Gullstone', shirt: '#1d56d8', trim: '#ffffff', shorts: '#ffffff', socks: '#1d56d8', pattern: 'sash', formation: '4-3-3', rating: 0.74, keeper: '#f5b82e' },
  { id: 'fen', div: 1, name: 'Fenwick Harriers', short: 'FEN', town: 'Fenwick', shirt: '#6c3fc2', trim: '#ffffff', shorts: '#ffffff', socks: '#6c3fc2', pattern: 'hoops', formation: '4-1-4-1', rating: 0.64, keeper: '#ffb81c' },
  { id: 'aln', div: 1, name: 'Alnmoor Forge', short: 'ALN', town: 'Alnmoor', shirt: '#b3262e', trim: '#ffd23a', shorts: '#b3262e', socks: '#111111', pattern: 'stripes', formation: '3-4-3', rating: 0.77, keeper: '#2f9e44' },
  { id: 'sel', div: 1, name: 'Selby Mill', short: 'SEL', town: 'Selby Mill', shirt: '#7fc8a9', trim: '#0d3b2e', shorts: '#0d3b2e', socks: '#7fc8a9', pattern: 'halves', formation: '4-5-1', rating: 0.6, keeper: '#c23b6b' },
  { id: 'pen', div: 1, name: 'Penrook Pilots', short: 'PEN', town: 'Penrook', shirt: '#0d2a5c', trim: '#7ed3ff', shorts: '#7ed3ff', socks: '#0d2a5c', pattern: 'sash', formation: '4-3-1-2', rating: 0.68, keeper: '#ffd23a' },
  { id: 'dov', div: 1, name: 'Dovecote Dynamo', short: 'DOV', town: 'Dovecote', shirt: '#ff7aa8', trim: '#2a1830', shorts: '#2a1830', socks: '#ff7aa8', pattern: 'plain', formation: '5-3-2', rating: 0.65, keeper: '#14a3c7' },
  { id: 'rok', div: 1, name: 'Rookery Park', short: 'ROK', town: 'Rookery', shirt: '#1d1d2b', trim: '#d9d9e8', shorts: '#d9d9e8', socks: '#1d1d2b', pattern: 'hoops', formation: '3-4-1-2', rating: 0.71, keeper: '#ff6a1a' },
  { id: 'cop', div: 1, name: 'Copperbeck', short: 'COP', town: 'Copperbeck', shirt: '#d9822b', trim: '#103c48', shorts: '#103c48', socks: '#d9822b', pattern: 'halves', formation: '4-2-3-1', rating: 0.67, keeper: '#6c3fc2' },
  { id: 'twn', div: 1, name: 'Tarnwater City', short: 'TWN', town: 'Tarnwater', shirt: '#0b7285', trim: '#ffe066', shorts: '#0b2b36', socks: '#0b7285', pattern: 'stripes', formation: '4-4-1-1', rating: 0.73, keeper: '#ff6b6b' },
  { id: 'krs', div: 1, name: 'Kestrel Weir', short: 'KRS', town: 'Kestrel Weir', shirt: '#9c36b5', trim: '#fff3bf', shorts: '#1f1629', socks: '#9c36b5', pattern: 'sash', formation: '3-4-2-1', rating: 0.7, keeper: '#51cf66' },
  // Division Two (18 clubs)
  { id: 'brm', div: 2, name: 'Bramley Looms', short: 'BRM', town: 'Bramley', shirt: '#c92a2a', trim: '#ffe066', shorts: '#1c1f2e', socks: '#c92a2a', pattern: 'stripes', formation: '4-3-3', rating: 0.64, keeper: '#20c997' },
  { id: 'kld', div: 2, name: 'Keldwater FC', short: 'KLD', town: 'Keldwater', shirt: '#1971c2', trim: '#e7f5ff', shorts: '#e7f5ff', socks: '#1971c2', pattern: 'hoops', formation: '4-4-2', rating: 0.62, keeper: '#ff922b' },
  { id: 'thd', div: 2, name: 'Thornbridge Vale', short: 'THD', town: 'Thornbridge', shirt: '#2b8a3e', trim: '#ffd43b', shorts: '#14331b', socks: '#ffd43b', pattern: 'sash', formation: '3-5-2', rating: 0.63, keeper: '#e03131' },
  { id: 'slt', div: 2, name: 'Saltmarsh Town', short: 'SLT', town: 'Saltmarsh', shirt: '#f08c00', trim: '#1b263b', shorts: '#1b263b', socks: '#f08c00', pattern: 'halves', formation: '4-2-3-1', rating: 0.61, keeper: '#3bc9db' },
  { id: 'wvr', div: 2, name: 'Weaverly Albion', short: 'WVR', town: 'Weaverly', shirt: '#5f3dc4', trim: '#fff3bf', shorts: '#fff3bf', socks: '#5f3dc4', pattern: 'plain', formation: '4-1-4-1', rating: 0.6, keeper: '#51cf66' },
  { id: 'crg', div: 2, name: 'Cragside Rovers', short: 'CRG', town: 'Cragside', shirt: '#343a40', trim: '#ff6b6b', shorts: '#343a40', socks: '#ff6b6b', pattern: 'stripes', formation: '5-3-2', rating: 0.59, keeper: '#ffd43b' },
  { id: 'mrl', div: 2, name: 'Morland Harbour', short: 'MRL', town: 'Morland', shirt: '#0c8599', trim: '#ffffff', shorts: '#0b2e38', socks: '#0c8599', pattern: 'hoops', formation: '4-3-1-2', rating: 0.62, keeper: '#ff8787' },
  { id: 'ash', div: 2, name: 'Ashwick Spindles', short: 'ASH', town: 'Ashwick', shirt: '#a61e4d', trim: '#ffdeeb', shorts: '#ffdeeb', socks: '#a61e4d', pattern: 'sash', formation: '3-4-3', rating: 0.6, keeper: '#74c0fc' },
  { id: 'lnt', div: 2, name: 'Linton Quays', short: 'LNT', town: 'Linton', shirt: '#e67700', trim: '#ffffff', shorts: '#ffffff', socks: '#e67700', pattern: 'plain', formation: '4-4-2', rating: 0.58, keeper: '#1c7ed6' },
  { id: 'drw', div: 2, name: 'Derwent Mills', short: 'DRW', town: 'Derwent', shirt: '#364fc7', trim: '#ffe066', shorts: '#364fc7', socks: '#ffe066', pattern: 'halves', formation: '4-5-1', rating: 0.59, keeper: '#40c057' },
  { id: 'fth', div: 2, name: 'Firthgate United', short: 'FTH', town: 'Firthgate', shirt: '#087f5b', trim: '#c3fae8', shorts: '#087f5b', socks: '#c3fae8', pattern: 'stripes', formation: '3-4-1-2', rating: 0.61, keeper: '#ffa94d' },
  { id: 'hvn', div: 2, name: 'Havenside City', short: 'HVN', town: 'Havenside', shirt: '#d6336c', trim: '#1a1b26', shorts: '#1a1b26', socks: '#d6336c', pattern: 'hoops', formation: '4-3-3', rating: 0.57, keeper: '#38d9a9' },
  { id: 'plm', div: 2, name: 'Plumpton Heath', short: 'PLM', town: 'Plumpton', shirt: '#5c940d', trim: '#ffffff', shorts: '#ffffff', socks: '#5c940d', pattern: 'sash', formation: '4-2-3-1', rating: 0.56, keeper: '#7950f2' },
  { id: 'cbl', div: 2, name: 'Cobbleford FC', short: 'CBL', town: 'Cobbleford', shirt: '#862e9c', trim: '#f8f0fc', shorts: '#212529', socks: '#862e9c', pattern: 'plain', formation: '4-4-2', rating: 0.58, keeper: '#fcc419' },
  { id: 'brk', div: 2, name: 'Birkhead County', short: 'BRK', town: 'Birkhead', shirt: '#1864ab', trim: '#74c0fc', shorts: '#1864ab', socks: '#ffffff', pattern: 'stripes', formation: '3-5-2', rating: 0.57, keeper: '#ff6b6b' },
  { id: 'stf', div: 2, name: 'Staithes Mariners', short: 'STF', town: 'Staithes', shirt: '#e8590c', trim: '#fff4e6', shorts: '#212529', socks: '#e8590c', pattern: 'halves', formation: '4-1-4-1', rating: 0.56, keeper: '#22b8cf' },
  { id: 'wlp', div: 2, name: 'Whelpton Docks', short: 'WLP', town: 'Whelpton', shirt: '#1098ad', trim: '#ffd43b', shorts: '#162436', socks: '#1098ad', pattern: 'hoops', formation: '4-4-1-1', rating: 0.59, keeper: '#f76707' },
  { id: 'grv', div: 2, name: 'Gravesend Looms', short: 'GRV', town: 'Gravesend', shirt: '#c2255c', trim: '#ffe066', shorts: '#212529', socks: '#c2255c', pattern: 'sash', formation: '3-4-2-1', rating: 0.58, keeper: '#37b24d' },
  // Division Three (18 clubs)
  { id: 'yrm', div: 3, name: 'Yarmouth Threads', short: 'YRM', town: 'Yarmouth', shirt: '#fa5252', trim: '#ffffff', shorts: '#212529', socks: '#fa5252', pattern: 'hoops', formation: '4-4-2', rating: 0.55, keeper: '#339af0' },
  { id: 'nwd', div: 3, name: 'Norwood Bobbins', short: 'NWD', town: 'Norwood', shirt: '#228be6', trim: '#ffd43b', shorts: '#1b263b', socks: '#228be6', pattern: 'stripes', formation: '4-3-3', rating: 0.54, keeper: '#ff922b' },
  { id: 'gln', div: 3, name: 'Glenmoor Rovers', short: 'GLN', town: 'Glenmoor', shirt: '#40c057', trim: '#14331b', shorts: '#14331b', socks: '#40c057', pattern: 'sash', formation: '4-2-3-1', rating: 0.53, keeper: '#f03e3e' },
  { id: 'wkt', div: 3, name: 'Wickton Foundry', short: 'WKT', town: 'Wickton', shirt: '#fab005', trim: '#1a1b26', shorts: '#1a1b26', socks: '#fab005', pattern: 'halves', formation: '5-3-2', rating: 0.54, keeper: '#7048e8' },
  { id: 'rdm', div: 3, name: 'Redmire Athletic', short: 'RDM', town: 'Redmire', shirt: '#be4bdb', trim: '#ffffff', shorts: '#ffffff', socks: '#be4bdb', pattern: 'plain', formation: '3-5-2', rating: 0.52, keeper: '#20c997' },
  { id: 'skn', div: 3, name: 'Skeinford Vale', short: 'SKN', town: 'Skeinford', shirt: '#15aabf', trim: '#0b2a3a', shorts: '#0b2a3a', socks: '#15aabf', pattern: 'hoops', formation: '4-3-1-2', rating: 0.53, keeper: '#ffd43b' },
  { id: 'hrm', div: 3, name: 'Harrowmill FC', short: 'HRM', town: 'Harrowmill', shirt: '#495057', trim: '#ffd43b', shorts: '#212529', socks: '#ffd43b', pattern: 'stripes', formation: '4-5-1', rating: 0.51, keeper: '#ff6b6b' },
  { id: 'trp', div: 3, name: 'Torpenhow Town', short: 'TRP', town: 'Torpenhow', shirt: '#c2255c', trim: '#ffffff', shorts: '#ffffff', socks: '#c2255c', pattern: 'sash', formation: '3-4-3', rating: 0.52, keeper: '#51cf66' },
  { id: 'cld', div: 3, name: 'Calder Docks', short: 'CLD', town: 'Calder', shirt: '#3b5bdb', trim: '#edf2ff', shorts: '#edf2ff', socks: '#3b5bdb', pattern: 'halves', formation: '4-4-2', rating: 0.51, keeper: '#ffa94d' },
  { id: 'blv', div: 3, name: 'Bellview Albion', short: 'BLV', town: 'Bellview', shirt: '#2f9e44', trim: '#fff3bf', shorts: '#212529', socks: '#2f9e44', pattern: 'plain', formation: '4-1-4-1', rating: 0.5, keeper: '#cc5de8' },
  { id: 'mrk', div: 3, name: 'Mirekirk United', short: 'MRK', town: 'Mirekirk', shirt: '#d9480f', trim: '#ffffff', shorts: '#ffffff', socks: '#d9480f', pattern: 'hoops', formation: '4-3-3', rating: 0.52, keeper: '#339af0' },
  { id: 'swy', div: 3, name: 'Swaleby Park', short: 'SWY', town: 'Swaleby', shirt: '#099268', trim: '#ffffff', shorts: '#0d3b2e', socks: '#099268', pattern: 'stripes', formation: '3-4-1-2', rating: 0.5, keeper: '#fcc419' },
  { id: 'fnd', div: 3, name: 'Fendrake City', short: 'FND', town: 'Fendrake', shirt: '#7950f2', trim: '#e5dbff', shorts: '#1f1638', socks: '#7950f2', pattern: 'sash', formation: '4-2-3-1', rating: 0.49, keeper: '#ff8787' },
  { id: 'knt', div: 3, name: 'Knitwell Rovers', short: 'KNT', town: 'Knitwell', shirt: '#e03131', trim: '#ffe066', shorts: '#e03131', socks: '#ffe066', pattern: 'halves', formation: '4-4-2', rating: 0.51, keeper: '#22b8cf' },
  { id: 'bwl', div: 3, name: 'Bowland Wanderers', short: 'BWL', town: 'Bowland', shirt: '#1098ad', trim: '#ffffff', shorts: '#ffffff', socks: '#1098ad', pattern: 'plain', formation: '5-3-2', rating: 0.49, keeper: '#ff922b' },
  { id: 'ost', div: 3, name: 'Osterley Port', short: 'OST', town: 'Osterley', shirt: '#5c7cfa', trim: '#1a1b26', shorts: '#1a1b26', socks: '#5c7cfa', pattern: 'hoops', formation: '4-3-3', rating: 0.5, keeper: '#69db7c' },
  { id: 'lkm', div: 3, name: 'Larkmere Town', short: 'LKM', town: 'Larkmere', shirt: '#f06595', trim: '#1c1e2e', shorts: '#1c1e2e', socks: '#f06595', pattern: 'stripes', formation: '4-4-1-1', rating: 0.5, keeper: '#3bc9db' },
  { id: 'sdg', div: 3, name: 'Sedgewick FC', short: 'SDG', town: 'Sedgewick', shirt: '#66a80f', trim: '#fff9db', shorts: '#1a2b10', socks: '#66a80f', pattern: 'sash', formation: '3-4-2-1', rating: 0.49, keeper: '#ff8787' },
  // Division Four (18 clubs)
  { id: 'bcn', div: 4, name: 'Beacon Reach', short: 'BCN', town: 'Beacon', shirt: '#d9480f', trim: '#fff4e6', shorts: '#1e1e2c', socks: '#d9480f', pattern: 'stripes', formation: '4-4-2', rating: 0.48, keeper: '#22b8cf' },
  { id: 'wvr4', div: 4, name: 'Waverham Mills', short: 'WVM', town: 'Waverham', shirt: '#1971c2', trim: '#ffd43b', shorts: '#12213f', socks: '#1971c2', pattern: 'hoops', formation: '4-3-3', rating: 0.47, keeper: '#ff922b' },
  { id: 'ald', div: 4, name: 'Alderford United', short: 'ALD', town: 'Alderford', shirt: '#2b8a3e', trim: '#ffffff', shorts: '#ffffff', socks: '#2b8a3e', pattern: 'sash', formation: '4-2-3-1', rating: 0.48, keeper: '#fa5252' },
  { id: 'krs4', div: 4, name: 'Kershaw Looms', short: 'KSH', town: 'Kershaw', shirt: '#c92a2a', trim: '#ffffff', shorts: '#212529', socks: '#c92a2a', pattern: 'halves', formation: '3-5-2', rating: 0.46, keeper: '#38d9a9' },
  { id: 'fln', div: 4, name: 'Flintwick Town', short: 'FLN', town: 'Flintwick', shirt: '#495057', trim: '#ffe066', shorts: '#212529', socks: '#ffe066', pattern: 'plain', formation: '5-3-2', rating: 0.47, keeper: '#74c0fc' },
  { id: 'brk4', div: 4, name: 'Brockhall Vale', short: 'BKH', town: 'Brockhall', shirt: '#6741d9', trim: '#f3f0ff', shorts: '#1d1633', socks: '#6741d9', pattern: 'stripes', formation: '4-1-4-1', rating: 0.46, keeper: '#ffd43b' },
  { id: 'shl', div: 4, name: 'Shinglebay FC', short: 'SHL', town: 'Shinglebay', shirt: '#0c8599', trim: '#fff3bf', shorts: '#0b2a3a', socks: '#0c8599', pattern: 'hoops', formation: '4-4-1-1', rating: 0.45, keeper: '#ff6b6b' },
  { id: 'hwt', div: 4, name: 'Hawthorn Weir', short: 'HWT', town: 'Hawthorn', shirt: '#a61e4d', trim: '#ffd43b', shorts: '#212529', socks: '#a61e4d', pattern: 'sash', formation: '3-4-2-1', rating: 0.46, keeper: '#51cf66' },
  { id: 'clv', div: 4, name: 'Cloverbridge', short: 'CLV', town: 'Cloverbridge', shirt: '#37b24d', trim: '#14331b', shorts: '#14331b', socks: '#37b24d', pattern: 'halves', formation: '4-3-1-2', rating: 0.45, keeper: '#f76707' },
  { id: 'rsh', div: 4, name: 'Rushmere Port', short: 'RSH', town: 'Rushmere', shirt: '#364fc7', trim: '#e7f5ff', shorts: '#e7f5ff', socks: '#364fc7', pattern: 'plain', formation: '4-5-1', rating: 0.44, keeper: '#fcc419' },
  { id: 'tmb', div: 4, name: 'Timberley FC', short: 'TMB', town: 'Timberley', shirt: '#8b4a2b', trim: '#ffe8cc', shorts: '#2b1810', socks: '#8b4a2b', pattern: 'stripes', formation: '4-4-2', rating: 0.45, keeper: '#20c997' },
  { id: 'prn', div: 4, name: 'Perrin Docks', short: 'PRN', town: 'Perrin', shirt: '#1864ab', trim: '#ffffff', shorts: '#1864ab', socks: '#ffffff', pattern: 'hoops', formation: '3-4-3', rating: 0.44, keeper: '#ff8787' },
  { id: 'mll', div: 4, name: 'Millbrook Rovers', short: 'MLL', town: 'Millbrook', shirt: '#e67700', trim: '#1a1b26', shorts: '#1a1b26', socks: '#e67700', pattern: 'sash', formation: '4-3-3', rating: 0.45, keeper: '#339af0' },
  { id: 'grn', div: 4, name: 'Gorsehill Town', short: 'GRS', town: 'Gorsehill', shirt: '#5c940d', trim: '#fff9db', shorts: '#1a2b10', socks: '#5c940d', pattern: 'halves', formation: '4-2-3-1', rating: 0.43, keeper: '#cc5de8' },
  { id: 'whf', div: 4, name: 'Wharfside United', short: 'WHF', town: 'Wharfside', shirt: '#c2255c', trim: '#ffffff', shorts: '#ffffff', socks: '#c2255c', pattern: 'plain', formation: '3-4-1-2', rating: 0.44, keeper: '#69db7c' },
  { id: 'stn', div: 4, name: 'Stoneyard Spindles', short: 'STN', town: 'Stoneyard', shirt: '#2b2b3a', trim: '#74c0fc', shorts: '#2b2b3a', socks: '#74c0fc', pattern: 'stripes', formation: '5-3-2', rating: 0.43, keeper: '#ffa94d' },
  { id: 'elv', div: 4, name: 'Elverton Quay', short: 'ELV', town: 'Elverton', shirt: '#1098ad', trim: '#ffffff', shorts: '#ffffff', socks: '#1098ad', pattern: 'hoops', formation: '4-4-1-1', rating: 0.44, keeper: '#f03e3e' },
  { id: 'kld4', div: 4, name: 'Kilnwick Athletic', short: 'KLW', town: 'Kilnwick', shirt: '#e03131', trim: '#ffd43b', shorts: '#1a1b26', socks: '#e03131', pattern: 'sash', formation: '4-4-2', rating: 0.43, keeper: '#3bc9db' },
];

export function clubsInDivision(tier = 1) {
  return CLUBS.filter((c) => c.div === tier);
}

export function clubById(id) {
  return CLUBS.find((c) => c.id === id) ?? CLUBS[0];
}

/** True when two kits would be hard to tell apart; the away side then wears its change kit. */
export function kitsClash(a, b) {
  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = rgb(a.shirt);
  const [r2, g2, b2] = rgb(b.shirt);
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2) < 95;
}

/** The change kit: shirt and shorts swapped to the trim colour. */
export function changeKit(club) {
  return { ...club, shirt: club.trim, trim: club.shirt, shorts: club.shirt, socks: club.trim, pattern: 'plain' };
}
