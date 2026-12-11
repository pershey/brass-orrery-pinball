// Keyboard and mouse: which keys and buttons are the flippers, the plunger and the nudges.
//   Left flipper   Z, A, left arrow, left shift, left mouse button
//   Right flipper  /, D, right arrow, right shift, right mouse button
//   Plunger        Space, down arrow, Enter, middle mouse button
//   Nudge          X hits the table from the left, . (full stop) from the right, up arrow from below
//   Pause  P          Mute  M          Music on/off  B          Full screen  F          Close view  V

const KEY_ACTIONS = {
  KeyZ: 'left', KeyA: 'left', ArrowLeft: 'left', ShiftLeft: 'left',
  Slash: 'right', KeyD: 'right', ArrowRight: 'right', ShiftRight: 'right',
  Space: 'plunge', ArrowDown: 'plunge', Enter: 'plunge', NumpadEnter: 'plunge',
  KeyX: 'nudgeLeft', Period: 'nudgeRight', ArrowUp: 'nudgeUp',
};
const KEY_TOGGLES = { KeyP: 'pause', KeyM: 'mute', KeyB: 'music', KeyF: 'fullscreen', KeyV: 'view' };
const MOUSE_ACTIONS = ['left', 'plunge', 'right'];

/**
 * Listens on the page and returns the live button state. `onToggle` hears the one-shot keys (pause, mute,
 * music, fullscreen, view), every 'gesture', and 'away' when the window loses the player's attention. `onType`,
 * when given, is offered each key first and returns true to keep it for itself (typing a name).
 */
export function listenForControls(target, onToggle, onType = null) {
  const held = { left: new Set(), right: new Set(), plunge: new Set(), nudgeLeft: new Set(), nudgeRight: new Set(), nudgeUp: new Set() };

  const set = (action, source, down) => {
    if (!action) return false;
    if (down) held[action].add(source);
    else held[action].delete(source);
    return true;
  };
  const letGo = () => {
    for (const sources of Object.values(held)) sources.clear();
  };

  target.addEventListener('keydown', (event) => {
    onToggle('gesture');
    if (onType && !event.ctrlKey && !event.metaKey && !event.altKey && onType(event.key, event.repeat)) {
      event.preventDefault();
      return;
    }
    if (KEY_TOGGLES[event.code] && !event.repeat) onToggle(KEY_TOGGLES[event.code]);
    if (set(KEY_ACTIONS[event.code], event.code, true)) event.preventDefault();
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
  // Let go of everything when the window loses focus, so no flipper sticks up, and say the player is away.
  target.addEventListener('blur', () => {
    letGo();
    onToggle('away');
  });
  target.document?.addEventListener('visibilitychange', () => {
    if (target.document.hidden) {
      letGo();
      onToggle('away');
    }
  });

  return {
    read() {
      const plunge = held.plunge.size > 0;
      const nudge = held.nudgeUp.size > 0 ? 'up' : held.nudgeLeft.size > 0 ? 'left' : held.nudgeRight.size > 0 ? 'right' : false;
      return { left: held.left.size > 0, right: held.right.size > 0, plunge, nudge, start: plunge };
    },
  };
}
