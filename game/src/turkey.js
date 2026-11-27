// The player: one very determined turkey. Physics live here and nowhere
// else — run speed, jump arc, slide, dash and hiding are all properties
// of the bird, so the farmer, the hazards and the renderer can all read
// the same truth. The turkey runs on its own (an escape waits for no
// bird); the player steers speed, jumps, slides, dashes and hides.

export const GROUND_Y = 600;
export const TURKEY_X_MIN = 90;
export const TURKEY_X_MAX = 760;

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 300; // Screen position; the world scrolls past.
    this.y = 0; // Height above the ground, in pixels.
    this.vy = 0;
    this.grounded = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.invulnTimer = 0;
    this.featherTimer = 0; // Golden-feather speed + invulnerability.
    this.stumbleTimer = 0;
    this.runPhase = 0; // Leg animation clock.
    this.facing = 1;
    this.alive = true;
  }

  get speedBoost() {
    return this.featherTimer > 0 ? 1.45 : 1;
  }

  get invulnerable() {
    return this.invulnTimer > 0 || this.featherTimer > 0;
  }

  get isDashing() {
    return this.dashTimer > 0;
  }

  // Collision box, shrinking while sliding or hiding.
  get bounds() {
    if (this.hidden) return { x: this.x - 26, y: GROUND_Y - 26, w: 52, h: 26 };
    if (this.sliding) return { x: this.x - 30, y: GROUND_Y - 34, w: 60, h: 34 };
    return { x: this.x - 26, y: GROUND_Y - 62 - this.y, w: 52, h: 62 };
  }

  get feetY() {
    return GROUND_Y - this.y;
  }

  update(dt, input, worldSpeed) {
    if (!this.alive) return;
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.featherTimer = Math.max(0, this.featherTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);

    // Steering: left slows the escape, right pushes ahead. The bird
    // never stops — slowing down is how the farmer catches up.
    const steer = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
    const base = 150;
    const stumble = this.stumbleTimer > 0 ? 0.45 : 1;
    const dash = this.isDashing ? 2.1 : 1;
    this.x += (base * steer * this.speedBoost * stumble * dash) * dt;
    this.x = Math.max(TURKEY_X_MIN, Math.min(TURKEY_X_MAX, this.x));

    // Jump: only from the ground, with a forgiving arc.
    if (input.consume('jump') && this.grounded && !this.sliding) {
      this.vy = 760;
      this.grounded = false;
      this.y = 1;
      input.audio.jump();
    }
    // Slide: low profile under rolling pins and knives; ends on its own.
    if (input.held.slide && this.grounded && !this.sliding) {
      this.sliding = true;
      this.slideTimer = 0.55;
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0 || !input.held.slide) this.sliding = false;
    }
    // Dash: a burst of speed on a short cooldown.
    if (input.consume('dash') && this.dashCooldown <= 0 && !this.isDashing) {
      this.dashTimer = 0.32;
      this.dashCooldown = 1.6;
      input.audio.noise(0.18, 0.25, 1800, 'bandpass');
    }
    if (this.dashTimer > 0) this.dashTimer -= dt;

    // Hide: only works tucked against a haystack or bush, handled by
    // the world; here it just counts the timer down.
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
    }

    // Gravity.
    if (!this.grounded) {
      this.vy -= 2350 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
        input.audio.land();
      }
    }

    // Run cycle drives the leg animation and the footstep ticks.
    const moving = worldSpeed * this.speedBoost * stumble * dash;
    this.runPhase += dt * (moving / 28);
    if (this.grounded && Math.floor(this.runPhase * 2) !== Math.floor((this.runPhase - dt * (moving / 28)) * 2)) {
      input.audio.footstep();
    }
  }

  // Called when a hazard connects: lose a life, stagger, briefly safe.
  stumble() {
    if (this.invulnerable) return false;
    this.stumbleTimer = 0.7;
    this.invulnTimer = 1.4;
    this.sliding = false;
    return true;
  }

  hide(seconds) {
    this.hidden = true;
    this.hideTimer = seconds;
  }

  eatPie() {
    this.invulnTimer = Math.max(this.invulnTimer, 0.8);
  }
}
