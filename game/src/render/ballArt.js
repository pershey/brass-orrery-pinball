// The ball: polished steel with a moving reflection, a shadow on the table and a short motion trail.

import { withAlpha, drawGlow } from './brush.js';

function drawTrail(ctx, ball) {
  const points = ball.trail.length / 2;
  for (let i = 0; i < points; i++) {
    const fade = (i + 1) / (points + 1);
    ctx.fillStyle = withAlpha('#cfe4ff', 0.22 * fade);
    ctx.beginPath();
    ctx.arc(ball.trail[i * 2], ball.trail[i * 2 + 1], ball.r * (0.45 + 0.5 * fade), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** `lift` raises a ball that is riding a ramp: it is drawn larger, with its shadow further away. */
export function drawBall(ctx, ball, lift = 0) {
  const radius = ball.r * (1 + lift * 0.14);
  if (Math.hypot(ball.vx, ball.vy) > 500 || ball.rail) drawTrail(ctx, ball);
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 4 + lift * 6, ball.y + 6 + lift * 9, radius, radius * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  // A faint halo lifts the ball off the dark felt so the eye can follow it.
  drawGlow(ctx, ball.x, ball.y, radius * 2.3, '#bcd6ff', 0.35);
  const steel = ctx.createRadialGradient(ball.x - radius * 0.38, ball.y - radius * 0.42, radius * 0.08, ball.x, ball.y, radius);
  steel.addColorStop(0, '#ffffff');
  steel.addColorStop(0.28, '#e9eef6');
  steel.addColorStop(0.7, '#8d98aa');
  steel.addColorStop(1, '#2b3240');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // A reflected band that turns as the ball rolls.
  ctx.strokeStyle = 'rgba(40,60,110,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, radius * 0.62, ball.roll, ball.roll + 1.5);
  ctx.stroke();
}
