<template>
  <button type="button" class="md-fab" :class="[`md-fab--${color}`, { 'md-fab--small': size === 'small', 'md-fab--large': size === 'large' }]" :disabled="disabled">
    <MdRipple></MdRipple>
    <!-- Without a consumer label, the ligature stays exposed as the name. -->
    <MdIcon class="md-fab__icon" :aria-hidden="$attrs['aria-label'] || $attrs['aria-labelledby'] ? 'true' : undefined">{{ icon }}</MdIcon>
  </button>
</template>

<script setup>
import MdRipple from '../ripple/MdRipple.vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  icon: { type: String },
  disabled: { type: Boolean },
  size: { type: /** @type {import('vue').PropType<'small' | 'medium' | 'large'>} */ (String) },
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

  background-color: var(--md-fab-container-color, #{map.get($theme, container-color)});
  width: map.get($theme, container-width);
  height: map.get($theme, container-height);
  border-radius: map.get($theme, container-shape);

  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));

  &:hover:not(:focus):not(:active) {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));
  }

  &__icon {
    color: var(--md-fab-icon-color, #{map.get($theme, icon-color)});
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

.md-fab {
  $theme: tokens.md-comp-fab-surface-values(theme.dependencies());
  @include root-static-styles($theme);

  --md-fab-container-color: #{theme.value('surface-container-high')};
  --md-fab-icon-color: #{theme.value('primary')};
}

.md-fab:not(.md-fab--small):not(.md-fab--large) {
  .md-fab__icon {
    width: 28px;
    height: 28px;
    font-size: 28px;
    --mdc-icon-size: 28px;
  }
}
.md-fab--small.md-fab {
  @include root-static-styles(tokens.md-comp-fab-surface-small-values(theme.dependencies()));
}
.md-fab--large.md-fab {
  @include root-static-styles(tokens.md-comp-fab-surface-large-values(theme.dependencies()));

  .md-fab__icon {
    width: 36px;
    height: 36px;
    font-size: 36px;
    --mdc-icon-size: 36px;
  }
}

@each $color,
  $theme
    in (
      'primary': tokens.md-comp-fab-primary-container-values(theme.dependencies()),
      'secondary': tokens.md-comp-fab-secondary-container-values(theme.dependencies()),
      'tertiary': tokens.md-comp-fab-tertiary-container-values(theme.dependencies())
    )
{
  .md-fab--#{$color}.md-fab {
    --md-fab-container-color: #{map.get($theme, container-color)};
    --md-fab-icon-color: #{map.get($theme, icon-color)};

    .md-ripple {
      --md-ripple-hover-state-layer-color: #{map.get($theme, hovered-state-layer-color)};
      --md-ripple-focus-state-layer-color: #{map.get($theme, focused-state-layer-color)};
      --md-ripple-pressed-state-layer-color: #{map.get($theme, pressed-state-layer-color)};
    }
  }
}
</style>
