// The ball: chromed steel that mirrors the sky above and the table below, with a mark that turns as it rolls
// and spins, a shadow on the table and a streak of light behind it when it moves fast.

import { drawGlow } from './brush.js';

/** The ball's recent path as a tapering streak. */
function drawStreak(ctx, ball, radius) {
  const points = ball.trail.length / 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < points; i++) {
    const fade = (i + 1) / (points + 1);
    const nextX = i + 1 < points ? ball.trail[i * 2 + 2] : ball.x;
    const nextY = i + 1 < points ? ball.trail[i * 2 + 3] : ball.y;
    ctx.strokeStyle = `rgba(190,215,255,${0.2 * fade})`;
    ctx.lineWidth = radius * 1.7 * fade;
    ctx.beginPath();
    ctx.moveTo(ball.trail[i * 2], ball.trail[i * 2 + 1]);
    ctx.lineTo(nextX, nextY);
    ctx.stroke();
  }
}

/** `lift` raises a ball that is riding a ramp: it is drawn larger, with its shadow further away. */
export function drawBall(ctx, ball, lift = 0) {
  const { x, y } = ball;
  const radius = ball.r * (1 + lift * 0.14);
  if (Math.hypot(ball.vx, ball.vy) > 420 || ball.rail) drawStreak(ctx, ball, radius);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(x + 4 + lift * 6, y + 6 + lift * 9, radius, radius * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  // A faint halo lifts the ball off the dark sky so the eye can follow it.
  drawGlow(ctx, x, y, radius * 2.4, '#bcd6ff', 0.4);
  const chrome = ctx.createLinearGradient(0, y - radius, 0, y + radius);
  chrome.addColorStop(0, '#ffffff');
  chrome.addColorStop(0.42, '#a9b9d6');
  chrome.addColorStop(0.5, '#1a2140');
  chrome.addColorStop(0.78, '#55648a');
  chrome.addColorStop(1, '#d6e2f8');
  ctx.fillStyle = chrome;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // The mark that shows the ball turning, then the highlight of the lamp overhead.
  ctx.fillStyle = 'rgba(12,18,44,0.6)';
  ctx.beginPath();
  ctx.arc(x + Math.cos(ball.roll) * radius * 0.5, y + Math.sin(ball.roll) * radius * 0.5, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
  const shine = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.45, 0, x - radius * 0.35, y - radius * 0.45, radius * 0.6);
  shine.addColorStop(0, 'rgba(255,255,255,0.95)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}
