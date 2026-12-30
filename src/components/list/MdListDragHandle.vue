<template>
  <button type="button" class="md-list-drag-handle" :aria-label="label" @pointerdown.stop="reorder?.start($event)" @focus="reorder?.prepareStatus()" @keydown="reorder?.onKeydown($event)" @click.stop>
    <MdIcon>drag_handle</MdIcon>
  </button>
</template>

<script setup>
import { inject } from 'vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  // Name the item too, for example "Move Inbox".
  label: { type: String, default: 'Reorder' },
});
const reorder = inject('mdListReorder', null);
</script>

<style lang="scss">
@use '../../styles/focus/focus-ring' as focus;

.md-list-drag-handle {
  display: grid;
  place-items: center;
  inline-size: 48px;
  block-size: 48px;
  margin-inline-end: -12px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: grab;
  touch-action: none;

  &:focus-visible {
    @include focus.ring(-3px);
  }
}
</style>
