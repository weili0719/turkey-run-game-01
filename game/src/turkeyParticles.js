// Gobble Run — particles: dust, feathers, leaves, sparkles, smoke.
// One clear job: short-lived visual feedback for running, hits and pickups.
export class TurkeyParticles {
  constructor() {
    this.list = [];
  }

  clear() {
    this.list = [];
  }

  dust(x, y, n = 1) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'dust',
        x: x - Math.random() * 8,
        y: y - Math.random() * 4,
        vx: -40 - Math.random() * 60,
        vy: -20 - Math.random() * 40,
        life: 0.5 + Math.random() * 0.3,
        age: 0,
        size: 5 + Math.random() * 7,
      });
    }
  }

  feathers(x, y, n = 10) {
    const colours = ['#8a5a2e', '#d9a05b', '#fff3d6', '#6b4423'];
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'feather',
        x,
        y,
        vx: -120 + Math.random() * 260,
        vy: -260 + Math.random() * 160,
        life: 0.9 + Math.random() * 0.7,
        age: 0,
        size: 6 + Math.random() * 8,
        colour: colours[i % colours.length],
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  sparkle(x, y, colour = '#ffd94d', n = 8) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      this.list.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * (60 + Math.random() * 90),
        vy: Math.sin(a) * (60 + Math.random() * 90),
        life: 0.4 + Math.random() * 0.3,
        age: 0,
        size: 3 + Math.random() * 4,
        colour,
      });
    }
  }

  smoke(x, y) {
    this.list.push({
      kind: 'smoke',
      x: x + (Math.random() - 0.5) * 20,
      y,
      vx: -12 + Math.random() * 24,
      vy: -46 - Math.random() * 30,
      life: 1.1 + Math.random() * 0.5,
      age: 0,
      size: 8 + Math.random() * 8,
    });
  }

  leaves(x, y, n = 5) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'leaf',
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 20,
        vx: -30 - Math.random() * 60,
        vy: 20 + Math.random() * 50,
        life: 1.2,
        age: 0,
        size: 5 + Math.random() * 6,
        colour: ['#e07b2e', '#d9a441', '#b8452a'][i % 3],
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'feather' || p.kind === 'leaf') {
        p.vy += 260 * dt;
        p.vx *= 1 - 1.4 * dt;
        p.spin += 5 * dt;
      }
      if (p.kind === 'smoke') {
        p.size += 14 * dt;
        p.vx *= 1 - dt;
      }
      if (p.kind === 'dust') p.size += 6 * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    for (const p of this.list) {
      const t = 1 - p.age / p.life;
      if (p.kind === 'dust') {
        ctx.globalAlpha = 0.35 * t;
        ctx.fillStyle = '#d9c39a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'feather' || p.kind === 'leaf') {
        ctx.globalAlpha = t;
        ctx.fillStyle = p.colour;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = t;
        ctx.fillStyle = p.colour;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * t + 1, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'smoke') {
        ctx.globalAlpha = 0.22 * t;
        ctx.fillStyle = '#8a8a8a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
