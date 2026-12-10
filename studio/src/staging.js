import {rotatedSize} from './rotation';

export const STAGING_FLOOR = -0.6;

/**
 * Bounded external staging area in front of the storage space.
 * Prevents items from flying into infinite space while giving ample room to organise.
 */
export function stagingBounds(c) {
  const halfW = Math.max(c.width / 2 + 55, 115);
  const minZ = c.depth / 2 + 1;
  const depth = Math.max(105, c.depth + 55);
  return {
    minX: -halfW,
    maxX: halfW,
    minZ,
    maxZ: minZ + depth,
    floor: STAGING_FLOOR,
  };
}

export const outsideTarget = (o, c) =>
  o.position[2] > c.depth / 2 + 0.5 || Math.abs(o.position[0]) > c.width / 2 + 0.5;

export function stageItem(o, d) {
  const size = rotatedSize(o);
  const sb = stagingBounds(d.cabinet);
  const pad = 6;
  const usableW = Math.max(size[0] + 4, sb.maxX - sb.minX - pad * 2);
  const cols = Math.max(1, Math.floor((usableW + 8) / (size[0] + 8)));
  const startX = sb.minX + pad + size[0] / 2;
  const startZ = sb.minZ + pad + size[2] / 2;
  const occupied = d.objects
    .filter(p => p.id !== o.id && !p.pending)
    .map(p => ({p: p.position, s: rotatedSize(p)}));

  for (let row = 0; row < 40; row++) {
    const z = startZ + row * (size[2] + 8);
    if (z + size[2] / 2 > sb.maxZ - 2 && row > 0) break;
    for (let col = 0; col < cols; col++) {
      const x = Math.min(sb.maxX - pad - size[0] / 2, startX + col * (size[0] + 8));
      const position = [x, STAGING_FLOOR + size[1] / 2 + 0.15, z];
      if (
        !occupied.some(b =>
          [0, 2].every(i => Math.abs(b.p[i] - position[i]) < (b.s[i] + size[i]) / 2 + 3.5)
        )
      ) {
        return {
          ...o,
          position,
          pending: false,
          supportId: 'staging-ground',
          parentId: null,
          connection: null,
          installation: null,
        };
      }
    }
  }
  // Fallback: place centered in staging area front if crowded
  return {
    ...o,
    position: [0, STAGING_FLOOR + size[1] / 2 + 0.15, Math.min(sb.maxZ - size[2] / 2 - 2, startZ)],
    pending: false,
    supportId: 'staging-ground',
    parentId: null,
    connection: null,
    installation: null,
  };
}
