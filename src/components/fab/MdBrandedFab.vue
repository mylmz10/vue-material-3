<template>
  <button type="button" class="md-branded-fab" :class="{ 'md-branded-fab--large': size === 'large' && !label, 'md-branded-fab--extended': !!label }" :disabled="disabled">
    <MdRipple></MdRipple>
    <span class="md-branded-fab__icon">
      <slot name="icon">
        <MdIcon :aria-hidden="label || $attrs['aria-label'] || $attrs['aria-labelledby'] ? 'true' : undefined">{{ icon }}</MdIcon>
      </slot>
    </span>
    <span v-if="label" class="md-branded-fab__label">{{ label }}</span>
  </button>
</template>

<script setup>
import MdRipple from '../ripple/MdRipple.vue';
import MdIcon from '../icon/MdIcon.vue';

defineProps({
  icon: { type: String },
  label: { type: String },
  disabled: { type: Boolean },
  size: {
    type: /** @type {import('vue').PropType<'medium' | 'large'>} */ (String),
    default: 'medium',
    validator: (value) => ['medium', 'large'].includes(value),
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

  background-color: var(--md-branded-fab-container-color, #{map.get($theme, container-color)});
  width: map.get($theme, container-width);
  height: map.get($theme, container-height);
  border-radius: map.get($theme, container-shape);

  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));

  &:hover:not(:focus):not(:active) {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));
  }

  .md-branded-fab__icon {
    color: #{theme.value('on-surface')};
    width: map.get($theme, icon-size);
    height: map.get($theme, icon-size);
    font-size: map.get($theme, icon-size);
    --mdc-icon-size: map.get($theme, icon-size);
    display: inline-flex;
    align-items: center;
    justify-content: center;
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

.md-branded-fab {
  --md-branded-fab-container-color: #{theme.value('surface-container-high')};
  --md-branded-fab-label-text-color: #{theme.value('on-surface')};

  &:not(.md-branded-fab--extended) {
    $theme: tokens.md-comp-fab-branded-values(theme.dependencies());
    @include root-static-styles($theme);

    .md-branded-fab__icon {
      width: 28px;
      height: 28px;
      font-size: 28px;
      --mdc-icon-size: 28px;
    }
  }
}

.md-branded-fab--large.md-branded-fab {
  @include root-static-styles(tokens.md-comp-fab-branded-large-values(theme.dependencies()));

  .md-branded-fab__icon {
    width: 36px;
    height: 36px;
    font-size: 36px;
    --mdc-icon-size: 36px;
  }
}

.md-branded-fab--extended {
  $theme: tokens.md-comp-extended-fab-branded-values(theme.dependencies());
  @include surface.root-static-styles;
  display: inline-flex;
  border: none;
  outline: none;
  vertical-align: middle;
  text-decoration: none;
  // Icons are always left to right, so a margin on one would not mirror.
  gap: 12px;
  padding: 0 16px;
  align-items: center;
  justify-content: center;
  height: map.get($theme, container-height);
  border-radius: map.get($theme, container-shape);
  background-color: var(--md-branded-fab-container-color);
  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($theme, container-shadow-color));

  &:hover:not(:focus):not(:active) {
    box-shadow: elevation.resolve-box-shadow(map.get($theme, hover-container-elevation), map.get($theme, container-shadow-color));
  }

  &:focus-visible {
    @include focus.ring;
  }

  .md-branded-fab__icon {
    color: #{theme.value('on-surface')};
    width: 28px;
    height: 28px;
    font-size: 28px;
    --mdc-icon-size: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .md-branded-fab__label {
    color: var(--md-branded-fab-label-text-color);
    font-family: map.get($theme, label-text-font);
    line-height: map.get($theme, label-text-line-height);
    font-size: map.get($theme, label-text-size);
    letter-spacing: map.get($theme, label-text-tracking);
    font-weight: map.get($theme, label-text-weight);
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
</style>
