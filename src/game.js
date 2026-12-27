import { WIDTH, HEIGHT, LEVEL_COUNT, START_LIVES, MAX_LIVES, DIRECTIONS } from './config.js';
import { screenToWorld, samePosition } from './geometry.js';
import { createLevel } from './levels.js';

const INITIAL_MESSAGE = 'Find the seam. Keep moving.';

export class Game {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.events = [];
    this.restart();
  }

  get active() { return !this.paused && !this.gameOver && !this.finished; }
  get exitOpen() { return this.gems === this.total; }
  cell(x, y) { return this.map[y]?.[x] ?? 'wall'; }
  inBounds(x, y) { return x > 0 && y > 0 && x < WIDTH - 1 && y < HEIGHT - 1; }

  message(text, important = false) {
    this.status = { text, important };
  }

  beep(frequency, duration = .07) {
    this.events.push({ type: 'beep', frequency, duration });
  }

  drainEvents() { return this.events.splice(0); }

  loadLevel() {
    Object.assign(this, createLevel(this.level));
    this.gems = 0;
    this.revealed = false;
  }

  restart() {
    this.events.length = 0;
    this.level = 1;
    this.lives = START_LIVES;
    this.score = 0;
    this.rotation = 0;
    this.paused = this.gameOver = this.finished = false;
    this.loadLevel();
    this.message(INITIAL_MESSAGE, true);
  }

  togglePause() {
    if (!this.gameOver && !this.finished) this.paused = !this.paused;
  }

  collect(x, y) {
    const item = this.items[y][x];
    if (!item) return;
    this.items[y][x] = '';
    this.map[y][x] = 'empty';
    switch (item) {
      case 'gem':
        this.gems++;
        this.score += 100;
        this.beep(840, .08);
        this.message('A moonstone! That one is yours.');
        if (this.exitOpen) {
          this.message('Every gem found! The vault exit is open.', true);
          this.beep(1040, .2);
        }
        break;
      case 'special':
        this.score += 300;
        this.beep(1080, .08);
        this.message('Starstone! A rare, high-value crystal.');
        break;
      case 'heart':
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.score += 250;
        this.message('Lucky charm! An extra life tucked away.', true);
        this.beep(980, .18);
        break;
      case 'map':
        this.revealed = true;
        this.message('Map shard! Buried gems are glowing now.', true);
        this.beep(680, .15);
        break;
    }
  }

  warp() {
    const destination = samePosition(this.player, this.portalA) ? this.portalB : this.portalA;
    this.player = { ...destination };
    // Pick one of the other three orientations without retrying randomly.
    this.rotation = (this.rotation + 1 + Math.floor(this.random() * 3)) % 4;
    this.message(`SHIFT! Your view snapped to ${this.rotation * 90}°. Find your bearings.`, true);
    this.beep(390, .18);
    this.collect(this.player.x, this.player.y);
  }

  move(screenDirection) {
    if (!this.active || !Object.hasOwn(DIRECTIONS, screenDirection)) return false;
    const [sx, sy] = DIRECTIONS[screenDirection];
    const [dx, dy] = screenToWorld(sx, sy, this.rotation);
    const nx = this.player.x + dx;
    const ny = this.player.y + dy;
    const tile = this.cell(nx, ny);
    if (!this.inBounds(nx, ny) || tile === 'wall') {
      this.beep(150, .025);
      return false;
    }
    if (tile === 'rock') {
      if (sy !== 0 || this.cell(nx + dx, ny + dy) !== 'empty') return false;
      this.map[ny][nx] = 'empty';
      this.map[ny + dy][nx + dx] = 'rock';
    } else {
      this.map[ny][nx] = 'empty';
    }
    this.collect(nx, ny);
    this.player = { x: nx, y: ny };
    this.beep(260, .025);
    if (samePosition(this.player, this.portalA) || samePosition(this.player, this.portalB)) {
      this.warp();
    } else if (samePosition(this.player, this.exit)) {
      if (this.exitOpen) this.advanceLevel();
      else {
        const remaining = this.total - this.gems;
        this.message(`${remaining} moonstone${remaining === 1 ? '' : 's'} left. The vault stays locked.`, true);
      }
    }
    return true;
  }

  killMiner() {
    if (!this.active) return;
    this.lives--;
    this.beep(110, .25);
    if (this.lives <= 0) {
      this.gameOver = true;
      return;
    }
    this.player = { x: 1, y: 1 };
    for (let y = 1; y <= 2; y++) {
      for (let x = 1; x <= 2; x++) {
        if (this.map[y][x] !== 'wall' && !this.items[y][x]) this.map[y][x] = 'empty';
      }
    }
    // Always leave the actual respawn position safe.
    this.map[1][1] = 'empty';
    this.message('A rock got you! Back to the entrance.', true);
  }

  gravity() {
    if (!this.active) return false;
    const [fx, fy] = screenToWorld(0, 1, this.rotation);
    // Process from the downstream edge back to the upstream edge, at most
    // one step per original rock. This also works for rotated gravity.
    const rocks = [];
    for (let y = 1; y < HEIGHT - 1; y++) {
      for (let x = 1; x < WIDTH - 1; x++) {
        if (this.cell(x, y) === 'rock') rocks.push({ x, y });
      }
    }
    rocks.sort((a, b) => (b.x - a.x) * fx + (b.y - a.y) * fy);
    let moved = false;
    for (const { x, y } of rocks) {
      if (this.cell(x, y) !== 'rock') continue;
      const tx = x + fx, ty = y + fy;
      let target = null;
      if (this.cell(tx, ty) === 'empty') target = { x: tx, y: ty };
      else if (this.cell(tx, ty) === 'rock' || this.cell(tx, ty) === 'wall') {
        const sides = fx === 0 ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
        for (const [sx, sy] of sides) {
          const nx = x + sx, ny = y + sy;
          if (this.cell(nx, ny) === 'empty' && this.cell(nx + fx, ny + fy) === 'empty') {
            target = { x: nx + fx, y: ny + fy };
            break;
          }
        }
      }
      if (!target) continue;
      const hit = samePosition(this.player, target) ||
        (target.x !== tx || target.y !== ty) &&
        samePosition(this.player, { x: target.x - fx, y: target.y - fy });
      this.map[y][x] = 'empty';
      this.map[target.y][target.x] = 'rock';
      moved = true;
      if (hit) {
        this.killMiner();
        break; // At most one lost life per gravity tick.
      }
    }
    return moved;
  }

  advanceLevel() {
    if (this.level >= LEVEL_COUNT) {
      this.finished = true;
      this.score += this.lives * 500;
      this.beep(1050, .4);
      return;
    }
    this.level++;
    this.score += this.lives * 100;
    this.rotation = 0;
    this.loadLevel();
    this.message(`Depth ${this.level}: a fresh seam. Keep your lantern lit.`, true);
    this.beep(720, .22);
  }
}
