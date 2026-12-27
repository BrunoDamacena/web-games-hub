import { brush, dustPoints } from './rules.mjs';
import { height, width } from './scene.mjs';

// In picture units, about the width of the duster's feathers.
const reach = 25;
const enough = 0.8;
// Canvas pixels for each picture unit, so that it stays crisp on large screens.
const sharpness = 2;

// Lays dust on the zone's surfaces and moves the duster that wipes it away.
// Calls onClean once every patch is clean.
export function createDust(canvas, duster, onClean) {
  const context = canvas.getContext('2d');
  let patches = [];
  let last = null;

  // Positions the duster so that the middle of its feathers is at [x, y].
  function moveDuster([x, y]) {
    duster.style.left = `${x / width * 100}%`;
    duster.style.top = `${y / height * 100}%`;
  }

  function trace(outline) {
    context.beginPath();
    for (const [x, y] of outline) context.lineTo(x, y);
    context.closePath();
  }

  function paint() {
    // Resizing also wipes the canvas. It draws in picture units from then on.
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    context.scale(sharpness, sharpness);
    for (const each of patches) {
      context.save();
      trace(each.outline);
      context.shadowColor = '#8d7b66';
      context.shadowBlur = 6;
      context.fillStyle = '#b6a790b3';
      context.fill();
      context.clip();
      context.shadowBlur = 0;
      // Specks in fixed places, so that nothing has to be remembered.
      each.points.forEach(([x, y], index) => {
        if (index % 3) return;
        context.fillStyle = index % 2 ? '#7d6b5580' : '#f4ecdccc';
        context.beginPath();
        context.arc(x + index * 7 % 5 - 2, y + index * 11 % 5 - 2, 0.7 + index % 4 * 0.4, 0, 2 * Math.PI);
        context.fill();
      });
      context.restore();
    }
  }

  function erase(draw) {
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.lineCap = context.lineJoin = 'round';
    draw();
    context.restore();
  }

  function sparkle(points) {
    const [x, y] = points[Math.floor(points.length / 2)];
    const star = document.createElement('span');
    star.className = 'tidy-sparkle';
    star.textContent = '✦';
    star.setAttribute('aria-hidden', 'true');
    star.style.left = `${x / width * 100}%`;
    star.style.top = `${y / height * 100}%`;
    canvas.parentElement.append(star);
    setTimeout(() => star.remove(), 700);
  }

  // Clears whatever is left of a patch.
  function finish(each) {
    each.clean = true;
    erase(() => {
      trace(each.outline);
      context.lineWidth = 16;
      context.fill();
      context.stroke();
    });
    sparkle(each.points);
    if (patches.every(patch => patch.clean)) onClean();
  }

  function pointAt(event) {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width * width, (event.clientY - box.top) / box.height * height];
  }

  function wipe(event) {
    const to = pointAt(event);
    const from = last ?? to;
    last = to;
    moveDuster(to);
    erase(() => {
      context.lineWidth = reach * 2;
      context.beginPath();
      context.moveTo(...from);
      context.lineTo(to[0] + 0.01, to[1]);
      context.stroke();
    });
    // Fast swipes send few events, so count points along the whole stroke.
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (reach / 2)));
    for (const each of patches) {
      if (each.clean) continue;
      let share = 0;
      for (let step = 0; step <= steps; step++) {
        const x = from[0] + (to[0] - from[0]) * step / steps;
        const y = from[1] + (to[1] - from[1]) * step / steps;
        share = brush(each.covered, each.points, x, y, reach);
      }
      if (share >= enough) finish(each);
    }
  }

  canvas.addEventListener('pointerdown', event => {
    // Otherwise the swipe selects the text underneath.
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    last = null;
    duster.classList.add('wiping');
    wipe(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (canvas.hasPointerCapture(event.pointerId)) wipe(event);
    // A mouse carries the duster around before pressing.
    else if (event.pointerType === 'mouse') moveDuster(pointAt(event));
  });
  canvas.addEventListener('lostpointercapture', () => duster.classList.remove('wiping'));
  // From a keyboard or screen reader, each press dusts one patch.
  duster.addEventListener('click', event => {
    const next = patches.find(each => !each.clean);
    if (event.detail !== 0 || !next) return;
    moveDuster(next.points[Math.floor(next.points.length / 2)]);
    finish(next);
  });

  return {
    // Lays fresh dust for a zone.
    load(outlines) {
      patches = outlines.map(outline => ({ outline, points: dustPoints(outline), covered: new Set(), clean: false }));
      moveDuster([300, 320]);
      paint();
    },
  };
}
