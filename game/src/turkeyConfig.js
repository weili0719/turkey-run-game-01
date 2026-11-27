// Gobble Run — tuning constants and zone table.
// One clear job: every number the game balances on lives here, so the
// difficulty curve, the zones and the scoring can be tuned in one place.
export const GAME_TITLE = 'GOBBLE RUN';
export const GAME_SUBTITLE = "A Turkey's Great Thanksgiving Escape";

export const WORLD = {
  viewHeight: 720, // logical height; the canvas scales to its real size
  groundRatio: 0.82, // ground line as a fraction of canvas height
  escapeDistance: 2500, // metres to the forest: reach it and you escape
  baseSpeed: 340, // px/s at the start, ramps up with distance
  maxSpeed: 760,
  speedRamp: 0.16, // extra px/s per metre travelled
  gravity: 2400,
  jumpVelocity: 880,
  jumpHoldBoost: 520, // extra upward velocity while jump is held
  slideTime: 0.55, // seconds a slide lasts
  stumbleInvincible: 1.4, // seconds of mercy after a hit
  farmerStartGap: 210, // px between turkey and farmer at the start
  farmerCatchGap: 46, // gap at or below this means caught
  farmerRecover: 26, // px the gap grows per clean second
  farmerLunge: 74, // px the gap shrinks on a stumble
};

export const SCORE = {
  perMetre: 1,
  corn: 25,
  pumpkin: 100,
  goldenFeather: 150,
  zoneBonus: 200, // bonus when a new zone is reached
};

// The escape route: four stages from the farmyard to the forest.
// Each zone names its scenery, its hazards and how tight the spawns get.
export const ZONES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    sky: ['#ffd98e', '#ff9d5c'],
    ground: '#b97a3e',
    grass: '#7fae4c',
    hazards: ['fence', 'haybale'],
    pickups: ['corn'],
    spawnGap: [420, 640],
  },
  {
    name: 'THE CORNFIELD',
    from: 600,
    sky: ['#ffc46b', '#f07f3e'],
    ground: '#a86f33',
    grass: '#c2a13a',
    hazards: ['fence', 'haybale', 'scarecrow'],
    pickups: ['corn', 'pumpkin'],
    spawnGap: [380, 580],
  },
  {
    name: 'THE KITCHEN YARD',
    from: 1400,
    sky: ['#e88a4f', '#b64a2e'],
    ground: '#8a5a2e',
    grass: '#8f7a3a',
    hazards: ['oven', 'knife', 'fence'],
    pickups: ['corn', 'pumpkin', 'feather'],
    spawnGap: [340, 520],
  },
  {
    name: 'THE FOREST EDGE',
    from: 2100,
    sky: ['#f7b95e', '#d96f35'],
    ground: '#6f5a2a',
    grass: '#5d8a3c',
    hazards: ['log', 'knife', 'oven'],
    pickups: ['corn', 'feather'],
    spawnGap: [320, 480],
  },
];

export function zoneAt(distance) {
  let zone = ZONES[0];
  for (const z of ZONES) if (distance >= z.from) zone = z;
  return zone;
}
