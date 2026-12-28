<template>
  <div class="md-split-button" :class="[`md-split-button--${size}`, { 'md-split-button--open': open }]" role="group">
    <component
      :is="variant"
      class="md-split-button__leading"
      :size="size"
      :label="label"
      :icon="icon"
      :disabled="disabled"
      :href="href"
      :target="target"
      :download="download"
      :type="type"
      @click="$emit('click', $event)"
    >
      <template v-if="$slots.icon" #icon><slot name="icon" /></template>
      <slot />
    </component>
    <MdMenu v-model="open" align="end" :content-id="menuId" @select="$emit('select', $event)">
      <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
        <component
          :is="variant"
          class="md-split-button__trailing"
          :size="size"
          :disabled="disabled || menuDisabled"
          :aria-label="menuLabel"
          :aria-expanded="ariaExpanded"
          :aria-haspopup="ariaHaspopup"
          :aria-controls="menuId"
          @click="onClick"
          @keydown="onKeydown"
        >
          <MdIcon>keyboard_arrow_down</MdIcon>
        </component>
      </template>
      <slot name="menu" />
    </MdMenu>
  </div>
</template>

<script setup>
import { computed, useId } from 'vue';
import MdElevatedButton from '../button/MdElevatedButton.vue';
import MdFilledButton from '../button/MdFilledButton.vue';
import MdFilledTonalButton from '../button/MdFilledTonalButton.vue';
import MdOutlinedButton from '../button/MdOutlinedButton.vue';
import { buttonSharedProps } from '../button/buttonSharedProps';
import MdIcon from '../icon/MdIcon.vue';
import MdMenu from '../menu/MdMenu.vue';

const VARIANTS = { filled: MdFilledButton, tonal: MdFilledTonalButton, elevated: MdElevatedButton, outlined: MdOutlinedButton };

const props = defineProps({
  color: {
    type: /** @type {import('vue').PropType<'filled' | 'tonal' | 'elevated' | 'outlined'>} */ (String),
    default: 'filled',
    validator: (value) => ['filled', 'tonal', 'elevated', 'outlined'].includes(value),
  },
  size: { ...buttonSharedProps.size, default: 'small' },
  label: { type: String, default: undefined },
  icon: { type: String, default: undefined },
  // Names the menu button for assistive technology.
  menuLabel: { type: String, default: 'More options' },
  disabled: { type: Boolean, default: false },
  menuDisabled: { type: Boolean, default: false },
  href: buttonSharedProps.href,
  target: buttonSharedProps.target,
  download: buttonSharedProps.download,
  type: buttonSharedProps.type,
});

defineEmits(['click', 'select']);

const open = defineModel('open', { type: Boolean, default: false });
const variant = computed(() => VARIANTS[props.color] || MdFilledButton);
const menuId = useId();
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$sizes: (
  'xsmall': tokens.md-comp-split-button-xsmall-values(theme.dependencies()),
  'small': tokens.md-comp-split-button-small-values(theme.dependencies()),
  'medium': tokens.md-comp-split-button-medium-values(theme.dependencies()),
  'large': tokens.md-comp-split-button-large-values(theme.dependencies()),
  'xlarge': tokens.md-comp-split-button-xlarge-values(theme.dependencies()),
);

.md-split-button {
  display: inline-flex;
  vertical-align: middle;

  .md-menu__activator {
    display: flex;
  }

  .md-split-button__leading,
  .md-split-button__trailing {
    --md-split-button-outer-corner: calc(var(--md-button-height) / 2);

    // A focus ring must not be covered by the other half.
    &:focus-visible {
      z-index: 1;
    }
  }

  .md-split-button__leading.md-button {
    border-start-start-radius: var(--md-split-button-outer-corner);
    border-end-start-radius: var(--md-split-button-outer-corner);
    border-start-end-radius: var(--md-split-button-inner-corner);
    border-end-end-radius: var(--md-split-button-inner-corner);
  }

  .md-split-button__trailing.md-button {
    min-width: 0;
    border-start-start-radius: var(--md-split-button-inner-corner);
    border-end-start-radius: var(--md-split-button-inner-corner);
    border-start-end-radius: var(--md-split-button-outer-corner);
    border-end-end-radius: var(--md-split-button-outer-corner);
  }

  .md-split-button__trailing .md-button__label {
    display: inline-flex;
  }

  .md-split-button__trailing .md-icon {
    transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &--open .md-split-button__trailing .md-icon {
    transform: rotate(180deg);
  }

  @each $size, $theme in $sizes {
    &--#{$size} {
      gap: map.get($theme, between-space);

      .md-split-button__leading,
      .md-split-button__trailing {
        --md-split-button-inner-corner: #{map.get($theme, inner-corner-corner-size)};

        &:not(:disabled):hover {
          --md-split-button-inner-corner: #{map.get($theme, inner-corner-hovered-corner-size)};
        }

        &:not(:disabled):active {
          --md-split-button-inner-corner: #{map.get($theme, inner-corner-pressed-corner-size)};
        }
      }

      .md-split-button__leading.md-button {
        padding-inline: map.get($theme, leading-button-leading-space) map.get($theme, leading-button-trailing-space);
      }

      .md-split-button__trailing.md-button {
        --md-button-icon-size: #{map.get($theme, trailing-button-icon-size)};
        padding-inline: map.get($theme, trailing-button-leading-space) map.get($theme, trailing-button-trailing-space);
      }

      &.md-split-button--open .md-split-button__trailing.md-button:not(:disabled) {
        --md-split-button-inner-corner: calc(var(--md-button-height) / 2);
      }
    }
  }
}
</style>
