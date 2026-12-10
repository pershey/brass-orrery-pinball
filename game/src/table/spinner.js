// The spinner in the right orbit lane: a ball passing under it sets it turning, and every half turn scores.
// A faster ball spins it longer.

import { SPINNER_SPOT } from './layout.js';

const SPIN_PER_SPEED = 0.045;
const SPIN_DRAG = 1.7;

export function createSpinner() {
  return { ...SPINNER_SPOT, angle: 0, spin: 0, counted: 0 };
}

/** A ball crossing the spinner's line pushes it round in the direction it travels. */
export function pushSpinner(table, ball) {
  const spinner = table.spinner;
  const crossed = (ball.prevY - spinner.y) * (ball.y - spinner.y) < 0;
  if (!crossed || ball.x < spinner.x0 || ball.x > spinner.x1) return;
  spinner.spin += ball.vy * SPIN_PER_SPEED;
}

/** Turns the spinner, slows it, and reports each half turn. */
export function turnSpinner(table, dt) {
  const spinner = table.spinner;
  if (spinner.spin === 0) return;
  spinner.angle += spinner.spin * dt;
  spinner.spin *= Math.exp(-SPIN_DRAG * dt);
  const halfTurns = Math.floor(Math.abs(spinner.angle) / Math.PI);
  while (spinner.counted < halfTurns) {
    spinner.counted++;
    table.events.push({ type: 'spin', x: (spinner.x0 + spinner.x1) / 2, y: spinner.y });
  }
  if (Math.abs(spinner.spin) < 2.5) {
    spinner.spin = 0;
    spinner.angle = 0;
    spinner.counted = 0;
  }
}
