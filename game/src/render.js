// All of the drawing: the three night rooms, every creature and prop in
// them, and the found-difference markers. Pure canvas, no image files —
// the same code draws the game and its screenshots.

import { PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

/** The effective drawing props of an object on one side, or null if absent. */
function propsFor(obj, right) {
  if (!right) {
    if (obj.alt && obj.alt.only) return null;
    return obj;
  }
  if (!obj.alt) return obj;
  if (obj.alt.hide) return null;
  const merged = { ...obj };
  for (const key of Object.keys(obj.alt)) {
    if (key !== 'only' && key !== 'hide') merged[key] = obj.alt[key];
  }
  return merged;
}

// ---------------------------------------------------------------- backdrops

function backdropReef(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0d4a6e');
  g.addColorStop(0.55, PALETTE.water);
  g.addColorStop(1, PALETTE.deepWater);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Moonlight shafts slanting through the water.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#bfe8ff';
  for (const [x, ww] of [[90, 54], [250, 36], [420, 64]]) {
    poly(ctx, [[x, 0], [x + ww, 0], [x + ww - 60, h], [x - 60, h]], '#bfe8ff');
  }
  ctx.restore();
  // Distant rock silhouettes.
  poly(ctx, [[0, 430], [70, 372], [150, 430]], '#083049');
  poly(ctx, [[440, 436], [520, 366], [600, 436]], '#083049');
  poly(ctx, [[190, 444], [268, 398], [340, 444]], '#0a3a56');
  // Sand floor.
  const sg = ctx.createLinearGradient(0, 428, 0, h);
  sg.addColorStop(0, '#d8c08e');
  sg.addColorStop(1, '#a98f5f');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, 436);
  ctx.quadraticCurveTo(300, 418, 600, 440);
  ctx.lineTo(600, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90,70,40,0.35)';
  for (const [x, y] of [[70, 472], [210, 486], [360, 470], [520, 484], [440, 458]]) {
    ellipse(ctx, x, y, 14, 4, 'rgba(90,70,40,0.35)');
  }
}

function backdropJellyHall(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#060d24');
  g.addColorStop(0.7, '#0a1836');
  g.addColorStop(1, '#0d2140');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // The great round window.
  ctx.save();
  circle(ctx, 300, 168, 138, '#0e2c52');
  ctx.beginPath();
  ctx.arc(300, 168, 138, 0, Math.PI * 2);
  ctx.clip();
  const wg = ctx.createRadialGradient(300, 140, 30, 300, 168, 190);
  wg.addColorStop(0, '#1b4a7d');
  wg.addColorStop(1, '#081c38');
  ctx.fillStyle = wg;
  ctx.fillRect(150, 20, 300, 300);
  ctx.restore();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#3a2c18';
  ctx.beginPath();
  ctx.arc(300, 168, 140, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(160, 168);
  ctx.lineTo(440, 168);
  ctx.moveTo(300, 28);
  ctx.lineTo(300, 308);
  ctx.stroke();
  // Floorboards.
  ctx.fillStyle = '#12263f';
  ctx.fillRect(0, 448, w, 52);
  ctx.strokeStyle = 'rgba(120,170,220,0.16)';
  ctx.lineWidth = 2;
  for (let x = 40; x < w; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 448);
    ctx.lineTo(x - 14, 500);
    ctx.stroke();
  }
}

function backdropPengPool(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#071233');
  g.addColorStop(0.5, '#0b2b52');
  g.addColorStop(1, '#0d3a5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Snow banks left and right, pool in the middle bottom.
  ctx.fillStyle = '#e8f3fa';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(150, 262, 300, 306);
  ctx.quadraticCurveTo(460, 262, 600, 302);
  ctx.lineTo(600, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(160,195,225,0.5)';
  for (const [x, y] of [[90, 360], [250, 330], [520, 380], [380, 352]]) {
    ellipse(ctx, x, y, 26, 6, 'rgba(160,195,225,0.5)');
  }
  // The pool.
  const pg = ctx.createLinearGradient(0, 386, 0, 478);
  pg.addColorStop(0, '#2d86b8');
  pg.addColorStop(1, '#155a86');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.ellipse(300, 432, 238, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(300, 432, 238, 50, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,245,255,0.3)';
  for (const rx of [150, 190, 110]) {
    ctx.beginPath();
    ctx.ellipse(300, 438, rx, 26, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  // Falling snow.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [x, y, r] of [[40, 90, 2.4], [140, 150, 1.8], [250, 96, 2.2], [360, 170, 1.7], [440, 84, 2.3], [560, 190, 1.9], [70, 220, 1.7], [520, 250, 2.1], [330, 60, 1.8], [190, 250, 2]]) {
    circle(ctx, x, y, r, 'rgba(255,255,255,0.8)');
  }
}

const BACKDROPS = { reef: backdropReef, jellyhall: backdropJellyHall, pengpool: backdropPengPool };

// ---------------------------------------------------------------- creatures

const DRAW = {
  fish(ctx, p) {
    const s = p.s || 1, d = p.dir || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(d * s, s);
    ellipse(ctx, 0, 0, 30, 15, p.c);
    poly(ctx, [[-26, 0], [-46, -14], [-46, 14]], p.c2);
    poly(ctx, [[-2, -12], [10, -24], [16, -10]], p.c2);
    circle(ctx, 16, -3, 3.4, '#10202e');
    ctx.strokeStyle = 'rgba(16,32,46,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, 0, 13, -0.9, 0.9);
    ctx.stroke();
    ctx.restore();
  },
  angel(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    poly(ctx, [[-24, 0], [16, -26], [22, 0], [16, 26]], p.c);
    poly(ctx, [[-24, 0], [-40, -18], [-38, 4]], p.c2);
    poly(ctx, [[-24, 0], [-40, 18], [-38, -4]], p.c2);
    ctx.fillStyle = p.c2;
    ctx.fillRect(-4, -20, 6, 40);
    circle(ctx, 10, -4, 3.2, '#10202e');
    ctx.restore();
  },
  turtle(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ellipse(ctx, -34, -16, 13, 7, p.c2);
    ellipse(ctx, 30, 16, 13, 7, p.c2);
    ellipse(ctx, 0, 0, 36, 24, p.c);
    ellipse(ctx, 0, 0, 26, 16, p.c2);
    ctx.strokeStyle = 'rgba(20,50,25,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 15);
    ctx.stroke();
    circle(ctx, 44, -4, 10, p.c);
    circle(ctx, 47, -6, 2.4, '#10202e');
    ctx.restore();
  },
  ray(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    poly(ctx, [[0, -16], [58, 6], [0, 20], [-58, 6]], p.c);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(8, 44, -4, 62);
    ctx.stroke();
    circle(ctx, -10, 2, 2.6, '#0d1c28');
    circle(ctx, 10, 2, 2.6, '#0d1c28');
    ctx.restore();
  },
  seahorse(ctx, p) {
    const s = (p.s || 1) * (p.dir || 1);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, p.s || 1);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 2, 17, Math.PI * 0.7, Math.PI * 2.05);
    ctx.stroke();
    circle(ctx, 13, -18, 8, p.c);
    poly(ctx, [[18, -20], [30, -15], [18, -12]], p.c);
    poly(ctx, [[-8, -12], [-20, -24], [-4, -26]], p.c);
    circle(ctx, 15, -19, 1.8, '#10202e');
    ctx.restore();
  },
  starfish(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
      ctx.lineTo(Math.cos(a2) * 7, Math.sin(a2) * 7);
    }
    ctx.closePath();
    ctx.fill();
    circle(ctx, 0, 0, 3, 'rgba(255,255,255,0.55)');
    ctx.restore();
  },
  shell(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(0, 4, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,90,60,0.55)';
    ctx.lineWidth = 2;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.lineTo(dx, -9);
      ctx.stroke();
    }
    ctx.restore();
  },
  coralBranch(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const branch = (x, y, len, ang) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
      ctx.stroke();
    };
    branch(0, 0, 44, 0);
    branch(0, -18, 26, -0.6);
    branch(0, -26, 24, 0.55);
    branch(-8, -34, 16, -0.3);
    branch(10, -40, 14, 0.3);
    ctx.restore();
  },
  coralFan(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 42, Math.PI * 1.08, Math.PI * 1.92);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(40,16,80,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.15 + i * 0.17);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.stroke();
    }
    ctx.restore();
  },
  anemone(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ellipse(ctx, 0, 2, 20, 8, '#7a4a21');
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, 0);
      ctx.quadraticCurveTo(i * 6, -14, i * 8, -22 - Math.abs(i));
      ctx.stroke();
    }
    ctx.restore();
  },
  kelp(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const off of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(off, 52);
      ctx.quadraticCurveTo(off + 12, 10, off - 4, -44);
      ctx.stroke();
      ellipse(ctx, off + 6, -6, 5, 10, p.c);
    }
    ctx.restore();
  },
  bubbles(ctx, p) {
    ctx.strokeStyle = 'rgba(210,240,255,0.8)';
    ctx.lineWidth = 1.6;
    const spots = [[0, 0, 6], [-9, -18, 4.4], [7, -34, 5.2], [-3, -52, 3.6], [10, -66, 4.6]];
    for (let i = 0; i < (p.n || 3) + 1 && i < spots.length; i++) {
      const [dx, dy, r] = spots[i];
      ctx.beginPath();
      ctx.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  },
  chest(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    roundRect(ctx, -30, -8, 60, 26, 4, '#8a5a2b');
    ctx.fillStyle = '#a06a33';
    ctx.beginPath();
    ctx.arc(0, -8, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(-3, -16, 6, 26);
    // The great pearl on the lid — the difference lives here.
    circle(ctx, 0, -26, 9, p.c);
    circle(ctx, -3, -29, 3, 'rgba(255,255,255,0.7)');
    ctx.restore();
  },
  signBoard(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    roundRect(ctx, -104, -19, 208, 38, 8, '#123a56');
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-104, -19, 208, 38, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 21px ' + 'system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.text || '', 0, 1);
    ctx.restore();
  },
  jelly(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI, 0);
    ctx.quadraticCurveTo(28, 12, 14, 12);
    ctx.quadraticCurveTo(7, 5, 0, 12);
    ctx.quadraticCurveTo(-7, 5, -14, 12);
    ctx.quadraticCurveTo(-28, 12, -26, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    circle(ctx, -8, -10, 5, 'rgba(255,255,255,0.5)');
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const off of [-16, -5, 6, 16]) {
      ctx.beginPath();
      ctx.moveTo(off, 12);
      ctx.quadraticCurveTo(off + 5, 30, off - 3, 46);
      ctx.stroke();
    }
    ctx.restore();
  },
  moonDisc(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    circle(ctx, 0, 0, 46, PALETTE.moon);
    circle(ctx, -14, -10, 8, 'rgba(160,150,120,0.5)');
    circle(ctx, 12, 12, 6, 'rgba(160,150,120,0.45)');
    circle(ctx, 16, -16, 4.5, 'rgba(160,150,120,0.4)');
    if (p.phase === 'crescent') {
      // The night side bites a dark disc out of the moon.
      circle(ctx, 20, -8, 40, '#0e2c52');
    }
    ctx.restore();
  },
  star(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
      const a2 = a + Math.PI / 4;
      ctx.lineTo(Math.cos(a2) * 4, Math.sin(a2) * 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
  lantern(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#6b5636';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(0, -16);
    ctx.stroke();
    if (p.lit) {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      g.addColorStop(0, 'rgba(255,190,80,0.75)');
      g.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-34, -34, 68, 68);
    }
    roundRect(ctx, -11, -16, 22, 32, 7, p.lit ? '#ffcf6e' : '#5a6675');
    ctx.fillStyle = '#6b5636';
    ctx.fillRect(-13, -19, 26, 5);
    ctx.fillRect(-13, 14, 26, 5);
    ctx.restore();
  },
  bench(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ctx.fillRect(-72, -12, 144, 9);
    ctx.fillRect(-72, 8, 144, 9);
    ctx.fillRect(-66, -34, 8, 52);
    ctx.fillRect(58, -34, 8, 52);
    ctx.fillRect(-66, 17, 8, 22);
    ctx.fillRect(58, 17, 8, 22);
    ctx.restore();
  },
  cat(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = p.c;
    ellipse(ctx, 0, 0, 17, 13, p.c);
    circle(ctx, 2, -16, 10, p.c);
    poly(ctx, [[-6, -22], [-4, -32], [2, -24]], p.c);
    poly(ctx, [[6, -24], [12, -32], [13, -21]], p.c);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.quadraticCurveTo(-28, 2, -24, -12);
    ctx.stroke();
    ctx.restore();
  },
  plantPot(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    poly(ctx, [[-13, 0], [13, 0], [9, 20], [-9, 20]], '#a5522f');
    ctx.strokeStyle = '#2e9e6b';
    ctx.lineWidth = 3.4;
    for (const off of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(off, -12, off * 1.4, -20);
      ctx.stroke();
    }
    circle(ctx, -11, -22, 5.5, p.c);
    circle(ctx, 0, -27, 6.5, p.c);
    circle(ctx, 11, -22, 5.5, p.c);
    ctx.restore();
  },
  auroraBand(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 15 - i * 4;
      ctx.beginPath();
      ctx.moveTo(-270, 10 + i * 16);
      ctx.bezierCurveTo(-140, -42 + i * 10, 60, 34 - i * 8, 270, -16 + i * 14);
      ctx.stroke();
    }
    ctx.restore();
  },
  iceberg(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    poly(ctx, [[-58, 26], [-30, -28], [-6, -6], [14, -36], [40, -2], [58, 26]], p.c);
    poly(ctx, [[-30, -28], [-6, -6], [-18, 4]], 'rgba(255,255,255,0.75)');
    ctx.restore();
  },
  flag(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#5b4632';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(0, -26);
    ctx.stroke();
    poly(ctx, [[0, -26], [30, -18], [0, -9]], p.c);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text || '', 11, -13);
    ctx.restore();
  },
  igloo(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = '#eef7fc';
    ctx.beginPath();
    ctx.arc(0, 22, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,190,220,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 22, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-46, -2);
    ctx.lineTo(46, -2);
    ctx.stroke();
    // Doorway: lamplit gold at bedtime, dark once the night is done with it.
    ctx.fillStyle = p.lit ? '#ffcf6e' : '#20303e';
    ctx.beginPath();
    ctx.arc(0, 22, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    if (p.lit) circle(ctx, 0, 12, 4, '#fff3c4');
    ctx.restore();
  },
  penguin(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ellipse(ctx, -22, 6, 8, 17, '#20303e');
    ellipse(ctx, 22, 6, 8, 17, '#20303e');
    ellipse(ctx, 0, 0, 24, 32, '#20303e');
    ellipse(ctx, 0, 8, 15, 21, '#f4f9fc');
    if (p.mark) {
      // A small heart-shaped patch of pale feathers on the belly.
      ctx.fillStyle = '#ffb7c9';
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.bezierCurveTo(-8, 6, -3, 1, 0, 6);
      ctx.bezierCurveTo(3, 1, 8, 6, 0, 16);
      ctx.fill();
    }
    circle(ctx, -7, -22, 2.6, '#ffffff');
    circle(ctx, 7, -22, 2.6, '#ffffff');
    poly(ctx, [[-4, -17], [4, -17], [0, -12]], '#ffb340');
    ellipse(ctx, -10, 32, 9, 4, '#ffb340');
    ellipse(ctx, 10, 32, 9, 4, '#ffb340');
    if (p.scarf) {
      ctx.fillStyle = p.scarf;
      ctx.fillRect(-15, -13, 30, 8);
      ctx.fillRect(8, -6, 7, 15);
    }
    ctx.restore();
  },
  chick(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ellipse(ctx, 0, 0, 13, 16, '#8fa9bd');
    ellipse(ctx, 0, 5, 8, 10, '#eef5fa');
    circle(ctx, -4, -7, 1.8, '#10202e');
    circle(ctx, 4, -7, 1.8, '#10202e');
    poly(ctx, [[-3, -3], [3, -3], [0, 0]], '#ffb340');
    ctx.restore();
  },
  fishJump(ctx, p) {
    const s = p.s || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 16, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 17, 8, p.c);
    poly(ctx, [[-14, 0], [-25, -8], [-25, 8]], p.c);
    circle(ctx, 9, -2, 2, '#10202e');
    ctx.restore();
    ctx.restore();
  },
};

/** Draw one whole room picture (600 x 500) at the canvas origin. */
export function drawScene(ctx, scene, right) {
  const bg = BACKDROPS[scene.bg];
  if (bg) bg(ctx, 600, 500);
  for (const obj of scene.objects) {
    const p = propsFor(obj, right);
    if (!p) continue;
    const draw = DRAW[obj.k];
    if (draw) draw(ctx, p);
  }
}

/** The gold ring + tick stamped on both pictures when a difference is found. */
export function drawFoundMarker(ctx, hot, pulse) {
  const r = hot.r * (pulse ? 1 + 0.07 * Math.sin(pulse * 10) : 1);
  ctx.save();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(hot.x, hot.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(5,11,24,0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(hot.x + r - 13, hot.y - r + 3);
  ctx.lineTo(hot.x + r - 7, hot.y - r + 10);
  ctx.lineTo(hot.x + r + 2, hot.y - r - 4);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.good;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(hot.x + r - 13, hot.y - r + 3);
  ctx.lineTo(hot.x + r - 7, hot.y - r + 10);
  ctx.lineTo(hot.x + r + 2, hot.y - r - 4);
  ctx.stroke();
  ctx.restore();
}

/** A soft pulsing ring used by hints and by the staged screenshots. */
export function drawHintRing(ctx, hot, t) {
  const r = hot.r + 5 + 4 * Math.sin(t * 6);
  ctx.save();
  ctx.strokeStyle = 'rgba(87,230,169,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(hot.x, hot.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
