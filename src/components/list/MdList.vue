<template>
  <ul class="md-list" :class="{ 'md-list--segmented': variant === 'segmented' }">
    <slot></slot>
  </ul>
</template>

<script>
export default {
  name: 'MdList',
  props: {
    // `segmented` draws every item as a separate rounded surface.
    variant: {
      type: /** @type {import('vue').PropType<'baseline' | 'segmented'>} */ (String),
      default: 'baseline',
      validator: (value) => ['baseline', 'segmented'].includes(value),
    },
  },
};
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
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
</style>
