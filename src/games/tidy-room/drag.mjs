// Drag and drop on top of tap to place. A floating copy follows the pointer, so
// nothing on the page is re-rendered until the drop.
export function enableDrag(items, onDrop) {
  let drag = null;

  const slotAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('.tidy-slot');

  function end() {
    if (!drag) return;
    drag.ghost?.remove();
    drag.source.classList.remove('dragging');
    document.querySelector('.tidy-slot.over')?.classList.remove('over');
    drag = null;
  }

  function move(event) {
    if (event.pointerId !== drag?.pointerId) return;
    if (!drag.ghost) {
      // A small wobble is still a tap.
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
      drag.ghost = document.createElement('div');
      drag.ghost.className = 'tidy-ghost';
      drag.ghost.append(drag.source.querySelector('svg').cloneNode(true));
      document.body.append(drag.ghost);
      drag.source.classList.add('dragging');
    }
    drag.ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    const slot = slotAt(event);
    document.querySelector('.tidy-slot.over')?.classList.remove('over');
    slot?.classList.add('over');
    // Short screens do not pin the destinations, so scroll towards them.
    if (matchMedia('(max-height: 600px)').matches) {
      if (event.clientY > innerHeight - 90) scrollBy(0, 14);
      else if (event.clientY < 60) scrollBy(0, -14);
    }
  }

  function drop(event) {
    if (event.pointerId !== drag?.pointerId) return;
    const dragged = Boolean(drag.ghost);
    const id = drag.source.dataset.item;
    const slot = dragged && slotAt(event);
    end();
    if (!dragged) return;
    // Releasing a drag must not also count as a tap.
    const swallow = click => click.stopPropagation();
    addEventListener('click', swallow, true);
    setTimeout(() => removeEventListener('click', swallow, true));
    if (slot) onDrop(id, slot.dataset.slot);
  }

  items.addEventListener('pointerdown', event => {
    const source = event.target.closest('.tidy-item:not(.placed)');
    if (!source || event.button !== 0 || drag) return;
    drag = { source, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
  });
  addEventListener('pointermove', move);
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', end);
  addEventListener('keydown', event => {
    if (event.key === 'Escape') end();
  });
}
