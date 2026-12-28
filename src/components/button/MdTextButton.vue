<template>
  <MdButtonBase class="md-text-button" v-bind="pickBaseProps($props)">
    <MdRipple />
    <span v-if="icon || $slots.icon" class="md-button__leading-icon">
      <slot name="icon">
        <MdIcon>{{ icon }}</MdIcon>
      </slot>
    </span>
    <span v-if="label" class="md-button__label">
      {{ label }}
    </span>
    <span v-else class="md-button__label">
      <slot />
    </span>
    <span v-if="trailingIcon || $slots['trailing-icon']" class="md-button__trailing-icon">
      <slot name="trailing-icon">
        <MdIcon>{{ trailingIcon }}</MdIcon>
      </slot>
    </span>
  </MdButtonBase>
</template>

<script setup>
import MdButtonBase from './MdButtonBase.vue';
import { buttonSharedProps, pickBaseProps } from './buttonSharedProps';
import MdRipple from '../ripple/MdRipple.vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  ...buttonSharedProps,
  label: {
    type: String,
  },
  icon: {
    type: String,
  },
  trailingIcon: {
    type: String,
  },
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../ripple/ripple';
@use '../../styles/density/density' as density;

$theme: tokens.md-comp-text-button-values(theme.dependencies());

.md-text-button {
  background-color: transparent;
  @include density.height(map.get($theme, container-height), 28px);
  border-radius: map.get($theme, container-shape);
  color: #{theme.value('primary')};
  font-family: map.get($theme, label-text-font);
  font-size: map.get($theme, label-text-size);
  font-weight: map.get($theme, label-text-weight);
  letter-spacing: map.get($theme, label-text-tracking);
  line-height: map.get($theme, label-text-line-height);
  box-shadow: none;
  @include ripple.ripple($theme, null, 100px);

  &:not(:disabled):not(.md-button--soft-disabled):hover {
    box-shadow: none;
  }

  &:disabled,
  &.md-button--soft-disabled {
    color: #{theme.value('on-surface')};

    .md-button__label,
    .md-button__leading-icon,
    .md-button__trailing-icon {
      opacity: map.get($theme, disabled-label-text-opacity);
    }
  }
}
</style>
