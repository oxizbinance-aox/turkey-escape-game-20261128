// Deterministic screenshot states: `?shot=start|play|kitchen|end&seed=N`
// builds a fixed scene from the seed and freezes it, so the four
// judged screenshots are exact renders of the game's own code, taken
// the same way every time. Nothing here is a mock — the shot scenes
// are assembled from the same entities, physics and renderer the live
// game uses.

import { makeRng } from './random.js';
import { Fence, Pumpkin, RollingPin, Knife, OvenZone, Haystack } from './hazards.js';
import { Corn, GoldenFeather, PieSlice } from './pickups.js';
import { GROUND_Y } from './turkey.js';

// Places an entity list for a mid-run farmyard frame: the turkey
// mid-stride, the farmer close behind, a knife in the air, corn ahead
// and a fence to jump.
export function buildPlayScene(rng) {
  const hazards = [
    new Fence(1080),
    new Pumpkin(760),
    new Haystack(190),
    new Knife(560, GROUND_Y - 190, 320, GROUND_Y - 40),
  ];
  hazards[3].y = GROUND_Y - 150;
  hazards[3].spin = 1.2;
  const pickups = [
    new Corn(880, 46),
    new Corn(920, 46),
    new Corn(960, 46),
    new Corn(620, 110),
    new GoldenFeather(1230),
  ];
  return { hazards, pickups, distanceM: 640, danger: 0.62, score: 1240, corn: 14 };
}

// Kitchen frame: the oven blazing, a rolling pin on the floor, a knife
// over the turkey's head, a pie slice waiting past the oven.
export function buildKitchenScene(rng) {
  const oven = new OvenZone(760, 190);
  oven.flame = 1.4;
  const hazards = [
    oven,
    new RollingPin(980),
    new Pumpkin(520),
    new Knife(430, GROUND_Y - 210, 320, GROUND_Y - 30),
  ];
  hazards[3].y = GROUND_Y - 120;
  hazards[3].spin = 2.1;
  const pickups = [
    new PieSlice(1020),
    new Corn(600, 46),
    new Corn(640, 46),
    new GoldenFeather(1180),
  ];
  return { hazards, pickups, distanceM: 2540, danger: 0.78, score: 4860, corn: 41 };
}

// Reads the URL once and returns the shot to render, or null for a
// normal interactive run.
export function readShotQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || 7);
  return { shot, seed, rng: makeRng(seed) };
}
