<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { withBase } from 'vitepress';
import { syncFrameTheme } from './syncFrameTheme';

const props = defineProps({
  src: { type: String, required: true },
  title: { type: String, required: true },
  // A thumbnail shows the wide layout and ignores input.
  thumbnail: Boolean,
});

// Each width sits inside one Material window size class.
const sizes = [
  { label: 'Compact', width: 390, height: 780 },
  { label: 'Medium', width: 700, height: 780 },
  { label: 'Expanded', width: 1280, height: 800 },
];
const sizeIndex = ref(2);
const size = computed(() => sizes[sizeIndex.value]);
const stage = ref(null);
const frame = ref(null);
const available = ref(0);
const scale = computed(() => (available.value ? Math.min(1, available.value / size.value.width) : 0));

let resizeObserver;
let stopThemeSync;
function connectFrame() {
  stopThemeSync?.();
  const frameDocument = frame.value?.contentDocument;
  if (frameDocument && frameDocument.URL !== 'about:blank') stopThemeSync = syncFrameTheme(frameDocument);
}
onMounted(() => {
  available.value = stage.value.clientWidth;
  resizeObserver = new ResizeObserver(([entry]) => (available.value = entry.contentRect.width));
  resizeObserver.observe(stage.value);
  connectFrame();
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  stopThemeSync?.();
});
</script>

<template>
  <div class="example-frame">
    <div v-if="!props.thumbnail" class="example-frame__controls">
      <div role="group" aria-label="Preview width">
        <button v-for="(item, index) in sizes" :key="item.label" type="button" :aria-pressed="index === sizeIndex" @click="sizeIndex = index">{{ item.label }} · {{ item.width }}px</button>
      </div>
      <a :href="withBase(src)" target="_blank" rel="noopener">Open full screen</a>
    </div>
    <div ref="stage" class="example-frame__stage" :style="{ height: scale ? `${size.height * scale}px` : undefined }">
      <iframe
        ref="frame"
        :src="withBase(src)"
        :title="title"
        :inert="thumbnail || undefined"
        :tabindex="thumbnail ? -1 : undefined"
        :aria-hidden="thumbnail || undefined"
        loading="lazy"
        :style="{ width: `${size.width}px`, height: `${size.height}px`, transform: `translateX(-50%) scale(${scale})` }"
        @load="connectFrame"
      />
    </div>
  </div>
</template>

<style scoped>
.example-frame__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  margin-block: 16px;
  font-size: 14px;
}
.example-frame__controls [role='group'] {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.example-frame__controls button {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
.example-frame__controls button[aria-pressed='true'] {
  border-color: transparent;
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
}
.example-frame__controls button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.example-frame__stage {
  position: relative;
  aspect-ratio: 8 / 5;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.example-frame__stage[style*='height'] {
  aspect-ratio: auto;
}
iframe {
  position: absolute;
  inset-block-start: 0;
  left: 50%;
  max-width: none;
  border: 0;
  transform-origin: top center;
}
</style>
