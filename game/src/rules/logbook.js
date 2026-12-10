// The logbook: a line of words for each landmark of the voyage. Reaching a goal writes one across the table
// for a few seconds. The words say nothing about the rules; the display beside the table does that.

export const LOG_LIFE = 5.2;

/** A landmark with several lines speaks them in turn, one each time it is reached. */
export const LOG_LINES = {
  // The missions, by how many are now complete. The fourth starts the Grand Alignment, which has its own line.
  mission: [
    'THE JOURNEY HAS ONLY BEGUN',
    'THE STARS ARE NEARER THAN THEY LOOK',
    'ONE WORLD LEFT TO TURN',
  ],
  alignment: ['NOW THE COSMOS IS WITHIN YOUR REACH'],
  alignmentOver: ['EVERY ORBIT COMES ROUND AGAIN'],
  multiball: ['THREE WORLDS, ONE SKY', 'THE SKY IS FULL TONIGHT'],
  superJackpot: ['A NEW STAR IS LIT', 'SOMEWHERE, A SUN IS BORN'],
  fullMoon: [
    'THE MOON KEEPS HER PROMISE',
    'BRIGHT ENOUGH TO READ THE SKY BY',
    'THE TIDE TURNS IN YOUR FAVOUR',
  ],
  supernova: ['EVEN STARS BEGIN AS DUST', 'WHAT BURNS BRIGHTEST LIGHTS THE WAY'],
  gameOver: ['THE STARS WILL WAIT FOR YOU'],
  highScore: ['YOUR NAME IS WRITTEN AMONG THE STARS'],
};

/** Scores that are landmarks of their own. */
const SCORE_MARKS = [
  [1000000, 'A MILLION MILES, AND STILL CLIMBING'],
  [5000000, 'FARTHER THAN ANY MAP IS DRAWN'],
  [10000000, 'THE HEAVENS KNOW YOUR NAME'],
  [25000000, 'THERE IS NO EDGE, ONLY FARTHER'],
];

export function createLogbook() {
  return { entry: null, turns: {}, marks: 0, written: {} };
}

function write(log, text) {
  log.entry = { text, age: 0 };
  log.written[text] = (log.written[text] ?? 0) + 1;
}

/** Writes the line for a landmark. `index` picks the line; without it the landmark's lines take turns. */
export function writeLog(log, landmark, index = -1) {
  const lines = LOG_LINES[landmark];
  const turn = log.turns[landmark] ?? 0;
  log.turns[landmark] = turn + 1;
  write(log, lines[(index >= 0 ? index : turn) % lines.length]);
}

/** Ages the line on the table, and writes a new one when the score passes a landmark. */
export function tickLogbook(log, score, dt) {
  if (log.entry && (log.entry.age += dt) > LOG_LIFE) log.entry = null;
  if (log.marks < SCORE_MARKS.length && score >= SCORE_MARKS[log.marks][0]) {
    write(log, SCORE_MARKS[log.marks][1]);
    log.marks++;
  }
}
