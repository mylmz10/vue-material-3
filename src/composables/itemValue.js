// Selection holds an item's own value when it has one, and its position otherwise.
export const itemValue = (item, index) => (item?.value !== undefined ? item.value : index);
