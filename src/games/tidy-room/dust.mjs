import { brush } from './rules.mjs';

const radius = 34;
const enough = 0.8;

// Paints dust on the canvas whenever it appears, and calls onClean once most of it is swiped away.
export function createDust(canvas, onClean) {
  const context = canvas.getContext('2d');
  let covered = new Set();
  let last = null;
  let done = false;

  function paint() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    canvas.width = width;
    canvas.height = height;
    covered = new Set();
    done = false;
    context.fillStyle = '#b3a089d9';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#7d6a55aa';
    // Evenly spread specks, without keeping any state.
    for (let index = 0; index < width * height / 260; index++) {
      context.beginPath();
      context.arc((index * 97.3) % width, (index * 57.7) % height, 1 + index % 3, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function swipe(event) {
    const box = canvas.getBoundingClientRect();
    const to = { x: event.clientX - box.left, y: event.clientY - box.top };
    const from = last ?? to;
    last = to;
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.lineCap = 'round';
    context.lineWidth = radius * 2;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x + 0.01, to.y);
    context.stroke();
    context.restore();

    // Fast swipes send few events, so count the cells along the whole stroke.
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / radius));
    let cleared = 0;
    for (let step = 0; step <= steps; step++) {
      const x = from.x + (to.x - from.x) * step / steps;
      const y = from.y + (to.y - from.y) * step / steps;
      cleared = brush(covered, canvas.width, canvas.height, x, y, radius);
    }
    if (!done && cleared >= enough) {
      done = true;
      onClean();
    }
  }

  canvas.addEventListener('pointerdown', event => {
    // Otherwise the swipe selects the text underneath.
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    last = null;
    swipe(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (canvas.hasPointerCapture(event.pointerId)) swipe(event);
  });
  new ResizeObserver(paint).observe(canvas);
}
