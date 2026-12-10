// Static wall shapes of the table: straight segments and circular arcs, and the closest point on each.
// Every wall is a thin line; the ball's own radius gives the contact distance.

const TAU = Math.PI * 2;

export function wallSegment(ax, ay, bx, by, props = {}) {
  return { kind: 'segment', ax, ay, bx, by, bounce: 0.2, live: true, ...props };
}

export function wallArc(cx, cy, r, a0, a1, props = {}) {
  return { kind: 'arc', cx, cy, r, a0, a1, bounce: 0.15, live: true, ...props };
}

/** Segments joining each point of a list to the next. */
export function wallChain(points, props = {}) {
  const walls = [];
  for (let i = 0; i + 1 < points.length; i++) {
    walls.push(wallSegment(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], props));
  }
  return walls;
}

export function closestPointOnSegment(ax, ay, bx, by, px, py, out) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  let t = lengthSquared > 0 ? ((px - ax) * dx + (py - ay) * dy) / lengthSquared : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  out.x = ax + dx * t;
  out.y = ay + dy * t;
  out.t = t;
  return out;
}

/** The arc spans screen angles a0..a1 (a0 < a1, y pointing down); outside the span the nearer end is closest. */
export function closestPointOnArc(arc, px, py, out) {
  let angle = Math.atan2(py - arc.cy, px - arc.cx);
  while (angle < arc.a0) angle += TAU;
  if (angle > arc.a1) {
    const pastEnd = angle - arc.a1;
    const beforeStart = arc.a0 + TAU - angle;
    angle = pastEnd < beforeStart ? arc.a1 : arc.a0;
  }
  out.x = arc.cx + Math.cos(angle) * arc.r;
  out.y = arc.cy + Math.sin(angle) * arc.r;
  out.t = 0;
  return out;
}

export function closestPointOnWall(wall, px, py, out) {
  if (wall.kind === 'arc') return closestPointOnArc(wall, px, py, out);
  return closestPointOnSegment(wall.ax, wall.ay, wall.bx, wall.by, px, py, out);
}
