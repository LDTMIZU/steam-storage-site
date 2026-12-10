import {dimensions, round, overlaps} from './model';
import {spaceParts} from './spaces';
import {partBounds} from './collision-shapes';
import {rotatedSize} from './rotation';
import {releaseIssues} from './smart-placement';
import {Quaternion, Euler} from 'three';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const solidBounds = p => {
  const size = p.rotation
    ? rotatedSize({
        size: p.size,
        quaternion: new Quaternion().setFromEuler(new Euler(...p.rotation)).toArray(),
      })
    : p.size;
  return {
    min: p.position.map((v, i) => v - size[i] / 2),
    max: p.position.map((v, i) => v + size[i] / 2),
  };
};

function overlapsXZ(axMin, axMax, azMin, azMax, b) {
  return axMin < b.max[0] - 0.05 && axMax > b.min[0] + 0.05 && azMin < b.max[2] - 0.05 && azMax > b.min[2] + 0.05;
}

/**
 * Layer 3: ZoneSolver
 * Solves a clean, bounded 2D placement (x, z) inside a specific PlacementZone:
 * - Enforces closed walls strictly while allowing controlled front overhang on open shelves.
 * - Slides around same-zone obstacles in 2D instead of 3D teleportation.
 * - Checks vertical clearance and reports human-readable reasons when invalid.
 */
export function solveInZone(item, zone, targetXZ, design, options = {}) {
  const [w, h, d] = dimensions(item);
  const halfW = w / 2;
  const halfH = h / 2;
  const halfD = d / 2;
  const zb = zone.bounds;
  const open = zone.openEdges || {};

  // 1. Compute valid center limits in X and Z
  const overhangX = halfW * 0.42;
  const overhangZ = halfD * 0.42;

  const minX = open.left ? zb.minX - overhangX : zb.minX + halfW;
  const maxX = open.right ? zb.maxX + overhangX : zb.maxX - halfW;
  const minZ = open.back ? zb.minZ - overhangZ : zb.minZ + halfD;
  const maxZ = open.front ? zb.maxZ + overhangZ : zb.maxZ - halfD;

  let fitsWidth = minX <= maxX + 0.05;
  let fitsDepth = minZ <= maxZ + 0.05;
  const fitsHeight = !Number.isFinite(zone.clearance) || h <= zone.clearance + 0.08;

  const clampX = x => (fitsWidth ? clamp(x, minX, maxX) : (zb.minX + zb.maxX) / 2);
  const clampZ = z => (fitsDepth ? clamp(z, minZ, maxZ) : (zb.minZ + zb.maxZ) / 2);

  let x = clampX(targetXZ[0]);
  let z = clampZ(targetXZ[1]);

  if (options.grid) {
    x = clampX(Math.round(x * 2) / 2);
    z = clampZ(Math.round(z * 2) / 2);
  }

  const elev = clamp(options.elevation || 0, 0, Number.isFinite(zone.clearance) ? Math.max(0, zone.clearance - h) : 180);
  const maxElevation = Number.isFinite(zone.clearance) ? Math.max(0, zone.clearance - h) : 180;
  const y = round(zone.height + halfH + elev);

  const buildCandidate = (cx, cz) => ({
    ...item,
    position: [round(cx), y, round(cz)],
    supportId: elev > 0.5 ? null : zone.surfaceId,
    parentId: elev > 0.5 ? null : zone.parentId || null,
    pending: false,
    fixed: false,
    connection: null,
    connectionId: null,
    installation: null,
  });

  // Early check: if the item physically cannot fit in this zone's dimensions
  if (!fitsHeight) {
    const excess = round(h - zone.clearance);
    return {
      object: buildCandidate(x, z),
      valid: false,
      zone,
      elevation: 0,
      maxElevation: 0,
      reason: [`高度超出 ${excess} cm`, `Too tall by ${excess} cm`],
    };
  }
  if (!fitsWidth || !fitsDepth) {
    return {
      object: buildCandidate(x, z),
      valid: false,
      zone,
      elevation: round(elev),
      maxElevation: round(maxElevation),
      reason: ['尺寸超出该空间边界', 'Exceeds space dimensions'],
    };
  }

  // 2. Collect obstacles intersecting this item's vertical band [zone.height + elev, zone.height + elev + h]
  const yMin = zone.height + elev + 0.08;
  const yMax = zone.height + elev + h - 0.08;
  const obstacles = [];

  for (const part of spaceParts(design.cabinet).filter(p => p.obstacle)) {
    const b = solidBounds(part);
    if (b.max[1] > yMin && b.min[1] < yMax) obstacles.push(b);
  }

  for (const other of design.objects) {
    if (other.id === item.id || other.pending) continue;
    // Skip the container/object we are intentionally placing inside or on top of
    if (zone.ownerId && other.id === zone.ownerId) continue;
    for (const pb of partBounds(other)) {
      if (pb.max[1] > yMin && pb.min[1] < yMax) obstacles.push(pb);
    }
  }

  // 3. Fast 2D sliding collision resolution inside the zone
  const test = (cx, cz) => {
    const axMin = cx - halfW;
    const axMax = cx + halfW;
    const azMin = cz - halfD;
    const azMax = cz + halfD;
    return obstacles.filter(b => overlapsXZ(axMin, axMax, azMin, azMax, b));
  };

  let hits = test(x, z);
  if (hits.length) {
    // Generate minimal 2D push-out candidates along X and Z, keeping within zone bounds
    const candidates = [];
    const seen = new Set();
    const pushCand = (cx, cz) => {
      const rx = clampX(cx);
      const rz = clampZ(cz);
      const key = `${rx.toFixed(1)},${rz.toFixed(1)}`;
      if (seen.has(key)) return;
      seen.add(key);
      const distSq = (rx - x) ** 2 + (rz - z) ** 2;
      if (distSq <= 45 ** 2) candidates.push({x: rx, z: rz, distSq});
    };

    for (const b of hits) {
      pushCand(b.min[0] - halfW - 0.1, z);
      pushCand(b.max[0] + halfW + 0.1, z);
      pushCand(x, b.min[2] - halfD - 0.1);
      pushCand(x, b.max[2] + halfD + 0.1);
    }
    // Corner slide candidates for tight packing
    for (const b of hits.slice(0, 2)) {
      for (const sx of [b.min[0] - halfW - 0.1, b.max[0] + halfW + 0.1]) {
        for (const sz of [b.min[2] - halfD - 0.1, b.max[2] + halfD + 0.1]) {
          pushCand(sx, sz);
        }
      }
    }

    candidates.sort((a, b) => a.distSq - b.distSq);
    for (const c of candidates) {
      if (!test(c.x, c.z).length) {
        x = c.x;
        z = c.z;
        hits = [];
        break;
      }
    }
  }

  const candidate = buildCandidate(x, z);
  const issues = releaseIssues(candidate, design);
  const valid = hits.length === 0 && issues.length === 0;

  return {
    object: candidate,
    valid,
    zone,
    elevation: round(elev),
    maxElevation: round(maxElevation),
    reason: valid ? null : ['与同空间物体或结构重叠', 'Overlaps another object or structure'],
  };
}
