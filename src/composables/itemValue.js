import { toRaw } from 'vue';

// Selection holds an item's own value when it has one, and its position otherwise.
export const itemValue = (item, index) => (item?.value !== undefined ? item.value : index);

// An object is a proxy when it comes from a `ref` and the plain object otherwise. Both mean the same item.
export const isSameValue = (a, b) => toRaw(a) === toRaw(b);
