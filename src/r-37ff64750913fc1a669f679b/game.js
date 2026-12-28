import { WIDTH, HEIGHT, LEVEL_COUNT, START_LIVES, MAX_LIVES, DIRECTIONS } from './config.js';
import { screenToWorld, samePosition, gravityVector } from './geometry.js';
import { createLevel, newMapSeed } from './levels.js';
import { BONUS_GEM_SCORE, visibleItem } from './items.js';
import { GravityDeck } from './gravity-deck.js';

export class Game {
  constructor({ random = Math.random, mapSeed = null } = {}) {
    this.random = random;
    this.fixedMapSeed = mapSeed;
    this.events = [];
    this.restart();
  }

  get active() { return !this.paused && !this.gameOver && !this.finished; }
  get exitOpen() { return this.gems === this.total; }
  cell(x, y) { return this.map[y]?.[x] ?? 'wall'; }
  visibleItem(x,y) { return visibleItem(this.items[y]?.[x],x,y,this.player,this.revealed); }
  inBounds(x, y) { return x > 0 && y > 0 && x < WIDTH - 1 && y < HEIGHT - 1; }

  message(key, params = {}, important = false) {
    this.status = { key, params, important };
  }

  beep(frequency, duration = .07) {
    this.events.push({ type: 'beep', frequency, duration });
  }

  drainEvents() { return this.events.splice(0); }

  loadLevel() {
    Object.assign(this, createLevel(this.level, this.mapSeed));
    this.gems = 0;
    this.revealed = false;
    this.rotation = 0;
    this.gravityRotation = 0;
    this.portalUses = 0;
    this.portalSettling = false;
    this.gravityDeck = new GravityDeck(this.random);
    this.message(this.levelInfo.hint, {}, true);
  }

  startAtLevel(level) {
    if (!Number.isInteger(level) || level < 1 || level > LEVEL_COUNT) return false;
    this.events.length = 0;
    this.level = level;
    this.mapSeed = this.fixedMapSeed ?? newMapSeed();
    this.lives = this.levelStartLives = START_LIVES;
    this.score = this.levelStartScore = 0;
    this.paused = this.gameOver = this.finished = false;
    this.loadLevel();
    return true;
  }

  restart() { this.startAtLevel(1); }

  restartLevel() {
    this.events.length = 0;
    this.lives = this.levelStartLives;
    this.score = this.levelStartScore;
    this.paused = this.gameOver = this.finished = false;
    this.loadLevel();
  }

  get gravityDirection() { return gravityVector(this.gravityRotation); }
  get preferredGravity() {
    return this.gates.find(gate => this.cell(gate.x, gate.y) === 'rock')?.preferredGravity ?? null;
  }
  get nextViewRotation() { return (this.rotation + this.levelInfo.viewTurn) % 4; }

  // A boulder cannot bury a portal, exit, respawn point, or a reinforced
  // approach to a portal or gate. Other passages remain dynamic obstacles.
  rockProtected(x,y) {
    const p={x,y};
    return [this.spawn,this.portalA,this.portalB,this.exit,...this.portalPads,...this.gatePads].some(q=>samePosition(p,q));
  }
  rockSpace(x, y) {
    return this.cell(x,y)==='empty' && !this.rockProtected(x,y);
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
        this.message('gemCollected');
        if (this.exitOpen) {
          this.message('exitOpen', {}, true);
          this.beep(1040, .2);
        }
        break;
      case 'bonus':
        this.score += BONUS_GEM_SCORE;
        this.beep(920, .12);
        this.message('bonusCollected');
        break;
      case 'special':
        this.score += 300;
        this.beep(1080, .08);
        this.message('specialCollected');
        break;
      case 'heart':
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.score += 250;
        this.message('heartCollected', {}, true);
        this.beep(980, .18);
        break;
      case 'map':
        this.revealed = true;
        this.message('mapCollected', {}, true);
        this.beep(680, .15);
        break;
    }
  }

  warp() {
    const destination = samePosition(this.player, this.portalA) ? this.portalB : this.portalA;
    this.player = { ...destination };
    this.rotation = this.nextViewRotation;
    this.gravityRotation = this.gravityDeck.draw(this.gravityRotation, this.preferredGravity);
    this.portalUses++;
    this.portalSettling = true;
    this.message('shift', {}, true);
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
    const entersPortal = samePosition({ x: nx, y: ny }, this.portalA) || samePosition({ x: nx, y: ny }, this.portalB);
    if (entersPortal && this.portalSettling) {
      this.message('portalWait', {}, true);
      return false;
    }
    if (tile === 'rock') {
      const [fx, fy] = this.gravityDirection;
      if (dx * fx + dy * fy !== 0 || !this.rockSpace(nx + dx, ny + dy)) return false;
      this.map[ny][nx] = 'empty';
      this.map[ny + dy][nx + dx] = 'rock';
    } else {
      this.map[ny][nx] = 'empty';
    }
    this.collect(nx, ny);
    this.player = { x: nx, y: ny };
    this.beep(260, .025);
    if (entersPortal) {
      this.warp();
    } else if (samePosition(this.player, this.exit)) {
      if (this.exitOpen) this.advanceLevel();
      else {
        const remaining = this.total - this.gems;
        this.message('exitLocked', { remaining }, true);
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
    this.player = { ...this.spawn };
    this.message('rockHit', {}, true);
  }

  gravity() {
    if (!this.active) return false;
    const [fx, fy] = this.gravityDirection;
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
      if (this.rockSpace(tx, ty)) target = { x: tx, y: ty };
      // Fixed bedrock is flat: rocks can roll off other boulders, not walls.
      else if (this.cell(tx, ty) === 'rock') {
        const sides = fx === 0 ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
        for (const [sx, sy] of sides) {
          const nx = x + sx, ny = y + sy;
          if (this.rockSpace(nx, ny) && this.rockSpace(nx + fx, ny + fy)) {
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
    // Never let a quick second teleport cancel the previous gravity change.
    // Ordinary walking is still possible while the rocks are settling.
    if (!moved && this.portalSettling) {
      this.portalSettling = false;
      if (this.status.key === 'portalWait') this.message('portalReady', {}, true);
      return true; // HUD changed even though no rock moved in this tick.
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
    this.levelStartLives = this.lives;
    this.levelStartScore = this.score;
    this.loadLevel();
    this.beep(720, .22);
  }
}
