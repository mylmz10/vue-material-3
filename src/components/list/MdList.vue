<template>
  <ul ref="listEl" class="md-list" :class="{ 'md-list--segmented': variant === 'segmented' }">
    <slot></slot>
  </ul>
</template>

<script setup>
import { provide, ref } from 'vue';
import { useListReorder } from './useListReorder';

const props = defineProps({
  // `segmented` draws every item as a separate rounded surface.
  variant: {
    type: /** @type {import('vue').PropType<'baseline' | 'segmented'>} */ (String),
    default: 'baseline',
    validator: (value) => ['baseline', 'segmented'].includes(value),
  },
  // Read to screen readers after a move with the keyboard.
  moveMessage: { type: /** @type {import('vue').PropType<(position: number, total: number) => string>} */ (Function), default: (position, total) => `Moved to position ${position} of ${total}` },
});
const emit = defineEmits({
  /** @param {{ from: number, to: number }} move */
  reorder: (move) => !!move,
});

const listEl = ref(null);
// For a list or menu inside a swipe item, which has asked for `div`.
provide('mdListItemTag', 'li');
provide(
  'mdListReorder',
  useListReorder(
    listEl,
    (move) => emit('reorder', move),
    (position, total) => props.moveMessage(position, total)
  )
);
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use './list-reorder' as reorder;
@use './list-segmented' as segmented;

$theme: tokens.md-comp-list-values(theme.dependencies());

.md-list {
  --md-list-container-color: #{theme.value('surface')};
  display: block;
  margin: 0;
  padding: 0;
  padding-block: 8px;
  list-style-type: none;
  min-width: min(300px, 100%);
  background-color: var(--md-list-container-color);
  overflow: auto;

  .md-avatar {
    --md-avatar-container-color: #{map.get($theme, list-item-leading-avatar-color)};
    --md-avatar-text-color: #{map.get($theme, list-item-leading-avatar-label-color)};
  }
}

@include segmented.styles;
@include reorder.styles;
</style>
