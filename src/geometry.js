/** Convert directions from the visible board to the unrotated world. */
export function screenToWorld(dx, dy, rotation) {
  switch (rotation) {
    case 0: return [dx, dy];
    case 1: return [dy, -dx];
    case 2: return [-dx, -dy];
    case 3: return [-dy, dx];
    default: throw new RangeError('Rotation must be between 0 and 3');
  }
}

export function samePosition(a, b) {
  return a.x === b.x && a.y === b.y;
}

/** All sprites share one transform and cell size, also on very small screens. */
export function boardGeometry(width, height, columns, rows, rotation) {
  const swapped = rotation % 2 === 1;
  const visibleColumns = swapped ? rows : columns;
  const visibleRows = swapped ? columns : rows;
  const size = Math.max(1, Math.floor(Math.min(
    (width - 8) / visibleColumns, (height - 8) / visibleRows,
  )));
  const boardWidth = size * visibleColumns;
  const boardHeight = size * visibleRows;
  const ox = Math.floor((width - boardWidth) / 2);
  const oy = Math.floor((height - boardHeight) / 2);
  function position(x, y) {
    switch (rotation) {
      case 0: return [ox + x * size, oy + y * size];
      case 1: return [ox + (rows - 1 - y) * size, oy + x * size];
      case 2: return [ox + (columns - 1 - x) * size, oy + (rows - 1 - y) * size];
      case 3: return [ox + y * size, oy + (columns - 1 - x) * size];
      default: throw new RangeError('Invalid rotation');
    }
  }
  return { size, ox, oy, boardWidth, boardHeight, position };
}

/** Inverse transform: direction in the world to direction on the display. */
export function worldToScreen(dx, dy, rotation) {
  return screenToWorld(dx, dy, (4 - rotation) % 4);
}

export function gravityVector(gravityRotation) {
  return screenToWorld(0, 1, gravityRotation);
}

export function gravityArrow(gravityRotation, viewRotation) {
  const [x, y] = worldToScreen(...gravityVector(gravityRotation), viewRotation);
  return x === 1 ? '→' : x === -1 ? '←' : y === 1 ? '↓' : '↑';
}
