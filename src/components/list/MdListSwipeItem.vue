<template>
  <li ref="rootEl" class="md-list-swipe" :class="{ 'md-list-swipe--revealed': revealed }" @focusout="onFocusout">
    <div
      ref="scrollerEl"
      class="md-list-swipe__scroller"
      :class="{ 'md-list-swipe__scroller--dragging': dragging }"
      @scroll.passive="onScroll"
      @scrollend="settle"
      @pointerdown="startDrag"
      @dragstart.prevent
      @click.capture="onClick"
    >
      <slot />
      <div ref="actionsEl" class="md-list-swipe__actions" role="group" :aria-label="actionsLabel" @focusin="revealed = true"><slot name="actions" :close="close" /></div>
    </div>
  </li>
</template>

<script setup>
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import { isRtl } from '../../composables/isRtl';

defineProps({
  actionsLabel: { type: String, default: 'Item actions' },
});
const revealed = defineModel('revealed', { type: Boolean, default: false });
// The list item inside is not a row of the list itself.
provide('mdListItemTag', 'div');

const rootEl = ref(null);
const scrollerEl = ref(null);
const actionsEl = ref(null);
const dragging = ref(false);
let settleTimer;
let drag = null;
let ignoreClick = false;

const close = () => (revealed.value = false);
const isPastHalf = () => Math.abs(scrollerEl.value.scrollLeft) > actionsEl.value.offsetWidth / 2;

const scrollToState = (behavior) => {
  const scroller = scrollerEl.value;
  if (!scroller?.scrollTo) return;
  const left = revealed.value ? actionsEl.value.offsetWidth * (isRtl(scroller) ? -1 : 1) : 0;
  if (Math.abs(scroller.scrollLeft - left) < 1) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  scroller.scrollTo({ left, behavior: reduced ? 'auto' : behavior });
};

// The state follows a swipe once it has come to rest.
const settle = () => {
  if (!drag && scrollerEl.value) revealed.value = isPastHalf();
};
// Only for browsers without `scrollend`: a slow frame can look like the end of a scroll.
const onScroll = () => {
  if ('onscrollend' in window) return;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(settle, 150);
};

const onClick = (event) => {
  const inActions = actionsEl.value.contains(event.target);
  if (!ignoreClick && (inActions || !revealed.value)) return;
  // The end of a drag, or a press on the item that only puts the actions away.
  event.preventDefault();
  event.stopPropagation();
  if (!ignoreClick) close();
  ignoreClick = false;
};
const onFocusout = (event) => {
  if (event.relatedTarget && !rootEl.value.contains(event.relatedTarget)) close();
};
const onOutsidePress = (event) => {
  if (!rootEl.value?.contains(event.target)) close();
};

// Touch and trackpads scroll on their own; a mouse has to drag.
const onDragMove = (event) => {
  const distance = event.clientX - drag.x;
  if (!dragging.value && Math.abs(distance) < 5) return;
  dragging.value = true;
  scrollerEl.value.scrollLeft = drag.scroll - distance;
};
const endDrag = () => {
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', endDrag);
  window.removeEventListener('pointercancel', endDrag);
  drag = null;
  if (!dragging.value) return;
  ignoreClick = true;
  // The click follows right after, and only when the pointer is still over the item.
  setTimeout(() => (ignoreClick = false));
  revealed.value = isPastHalf();
  dragging.value = false;
  scrollToState('smooth');
};
const startDrag = (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || actionsEl.value.contains(event.target)) return;
  drag = { x: event.clientX, scroll: scrollerEl.value.scrollLeft };
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
};

const listenOutside = (active) => document[active ? 'addEventListener' : 'removeEventListener']('pointerdown', onOutsidePress, true);
watch(
  revealed,
  (value) => {
    listenOutside(value);
    scrollToState('smooth');
  },
  { flush: 'post' }
);
onMounted(() => {
  if (!revealed.value) return;
  listenOutside(true);
  scrollToState('auto');
});
onBeforeUnmount(() => {
  clearTimeout(settleTimer);
  listenOutside(false);
  dragging.value = false;
  if (drag) endDrag();
});
</script>

<style lang="scss">
.md-list-swipe {
  margin: 0;
  list-style: none;

  &__scroller {
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    > .md-list-item {
      flex: none;
      box-sizing: border-box;
      inline-size: 100%;
      scroll-snap-align: start;
    }

    &--dragging {
      scroll-snap-type: none;
      cursor: grabbing;
      user-select: none;
    }
  }

  &__actions {
    display: flex;
    flex: none;
    align-items: center;
    gap: 8px;
    padding-inline: 8px;
    scroll-snap-align: end;
  }
}
</style>
