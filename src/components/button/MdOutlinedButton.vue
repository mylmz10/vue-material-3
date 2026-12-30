<template>
  <MdButtonBase class="md-outlined-button" v-bind="pickBaseProps($props)" v-model:selected="selected">
    <MdRipple />
    <div class="md-button__outline"></div>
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
@use '../../styles/density/density' as density;

$theme: tokens.md-comp-outlined-button-values(theme.dependencies());

.md-outlined-button {
  @include density.height(map.get($theme, container-height), 28px);
  border-radius: map.get($theme, container-shape);
  box-shadow: none;
  @include ripple.ripple($theme, null, 100px);

  .md-button__outline {
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    outline: #{theme.value('outline')} solid map.get($theme, outline-width);
  }
  .md-button__label {
    color: #{theme.value('primary')};
    font-family: map.get($theme, label-text-font);
    font-size: map.get($theme, label-text-size);
    font-weight: map.get($theme, label-text-weight);
    letter-spacing: map.get($theme, label-text-tracking);
    line-height: map.get($theme, label-text-line-height);
  }
  .md-button__leading-icon,
  .md-button__trailing-icon {
    color: #{theme.value('primary')};
  }
  .md-button__background {
    background-color: transparent;
  }

  &:not(:disabled):not(.md-button--soft-disabled):hover {
    box-shadow: none;
  }

  &:disabled,
  &.md-button--soft-disabled {
    box-shadow: none;

    .md-button__outline {
      outline-color: color-mix(in srgb, #{theme.value('on-surface')} calc(#{map.get($theme, disabled-outline-opacity)} * 100%), transparent);
    }
    .md-button__background {
      background-color: transparent;
      opacity: 1;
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
