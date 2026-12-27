<template>
  <span class="md-tooltip" :class="`md-tooltip--${variant}`">
    <span
      ref="triggerEl"
      class="md-tooltip__trigger"
      @mouseenter="handleTriggerMouseEnter"
      @mouseleave="handleTriggerMouseLeave"
      @keydown="handleEscapeKeydown"
      @focusin="handleTriggerFocusIn"
      @focusout="handleTriggerFocusOut"
      @pointerdown="handleTriggerPointerDown"
      @pointerup="handleTriggerPointerEnd"
      @pointercancel="handleTriggerPointerEnd"
      @pointerleave="handleTriggerPointerEnd"
      @click="handleTriggerClick"
    >
      <slot />
    </span>

    <teleport :to="teleportTarget">
      <div
        v-if="isOpen"
        :id="tooltipId"
        ref="tooltipEl"
        class="md-tooltip__surface"
        :class="{
          'md-tooltip__surface--plain': !isRich,
          'md-tooltip__surface--rich': isRich,
          'md-tooltip__surface--interactive': isInteractive,
        }"
        :style="tooltipStyle"
        role="tooltip"
        @keydown="handleEscapeKeydown"
        @mouseenter="handleTooltipMouseEnter"
        @mouseleave="handleTooltipMouseLeave"
        @focusin="handleTooltipFocusIn"
        @focusout="handleTooltipFocusOut"
        @click.stop
      >
        <template v-if="!isRich">
          <span class="md-tooltip__plain-text">{{ text }}</span>
        </template>

        <template v-else>
          <div v-if="headline || $slots.headline" class="md-tooltip__headline">
            <slot name="headline">{{ headline }}</slot>
          </div>
          <div v-if="supportingText || $slots['supporting-text']" class="md-tooltip__supporting-text">
            <slot name="supporting-text">{{ supportingText }}</slot>
          </div>
          <div v-if="hasAction" class="md-tooltip__action-row">
            <slot name="action">
              <button type="button" class="md-tooltip__action" @click="handleActionClick">{{ actionLabel }}</button>
            </slot>
          </div>
        </template>
      </div>
    </teleport>
  </span>
</template>

<script>
let tooltipInstanceIndex = 0;
</script>

<script setup>
import { isRtl } from '../../composables/isRtl';
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useSlots, watch } from 'vue';

const CLOSE_DELAY_MS = 1500;
const LONG_PRESS_DELAY_MS = 500;
const VIEWPORT_MARGIN = 8;
const RICH_GAP = 4;

const slots = useSlots();

const props = defineProps({
  actionLabel: {
    type: String,
    default: '',
  },
  boundary: {
    type: String,
    default: 'visual',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  headline: {
    type: String,
    default: '',
  },
  id: {
    type: String,
    default: '',
  },
  inAppBar: {
    type: Boolean,
    default: false,
  },
  interactive: {
    type: [Boolean, null],
    default: null,
  },
  modelValue: {
    type: Boolean,
    default: undefined,
  },
  placement: {
    type: String,
    default: '',
  },
  persistent: {
    type: Boolean,
    default: false,
  },
  supportingText: {
    type: String,
    default: '',
  },
  text: {
    type: String,
    default: '',
  },
  variant: {
    type: /** @type {import('vue').PropType<'plain' | 'rich'>} */ (String),
    default: 'plain',
  },
});

const emit = defineEmits(['action', 'close', 'open', 'update:modelValue']);

const triggerEl = ref(null);
const tooltipEl = ref(null);
const isOpen = ref(false);
const tooltipStyle = ref({});
const teleportTarget = ref('body');
const syncTeleportTarget = () => {
  teleportTarget.value = triggerEl.value?.closest('dialog') || 'body';
};
const hoveredTrigger = ref(false);
const hoveredTooltip = ref(false);
const ignoreNextClick = ref(false);

const instanceId = `md-tooltip-${++tooltipInstanceIndex}`;
const tooltipId = computed(() => props.id || `${instanceId}-surface`);

const describedTriggers = new Map();
let restoringFocus = false;
const clearTriggerDescriptions = () => {
  for (const [element, id] of describedTriggers) {
    const ids = (element.getAttribute('aria-describedby') || '').split(/\s+/).filter((token) => token && token !== id);
    if (ids.length) element.setAttribute('aria-describedby', ids.join(' '));
    else element.removeAttribute('aria-describedby');
  }
  describedTriggers.clear();
};
const syncTriggerDescriptions = () => {
  clearTriggerDescriptions();
  if (!isOpen.value) return;
  const targets = triggerEl.value?.querySelectorAll('button, a[href], input, textarea, select, [tabindex], [contenteditable="true"]') || [];
  for (const element of targets) {
    const ids = new Set((element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    if (ids.has(tooltipId.value)) continue;
    ids.add(tooltipId.value);
    element.setAttribute('aria-describedby', [...ids].join(' '));
    describedTriggers.set(element, tooltipId.value);
  }
};

let closeTimer = null;
let longPressTimer = null;
let openedFromLongPress = false;
let hasGlobalListeners = false;

const isRich = computed(() => props.variant === 'rich');
const isPersistentRich = computed(() => isRich.value && props.persistent);
const isInteractive = computed(() => (props.interactive == null ? isRich.value : props.interactive));
const hasAction = computed(() => isRich.value && (!!props.actionLabel || !!slots.action));
const plainGap = computed(() => {
  if (props.inAppBar) {
    return 4;
  }

  return props.boundary === 'text' ? 8 : 4;
});

const getTooltipRegistry = () => {
  if (typeof window === 'undefined') {
    return new Map();
  }

  const storeKey = '__mdTooltipRegistry';
  if (!window[storeKey]) {
    window[storeKey] = new Map();
  }

  return window[storeKey];
};

const clearCloseTimer = () => {
  if (!closeTimer) {
    return;
  }

  window.clearTimeout(closeTimer);
  closeTimer = null;
};

const clearLongPressTimer = () => {
  if (!longPressTimer) {
    return;
  }

  window.clearTimeout(longPressTimer);
  longPressTimer = null;
};

const closeOtherTooltips = () => {
  const registry = getTooltipRegistry();
  registry.forEach((close, id) => {
    if (id === instanceId) {
      return;
    }

    close?.('handoff');
  });
};

function removeGlobalListeners() {
  if (!hasGlobalListeners) {
    return;
  }

  window.removeEventListener('resize', handleViewportChange);
  window.removeEventListener('scroll', handleViewportChange, true);
  document.removeEventListener('mousedown', handleOutsidePointerDown);
  document.removeEventListener('keydown', handleEscapeKeydown);
  hasGlobalListeners = false;
}

const closeTooltip = (source = 'programmatic') => {
  if (!isOpen.value) {
    clearCloseTimer();
    clearLongPressTimer();
    return;
  }

  const restoreFocus = (source === 'escape' || source === 'action') && tooltipEl.value?.contains(document.activeElement);
  const trigger = describedTriggers.keys().next().value;
  clearCloseTimer();
  clearLongPressTimer();
  hoveredTrigger.value = false;
  hoveredTooltip.value = false;
  isOpen.value = false;
  if (restoreFocus)
    nextTick(() => {
      if (trigger?.isConnected) {
        restoringFocus = true;
        try {
          trigger.focus();
        } finally {
          restoringFocus = false;
        }
      }
    });
  tooltipStyle.value = {};
  removeGlobalListeners();
  emit('update:modelValue', false);
  emit('close', { source });
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const getHorizontalAlignedLeft = (triggerRect, surfaceRect, align = 'center') => {
  const [leading, trailing] = isRtl(triggerEl.value) ? ['end', 'start'] : ['start', 'end'];
  if (align === leading) {
    return triggerRect.left;
  }

  if (align === trailing) {
    return triggerRect.right - surfaceRect.width;
  }

  return triggerRect.left + (triggerRect.width - surfaceRect.width) / 2;
};

const getVerticalAlignedTop = (triggerRect, surfaceRect, align = 'center') => {
  if (align === 'start') {
    return triggerRect.top;
  }

  if (align === 'end') {
    return triggerRect.bottom - surfaceRect.height;
  }

  return triggerRect.top + (triggerRect.height - surfaceRect.height) / 2;
};

const normalizePlacement = (placement) => {
  const normalized = (placement || '').trim().toLowerCase().replace(/\s+/g, '-');
  if (!normalized) {
    return '';
  }

  const aliasMap = {
    'top-left': 'top-start',
    'top-right': 'top-end',
    'bottom-left': 'bottom-start',
    'bottom-right': 'bottom-end',
    'left-top': 'left-start',
    'left-bottom': 'left-end',
    'right-top': 'right-start',
    'right-bottom': 'right-end',
  };

  return aliasMap[normalized] || normalized;
};

const resolvePlacementPosition = (triggerRect, surfaceRect, gap, placement) => {
  const normalizedPlacement = normalizePlacement(placement);
  if (!normalizedPlacement) {
    return null;
  }

  const [side, align = 'center'] = normalizedPlacement.split('-');

  switch (side) {
    case 'top':
      return {
        left: getHorizontalAlignedLeft(triggerRect, surfaceRect, align),
        top: triggerRect.top - surfaceRect.height - gap,
      };
    case 'bottom':
      return {
        left: getHorizontalAlignedLeft(triggerRect, surfaceRect, align),
        top: triggerRect.bottom + gap,
      };
    case 'left':
      return {
        left: triggerRect.left - surfaceRect.width - gap,
        top: getVerticalAlignedTop(triggerRect, surfaceRect, align),
      };
    case 'right':
      return {
        left: triggerRect.right + gap,
        top: getVerticalAlignedTop(triggerRect, surfaceRect, align),
      };
    default:
      return null;
  }
};

const clampToViewport = (candidate, rect) => {
  const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - rect.width - VIEWPORT_MARGIN);
  const maxTop = Math.max(VIEWPORT_MARGIN, window.innerHeight - rect.height - VIEWPORT_MARGIN);
  return {
    left: clamp(candidate.left, VIEWPORT_MARGIN, maxLeft),
    top: clamp(candidate.top, VIEWPORT_MARGIN, maxTop),
  };
};

const fitsViewport = (candidate, rect) => {
  return (
    candidate.left >= VIEWPORT_MARGIN &&
    candidate.top >= VIEWPORT_MARGIN &&
    candidate.left + rect.width <= window.innerWidth - VIEWPORT_MARGIN &&
    candidate.top + rect.height <= window.innerHeight - VIEWPORT_MARGIN
  );
};

const resolvePlainPosition = (triggerRect, surfaceRect) => {
  const explicitPlacement = resolvePlacementPosition(triggerRect, surfaceRect, plainGap.value, props.placement);
  if (explicitPlacement) {
    return clampToViewport(explicitPlacement, surfaceRect);
  }

  const centeredLeft = triggerRect.left + (triggerRect.width - surfaceRect.width) / 2;
  const topCandidate = {
    left: centeredLeft,
    top: triggerRect.top - surfaceRect.height - plainGap.value,
  };
  const bottomCandidate = {
    left: centeredLeft,
    top: triggerRect.bottom + plainGap.value,
  };
  const orderedCandidates = props.inAppBar ? [bottomCandidate, topCandidate] : [topCandidate, bottomCandidate];
  const matchingCandidate = orderedCandidates.find((candidate) => fitsViewport(candidate, surfaceRect)) || orderedCandidates[0];
  return clampToViewport(matchingCandidate, surfaceRect);
};

const resolveRichPosition = (triggerRect, surfaceRect) => {
  const explicitPlacement = resolvePlacementPosition(triggerRect, surfaceRect, RICH_GAP, props.placement);
  if (explicitPlacement) {
    return clampToViewport(explicitPlacement, surfaceRect);
  }

  const centeredBelow = {
    left: triggerRect.left + (triggerRect.width - surfaceRect.width) / 2,
    top: triggerRect.bottom + RICH_GAP,
  };
  const candidates = [
    {
      left: triggerRect.right + RICH_GAP,
      top: triggerRect.bottom + RICH_GAP,
    },
    {
      left: triggerRect.left - surfaceRect.width - RICH_GAP,
      top: triggerRect.bottom + RICH_GAP,
    },
    {
      left: triggerRect.right + RICH_GAP,
      top: triggerRect.top - surfaceRect.height - RICH_GAP,
    },
    {
      left: triggerRect.left - surfaceRect.width - RICH_GAP,
      top: triggerRect.top - surfaceRect.height - RICH_GAP,
    },
    centeredBelow,
    {
      left: triggerRect.left + (triggerRect.width - surfaceRect.width) / 2,
      top: triggerRect.top - surfaceRect.height - RICH_GAP,
    },
  ];
  const matchingCandidate = candidates.find((candidate) => fitsViewport(candidate, surfaceRect)) || centeredBelow;
  return clampToViewport(matchingCandidate, surfaceRect);
};

const updatePosition = () => {
  if (!triggerEl.value || !tooltipEl.value) {
    return;
  }

  const triggerRect = triggerEl.value.getBoundingClientRect();
  const surfaceRect = tooltipEl.value.getBoundingClientRect();
  const nextPosition = isRich.value ? resolveRichPosition(triggerRect, surfaceRect) : resolvePlainPosition(triggerRect, surfaceRect);
  tooltipStyle.value = {
    left: `${nextPosition.left}px`,
    top: `${nextPosition.top}px`,
  };
};

const handleViewportChange = () => {
  if (!isOpen.value) {
    return;
  }

  updatePosition();
};

const handleOutsidePointerDown = (event) => {
  if (!isOpen.value) {
    return;
  }

  const target = event.target;
  if (triggerEl.value?.contains(target) || tooltipEl.value?.contains(target)) {
    return;
  }

  closeTooltip('outside-click');
};

const handleEscapeKeydown = (event) => {
  if (event.key !== 'Escape' || !isOpen.value) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  closeTooltip('escape');
};

function addGlobalListeners() {
  if (hasGlobalListeners) {
    return;
  }

  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('scroll', handleViewportChange, true);
  document.addEventListener('mousedown', handleOutsidePointerDown);
  document.addEventListener('keydown', handleEscapeKeydown);
  hasGlobalListeners = true;
}

const openTooltip = async (source = 'programmatic') => {
  syncTeleportTarget();
  if (props.disabled) {
    return;
  }

  clearCloseTimer();
  closeOtherTooltips();

  if (!isOpen.value) {
    isOpen.value = true;
    addGlobalListeners();
    emit('update:modelValue', true);
    emit('open', { source });
  }

  await nextTick();
  updatePosition();
};

const scheduleClose = (source = 'leave') => {
  if (isPersistentRich.value) {
    return;
  }

  clearCloseTimer();
  closeTimer = window.setTimeout(() => {
    if (hoveredTrigger.value || hoveredTooltip.value) {
      return;
    }

    closeTooltip(source);
  }, CLOSE_DELAY_MS);
};

const handleTriggerMouseEnter = () => {
  hoveredTrigger.value = true;
  clearCloseTimer();
  if (!isPersistentRich.value) {
    openTooltip('hover');
  }
};

const handleTriggerMouseLeave = () => {
  hoveredTrigger.value = false;
  scheduleClose('trigger-leave');
};

const handleTriggerFocusIn = () => {
  if (restoringFocus) return;
  syncTriggerDescriptions();
  hoveredTrigger.value = true;
  clearCloseTimer();
  if (!isPersistentRich.value) {
    openTooltip('focus');
  }
};

const handleTriggerFocusOut = () => {
  hoveredTrigger.value = false;
  scheduleClose('trigger-blur');
};

const handleTooltipMouseEnter = () => {
  if (!isInteractive.value) {
    return;
  }

  hoveredTooltip.value = true;
  clearCloseTimer();
};

const handleTooltipMouseLeave = () => {
  if (!isInteractive.value) {
    return;
  }

  hoveredTooltip.value = false;
  scheduleClose('tooltip-leave');
};

const handleTooltipFocusIn = () => {
  if (!isInteractive.value) {
    return;
  }

  hoveredTooltip.value = true;
  clearCloseTimer();
};

const handleTooltipFocusOut = () => {
  if (!isInteractive.value) {
    return;
  }

  hoveredTooltip.value = false;
  scheduleClose('tooltip-blur');
};

const handleTriggerPointerDown = (event) => {
  if (props.disabled || isPersistentRich.value || event.pointerType === 'mouse') {
    return;
  }

  clearLongPressTimer();
  openedFromLongPress = false;
  longPressTimer = window.setTimeout(() => {
    openedFromLongPress = true;
    ignoreNextClick.value = true;
    openTooltip('long-press');
  }, LONG_PRESS_DELAY_MS);
};

const handleTriggerPointerEnd = () => {
  clearLongPressTimer();

  if (!openedFromLongPress) {
    return;
  }

  scheduleClose('long-press-release');
  window.setTimeout(() => {
    ignoreNextClick.value = false;
  }, 0);
};

const handleTriggerClick = (event) => {
  if (ignoreNextClick.value) {
    event.preventDefault();
    event.stopPropagation();
    ignoreNextClick.value = false;
    return;
  }

  if (!isPersistentRich.value) {
    return;
  }

  if (isOpen.value) {
    closeTooltip('trigger-click');
    return;
  }

  openTooltip('trigger-click');
};

const handleActionClick = () => {
  if (props.disabled) return;
  emit('action');
  if (isPersistentRich.value) {
    closeTooltip('action');
  }
};

onMounted(() => {
  syncTeleportTarget();
  if (isOpen.value) nextTick(updatePosition);
  syncTriggerDescriptions();
  getTooltipRegistry().set(instanceId, closeTooltip);
  if (isOpen.value) closeOtherTooltips();
});

watch(
  [() => props.modelValue, () => props.disabled],
  async ([nextValue, disabled]) => {
    if (disabled) {
      closeTooltip('disabled');
      return;
    }
    if (nextValue === undefined) {
      return;
    }

    if (nextValue === isOpen.value) {
      if (nextValue) {
        await nextTick();
        updatePosition();
      }
      return;
    }

    clearCloseTimer();
    clearLongPressTimer();
    hoveredTrigger.value = false;
    hoveredTooltip.value = false;
    isOpen.value = !!nextValue;

    if (nextValue) {
      syncTeleportTarget();
      closeOtherTooltips();
      addGlobalListeners();
      await nextTick();
      updatePosition();
      return;
    }

    tooltipStyle.value = {};
    removeGlobalListeners();
  },
  { immediate: true }
);

onUpdated(syncTriggerDescriptions);

onBeforeUnmount(() => {
  clearTriggerDescriptions();
  clearCloseTimer();
  clearLongPressTimer();
  removeGlobalListeners();
  getTooltipRegistry().delete(instanceId);
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../elevation/elevation';

$plain-theme: tokens.md-comp-plain-tooltip-values();
$rich-theme: tokens.md-comp-rich-tooltip-values();

.md-tooltip {
  display: inline-flex;

  &__trigger {
    display: inline-flex;
  }

  &__surface {
    box-sizing: border-box;
    left: 0;
    position: fixed;
    top: 0;
    z-index: 60;
  }

  &__surface--plain {
    align-items: center;
    background-color: #{theme.value('inverse-surface')};
    border-radius: map.get($plain-theme, container-shape);
    color: #{theme.value('inverse-on-surface')};
    display: inline-flex;
    min-block-size: 24px;
    padding: 4px 8px;
    pointer-events: none;
  }

  &__plain-text {
    font-family: map.get($plain-theme, supporting-text-font);
    font-size: map.get($plain-theme, supporting-text-size);
    font-weight: map.get($plain-theme, supporting-text-weight);
    letter-spacing: map.get($plain-theme, supporting-text-tracking);
    line-height: map.get($plain-theme, supporting-text-line-height);
    white-space: nowrap;
  }

  &__surface--rich {
    background-color: #{theme.value('surface-container')};
    border-radius: map.get($rich-theme, container-shape);
    box-shadow: elevation.resolve-box-shadow(map.get($rich-theme, container-elevation), map.get($rich-theme, container-shadow-color));
    color: #{theme.value('on-surface-variant')};
    max-inline-size: min(320px, calc(100vw - 32px));
    min-inline-size: min(200px, calc(100vw - 32px));
    padding: 12px 16px 8px;
    pointer-events: none;
  }

  &__surface--interactive {
    pointer-events: auto;
  }

  &__headline {
    color: #{theme.value('on-surface-variant')};
    font-family: map.get($rich-theme, subhead-font);
    font-size: map.get($rich-theme, subhead-size);
    font-weight: map.get($rich-theme, subhead-weight);
    letter-spacing: map.get($rich-theme, subhead-tracking);
    line-height: map.get($rich-theme, subhead-line-height);
    margin-bottom: 4px;
  }

  &__supporting-text {
    color: #{theme.value('on-surface-variant')};
    font-family: map.get($rich-theme, supporting-text-font);
    font-size: map.get($rich-theme, supporting-text-size);
    font-weight: map.get($rich-theme, supporting-text-weight);
    letter-spacing: map.get($rich-theme, supporting-text-tracking);
    line-height: map.get($rich-theme, supporting-text-line-height);
  }

  &__action-row {
    margin-top: 12px;
  }

  &__action {
    background: transparent;
    border: 0;
    color: #{theme.value('primary')};
    cursor: pointer;
    font-family: map.get($rich-theme, action-label-text-font);
    font-size: map.get($rich-theme, action-label-text-size);
    font-weight: map.get($rich-theme, action-label-text-weight);
    letter-spacing: map.get($rich-theme, action-label-text-tracking);
    line-height: map.get($rich-theme, action-label-text-line-height);
    margin: 0;
    min-block-size: 40px;
    padding: 0;
  }
}
</style>
