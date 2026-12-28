import { WIDTH, HEIGHT, DIRECTIONS } from './config.js';

const key = ({ x, y }) => y * WIDTH + x;
const inside = ({ x, y }) => x > 0 && y > 0 && x < WIDTH - 1 && y < HEIGHT - 1;

/** Static analysis only: cells reachable before rocks move. This intentionally
 * does NOT repair blocked objectives: the level's gates are the puzzle.
 * Wells are ordinary walkable tiles: no teleportation.
 */
export function reachableCells(world) {
  const visited = new Set([key(world.player)]);
  const queue = [world.player];
  for (let i = 0; i < queue.length; i++) {
    const point = queue[i];
    for (const [dx, dy] of Object.values(DIRECTIONS)) {
      const entered = { x: point.x + dx, y: point.y + dy };
      if (!inside(entered) || ['rock', 'wall'].includes(world.map[entered.y][entered.x])) continue;
      const next = entered;
      if (!visited.has(key(next))) {
        visited.add(key(next));
        queue.push(next);
      }
    }
  }
  return visited;
}
