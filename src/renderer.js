import { WIDTH as W, HEIGHT as H } from './config.js';
import { boardGeometry } from './geometry.js';

/** Original Canvas 2D artwork, isolated from the game engine. */
export function createRenderer(canvas, wrap, game) {
  const ctx = canvas.getContext('2d');
  let geometry;
  function resize() {
    const r = wrap.getBoundingClientRect(),
      dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    draw();
  }
  function hash(x, y) {
    const n = (Math.sin(x * 127.1 + y * 311.7 + game.level * 19.1) * 43758.5453) % 1;
    return n < 0 ? n + 1 : n;
  }
  const worldCell = () => geometry.size;
  const worldPos = (x, y) => geometry.position(x, y);
  function draw() {
    if (!ctx || !canvas.width) return;
    const { rotation, items, level, revealed, portalA, portalB } = game;
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight,
      dpr = canvas.width / (cw || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    geometry = boardGeometry(cw, ch, W, H, rotation);
    const { size: cellSize, boardWidth: boardW, boardHeight: boardH, ox, oy, position: pos } = geometry;
    ctx.fillStyle = '#0b100c';
    ctx.fillRect(0, 0, cw, ch);
    // quiet grid-star backdrop
    for (let i = 0; i < 35; i++) {
      let x = (i * 97 + 23) % cw,
        y = (i * 53 + 41) % ch;
      ctx.fillStyle = `rgba(164,190,129,${0.04 + (i % 3) * 0.012})`;
      ctx.fillRect(x, y, 1, 1);
    }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const [px, py] = pos(x, y),
          tile = game.cell(x, y),
          s = cellSize;
        ctx.fillStyle = tile === 'wall' ? '#26312a' : '#172019';
        ctx.fillRect(px, py, s, s);
        ctx.strokeStyle = tile === 'wall' ? '#303c34' : '#1e2a20';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, s, s);
        if (tile === 'wall') {
          ctx.fillStyle = '#303a32';
          ctx.fillRect(px + 2, py + 2, s - 4, Math.max(2, s * 0.13));
          ctx.fillStyle = '#202a23';
          ctx.fillRect(px + 2, py + s * 0.55, s - 4, 1);
          if ((x + y) % 3 === 0) {
            ctx.fillStyle = '#3b453c';
            ctx.fillRect(px + s * 0.7, py + s * 0.65, 2, 2);
          }
          continue;
        }
        if (tile === 'dirt') {
          let n = hash(x, y);
          let shade = Math.floor(n * 5);
          ctx.fillStyle = ['#634b32', '#6b5236', '#59452f', '#70573a', '#60482f'][shade];
          ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
          ctx.fillStyle = '#826645';
          ctx.globalAlpha = 0.35;
          for (let k = 0; k < 3; k++) {
            let dx = ((x * 17 + y * 11 + k * 23) % Math.max(1, s - 5)) + 2,
              dy = ((y * 13 + x * 7 + k * 19) % Math.max(1, s - 5)) + 2;
            ctx.fillRect(px + dx, py + dy, 2, 2);
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#3f3326';
          ctx.fillRect(px + s * 0.18, py + s * 0.79, s * 0.42, 1);
          if (items[y][x] === 'gem' || items[y][x] === 'special' || items[y][x] === 'map') {
            ctx.globalAlpha = items[y][x] === 'map' ? 0.9 : 0.8;
            ctx.fillStyle =
              items[y][x] === 'special' ? '#ffda79' : items[y][x] === 'map' ? '#c49aff' : '#8df7e5';
            ctx.beginPath();
            ctx.arc(
              px + s * 0.5,
              py + s * 0.48,
              Math.max(1, s * (revealed && items[y][x] === 'gem' ? 0.19 : 0.08)),
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          if (items[y][x] === 'heart') {
            ctx.fillStyle = '#ff806d';
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.arc(px + s * 0.55, py + s * 0.48, Math.max(1, s * 0.07), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        if (tile === 'empty') {
          ctx.fillStyle = '#18221a';
          ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
          ctx.strokeStyle = '#1d2b20';
          ctx.beginPath();
          ctx.moveTo(px + 3, py + s - 3);
          ctx.lineTo(px + s - 3, py + 3);
          ctx.stroke();
        }
        if (tile === 'empty' && items[y][x]) {
          ctx.fillStyle =
            items[y][x] === 'heart'
              ? '#ff806d'
              : items[y][x] === 'map'
                ? '#c49aff'
                : items[y][x] === 'special'
                  ? '#ffda79'
                  : '#8df7e5';
          ctx.beginPath();
          ctx.arc(px + s * 0.5, py + s * 0.5, Math.max(1, s * 0.17), 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === 'rock') drawRock(px, py, s, x, y);
      }
    // portal rings are always visible, including through loose earth.
    drawPortal(portalA, '#85f5dc', 0);
    drawPortal(portalB, '#b77bff', 1);
    drawExit();
    drawPlayer();
    // level label etched onto the board margin
    ctx.fillStyle = '#75806e';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('DEPTH  ' + String(level * 120 + 36).padStart(3, '0') + 'm', ox, Math.max(12, oy - 9));
    ctx.textAlign = 'right';
    ctx.fillText('FAULT LINE  //  SEALED', ox + boardW, Math.max(12, oy - 9));
  }
  function drawRock(px, py, s, x, y) {
    const cx = px + s / 2,
      cy = py + s / 2 + 1,
      r = s * 0.37;
    ctx.save();
    ctx.shadowColor = '#0009';
    ctx.shadowBlur = s * 0.15;
    ctx.shadowOffsetY = s * 0.1;
    let g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.15);
    g.addColorStop(0, '#d2d0b2');
    g.addColorStop(0.25, '#9d9b83');
    g.addColorStop(0.75, '#62695c');
    g.addColorStop(1, '#343b34');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#d9d6b266';
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.arc(cx - r * 0.08, cy - r * 0.08, r * 0.65, Math.PI * 1.12, Math.PI * 1.72);
    ctx.stroke();
    ctx.fillStyle = '#42483e';
    ctx.fillRect(cx - r * 0.42, cy + r * 0.35, Math.max(2, r * 0.32), Math.max(1, s * 0.04));
  }
  function drawPortal(p, color, index) {
    const [px, py] = worldPos(p.x, p.y),
      s = worldCell();
    let cx = px + s / 2,
      cy = py + s / 2,
      r = s * 0.37;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = s * 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, s * 0.1);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.72, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = color + '88';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.4, r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color + '22';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.58, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1f5df';
    ctx.font = `bold ${Math.max(8, s * 0.28)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(index ? 'Ⅱ' : 'Ⅰ', cx, cy);
    ctx.restore();
  }
  function drawExit() {
    const { exit, gems, total } = game;
    const [px, py] = worldPos(exit.x, exit.y),
      s = worldCell(),
      open = gems === total;
    ctx.save();
    ctx.fillStyle = open ? '#c8ff7b' : '#344033';
    ctx.fillRect(px + s * 0.16, py + s * 0.12, s * 0.68, s * 0.78);
    ctx.strokeStyle = open ? '#e6ffb5' : '#66715e';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + s * 0.2, py + s * 0.15, s * 0.6, s * 0.72);
    ctx.fillStyle = open ? '#b6f95c' : '#747e6d';
    ctx.beginPath();
    ctx.arc(px + s * 0.69, py + s * 0.52, Math.max(1, s * 0.035), 0, Math.PI * 2);
    ctx.fill();
    if (open) {
      ctx.shadowColor = '#bdff65';
      ctx.shadowBlur = s * 0.45;
      ctx.strokeStyle = '#e9ffbc';
      ctx.strokeRect(px + s * 0.27, py + s * 0.22, s * 0.46, s * 0.58);
    }
    ctx.restore();
  }
  function drawPlayer() {
    const { player } = game;
    const [px, py] = worldPos(player.x, player.y),
      s = worldCell(),
      cx = px + s / 2,
      cy = py + s * 0.55;
    ctx.save();
    ctx.shadowColor = '#d2ff77';
    ctx.shadowBlur = s * 0.25;
    ctx.fillStyle = '#d3f878';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#445d34';
    ctx.fillRect(cx - s * 0.18, cy + s * 0.13, s * 0.36, s * 0.2);
    ctx.fillStyle = '#293528';
    ctx.fillRect(cx - s * 0.14, cy - s * 0.06, s * 0.09, s * 0.07);
    ctx.fillRect(cx + s * 0.05, cy - s * 0.06, s * 0.09, s * 0.07);
    ctx.fillStyle = '#fff6bd';
    ctx.beginPath();
    ctx.arc(cx + s * 0.16, cy - s * 0.22, s * 0.13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return { draw, resize };
}
