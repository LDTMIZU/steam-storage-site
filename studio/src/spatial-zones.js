import * as THREE from 'three';
import {interior, bounds, surfaces, itemName} from './model';
import {spaceKind} from './spaces';
import {stagingBounds, STAGING_FLOOR} from './staging';
import {isBoxContainer, containerSurface} from './collision-shapes';
import {organiserSurfaces} from './organisers';

/**
 * Minimum |ray.dir · planeNormal| (~14 deg) for well-conditioned ray-plane intersection.
 * Below this threshold, sensitivity 1/sin^2(theta) explodes; we switch to grazing-safe projection.
 */
export const GRAZING_MIN_DOT = 0.24;
export const HYSTERESIS_PX = 4;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function inBounds2D(x, z, b, margin = 0) {
  return x >= b.minX - margin && x <= b.maxX + margin && z >= b.minZ - margin && z <= b.maxZ + margin;
}

function insideCabinetXZ(x, z, c) {
  return Math.abs(x) <= c.width / 2 + 1 && Math.abs(z) <= c.depth / 2 + 1;
}

/**
 * Layer 1: ZoneRegistry
 * Compiles the current design into a bounded, semantically-labeled list of PlacementZones.
 */
export function buildZoneRegistry(design, excludeId = null) {
  const c = design.cabinet;
  const kind = spaceKind(c);
  const a = interior(c);
  const zones = [];

  // 1. Bounded External Staging Zone
  const sb = stagingBounds(c);
  zones.push({
    id: 'external:staging',
    kind: 'external',
    scope: 'external',
    name: ['外部 · 待收纳区', 'External · Staging area'],
    surfaceId: 'staging-ground',
    parentId: null,
    height: STAGING_FLOOR,
    clearance: Infinity,
    bounds: {minX: sb.minX, maxX: sb.maxX, minZ: sb.minZ, maxZ: sb.maxZ},
    openEdges: {left: false, right: false, back: false, front: false},
    priority: 1,
  });

  // 2. Internal Compartments (sub-spaces of the storage unit)
  if (kind === 'desktop') {
    zones.push({
      id: 'compartment:base',
      kind: 'compartment',
      scope: 'internal',
      name: ['桌面空间', 'Desktop surface'],
      surfaceId: 'base',
      parentId: null,
      height: a.min[1],
      clearance: c.clearance || 90,
      bounds: {minX: a.min[0], maxX: a.max[0], minZ: a.min[2], maxZ: a.max[2]},
      openEdges: {left: true, right: true, back: true, front: true},
      priority: 2,
    });
  } else if (kind !== 'wall') {
    const sortedShelves = [...design.shelves].sort((s1, s2) => s1.height - s2.height);
    const closedFront = ['drawer', 'customContainer'].includes(kind);
    const hasTop = ['cabinet', 'closedCabinet'].includes(kind);
    const topLimit = hasTop ? a.max[1] : Infinity;

    const levels = [
      {
        key: 'base',
        surfaceId: 'base',
        height: a.min[1],
        ceiling: sortedShelves.length ? sortedShelves[0].height - c.thickness / 2 : topLimit,
        labelZh: sortedShelves.length ? '柜内 · 第 1 层（底板）' : '空间内部',
        labelEn: sortedShelves.length ? 'Inside · Level 1 (Base)' : 'Inside space',
      },
      ...sortedShelves.map((s, idx) => ({
        key: s.id,
        surfaceId: s.id,
        height: s.height + c.thickness / 2,
        ceiling: idx + 1 < sortedShelves.length ? sortedShelves[idx + 1].height - c.thickness / 2 : topLimit,
        labelZh: `柜内 · 第 ${idx + 2} 层（${itemName(s, false)}）`,
        labelEn: `Inside · Level ${idx + 2} (${itemName(s, true)})`,
      })),
    ];

    const isCubby = c.preset === 'cubby';
    const halfT = c.thickness / 2;

    for (const lv of levels) {
      const clearance = Number.isFinite(lv.ceiling) ? Math.max(0, lv.ceiling - lv.height) : Infinity;
      if (isCubby) {
        // Split into left and right sub-compartments around center divider at x = 0
        zones.push({
          id: `compartment:${lv.key}:L`,
          kind: 'compartment',
          scope: 'internal',
          name: [`${lv.labelZh} · 左格`, `${lv.labelEn} · Left`],
          surfaceId: lv.surfaceId,
          parentId: null,
          height: lv.height,
          clearance,
          bounds: {minX: a.min[0], maxX: -halfT, minZ: a.min[2], maxZ: a.max[2]},
          openEdges: {left: false, right: false, back: false, front: !closedFront},
          priority: 2,
        });
        zones.push({
          id: `compartment:${lv.key}:R`,
          kind: 'compartment',
          scope: 'internal',
          name: [`${lv.labelZh} · 右格`, `${lv.labelEn} · Right`],
          surfaceId: lv.surfaceId,
          parentId: null,
          height: lv.height,
          clearance,
          bounds: {minX: halfT, maxX: a.max[0], minZ: a.min[2], maxZ: a.max[2]},
          openEdges: {left: false, right: false, back: false, front: !closedFront},
          priority: 2,
        });
      } else {
        zones.push({
          id: `compartment:${lv.key}`,
          kind: 'compartment',
          scope: 'internal',
          name: [lv.labelZh, lv.labelEn],
          surfaceId: lv.surfaceId,
          parentId: null,
          height: lv.height,
          clearance,
          bounds: {minX: a.min[0], maxX: a.max[0], minZ: a.min[2], maxZ: a.max[2]},
          openEdges: {left: false, right: false, back: false, front: !closedFront},
          priority: 2,
        });
      }
    }
  }

  // Helper to compute remaining ceiling clearance at a given (x, y, z)
  const ceilingAbove = (x, y, z) => {
    if (!insideCabinetXZ(x, z, c)) return Infinity;
    const comp = zones.find(
      z0 =>
        z0.kind === 'compartment' &&
        inBounds2D(x, z, z0.bounds, 0.5) &&
        y >= z0.height - 0.5 &&
        (!Number.isFinite(z0.clearance) || y <= z0.height + z0.clearance + 0.5)
    );
    if (!comp || !Number.isFinite(comp.clearance)) return Infinity;
    return Math.max(0, comp.height + comp.clearance - y);
  };

  // 3. Nested Container Interiors & Stackable Tops
  const existingSurfaces = surfaces(design, excludeId);
  const objectsById = new Map(design.objects.map(o => [o.id, o]));

  for (const s of existingSurfaces) {
    if (s.id === 'staging-ground' || s.id === 'base' || design.shelves.some(sh => sh.id === s.id)) {
      continue;
    }
    const ownerId = s.id.split(':')[0];
    const owner = objectsById.get(ownerId);
    if (!owner || owner.id === excludeId || owner.pending) continue;

    const isOrg = organiserSurfaces(owner).length > 0;
    const isContainer = isOrg || !!containerSurface(owner);
    const cx = (s.min[0] + s.max[0]) / 2;
    const cz = (s.min[2] + s.max[2]) / 2;
    const inCab = insideCabinetXZ(cx, cz, c);
    const scope = inCab ? 'internal' : 'external';
    const scopePrefixZh = inCab ? '柜内 · ' : '外部 · ';
    const scopePrefixEn = inCab ? 'Inside · ' : 'External · ';

    const ownerZh = itemName(owner, false);
    const ownerEn = itemName(owner, true);

    zones.push({
      id: `${isContainer ? 'container' : 'stack'}:${s.id}`,
      kind: isContainer ? 'container' : 'stack',
      scope,
      name: isContainer
        ? [`${scopePrefixZh}${ownerZh} 内部`, `${scopePrefixEn}In ${ownerEn}`]
        : [`${scopePrefixZh}${ownerZh} 顶面`, `${scopePrefixEn}On ${ownerEn}`],
      surfaceId: s.id,
      parentId: isBoxContainer(owner) ? owner.id : null,
      ownerId: owner.id,
      height: s.height,
      clearance: ceilingAbove(cx, s.height, cz),
      bounds: {minX: s.min[0], maxX: s.max[0], minZ: s.min[2], maxZ: s.max[2]},
      openEdges: isContainer
        ? {left: false, right: false, back: false, front: false}
        : {left: true, right: true, back: true, front: true},
      priority: isContainer ? 4 : 3,
    });
  }

  return zones;
}

/**
 * Find the current zone an object belongs to based on its current position / supportId.
 */
export function detectCurrentZone(item, zones) {
  if (!item?.position || !zones.length) return zones[0] || null;
  const b = bounds(item);
  const footY = b.min[1];
  const [x, , z] = item.position;

  // Prefer exact supportId match with matching bounds
  if (item.supportId) {
    const exact = zones.find(
      z0 => z0.surfaceId === item.supportId && inBounds2D(x, z, z0.bounds, 2) && Math.abs(z0.height - footY) < 4
    );
    if (exact) return exact;
  }

  // Otherwise pick the highest-priority zone whose bounds contain (x, z) and closest in height
  const containing = zones
    .filter(z0 => inBounds2D(x, z, z0.bounds, 2))
    .sort((a, b0) => {
      const dyA = Math.abs(a.height - footY);
      const dyB = Math.abs(b0.height - footY);
      if (Math.abs(dyA - dyB) > 2.5) return dyA - dyB;
      return b0.priority - a.priority;
    });
  if (containing.length) return containing[0];

  // Fallback to nearest zone center
  return [...zones].sort((a, b0) => {
    const ax = clamp(x, a.bounds.minX, a.bounds.maxX);
    const az = clamp(z, a.bounds.minZ, a.bounds.maxZ);
    const bx = clamp(x, b0.bounds.minX, b0.bounds.maxX);
    const bz = clamp(z, b0.bounds.minZ, b0.bounds.maxZ);
    const da = (ax - x) ** 2 + (az - z) ** 2 + (a.height - footY) ** 2;
    const db = (bx - x) ** 2 + (bz - z) ** 2 + (b0.height - footY) ** 2;
    return da - db;
  })[0];
}

/**
 * Layer 2: PointerResolver (Grazing-Safe, Bounded 2D -> 3D Zone Resolver)
 *
 * Maps a 2D pointer ray to (zone, targetXZ) with guaranteed bounded sensitivity:
 * - Never extrapolates onto unbounded planes at grazing angles.
 * - Uses bounded ray-zone intersection when well-conditioned (|ray.dir.y| >= GRAZING_MIN_DOT).
 * - Smoothly falls back to camera-aligned screen-space delta when viewing nearly edge-on.
 */
export function resolvePointerToZone({
  ray,
  camera,
  orbitTarget,
  zones,
  dragState,
  pointerXY,
  canvasHeight,
}) {
  if (!zones.length) return null;

  const currentZone =
    zones.find(z => z.id === dragState.activeZoneId) || zones[0];
  const rayDir = ray.direction;
  const absDotY = Math.abs(rayDir.y);

  // --- Path A: Well-conditioned view (non-grazing) -> Bounded Surface Raycast ---
  if (absDotY >= GRAZING_MIN_DOT) {
    const hits = [];
    const hitPoint = new THREE.Vector3();

    for (const z of zones) {
      // Intersect ray with horizontal plane y = z.height
      const t = (z.height - ray.origin.y) / rayDir.y;
      if (t <= 0) continue;
      hitPoint.copy(ray.origin).addScaledVector(rayDir, t);

      // Bounded check (slight 2cm margin for easy edge entry)
      const margin = z.kind === 'external' ? 0 : 2;
      if (inBounds2D(hitPoint.x, hitPoint.z, z.bounds, margin)) {
        hits.push({
          zone: z,
          t,
          x: clamp(hitPoint.x, z.bounds.minX, z.bounds.maxX),
          z: clamp(hitPoint.z, z.bounds.minZ, z.bounds.maxZ),
        });
      }
    }

    if (hits.length) {
      // Sort hits: closer to camera wins, except nested containers/stacks sitting closely on top of a compartment win over their parent shelf
      hits.sort((a, b) => {
        const dt = a.t - b.t;
        if (Math.abs(dt) < 18 && a.zone.priority !== b.zone.priority) {
          return b.zone.priority - a.zone.priority;
        }
        return dt;
      });

      const best = hits[0];
      const switching = best.zone.id !== currentZone.id;

      // Apply hysteresis to avoid rapid flickering at zone borders
      if (switching) {
        if (dragState.pendingZoneId !== best.zone.id) {
          dragState.pendingZoneId = best.zone.id;
          dragState.pendingZoneStart = [...pointerXY];
          // Keep current zone momentarily if pointer barely crossed the edge
          const curHit = hits.find(h => h.zone.id === currentZone.id);
          if (curHit) {
            return {
              zone: currentZone,
              x: curHit.x + dragState.grabOffset[0],
              z: curHit.z + dragState.grabOffset[1],
              switched: false,
            };
          }
        } else {
          const moved = Math.hypot(
            pointerXY[0] - dragState.pendingZoneStart[0],
            pointerXY[1] - dragState.pendingZoneStart[1]
          );
          if (moved < HYSTERESIS_PX) {
            const curHit = hits.find(h => h.zone.id === currentZone.id);
            if (curHit) {
              return {
                zone: currentZone,
                x: curHit.x + dragState.grabOffset[0],
                z: curHit.z + dragState.grabOffset[1],
                switched: false,
              };
            }
          }
        }
        // Confirmed zone switch: reset grabOffset so object centers naturally under cursor
        dragState.activeZoneId = best.zone.id;
        dragState.pendingZoneId = null;
        dragState.grabOffset = [0, 0];
        dragState.lastPointer = [...pointerXY];
        dragState.lastXZ = [best.x, best.z];
        return {zone: best.zone, x: best.x, z: best.z, switched: true};
      }

      // Same zone: preserve initial grab offset smoothly
      dragState.pendingZoneId = null;
      const targetX = best.x + dragState.grabOffset[0];
      const targetZ = best.z + dragState.grabOffset[1];
      dragState.lastPointer = [...pointerXY];
      dragState.lastXZ = [targetX, targetZ];
      return {zone: currentZone, x: targetX, z: targetZ, switched: false};
    }

    // Ray missed all bounded zones (e.g. pointed at background sky):
    // Clamp safely onto current zone's plane if ray goes downward, otherwise freeze at lastXZ
    const tCur = (currentZone.height - ray.origin.y) / rayDir.y;
    if (tCur > 0 && tCur < 4000) {
      const p = ray.origin.clone().addScaledVector(rayDir, tCur);
      const cx = clamp(p.x + dragState.grabOffset[0], currentZone.bounds.minX, currentZone.bounds.maxX);
      const cz = clamp(p.z + dragState.grabOffset[1], currentZone.bounds.minZ, currentZone.bounds.maxZ);
      dragState.lastPointer = [...pointerXY];
      dragState.lastXZ = [cx, cz];
      return {zone: currentZone, x: cx, z: cz, switched: false};
    }
    return {
      zone: currentZone,
      x: dragState.lastXZ[0],
      z: dragState.lastXZ[1],
      switched: false,
    };
  }

  // --- Path B: Grazing / Edge-on View (Front, Side, or Low Perspective) ---
  // Never divide by near-zero dot(ray, normal)! Use bounded screen-space delta + vertical zone switching.
  const dx = pointerXY[0] - dragState.lastPointer[0];
  const dy = pointerXY[1] - dragState.lastPointer[1];
  dragState.lastPointer = [...pointerXY];

  // Compute world units per CSS pixel at target distance (1:1 visual tracking)
  let unitsPerPx = 0.25;
  if (camera.isOrthographicCamera) {
    const visibleHeight = (camera.top - camera.bottom) / camera.zoom;
    unitsPerPx = visibleHeight / Math.max(1, canvasHeight);
  } else {
    const dist = camera.position.distanceTo(orbitTarget);
    const visibleHeight = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    unitsPerPx = visibleHeight / Math.max(1, canvasHeight);
  }

  // Project horizontal drag onto camera's screen-right vector flattened to XZ
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  right.y = 0;
  if (right.lengthSq() < 1e-4) right.set(1, 0, 0);
  right.normalize();

  let nextX = dragState.lastXZ[0] + right.x * dx * unitsPerPx;
  let nextZ = dragState.lastXZ[1] + right.z * dx * unitsPerPx;

  // In front/side edge-on views, vertical mouse motion selects among vertically stacked compartments
  let activeZone = currentZone;
  let switched = false;
  const viewPlaneNormal = camera.getWorldDirection(new THREE.Vector3()).negate();
  const refPoint = new THREE.Vector3(nextX, currentZone.height, nextZ);
  const viewPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(viewPlaneNormal, refPoint);
  const viewHit = ray.intersectPlane(viewPlane, new THREE.Vector3());

  if (viewHit) {
    // Check if pointer vertically moved closer to another compartment/zone
    const candidates = zones
      .filter(z => z.kind === 'compartment' || z.kind === 'external')
      .filter(z => Math.abs(z.height - viewHit.y) < 35);
    if (candidates.length) {
      candidates.sort((a, b) => Math.abs(a.height - viewHit.y) - Math.abs(b.height - viewHit.y));
      const nearest = candidates[0];
      if (nearest.id !== currentZone.id && Math.abs(nearest.height - viewHit.y) + 4 < Math.abs(currentZone.height - viewHit.y)) {
        activeZone = nearest;
        switched = true;
        dragState.activeZoneId = nearest.id;
      }
    }
  }

  // Clamp strictly within the active bounded zone so item can never fly away
  nextX = clamp(nextX, activeZone.bounds.minX, activeZone.bounds.maxX);
  nextZ = clamp(nextZ, activeZone.bounds.minZ, activeZone.bounds.maxZ);
  dragState.lastXZ = [nextX, nextZ];

  return {zone: activeZone, x: nextX, z: nextZ, switched};
}
