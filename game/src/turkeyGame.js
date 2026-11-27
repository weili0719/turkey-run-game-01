// Gobble Run — the game itself: states, physics, collisions, scoring.
// One clear job: run the turkey's escape from the title screen to the
// caught or escaped end screen, and draw every frame through turkeyArt.
import { WORLD, SCORE, GAME_TITLE, GAME_SUBTITLE, zoneAt, ZONES } from './turkeyConfig.js';
import { makeRng } from './turkeyRandom.js';
import { TurkeyWorld, OBSTACLE_TYPES, PICKUP_TYPES } from './turkeyWorld.js';
import { TurkeyParticles } from './turkeyParticles.js';
import { TurkeyAudio } from './turkeyAudio.js';
import { TurkeyInput } from './turkeyInput.js';
import * as Art from './turkeyArt.js';

export const STATES = {
  TITLE: 'title',
  PLAYING: 'playing',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
  PAUSED: 'paused',
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class GobbleRunGame {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.seed = options.seed ?? 20261127;
    this.audio = new TurkeyAudio();
    this.input = new TurkeyInput(canvas);
    this.particles = new TurkeyParticles();
    this.world = null;
    this.state = STATES.TITLE;
    this.stateBeforePause = null;
    this.time = 0;
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem('gobble-run-best') || 0) || 0;
    } catch {
      this.best = 0;
    }
    this._loadBest = this.best;
    this._buttons = []; // {x,y,w,h,action} in CSS pixels, rebuilt each frame
    this._resize();
    this.reset();
    window.addEventListener('resize', () => this._resize());
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM') this.audio.toggleMute();
    });
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.viewW = w;
    this.viewH = h;
    this.dpr = dpr;
    this.scale = h / WORLD.viewHeight;
    this.groundY = h * WORLD.groundRatio;
    this.turkeyX = Math.round(w * 0.24);
  }

  reset() {
    const rng = makeRng(this.seed);
    this.rng = rng;
    this.world = new TurkeyWorld(rng);
    this.scroll = 0;
    this.distance = 0;
    this.score = 0;
    this.lives = 3;
    this.farmerGap = WORLD.farmerStartGap;
    this.speed = WORLD.baseSpeed;
    this.turkey = {
      y: this.groundY, // feet position
      vy: 0,
      onGround: true,
      sliding: false,
      slideTimer: 0,
      jumpHeldTime: 0,
      legPhase: 0,
      blinkTimer: 2,
      invincible: 0,
    };
    this.farmer = { legPhase: 0, armPhase: 0, shoutTimer: 0, shout: '' };
    this.zoneIndex = 0;
    this.zoneFlash = 0;
    this.zoneFlashText = '';
    this.shake = 0;
    this.flashRed = 0;
    this.caughtReason = '';
    this.endStats = null;
    this.particles.clear();
    this.state = STATES.TITLE;
    this._titleTurkeyX = this.turkeyX;
  }

  startRun() {
    this.reset();
    this.state = STATES.PLAYING;
    this.audio.unlock();
    this.audio.gobble();
  }

  togglePause() {
    if (this.state === STATES.PLAYING) {
      this.stateBeforePause = STATES.PLAYING;
      this.state = STATES.PAUSED;
    } else if (this.state === STATES.PAUSED) {
      this.state = this.stateBeforePause || STATES.PLAYING;
    }
  }

  // --- per-frame update ------------------------------------------------------
  update(dt) {
    dt = Math.min(dt, 0.05);
    this.time += dt;
    const edges = this.input.consumeEdges();
    const clicks = this.input.consumeClicks();
    if (this.input.pausePressed) this.togglePause();
    if (this.input.mutePressed) this.audio.toggleMute();

    // Buttons first: a click on a button wins over a jump.
    for (const c of clicks) {
      const hit = this._hitButton(c.x, c.y);
      if (hit) {
        this.audio.unlock();
        if (hit === 'start' || hit === 'restart') this.startRun();
        else if (hit === 'mute') this.audio.toggleMute();
        else if (hit === 'how') this._showHow = !this._showHow;
        clicks.splice(clicks.indexOf(c), 1);
      }
    }

    if (this.state === STATES.TITLE) {
      this._titleTurkeyX = this.turkeyX + Math.sin(this.time * 1.4) * 6;
      this.turkey.legPhase += dt * 2;
      if (edges.any) this.startRun();
      return;
    }
    if (this.state === STATES.PAUSED) {
      if (edges.any) this.togglePause();
      return;
    }
    if (this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) {
      this.particles.update(dt);
      this.farmer.legPhase += dt * 6;
      if (edges.any) this.startRun();
      return;
    }

    // --- playing ---
    const t = this.turkey;
    this.speed = Math.min(
      WORLD.maxSpeed,
      WORLD.baseSpeed + this.distance * WORLD.speedRamp,
    );
    const stepPx = this.speed * dt;
    this.scroll += stepPx;
    this.distance += stepPx / 38; // ~38 px per metre
    this.score += stepPx / 38 * SCORE.perMetre;
    this.world.update(this.scroll, this.distance, this.viewW, this.groundY);

    // Zone changes
    const zi = ZONES.findIndex((z, i) => this.distance >= z.from && (i === ZONES.length - 1 || this.distance < ZONES[i + 1].from));
    if (zi > this.zoneIndex) {
      this.zoneIndex = zi;
      this.zoneFlash = 2.2;
      this.zoneFlashText = zoneAt(this.distance).name;
      this.score += SCORE.zoneBonus;
      this.audio.zone();
      this.particles.leaves(this.turkeyX, this.groundY - 120, 8);
    }
    if (this.zoneFlash > 0) this.zoneFlash -= dt;

    // Jump / slide
    if (edges.jump && t.onGround && !t.sliding) {
      t.vy = -WORLD.jumpVelocity;
      t.onGround = false;
      t.jumpHeldTime = 0;
      this.audio.jump();
      this.particles.dust(this.turkeyX - 10, this.groundY, 4);
    }
    if (this.input.jumpHeld && !t.onGround && t.vy < 0 && t.jumpHeldTime < 0.22) {
      t.vy -= WORLD.jumpHoldBoost * dt;
      t.jumpHeldTime += dt;
    }
    if (edges.slide && t.onGround && !t.sliding) {
      t.sliding = true;
      t.slideTimer = WORLD.slideTime;
      this.particles.dust(this.turkeyX - 10, this.groundY, 3);
    }
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0) t.sliding = false;
    }
    // Gravity
    if (!t.onGround) {
      t.vy += WORLD.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= this.groundY) {
        t.y = this.groundY;
        t.vy = 0;
        t.onGround = true;
        this.audio.land();
        this.particles.dust(this.turkeyX - 6, this.groundY, 3);
      }
    }
    t.legPhase += dt * (this.speed / 34);
    t.blinkTimer -= dt;
    if (t.blinkTimer < -0.12) t.blinkTimer = 2 + Math.random() * 2.5;
    if (t.invincible > 0) t.invincible -= dt;

    // Running dust
    if (t.onGround && Math.random() < dt * 14) {
      this.particles.dust(this.turkeyX - 24, this.groundY, 1);
    }

    // Farmer chase: gap recovers while clean, lunges on a stumble.
    if (this.farmerGap < WORLD.farmerStartGap) {
      this.farmerGap = Math.min(WORLD.farmerStartGap, this.farmerGap + WORLD.farmerRecover * dt);
    }
    this.farmer.legPhase += dt * (this.speed / 30);
    this.farmer.armPhase += dt * 3;
    if (this.farmer.shoutTimer > 0) this.farmer.shoutTimer -= dt;
    else if (Math.random() < dt * 0.1) {
      this.farmer.shout = Math.random() < 0.5 ? 'COME BACK HERE!' : 'THAT’S MY DINNER!';
      this.farmer.shoutTimer = 1.4;
      this.audio.spotted();
    }

    // Oven smoke
    for (const o of this.world.obstacles) {
      if (o.type === 'oven' && o.x > -100 && o.x < this.viewW + 100 && Math.random() < dt * 6) {
        this.particles.smoke(o.x + 46, this.groundY - 120);
      }
      if (o.type === 'knife') o.swing += dt * 2.2;
    }

    // Collisions
    const box = this._turkeyBox();
    for (const o of this.world.obstacles) {
      if (!o.passed && o.x + o.w < this.turkeyX - 40) {
        o.passed = true;
        this.score += 10; // cleared it cleanly
      }
      if (t.invincible <= 0 && overlap(box, o)) {
        this._stumble(o);
        break;
      }
    }
    for (const p of this.world.pickups) {
      if (!p.taken && overlap(box, p)) {
        p.taken = true;
        this.score += PICKUP_TYPES[p.type].value;
        this.audio.pickup(p.type);
        this.particles.sparkle(p.x + p.w / 2, p.y + p.h / 2, p.type === 'feather' ? '#ffd94d' : '#ffe9a8');
        if (p.type === 'feather') this.farmerGap = Math.min(WORLD.farmerStartGap, this.farmerGap + 60);
      }
    }
    this.world.pickups = this.world.pickups.filter((p) => !p.taken);

    if (this.flashRed > 0) this.flashRed -= dt * 2.2;
    if (this.shake > 0) this.shake -= dt * 30;
    this.particles.update(dt);

    // Win: the forest!
    if (this.distance >= WORLD.escapeDistance) {
      this._finishEscape();
      return;
    }
    // Lose: the farmer catches up.
    if (this.farmerGap <= WORLD.farmerCatchGap) {
      this._finishCaught('The farmer grabbed you by the tail feathers!');
    }
  }

  _turkeyBox() {
    const t = this.turkey;
    const s = this.scale;
    if (t.sliding) {
      return { x: this.turkeyX - 34 * s, y: t.y - 34 * s, w: 84 * s, h: 34 * s };
    }
    const airShrink = t.onGround ? 0 : 6 * s;
    return { x: this.turkeyX - 22 * s, y: t.y - 92 * s, w: 52 * s, h: 92 * s - airShrink };
  }

  _stumble(obstacle) {
    const t = this.turkey;
    this.lives -= 1;
    this.farmerGap -= WORLD.farmerLunge;
    t.invincible = WORLD.stumbleInvincible;
    this.shake = 14;
    this.flashRed = 0.9;
    this.audio.stumble();
    this.particles.feathers(this.turkeyX, t.y - 60, 12);
    if (this.lives <= 0) {
      this._finishCaught(`Tripped over ${OBSTACLE_TYPES[obstacle.type].label.toLowerCase()} — the farmer pounced!`);
    }
  }

  _finishCaught(reason) {
    this.state = STATES.CAUGHT;
    this.caughtReason = reason;
    this.audio.caught();
    this.particles.feathers(this.turkeyX, this.turkey.y - 60, 16);
    this._saveEndStats();
  }

  _finishEscape() {
    this.state = STATES.ESCAPED;
    this.audio.escaped();
    this.audio.gobble();
    this.particles.leaves(this.turkeyX, this.groundY - 140, 14);
    this.particles.sparkle(this.turkeyX + 40, this.groundY - 160, '#ffd94d', 16);
    this._saveEndStats();
  }

  _saveEndStats() {
    const finalScore = Math.floor(this.score);
    this.endStats = {
      score: finalScore,
      distance: Math.floor(this.distance),
      zone: zoneAt(this.distance).name,
    };
    if (finalScore > this.best) {
      this.best = finalScore;
      try {
        window.localStorage.setItem('gobble-run-best', String(finalScore));
      } catch {
        /* private mode: best score just lives for this session */
      }
    }
  }

  // --- buttons ---------------------------------------------------------------
  _hitButton(x, y) {
    for (const b of this._buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.action;
    }
    return null;
  }

  _button(x, y, w, h, action) {
    this._buttons.push({ x, y, w, h, action });
  }

  // --- drawing ----------------------------------------------------------------
  draw() {
    const ctx = this.ctx;
    const { viewW: w, viewH: h } = this;
    this._buttons = [];
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const zone = zoneAt(this.distance);
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    if (this.state === STATES.TITLE) {
      this._drawTitle(ctx, w, h, zone);
    } else {
      Art.drawSky(ctx, w, h, zone, this.time);
      // Parallax scenery (0.45x scroll)
      const par = this.scroll * 0.45;
      for (const s of this.world.scenery) {
        const sx = s.x - par;
        if (sx > -220 && sx < w + 220) Art.drawScenery(ctx, s.kind, sx, this.groundY, s.scale, zone, this.time);
      }
      Art.drawGround(ctx, w, this.groundY, h, zone, this.scroll);
      // Ambient leaves
      ctx.fillStyle = 'rgba(224,123,46,0.7)';
      for (const leaf of this.world.leaves) {
        ctx.save();
        ctx.translate(leaf.x % (w + 40), leaf.y);
        ctx.rotate(leaf.spin);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 * leaf.s, 2.5 * leaf.s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Pickups
      for (const p of this.world.pickups) {
        const px = p.x - this.scroll;
        if (px < -80 || px > w + 80) continue;
        if (p.type === 'corn') Art.drawCorn(ctx, px + p.w / 2, p.y + p.h / 2, p.bob + this.time * 3);
        else if (p.type === 'pumpkin') Art.drawPumpkin(ctx, px + p.w / 2, p.y + p.h / 2, p.bob + this.time * 3);
        else Art.drawGoldenFeather(ctx, px + p.w / 2, p.y + p.h / 2, p.bob + this.time * 3, this.time);
      }
      // Obstacles
      for (const o of this.world.obstacles) {
        const ox = o.x - this.scroll;
        if (ox < -160 || ox > w + 160) continue;
        if (o.type === 'fence') Art.drawFence(ctx, ox, this.groundY, o.w, o.h);
        else if (o.type === 'haybale') Art.drawHaybale(ctx, ox, this.groundY, o.w, o.h);
        else if (o.type === 'scarecrow') Art.drawScarecrow(ctx, ox, this.groundY, o.w, o.h);
        else if (o.type === 'log') Art.drawLog(ctx, ox, this.groundY, o.w, o.h);
        else if (o.type === 'oven') Art.drawOven(ctx, ox, this.groundY, o.w, o.h, this.time);
        else if (o.type === 'knife') Art.drawKnife(ctx, ox, o.y, o.w, o.h, o.swing);
      }
      // Farmer, chasing from the left
      const farmerX = this.turkeyX - this.farmerGap * this.scale - 30;
      const farmerClose = this.farmerGap < 120;
      Art.drawFarmer(ctx, farmerX, this.groundY, this.scale * 1.15, this.farmer.legPhase, Math.sin(this.farmer.armPhase) * 5, farmerClose);
      if (this.farmer.shoutTimer > 0 && this.state === STATES.PLAYING) {
        this._speech(ctx, farmerX + 40, this.groundY - 190 * this.scale, this.farmer.shout);
      }
      // Turkey
      const blink = this.turkey.blinkTimer < 0;
      const scared = this.farmerGap < 110;
      if (!(this.turkey.invincible > 0 && Math.floor(this.time * 12) % 2 === 0)) {
        Art.drawTurkey(ctx, this.turkeyX, this.turkey.y, this.scale, {
          sliding: this.turkey.sliding,
          blink,
          legPhase: this.turkey.legPhase,
          scared,
        });
      }
      this.particles.draw(ctx);
      this._drawHud(ctx, w, h);
      if (this.zoneFlash > 0) this._zoneBanner(ctx, w, h);
      if (this.state === STATES.PAUSED) this._drawPaused(ctx, w, h);
      if (this.state === STATES.CAUGHT) this._drawEnd(ctx, w, h, false);
      if (this.state === STATES.ESCAPED) this._drawEnd(ctx, w, h, true);
    }
    ctx.restore();

    // Damage flash
    if (this.flashRed > 0) {
      ctx.fillStyle = `rgba(200,30,30,${0.22 * this.flashRed})`;
      ctx.fillRect(0, 0, w, h);
    }
    // Mute indicator
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(this.audio.muted ? 'M — SOUND OFF' : 'M — SOUND ON', w - 12, h - 10);
  }

  _speech(ctx, x, y, text) {
    ctx.font = 'bold 15px sans-serif';
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = '#fffdf5';
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - 8, y - 22, tw + 16, 30, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 8);
    ctx.lineTo(x + 18, y + 22);
    ctx.lineTo(x + 26, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
  }

  _drawHud(ctx, w, h) {
    const pad = 14;
    // Top bar
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, 52, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SCORE', pad + 14, pad + 19);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(String(Math.floor(this.score)), pad + 14, pad + 42);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('DISTANCE', pad + 150, pad + 19);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${Math.floor(this.distance)} m / ${WORLD.escapeDistance} m`, pad + 150, pad + 42);
    // Progress to the forest
    const barX = pad + 360;
    const barW = Math.min(260, w - barX - 260);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('TO THE FOREST', barX, pad + 19);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.roundRect(barX, pad + 26, barW, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#7fc94d';
    ctx.beginPath();
    ctx.roundRect(barX, pad + 26, Math.max(12, barW * clamp(this.distance / WORLD.escapeDistance, 0, 1)), 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('🌲', barX + barW + 6, pad + 38);
    // Lives
    const hx = w - pad - 120;
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('LIVES', hx, pad + 19);
    for (let i = 0; i < 3; i++) {
      Art.drawHeart(ctx, hx + 12 + i * 30, pad + 34, 22, i < this.lives);
    }
    // Farmer proximity meter (bottom-left)
    const fx = pad;
    const fy = h - 44;
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.beginPath();
    ctx.roundRect(fx, fy - 8, 250, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('FARMER', fx + 10, fy + 13);
    const gapRatio = clamp((this.farmerGap - WORLD.farmerCatchGap) / (WORLD.farmerStartGap - WORLD.farmerCatchGap), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.roundRect(fx + 74, fy + 3, 120, 12, 6);
    ctx.fill();
    ctx.fillStyle = gapRatio > 0.5 ? '#7fc94d' : gapRatio > 0.25 ? '#ffb347' : '#e63946';
    ctx.beginPath();
    ctx.roundRect(fx + 74, fy + 3, Math.max(12, 120 * gapRatio), 12, 6);
    ctx.fill();
    ctx.fillStyle = gapRatio < 0.25 ? '#ff6b6b' : '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(gapRatio < 0.25 ? 'RUN!' : 'SAFE', fx + 202, fy + 13);
    // Zone label (bottom-right)
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(zoneAt(this.distance).name, w - pad, h - 52);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px sans-serif';
    ctx.fillText(`SPEED ${Math.round(this.speed / 38)} m/s`, w - pad, h - 34);
  }

  _zoneBanner(ctx, w, h) {
    const a = clamp(this.zoneFlash / 2.2, 0, 1);
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,12,6,0.6)';
    const tw = ctx.measureText(this.zoneFlashText).width;
    ctx.beginPath();
    ctx.roundRect(w / 2 - tw / 2 - 90, h * 0.3 - 34, tw + 180, 62, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(this.zoneFlashText, w / 2, h * 0.3 + 6);
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.fillText('+200 zone bonus — keep running!', w / 2, h * 0.3 + 28);
    ctx.restore();
  }

  _drawTitle(ctx, w, h, zone) {
    Art.drawSky(ctx, w, h, zone, this.time);
    Art.drawGround(ctx, w, this.groundY, h, zone, this.time * 30);
    // A calm farmyard behind the title: barn + turkey + farmer
    Art.drawScenery(ctx, 'barn', w * 0.82, this.groundY, 1.1, zone, this.time);
    Art.drawScenery(ctx, 'tree', w * 0.1, this.groundY, 1.0, zone, this.time);
    Art.drawTurkey(ctx, this._titleTurkeyX, this.groundY, this.scale * 1.15, {
      legPhase: this.turkey.legPhase,
    });
    Art.drawFarmer(ctx, this._titleTurkeyX - 190, this.groundY, this.scale * 1.15, this.time * 2, 0, false);
    // Speech bubble anchored left of the farmer so the title panel never covers it.
    this._speech(ctx, this._titleTurkeyX - 250, this.groundY - 200, 'HEY! GET BACK HERE!');

    // Title panel
    const panelW = Math.min(760, w - 60);
    const panelX = (w - panelW) / 2;
    const panelY = h * 0.08;
    ctx.fillStyle = 'rgba(20,12,6,0.62)';
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, 250, 18);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(GAME_TITLE, w / 2, panelY + 74);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic bold 24px sans-serif';
    ctx.fillText(GAME_SUBTITLE, w / 2, panelY + 112);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '16px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is hungry. RUN, turkey, RUN!', w / 2, panelY + 148);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide under knives      P — pause      M — sound', w / 2, panelY + 180);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Dodge fences, ovens & carving knives · Grab corn & pumpkins · Reach the forest 2,500 m away', w / 2, panelY + 206);
    if (this.best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(`BEST SCORE: ${this.best}`, w / 2, panelY + 232);
    }

    // Big START button
    const bw = 260;
    const bh = 58;
    const bx = w / 2 - bw / 2;
    const by = panelY + 270;
    const pulse = 1 + Math.sin(this.time * 4) * 0.04;
    ctx.save();
    ctx.translate(w / 2, by + bh / 2);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶  START RUNNING', 0, 9);
    ctx.restore();
    this._button(bx, by, bw, bh, 'start');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '13px sans-serif';
    ctx.fillText('or press SPACE', w / 2, by + bh + 22);
  }

  _drawPaused(ctx, w, h) {
    ctx.fillStyle = 'rgba(10,6,3,0.6)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('PAUSED', w / 2, h / 2 - 10);
    ctx.fillStyle = '#fff';
    ctx.font = '17px sans-serif';
    ctx.fillText('Press P or click anywhere to keep running', w / 2, h / 2 + 26);
  }

  _drawEnd(ctx, w, h, escaped) {
    ctx.fillStyle = 'rgba(10,6,3,0.62)';
    ctx.fillRect(0, 0, w, h);
    const panelW = Math.min(680, w - 60);
    const panelX = (w - panelW) / 2;
    const panelY = h * 0.14;
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, 300, 18);
    ctx.fill();
    ctx.strokeStyle = escaped ? '#7fc94d' : '#e63946';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#7fc94d';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('YOU ESCAPED!', w / 2, panelY + 66);
      ctx.fillStyle = '#fff';
      ctx.font = '20px sans-serif';
      ctx.fillText('The turkey made it to the forest — no Thanksgiving dinner today!', w / 2, panelY + 102);
      Art.drawTurkey(ctx, w / 2, panelY + 210, 1.0, { legPhase: 0.6 });
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('Gobble gobble! Freedom tastes better than stuffing.', w / 2, panelY + 236);
    } else {
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText('CAUGHT!', w / 2, panelY + 66);
      ctx.fillStyle = '#fff';
      ctx.font = '19px sans-serif';
      ctx.fillText(this.caughtReason, w / 2, panelY + 102);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '16px sans-serif';
      ctx.fillText('The farmer is already preheating the oven…', w / 2, panelY + 130);
      Art.drawFarmer(ctx, w / 2 - 90, panelY + 238, 0.7, 0, 0, true);
      Art.drawTurkey(ctx, w / 2 + 90, panelY + 238, 0.62, { scared: true });
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('Tip: slide under hanging knives, jump the fences, grab feathers to lose him.', w / 2, panelY + 262);
    }
    const stats = this.endStats || { score: Math.floor(this.score), distance: Math.floor(this.distance), zone: zoneAt(this.distance).name };
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`SCORE ${stats.score}   ·   DISTANCE ${stats.distance} m   ·   ${stats.zone}`, w / 2, panelY + 278);
    if (stats.score >= this.best && stats.score > 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('★ NEW BEST SCORE! ★', w / 2, panelY + 298);
    }
    // Restart button
    const bw = 280;
    const bh = 56;
    const bx = w / 2 - bw / 2;
    const by = panelY + 330;
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('↻  RUN AGAIN', w / 2, by + 36);
    this._button(bx, by, bw, bh, 'restart');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '13px sans-serif';
    ctx.fillText('or press SPACE', w / 2, by + bh + 22);
  }
}
