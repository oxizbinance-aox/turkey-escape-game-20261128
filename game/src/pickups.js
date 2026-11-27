// Pickups: the rewards that make the risk worth it. Corn is score,
// the golden feather is a burst of speed with brief invulnerability,
// and a slice of pumpkin pie puts one heart back. All three bob gently
// so the eye catches them, and all three are collected by touch.

import { GROUND_Y } from './turkey.js';

export class Corn {
  constructor(worldX, heightAboveGround) {
    this.kind = 'corn';
    this.worldX = worldX;
    this.baseY = GROUND_Y - (heightAboveGround || 46);
    this.y = this.baseY;
    this.w = 26;
    this.h = 34;
    this.bob = (worldX % 628) / 100; // Deterministic phase from position.
    this.value = 50;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
  update(dt) {
    this.bob += dt * 4;
    this.y = this.baseY + Math.sin(this.bob) * 5;
  }
}

export class GoldenFeather {
  constructor(worldX) {
    this.kind = 'feather';
    this.worldX = worldX;
    this.baseY = GROUND_Y - 120;
    this.y = this.baseY;
    this.w = 30;
    this.h = 40;
    this.bob = 0;
    this.duration = 3; // Seconds of speed + invulnerability.
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
  update(dt) {
    this.bob += dt * 5;
    this.y = this.baseY + Math.sin(this.bob) * 8;
  }
}

export class PieSlice {
  constructor(worldX) {
    this.kind = 'pie';
    this.worldX = worldX;
    this.baseY = GROUND_Y - 46;
    this.y = this.baseY;
    this.w = 34;
    this.h = 26;
    this.bob = 0;
  }
  get bounds() {
    return { x: this.worldX - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
  update(dt) {
    this.bob += dt * 3;
    this.y = this.baseY + Math.sin(this.bob) * 4;
  }
}
