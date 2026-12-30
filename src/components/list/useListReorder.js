import { nextTick, onBeforeUnmount } from 'vue';

const EDGE = 48;
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const scrollParent = (element) => {
  for (let current = element; current && current !== document.body; current = current.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(current).overflowY) && current.scrollHeight > current.clientHeight) return current;
  }
  return document.scrollingElement || document.documentElement;
};

/**
 * Moves the rows of a list with their drag handles. The rows stay where they are until the
 * application changes their order in response to `onReorder`.
 */
export const useListReorder = (listEl, onReorder, message) => {
  let drag = null;
  let status = null;

  const rowOf = (handle) => {
    let row = handle;
    while (row && row.parentElement !== listEl.value) row = row.parentElement;
    return row;
  };
  const rows = () => [...new Set([...listEl.value.querySelectorAll('.md-list-drag-handle')].map(rowOf))];

  const reset = () => {
    if (!drag) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('keydown', onEscape, true);
    cancelAnimationFrame(drag.frame);
    listEl.value?.removeAttribute('data-md-reordering');
    drag.row.removeAttribute('data-md-dragging');
    for (const { element } of drag.items) element.style.transform = '';
    drag = null;
  };

  const place = () => {
    const { items, from, scroller, startScroll, startY, y } = drag;
    const own = items[from];
    const last = items.at(-1);
    const offset = Math.max(items[0].top - own.top, Math.min(last.bottom - own.bottom, y - startY + scroller.scrollTop - startScroll));
    // A row makes room once the dragged one covers half of it.
    let to = from;
    items.forEach(({ top, bottom }, index) => {
      const middle = (top + bottom) / 2;
      if (index > from && own.bottom + offset > middle) to = index;
      if (index < from && own.top + offset < middle) to = Math.min(to, index);
    });
    const gap = from > 0 ? own.top - items[from - 1].bottom : items.length > 1 ? items[1].top - own.bottom : 0;
    const distance = own.bottom - own.top + gap;
    items.forEach(({ element }, index) => {
      const shift = index === from ? offset : index > from && index <= to ? -distance : index < from && index >= to ? distance : 0;
      element.style.transform = shift ? `translateY(${shift}px)` : '';
    });
    drag.to = to;
  };

  const scrollNearEdge = () => {
    if (!drag) return;
    const { scroller, y } = drag;
    const isPage = scroller === document.scrollingElement || scroller === document.documentElement;
    const { top, bottom } = isPage ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
    const before = scroller.scrollTop;
    if (drag.moved && y < top + EDGE) scroller.scrollTop -= 8;
    else if (drag.moved && y > bottom - EDGE) scroller.scrollTop += 8;
    if (scroller.scrollTop !== before) place();
    drag.frame = requestAnimationFrame(scrollNearEdge);
  };

  const onMove = (event) => {
    if (event.pointerId !== drag.pointerId) return;
    drag.y = event.clientY;
    drag.moved = true;
    place();
  };
  const onEnd = async (event) => {
    if (event.pointerId !== drag.pointerId) return;
    const { row, from, to } = drag;
    const top = row.getBoundingClientRect().top;
    reset();
    if (to !== from) onReorder({ from, to });
    await nextTick();
    const distance = top - row.getBoundingClientRect().top;
    if (distance && row.isConnected && !reducedMotion()) row.animate?.([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  };
  const cancel = (event) => {
    if (event.pointerId === drag.pointerId) reset();
  };
  const onEscape = (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    reset();
  };

  const start = (event) => {
    if (drag || event.button !== 0) return;
    const row = rowOf(event.currentTarget);
    const items = rows().map((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return { element, top, bottom };
    });
    const from = items.findIndex(({ element }) => element === row);
    const scroller = scrollParent(listEl.value);
    drag = { row, items, from, to: from, scroller, startScroll: scroller.scrollTop, startY: event.clientY, y: event.clientY, pointerId: event.pointerId, moved: false };
    row.setAttribute('data-md-dragging', '');
    listEl.value.setAttribute('data-md-reordering', '');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', onEscape, true);
    drag.frame = requestAnimationFrame(scrollNearEdge);
  };

  // A region outside the list, because the rows move. An open dialog makes the page around it inert.
  const prepareStatus = () => {
    const parent = listEl.value.closest('dialog') || document.body;
    if (status?.parentElement === parent) return;
    status?.remove();
    status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.style.cssText = 'position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;';
    parent.append(status);
  };

  const onKeydown = async (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step || drag || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const handle = event.currentTarget;
    const row = rowOf(handle);
    const all = rows();
    const from = all.indexOf(row);
    const to = from + step;
    if (to < 0 || to >= all.length) return;
    onReorder({ from, to });
    await nextTick();
    if (!handle.isConnected) return;
    // Moving an element in the document takes its focus away.
    handle.focus();
    if (rows().indexOf(row) === to) status.textContent = message(to + 1, all.length);
  };

  onBeforeUnmount(() => {
    reset();
    status?.remove();
  });

  return { start, onKeydown, prepareStatus };
};
