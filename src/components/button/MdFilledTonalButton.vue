<template>
  <MdButtonBase class="md-filled-tonal-button" v-bind="pickBaseProps($props)" v-model:selected="selected">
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
import { buttonSharedProps, buttonToggleProps, pickBaseProps } from './buttonSharedProps';
import MdRipple from '../ripple/MdRipple.vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  ...buttonSharedProps,
  ...buttonToggleProps,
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

const selected = defineModel('selected', { type: Boolean, default: false });
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../ripple/ripple';
@use '../elevation/elevation';
@use '../../styles/density/density' as density;

$theme: tokens.md-comp-filled-tonal-button-values(theme.dependencies());

.md-filled-tonal-button {
  @include density.height(map.get($theme, container-height), 28px);
  border-radius: map.get($theme, container-shape);
  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));
  @include ripple.ripple($theme, null, 100px);

  &:hover:not(:focus):not(:active):not(:disabled):not(.md-button--soft-disabled) {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));
  }

  .md-button__label {
    color: #{theme.value('on-secondary-container')};
    font-family: map.get($theme, label-text-font);
    font-size: map.get($theme, label-text-size);
    font-weight: map.get($theme, label-text-weight);
    letter-spacing: map.get($theme, label-text-tracking);
    line-height: map.get($theme, label-text-line-height);
  }

  .md-button__leading-icon,
  .md-button__trailing-icon {
    color: #{theme.value('on-secondary-container')};
  }

  .md-button__background {
    background-color: #{theme.value('secondary-container')};
  }

  &:disabled,
  &.md-button--soft-disabled {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, disabled-container-elevation), map.get($theme, container-shadow-color));

    .md-button__background {
      background-color: #{theme.value('on-surface')};
      opacity: map.get($theme, disabled-container-opacity);
    }
    .md-button__label,
    .md-button__leading-icon,
    .md-button__trailing-icon {
      color: #{theme.value('on-surface')};
      opacity: map.get($theme, disabled-label-text-opacity);
    }
  }
}
</style>
