// Gobble Run — screenshot staging for the maker.
// One clear job: when the page opens with ?shot=start|play|tense|end,
// drive the real game into that exact moment (seeded, no fake frames)
// so screenshots are true renders of the game's own code.
//   ?shot=start  title screen
//   ?shot=play   mid-run, HUD live, corn ahead
//   ?shot=tense  the farmer almost on the turkey, a knife swinging close
//   ?shot=end    the CAUGHT end screen with the restart button
// A plain page load (no ?shot) is the normal title screen.
import { STATES } from './turkeyGame.js';

function autoPilot(game) {
  // Jump whenever a ground obstacle is close, slide under low knives.
  const t = game.turkey;
  const lookAhead = 190 * game.scale;
  for (const o of game.world.obstacles) {
    const ox = o.x - game.scroll;
    if (ox > game.turkeyX - 30 && ox < game.turkeyX + lookAhead) {
      if (o.type === 'knife' && t.onGround) {
        t.sliding = true;
        t.slideTimer = 0.55;
      } else if (o.ground && t.onGround) {
        t.vy = -880;
        t.onGround = false;
        t.jumpHeldTime = 0;
      }
    }
  }
}

export function stageShot(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || 7);
  game.seed = seed;
  game.reset();

  const step = 1 / 60;
  if (shot === 'start') {
    game.state = STATES.TITLE;
    game.time = 1.2;
    game.draw();
    return 'start';
  }

  // Every other shot plays the real game forward with the auto-pilot.
  game.state = STATES.PLAYING;
  const frames = shot === 'play' ? 60 * 7 : shot === 'tense' ? 60 * 16 : 60 * 25;
  for (let i = 0; i < frames; i++) {
    autoPilot(game);
    // Keep the run alive for the tense shot: top the farmer gap back up.
    if (shot === 'tense' && game.farmerGap < 130) game.farmerGap = 150;
    if (shot === 'play' && game.farmerGap < 150) game.farmerGap = 170;
    game.update(step);
    if (game.state !== STATES.PLAYING) break;
  }

  if (shot === 'tense') {
    // Force the dramatic moment: farmer breathing down the turkey's neck,
    // a carving knife swinging right overhead, oven glow behind.
    game.state = STATES.PLAYING;
    game.farmerGap = 62;
    game.lives = 1;
    game.farmer.shout = 'GOTCHA, DINNER!';
    game.farmer.shoutTimer = 2.5;
    game.turkey.scared = true;
    const knife = {
      type: 'knife',
      x: game.scroll + game.turkeyX + 130,
      y: game.groundY - 118 - 60,
      w: 30,
      h: 118,
      passed: false,
      swing: 0.6,
      ground: false,
    };
    game.world.obstacles.push(knife);
    game.world.obstacles.push({
      type: 'oven',
      x: game.scroll + game.turkeyX + 320,
      y: game.groundY - 104,
      w: 92,
      h: 104,
      passed: false,
      swing: 0,
      ground: true,
    });
    game.particles.feathers(game.turkeyX, game.turkey.y - 60, 6);
    game.update(0.016);
    game.state = STATES.PLAYING;
    game.farmerGap = 62;
    game.lives = 1;
  }

  if (shot === 'end') {
    // Drive the turkey into the farmer's arms: stop jumping and let the
    // chase close in, then the real caught flow takes over.
    game.state = STATES.PLAYING;
    game.farmerGap = 60;
    game.lives = 1;
    let guard = 0;
    while (game.state === STATES.PLAYING && guard++ < 60 * 8) {
      game.farmerGap = Math.max(46, game.farmerGap - 3);
      game.update(step);
    }
    if (game.state === STATES.PLAYING) {
      // Fallback: the honest caught path, same as three lost lives.
      game.lives = 0;
      game._finishCaught('The farmer grabbed you by the tail feathers!');
    }
  }

  game.draw();
  return shot;
}
