// Gobble Run — the world ahead: obstacles, pickups and scenery seeds.
// One clear job: decide what spawns, where, and how the farm scrolls by.
// The game owns the turkey; this module owns everything it runs past.
import { zoneAt } from './turkeyConfig.js';
import { pick, range, chance } from './turkeyRandom.js';

// Widths/heights are in logical pixels (720-high view).
export const OBSTACLE_TYPES = {
  fence: { w: 46, h: 78, ground: true, slideUnder: false, label: 'Fence' },
  haybale: { w: 74, h: 66, ground: true, slideUnder: false, label: 'Hay bale' },
  scarecrow: { w: 56, h: 108, ground: true, slideUnder: false, label: 'Scarecrow' },
  log: { w: 96, h: 44, ground: true, slideUnder: false, label: 'Fallen log' },
  oven: { w: 92, h: 104, ground: true, slideUnder: false, hot: true, label: 'Hot oven' },
  knife: { w: 30, h: 118, ground: false, slideUnder: true, label: 'Carving knife' },
};

export const PICKUP_TYPES = {
  corn: { w: 34, h: 44, value: 25, label: 'Corn' },
  pumpkin: { w: 46, h: 40, value: 100, label: 'Pumpkin' },
  feather: { w: 36, h: 30, value: 150, label: 'Golden feather' },
};

export class TurkeyWorld {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = []; // {type, x, y, w, h, passed, swing}
    this.pickups = []; // {type, x, y, w, h, bob, taken}
    this.nextSpawnX = 900;
    this.scenery = []; // distant decorations {kind, x, scale}
    this.nextSceneryX = 300;
    this.leaves = []; // ambient drifting leaves {x, y, s, spin}
    for (let i = 0; i < 14; i++) {
      this.leaves.push({
        x: this.rng() * 1400,
        y: this.rng() * 420,
        s: 0.6 + this.rng() * 0.9,
        spin: this.rng() * Math.PI * 2,
      });
    }
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawnX = 900;
    this.scenery = [];
    this.nextSceneryX = 300;
  }

  // Advance the world by the scrolled distance; spawn ahead, cull behind.
  update(scrollPx, distance, viewWidth, groundY) {
    const zone = zoneAt(distance);
    while (this.nextSpawnX < scrollPx + viewWidth + 500) {
      this._spawnAt(this.nextSpawnX, zone, groundY);
      const [lo, hi] = zone.spawnGap;
      this.nextSpawnX += range(this.rng, lo, hi);
    }
    while (this.nextSceneryX < scrollPx + viewWidth + 400) {
      this.scenery.push({
        kind: pick(this.rng, ['tree', 'barn', 'pumpkinPatch', 'tree', 'haystack', 'windmill']),
        x: this.nextSceneryX,
        scale: range(this.rng, 0.8, 1.35),
      });
      this.nextSceneryX += range(this.rng, 260, 520);
    }
    const cullX = scrollPx - 300;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > cullX);
    this.pickups = this.pickups.filter((p) => p.x + p.w > cullX);
    this.scenery = this.scenery.filter((s) => s.x > cullX - 200);
    for (const leaf of this.leaves) {
      leaf.x -= scrollPx * 0 + 12 * 0.016;
      leaf.y += 9 * 0.016;
      leaf.spin += 0.02;
      if (leaf.y > 480) {
        leaf.y = -12;
        leaf.x = this.rng() * 1400;
      }
      if (leaf.x < -20) leaf.x = 1400;
    }
  }

  _spawnAt(x, zone, groundY) {
    const roll = this.rng();
    if (roll < 0.62) {
      const type = pick(this.rng, zone.hazards);
      const def = OBSTACLE_TYPES[type];
      const y = type === 'knife' ? groundY - def.h - range(this.rng, 0, 60) : groundY - def.h;
      this.obstacles.push({
        type,
        x,
        y,
        w: def.w,
        h: def.h,
        passed: false,
        swing: this.rng() * Math.PI * 2,
        ground: def.ground,
      });
      // A knife often hangs above a fence: jump the fence, duck the knife.
      if (type === 'fence' && chance(this.rng, 0.3)) {
        this.obstacles.push({
          type: 'knife',
          x: x + 130,
          y: groundY - 118 - 90,
          w: 30,
          h: 118,
          passed: false,
          swing: this.rng() * Math.PI * 2,
          ground: false,
        });
      }
    } else {
      const type = pick(this.rng, zone.pickups);
      const def = PICKUP_TYPES[type];
      const low = chance(this.rng, 0.55);
      this.pickups.push({
        type,
        x,
        y: groundY - def.h - (low ? 26 : 150),
        w: def.w,
        h: def.h,
        bob: this.rng() * Math.PI * 2,
        taken: false,
      });
      // Corn comes in little arcs of three.
      if (type === 'corn') {
        for (let i = 1; i <= 2; i++) {
          this.pickups.push({
            type,
            x: x + i * 52,
            y: groundY - def.h - (low ? 26 : 150) - (i === 1 ? 42 : 0),
            w: def.w,
            h: def.h,
            bob: this.rng() * Math.PI * 2,
            taken: false,
          });
        }
      }
    }
  }
}
