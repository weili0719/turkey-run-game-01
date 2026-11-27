// Gobble Run — all the art, drawn in code on the canvas.
// One clear job: every sprite and every backdrop in the game, original
// Thanksgiving art, no images and no files. The game logic never draws.
import { zoneAt } from './turkeyConfig.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- The turkey -----------------------------------------------------------
export function drawTurkey(ctx, x, y, s, opts = {}) {
  const { sliding = false, blink = false, legPhase = 0, scared = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (sliding) {
    // Low and stretched, beak first.
    ctx.fillStyle = '#8a5a2e';
    ellipse(ctx, 0, -12, 34, 13); // body
    ctx.fillStyle = '#d9a05b';
    ellipse(ctx, 0, -8, 26, 9); // belly
    // Tail fan, flattened back
    ctx.fillStyle = '#6b4423';
    for (let i = -2; i <= 2; i++) ellipse(ctx, -30 + i * 2, -22 - Math.abs(i) * -2, 12, 5);
    // Head low at the front
    ctx.fillStyle = '#8a5a2e';
    circle(ctx, 34, -20, 10);
    ctx.fillStyle = '#e07b2e';
    ctx.beginPath();
    ctx.moveTo(42, -22);
    ctx.lineTo(54, -19);
    ctx.lineTo(42, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, 44, -13, 3, 6); // wattle
    ctx.fillStyle = '#1a1a1a';
    circle(ctx, 37, -23, 2);
    // Legs tucked
    ctx.strokeStyle = '#e07b2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(2, 0);
    ctx.moveTo(10, -4);
    ctx.lineTo(18, 0);
    ctx.stroke();
  } else {
    const bob = Math.sin(legPhase) * 2;
    // Tail fan
    const fan = ['#a0522d', '#c97b2e', '#8a5a2e', '#d9a05b', '#a0522d'];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.5 + (i - 2) * 0.42;
      ctx.save();
      ctx.translate(-16, -30);
      ctx.rotate(a);
      ctx.fillStyle = fan[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,243,214,0.85)';
      ctx.beginPath();
      ctx.ellipse(0, -44, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body
    ctx.fillStyle = '#8a5a2e';
    ellipse(ctx, 0, -26 + bob * 0.3, 26, 30);
    ctx.fillStyle = '#d9a05b';
    ellipse(ctx, 6, -20 + bob * 0.3, 17, 20); // belly
    // Wing
    ctx.fillStyle = '#6b4423';
    ctx.save();
    ctx.translate(-4, -28);
    ctx.rotate(-0.5 + Math.sin(legPhase * 0.5) * 0.12);
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Neck and head
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(20, -56, 8, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a4b';
    circle(ctx, 26, -70, 11);
    // Beak + wattle + snood
    ctx.fillStyle = '#e07b2e';
    ctx.beginPath();
    ctx.moveTo(34, -72);
    ctx.lineTo(46, -68);
    ctx.lineTo(34, -64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, 36, -62, 3.5, 7);
    ellipse(ctx, 30, -60, 2.5, 5);
    // Eye: wide when scared, blink line when blinking
    if (blink) {
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, -72);
      ctx.lineTo(30, -72);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff';
      circle(ctx, 28, -73, 4.5);
      ctx.fillStyle = '#1a1a1a';
      circle(ctx, 29, -73, scared ? 3 : 2.2);
    }
    // Legs, mid-stride
    ctx.strokeStyle = '#e07b2e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const swing = Math.sin(legPhase) * 10;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-6 + swing, 12);
    ctx.moveTo(8, 0);
    ctx.lineTo(8 - swing, 12);
    ctx.stroke();
  }
  ctx.restore();
}

// --- The farmer -----------------------------------------------------------
export function drawFarmer(ctx, x, y, s, legPhase, armSwing, angry = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const swing = Math.sin(legPhase) * 9;
  // Legs: blue overalls, running
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: red plaid shirt
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.roundRect(-16, -96, 34, 48, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -80);
  ctx.lineTo(18, -80);
  ctx.moveTo(-16, -64);
  ctx.lineTo(18, -64);
  ctx.moveTo(0, -96);
  ctx.lineTo(0, -48);
  ctx.stroke();
  // Overalls straps
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-10, -96, 6, 22);
  ctx.fillRect(6, -96, 6, 22);
  // Arms reaching forward, clutching a net
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(30 + armSwing, -78);
  ctx.moveTo(12, -80);
  ctx.lineTo(28 + armSwing, -66);
  ctx.stroke();
  // Butterfly net in hand
  ctx.save();
  ctx.translate(34 + armSwing, -72);
  ctx.rotate(0.5);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, -6);
  ctx.stroke();
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(30, -8, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i += 4) {
    ctx.beginPath();
    ctx.moveTo(30 + i, -20);
    ctx.lineTo(30 + i, 4);
    ctx.stroke();
  }
  ctx.restore();
  // Head with straw hat and angry brows
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 2, -110, 13);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(2, -120, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -136, 28, 14);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-12, -124, 28, 4);
  // Moustache and brows
  ctx.fillStyle = '#5a3a1a';
  ctx.beginPath();
  ctx.ellipse(2, -104, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (angry) {
    ctx.moveTo(-6, -118);
    ctx.lineTo(0, -115);
    ctx.moveTo(10, -118);
    ctx.lineTo(4, -115);
  } else {
    ctx.moveTo(-6, -116);
    ctx.lineTo(0, -116);
    ctx.moveTo(4, -116);
    ctx.lineTo(10, -116);
  }
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -3, -112, 1.8);
  circle(ctx, 7, -112, 1.8);
  ctx.restore();
}

// --- Hazards ---------------------------------------------------------------
export function drawFence(ctx, x, groundY, w, h) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(4, -h, 8, h);
  ctx.fillRect(w - 12, -h, 8, h);
  ctx.fillStyle = '#9c6a35';
  ctx.fillRect(0, -h + 8, w, 9);
  ctx.fillRect(0, -h + 32, w, 9);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(0, -h + 8, w, 3);
  ctx.restore();
}

export function drawHaybale(ctx, x, groundY, w, h) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(w / 2, -h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(w / 2, -h / 2, w / 2 - 8 - i * 7, h / 2 - 6 - i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScarecrow(ctx, x, groundY, w, h) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, -h);
  ctx.moveTo(4, -h + 22);
  ctx.lineTo(w - 4, -h + 22);
  ctx.stroke();
  ctx.fillStyle = '#3a6ea5';
  ctx.beginPath();
  ctx.roundRect(6, -h + 18, w - 12, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#e8b88a';
  circle(ctx, w / 2, -h + 8, 12);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(w / 2, -h + 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(w / 2 - 11, -h - 12, 22, 12);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, w / 2 - 4, -h + 6, 1.6);
  circle(ctx, w / 2 + 4, -h + 6, 1.6);
  ctx.restore();
}

export function drawLog(ctx, x, groundY, w, h) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.roundRect(0, -h, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.ellipse(6, -h / 2, 8, h / 2 - 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(6, -h / 2, 4, h / 2 - 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5d8a3c';
  ellipse(ctx, w * 0.7, -h - 4, 14, 6);
  ctx.restore();
}

export function drawOven(ctx, x, groundY, w, h, time) {
  ctx.save();
  ctx.translate(x, groundY);
  // Body
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.roundRect(0, -h, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#565d6b';
  ctx.fillRect(4, -h + 4, w - 8, 10);
  // Glowing door with fire
  const flicker = 0.75 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
  ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flicker)},30,${0.85 * flicker})`;
  ctx.beginPath();
  ctx.roundRect(12, -h + 26, w - 24, 46, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(w / 2 - 14, -h + 62);
  ctx.quadraticCurveTo(w / 2 - 18, -h + 44, w / 2, -h + 36);
  ctx.quadraticCurveTo(w / 2 + 18, -h + 44, w / 2 + 14, -h + 62);
  ctx.closePath();
  ctx.fill();
  // Dial + handle
  ctx.fillStyle = '#e8e8e8';
  circle(ctx, w - 18, -h + 12, 5);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(10, -h + 18, w - 20, 4);
  // Chimney with heat shimmer dots
  ctx.fillStyle = '#2c3038';
  ctx.fillRect(w / 2 - 10, -h - 16, 20, 16);
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', w / 2, -h - 22);
  ctx.restore();
}

export function drawKnife(ctx, x, y, w, h, swing) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(Math.sin(swing) * 0.18);
  // Rope
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, 0);
  ctx.stroke();
  // Blade
  const grad = ctx.createLinearGradient(-14, 0, 14, 0);
  grad.addColorStop(0, '#cfd6dd');
  grad.addColorStop(0.5, '#f4f7fa');
  grad.addColorStop(1, '#9aa5ad');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.lineTo(13, h - 26);
  ctx.quadraticCurveTo(0, h - 8, -13, h - 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c8790';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.roundRect(-15, -22, 30, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  circle(ctx, -8, -10, 2);
  circle(ctx, 8, -10, 2);
  // Glint
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(4, h - 34);
  ctx.stroke();
  ctx.restore();
}

// --- Pickups ----------------------------------------------------------------
export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.fillStyle = '#2f7a2f';
  ctx.beginPath();
  ctx.ellipse(-8, -8, 6, 16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, -8, 6, 16, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b93c';
  for (let r = -2; r <= 2; r++) {
    ctx.beginPath();
    ctx.ellipse(0, r * 6, 9 - Math.abs(r) * 1.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.fillStyle = '#e07b2e';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 6, 0, 9, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#b85c1a';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 8, 0, 7, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2f7a2f';
  ctx.fillRect(-2, -22, 5, 8);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.lineTo(4, 0);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawGoldenFeather(ctx, x, y, bob, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.rotate(Math.sin(time * 2) * 0.2);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
  glow.addColorStop(0, 'rgba(255,217,77,0.7)');
  glow.addColorStop(1, 'rgba(255,217,77,0)');
  ctx.fillStyle = glow;
  circle(ctx, 0, 0, 30);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(6, -12);
  ctx.stroke();
  ctx.restore();
}

// --- Scenery -----------------------------------------------------------------
export function drawScenery(ctx, kind, x, groundY, scale, zone, time) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.55;
  if (kind === 'tree') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-6, -70, 12, 70);
    ctx.fillStyle = zone.grass === '#5d8a3c' ? '#3f6b2a' : '#c97b2e';
    circle(ctx, 0, -92, 30);
    circle(ctx, -22, -72, 20);
    circle(ctx, 22, -72, 20);
  } else if (kind === 'barn') {
    ctx.fillStyle = '#a83c2a';
    ctx.fillRect(-70, -90, 140, 90);
    ctx.beginPath();
    ctx.moveTo(-80, -90);
    ctx.lineTo(0, -130);
    ctx.lineTo(80, -90);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a2a1e';
    ctx.fillRect(-22, -52, 44, 52);
    ctx.strokeStyle = '#e8dcc8';
    ctx.lineWidth = 3;
    ctx.strokeRect(-22, -52, 44, 52);
    ctx.beginPath();
    ctx.moveTo(-22, -52);
    ctx.lineTo(22, 0);
    ctx.moveTo(22, -52);
    ctx.lineTo(-22, 0);
    ctx.stroke();
  } else if (kind === 'windmill') {
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-8, -110);
    ctx.lineTo(8, -110);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(0, -112);
    ctx.rotate(time * 0.4);
    ctx.fillStyle = '#e8dcc8';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(8, -46);
      ctx.lineTo(-8, -46);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (kind === 'haystack') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(-34, -58, 0, -62);
    ctx.quadraticCurveTo(34, -58, 40, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    ctx.quadraticCurveTo(0, -50, 20, -10);
    ctx.stroke();
  } else {
    // pumpkinPatch
    ctx.fillStyle = '#e07b2e';
    for (let i = 0; i < 4; i++) {
      circle(ctx, -36 + i * 24, -8 - (i % 2) * 5, 11);
    }
    ctx.fillStyle = '#2f7a2f';
    ellipse(ctx, 0, -14, 44, 6);
  }
  ctx.restore();
}

export function drawSky(ctx, w, h, zone, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, zone.sky[0]);
  grad.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Low autumn sun
  const sunX = w * 0.78;
  const sunY = h * 0.2;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120);
  glow.addColorStop(0, 'rgba(255,240,180,0.95)');
  glow.addColorStop(0.4, 'rgba(255,200,90,0.5)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow;
  circle(ctx, sunX, sunY, 120);
  ctx.fillStyle = '#fff3c4';
  circle(ctx, sunX, sunY, 34);
  // Clouds drift slowly
  ctx.fillStyle = 'rgba(255,250,235,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 12) % (w + 320)) - 160;
    const cy = 46 + i * 34;
    ellipse(ctx, cx, cy, 52, 16);
    ellipse(ctx, cx + 34, cy + 5, 36, 13);
    ellipse(ctx, cx - 36, cy + 6, 30, 11);
  }
  // Distant hills
  ctx.fillStyle = 'rgba(122,90,40,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.quadraticCurveTo(w * 0.25, h * 0.5, w * 0.5, h * 0.62);
  ctx.quadraticCurveTo(w * 0.75, h * 0.52, w, h * 0.62);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

export function drawGround(ctx, w, groundY, h, zone, scrollPx) {
  // Grass strip
  ctx.fillStyle = zone.grass;
  ctx.fillRect(0, groundY, w, 16);
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, groundY + 16, w, h - groundY - 16);
  // Dirt texture: scrolling dashes
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const step = 90;
  const off = -(scrollPx % step);
  for (let x = off; x < w; x += step) {
    ctx.beginPath();
    ctx.ellipse(x + 20, groundY + 34, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 60, groundY + 58, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = off; x < w; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x - 4, groundY - 9);
    ctx.moveTo(x + 6, groundY);
    ctx.lineTo(x + 8, groundY - 10);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, groundY + 14, w, 3);
}

// --- HUD ----------------------------------------------------------------------
export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.fillStyle = filled ? '#e63946' : 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
