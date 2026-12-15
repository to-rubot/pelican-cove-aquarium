// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The two picture panels. Scene coordinates inside a panel run 0..600 x 0..500. */
export const PANEL = { y: 86, width: 600, height: 500, leftX: 24, rightX: 656, gap: 32 };

export const HUD = { barHeight: 72, footY: 606 };

/** Seconds on the clock per room. A wrong click costs time as well as points. */
export const ROOM_SECONDS = 210;
export const WRONG_TIME_COST = 5;
export const WRONG_SCORE_COST = 25;

/** Points for a found difference, before the streak and time bonuses. */
export const FOUND_POINTS = 100;
export const STREAK_STEP = 10;
export const CLEAR_TIME_BONUS_PER_SEC = 2;

/** Hints per room: a hint rings one unfound difference, at a price. */
export const HINTS_PER_ROOM = 2;
export const HINT_SCORE_COST = 60;
export const HINT_PULSE_SECONDS = 2.4;

export const PALETTE = {
  night: '#050b18',
  deepWater: '#07263f',
  water: '#0b3d5c',
  shallow: '#14607f',
  sand: '#c9b083',
  gold: '#f6c453',
  goldSoft: '#ffd97a',
  ink: '#eaf4ff',
  muted: '#8fb3cc',
  panel: '#0a1a2e',
  panelEdge: '#2e5f86',
  good: '#57e6a9',
  bad: '#ff6b6b',
  moon: '#f4ecd8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best night-shift score is kept between visits (this browser only). */
export const BEST_KEY = 'pelican-cove.best';
