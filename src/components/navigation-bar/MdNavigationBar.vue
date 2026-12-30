<template>
  <nav class="md-navigation-bar" :class="expressive && ['md-navigation-bar--expressive', `md-navigation-bar--${itemLayout}`]" :style="barStyle" :aria-label="ariaLabel">
    <MdNavigationTab
      v-for="(item, index) in items"
      :key="itemValue(item, index)"
      :selected="isSameValue(modelValue, itemValue(item, index))"
      :label="item.label"
      :icon="item.icon"
      :active-icon="item.activeIcon"
      :badge="item.badge"
      :badge-label="item.badgeLabel"
      :disabled="item.disabled"
      :to="item.to"
      :href="item.href"
      :target="item.target"
      @click="onItemClick($event, item, index)"
    />
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { isSameValue, itemValue } from '../../composables/itemValue';
import { opensElsewhere } from '../../composables/link';
import MdNavigationTab from '../navigation-tab/MdNavigationTab.vue';

const emit = defineEmits(['update:modelValue']);

const props = defineProps({
  items: {
    type: /** @type {import('vue').PropType<import('../../types').NavigationItem[]>} */ (Array),
    default: () => [],
  },
  // The selected item's `value`, or its index when items have no value.
  modelValue: {
    type: [String, Number, Boolean, Object],
    default: undefined,
  },
  ariaLabel: {
    type: String,
    default: 'Primary navigation',
  },
  variant: {
    type: /** @type {import('vue').PropType<'baseline' | 'expressive'>} */ (String),
    default: 'baseline',
    validator: (value) => ['baseline', 'expressive'].includes(value),
  },
  // For the expressive variant. `auto` is horizontal once the bar is at least 600px wide.
  itemLayout: {
    type: /** @type {import('vue').PropType<'auto' | 'vertical' | 'horizontal'>} */ (String),
    default: 'auto',
    validator: (value) => ['auto', 'vertical', 'horizontal'].includes(value),
  },
});

const expressive = computed(() => props.variant === 'expressive');
// Horizontal items stay together in the middle and take more of the bar as their number grows.
const barStyle = computed(() => {
  const count = props.items.length;
  return expressive.value && count ? { '--_md-navigation-bar-item-width': `${Math.min(100, 10 * (count + 3)) / count}%` } : undefined;
});

const onItemClick = (event, item, index) => {
  if (!opensElsewhere(event)) emit('update:modelValue', itemValue(item, index));
};
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/elevation';
@use './navigation-bar-expressive' as expressive;

$theme: tokens.md-comp-navigation-bar-values();
$sys-color: theme.values();

.md-navigation-bar {
  display: flex;
  position: relative;
  width: 100%;
  background-color: theme.value('surface-container');
  border-radius: map.get($theme, container-shape);
  height: map.get($theme, container-height);
  box-shadow: elevation.resolve-box-shadow(map.get($theme, container-elevation), map.get($sys-color, shadow));
}

@include expressive.styles;
</style>
