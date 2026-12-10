// The table's geometry, in table units (640 wide, 1000 tall, y pointing down the slope toward the player).
// Everything that has a place is named here once; the physics builds its walls from it and the renderer draws it.

import { wallSegment, wallArc, wallChain } from '../physics/shapes.js';
import { GRIP } from '../physics/collide.js';

// The slope is gentle next to the speed of a shot, as on a real table: a ball flies up the playfield almost
// straight, rattles its speed away on the rubbers, then rolls back down gathering pace. A rolling ball feels
// 5/7 of this pull (see physics/ball.js), so it comes down the table at 900.
export const TABLE = { width: 640, height: 1000, midX: 302, drainY: 1008, gravity: 1260 };

const DEG = Math.PI / 180;
const mirrorX = (x) => 604 - x;
const mirrored = (points) => points.map(([x, y]) => [mirrorX(x), y]);

/** The big arch over the top of the table, and the inner guide that makes the orbit lane beneath it. */
export const ARCH = { cx: 320, cy: 300, r: 300 };
export const ORBIT_GUIDE = { r: 254, leftEnd: 236 * DEG, rightStart: 304 * DEG, rightEnd: 340 * DEG };

// Each island is a wedge with a bare point. A shot from the far flipper glances off its inner edge and up the
// ramp, or off its outer edge and up the orbit; only its very point turns a ball away.
// The point of the island is where the far flipper's shots divide. The fan of shots off a bat turns slowly
// over its middle and quickly at its tip, so the point sits well in toward the middle of the table: the ramp
// takes the slow part of the fan and the orbit gets as much of the quick part as the table can give it.
const leftIsland = [[66, 420], [170, 585], [166, 470]];
// The slingshots are short. The top of the far one is the lowest line an orbit shot can take, and the shelf
// above the outlane is the next thing in its way, so both sit low to open the orbit's mouth downward.
const leftSling = [[112, 734], [112, 788], [184, 832]];
// The guide ends just above the flipper's round base, so a ball rolls off it onto the bat with no notch to sit in.
const leftInlaneGuide = [[62, 718], [62, 838], [192, 878]];
// The ramp's inner wall is short, so a shot can come in under its end and be gathered by the island's edge.
const leftRampWall = [[217, 512], [213, 470]];

export const SHAPES = {
  // Left edge: the orbit lane's outer wall leans in as one long guide and shelters the outlane below it, then
  // the apron runs down to the drain.
  leftEdge: [[20, 300], [20, 420], [68, 668], [20, 708], [20, 880], [240, 1012]],
  rightShelf: [[584, 420], [536, 668], [584, 708]],
  rightApron: [[584, 880], [364, 1012]],
  leftGuideDrop: [[66, 300], [66, 420]],
  rightGuideDrop: [[558.7, 213.1], [538, 300], [538, 420]],
  leftIsland,
  rightIsland: mirrored(leftIsland),
  leftRampWall,
  rightRampWall: mirrored(leftRampWall),
  leftSling,
  rightSling: mirrored(leftSling),
  leftInlaneGuide,
  rightInlaneGuide: mirrored(leftInlaneGuide),
  topLaneLeft: [[178, 89.4], [245, 112], [245, 152]],
  topLaneRight: [[462, 89.4], [395, 112], [395, 152]],
  topDividers: [[[295, 106], [295, 152]], [[345, 106], [345, 152]]],
  shooterDivider: [[584, 350], [584, 1000]],
  shooterWall: [[620, 300], [620, 1000]],
  shooterGate: [[620, 300], [584, 350]],
};

/**
 * Posts that round off the ends of the lane guides. Most wear a rubber ring and throw a ball back. The two at
 * the ends of the ramps' inner walls are bare steel studs: a shot that clips one slides past it into the lane
 * instead of being turned away, so a shot a little off line still goes in. The islands' points have no post
 * at all: a bare point divides the shots cleanly.
 */
const RUBBER_POSTS = [
  [62, 718], [542, 718], [112, 734], [492, 734], [184, 832], [420, 832],
  [245, 152], [295, 152], [345, 152], [395, 152], [295, 106], [345, 106],
];
const STEEL_STUDS = [leftRampWall[0], mirrored(leftRampWall)[0]];
export const POSTS = [
  ...RUBBER_POSTS.map(([x, y]) => ({ x, y, r: 5, bounce: 0.7, grip: GRIP.rubber, steel: false })),
  ...STEEL_STUDS.map(([x, y]) => ({ x, y, r: 5, bounce: 0.35, grip: GRIP.polished, steel: true })),
];

// The gap between the resting flipper tips is about a ball and a half wide. It sets how hard the table is more
// than anything else on it: four units wider and the robot's ball time falls to a third.
export const FLIPPER_PIVOTS = { left: [197, 892], right: [407, 892] };
export const BUMPER_SPOTS = [
  { x: 262, y: 236, name: 'EMBER' },
  { x: 378, y: 236, name: 'TIDE' },
  { x: 320, y: 322, name: 'SOL' },
];
export const DROP_TARGET_ROW = { y: 455, xs: [252, 277, 303, 328], width: 24, letters: 'STAR' };
export const SAUCER_SPOT = { x: 378, y: 428 };
export const SPINNER_SPOT = { x0: 518, x1: 566, y: 500 };
export const TOP_LANE_SPOTS = [[270, 130], [320, 130], [370, 130]];
export const INLANE_SPOTS = { left: [87, 770], right: [517, 770] };
export const OUTLANE_SPOTS = { left: [41, 790], right: [563, 790] };
export const KICKBACK_SPOT = [41, 852];
export const SHOOTER_LANE = { x: 602, seatY: 952, left: 584 };
export const ORBIT_GATES = { left: { x0: 20, x1: 66 }, right: { x0: 538, x1: 584 }, y: 380 };
export const MISSION_RING = { x: 302, y: 640, r: 46 };
/** The moon circles the mission dial: a moving target in the middle of the table. */
export const MOON_ORBIT = { cx: 302, cy: 640, orbit: 58, period: 9 };
/** The wormhole swallows a ball on the left and drops it out above the planets. */
export const WORMHOLE_SPOTS = { x: 226, y: 428, exitX: 320, exitY: 192 };
/** The stargate in the right outlane passes a ball through the wall into the shooter lane while it is lit. */
export const STARGATE_SPOT = [563, 852];

/** Ramp entry lanes (mouth at the bottom, top where the ball is lifted onto the rail) and the rails' routes. */
const leftRampRail = [[189, 470], [182, 425], [167, 368], [143, 318], [108, 296], [90, 316], [84, 380], [84, 480], [84, 580], [86, 650]];
export const RAMP_ROUTES = {
  left: { mouth: [194, 560], top: [189, 470], rail: leftRampRail },
  right: { mouth: [mirrorX(194), 560], top: [mirrorX(189), 470], rail: mirrored(leftRampRail) },
};

/** Every fixed wall of the table. Kickers and drop targets add their own walls beside these. */
export function buildWalls() {
  // Brass rails are lively; the arch is polished so an orbit shot keeps its speed, and the guides that lead
  // into the ramps and orbits are smooth steel a ball glances along instead of rattling between.
  const rail = { bounce: 0.44 };
  const polished = { bounce: 0.12, grip: GRIP.polished };
  const guide = { bounce: 0.18, grip: GRIP.polished };
  const closed = (points) => wallChain([...points, points[0]], guide);
  const gate = SHAPES.shooterGate;
  const gateLength = Math.hypot(gate[1][0] - gate[0][0], gate[1][1] - gate[0][1]);
  return [
    wallArc(ARCH.cx, ARCH.cy, ARCH.r, Math.PI, 2 * Math.PI, polished),
    wallArc(ARCH.cx, ARCH.cy, ORBIT_GUIDE.r, Math.PI, ORBIT_GUIDE.leftEnd, polished),
    wallArc(ARCH.cx, ARCH.cy, ORBIT_GUIDE.r, ORBIT_GUIDE.rightStart, ORBIT_GUIDE.rightEnd, polished),
    ...wallChain(SHAPES.leftEdge, rail),
    ...wallChain(SHAPES.rightShelf, rail),
    ...wallChain(SHAPES.rightApron, rail),
    ...wallChain(SHAPES.leftGuideDrop, rail),
    ...wallChain(SHAPES.rightGuideDrop, rail),
    ...closed(SHAPES.leftIsland),
    ...closed(SHAPES.rightIsland),
    ...wallChain(SHAPES.leftRampWall, guide),
    ...wallChain(SHAPES.rightRampWall, guide),
    ...wallChain(SHAPES.leftInlaneGuide, rail),
    ...wallChain(SHAPES.rightInlaneGuide, rail),
    ...wallChain(SHAPES.topLaneLeft, rail),
    ...wallChain(SHAPES.topLaneRight, rail),
    ...SHAPES.topDividers.flatMap((divider) => wallChain(divider, rail)),
    ...wallChain(SHAPES.shooterDivider, rail),
    ...wallChain(SHAPES.shooterWall, rail),
    // The one-way gate at the top of the shooter lane: a launched ball passes up and to the left, nothing comes back.
    wallSegment(gate[0][0], gate[0][1], gate[1][0], gate[1][1], {
      bounce: 0.1,
      passX: -(gate[1][1] - gate[0][1]) / gateLength,
      passY: (gate[1][0] - gate[0][0]) / gateLength,
    }),
    wallSegment(SHOOTER_LANE.left, SHOOTER_LANE.seatY, 620, SHOOTER_LANE.seatY, { bounce: 0 }),
  ];
}
