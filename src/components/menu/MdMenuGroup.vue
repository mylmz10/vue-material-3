<template>
  <div class="md-menu-group" role="group" :aria-labelledby="label ? labelId : undefined">
    <div v-if="label" :id="labelId" class="md-menu-group__label">{{ label }}</div>
    <slot />
  </div>
</template>

<script setup>
import { useId } from 'vue';

defineProps({
  label: { type: String, default: '' },
});

const labelId = `md-menu-group-${useId()}`;
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$typescale: tokens.md-sys-typescale-values();

.md-menu-group {
  // Without the expressive menu, which separates groups by a gap, a line does it.
  & + & {
    border-block-start: 1px solid #{theme.value('outline-variant')};
  }

  &__label {
    padding: 12px 16px 4px;
    color: var(--md-menu-group-label-color, #{theme.value('on-surface-variant')});
    font-family: map.get($typescale, 'label-large-font');
    font-size: map.get($typescale, 'label-large-size');
    font-weight: map.get($typescale, 'label-large-weight');
    letter-spacing: map.get($typescale, 'label-large-tracking');
    line-height: map.get($typescale, 'label-large-line-height');
  }
}
</style>
