<template>
  <component :is="tag" class="md-divider" :class="{ 'md-divider--vertical': vertical }"></component>
</template>

<script setup>
defineProps({
  vertical: { type: Boolean },
  tag: { type: String, default: 'div' },
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$theme: tokens.md-comp-divider-values();

.md-divider {
  &:not(&--vertical) {
    width: 100%;
    height: 0;
    border-bottom-style: solid;
    border-bottom-width: map.get($theme, thickness);
    border-bottom-color: #{theme.value('outline-variant')};
  }
  &--vertical {
    width: 0;
    min-height: 100%;
    border-inline-end-style: solid;
    border-inline-end-width: map.get($theme, thickness);
    border-inline-end-color: #{theme.value('outline-variant')};
  }
}
</style>
