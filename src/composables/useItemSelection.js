import { shallowRef, watch } from 'vue';
import { isSameValue, itemValue } from './itemValue';

// Single or multiple selection over `items`, driven by the props `items`, `modelValue`, `multiselect` and `required`.
export const useItemSelection = (props, emit) => {
  const selection = shallowRef(null);

  watch(
    () => [props.multiselect, props.modelValue],
    ([multiselect, modelValue]) => {
      if (multiselect) selection.value = Array.isArray(modelValue) ? [...modelValue] : [];
      else selection.value = modelValue ?? null;
    },
    { immediate: true }
  );

  const isSelected = (key) => (props.multiselect ? selection.value.some((value) => isSameValue(value, key)) : isSameValue(selection.value, key));

  const select = (index) => {
    const item = props.items[index];
    const key = itemValue(item, index);
    if (item.disabled) return;
    if (props.required && isSelected(key) && (!props.multiselect || selection.value.length === 1)) return;
    if (props.multiselect) selection.value = isSelected(key) ? selection.value.filter((value) => !isSameValue(value, key)) : [...selection.value, key];
    else selection.value = isSelected(key) ? null : key;
    emit('update:modelValue', selection.value);
  };

  return { isSelected, select };
};
