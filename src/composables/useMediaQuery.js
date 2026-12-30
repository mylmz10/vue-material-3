import { onBeforeUnmount, onMounted, ref } from 'vue';

// The widest window that Material calls compact.
export const COMPACT_WINDOW = '(max-width: 599.98px)';

/** Follows a media query. Without a window, and until the component is mounted, it does not match. */
export const useMediaQuery = (query) => {
  const matches = ref(false);
  let list;
  const update = () => (matches.value = list.matches);
  onMounted(() => {
    list = window.matchMedia?.(query);
    if (!list) return;
    update();
    list.addEventListener('change', update);
  });
  onBeforeUnmount(() => list?.removeEventListener('change', update));
  return matches;
};
