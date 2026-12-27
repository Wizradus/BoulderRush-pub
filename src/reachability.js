import { WIDTH, HEIGHT, DIRECTIONS } from './config.js';
import { samePosition } from './geometry.js';

const key = ({ x, y }) => y * WIDTH + x;
const inside = ({ x, y }) => x > 0 && y > 0 && x < WIDTH - 1 && y < HEIGHT - 1;

/** Find positions the miner could reach before rocks start moving.
 * Portal entry is modelled as an immediate jump to its counterpart.
 */
export function reachableCells(world) {
  const visited = new Set([key(world.player)]);
  const queue = [world.player];
  for (let i = 0; i < queue.length; i++) {
    for (const { next } of neighbors(world, queue[i], false)) {
      if (!visited.has(key(next))) {
        visited.add(key(next));
        queue.push(next);
      }
    }
  }
  return visited;
}

function neighbors(world, point, allowWalls) {
  const result = [];
  for (const [dx, dy] of Object.values(DIRECTIONS)) {
    const entered = { x: point.x + dx, y: point.y + dy };
    if (!inside(entered)) continue;
    const tile = world.map[entered.y][entered.x];
    if (tile === 'rock' || (!allowWalls && tile === 'wall')) continue;
    const next = samePosition(entered, world.portalA) ? world.portalB :
      samePosition(entered, world.portalB) ? world.portalA : entered;
    result.push({ next, entered, wall: tile === 'wall' });
  }
  return result;
}

/** Repair disconnected objectives by opening as few interior wall cells
 * as possible. Walls are much more expensive than walking extra steps.
 * No rocks or outer boundary cells are modified.
 */
function connect(world, target) {
  const start = key(world.player);
  const end = key(target);
  const distance = new Map([[start, 0]]);
  const predecessor = new Map();
  const queue = [{ point: world.player, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const { point, cost } = queue.shift();
    const id = key(point);
    if (cost !== distance.get(id)) continue;
    if (id === end) break;
    for (const { next, entered, wall } of neighbors(world, point, true)) {
      const nextId = key(next);
      const nextCost = cost + 1 + (wall ? WIDTH * HEIGHT : 0);
      if (nextCost >= (distance.get(nextId) ?? Infinity)) continue;
      distance.set(nextId, nextCost);
      predecessor.set(nextId, { id, entered });
      queue.push({ point: next, cost: nextCost });
    }
  }
  if (!distance.has(end)) throw new Error('Unreachable level objective');
  for (let id = end; id !== start;) {
    const step = predecessor.get(id);
    const { x, y } = step.entered;
    if (world.map[y][x] === 'wall') world.map[y][x] = 'dirt';
    id = step.id;
  }
}

export function ensureReachableObjectives(world) {
  const objectives = [world.exit];
  world.items.forEach((row, y) => row.forEach((item, x) => {
    if (item) objectives.push({ x, y });
  }));
  for (const target of objectives) {
    if (!reachableCells(world).has(key(target))) connect(world, target);
  }
  return world;
}
