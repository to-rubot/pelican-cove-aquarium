// Staged scenes for the entry's screenshots, selected with ?shot=<name>.
// Each one puts the real game into a real, reachable state — the same
// state machine, the same rendering — so a screenshot is always an honest
// render of the game itself, never a mock-up.
//
//   cover  Room 1 mid-shift: 3 differences found and ringed, 4 still
//          hiding, the REMAINING counter at 4 — the game's whole idea
//          in one frame.
//   jelly  Room 2 mid-shift: 2 found, 5 to go, a hint ring pulsing.
//   title  The title screen over the darkened reef.
//   end    The final night-shift report.

import { ROOM_SECONDS } from './config.js';

export function applyShot(game, name) {
  if (name === 'cover') {
    game.startRoom(0);
    game.state = 'play';
    game.markFound([0, 3, 5], { silent: true });
    game.score = 340;
    game.streak = 2;
    game.timeLeft = 147;
    game.message = 'The seahorse is facing the wrong way — that is three. Four still hide.';
  } else if (name === 'jelly') {
    game.startRoom(1);
    game.state = 'play';
    game.markFound([1, 4], { silent: true });
    game.score = 890;
    game.totalFound = 9;
    game.hintsLeft = 1;
    game.timeLeft = 163;
    game.hintHotIndex = 0;
    game.hintT = 1.1;
    game.message = 'A hint shimmers over the Moon Hall. Five differences still hide.';
  } else if (name === 'title') {
    game.state = 'title';
  } else if (name === 'end') {
    game.startRoom(2);
    game.markFound([0, 1, 2, 3, 4, 5, 6], { silent: true });
    game.state = 'final';
    game.score = 2840;
    game.totalFound = 21;
    game.mistakes = 6;
    game.totalTime = ROOM_SECONDS * 3 - 402;
    game.message = '';
  }
}
