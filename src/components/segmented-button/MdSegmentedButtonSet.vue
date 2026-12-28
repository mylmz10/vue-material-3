<template>
  <span class="md-segmented-button-set">
    <MdSegmentedButton
      v-for="(segmentedButton, index) in items"
      :key="itemValue(segmentedButton, index)"
      :label="segmentedButton.label"
      :disabled="segmentedButton.disabled"
      :selected="isSelected(itemValue(segmentedButton, index))"
      @click="select(index)"
    />
  </span>
</template>

<script setup>
import { itemValue } from '../../composables/itemValue';
import { useItemSelection } from '../../composables/useItemSelection';
import MdSegmentedButton from './MdSegmentedButton.vue';

const emit = defineEmits(['update:modelValue']);

const props = defineProps({
  multiselect: {
    type: Boolean,
  },
  // Keeps the last selected segment selected when it is pressed again.
  required: {
    type: Boolean,
  },
  items: {
    type: /** @type {import('vue').PropType<import('../../types').SegmentedButtonItem[]>} */ (Array),
    default: () => [],
  },
  // The selected item's `value`, or its index when items have no value. An array with `multiselect`.
  modelValue: {
    type: [String, Number, Boolean, Object, Array],
    default: undefined,
  },
});

const { isSelected, select } = useItemSelection(props, emit);
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/density/density' as density;

$theme: tokens.md-comp-outlined-segmented-button-values();
.md-segmented-button-set {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  grid-auto-rows: auto;
  width: 100%;
  @include density.height(map.get($theme, container-height), 28px);
}
</style>
