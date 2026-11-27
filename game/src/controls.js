// Keyboard + mouse input for Turkey Run. The game listens on the window
// so clicks anywhere and the documented keys all work; every action is
// exposed both as a held state (for running and sliding) and as a
// one-frame edge (for jumping, dashing and restarting), so a held key
// never double-fires an action.

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyH: 'hide',
  KeyR: 'restart',
  KeyM: 'mute',
  Enter: 'confirm',
};

export class Controls {
  constructor(canvas, onFirstGesture) {
    this.held = { left: false, right: false, jump: false, slide: false, dash: false, hide: false };
    this.pressed = { jump: false, dash: false, hide: false, restart: false, mute: false, confirm: false };
    this.mouseJump = false;
    this.mouseDash = false;
    this._gestured = false;
    this._onFirstGesture = onFirstGesture || (() => {});

    window.addEventListener('keydown', (e) => {
      const action = KEYMAP[e.code];
      if (!action) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      this._gesture();
      if (action === 'restart' || action === 'mute' || action === 'confirm') {
        if (!e.repeat) this.pressed[action] = true;
        return;
      }
      if (action === 'jump' || action === 'dash' || action === 'hide') {
        if (!e.repeat) this.pressed[action] = true;
      }
      this.held[action] = true;
    });
    window.addEventListener('keyup', (e) => {
      const action = KEYMAP[e.code];
      if (!action) return;
      if (action in this.held) this.held[action] = false;
    });
    canvas.addEventListener('mousedown', (e) => {
      this._gesture();
      if (e.button === 0) this.mouseJump = true;
      if (e.button === 2) this.mouseDash = true;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('blur', () => {
      for (const k of Object.keys(this.held)) this.held[k] = false;
    });
  }

  _gesture() {
    if (!this._gestured) {
      this._gestured = true;
      this._onFirstGesture();
    }
  }

  // True once, on the frame the key or click first lands.
  consume(action) {
    if (action === 'jump' && this.mouseJump) {
      this.mouseJump = false;
      return true;
    }
    if (action === 'dash' && this.mouseDash) {
      this.mouseDash = false;
      return true;
    }
    if (this.pressed[action]) {
      this.pressed[action] = false;
      return true;
    }
    return false;
  }

  // Clear all one-frame edges at the end of a frame.
  endFrame() {
    for (const k of Object.keys(this.pressed)) this.pressed[k] = false;
    this.mouseJump = false;
    this.mouseDash = false;
  }
}
