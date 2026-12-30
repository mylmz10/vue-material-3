<template>
  <div class="md-fab-menu" :class="[`md-fab-menu--${color}`, `md-fab-menu--${size}`, { 'md-fab-menu--open': open }]">
    <MdMenu v-model="open" align="end" side="top" :content-id="menuId" @select="$emit('select', $event)">
      <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
        <MdFab
          class="md-fab-menu__button"
          :icon="open ? 'close' : icon"
          :size="size"
          :color="color"
          :disabled="disabled"
          :aria-label="label"
          :aria-expanded="ariaExpanded"
          :aria-haspopup="ariaHaspopup"
          :aria-controls="menuId"
          @click="onClick"
          @keydown="onKeydown"
        />
      </template>
      <MdMenuItem
        v-for="(item, index) in items"
        :key="item.value ?? item.label"
        class="md-fab-menu__item"
        :style="{ '--md-fab-menu-step': items.length - 1 - index }"
        :icon="item.icon"
        :label="item.label"
        :value="item.value"
        :disabled="item.disabled"
      />
    </MdMenu>
  </div>
</template>

<script setup>
import { useId } from 'vue';
import MdFab from '../fab/MdFab.vue';
import MdMenu from '../menu/MdMenu.vue';
import MdMenuItem from '../menu/MdMenuItem.vue';

defineProps({
  icon: { type: String, default: 'add' },
  // Names the button for assistive technology, such as "Create".
  label: { type: String, required: true },
  // Material recommends two to six items.
  items: {
    type: /** @type {import('vue').PropType<import('../../types').FabMenuItem[]>} */ (Array),
    default: () => [],
  },
  size: {
    type: /** @type {import('vue').PropType<'small' | 'medium' | 'large'>} */ (String),
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value),
  },
  color: {
    type: /** @type {import('vue').PropType<'primary' | 'secondary' | 'tertiary'>} */ (String),
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'tertiary'].includes(value),
  },
  disabled: { type: Boolean, default: false },
});

defineEmits(['select']);

const open = defineModel('open', { type: Boolean, default: false });
const menuId = useId();
</script>

<style lang="scss">
@use 'sass:list';
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/elevation';

$theme: tokens.md-comp-fab-menu-values(theme.dependencies());
$typescale: tokens.md-sys-typescale-values();
$colors: (
  'primary': (
    tokens.md-comp-fab-menu-primary-container-values(theme.dependencies()),
    tokens.md-comp-fab-menu-primary-close-button-values(theme.dependencies()),
  ),
  'secondary': (
    tokens.md-comp-fab-menu-secondary-container-values(theme.dependencies()),
    tokens.md-comp-fab-menu-secondary-close-button-values(theme.dependencies()),
  ),
  'tertiary': (
    tokens.md-comp-fab-menu-tertiary-container-values(theme.dependencies()),
    tokens.md-comp-fab-menu-tertiary-close-button-values(theme.dependencies()),
  ),
);
$fab-sizes: (
  'small': tokens.md-comp-fab-surface-small-values(theme.dependencies()),
  'medium': tokens.md-comp-fab-surface-values(theme.dependencies()),
  'large': tokens.md-comp-fab-surface-large-values(theme.dependencies()),
);
// Room for focus rings and shadows inside the scrollable menu.
$bleed: 6px;

.md-fab-menu {
  display: inline-flex;
  vertical-align: middle;

  // Keeps the space of the FAB, so nothing moves when it turns into the close button.
  .md-menu__activator {
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
  }

  @each $size, $fab in $fab-sizes {
    &--#{$size} .md-menu__activator {
      // The close button is larger than a small FAB.
      width: max(#{map.get($fab, container-width)}, #{map.get($theme, close-button-container-width)});
      height: max(#{map.get($fab, container-height)}, #{map.get($theme, close-button-container-height)});
    }
  }

  .md-fab-menu__button.md-fab {
    flex: none;
    transition: width 200ms cubic-bezier(0.2, 0, 0, 1), height 200ms cubic-bezier(0.2, 0, 0, 1), border-radius 200ms cubic-bezier(0.2, 0, 0, 1), background-color 100ms linear;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }

    .md-ripple {
      border-radius: inherit;
    }
  }

  &--open .md-fab-menu__button.md-fab {
    width: map.get($theme, close-button-container-width);
    height: map.get($theme, close-button-container-height);
    border-radius: calc(#{map.get($theme, close-button-container-height)} / 2);

    .md-fab__icon {
      --mdc-icon-size: #{map.get($theme, close-button-icon-size)};
      width: map.get($theme, close-button-icon-size);
      height: map.get($theme, close-button-icon-size);
      font-size: map.get($theme, close-button-icon-size);
    }
  }

  .md-menu__content {
    // The menu itself keeps 4px from the button.
    top: auto;
    bottom: 100%;
    inset-inline: auto 0;
    min-width: 0;
    padding: calc(#{map.get($theme, close-button-between-space)} - 4px) $bleed;
    // The bleed must not push the items away from the edge of the button.
    margin-inline: $bleed (-$bleed);
    border-radius: 0;
    background: none;
    box-shadow: none;
    transition: none;
  }

  .md-menu__surface {
    display: none;
  }

  .md-fab-menu__item {
    width: fit-content;
    min-height: map.get($theme, menu-item-container-height);
    margin-inline-start: auto;
    padding-inline: map.get($theme, menu-item-leading-space) map.get($theme, menu-item-trailing-space);
    border-radius: calc(#{map.get($theme, menu-item-container-height)} / 2);
    white-space: nowrap;
    animation: md-fab-menu-item-in 250ms cubic-bezier(0.2, 0, 0, 1) backwards;
    animation-delay: calc(var(--md-fab-menu-step) * 30ms);

    + .md-fab-menu__item {
      margin-top: map.get($theme, menu-item-between-space);
    }

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }

    .md-menu-item__start {
      margin-inline-end: map.get($theme, menu-item-icon-label-space);
    }

    .md-icon {
      font-size: map.get($theme, menu-item-icon-size);
    }

    .md-menu-item__label {
      font-family: map.get($typescale, 'title-medium-font');
      font-size: map.get($typescale, 'title-medium-size');
      font-weight: map.get($typescale, 'title-medium-weight');
      letter-spacing: map.get($typescale, 'title-medium-tracking');
      line-height: map.get($typescale, 'title-medium-line-height');
    }

    .md-ripple {
      border-radius: inherit;
    }
  }

  @each $color, $sets in $colors {
    $item: list.nth($sets, 1);
    $close: list.nth($sets, 2);

    &--#{$color} {
      .md-fab-menu__item {
        --md-menu-item-label-text-color: #{map.get($item, list-item-label-text-color)};
        --md-menu-item-icon-color: #{map.get($item, list-item-icon-color)};
        --md-focus-ring-color: #{map.get($item, list-item-label-text-color)};
        --md-ripple-hover-state-layer-color: #{map.get($item, list-item-hovered-state-layer-color)};
        --md-ripple-focus-state-layer-color: #{map.get($item, list-item-focused-state-layer-color)};
        --md-ripple-pressed-state-layer-color: #{map.get($item, list-item-pressed-state-layer-color)};
        background-color: map.get($item, list-item-container-color);
      }

      &.md-fab-menu--open .md-fab-menu__button.md-fab {
        --md-fab-container-color: #{map.get($close, container-color)};
        --md-fab-icon-color: #{map.get($close, icon-color)};

        .md-ripple {
          --md-ripple-hover-state-layer-color: #{map.get($close, hovered-state-layer-color)};
          --md-ripple-focus-state-layer-color: #{map.get($close, focused-state-layer-color)};
          --md-ripple-pressed-state-layer-color: #{map.get($close, pressed-state-layer-color)};
        }
      }
    }
  }
}

@keyframes md-fab-menu-item-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.9);
  }
}
</style>
