import measures from '../data/artworkFit.generated.json';

const byId: Record<string, number[]> = measures;

// All positions are fractions of the same square in the UI and both PNGs.
// Center the visible mass, including the artwork's offset inside its transparent canvas.
export function artworkFit(id: number, thumbnail: boolean) {
  const [cx, cy, large, small] = byId[id] ?? [0.5, 0.5, 1, 1];
  const scale = thumbnail ? small : large;
  return { left: 0.5 - cx * scale, top: 0.5 - cy * scale, scale };
}
