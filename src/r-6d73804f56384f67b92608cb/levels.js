import { WIDTH, HEIGHT, LEVEL_COUNT } from './config.js';

// Hand-authored puzzle chambers. Each gate is a one-cell passage with a
// sideways rock pocket: its stone cannot be pushed along initial gravity.
// A portal draws a different world gravity direction from a weighted random deck.
const metadata = [
  { code: 'BR-VEIN', name: 'level1', hint: 'hint1', viewTurn: 1 },
  { code: 'BR-FAULT', name: 'level2', hint: 'hint2', viewTurn: 2 },
  { code: 'BR-CORE', name: 'level3', hint: 'hint3', viewTurn: 3 },
];

export function levelFromCode(code) {
  if (typeof code !== 'string') return null;
  const index = metadata.findIndex(m => m.code === code.trim().toUpperCase());
  return index < 0 ? null : index + 1;
}

export function createLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > LEVEL_COUNT) {
    throw new RangeError('Unknown level');
  }
  const map = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('wall'));
  const items = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(''));
  const put = (x, y, tile = 'dirt') => { map[y][x] = tile; };
  const room = (x1, y1, x2, y2, tile = 'dirt') => {
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) put(x, y, tile);
  };
  const item = (x, y, kind = 'gem') => { put(x, y); items[y][x] = kind; };
  const spawn = { x: 1, y: 1 };
  const portalA = { x: 2, y: 2 };
  const portalB = { x: 4, y: 4 };
  // One reinforced approach per portal keeps repeated shifts possible.
  const portalPads = [{ x: 2, y: 1 }, { x: 4, y: 3 }];
  const gates = [{ x: 8, y: 6, preferredGravity: 1 }];
  if (level >= 2) gates.push({ x: 11, y: 10, preferredGravity: 2 });
  if (level === 3) gates.push({ x: 13, y: 8, preferredGravity: 3 });
  const exit = level === 3 ? { x: 14, y: 2 } : { x: 14, y: 13 };

  // Entrance and accessible ore pockets.
  room(1, 1, 6, 14);
  room(1, 1, 2, 1, 'empty');
  for (const p of [spawn, portalA, portalB, ...portalPads]) put(p.x, p.y, 'empty');
  for (const [x, y] of [[3, 5], [5, 6], [3, 9], [6, 12], [2, 13]]) item(x, y);
  item(1, 12, 'heart');
  item(6, 13, 'map');
  for (const [x, y] of [[3, 3], [4, 10], [5, 13]]) put(x, y, 'rock');
  if (level >= 2) for (const [x, y] of [[2, 7], [5, 8]]) put(x, y, 'rock');

  // Gate I: a rock in a vertical passage. Only eastward gravity can
  // clear the gate automatically into the sealed pocket on its right.
  room(7, 5, 8, 5);
  put(8, 6, 'rock');
  put(8, 7);
  room(9, 6, level === 3 ? 11 : 9, 6, 'empty');
  if (level === 3) {
    put(9, 6, 'rock'); // Two stones settle in sequence.
    // Northward gravity can catch them in an upper chamber before
    // a later westward shift, keeping the first gate open.
    room(10, 4, 11, 5, 'empty');
  }
  room(8, 8, level === 1 ? 14 : 10, 14);
  item(8, 9);
  item(10, 12);
  item(9, 13, 'special');

  if (level === 1) {
    item(12, 9);
    item(13, 12);
  } else {
    // Gate II: northward gravity pulls a rock out of a horizontal tunnel.
    put(11, 10, 'rock');
    put(11, 9, 'empty');
    put(10, 9, 'wall'); // Flat wall holds gate II's catch pocket.
    room(12, 10, 14, 14);
    item(13, 11);
    item(14, 12);
  }

  if (level === 3) {
    // Gate III: a pair of rocks slide west into a two-cell catch pocket.
    put(13, 9);
    put(13, 8, 'rock');
    put(12, 8, 'rock');
    room(10, 8, 11, 8, 'empty');
    put(9, 8, 'wall'); // Isolate catch pocket from the other chambers.
    put(13, 7);
    put(13, 6);
    room(12, 1, 14, 5);
    item(12, 3);
    item(14, 4);
  }
  put(exit.x, exit.y, 'empty');
  const total = items.flat().filter(kind => kind === 'gem').length;
  return {
    map, items, spawn, player: { ...spawn }, portalA, portalB, portalPads, exit, total, gates,
    levelInfo: { ...metadata[level - 1] },
  };
}
