// Every pixel of Turkey Run is drawn here, in code: the turkey, the
// farmer, the farm and the kitchen, the parallax scenery, the HUD and
// the title and end screens. No image files are loaded anywhere — the
// whole look is canvas paths in one autumn palette (orange, brown,
// gold), so the game works offline from its own files alone.

import { GROUND_Y } from './turkey.js';

const W = 1280;
const H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function textOutline(ctx, str, x, y, font, color, outline = '#3a1f0d') {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = outline;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------- sky

export function drawSky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y);
  if (stage.id === 'kitchen') {
    // Indoors: a round window with the moon, not a sky.
    ctx.fillStyle = '#f4d35e';
    ellipse(ctx, 1080, 110, 46, 46);
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 1080, 110, 36, 36);
    return;
  }
  // Low autumn sun.
  ctx.fillStyle = '#ffd166';
  ellipse(ctx, 1060, 120, 52, 52);
  ctx.fillStyle = '#ffdf8e';
  ellipse(ctx, 1060, 120, 40, 40);
  // Slow clouds.
  ctx.fillStyle = 'rgba(255, 244, 224, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 12) % (W + 260)) - 130;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 62, 20);
    ellipse(ctx, cx + 44, cy + 6, 48, 16);
    ellipse(ctx, cx - 48, cy + 8, 40, 14);
  }
}

// ------------------------------------------------------------ parallax

export function drawParallax(ctx, stage, scrollX, time) {
  if (stage.id === 'kitchen') {
    // Tiled wall, a hanging pot rail and a window.
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 40; y < GROUND_Y - 40; y += 64) {
      ctx.fillRect(0, y, W, 2);
    }
    for (let x = 0; x < W; x += 96) {
      ctx.fillRect(x, 0, 2, GROUND_Y);
    }
    ctx.fillStyle = '#1d1420';
    ctx.fillRect(0, 150, W, 10);
    for (let i = 0; i < 5; i++) {
      const px = 150 + i * 230;
      ctx.fillStyle = '#4a4a5e';
      ellipse(ctx, px, 196, 26, 20);
      ctx.fillStyle = '#2c2c3a';
      ellipse(ctx, px, 196, 18, 13);
    }
    return;
  }
  // Distant hills.
  ctx.fillStyle = stage.id === 'farmyard' ? '#a4713b' : '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + scrollX * 0.2) / 260) * 26);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Farmhouse or barn, drifting slowly.
  const houseX = W - ((scrollX * 0.25) % 1500) - 80;
  ctx.fillStyle = stage.id === 'farmyard' ? '#b23a2e' : '#5e2b1f';
  ctx.fillRect(houseX, GROUND_Y - 150, 150, 110);
  ctx.fillStyle = '#4a2418';
  ctx.beginPath();
  ctx.moveTo(houseX - 12, GROUND_Y - 148);
  ctx.lineTo(houseX + 75, GROUND_Y - 205);
  ctx.lineTo(houseX + 162, GROUND_Y - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(houseX + 58, GROUND_Y - 120, 34, 40);
  // Trees.
  for (let i = 0; i < 6; i++) {
    const tx = ((i * 260 - scrollX * 0.45) % (W + 300) + W + 300) % (W + 300) - 150;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(tx - 5, GROUND_Y - 96, 10, 56);
    ctx.fillStyle = stage.id === 'farmyard' ? '#c96f2e' : '#a34a24';
    ellipse(ctx, tx, GROUND_Y - 118, 42, 34);
    ellipse(ctx, tx - 26, GROUND_Y - 96, 26, 20);
    ellipse(ctx, tx + 26, GROUND_Y - 96, 26, 20);
  }
}

export function drawGround(ctx, stage, scrollX) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, W, 14);
  // Scrolling ground texture: stones outside, floorboards inside.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const step = stage.id === 'kitchen' ? 90 : 70;
  for (let x = -((scrollX % step) + step) % step; x < W; x += step) {
    if (stage.id === 'kitchen') {
      ctx.fillRect(x, GROUND_Y + 20, 3, H - GROUND_Y - 20);
    } else {
      ellipse(ctx, x + 20, GROUND_Y + 52, 16, 7);
      ellipse(ctx, x + 44, GROUND_Y + 92, 12, 5);
    }
  }
  if (stage.id !== 'kitchen') {
    // Fence posts marching past in the near field.
    ctx.fillStyle = '#6b4423';
    for (let x = -((scrollX % 160) + 160) % 160; x < W; x += 160) {
      ctx.fillRect(x, GROUND_Y - 34, 8, 34);
      ctx.fillRect(x + 8, GROUND_Y - 26, 144, 6);
    }
  }
}

// ------------------------------------------------------------- turkey

export function drawTurkey(ctx, turkey, time) {
  const feetY = GROUND_Y - turkey.y;
  const x = turkey.x;
  const legSwing = turkey.grounded ? Math.sin(turkey.runPhase * 6) * 12 : 0;
  const wingFlap = turkey.grounded ? Math.sin(turkey.runPhase * 6) * 0.35 : 0.7;
  ctx.save();
  if (turkey.invulnerable && Math.floor(time * 12) % 2 === 0 && turkey.featherTimer <= 0) {
    ctx.globalAlpha = 0.45; // Hit flash.
  }
  if (turkey.hidden) ctx.globalAlpha = 0.55;
  // Tail fan: five feathers behind the body.
  for (let i = -2; i <= 2; i++) {
    const ang = -Math.PI / 2 + i * 0.42;
    const tx = x - 24 + Math.cos(ang) * 34;
    const ty = feetY - 34 + Math.sin(ang) * 30;
    ctx.strokeStyle = i % 2 === 0 ? '#8b5a2b' : '#a9713a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 22, feetY - 30);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.fillStyle = '#d97b29';
    ellipse(ctx, tx, ty, 6, 6);
  }
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (turkey.grounded) {
    ctx.beginPath();
    ctx.moveTo(x - 6, feetY - 14);
    ctx.lineTo(x - 6 + legSwing, feetY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, feetY - 14);
    ctx.lineTo(x + 8 - legSwing, feetY);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 6, feetY - 14);
    ctx.lineTo(x - 2, feetY - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, feetY - 14);
    ctx.lineTo(x + 14, feetY - 4);
    ctx.stroke();
  }
  // Body.
  const bodyY = turkey.sliding ? feetY - 16 : feetY - 30;
  const bodyRx = turkey.sliding ? 36 : 30;
  const bodyRy = turkey.sliding ? 15 : 24;
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, x, bodyY, bodyRx, bodyRy);
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, x + 4, bodyY - 4, bodyRx - 8, bodyRy - 7);
  // Wing, flapping with the run.
  ctx.save();
  ctx.translate(x - 2, bodyY - 2);
  ctx.rotate(wingFlap * 0.5 - 0.2);
  ctx.fillStyle = '#5d3a1a';
  ellipse(ctx, -4, 0, 18, 10);
  ctx.restore();
  // Neck + head.
  if (!turkey.sliding) {
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 18, bodyY - 12);
    ctx.lineTo(x + 24, feetY - 52);
    ctx.stroke();
    ctx.fillStyle = '#a9713a';
    ellipse(ctx, x + 26, feetY - 58, 13, 12);
    // Beak + wattle.
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.moveTo(x + 36, feetY - 60);
    ctx.lineTo(x + 48, feetY - 55);
    ctx.lineTo(x + 36, feetY - 51);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x + 34, feetY - 48, 4, 7);
    // Eye, wide and determined.
    ctx.fillStyle = '#fff';
    ellipse(ctx, x + 29, feetY - 62, 4.5, 4.5);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, x + 30.5, feetY - 62, 2.2, 2.2);
  }
  // Golden-feather glow.
  if (turkey.featherTimer > 0) {
    ctx.strokeStyle = `rgba(255, 215, 0, ${0.5 + 0.3 * Math.sin(time * 10)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, bodyY, 44, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------- farmer

export function drawFarmer(ctx, farmer, danger, time) {
  const feetY = GROUND_Y - farmer.y;
  const x = farmer.x;
  if (x < -80 || x > W + 80) return;
  const swing = Math.sin(farmer.runPhase * 6) * 10;
  ctx.save();
  // Legs: blue overalls, pumping.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, feetY - 34);
  ctx.lineTo(x - 6 + swing, feetY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, feetY - 34);
  ctx.lineTo(x + 8 - swing, feetY);
  ctx.stroke();
  // Body: red shirt + overalls.
  ctx.fillStyle = '#b23a2e';
  roundRect(ctx, x - 20, feetY - 78, 44, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(x - 20, feetY - 52, 44, 22);
  // Arms, one waving a carving knife when close.
  ctx.strokeStyle = '#b23a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 16, feetY - 70);
  ctx.lineTo(x - 30, feetY - 48 + swing * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, feetY - 70);
  ctx.lineTo(x + 32, feetY - 52 - swing * 0.5);
  ctx.stroke();
  if (danger > 0.5) {
    ctx.save();
    ctx.translate(x + 34, feetY - 56 - swing * 0.5);
    ctx.rotate(-0.6 + Math.sin(time * 6) * 0.15);
    ctx.fillStyle = '#c0c0c8';
    ctx.fillRect(0, -3, 26, 6);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-8, -3, 10, 6);
    ctx.restore();
  }
  // Head: beard, moustache, angry brows.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x + 2, feetY - 88, 15, 14);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, x + 2, feetY - 76, 12, 8);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x - 3, feetY - 90, 2, 2);
  ellipse(ctx, x + 8, feetY - 90, 2, 2);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 6, feetY - 95);
  ctx.lineTo(x - 1, feetY - 93);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 11, feetY - 95);
  ctx.lineTo(x + 6, feetY - 93);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e9c46a';
  ellipse(ctx, x + 2, feetY - 100, 24, 5);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x + 2, feetY - 106, 13, 8);
  // Shout marks when he is close — clamped on screen so the words
  // never run off the left edge.
  if (danger > 0.72) {
    text(ctx, '!', x + 26, feetY - 118, 'bold 30px Georgia, serif', '#fff');
    text(ctx, 'GET BACK HERE!', Math.max(96, x + 2), feetY - 128, 'bold 15px Georgia, serif', '#ffd166');
  }
  ctx.restore();
}

// ------------------------------------------------------------ hazards

export function drawHazard(ctx, h, time) {
  const sx = h.worldX;
  if (sx < -160 || sx > W + 160) return;
  if (h.kind === 'fence') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(sx - 20, GROUND_Y - 74, 8, 74);
    ctx.fillRect(sx + 12, GROUND_Y - 74, 8, 74);
    ctx.fillRect(sx - 24, GROUND_Y - 66, 48, 7);
    ctx.fillRect(sx - 24, GROUND_Y - 40, 48, 7);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(sx - 24, GROUND_Y - 66, 48, 3);
  } else if (h.kind === 'pumpkin') {
    const squash = 1 + Math.sin(h.wobble) * 0.04;
    ctx.save();
    ctx.translate(sx, GROUND_Y - 22);
    ctx.scale(squash, 1 / squash);
    ctx.fillStyle = '#e07b39';
    ellipse(ctx, 0, 0, 26, 22);
    ctx.fillStyle = '#c85f1e';
    ellipse(ctx, -10, 0, 8, 20);
    ellipse(ctx, 10, 0, 8, 20);
    ctx.fillStyle = '#5d8a3c';
    ctx.fillRect(-3, -30, 6, 10);
    ctx.restore();
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, sx - 8, GROUND_Y - 26, 3, 4);
    ellipse(ctx, sx + 8, GROUND_Y - 26, 3, 4);
  } else if (h.kind === 'pin') {
    ctx.save();
    ctx.translate(sx, GROUND_Y - 11);
    ctx.rotate(h.roll);
    ctx.fillStyle = '#b08954';
    roundRect(ctx, -32, -8, 64, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-38, -6, 8, 12);
    ctx.fillRect(30, -6, 8, 12);
    ctx.restore();
  } else if (h.kind === 'knife') {
    // A big, bright blade with a motion streak, so it reads at a glance.
    ctx.save();
    ctx.translate(sx, h.y);
    ctx.rotate(h.spin);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(-16, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8e8ef';
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(30, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-24, -5, 18, 10);
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(-8, -6, 3, 12);
    ctx.restore();
  } else if (h.kind === 'oven') {
    // Oven body with a glowing door and licking flames.
    ctx.fillStyle = '#3a3a4d';
    roundRect(ctx, sx - h.w / 2, GROUND_Y - 150, h.w, 150, 10);
    ctx.fill();
    ctx.fillStyle = '#22222e';
    roundRect(ctx, sx - h.w / 2 + 12, GROUND_Y - 110, h.w - 24, 70, 6);
    ctx.fill();
    const flicker = 0.6 + 0.4 * Math.sin(h.flame * 2);
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 20, ${0.75 * flicker + 0.2})`;
    roundRect(ctx, sx - h.w / 2 + 20, GROUND_Y - 102, h.w - 40, 54, 4);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(sx - 30, GROUND_Y - 138, 60, 8);
    for (let i = 0; i < 3; i++) {
      const fx = sx - h.w / 2 + 30 + i * ((h.w - 60) / 2);
      ctx.fillStyle = `rgba(255, 180, 40, ${0.5 + 0.4 * Math.sin(h.flame + i * 2)})`;
      ctx.beginPath();
      ctx.moveTo(fx, GROUND_Y - 40);
      ctx.quadraticCurveTo(fx + 8, GROUND_Y - 62, fx + 2, GROUND_Y - 74);
      ctx.quadraticCurveTo(fx - 6, GROUND_Y - 58, fx, GROUND_Y - 40);
      ctx.fill();
    }
    text(ctx, 'HOT!', sx, GROUND_Y - 168, 'bold 20px Georgia, serif', '#ff6b35');
  } else if (h.kind === 'haystack') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(sx - 55, GROUND_Y);
    ctx.quadraticCurveTo(sx - 50, GROUND_Y - 86, sx, GROUND_Y - 86);
    ctx.quadraticCurveTo(sx + 50, GROUND_Y - 86, sx + 55, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b98a2e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 18, GROUND_Y - 78);
      ctx.lineTo(sx + i * 22, GROUND_Y - 18);
      ctx.stroke();
    }
    text(ctx, 'H — HIDE', sx, GROUND_Y - 100, 'bold 15px Georgia, serif', '#fff3b0');
  }
}

// ------------------------------------------------------------ pickups

export function drawPickup(ctx, p, time) {
  const sx = p.worldX;
  if (sx < -60 || sx > W + 60) return;
  if (p.kind === 'corn') {
    ctx.save();
    ctx.translate(sx, p.y);
    ctx.rotate(Math.sin(time * 2 + p.bob) * 0.15);
    ctx.fillStyle = '#ffd166';
    ellipse(ctx, 0, 0, 11, 16);
    ctx.fillStyle = '#f4a71d';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ellipse(ctx, c * 6, r * 8, 2.4, 2.4);
      }
    }
    ctx.fillStyle = '#5d8a3c';
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(0, 26);
    ctx.lineTo(8, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (p.kind === 'feather') {
    ctx.save();
    ctx.translate(sx, p.y);
    ctx.rotate(-0.4 + Math.sin(time * 3) * 0.1);
    const glow = 0.5 + 0.3 * Math.sin(time * 8);
    ctx.strokeStyle = `rgba(255, 215, 0, ${glow})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.quadraticCurveTo(14, -4, 8, 16);
    ctx.quadraticCurveTo(0, 10, -8, 16);
    ctx.quadraticCurveTo(-12, -4, 0, -18);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  } else if (p.kind === 'pie') {
    ctx.save();
    ctx.translate(sx, p.y);
    ctx.fillStyle = '#e8e8e8';
    ellipse(ctx, 0, 10, 20, 5);
    ctx.fillStyle = '#c85f1e';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(18, 8);
    ctx.lineTo(10, -12);
    ctx.lineTo(-10, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(18, 8);
    ctx.lineTo(10, -12);
    ctx.lineTo(-10, -12);
    ctx.closePath();
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 0, -12, 10, 4);
    ctx.restore();
  }
}

// ----------------------------------------------------------------- HUD

export function drawHUD(ctx, hud) {
  // Top bar.
  ctx.fillStyle = 'rgba(26, 16, 8, 0.72)';
  roundRect(ctx, 16, 12, 1248, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${hud.score}`, 40, 44, 'bold 24px Georgia, serif', '#ffd166', 'left');
  text(ctx, hud.stageName, 640, 34, 'bold 20px Georgia, serif', '#fff3b0');
  text(ctx, `${hud.distanceLeft}m TO FREEDOM`, 640, 60, 'bold 15px Georgia, serif', '#ffb703');
  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 1180 + i * 30;
    const hy = 44;
    ctx.fillStyle = i < hud.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 6, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Farmer proximity bar.
  const bw = 260;
  const bx = 510;
  const by = 92;
  ctx.fillStyle = 'rgba(26, 16, 8, 0.72)';
  roundRect(ctx, bx - 10, by - 8, bw + 20, 30, 8);
  ctx.fill();
  text(ctx, 'FARMER', bx - 14, by + 7, 'bold 13px Georgia, serif', '#fff', 'right');
  ctx.fillStyle = '#3a3a4d';
  roundRect(ctx, bx, by, bw, 14, 7);
  ctx.fill();
  const dangerW = Math.max(8, bw * hud.danger);
  ctx.fillStyle = hud.danger > 0.7 ? '#e63946' : hud.danger > 0.4 ? '#f4a71d' : '#7fae4c';
  roundRect(ctx, bx, by, dangerW, 14, 7);
  ctx.fill();
  if (hud.danger > 0.7) {
    text(ctx, 'HE IS RIGHT BEHIND YOU — DASH!', 640, 132, 'bold 17px Georgia, serif', '#ff6b6b');
  }
  // Speed + feather timer.
  text(ctx, `SPEED x${hud.speedMult.toFixed(2)}`, 40, 100, 'bold 15px Georgia, serif', '#fff', 'left');
  if (hud.featherTimer > 0) {
    text(ctx, `GOLDEN FEATHER ${hud.featherTimer.toFixed(1)}s`, 40, 124, 'bold 15px Georgia, serif', '#ffd700', 'left');
  }
  // Stage banner.
  if (hud.banner) {
    const a = hud.bannerAlpha;
    ctx.globalAlpha = a;
    textOutline(ctx, hud.banner, 640, 300, 'bold 54px Georgia, serif', '#ffd166');
    ctx.globalAlpha = 1;
  }
  // Toast messages (pickups, warnings).
  if (hud.toast) {
    ctx.globalAlpha = hud.toastAlpha;
    textOutline(ctx, hud.toast, 640, 210, 'bold 30px Georgia, serif', '#fff3b0');
    ctx.globalAlpha = 1;
  }
}

// -------------------------------------------------------------- screens

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(26, 16, 8, 0.78)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

export function drawTitle(ctx, best, time) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
  ctx.fillRect(0, 0, W, H);
  textOutline(ctx, 'TURKEY RUN', 640, 150, 'bold 96px Georgia, serif', '#ffd166');
  text(ctx, 'THE GREAT THANKSGIVING ESCAPE', 640, 218, 'bold 28px Georgia, serif', '#fff3b0');
  text(ctx, 'One turkey. One farmer. One oven. Run.', 640, 256, 'italic 20px Georgia, serif', '#fff');
  panel(ctx, 340, 300, 600, 210);
  text(ctx, 'HOW TO PLAY', 640, 330, 'bold 20px Georgia, serif', '#ffd166');
  text(ctx, '← → or A / D — steer    SPACE / CLICK — jump', 640, 362, '18px Georgia, serif', '#fff');
  text(ctx, 'S / ↓ — slide    SHIFT / RIGHT-CLICK — dash', 640, 392, '18px Georgia, serif', '#fff');
  text(ctx, 'H near a haystack — hide from the farmer', 640, 422, '18px Georgia, serif', '#fff');
  text(ctx, 'Grab corn for points, feathers for speed, pie for a heart.', 640, 452, '18px Georgia, serif', '#ffb703');
  text(ctx, 'Dodge knives, fences, pumpkins, rolling pins — and the oven.', 640, 482, '18px Georgia, serif', '#ffb703');
  if (Math.floor(time * 1.6) % 2 === 0) {
    textOutline(ctx, 'PRESS SPACE OR CLICK TO RUN', 640, 570, 'bold 30px Georgia, serif', '#fff');
  }
  if (best > 0) {
    text(ctx, `BEST ESCAPE: ${best}m`, 640, 622, 'bold 20px Georgia, serif', '#ffd166');
  }
}

export function drawCaught(ctx, stats) {
  ctx.fillStyle = 'rgba(40, 4, 4, 0.55)';
  ctx.fillRect(0, 0, W, H);
  textOutline(ctx, 'CAUGHT!', 640, 190, 'bold 96px Georgia, serif', '#ff6b6b');
  text(ctx, 'The farmer has you. Thanksgiving is cancelled — for the turkey.', 640, 262, 'italic 22px Georgia, serif', '#fff');
  panel(ctx, 390, 310, 500, 170);
  text(ctx, `SCORE  ${stats.score}`, 640, 348, 'bold 24px Georgia, serif', '#ffd166');
  text(ctx, `DISTANCE  ${stats.distance}m  /  3000m`, 640, 384, 'bold 20px Georgia, serif', '#fff');
  text(ctx, `CORN  ${stats.corn}   •   STAGE  ${stats.stage}`, 640, 420, 'bold 20px Georgia, serif', '#fff');
  text(ctx, `BEST  ${stats.best}m`, 640, 452, 'bold 18px Georgia, serif', '#ffb703');
  if (Math.floor(stats.time * 1.6) % 2 === 0) {
    textOutline(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 640, 560, 'bold 28px Georgia, serif', '#fff');
  }
}

export function drawEscaped(ctx, stats) {
  ctx.fillStyle = 'rgba(8, 30, 8, 0.45)';
  ctx.fillRect(0, 0, W, H);
  textOutline(ctx, 'ESCAPED!', 640, 170, 'bold 96px Georgia, serif', '#7dff8a');
  text(ctx, 'Through the kitchen, out the back gate — free at last!', 640, 238, 'italic 22px Georgia, serif', '#fff');
  text(ctx, 'The turkey lives to gobble another day.', 640, 272, 'italic 20px Georgia, serif', '#fff3b0');
  panel(ctx, 390, 310, 500, 170);
  text(ctx, `SCORE  ${stats.score}`, 640, 348, 'bold 24px Georgia, serif', '#ffd166');
  text(ctx, `DISTANCE  3000m — FREEDOM!`, 640, 384, 'bold 20px Georgia, serif', '#fff');
  text(ctx, `CORN  ${stats.corn}   •   TIME  ${stats.time}s`, 640, 420, 'bold 20px Georgia, serif', '#fff');
  text(ctx, `BEST  ${stats.best}m`, 640, 452, 'bold 18px Georgia, serif', '#ffb703');
  if (Math.floor(stats.time * 1.6) % 2 === 0) {
    textOutline(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 640, 560, 'bold 28px Georgia, serif', '#fff');
  }
}

export function drawFreedomGate(ctx, gateWorldX) {
  const sx = gateWorldX;
  if (sx < -80 || sx > W + 80) return;
  // A wooden gate with a sunlit field beyond it.
  ctx.fillStyle = '#fff3b0';
  ctx.fillRect(sx - 60, GROUND_Y - 260, 120, 260);
  ctx.fillStyle = '#7fae4c';
  ctx.fillRect(sx - 60, GROUND_Y - 40, 120, 40);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(sx - 66, GROUND_Y - 200, 10, 200);
  ctx.fillRect(sx + 56, GROUND_Y - 200, 10, 200);
  ctx.fillRect(sx - 66, GROUND_Y - 200, 132, 10);
  ctx.fillRect(sx - 66, GROUND_Y - 120, 132, 10);
  text(ctx, 'FREEDOM', sx, GROUND_Y - 230, 'bold 22px Georgia, serif', '#7a4a21');
}
