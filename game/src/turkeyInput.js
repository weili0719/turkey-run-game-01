// Gobble Run — keyboard, mouse and touch input.
// One clear job: turn physical input into game intents (jump, slide,
// start, restart, pause, mute) and report clicks for the menu buttons.
export class TurkeyInput {
  constructor(canvas) {
    this.jumpHeld = false;
    this.jumpPressed = false; // edge-triggered, consumed by the game loop
    this.slideHeld = false;
    this.slidePressed = false;
    this.anyPressed = false;
    this.clicks = []; // {x, y} in canvas CSS pixels, consumed by the game
    this._keys = new Set();

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this._keys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.jumpHeld = true;
        this.jumpPressed = true;
        this.anyPressed = true;
        e.preventDefault();
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.slideHeld = true;
        this.slidePressed = true;
        this.anyPressed = true;
        e.preventDefault();
      }
      if (e.code === 'Enter' || e.code === 'KeyR') this.anyPressed = true;
      if (e.code === 'KeyP') this._pausePressed = true;
      if (e.code === 'KeyM') this._mutePressed = true;
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.jumpHeld = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    });
    window.addEventListener('blur', () => {
      this.jumpHeld = false;
      this.slideHeld = false;
    });

    const pushClick = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({ x: clientX - rect.left, y: clientY - rect.top });
      this.anyPressed = true;
    };
    canvas.addEventListener('pointerdown', (e) => {
      pushClick(e.clientX, e.clientY);
      this.jumpHeld = true;
      this.jumpPressed = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.jumpHeld = false;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  get pausePressed() {
    const v = !!this._pausePressed;
    this._pausePressed = false;
    return v;
  }

  get mutePressed() {
    const v = !!this._mutePressed;
    this._mutePressed = false;
    return v;
  }

  consumeEdges() {
    const edges = { jump: this.jumpPressed, slide: this.slidePressed, any: this.anyPressed };
    this.jumpPressed = false;
    this.slidePressed = false;
    this.anyPressed = false;
    return edges;
  }

  consumeClicks() {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }
}
