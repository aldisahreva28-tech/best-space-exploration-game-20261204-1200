// Starlight Cartographer — keyboard and mouse input.
// WASD or arrow keys steer and thrust; E scans; mouse click sets a course
// the ship steers itself toward; Space pauses; R restarts; M mutes.
export function createInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    w: false,
    a: false,
    s: false,
    d: false,
    scanHeld: false,
    course: null,
    clickWorld: null,
  };
}

const KEY_MAP = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'w',
  KeyA: 'a',
  KeyS: 's',
  KeyD: 'd',
};

export function attachInput(input, canvas, toWorld, callbacks) {
  window.addEventListener('keydown', (event) => {
    const mapped = KEY_MAP[event.code];
    if (mapped) {
      input[mapped] = true;
      event.preventDefault();
    }
    if (event.code === 'KeyE') input.scanHeld = true;
    if (event.code === 'Space') {
      callbacks.onPause();
      event.preventDefault();
    }
    if (event.code === 'KeyR') callbacks.onRestart();
    if (event.code === 'KeyM') callbacks.onMute();
    if (event.code === 'Enter') callbacks.onConfirm();
  });
  window.addEventListener('keyup', (event) => {
    const mapped = KEY_MAP[event.code];
    if (mapped) input[mapped] = false;
    if (event.code === 'KeyE') input.scanHeld = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;
    const world = toWorld(screenX, screenY);
    input.course = { x: world.x, y: world.y };
    input.clickWorld = { x: world.x, y: world.y };
    callbacks.onClick(screenX, screenY);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
