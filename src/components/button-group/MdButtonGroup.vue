<template>
  <div class="md-button-group" :class="[`md-button-group--${variant}`, `md-button-group--${size}`, { 'md-button-group--square': shape === 'square' }]" role="group">
    <slot>
      <component
        :is="button"
        v-for="(item, index) in items"
        :key="itemValue(item, index)"
        toggle
        :icon="item.label ? item.icon : undefined"
        :label="item.label"
        :aria-label="item.ariaLabel"
        :disabled="disabled || item.disabled"
        :selected="isSelected(itemValue(item, index))"
        @update:selected="select(index)"
      >
        <MdIcon v-if="item.icon">{{ item.icon }}</MdIcon>
      </component>
    </slot>
  </div>
</template>

<script setup>
import { computed, provide, reactive, toRef } from 'vue';
import { itemValue } from '../../composables/itemValue';
import { useItemSelection } from '../../composables/useItemSelection';
import { BUTTON_VARIANTS } from '../button/buttonVariants';
import { buttonSharedProps } from '../button/buttonSharedProps';
import MdIcon from '../icon/MdIcon.vue';

const emit = defineEmits(['update:modelValue']);

const props = defineProps({
  variant: {
    type: /** @type {import('vue').PropType<'standard' | 'connected'>} */ (String),
    default: 'standard',
    validator: (value) => ['standard', 'connected'].includes(value),
  },
  // Color style of the buttons made from `items`.
  color: {
    type: /** @type {import('vue').PropType<'filled' | 'tonal' | 'elevated' | 'outlined'>} */ (String),
    default: 'filled',
    validator: (value) => ['filled', 'tonal', 'elevated', 'outlined'].includes(value),
  },
  size: { ...buttonSharedProps.size, default: 'small' },
  shape: { ...buttonSharedProps.shape, default: 'round' },
  items: {
    type: /** @type {import('vue').PropType<import('../../types').ButtonGroupItem[]>} */ (Array),
    default: () => [],
  },
  // The selected item's `value`, or its index when items have no value. An array with `multiselect`.
  modelValue: {
    type: [String, Number, Boolean, Object, Array],
    default: undefined,
  },
  multiselect: { type: Boolean },
  // Keeps the last selected button selected when it is pressed again.
  required: { type: Boolean },
  disabled: { type: Boolean },
});

const button = computed(() => BUTTON_VARIANTS[props.color] || BUTTON_VARIANTS.filled);
const { isSelected, select } = useItemSelection(props, emit);

provide('mdButtonGroup', reactive({ size: toRef(props, 'size'), shape: toRef(props, 'shape') }));
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$standard: (
  'xsmall': tokens.md-comp-button-group-standard-xsmall-values(theme.dependencies()),
  'small': tokens.md-comp-button-group-standard-small-values(theme.dependencies()),
  'medium': tokens.md-comp-button-group-standard-medium-values(theme.dependencies()),
  'large': tokens.md-comp-button-group-standard-large-values(theme.dependencies()),
  'xlarge': tokens.md-comp-button-group-standard-xlarge-values(theme.dependencies()),
);
$connected: (
  'xsmall': tokens.md-comp-button-group-connected-xsmall-values(theme.dependencies()),
  'small': tokens.md-comp-button-group-connected-small-values(theme.dependencies()),
  'medium': tokens.md-comp-button-group-connected-medium-values(theme.dependencies()),
  'large': tokens.md-comp-button-group-connected-large-values(theme.dependencies()),
  'xlarge': tokens.md-comp-button-group-connected-xlarge-values(theme.dependencies()),
);
$button: ':is(.md-button.md-button--sized, .md-icon-button.md-icon-button--sized)';
$enabled: ':not(:disabled, .md-button--soft-disabled, .md-icon-button--disabled, .md-icon-button--soft-disabled)';

// Icon buttons have a fixed width, other buttons fit their label.
@mixin scale-width($factor) {
  &.md-button {
    width: calc-size(auto, size * #{$factor});
  }

  &.md-icon-button {
    width: calc(var(--md-icon-button-width) * #{$factor});
  }
}

.md-button-group {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  vertical-align: middle;

  // A focus ring must not be covered by the next button.
  > :focus-visible {
    z-index: 1;
  }

  // The group sets the space between its buttons.
  > .md-icon-button.md-icon-button--sized {
    margin: 0;
  }
}

.md-button-group--standard {
  flex-wrap: wrap;
}

@each $size, $theme in $standard {
  .md-button-group--standard.md-button-group--#{$size} {
    gap: map.get($theme, between-space);
  }
}

// A pressed button grows and its neighbors give way.
@supports (width: calc-size(auto, size)) {
  @media (prefers-reduced-motion: no-preference) {
    .md-button-group--standard {
      interpolate-size: allow-keywords;

      > #{$button} {
        $spring: 350ms cubic-bezier(0.42, 1.67, 0.21, 0.9);
        transition: border-radius $spring, width $spring;

        &#{$enabled}:active {
          @include scale-width(1.15);
        }

        &:has(+ #{$button}#{$enabled}:active) {
          @include scale-width(0.925);
        }
      }

      > #{$button}#{$enabled}:active + #{$button} {
        @include scale-width(0.925);
      }
    }
  }
}

.md-button-group--connected > #{$button} {
  --md-button-group-outer: calc(var(--md-button-height) / 2);
  flex: 1 0 auto;
  border-radius: var(--md-button-group-inner);

  &:first-child {
    border-start-start-radius: var(--md-button-group-outer);
    border-end-start-radius: var(--md-button-group-outer);
  }

  &:last-child {
    border-start-end-radius: var(--md-button-group-outer);
    border-end-end-radius: var(--md-button-group-outer);
  }
}

@each $size, $theme in $connected {
  .md-button-group--connected.md-button-group--#{$size} {
    gap: map.get($theme, between-space);

    > #{$button} {
      --md-button-group-inner: #{map.get($theme, inner-corner-corner-size)};

      &:is(.md-button--square, .md-icon-button--square) {
        --md-button-group-outer: #{map.get($theme, inner-corner-corner-size)};
      }

      &:is(.md-button--selected, .md-icon-button--toggle.md-icon-button--selected) {
        --md-button-group-inner: calc(var(--md-button-height) / 2);
        --md-button-group-outer: calc(var(--md-button-height) / 2);
      }

      &#{$enabled}:active {
        --md-button-group-inner: #{map.get($theme, pressed-inner-corner-corner-size)};
      }
    }
  }
}
</style>
