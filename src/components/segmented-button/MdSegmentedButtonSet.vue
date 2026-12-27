<template>
  <span class="md-segmented-button-set">
    <MdSegmentedButton
      v-for="(segmentedButton, index) in items"
      :key="segmentedButton.value ?? segmentedButton.label ?? index"
      :label="segmentedButton.label"
      :disabled="segmentedButton.disabled"
      :selected="isSelected(index)"
      @click="handleClick($event, index)"
    />
  </span>
</template>

<script setup>
import { ref, watch } from 'vue';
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
    type: Array,
    default: () => [],
  },
  modelValue: {
    type: [Number, Array],
  },
});

const selectedIndex = ref(null);

const handleClick = ($event, index) => {
  if (props.items[index].disabled) {
    return;
  }
  if (props.required && isSelected(index) && (!props.multiselect || selectedIndex.value.length === 1)) {
    return;
  }
  if (props.multiselect) {
    let nextSelection;
    if (selectedIndex.value.includes(index)) {
      nextSelection = selectedIndex.value.filter((value) => value !== index);
    } else {
      nextSelection = [...selectedIndex.value, index];
    }
    selectedIndex.value = nextSelection;
    emit('update:modelValue', nextSelection);
  } else {
    const nextSelection = selectedIndex.value === index ? null : index;
    selectedIndex.value = nextSelection;
    emit('update:modelValue', nextSelection);
  }
};

const isSelected = (index) => {
  if (props.multiselect) {
    return selectedIndex.value.includes(index);
  }
  return selectedIndex.value === index;
};

watch(
  () => [props.multiselect, props.modelValue],
  ([multiselect, modelValue]) => {
    if (multiselect) {
      selectedIndex.value = Array.isArray(modelValue) ? [...modelValue] : [];
      return;
    }

    selectedIndex.value = typeof modelValue === 'number' ? modelValue : null;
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
