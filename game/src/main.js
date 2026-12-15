// MIDNIGHT AT PELICAN COVE AQUARIUM — the night-shift spot-the-difference
// game. Pelican Cove Aquarium, after closing: in every room, the picture
// on the right is the room as the night left it, and it no longer quite
// matches the room at closing time on the left. Find every difference
// before the doors open.
//
// One canvas, one state machine: title -> play (three rooms) -> final
// report. Clicks work on either picture; a found difference is ringed in
// gold on both. Wrong clicks cost time and points, hints are rationed,
// and the big REMAINING counter in the top bar is the whole shift in
// one number.

import {
  FIELD, PANEL, PALETTE, FONT, ROOM_SECONDS, WRONG_TIME_COST,
  WRONG_SCORE_COST, FOUND_POINTS, STREAK_STEP, CLEAR_TIME_BONUS_PER_SEC,
  HINTS_PER_ROOM, HINT_SCORE_COST, HINT_PULSE_SECONDS, BEST_KEY,
} from './config.js';
import { SCENES, differencesOf, hotspotOf } from './scenes.js';
import { drawScene, drawFoundMarker, drawHintRing } from './render.js';
import { createInput } from './input.js';
import { sound } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const HINT_BUTTON = { x: 1086, y: 640, w: 170, h: 52 };

const game = {
  state: 'title',
  roomIndex: 0,
  found: new Set(),
  score: 0,
  roomStartScore: 0,
  totalFound: 0,
  mistakes: 0,
  streak: 0,
  hintsLeft: HINTS_PER_ROOM,
  timeLeft: ROOM_SECONDS,
  totalTime: 0,
  hintHotIndex: -1,
  hintT: 0,
  wrongMarks: [],
  message: 'Click a difference — on either picture. The gold ring appears on both.',
  clearBonus: 0,
  best: Number(localStorage.getItem(BEST_KEY) || 0),

  scene() {
    return SCENES[this.roomIndex];
  },
  diffs() {
    return differencesOf(this.scene());
  },
  remaining() {
    return this.diffs().length - this.found.size;
  },
  startRoom(index) {
    this.roomIndex = index;
    this.found = new Set();
    this.roomStartScore = this.score;
    this.hintsLeft = HINTS_PER_ROOM;
    this.timeLeft = ROOM_SECONDS;
    this.streak = 0;
    this.hintHotIndex = -1;
    this.hintT = 0;
    this.wrongMarks = [];
  },
  startRun() {
    this.score = 0;
    this.totalFound = 0;
    this.mistakes = 0;
    this.totalTime = 0;
    this.startRoom(0);
    this.state = 'play';
    this.message = 'Room 1: the reef as it was at closing — and as the night left it.';
  },
  markFound(indexes, opts = {}) {
    for (const i of indexes) {
      if (!this.found.has(i)) {
        this.found.add(i);
        this.totalFound += 1;
      }
    }
    if (!opts.silent) sound.found(this.streak);
  },
  useHint() {
    if (this.state !== 'play' || this.hintsLeft <= 0 || this.remaining() === 0) return;
    const open = this.diffs().map((d, i) => i).filter((i) => !this.found.has(i));
    const pick = open[Math.floor(Math.random() * open.length)];
    this.hintHotIndex = pick;
    this.hintT = HINT_PULSE_SECONDS;
    this.hintsLeft -= 1;
    this.score = Math.max(0, this.score - HINT_SCORE_COST);
    this.message = 'Somewhere inside the green ring, the night changed something.';
    sound.hint();
  },
  clickAt(p) {
    if (this.state === 'title') {
      sound.unlock();
      this.startRun();
      return;
    }
    if (this.state === 'clear') {
      if (this.roomIndex + 1 < SCENES.length) {
        this.startRoom(this.roomIndex + 1);
        this.state = 'play';
        this.message = `${this.scene().name}: ${this.scene().sub}.`;
        announce(this);
      } else {
        this.finishRun();
      }
      return;
    }
    if (this.state === 'final' || this.state === 'timeup') {
      this.state = 'title';
      return;
    }
    if (this.state !== 'play') return;
    sound.unlock();
    if (p.x >= HINT_BUTTON.x && p.x <= HINT_BUTTON.x + HINT_BUTTON.w &&
        p.y >= HINT_BUTTON.y && p.y <= HINT_BUTTON.y + HINT_BUTTON.h) {
      this.useHint();
      return;
    }
    const panel = panelAt(p);
    if (!panel) return;
    const local = { x: p.x - panel.x, y: p.y - PANEL.y };
    const diffs = this.diffs();
    for (let i = 0; i < diffs.length; i++) {
      if (this.found.has(i)) continue;
      const hot = hotspotOf(diffs[i]);
      const dx = local.x - hot.x;
      const dy = local.y - hot.y;
      if (dx * dx + dy * dy <= (hot.r + 10) * (hot.r + 10)) {
        this.found.add(i);
        this.totalFound += 1;
        this.streak += 1;
        this.score += FOUND_POINTS + (this.streak - 1) * STREAK_STEP;
        this.hintHotIndex = -1;
        this.hintT = 0;
        sound.found(this.streak);
        this.message = this.remaining() === 0
          ? 'That was the last one — this room matches again.'
          : `Found it — ringed on both pictures. ${this.remaining()} still hiding.`;
        if (this.remaining() === 0) this.clearRoom();
        announce(this);
        return;
      }
    }
    // A wrong click: same in both pictures.
    this.mistakes += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - WRONG_SCORE_COST);
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_TIME_COST);
    this.wrongMarks.push({ x: local.x, y: local.y, panelX: panel.x, t: 0.9 });
    this.message = 'The same in both pictures. The clock loses five seconds.';
    sound.wrong();
    announce(this);
  },
  clearRoom() {
    this.clearBonus = Math.ceil(this.timeLeft) * CLEAR_TIME_BONUS_PER_SEC;
    this.score += this.clearBonus;
    this.state = 'clear';
    sound.clear();
    announce(this);
  },
  finishRun() {
    this.state = 'final';
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem(BEST_KEY, String(this.best));
    }
    announce(this);
  },
};

function panelAt(p) {
  if (p.y < PANEL.y || p.y > PANEL.y + PANEL.height) return null;
  if (p.x >= PANEL.leftX && p.x <= PANEL.leftX + PANEL.width) return { x: PANEL.leftX, right: false };
  if (p.x >= PANEL.rightX && p.x <= PANEL.rightX + PANEL.width) return { x: PANEL.rightX, right: true };
  return null;
}

function announce(g) {
  status.textContent =
    `${g.scene().name}. ${g.found.size} of ${g.diffs().length} differences found, ` +
    `${g.remaining()} remaining. Score ${g.score}.`;
}

// ------------------------------------------------------------------ drawing

function text(str, x, y, size, color, align = 'left', weight = 'normal') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPanel(x, right, g) {
  ctx.save();
  ctx.fillStyle = '#02070f';
  ctx.fillRect(x - 5, PANEL.y - 5, PANEL.width + 10, PANEL.height + 10);
  ctx.translate(x, PANEL.y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL.width, PANEL.height);
  ctx.clip();
  drawScene(ctx, g.scene(), right);
  // Found markers and feedback, in panel coordinates.
  const diffs = g.diffs();
  diffs.forEach((d, i) => {
    if (g.found.has(i)) drawFoundMarker(ctx, hotspotOf(d), 0);
  });
  if (g.hintT > 0 && g.hintHotIndex >= 0 && !g.found.has(g.hintHotIndex)) {
    drawHintRing(ctx, hotspotOf(diffs[g.hintHotIndex]), g.hintT);
  }
  for (const m of g.wrongMarks) {
    if (m.panelX !== x) continue;
    ctx.strokeStyle = 'rgba(255,107,107,0.9)';
    ctx.lineWidth = 4;
    const r = 11;
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r);
    ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r);
    ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
  }
  // Picture caption tag.
  ctx.fillStyle = 'rgba(3,10,20,0.72)';
  ctx.fillRect(10, 10, right ? 168 : 182, 30);
  ctx.restore();
  text(right ? 'AFTER MIDNIGHT' : 'AT CLOSING TIME', x + 20, PANEL.y + 25, 15,
    right ? '#ffb3b3' : '#bfe3ff', 'left', 'bold');
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 5, PANEL.y - 5, PANEL.width + 10, PANEL.height + 10);
}

function drawHud(g) {
  ctx.fillStyle = '#081527';
  ctx.fillRect(0, 0, FIELD.width, 72);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 72, FIELD.width, 3);
  text('PELICAN COVE AQUARIUM', 24, 26, 19, PALETTE.ink, 'left', 'bold');
  text('the night shift — spot the difference', 24, 52, 14, PALETTE.muted);
  // The counter the whole game hangs on.
  const remain = g.remaining();
  text('REMAINING', 640, 20, 14, PALETTE.muted, 'center', 'bold');
  text(String(remain), 640, 50, 34, remain <= 2 ? PALETTE.good : PALETTE.gold, 'center', 'bold');
  text(`FOUND ${g.found.size} / ${g.diffs().length}`, 742, 50, 16, PALETTE.ink, 'left', 'bold');
  const mm = Math.floor(Math.max(0, g.timeLeft) / 60);
  const ss = Math.floor(Math.max(0, g.timeLeft) % 60);
  text(`TIME ${mm}:${String(ss).padStart(2, '0')}`, 1010, 26, 19,
    g.timeLeft <= 30 && g.state === 'play' ? PALETTE.bad : PALETTE.ink, 'right', 'bold');
  text(`SCORE ${g.score}`, 1256, 26, 19, PALETTE.ink, 'right', 'bold');
  text(`BEST ${Math.max(g.best, g.score)}`, 1256, 52, 14, PALETTE.muted, 'right');
}

function drawFooter(g) {
  const y = 606;
  ctx.fillStyle = '#081527';
  ctx.fillRect(0, y, FIELD.width, FIELD.height - y);
  text(g.message, 24, y + 26, 17, PALETTE.ink);
  text('Click a difference on either picture  ·  H hint  ·  R restart room  ·  Enter next', 24, y + 58, 14, PALETTE.muted);
  text(g.scene().name, 24, y + 86, 14, PALETTE.goldSoft, 'left', 'bold');
  // Room progress pips.
  SCENES.forEach((s, i) => {
    const cx = 560 + i * 34;
    ctx.beginPath();
    ctx.arc(cx, y + 82, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < g.roomIndex || (i === g.roomIndex && g.state !== 'play' && g.totalFound > 0 && g.remaining() === 0)
      ? PALETTE.good : i === g.roomIndex ? PALETTE.gold : '#33506e';
    ctx.fill();
  });
  text(`mistakes ${g.mistakes} · streak ${g.streak}`, 700, y + 82, 14, PALETTE.muted);
  // Hint button.
  const canHint = g.state === 'play' && g.hintsLeft > 0;
  ctx.fillStyle = canHint ? '#14532d' : '#22344a';
  ctx.beginPath();
  ctx.roundRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 10);
  ctx.fill();
  ctx.strokeStyle = canHint ? PALETTE.good : '#33506e';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(`HINT × ${g.hintsLeft}`, HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 20, 17,
    canHint ? '#d9ffef' : PALETTE.muted, 'center', 'bold');
  text(`-${60} pts`, HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 40, 12, PALETTE.muted, 'center');
}

function overlay(title, lines, foot) {
  ctx.fillStyle = 'rgba(3,8,18,0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 780, h = 380, x = (FIELD.width - w) / 2, y = (FIELD.height - h) / 2 - 20;
  ctx.fillStyle = '#0a1c33';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  const titleSize = title.length > 38 ? 26 : 34;
  text(title, FIELD.width / 2, y + 62, titleSize, PALETTE.goldSoft, 'center', 'bold');
  lines.forEach((line, i) => {
    text(line, FIELD.width / 2, y + 118 + i * 34, 18, PALETTE.ink, 'center');
  });
  text(foot, FIELD.width / 2, y + h - 42, 16, PALETTE.muted, 'center');
}

function draw(g) {
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawPanel(PANEL.leftX, false, g);
  drawPanel(PANEL.rightX, true, g);
  // The "VS the night" seam between the pictures.
  text('≠', 640, PANEL.y + PANEL.height / 2, 40, PALETTE.gold, 'center', 'bold');
  drawHud(g);
  drawFooter(g);

  if (g.state === 'title') {
    overlay('MIDNIGHT AT PELICAN COVE AQUARIUM', [
      'The aquarium closed at six. By midnight, every room has changed —',
      'a fish the wrong colour, a cat that was never there, a sign misspelled.',
      '',
      'Left: the room at closing time. Right: the room after midnight.',
      'Click each difference on either picture and ring it in gold.',
      'Three rooms, seven differences each. Wrong clicks cost time.',
    ], 'Click or press Enter to start the night shift');
  } else if (g.state === 'clear') {
    const last = g.roomIndex + 1 >= SCENES.length;
    overlay(last ? 'THE LAST ROOM MATCHES AGAIN' : 'ROOM RESTORED', [
      `${g.scene().name} — all ${g.diffs().length} differences found.`,
      `Time bonus +${g.clearBonus} points.`,
      '',
      last ? 'The doors open at dawn. The aquarium is itself again.'
           : 'The next room is waiting, and the night has been busy there too.',
    ], last ? 'Click or press Enter for the night-shift report' : 'Click or press Enter for the next room');
  } else if (g.state === 'timeup') {
    overlay('THE DOORS OPEN — WITH THE ROOM STILL WRONG', [
      `Time ran out in ${g.scene().name} with ${g.remaining()} differences still hiding.`,
      `Score so far: ${g.score}. The night keeps its secrets this time.`,
    ], 'Click or press Enter to go back to the title');
  } else if (g.state === 'final') {
    overlay('NIGHT-SHIFT REPORT — PELICAN COVE AQUARIUM', [
      `All three rooms restored: ${g.totalFound} of 21 differences found.`,
      `Final score ${g.score}   ·   best ${Math.max(g.best, g.score)}   ·   mistakes ${g.mistakes}`,
      '',
      'The reef is the right colour, the moon is full,',
      'and every penguin is wearing its own scarf.',
    ], 'Click or press Enter to work another shift');
  }
}

// ------------------------------------------------------------------ loop

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) applyShot(game, shotName);
announce(game);

let last = performance.now();
let lastWholeSecond = Math.ceil(game.timeLeft);

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  for (const p of input.takeClicks()) game.clickAt(p);
  for (const key of input.takeKeys()) {
    if (key === 'Enter' || key === ' ') {
      game.clickAt({ x: FIELD.width / 2, y: FIELD.height / 2 });
    } else if (key === 'h' || key === 'H') {
      game.useHint();
    } else if (key === 'r' || key === 'R') {
      if (game.state === 'play') {
        game.score = game.roomStartScore;
        const totalBefore = game.totalFound - game.found.size;
        game.startRoom(game.roomIndex);
        game.totalFound = totalBefore;
        game.message = 'Room restarted — the score is back to where the room began.';
      }
    }
  }

  if (game.state === 'play' && !shotName) {
    game.timeLeft -= dt;
    game.totalTime += dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.state = 'timeup';
      sound.wrong();
      announce(game);
    }
  }
  if (game.hintT > 0) game.hintT = Math.max(0, game.hintT - dt);
  for (const m of game.wrongMarks) m.t -= dt;
  game.wrongMarks = game.wrongMarks.filter((m) => m.t > 0);

  // Scale the fixed logical field to the window, letterboxed.
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
  draw(game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
