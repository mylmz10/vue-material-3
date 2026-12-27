<template>
  <span class="md-segmented-button-set">
    <MdSegmentedButton
      v-for="(segmentedButton, index) in items"
      :key="itemValue(segmentedButton, index)"
      :label="segmentedButton.label"
      :disabled="segmentedButton.disabled"
      :selected="isSelected(itemValue(segmentedButton, index))"
      @click="handleClick($event, index)"
    />
  </span>
</template>

<script setup>
import { ref, watch } from 'vue';
import { itemValue } from '../../composables/itemValue';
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

const selection = ref(null);

const isSelected = (key) => (props.multiselect ? selection.value.includes(key) : selection.value === key);

const handleClick = ($event, index) => {
  const item = props.items[index];
  const key = itemValue(item, index);
  if (item.disabled) return;
  if (props.required && isSelected(key) && (!props.multiselect || selection.value.length === 1)) return;
  if (props.multiselect) selection.value = isSelected(key) ? selection.value.filter((value) => value !== key) : [...selection.value, key];
  else selection.value = isSelected(key) ? null : key;
  emit('update:modelValue', selection.value);
};

watch(
  () => [props.multiselect, props.modelValue],
  ([multiselect, modelValue]) => {
    if (multiselect) {
      selection.value = Array.isArray(modelValue) ? [...modelValue] : [];
      return;
    }

    selection.value = modelValue ?? null;
  },
  { immediate: true }
);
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
