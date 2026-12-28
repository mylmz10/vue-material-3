<template>
  <div
    ref="toolbarEl"
    class="md-toolbar"
    :class="[`md-toolbar--${variant}`, `md-toolbar--${color}`, { 'md-toolbar--vertical': isVertical }]"
    role="toolbar"
    :aria-orientation="isVertical ? 'vertical' : 'horizontal'"
    @keydown="onKeydown"
  >
    <div class="md-toolbar__container">
      <slot />
    </div>
    <div v-if="$slots.fab && variant === 'floating'" class="md-toolbar__fab">
      <slot name="fab" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { isRtl } from '../../composables/isRtl';

const props = defineProps({
  variant: {
    type: /** @type {import('vue').PropType<'floating' | 'docked'>} */ (String),
    default: 'floating',
    validator: (value) => ['floating', 'docked'].includes(value),
  },
  color: {
    type: /** @type {import('vue').PropType<'standard' | 'vibrant'>} */ (String),
    default: 'standard',
    validator: (value) => ['standard', 'vibrant'].includes(value),
  },
  // Docked toolbars are always horizontal.
  orientation: {
    type: /** @type {import('vue').PropType<'horizontal' | 'vertical'>} */ (String),
    default: 'horizontal',
    validator: (value) => ['horizontal', 'vertical'].includes(value),
  },
});

const toolbarEl = ref(null);
const isVertical = computed(() => props.variant === 'floating' && props.orientation === 'vertical');

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]';
// These use the arrow keys themselves.
const USES_ARROWS = 'input, select, textarea, [contenteditable], [role="combobox"], [role="listbox"], [role="menu"], [role="slider"], [role="tablist"]';

const onKeydown = (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest(USES_ARROWS)) return;
  const [before, after] = isVertical.value ? ['ArrowUp', 'ArrowDown'] : isRtl(toolbarEl.value) ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
  if (![before, after, 'Home', 'End'].includes(event.key)) return;

  const items = Array.from(toolbarEl.value.querySelectorAll(FOCUSABLE)).filter((el) => el.tabIndex >= 0 && !el.closest('[role="menu"]'));
  const index = items.indexOf(event.target);
  if (index === -1) return;
  event.preventDefault();
  const next = { [before]: index - 1, [after]: index + 1, Home: 0, End: -1 }[event.key];
  items.at(next % items.length).focus();
};
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/elevation';

$floating: tokens.md-comp-toolbar-floating-values(theme.dependencies());
$docked: tokens.md-comp-toolbar-docked-values(theme.dependencies());
$fab: tokens.md-comp-toolbar-floating-fab-values(theme.dependencies());
$colors: (
  'standard': tokens.md-comp-toolbar-standard-values(theme.dependencies()),
  'vibrant': tokens.md-comp-toolbar-vibrant-values(theme.dependencies()),
);
$shadow: theme.value('shadow');
$plain-icon-button: '.md-icon-button:not(.md-icon-button--filled):not(.md-icon-button--tonal):not(.md-icon-button--outlined)';
$enabled-icon-button: ':not(:disabled):not(.md-icon-button--disabled):not(.md-icon-button--soft-disabled)';

.md-toolbar {
  box-sizing: border-box;
  max-width: 100%;

  &__container {
    box-sizing: border-box;
    display: flex;
    align-items: center;

    > * {
      flex-shrink: 0;
    }
  }

  &--floating {
    display: inline-flex;
    align-items: center;
    gap: map.get($fab, between-space);
    vertical-align: middle;

    .md-toolbar__container {
      gap: map.get($floating, container-between-space);
      height: map.get($floating, horizontal-container-height);
      padding-inline: map.get($floating, container-leading-space) map.get($floating, container-trailing-space);
      border-radius: calc(#{map.get($floating, horizontal-container-height)} / 2);
      box-shadow: elevation.resolve-box-shadow(map.get($floating, container-elevation), $shadow);
    }

    .md-toolbar__container > .md-icon-button {
      margin-inline: 0;
    }
  }

  &--vertical {
    flex-direction: column;

    .md-toolbar__container {
      flex-direction: column;
      width: map.get($floating, vertical-container-width);
      height: auto;
      padding: map.get($floating, container-leading-space) 0 map.get($floating, container-trailing-space);
      border-radius: calc(#{map.get($floating, vertical-container-width)} / 2);
    }

    .md-toolbar__container > .md-icon-button {
      margin: 0;
    }
  }

  &--docked {
    width: 100%;
    container-type: inline-size;

    .md-toolbar__container {
      justify-content: space-between;
      gap: map.get($docked, container-min-spacing);
      height: map.get($docked, container-height);
      padding-inline: map.get($docked, container-leading-space) map.get($docked, container-trailing-space);
    }

    @container (inline-size >= 600px) {
      .md-toolbar__container {
        justify-content: center;
        gap: map.get($docked, container-max-spacing);
      }
    }
  }

  &__fab .md-fab.md-fab {
    box-shadow: elevation.resolve-box-shadow(map.get($fab, container-elevation), $shadow);

    .md-fab__icon {
      --mdc-icon-size: #{map.get($fab, icon-size)};
      width: map.get($fab, icon-size);
      height: map.get($fab, icon-size);
      font-size: map.get($fab, icon-size);
    }
  }

  @each $color, $theme in $colors {
    &--#{$color} {
      .md-toolbar__container {
        background-color: map.get($theme, container-color);
        color: map.get($theme, label-text-color);
      }

      .md-toolbar__fab .md-fab {
        --md-fab-container-color: #{map.get($fab, '#{$color}-container-color')};
        --md-fab-icon-color: #{map.get($fab, '#{$color}-icon-color')};
      }

      .md-toolbar__container > #{$plain-icon-button}#{$enabled-icon-button} {
        color: map.get($theme, icon-color);

        .md-ripple {
          --md-ripple-hover-state-layer-color: currentColor;
          --md-ripple-focus-state-layer-color: currentColor;
          --md-ripple-pressed-state-layer-color: currentColor;
        }

        &.md-icon-button--selected {
          background-color: map.get($theme, selected-button-container-color);
          color: map.get($theme, selected-icon-color);
        }
      }

      .md-toolbar__container > .md-text-button:not(:disabled):not(.md-button--soft-disabled) {
        .md-button__label,
        .md-button__leading-icon,
        .md-button__trailing-icon {
          color: map.get($theme, label-text-color);
        }

        .md-ripple {
          --md-ripple-hover-state-layer-color: #{map.get($theme, label-text-color)};
          --md-ripple-focus-state-layer-color: #{map.get($theme, label-text-color)};
          --md-ripple-pressed-state-layer-color: #{map.get($theme, label-text-color)};
        }
      }
    }
  }
}
</style>
