<template>
  <div class="md-loading-indicator" :class="{ 'md-loading-indicator--contained': contained }" :style="{ '--md-loading-indicator-size': `${size}px` }" role="progressbar" :aria-label="ariaLabel">
    <span class="md-loading-indicator__shape"></span>
  </div>
</template>

<script setup>
defineProps({
  // Draws the shape on a round container, for use over other content.
  contained: { type: Boolean, default: false },
  // Side of the container in px. Material supports 24 to 240.
  size: { type: Number, default: 48 },
  ariaLabel: { type: String, default: 'Loading' },
});
</script>

<style lang="scss">
@use 'sass:list';
@use 'sass:map';
@use 'sass:math';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use './shapes';

$theme: tokens.md-comp-loading-indicator-values(theme.dependencies());
$scale: math.div(map.get($theme, active-indicator-size), map.get($theme, container-width));
$shapes: 'soft-burst', 'cookie-9', 'pentagon', 'pill', 'sunny', 'cookie-4', 'oval';
$step: 650ms;
$spring: cubic-bezier(0.3, 1.4, 0.4, 1);

.md-loading-indicator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--md-loading-indicator-size);
  height: var(--md-loading-indicator-size);
  border-radius: 50%;
  vertical-align: middle;

  &__shape {
    width: math.percentage($scale);
    height: math.percentage($scale);
    background-color: map.get($theme, active-indicator-color);
    clip-path: shapes.clip-path('soft-burst');
    animation: md-loading-indicator-morph list.length($shapes) * $step infinite, md-loading-indicator-turn 4 * $step infinite, md-loading-indicator-spin 4666ms linear infinite;
  }

  &--contained {
    background-color: map.get($theme, contained-container-color);

    .md-loading-indicator__shape {
      background-color: map.get($theme, contained-active-indicator-color);
    }
  }

  // A slow fade still shows activity, without turning or changing shape.
  @media (prefers-reduced-motion: reduce) {
    &__shape {
      animation: md-loading-indicator-fade 2s ease-in-out infinite alternate;
    }
  }
}

@keyframes md-loading-indicator-morph {
  @for $index from 1 through list.length($shapes) {
    #{math.percentage(math.div($index - 1, list.length($shapes)))} {
      clip-path: shapes.clip-path(list.nth($shapes, $index));
      animation-timing-function: $spring;
    }
  }

  100% {
    clip-path: shapes.clip-path('soft-burst');
  }
}

// Each new shape also turns by a quarter.
@keyframes md-loading-indicator-turn {
  @for $quarter from 0 through 4 {
    #{$quarter * 25%} {
      transform: rotate($quarter * 90deg);
      animation-timing-function: $spring;
    }
  }
}

@keyframes md-loading-indicator-spin {
  to {
    rotate: 360deg;
  }
}

@keyframes md-loading-indicator-fade {
  to {
    opacity: 0.4;
  }
}
</style>
