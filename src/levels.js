import { WIDTH, HEIGHT, LEVEL_COUNT } from './config.js';
import { samePosition } from './geometry.js';
import { ensureReachableObjectives } from './reachability.js';

// The original PlayGround level seeds, bedrock bands and item locations.
export function seededRandom(seed) {
  return () => {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const WALL_BANDS = [
  [[2,1],[3,1],[4,1],[4,2],[5,2],[5,3],[6,3],[7,3],[7,4],[8,4],[8,5],[9,5],[10,5],[10,6],[11,6],[12,6],[12,7],[13,7],[13,8]],
  [[3,13],[3,12],[4,12],[5,12],[5,11],[6,11],[7,11],[7,10],[8,10],[9,10],[9,9],[10,9],[11,9],[11,8],[12,8]],
  [[1,8],[2,8],[3,8],[3,7],[4,7],[5,7],[5,6],[6,6],[7,6],[7,5],[8,5]],
  [[13,2],[12,2],[12,3],[11,3],[10,3],[10,4],[9,4],[9,5],[8,5]],
];
const CLEAR_CELLS = [
  [1,1],[2,1],[1,2],[6,6],[12,9],[14,13],[13,13],[14,12],
  [14,11],[7,7],[8,7],[8,8],[11,10],[12,10],[2,10],[3,10],[4,10],
  [10,13],[11,13],[12,13],
];
const GEM_CELLS = [
  [4,2],[3,4],[2,6],[4,9],[6,2],[8,3],[9,12],[12,4],[13,6],
  [14,8],[11,12],[13,14],[5,13],[2,13],[7,9],[10,2],[14,5],[5,5],
];
const ROCK_CELLS = [[5,3],[7,4],[3,7],[8,10],[11,7],[13,11],[10,13],[4,11]];

export function createLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > LEVEL_COUNT) {
    throw new RangeError('Unknown level');
  }
  const rand = seededRandom(8821 + level * 617);
  const map = Array.from({ length: HEIGHT }, (_, y) =>
    Array.from({ length: WIDTH }, (_, x) =>
      x === 0 || y === 0 || x === WIDTH - 1 || y === HEIGHT - 1 ? 'wall' : 'dirt'));
  const items = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(''));
  const player = { x: 1, y: 1 };
  const portalA = { x: 6, y: 6 };
  const portalB = { x: 12, y: 9 };
  const exit = { x: 14, y: 13 };
  const reserved = [player, portalA, portalB, exit];
  for (const band of WALL_BANDS) {
    for (const [x, y] of band) {
      if (!reserved.some(p => samePosition(p, { x, y }))) map[y][x] = 'wall';
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = 1 + Math.floor(rand() * 14);
    const y = 1 + Math.floor(rand() * 14);
    if (map[y][x] === 'dirt' && rand() < .68) map[y][x] = 'wall';
  }
  for (const [x, y] of CLEAR_CELLS) map[y][x] = 'empty';
  for (const [x, y] of GEM_CELLS) {
    if (map[y][x] !== 'wall' && !reserved.some(p => samePosition(p, { x, y }))) {
      items[y][x] = 'gem';
      map[y][x] = 'dirt';
    }
  }
  for (const [x, y] of ROCK_CELLS) {
    if (map[y][x] === 'dirt' && !items[y][x]) map[y][x] = 'rock';
  }
  // Artifacts must never be embedded in solid walls or rocks.
  for (const [x, y, item] of [[14, 8, 'heart'], [11, 12, 'map'], [9, 5, 'special']]) {
    items[y][x] = item;
    if (map[y][x] === 'wall' || map[y][x] === 'rock') map[y][x] = 'dirt';
  }
  // Starstone is an optional scoring bonus, not a required Moonstone.
  const total = items.flat().filter(item => item === 'gem').length;
  return ensureReachableObjectives({ map, items, player, portalA, portalB, exit, total });
}
