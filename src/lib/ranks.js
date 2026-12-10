export const RANKS = [
  { name: "Desert Scout", min: 0, label: "Desert Scout" },
  { name: "Coastline Guardian", min: 200, label: "Coastline Guardian" },
  { name: "Al Dhafra Champion", min: 500, label: "Al Dhafra Champion" },
];

export function getRank(points = 0) {
  const safe = Number(points) || 0;
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (safe >= rank.min) index = i;
  });
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const span = next ? next.min - current.min : 0;
  const progress = next ? Math.min(100, Math.round(((safe - current.min) / span) * 100)) : 100;
  return {
    name: current.name,
    index,
    next: next ? next.name : null,
    pointsToNext: next ? Math.max(0, next.min - safe) : 0,
    progress,
  };
}

export const POINTS = {
  checkout: 50,
  hotspot: 20,
  clear: 100,
};