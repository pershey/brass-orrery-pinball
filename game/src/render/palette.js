// The table's colours and typefaces: brass instruments against deep space, with one bright colour for each
// kind of light.

export const COLORS = {
  space: '#03040c',
  night: '#0b1038',
  indigo: '#2a2a8a',
  violet: '#6a2c9c',
  magenta: '#b8306e',
  ocean: '#127a96',
  brass: '#d9a94a',
  brassLight: '#f8e09a',
  brassDark: '#6f4d1c',
  plastic: '#1a5a78',
  plasticDark: '#071a2c',
  ink: '#f1ecdc',
  dim: '#8e93b0',
  amber: '#ffb52e',
  teal: '#35d6c4',
  rose: '#ff5d73',
  red: '#ff5548',
  cyan: '#4fd6ff',
  green: '#6dff8f',
  pink: '#ff7bd5',
  rubber: '#f2552c',
  steel: '#dfe6f0',
};

export const FONTS = {
  title: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif',
  label: 'Bahnschrift, "DIN Alternate", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
};

/** The three planet bumpers, and the lamp colour of each mission. */
export const PLANETS = [
  { core: '#ff9a7a', rim: '#8e1230', glow: COLORS.rose },     // Ember
  { core: '#a8fff0', rim: '#075a68', glow: COLORS.teal },     // Tide
  { core: '#fff3b0', rim: '#d96a00', glow: COLORS.amber },    // Sol
];
export const MISSION_COLORS = [COLORS.amber, COLORS.cyan, COLORS.rose, COLORS.teal];
