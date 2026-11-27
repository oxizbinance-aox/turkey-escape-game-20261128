// The three stages of the escape, each with its own look, its own
// hazards and its own pace. Distance is measured in metres; the world
// scrolls at a fixed pixels-per-metre so a stage's length in metres is
// its length on screen. Difficulty ramps inside every stage: hazards
// come closer together and knives fly more often the further in you get.

export const PX_PER_METRE = 14;
export const TOTAL_DISTANCE_M = 3000;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'STAGE 1 — THE FARMYARD',
    startM: 0,
    endM: 1200,
    skyTop: '#f7b267',
    skyBottom: '#f4845f',
    ground: '#8a5a2b',
    grass: '#7fae4c',
    scrollSpeed: 260,
    // Spawn gaps in metres between hazards; they shrink as you run.
    gapMin: 26,
    gapMax: 46,
    knifeEveryM: 190,
    cornEveryM: 55,
    haystackEveryM: 320,
    table: ['fence', 'fence', 'pumpkin', 'fence', 'pumpkin'],
  },
  {
    id: 'barnyard',
    name: 'STAGE 2 — THE BARNYARD',
    startM: 1200,
    endM: 2200,
    skyTop: '#e76f51',
    skyBottom: '#c1443c',
    ground: '#6e4520',
    grass: '#5d8a3c',
    scrollSpeed: 310,
    gapMin: 20,
    gapMax: 38,
    knifeEveryM: 130,
    cornEveryM: 48,
    haystackEveryM: 380,
    table: ['fence', 'pumpkin', 'fence', 'pumpkin', 'pumpkin', 'fence'],
  },
  {
    id: 'kitchen',
    name: 'STAGE 3 — THE KITCHEN',
    startM: 2200,
    endM: 3000,
    skyTop: '#3d348b',
    skyBottom: '#191325',
    ground: '#2b2b3a',
    grass: '#3a3a4d',
    scrollSpeed: 360,
    gapMin: 16,
    gapMax: 30,
    knifeEveryM: 90,
    cornEveryM: 42,
    haystackEveryM: 99999, // No hay to hide in once you are indoors.
    table: ['pin', 'fence', 'pin', 'pumpkin', 'oven', 'pin'],
  },
];

export function stageAt(distanceM) {
  for (const s of STAGES) {
    if (distanceM < s.endM) return s;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexAt(distanceM) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distanceM < STAGES[i].endM) return i;
  }
  return STAGES.length - 1;
}

// 0..1 progress inside the current stage — the difficulty ramp.
export function stageProgress(distanceM) {
  const s = stageAt(distanceM);
  return Math.max(0, Math.min(1, (distanceM - s.startM) / (s.endM - s.startM)));
}

// Hazard gap for the next spawn, shrinking with stage progress.
export function nextGapM(stage, progress, rng) {
  const span = stage.gapMax - stage.gapMin;
  const gap = stage.gapMax - span * progress;
  return gap * rng.range(0.8, 1.25);
}

export function distanceToFreedomM(distanceM) {
  return Math.max(0, TOTAL_DISTANCE_M - distanceM);
}
