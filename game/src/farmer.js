// The farmer: the reason to run. He chases from behind, and his distance
// from the turkey IS the danger meter — stumble or slow down and he
// closes in; dash, grab corn and keep moving and he falls back. At a
// haystack he stops to search; at a stage gate he corners the bird.
// Touching him ends the run: CAUGHT.

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = -140; // Screen position, off the left edge at the start.
    this.y = 0;
    this.vy = 0;
    this.grounded = true;
    this.state = 'chase'; // chase | search | corner
    this.stateTimer = 0;
    this.runPhase = 0;
    this.searchingAt = null;
    this.shoutCooldown = 0;
  }

  // How close he is, 0 (far behind) to 1 (on top of the turkey).
  dangerFromGap(gapPx) {
    return Math.max(0, Math.min(1, 1 - gapPx / 420));
  }

  update(dt, turkey, danger, audio, rng) {
    this.shoutCooldown = Math.max(0, this.shoutCooldown - dt);
    const gap = turkey.x - this.x;

    if (this.state === 'search') {
      // Rooting through a haystack: he stops, the danger meter drains.
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'chase';
        this.searchingAt = null;
      }
      this.runPhase += dt * 2;
      return;
    }

    if (this.state === 'corner') {
      // Stage gate: he plants himself ahead of the exit and waits.
      this.stateTimer -= dt;
      const target = turkey.x + 260;
      this.x += (target - this.x) * Math.min(1, dt * 2.2);
      if (this.stateTimer <= 0) this.state = 'chase';
      this.runPhase += dt * 3;
      return;
    }

    // Chase: the gap to the turkey IS the danger meter. The gap eases
    // towards its danger target, so the farmer visibly gains when the
    // run goes badly and falls back when the turkey runs clean.
    const targetGap = 420 - danger * 380;
    const newGap = gap + (targetGap - gap) * Math.min(1, dt * 1.4);
    this.x = turkey.x - newGap;
    this.runPhase += dt * (6 + danger * 10);

    // He jumps the same fences the turkey does, a beat later.
    if (this.grounded && gap < 260 && gap > 60 && rng && rng.chance(dt * 2)) {
      this.vy = 640;
      this.grounded = false;
    }
    if (!this.grounded) {
      this.vy -= 2200 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
      }
    }

    if (danger > 0.72 && this.shoutCooldown <= 0) {
      audio.farmerShout();
      this.shoutCooldown = 2.4;
    }
  }

  startSearch(haystackX, seconds) {
    this.state = 'search';
    this.stateTimer = seconds;
    this.searchingAt = haystackX;
    this.x = haystackX - 70;
  }

  startCorner(seconds) {
    this.state = 'corner';
    this.stateTimer = seconds;
  }

  get bounds() {
    return { x: this.x - 24, y: 600 - 84 - this.y, w: 48, h: 84 };
  }
}
