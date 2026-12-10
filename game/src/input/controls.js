// Keyboard and mouse: which keys and buttons are the flippers, the plunger and the nudge.
//   Left flipper   Z, A, left arrow, left shift, left mouse button
//   Right flipper  /, D, M is mute so not M, right arrow, right shift, right mouse button
//   Plunger        Space, down arrow, Enter, middle mouse button
//   Nudge          X or up arrow          Pause  P          Mute  M          Music on/off  B

const KEY_ACTIONS = {
  KeyZ: 'left', KeyA: 'left', ArrowLeft: 'left', ShiftLeft: 'left',
  Slash: 'right', KeyD: 'right', ArrowRight: 'right', ShiftRight: 'right',
  Space: 'plunge', ArrowDown: 'plunge', Enter: 'plunge', NumpadEnter: 'plunge',
  KeyX: 'nudge', ArrowUp: 'nudge',
};
const MOUSE_ACTIONS = ['left', 'plunge', 'right'];

/** Listens on the page and returns the live button state plus one-shot toggles for pause and mute. */
export function listenForControls(target, onToggle) {
  const held = { left: new Set(), right: new Set(), plunge: new Set(), nudge: new Set() };

  const set = (action, source, down) => {
    if (!action) return false;
    if (down) held[action].add(source);
    else held[action].delete(source);
    return true;
  };

  target.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP' && !event.repeat) onToggle('pause');
    if (event.code === 'KeyM' && !event.repeat) onToggle('mute');
    if (event.code === 'KeyB' && !event.repeat) onToggle('music');
    if (set(KEY_ACTIONS[event.code], event.code, true)) event.preventDefault();
    onToggle('gesture');
  });
  target.addEventListener('keyup', (event) => {
    if (set(KEY_ACTIONS[event.code], event.code, false)) event.preventDefault();
  });
  target.addEventListener('mousedown', (event) => {
    set(MOUSE_ACTIONS[event.button], `mouse${event.button}`, true);
    onToggle('gesture');
    event.preventDefault();
  });
  target.addEventListener('mouseup', (event) => {
    set(MOUSE_ACTIONS[event.button], `mouse${event.button}`, false);
  });
  target.addEventListener('contextmenu', (event) => event.preventDefault());
  // Let go of everything when the window loses focus, so no flipper sticks up.
  target.addEventListener('blur', () => {
    for (const sources of Object.values(held)) sources.clear();
  });

  return {
    read() {
      const plunge = held.plunge.size > 0;
      return { left: held.left.size > 0, right: held.right.size > 0, plunge, nudge: held.nudge.size > 0, start: plunge };
    },
  };
}
