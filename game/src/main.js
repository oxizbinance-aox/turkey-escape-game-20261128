// Turkey Run — the game itself: a state machine (title, play, caught,
// escaped) around one loop. The world scrolls left at the stage's pace
// while the turkey steers inside a band of the screen; distance, score,
// danger and lives are all updated here, and every collision, spawn
// and stage change runs through this file.

import { Turkey, GROUND_Y } from './turkey.js';
import { Farmer } from './farmer.js';
import { Fence, Pumpkin, RollingPin, Knife, OvenZone, Haystack, overlaps } from './hazards.js';
import { Corn, GoldenFeather, PieSlice } from './pickups.js';
import {
  STAGES, stageAt, stageIndexAt, stageProgress, nextGapM,
  distanceToFreedomM, PX_PER_METRE, TOTAL_DISTANCE_M,
} from './stages.js';
import { makeRng } from './random.js';
import { AudioEngine } from './audio.js';
import { Controls } from './controls.js';
import {
  drawSky, drawParallax, drawGround, drawTurkey, drawFarmer,
  drawHazard, drawPickup, drawHUD, drawTitle, drawCaught,
  drawEscaped, drawFreedomGate,
} from './render.js';
import { readShotQuery, buildPlayScene, buildKitchenScene } from './shots.js';

const W = 1280;
const H = 720;
const BEST_KEY = 'turkey-run-best-m';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = new AudioEngine();
    this.controls = new Controls(canvas, () => this.audio.unlock());
    this.rng = makeRng((Date.now() % 2147483647) || 7);
    this.mode = 'title';
    this.frozen = false; // Screenshot mode: render, never advance.
    this.time = 0;
    this.scrollX = 0;
    this.best = this.loadBest();
    this.reset();
    this.shot = readShotQuery();
    if (this.shot) this.setupShot(this.shot);
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // Private mode or a sandbox without storage: best is session-only.
    }
  }

  reset() {
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.hazards = [];
    this.pickups = [];
    this.distanceM = 0;
    this.score = 0;
    this.lives = 3;
    this.cornCount = 0;
    this.danger = 0.12;
    this.stageIndex = 0;
    this.banner = STAGES[0].name;
    this.bannerTimer = 2.6;
    this.toast = '';
    this.toastTimer = 0;
    this.runTime = 0;
    this.nextHazardM = 24;
    this.nextCornM = 18;
    this.nextKnifeM = 150;
    this.nextHaystackM = 260;
    this.nextPieM = 700;
    this.nextFeatherM = 420;
    this.endReason = '';
    this.shake = 0;
  }

  // ---- screenshot scenes (frozen renders of the real game) ----
  setupShot(shot) {
    this.frozen = true;
    const rng = shot.rng;
    if (shot.shot === 'start') {
      this.mode = 'title';
      this.time = 1.3;
      this.turkey.runPhase = 1.3;
      this.farmer.x = 60;
      this.hazards = [new Fence(980), new Haystack(1120)];
      this.pickups = [new Corn(700, 46), new Corn(740, 46), new Corn(780, 46)];
      return;
    }
    if (shot.shot === 'play') {
      const scene = buildPlayScene(rng);
      this.mode = 'play';
      this.time = 2.0;
      this.distanceM = scene.distanceM;
      this.danger = scene.danger;
      this.score = scene.score;
      this.cornCount = scene.corn;
      this.hazards = scene.hazards;
      this.pickups = scene.pickups;
      this.turkey.x = 320;
      this.turkey.y = 0;
      this.turkey.grounded = true;
      this.turkey.runPhase = 2.0;
      this.farmer.x = 60;
      this.farmer.runPhase = 2.0;
      this.banner = '';
      this.bannerTimer = 0;
      return;
    }
    if (shot.shot === 'kitchen') {
      const scene = buildKitchenScene(rng);
      this.mode = 'play';
      this.time = 2.6;
      this.distanceM = scene.distanceM;
      this.stageIndex = 2;
      this.danger = scene.danger;
      this.score = scene.score;
      this.cornCount = scene.corn;
      this.hazards = scene.hazards;
      this.pickups = scene.pickups;
      this.turkey.x = 320;
      this.turkey.y = 34; // Caught mid-jump over the rolling pin.
      this.turkey.grounded = false;
      this.turkey.vy = 240;
      this.turkey.runPhase = 2.6;
      this.farmer.x = 40;
      this.farmer.runPhase = 2.6;
      this.banner = '';
      this.bannerTimer = 0;
      return;
    }
    // end: the escaped screen over a bright dawn farmyard — the run is
    // over, so the background is the field the turkey is free in, not
    // the dark kitchen it just escaped from.
    this.mode = 'escaped';
    this.time = 1.0;
    this.score = 9840;
    this.cornCount = 57;
    this.runTime = 96.4;
    this.distanceM = 600; // Farmyard backdrop; the panel states 3000m.
    this.best = TOTAL_DISTANCE_M;
  }

  // ---- run control ----
  startRun() {
    this.reset();
    this.mode = 'play';
    this.audio.unlock();
    this.audio.setMusicMode('chase');
    this.audio.gobble();
    this.toast = 'RUN! The farmer is coming!';
    this.toastTimer = 2.2;
  }

  endRun(mode, reason) {
    this.mode = mode;
    this.endReason = reason;
    this.best = Math.max(this.best, Math.floor(this.distanceM));
    this.saveBest();
    if (mode === 'caught') {
      this.audio.setMusicMode('caught');
      this.audio.caughtSting();
      this.audio.farmerShout();
    } else {
      this.audio.setMusicMode('escaped');
      this.audio.escapeFanfare();
      this.audio.gobble();
    }
  }

  // ---- spawning ----
  spawnHazard() {
    const stage = stageAt(this.distanceM);
    const kind = this.rng.pick(stage.table);
    const x = W + 90;
    if (kind === 'fence') this.hazards.push(new Fence(x));
    else if (kind === 'pumpkin') this.hazards.push(new Pumpkin(x));
    else if (kind === 'pin') this.hazards.push(new RollingPin(x));
    else if (kind === 'oven') this.hazards.push(new OvenZone(x, 190));
  }

  spawnCornLine() {
    const x = W + 90;
    const high = this.rng.chance(0.35);
    const n = this.rng.int(3, 4);
    for (let i = 0; i < n; i++) {
      this.pickups.push(new Corn(x + i * 44, high ? 120 : 46));
    }
  }

  throwKnife() {
    const fromX = Math.max(40, this.farmer.x + 40);
    const fromY = GROUND_Y - 120;
    const targetX = this.turkey.x + this.rng.range(-20, 40);
    const targetY = GROUND_Y - 40 - this.turkey.y;
    this.hazards.push(new Knife(fromX, fromY, targetX, targetY));
    this.audio.knifeWhoosh();
  }

  // ---- per-frame update ----
  update(dt) {
    this.time += dt;
    this.runTime += dt;
    const stage = stageAt(this.distanceM);
    const progress = stageProgress(this.distanceM);

    // World scroll: stage pace, boosted by feather and dash, halved
    // while the turkey stumbles.
    let scroll = stage.scrollSpeed * this.turkey.speedBoost;
    if (this.turkey.isDashing) scroll *= 1.55;
    if (this.turkey.stumbleTimer > 0) scroll *= 0.5;
    this.scrollX += scroll * dt;
    this.distanceM += (scroll * dt) / PX_PER_METRE;
    this.score += scroll * dt * 0.06;

    // Stage change: banner, bonus, and the farmer corners at the gate.
    const newIndex = stageIndexAt(this.distanceM);
    if (newIndex !== this.stageIndex) {
      this.stageIndex = newIndex;
      this.banner = STAGES[newIndex].name;
      this.bannerTimer = 2.6;
      this.score += 500;
      this.toast = 'STAGE CLEAR! +500';
      this.toastTimer = 2.0;
      this.audio.gobble();
      if (newIndex < STAGES.length) {
        this.farmer.startCorner(2.0);
        this.toast = "HE'S CORNERING YOU AT THE GATE — JUMP OVER HIM!";
        this.toastTimer = 2.4;
        this.audio.spotted();
      }
    }
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
    if (this.shake > 0) this.shake -= dt * 3;

    // Spawner: hazards, corn, knives, haystacks, pie, feather.
    if (this.distanceM >= this.nextHazardM) {
      this.spawnHazard();
      this.nextHazardM = this.distanceM + nextGapM(stage, progress, this.rng);
    }
    if (this.distanceM >= this.nextCornM) {
      this.spawnCornLine();
      this.nextCornM = this.distanceM + stage.cornEveryM * this.rng.range(0.8, 1.3);
    }
    if (this.distanceM >= this.nextKnifeM) {
      this.throwKnife();
      this.nextKnifeM = this.distanceM + stage.knifeEveryM * this.rng.range(0.85, 1.2);
    }
    if (this.distanceM >= this.nextHaystackM) {
      this.hazards.push(new Haystack(W + 90));
      this.nextHaystackM = this.distanceM + stage.haystackEveryM;
    }
    if (this.distanceM >= this.nextPieM && this.lives < 3) {
      this.pickups.push(new PieSlice(W + 90));
      this.nextPieM = this.distanceM + this.rng.range(500, 800);
    }
    if (this.distanceM >= this.nextFeatherM) {
      this.pickups.push(new GoldenFeather(W + 90));
      this.nextFeatherM = this.distanceM + this.rng.range(380, 620);
    }

    // Input: hide only works tucked against a haystack or bush.
    if (this.controls.consume('hide')) {
      const near = this.hazards.find(
        (h) => h.kind === 'haystack' && Math.abs(h.worldX - this.turkey.x) < 80,
      );
      if (near && !this.turkey.hidden) {
        this.turkey.hide(2.6);
        this.farmer.startSearch(near.worldX, 2.2);
        this.audio.hideRustle();
        this.toast = 'HIDDEN! He is searching the hay…';
        this.toastTimer = 2.0;
      }
    }

    // Entities move with the world; knives fly on their own arc.
    for (const h of this.hazards) {
      if (h.kind === 'knife') h.update(dt);
      else if (h.kind === 'pin') h.update(dt, scroll);
      else if (h.kind === 'oven' || h.kind === 'pumpkin') h.update(dt);
      else h.worldX -= scroll * dt;
    }
    for (const p of this.pickups) {
      p.worldX -= scroll * dt;
      p.update(dt);
    }
    this.hazards = this.hazards.filter((h) => h.worldX > -240 && !h.dead);
    this.pickups = this.pickups.filter((p) => p.worldX > -120);

    // Player + farmer.
    const input = {
      held: this.controls.held,
      consume: (a) => this.controls.consume(a),
      audio: this.audio,
    };
    this.turkey.update(dt, input, scroll);
    this.farmer.update(dt, this.turkey, this.danger, this.audio, this.rng);

    // Danger economy: slowing down or stumbling lets him gain; dashing,
    // running right, corn and hiding push him back.
    let drift = stage.id === 'kitchen' ? 0.012 : stage.id === 'barnyard' ? 0.006 : 0.002;
    this.danger += drift * dt;
    if (this.controls.held.left) this.danger += 0.05 * dt;
    if (this.controls.held.right) this.danger -= 0.015 * dt;
    if (this.turkey.isDashing) this.danger -= 0.12 * dt;
    if (this.turkey.hidden) this.danger -= 0.3 * dt;
    if (this.farmer.state === 'search') this.danger -= 0.15 * dt;
    this.danger = Math.max(0, Math.min(1, this.danger));

    // Collisions.
    const tb = this.turkey.bounds;
    for (const h of this.hazards) {
      if (h.kind === 'haystack') continue;
      if (h.kind === 'oven') {
        const inside = overlaps(tb, h.bounds);
        if (inside && this.audio.ctx) this.audio.ovenSizzle();
        if (h.bites(dt, inside)) this.hurt('oven');
        continue;
      }
      if (overlaps(tb, h.bounds)) {
        if (h.kind === 'knife') {
          h.dead = true;
          this.hurt('knife');
        } else {
          this.hurt(h.kind);
        }
      }
    }
    for (const p of this.pickups) {
      if (!overlaps(tb, p.bounds)) continue;
      p.worldX = -9999; // Collected: swept off screen next filter pass.
      if (p.kind === 'corn') {
        this.score += p.value;
        this.cornCount++;
        this.danger = Math.max(0, this.danger - 0.02);
        this.audio.pickup();
      } else if (p.kind === 'feather') {
        this.turkey.featherTimer = p.duration;
        this.score += 150;
        this.audio.feather();
        this.toast = 'GOLDEN FEATHER! Speed + invulnerable!';
        this.toastTimer = 2.0;
      } else if (p.kind === 'pie') {
        if (this.lives < 3) this.lives++;
        this.score += 100;
        this.turkey.eatPie();
        this.audio.pie();
        this.toast = 'PUMPKIN PIE! +1 heart';
        this.toastTimer = 2.0;
      }
    }

    // The farmer himself: touching him ends the run.
    if (this.farmer.state !== 'search' && overlaps(tb, this.farmer.bounds)) {
      this.endRun('caught', 'farmer');
      return;
    }
    if (this.danger >= 1) {
      this.endRun('caught', 'danger');
      return;
    }

    // Freedom gate at the end of the kitchen.
    if (this.distanceM >= TOTAL_DISTANCE_M) {
      this.score += 1000;
      this.endRun('escaped', 'gate');
      return;
    }

    // Music follows the scene.
    this.audio.setMusicMode(stage.id === 'kitchen' ? 'kitchen' : 'chase');
  }

  hurt(kind) {
    if (!this.turkey.stumble()) return; // Invulnerable: no damage.
    this.lives -= 1;
    this.danger = Math.min(1, this.danger + 0.25);
    this.shake = 1;
    this.audio.hit();
    const names = {
      fence: 'OUCH! The fence tripped you!',
      pumpkin: 'OUCH! Tripped over a pumpkin!',
      pin: 'OUCH! The rolling pin got you!',
      knife: 'OUCH! The carving knife grazed you!',
      oven: 'HOT! The oven burned you!',
    };
    this.toast = names[kind] || 'OUCH!';
    this.toastTimer = 1.6;
    if (this.lives <= 0) this.endRun('caught', kind);
  }

  // ---- frame ----
  frame(now) {
    const dt = Math.min(0.05, (now - (this._last || now)) / 1000 || 0.016);
    this._last = now;

    if (this.mode === 'title') {
      this.time += dt;
      this.scrollX += 40 * dt;
      this.turkey.runPhase += dt * 4;
      this.farmer.runPhase += dt * 4;
      if (this.controls.consume('jump') || this.controls.consume('confirm')) {
        this.startRun();
      }
    } else if (this.mode === 'play') {
      if (!this.frozen) this.update(dt);
      else this.time += 0; // Frozen shot: the scene never advances.
    } else {
      // Caught / escaped: idle animation only, restart on R or click.
      this.time += dt;
      if (this.controls.consume('restart') || this.controls.consume('jump') || this.controls.consume('confirm')) {
        this.startRun();
      }
    }
    if (this.controls.consume('mute')) this.audio.toggleMute();
    this.render();
    this.controls.endFrame();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((this.rng.float() - 0.5) * 10 * this.shake, (this.rng.float() - 0.5) * 8 * this.shake);
    }
    const stage = stageAt(this.distanceM);
    drawSky(ctx, stage, this.time);
    drawParallax(ctx, stage, this.scrollX, this.time);
    drawGround(ctx, stage, this.scrollX);

    // Freedom gate, when it is in view.
    const gateX = this.turkey.x + (TOTAL_DISTANCE_M - this.distanceM) * PX_PER_METRE;
    if (this.mode === 'play' && gateX < W + 100 && gateX > -100) {
      drawFreedomGate(ctx, gateX);
    }

    for (const h of this.hazards) drawHazard(ctx, h, this.time);
    for (const p of this.pickups) drawPickup(ctx, p, this.time);
    drawFarmer(ctx, this.farmer, this.danger, this.time);
    drawTurkey(ctx, this.turkey, this.time);

    if (this.mode === 'play') {
      drawHUD(ctx, {
        score: Math.floor(this.score),
        stageName: stage.name,
        distanceLeft: Math.floor(distanceToFreedomM(this.distanceM)),
        lives: this.lives,
        danger: this.danger,
        speedMult: this.turkey.speedBoost * (this.turkey.isDashing ? 1.55 : 1),
        featherTimer: this.turkey.featherTimer,
        banner: this.bannerTimer > 0 ? this.banner : '',
        bannerAlpha: Math.min(1, this.bannerTimer),
        toast: this.toastTimer > 0 ? this.toast : '',
        toastAlpha: Math.min(1, this.toastTimer),
      });
    } else if (this.mode === 'title') {
      drawTitle(ctx, this.best, this.time);
    } else if (this.mode === 'caught') {
      drawCaught(ctx, {
        score: Math.floor(this.score),
        distance: Math.floor(this.distanceM),
        corn: this.cornCount,
        stage: stage.name,
        best: this.best,
        time: this.time,
      });
    } else if (this.mode === 'escaped') {
      drawEscaped(ctx, {
        score: Math.floor(this.score),
        corn: this.cornCount,
        time: this.runTime.toFixed(1),
        best: this.best,
      });
    }
    ctx.restore();
  }

  run() {
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__game = game; // Play-test hook: lets a driver read live state.
game.run();
