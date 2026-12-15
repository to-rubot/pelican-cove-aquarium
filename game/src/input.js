// Mouse and keyboard input. The game works in a fixed 1280x720 logical
// space; this module converts real pointer positions into that space and
// queues clicks and keys for the main loop to consume once per frame.

import { FIELD } from './config.js';

export function createInput(canvas) {
  const state = {
    mouse: { x: 0, y: 0, inside: false },
    clicks: [],
    keys: [],
  };

  function toLogical(ev) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const drawnW = FIELD.width * scale;
    const drawnH = FIELD.height * scale;
    const offX = rect.left + (rect.width - drawnW) / 2;
    const offY = rect.top + (rect.height - drawnH) / 2;
    return {
      x: (ev.clientX - offX) / scale,
      y: (ev.clientY - offY) / scale,
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toLogical(ev);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = p.x >= 0 && p.x <= FIELD.width && p.y >= 0 && p.y <= FIELD.height;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toLogical(ev);
    state.clicks.push(p);
  });
  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    state.keys.push(ev.key);
  });

  return {
    mouse: state.mouse,
    /** Drain and return the clicks queued since the last call. */
    takeClicks() {
      const out = state.clicks;
      state.clicks = [];
      return out;
    },
    /** Drain and return the keys pressed since the last call. */
    takeKeys() {
      const out = state.keys;
      state.keys = [];
      return out;
    },
  };
}
