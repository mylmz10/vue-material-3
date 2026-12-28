<template>
  <component
    :is="href ? 'a' : 'button'"
    class="md-button"
    :class="[{ 'md-button--soft-disabled': softDisabled, 'md-button--toggle': isToggle }, sizeClasses]"
    :disabled="href ? undefined : disabled"
    :type="href ? undefined : type"
    :href="href || undefined"
    :target="href ? target || undefined : undefined"
    :download="href ? download || undefined : undefined"
    :aria-pressed="isToggle ? selected : undefined"
    :aria-disabled="disabled || softDisabled || undefined"
    :tabindex="href && disabled && !softDisabled ? -1 : undefined"
    @click="handleClick"
  >
    <div class="md-button__background"></div>
    <slot />
  </component>
</template>

<script setup>
import { computed, inject } from 'vue';
import { buttonSharedProps, buttonToggleProps } from './buttonSharedProps';

const props = defineProps({
  ...buttonSharedProps,
  ...buttonToggleProps,
});

const selected = defineModel('selected', { type: Boolean, default: false });

// Set by MdButtonGroup, so buttons in its slot share one size and shape.
const group = inject('mdButtonGroup', null);

const isToggle = computed(() => props.toggle && !props.href);
const resolvedSize = computed(() => props.size || group?.size || (props.shape || isToggle.value ? 'small' : undefined));
const resolvedShape = computed(() => props.shape || group?.shape);
const sizeClasses = computed(() =>
  resolvedSize.value ? ['md-button--sized', `md-button--${resolvedSize.value}`, { 'md-button--square': resolvedShape.value === 'square', 'md-button--selected': isToggle.value && selected.value }] : []
);

const handleClick = (event) => {
  if (props.softDisabled || (props.disabled && props.href)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (isToggle.value) selected.value = !selected.value;
};
</script>

<style lang="scss">
@use '../elevation/surface';
@use '../../styles/focus/focus-ring' as focus;
@use './button-sizes';
@use './button-toggle';

.md-button {
  @include surface.root-static-styles;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 64px;
  border: none;
  outline: 0px;
  line-height: inherit;
  user-select: none;
  appearance: none;
  vertical-align: middle;
  background: 0px 0px;
  text-decoration: none;
  padding: 0 20px;
  -webkit-font-smoothing: antialiased;

  &:focus-visible {
    @include focus.ring;
  }

  &:not(:disabled):not(.md-button--soft-disabled):hover {
    box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15);
    cursor: pointer;
  }

  &__background {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    z-index: 0;
  }

  &__leading-icon,
  &__trailing-icon {
    display: inline-flex;
    align-items: center;
  }

  &__leading-icon {
    margin-inline-end: 8px;
  }

  &__trailing-icon {
    margin-inline-start: 8px;
  }

  > .md-ripple {
    z-index: 1;
  }

  > :not(.md-button__background):not(.md-ripple) {
    z-index: 2;
  }

  .md-ripple-surface {
    &::before,
    &::after {
      z-index: 0;
    }
  }

  &:disabled,
  &.md-button--soft-disabled {
    .md-ripple {
      opacity: 0;
    }
  }
}

@include button-sizes.styles;
@include button-toggle.styles;
</style>
