// Hazards: everything that can end the escape. Each kind has one job —
// a fence blocks the ground, a pumpkin blocks the air low, a knife
// flies at the bird, a rolling pin rolls along the floor, and the oven
// is a hot zone that hurts while the turkey stands in it. All of them
// scroll with the world and are removed once they pass the left edge.

import { GROUND_Y } from './turkey.js';

export class Fence {
  constructor(worldX) {
    this.kind = 'fence';
    this.worldX = worldX;
    this.w = 46;
    this.h = 74;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: GROUND_Y - this.h, w: this.w, h: this.h };
  }
  update() {}
}

export class Pumpkin {
  constructor(worldX) {
    this.kind = 'pumpkin';
    this.worldX = worldX;
    this.w = 52;
    this.h = 44;
    this.wobble = 0;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: GROUND_Y - this.h, w: this.w, h: this.h };
  }
  update(dt) {
    this.wobble += dt * 3;
  }
}

export class RollingPin {
  constructor(worldX) {
    this.kind = 'pin';
    this.worldX = worldX;
    this.w = 64;
    this.h = 22;
    this.roll = 0;
    this.speed = 190; // Rolls left, towards the turkey.
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: GROUND_Y - this.h, w: this.w, h: this.h };
  }
  update(dt, scrollSpeed) {
    this.worldX -= (this.speed + scrollSpeed) * dt;
    this.roll += dt * 9;
  }
}

export class Knife {
  constructor(worldX, fromY, targetX, targetY) {
    this.kind = 'knife';
    this.worldX = worldX;
    this.y = fromY;
    this.w = 34;
    this.h = 10;
    // A thrown knife arcs towards where the turkey was standing.
    // Screen y grows downward, so gravity adds to vy each frame.
    const dx = targetX - worldX;
    const flightTime = Math.max(0.45, Math.abs(dx) / 620);
    this.vx = dx / flightTime;
    this.vy = (targetY - fromY - 0.5 * 1500 * flightTime * flightTime) / flightTime;
    this.spin = 0;
    this.dead = false;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
  update(dt) {
    this.worldX += this.vx * dt;
    this.vy += 1500 * dt;
    this.y += this.vy * dt;
    this.spin += dt * 14;
    if (this.y > GROUND_Y + 40) this.dead = true;
  }
}

export class OvenZone {
  constructor(worldX, width) {
    this.kind = 'oven';
    this.worldX = worldX;
    this.w = width;
    this.h = 150;
    this.burnTimer = 0;
    this.flame = 0;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: GROUND_Y - this.h, w: this.w, h: this.h };
  }
  update(dt) {
    this.flame += dt * 8;
  }
  // Returns true on the frame the heat bites (once per 0.6s inside).
  bites(dt, turkeyInside) {
    if (!turkeyInside) {
      this.burnTimer = 0;
      return false;
    }
    this.burnTimer += dt;
    if (this.burnTimer >= 0.6) {
      this.burnTimer = 0;
      return true;
    }
    return false;
  }
}

export class Haystack {
  constructor(worldX) {
    this.kind = 'haystack';
    this.worldX = worldX;
    this.w = 110;
    this.h = 86;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: GROUND_Y - this.h, w: this.w, h: this.h };
  }
  update() {}
}

// One AABB overlap test shared by every collision in the game.
export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
