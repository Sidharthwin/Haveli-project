// ═══════════════════════════════════════════════════════════
// COLLISION — the player is a circle (top-down view) tested
// against registered colliders: axis-aligned boxes (walls,
// furniture, pillars treated as small boxes) and circles
// (the fountain). World-building code registers colliders;
// the player controller asks "can I stand here?".
// Movement is resolved per-axis, which gives natural wall
// sliding without any vector math tricks.
// ═══════════════════════════════════════════════════════════

export const PLAYER_RADIUS = 0.3;

const boxes = [];    // { minX, maxX, minZ, maxZ }
const circles = [];  // { x, z, r }

// Register a box collider from its centre and size (like box() calls).
export function addBoxCollider(cx, cz, width, depth) {
  boxes.push({
    minX: cx - width / 2,
    maxX: cx + width / 2,
    minZ: cz - depth / 2,
    maxZ: cz + depth / 2,
  });
}

export function addCircleCollider(x, z, r) {
  circles.push({ x, z, r });
}

// True if a player circle centred at (x, z) overlaps any collider.
export function collides(x, z) {
  for (const b of boxes) {
    // Closest point on the box to the circle centre
    const px = Math.max(b.minX, Math.min(x, b.maxX));
    const pz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - px;
    const dz = z - pz;
    if (dx * dx + dz * dz < PLAYER_RADIUS * PLAYER_RADIUS) return true;
  }
  for (const c of circles) {
    const dx = x - c.x;
    const dz = z - c.z;
    const rr = c.r + PLAYER_RADIUS;
    if (dx * dx + dz * dz < rr * rr) return true;
  }
  return false;
}

// Move from (x, z) by (dx, dz), sliding along obstacles.
// Returns the resolved position.
export function resolveMovement(x, z, dx, dz) {
  // World bounds (inside the outer walls)
  let nx = Math.max(-9.3, Math.min(9.3, x + dx));
  if (collides(nx, z)) nx = x; // blocked on X → slide along Z
  let nz = Math.max(-19.3, Math.min(13, z + dz));
  if (collides(nx, nz)) nz = z; // blocked on Z → slide along X
  return { x: nx, z: nz };
}
