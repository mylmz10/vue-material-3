<template>
  <div
    class="md-linear-progress-indicator"
    :class="{
      'md-linear-progress-indicator--indeterminate': indeterminate,
      'md-linear-progress-indicator--expressive': expressive,
      'md-linear-progress-indicator--wavy': wavy,
      'md-linear-progress-indicator--thick': thick,
      'md-linear-progress-indicator--empty': expressive && !indeterminate && boundedValue === 0,
    }"
    :style="expressiveStyle"
    role="progressbar"
    :aria-label="ariaLabel"
    :aria-valuemin="indeterminate ? undefined : 0"
    :aria-valuemax="indeterminate ? undefined : 100"
    :aria-valuenow="indeterminate ? undefined : boundedValue"
  >
    <div class="md-linear-progress-indicator__track"></div>
    <template v-if="expressive">
      <div v-if="indeterminate" class="md-linear-progress-indicator__track md-linear-progress-indicator__track--before"></div>
      <svg class="md-linear-progress-indicator__wave" aria-hidden="true"><path :d="path.d" :pathLength="path.length" /></svg>
    </template>
    <div v-else class="md-linear-progress-indicator__indicator" :style="indicatorStyle"></div>
    <div v-if="!indeterminate" class="md-linear-progress-indicator__stop" aria-hidden="true"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { hasWave, linearWave } from './wavePaths';

const props = defineProps({
  ariaLabel: { type: String, default: 'Progress' },
  value: { type: [String, Number], default: 0 },
  indeterminate: { type: Boolean },
  // Draw the active part as a wave that travels along the bar.
  wavy: { type: Boolean },
  // 8px in place of 4px.
  thick: { type: Boolean },
});

// Both options use the rounded M3 Expressive bar with a gap before the track.
const expressive = computed(() => props.wavy || props.thick);
const wavelength = computed(() => (props.indeterminate ? 20 : 40));
const path = computed(() => linearWave(wavelength.value, props.wavy && (props.indeterminate || hasWave(boundedValue.value)) ? 3 : 0));
const expressiveStyle = computed(() =>
  expressive.value
    ? {
        '--md-progress-end': props.indeterminate ? undefined : boundedValue.value,
        '--md-progress-wavelength': wavelength.value,
        '--md-progress-middle': `${(props.thick ? 4 : 2) + (props.wavy ? 3 : 0)}px`,
      }
    : undefined
);

const indicatorStyle = computed(() => {
  return {
    width: props.indeterminate ? '' : `${boundedValue.value}%`,
  };
});
const boundedValue = computed(() => {
  const value = Number(props.value);
  return Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value));
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use './wavy';

$theme: tokens.md-comp-linear-progress-indicator-values();

.md-linear-progress-indicator {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr;
  position: relative;
  overflow: hidden;

  $this: &;

  &__track {
    grid-column: 1 / 2;
    grid-row: 1 / 2;
    width: 100%;
    background-color: #{theme.value('secondary-container')};
    height: map.get($theme, track-height);
  }
  &__indicator {
    position: absolute;
    grid-column: 1 / 2;
    grid-row: 1 / 2;
    background-color: #{theme.value('primary')};
    height: map.get($theme, active-indicator-height);
    transition: width cubic-bezier(0.4, 0, 0.2, 1) 2s;
  }

  &__stop {
    position: absolute;
    inset-inline-end: 0;
    inset-block-start: 50%;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background-color: #{theme.value('primary')};
    transform: translateY(-50%);
  }

  &--indeterminate {
    #{$this}__indicator {
      width: 100%;
      animation: indeterminate-progress-bar 2s infinite linear;
    }
  }
}

@keyframes indeterminate-progress-bar {
  0% {
    inset-inline-start: -90%;
    transform: scaleX(0.04);
  }
  36.65% {
    inset-inline-start: -50%;
    animation-timing-function: cubic-bezier(0.334731, 0.12482, 0.785844, 1);
    transform: scaleX(0.08);
  }
  69.15% {
    animation-timing-function: cubic-bezier(0.06, 0.11, 0.6, 1);
    transform: scaleX(0.661479);
  }
  100% {
    inset-inline-start: 50%;
    transform: scaleX(0.04);
  }
}

@include wavy.linear;
</style>

<style>
@media (prefers-reduced-motion: reduce) {
  .md-linear-progress-indicator,
  .md-linear-progress-indicator *,
  .md-linear-progress-indicator::before {
    animation: none !important;
    transition: none !important;
  }
}
</style>
