// Gobble Run — bootstrap: wire the canvas, the game and the screenshot
// staging together, then run the animation loop. No other job.
import { GobbleRunGame } from './turkeyGame.js';
import { stageShot } from './turkeyShots.js';

const canvas = document.getElementById('game');
const game = new GobbleRunGame(canvas);

// Test/debug handle: the play-through checks read state through this.
window.GOBBLE_RUN = game;

const staged = stageShot(game);

if (!staged) {
  let last = performance.now();
  const frame = (now) => {
    const dt = (now - last) / 1000;
    last = now;
    game.update(dt);
    game.draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
} else {
  // Staged screenshots are one rendered frame; keep the clock honest so
  // a later interaction still animates.
  let last = performance.now();
  const frame = (now) => {
    const dt = (now - last) / 1000;
    last = now;
    game.time += dt;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
