// Seeded random numbers for Turkey Run: every run and every screenshot
// state can be replayed from one integer seed, so the four judged
// screenshots are deterministic and the game never needs Math.random.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    // Float in [0, 1).
    float() {
      return next();
    },
    // Integer in [min, max].
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    // Float in [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
    // Pick one item from an array.
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
    // True with probability p (0..1).
    chance(p) {
      return next() < p;
    },
  };
}
