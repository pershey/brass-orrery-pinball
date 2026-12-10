// Takes the screenshots in shots.json: serves game/, opens each scene in headless Chrome at 1280 x 800 and
// saves what the game drew as a JPEG under screenshots/. Standard library only (Node 22's WebSocket and
// fetch speak the DevTools protocol).
//
//   node tools/capture.mjs [only-this-name.jpg]
//   CHROME=/path/to/chrome node tools/capture.mjs

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveGame } from './serve.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SERVER_PORT = 8139;
const DEBUG_PORT = 9339;
const SIZE = { width: 1280, height: 800 };
const MAX_BYTES = 250 * 1024;   // the gate allows 256 KiB an image

const CHROME_PATHS = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function waitFor(what, attempt, tries = 100) {
  for (let i = 0; i < tries; i++) {
    const value = await attempt().catch(() => null);
    if (value) return value;
    await sleep(100);
  }
  throw new Error(`timed out waiting for ${what}`);
}

/** A DevTools protocol session over one WebSocket: send(method, params) resolves with the result. */
function openSession(url) {
  const socket = new WebSocket(url);
  const waiting = new Map();
  let nextId = 1;
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    const pending = waiting.get(message.id);
    if (!pending) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    waiting.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  return new Promise((ready, failed) => {
    socket.addEventListener('open', () => ready({ send, close: () => socket.close() }));
    socket.addEventListener('error', () => failed(new Error('could not reach Chrome')));
  });
}

async function captureScene(session, shot) {
  await session.send('Page.navigate', { url: `http://127.0.0.1:${SERVER_PORT}/index.html${shot.query}` });
  await waitFor(`scene ${shot.query}`, async () => {
    const { result } = await session.send('Runtime.evaluate', { expression: 'document.documentElement.dataset.shot || ""' });
    if (result.value === 'not-found') throw new Error(`scene ${shot.query} never came up in play`);
    return result.value === 'ready';
  }, 600);
  await sleep(150);
  for (let quality = 92; quality >= 50; quality -= 6) {
    const { data } = await session.send('Page.captureScreenshot', { format: 'jpeg', quality });
    const image = Buffer.from(data, 'base64');
    if (image.length <= MAX_BYTES) {
      writeFileSync(join(root, 'screenshots', shot.name), image);
      const { result } = await session.send('Runtime.evaluate', { expression: 'document.getElementById("status").textContent' });
      console.log(`${shot.name}  ${image.length} bytes  quality ${quality}  (${result.value})`);
      return;
    }
  }
  throw new Error(`${shot.name} does not fit in ${MAX_BYTES} bytes`);
}

const chromePath = CHROME_PATHS.find((path) => path && existsSync(path));
if (!chromePath) throw new Error('Chrome not found: set CHROME to its path');
const only = process.argv[2];
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8')).filter((shot) => !only || shot.name === only);
mkdirSync(join(root, 'screenshots'), { recursive: true });

const server = await serveGame(SERVER_PORT);
const profile = mkdtempSync(join(tmpdir(), 'orrery-shots-'));
const chrome = spawn(chromePath, [
  '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`,
  `--window-size=${SIZE.width},${SIZE.height}`, '--hide-scrollbars', '--force-device-scale-factor=1',
  '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: 'ignore' });

try {
  const pages = await waitFor('Chrome', async () => (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json());
  const session = await openSession(pages.find((page) => page.type === 'page').webSocketDebuggerUrl);
  await session.send('Emulation.setDeviceMetricsOverride', { ...SIZE, deviceScaleFactor: 1, mobile: false });
  await session.send('Page.enable');
  for (const shot of shots) await captureScene(session, shot);
  session.close();
} finally {
  chrome.kill();
  server.close();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
