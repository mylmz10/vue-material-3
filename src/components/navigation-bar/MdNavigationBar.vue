<template>
  <nav class="md-navigation-bar" :aria-label="ariaLabel">
    <MdNavigationTab
      v-for="(item, index) in items"
      :key="itemValue(item, index)"
      :selected="modelValue === itemValue(item, index)"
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
import { itemValue } from '../../composables/itemValue';
import { opensElsewhere } from '../../composables/link';
import MdNavigationTab from '../navigation-tab/MdNavigationTab.vue';

const emit = defineEmits(['update:modelValue']);

defineProps({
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
</style>
