<template>
  <ActionElement
    :to="to"
    :href="href"
    :target="target"
    :disabled="disabled"
    :aria-current="selected ? 'page' : undefined"
    class="md-navigation-tab"
    :class="{ 'md-navigation-tab--selected': selected }"
  >
    <MdRipple />
    <span class="md-navigation-tab__content">
      <span class="md-navigation-tab__active-indicator"></span>
      <MdIcon v-if="shownIcon" class="md-navigation-tab__icon" aria-hidden="true">{{ shownIcon }}</MdIcon>
      <MdBadge v-if="badge !== undefined && badge !== false" class="md-navigation-tab__badge" absolute :value="badge === true ? undefined : badge" aria-hidden="true" />
    </span>
    <span class="md-navigation-tab__label">{{ label }}</span>
    <span v-if="badgeLabel" class="md-navigation-tab__badge-label">{{ badgeLabel }}</span>
  </ActionElement>
</template>

<script setup>
import { computed } from 'vue';
import ActionElement from '../../composables/ActionElement';
import { linkProps } from '../../composables/link';
import MdBadge from '../badge/MdBadge.vue';
import MdIcon from '../icon/MdIcon.vue';
import MdRipple from '../ripple/MdRipple.vue';

const props = defineProps({
  ...linkProps,
  label: { type: [String, Number], default: undefined },
  selected: Boolean,
  icon: { type: String, default: undefined },
  activeIcon: { type: String, default: undefined },
  badge: { type: [Boolean, String, Number], default: undefined },
  badgeLabel: { type: String, default: undefined },
  disabled: Boolean,
});

const shownIcon = computed(() => (props.selected ? props.activeIcon || props.icon : props.icon || props.activeIcon));
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/focus/focus-ring' as focus;

$theme: tokens.md-comp-navigation-bar-values();

.md-navigation-tab {
  align-items: center;
  appearance: none;
  background: none;
  border: none;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
  min-height: 48px;
  min-width: 48px;
  outline: none;
  padding: 8px 0px 12px;
  position: relative;
  text-align: center;
  text-decoration: none;
  width: 100%;
  font: inherit;

  --md-navigation-tab-inactive-color: #{theme.value('on-surface-variant')};
  --md-navigation-tab-active-label-color: #{theme.value('on-surface')};
  --md-navigation-tab-active-icon-color: #{theme.value('on-secondary-container')};
  --md-navigation-tab-active-indicator-color: #{theme.value('secondary-container')};
  --md-ripple-hover-state-layer-color: #{theme.value('on-surface')};
  --md-ripple-focus-state-layer-color: #{theme.value('on-surface')};
  --md-ripple-pressed-state-layer-color: #{theme.value('on-surface')};
  --md-ripple-hover-state-layer-opacity: #{map.get($theme, hover-state-layer-opacity)};
  --md-ripple-focus-state-layer-opacity: #{map.get($theme, focus-state-layer-opacity)};
  --md-ripple-pressed-state-layer-opacity: #{map.get($theme, pressed-state-layer-opacity)};

  &:focus-visible {
    @include focus.ring(-3px);
  }

  &:disabled {
    cursor: default;
    opacity: 0.38;
  }

  &__badge {
    z-index: 2;
  }

  &__badge-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  &__content {
    position: relative;
    display: flex;
    width: map.get($theme, active-indicator-width);
    height: map.get($theme, active-indicator-height);
    justify-content: center;
    align-items: center;
    margin-bottom: 4px;

    .md-navigation-tab__active-indicator {
      position: absolute;
      inset: 0;
      width: 32px;
      height: map.get($theme, active-indicator-height);
      border-radius: map.get($theme, active-indicator-shape);
      opacity: 0;
      transition: width 100ms cubic-bezier(0.2, 0, 0, 1), opacity 100ms cubic-bezier(0.2, 0, 0, 1);
    }

    .md-navigation-tab__icon {
      position: relative;
      z-index: 1;
      color: var(--md-navigation-tab-inactive-color);
      font-size: map.get($theme, icon-size);
      --mdc-icon-size: #{map.get($theme, icon-size)};
    }
  }

  &__label {
    font-family: map.get($theme, label-text-font);
    font-size: map.get($theme, label-text-size);
    line-height: map.get($theme, label-text-line-height);
    letter-spacing: map.get($theme, label-text-tracking);
    font-weight: map.get($theme, label-text-weight);
    color: var(--md-navigation-tab-inactive-color);
  }

  &--selected {
    .md-navigation-tab__label {
      color: var(--md-navigation-tab-active-label-color);
      font-weight: map.get($theme, active-label-text-weight);
    }

    .md-navigation-tab__icon {
      color: var(--md-navigation-tab-active-icon-color);
    }

    .md-navigation-tab__active-indicator {
      background-color: var(--md-navigation-tab-active-indicator-color);
      width: map.get($theme, active-indicator-width);
      opacity: 1;
    }
  }
}
</style>
