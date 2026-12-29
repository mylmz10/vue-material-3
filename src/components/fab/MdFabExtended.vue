<template>
  <button type="button" class="md-fab--extended" :class="[`md-fab--extended-${color}`, size && `md-fab--extended-${size}`]" :disabled="disabled">
    <MdRipple></MdRipple>
    <MdIcon class="md-fab__icon">{{ icon }}</MdIcon>
    <span class="md-fab__label">{{ label }}</span>
  </button>
</template>

<script setup>
import MdRipple from '../ripple/MdRipple.vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  icon: { type: String },
  disabled: { type: Boolean },
  label: { type: String },
  // Omit for the original layout.
  size: {
    type: /** @type {import('vue').PropType<'small' | 'medium' | 'large'>} */ (String),
    default: undefined,
    validator: (value) => ['small', 'medium', 'large'].includes(value),
  },
  color: {
    type: /** @type {import('vue').PropType<'surface' | 'primary' | 'secondary' | 'tertiary'>} */ (String),
    default: 'surface',
    validator: (value) => ['surface', 'primary', 'secondary', 'tertiary'].includes(value),
  },
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/surface';
@use '../elevation/elevation';
@use '../../styles/focus/focus-ring' as focus;

@mixin root-static-styles($theme) {
  @include surface.root-static-styles;
  display: inline-flex;
  border: none;
  outline: none;
  vertical-align: middle;
  text-decoration: none;
  padding: 0;
  align-items: center;
  justify-content: center;

  background-color: var(--md-fab-extended-container-color, #{map.get($theme, container-color)});
  height: map.get($theme, container-height);
  border-radius: map.get($theme, container-shape);

  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));

  &:hover:not(:focus):not(:active) {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));
  }

  &__icon {
    color: var(--md-fab-extended-icon-color, #{map.get($theme, icon-color)});
    width: map.get($theme, icon-size);
    height: map.get($theme, icon-size);
    font-size: map.get($theme, icon-size);
    --mdc-icon-size: map.get($theme, icon-size);
  }

  &:focus-visible {
    @include focus.ring;
  }

  &:hover {
    cursor: pointer;
  }

  .md-ripple {
    --md-ripple-hover-state-layer-color: #{map.get($theme, hover-state-layer-color)};
    --md-ripple-focus-state-layer-color: #{map.get($theme, focus-state-layer-color)};
    --md-ripple-pressed-state-layer-color: #{map.get($theme, pressed-state-layer-color)};
    --md-ripple-hover-state-layer-opacity: #{map.get($theme, hover-state-layer-opacity)};
    --md-ripple-focus-state-layer-opacity: #{map.get($theme, focus-state-layer-opacity)};
    --md-ripple-pressed-state-layer-opacity: #{map.get($theme, pressed-state-layer-opacity)};
    border-radius: map.get($theme, container-shape);
  }
}

.md-fab--extended {
  $theme: tokens.md-comp-extended-fab-surface-values(theme.dependencies());
  @include root-static-styles($theme);

  // Icons are always left to right, so a margin on one would not mirror.
  gap: 12px;
  padding: 16px;

  --md-fab-extended-container-color: #{theme.value('surface-container-high')};
  --md-fab-extended-icon-color: #{theme.value('primary')};
  --md-fab-extended-label-text-color: #{theme.value('primary')};

  .md-fab__icon {
    width: 28px;
    height: 28px;
    font-size: 28px;
    --mdc-icon-size: 28px;
  }

  .md-fab__label {
    color: var(--md-fab-extended-label-text-color);
    font-family: map.get($theme, label-text-font);
    line-height: map.get($theme, label-text-line-height);
    font-size: map.get($theme, label-text-size);
    letter-spacing: map.get($theme, label-text-tracking);
    font-weight: map.get($theme, label-text-weight);
  }
}

@each $color,
  $theme
    in (
      'primary': tokens.md-comp-extended-fab-primary-container-values(theme.dependencies()),
      'secondary': tokens.md-comp-extended-fab-secondary-container-values(theme.dependencies()),
      'tertiary': tokens.md-comp-extended-fab-tertiary-container-values(theme.dependencies())
    )
{
  .md-fab--extended-#{$color}.md-fab--extended {
    --md-fab-extended-container-color: #{map.get($theme, container-color)};
    --md-fab-extended-icon-color: #{map.get($theme, icon-color)};
    --md-fab-extended-label-text-color: #{map.get($theme, label-text-color)};

    .md-ripple {
      --md-ripple-hover-state-layer-color: #{map.get($theme, hovered-state-layer-color)};
      --md-ripple-focus-state-layer-color: #{map.get($theme, focused-state-layer-color)};
      --md-ripple-pressed-state-layer-color: #{map.get($theme, pressed-state-layer-color)};
    }
  }
}

$typescale: tokens.md-sys-typescale-values();
$size-labels: (
  'small': 'title-medium',
  'medium': 'title-large',
  'large': 'headline-small',
);

@each $size,
  $theme
    in (
      'small': tokens.md-comp-extended-fab-small-values(theme.dependencies()),
      'medium': tokens.md-comp-extended-fab-medium-values(theme.dependencies()),
      'large': tokens.md-comp-extended-fab-large-values(theme.dependencies())
    )
{
  .md-fab--extended-#{$size}.md-fab--extended {
    $label: map.get($size-labels, $size);
    $icon-size: map.get($theme, icon-size);
    gap: map.get($theme, icon-label-space);
    height: map.get($theme, container-height);
    padding-block: 0;
    padding-inline: map.get($theme, leading-space) map.get($theme, trailing-space);
    border-radius: map.get($theme, container-shape);

    .md-ripple {
      border-radius: inherit;
    }

    .md-fab__icon {
      width: $icon-size;
      height: $icon-size;
      font-size: $icon-size;
      --mdc-icon-size: #{$icon-size};
    }

    .md-fab__label {
      font-family: map.get($typescale, '#{$label}-font');
      font-size: map.get($typescale, '#{$label}-size');
      font-weight: map.get($typescale, '#{$label}-weight');
      letter-spacing: map.get($typescale, '#{$label}-tracking');
      line-height: map.get($typescale, '#{$label}-line-height');
    }
  }
}
</style>
