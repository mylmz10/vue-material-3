<template>
  <div
    ref="sliderEl"
    class="md-slider"
    :class="{
      'md-slider--disabled': disabled,
      'md-slider--labeled': labeled,
      'md-slider--range': range,
      'md-slider--ticks': tickValues.length > 0,
      'md-slider--sized': size,
      [`md-slider--${size}`]: size,
      'md-slider--vertical': vertical,
      'md-slider--centered': isCentered,
      'md-slider--below-center': isCentered && endPercent < 50,
      'md-slider--with-icon': insetIcon,
    }"
    :style="sliderStyle"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
  >
    <div v-if="labeled" class="md-slider__label-container">
      <div v-if="range" class="md-slider__label md-slider__label--start" :class="{ 'md-slider__label--visible': showStartLabel }" :style="{ insetInlineStart: `${startPercent}%` }">
        <span>{{ startLabel }}</span>
      </div>
      <div class="md-slider__label md-slider__label--end" :class="{ 'md-slider__label--visible': showEndLabel }" :style="{ insetInlineStart: `${endPercent}%` }">
        <span>{{ endLabel }}</span>
      </div>
    </div>

    <div class="md-slider__track-container">
      <div class="md-slider__track md-slider__track--inactive">
        <span v-if="insetIcon" class="md-slider__icon" aria-hidden="true"
          ><MdIcon>{{ insetIcon }}</MdIcon></span
        >
      </div>
      <div v-if="size && (range || isCentered)" class="md-slider__track md-slider__track--inactive md-slider__track--before"></div>
      <div class="md-slider__track md-slider__track--active" :style="size ? undefined : activeTrackStyle">
        <span v-if="insetIcon" class="md-slider__icon" aria-hidden="true"
          ><MdIcon>{{ insetIcon }}</MdIcon></span
        >
      </div>
      <div v-if="hasTicks && tickValues.length > 0" class="md-slider__tick-container">
        <div
          v-for="tick in tickValues"
          :key="`tick-${tick}`"
          class="md-slider__tick"
          :class="{ 'md-slider__tick--active': isTickActive(tick) }"
          :style="size ? { '--md-slider-tick-percent': `${toPercent(tick)}%` } : { insetInlineStart: `${toPercent(tick)}%` }"
        ></div>
      </div>
    </div>

    <input
      v-if="range"
      ref="startInputEl"
      class="md-slider__input md-slider__input--start"
      :class="{ 'md-slider__input--on-top': startOnTop }"
      type="range"
      :value="startValue"
      :min="normalizedMin"
      :max="normalizedMax"
      :step="normalizedStep"
      :disabled="disabled"
      :name="startInputName"
      :form="form || undefined"
      :required="required"
      :aria-orientation="vertical ? 'vertical' : undefined"
      :aria-label="ariaLabelStart || `${ariaLabel || 'slider'} start`"
      @input="onStartInput"
      @change="onStartChange"
      @focus="onStartFocus"
      @blur="onStartBlur"
    />

    <input
      ref="endInputEl"
      class="md-slider__input md-slider__input--end"
      :class="{ 'md-slider__input--on-top': !startOnTop }"
      type="range"
      :value="endValue"
      :min="normalizedMin"
      :max="normalizedMax"
      :step="normalizedStep"
      :disabled="disabled"
      :name="endInputName"
      :form="form || undefined"
      :required="required"
      :aria-orientation="vertical ? 'vertical' : undefined"
      :aria-label="ariaLabelEnd || ariaLabel || 'slider'"
      @input="onEndInput"
      @change="onEndChange"
      @focus="onEndFocus"
      @blur="onEndBlur"
    />
  </div>
</template>

<script setup>
import { isRtl } from '../../composables/isRtl';
import { computed, ref, watch } from 'vue';
import { useFormReset } from '../../composables/useFormReset';
import MdIcon from '../icon/MdIcon.vue';

const props = defineProps({
  ariaLabel: { type: String, default: '' },
  ariaLabelEnd: { type: String, default: '' },
  ariaLabelStart: { type: String, default: '' },
  // Fills the track from the middle instead of the start. Not for ranges.
  centered: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  form: { type: String, default: '' },
  // An icon inside the track. It needs a `size` of `medium` or more, and does not go with `range` or `centered`.
  icon: { type: String, default: '' },
  labeled: { type: Boolean, default: false },
  max: { type: Number, default: 100 },
  min: { type: Number, default: 0 },
  modelValue: { type: /** @type {import('vue').PropType<number | import('../../types').SliderRange | number[]>} */ ([Number, Object, Array]), default: undefined },
  name: { type: String, default: '' },
  nameEnd: { type: String, default: '' },
  nameStart: { type: String, default: '' },
  orientation: {
    type: /** @type {import('vue').PropType<'horizontal' | 'vertical'>} */ (String),
    default: 'horizontal',
    validator: (value) => ['horizontal', 'vertical'].includes(value),
  },
  range: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  // Draws the bar-shaped handle of M3 Expressive between tracks of this height. Without it the handle stays round.
  size: {
    type: /** @type {import('vue').PropType<'xsmall' | 'small' | 'medium' | 'large' | 'xlarge'>} */ (String),
    default: undefined,
    validator: (value) => ['xsmall', 'small', 'medium', 'large', 'xlarge'].includes(value),
  },
  step: { type: Number, default: 1 },
  ticks: { type: Boolean, default: false },
  value: { type: Number, default: undefined },
  valueEnd: { type: Number, default: undefined },
  valueLabel: { type: String, default: '' },
  valueLabelEnd: { type: String, default: '' },
  valueLabelStart: { type: String, default: '' },
  valueStart: { type: Number, default: undefined },
  withTickMarks: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue', 'update:valueStart', 'update:valueEnd', 'input', 'change', 'focus', 'blur']);

const startInputEl = ref(null);
const endInputEl = ref(null);
const sliderEl = ref(null);
const startValue = ref(0);
const endValue = ref(0);
const hovered = ref(false);
const startFocused = ref(false);
const endFocused = ref(false);
const activeThumb = ref('');

const vertical = computed(() => props.orientation === 'vertical');
const isCentered = computed(() => props.centered && !props.range);
const insetIcon = computed(() => (['medium', 'large', 'xlarge'].includes(props.size) && !props.range && !props.centered ? props.icon : ''));

const normalizedStep = computed(() => (Number.isFinite(props.step) && props.step > 0 ? props.step : 1));

const normalizedBounds = computed(() => {
  const min = Number.isFinite(props.min) ? props.min : 0;
  const max = Number.isFinite(props.max) ? props.max : 100;
  return min <= max ? { min, max } : { min: max, max: min };
});

const normalizedMin = computed(() => normalizedBounds.value.min);
const normalizedMax = computed(() => normalizedBounds.value.max);

const hasTicks = computed(() => props.ticks || props.withTickMarks);

const getStepPrecision = (value) => {
  const [coefficient, exponent = '0'] = String(value).toLowerCase().split('e');
  return Math.max(0, (coefficient.split('.')[1]?.length || 0) - Number(exponent));
};

const stepPrecision = computed(() => Math.min(100, Math.max(getStepPrecision(normalizedStep.value), getStepPrecision(normalizedMin.value))));

const normalizeNumber = (value, fallback) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
};

const clampToBounds = (value) => {
  const { min, max } = normalizedBounds.value;
  return Math.min(max, Math.max(min, value));
};

const alignToStep = (value) => {
  const { min, max } = normalizedBounds.value;
  const stepValue = normalizedStep.value;
  const stepCount = (max - min) / stepValue;
  const maxStep = Math.floor(stepCount + Number.EPSILON * Math.max(1, Math.abs(stepCount)));
  const index = Math.max(0, Math.min(maxStep, Math.round((value - min) / stepValue)));
  const steppedValue = min + index * stepValue;
  return Number(steppedValue.toFixed(stepPrecision.value));
};

const normalizeSliderValue = (value, fallback) => {
  const numericValue = normalizeNumber(value, fallback);
  return clampToBounds(alignToStep(numericValue));
};

const initializeSingle = () => {
  const { min } = normalizedBounds.value;
  const sourceValue = props.modelValue ?? props.value ?? min;
  startValue.value = min;
  endValue.value = normalizeSliderValue(sourceValue, min);
};

const initializeRange = () => {
  const { min, max } = normalizedBounds.value;
  let nextStart = normalizeSliderValue(props.modelValue?.valueStart ?? props.valueStart ?? min, min);
  let nextEnd = normalizeSliderValue(props.modelValue?.valueEnd ?? props.valueEnd ?? max, max);

  if (nextStart > nextEnd) {
    [nextStart, nextEnd] = [nextEnd, nextStart];
  }

  startValue.value = nextStart;
  endValue.value = nextEnd;
};

const syncFromProps = () => {
  if (props.range) {
    initializeRange();
    return;
  }

  initializeSingle();
};

watch(() => [props.range, props.min, props.max, props.step], syncFromProps, { immediate: true });

watch(
  () => props.modelValue,
  (newValue) => {
    if (props.range || newValue === undefined || typeof newValue === 'object') {
      return;
    }

    endValue.value = normalizeSliderValue(newValue, endValue.value);
  }
);

watch(
  () => props.value,
  (newValue) => {
    if (props.range || props.modelValue !== undefined || newValue === undefined) {
      return;
    }

    endValue.value = normalizeSliderValue(newValue, endValue.value);
  }
);

watch(
  () => [props.modelValue?.valueStart ?? props.valueStart, props.modelValue?.valueEnd ?? props.valueEnd],
  ([nextStart, nextEnd]) => {
    if (!props.range) {
      return;
    }

    let normalizedStart = nextStart === undefined ? startValue.value : normalizeSliderValue(nextStart, startValue.value);
    let normalizedEnd = nextEnd === undefined ? endValue.value : normalizeSliderValue(nextEnd, endValue.value);

    if (normalizedStart > normalizedEnd) {
      [normalizedStart, normalizedEnd] = [normalizedEnd, normalizedStart];
    }

    startValue.value = normalizedStart;
    endValue.value = normalizedEnd;
  }
);

const toPercent = (value) => {
  const { min, max } = normalizedBounds.value;
  if (max === min) {
    return 0;
  }
  return ((value - min) / (max - min)) * 100;
};

const startPercent = computed(() => (props.range ? toPercent(startValue.value) : 0));
const endPercent = computed(() => toPercent(endValue.value));

const startOnTop = computed(() => {
  if (!props.range) {
    return false;
  }

  if (activeThumb.value === 'start') {
    return true;
  }

  if (activeThumb.value === 'end') {
    return false;
  }

  return startValue.value >= endValue.value;
});

const activeTrackStyle = computed(() => {
  const origin = isCentered.value ? 50 : startPercent.value;
  return {
    insetInlineStart: `${Math.min(origin, endPercent.value)}%`,
    inlineSize: `${isCentered.value ? Math.abs(endPercent.value - origin) : Math.max(endPercent.value - origin, 0)}%`,
  };
});

const initialValues = { start: startValue.value, end: endValue.value };
useFormReset(
  () => endInputEl.value,
  () => {
    startValue.value = normalizeSliderValue(initialValues.start, normalizedMin.value);
    endValue.value = normalizeSliderValue(initialValues.end, normalizedMax.value);
    if (props.range) {
      if (startValue.value > endValue.value) [startValue.value, endValue.value] = [endValue.value, startValue.value];
      emit('update:valueStart', startValue.value);
      emit('update:valueEnd', endValue.value);
      emit('update:modelValue', { valueStart: startValue.value, valueEnd: endValue.value });
    } else emit('update:modelValue', endValue.value);
  }
);

const sliderStyle = computed(() => ({
  '--slider-start-percent': `${startPercent.value}%`,
  '--slider-end-percent': `${endPercent.value}%`,
  '--md-slider-end-number': insetIcon.value ? endPercent.value : undefined,
  '--md-slider-split-percent': `${(startPercent.value + endPercent.value) / 2}%`,
}));

const tickValues = computed(() => {
  if (!hasTicks.value) {
    return [];
  }

  const { min, max } = normalizedBounds.value;
  const stepValue = normalizedStep.value;
  const count = Math.floor((max - min) / stepValue) + 1;

  // Guardrail to prevent rendering hundreds/thousands of DOM nodes.
  if (count < 2 || count > 201) {
    return [];
  }

  const values = Array.from({ length: count }, (_, index) => Number((min + index * stepValue).toFixed(stepPrecision.value)));
  // The bar-shaped handle has a gap around it, where a tick would float.
  return props.size ? values.filter((value) => value !== endValue.value && !(props.range && value === startValue.value)) : values;
});

const isTickActive = (value) => {
  if (props.range) {
    return value >= startValue.value && value <= endValue.value;
  }
  if (isCentered.value) {
    const center = (normalizedMin.value + normalizedMax.value) / 2;
    return value >= Math.min(center, endValue.value) && value <= Math.max(center, endValue.value);
  }
  return value <= endValue.value;
};

const startLabel = computed(() => props.valueLabelStart || startValue.value);
const endLabel = computed(() => {
  if (props.range) {
    return props.valueLabelEnd || endValue.value;
  }

  return props.valueLabel || endValue.value;
});

const showStartLabel = computed(() => props.range && props.labeled && (hovered.value || startFocused.value));
const showEndLabel = computed(() => props.labeled && (hovered.value || endFocused.value));

const startInputName = computed(() => {
  if (!props.range) {
    return undefined;
  }

  return props.nameStart || props.name || undefined;
});

const endInputName = computed(() => {
  if (!props.range) {
    return props.name || undefined;
  }

  return props.nameEnd || props.nameStart || props.name || undefined;
});

const buildRangePayload = (thumb) => ({
  activeThumb: thumb,
  valueEnd: endValue.value,
  valueStart: startValue.value,
});

const emitSingle = (eventName) => {
  emit('update:modelValue', endValue.value);
  emit(eventName, endValue.value);
};

const emitRange = (eventName, thumb) => {
  emit('update:valueStart', startValue.value);
  emit('update:valueEnd', endValue.value);
  emit('update:modelValue', {
    valueEnd: endValue.value,
    valueStart: startValue.value,
  });
  emit(eventName, buildRangePayload(thumb));
};

const onStartInput = (event) => {
  if (props.disabled) {
    return;
  }

  activeThumb.value = 'start';
  const rawValue = normalizeSliderValue(event.target.value, startValue.value);
  startValue.value = Math.min(rawValue, endValue.value);
  event.target.value = String(startValue.value);
  emitRange('input', 'start');
};

const onStartChange = (event) => {
  if (props.disabled) {
    return;
  }

  activeThumb.value = 'start';
  const rawValue = normalizeSliderValue(event.target.value, startValue.value);
  startValue.value = Math.min(rawValue, endValue.value);
  event.target.value = String(startValue.value);
  emitRange('change', 'start');
};

const onEndInput = (event) => {
  if (props.disabled) {
    return;
  }

  activeThumb.value = 'end';
  const rawValue = normalizeSliderValue(event.target.value, endValue.value);

  if (props.range) {
    endValue.value = Math.max(rawValue, startValue.value);
    event.target.value = String(endValue.value);
    emitRange('input', 'end');
    return;
  }

  endValue.value = rawValue;
  event.target.value = String(endValue.value);
  emitSingle('input');
};

const onEndChange = (event) => {
  if (props.disabled) {
    return;
  }

  activeThumb.value = 'end';
  const rawValue = normalizeSliderValue(event.target.value, endValue.value);

  if (props.range) {
    endValue.value = Math.max(rawValue, startValue.value);
    event.target.value = String(endValue.value);
    emitRange('change', 'end');
    return;
  }

  endValue.value = rawValue;
  event.target.value = String(endValue.value);
  emitSingle('change');
};

const onStartFocus = (event) => {
  startFocused.value = true;
  activeThumb.value = 'start';
  emit('focus', event);
};

const onStartBlur = (event) => {
  startFocused.value = false;
  if (!endFocused.value) {
    activeThumb.value = '';
  }
  emit('blur', event);
};

const onEndFocus = (event) => {
  endFocused.value = true;
  activeThumb.value = 'end';
  emit('focus', event);
};

const onEndBlur = (event) => {
  endFocused.value = false;
  if (!startFocused.value) {
    activeThumb.value = '';
  }
  emit('blur', event);
};

const getPointerPercent = (event) => {
  const rect = sliderEl.value?.getBoundingClientRect();
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return endPercent.value;
  }

  if (vertical.value) {
    return ((rect.bottom - Math.min(rect.bottom, Math.max(rect.top, event.clientY))) / rect.height) * 100;
  }

  const clampedX = Math.min(rect.right, Math.max(rect.left, event.clientX));
  const distance = isRtl(sliderEl.value) ? rect.right - clampedX : clampedX - rect.left;
  return (distance / rect.width) * 100;
};

const updateActiveThumbFromPointer = (event) => {
  if (!props.range || props.disabled) {
    return;
  }

  const pointerPercent = getPointerPercent(event);
  const distanceToStart = Math.abs(pointerPercent - startPercent.value);
  const distanceToEnd = Math.abs(pointerPercent - endPercent.value);
  activeThumb.value = distanceToStart <= distanceToEnd ? 'start' : 'end';
};

const onPointerDown = (event) => {
  updateActiveThumbFromPointer(event);
};

const onPointerMove = (event) => {
  if (event.buttons !== 0) {
    return;
  }

  updateActiveThumbFromPointer(event);
};

const focus = () => endInputEl.value?.focus();
const focusStart = () => startInputEl.value?.focus();
const focusEnd = () => endInputEl.value?.focus();
const blur = () => {
  startInputEl.value?.blur();
  endInputEl.value?.blur();
};
const checkValidity = () => {
  if (!props.range) {
    return endInputEl.value?.checkValidity();
  }

  const isStartValid = startInputEl.value?.checkValidity() ?? true;
  const isEndValid = endInputEl.value?.checkValidity() ?? true;
  return isStartValid && isEndValid;
};
const reportValidity = () => {
  if (!props.range) {
    return endInputEl.value?.reportValidity();
  }

  const isStartValid = startInputEl.value?.reportValidity() ?? true;
  const isEndValid = endInputEl.value?.reportValidity() ?? true;
  return isStartValid && isEndValid;
};

defineExpose({
  blur,
  checkValidity,
  focus,
  focusEnd,
  focusStart,
  reportValidity,
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/focus/focus-ring' as focus;
@use './slider-sizes' as sizes;
@use './slider-vertical' as vertical;

$theme: tokens.md-comp-slider-values(theme.dependencies());

.md-slider {
  // The current tokens describe the bar-shaped handle of M3 Expressive, which `size` turns on. This is the round one.
  --md-slider-track-height: 4px;
  --md-slider-thumb-size: 20px;
  --md-slider-state-layer-size: #{map.get($theme, state-layer-size)};
  --md-slider-label-height: #{map.get($theme, label-container-height)};
  --md-slider-hover-overlay-color: color-mix(in srgb, #{theme.value('primary')} 12%, transparent);
  --md-slider-focus-overlay-color: color-mix(in srgb, #{theme.value('primary')} 20%, transparent);
  --md-slider-pressed-overlay-color: color-mix(in srgb, #{theme.value('primary')} 30%, transparent);
  --md-slider-top-offset: 0px;
  --md-slider-center-shift: -50%;
  box-sizing: border-box;
  position: relative;
  inline-size: 100%;
  min-block-size: var(--md-slider-state-layer-size);
  user-select: none;

  &:dir(rtl) {
    --md-slider-center-shift: 50%;
  }

  &--labeled {
    --md-slider-top-offset: calc(var(--md-slider-label-height) + 8px);
    min-block-size: calc(var(--md-slider-state-layer-size) + var(--md-slider-top-offset));
  }

  &__label-container {
    position: absolute;
    inset-inline: calc(var(--md-slider-thumb-size) / 2);
    inset-block-start: 0;
    block-size: var(--md-slider-label-height);
    pointer-events: none;
    z-index: 5;
  }

  &__label {
    position: absolute;
    inset-block-start: 0;
    display: grid;
    place-items: center;
    min-inline-size: var(--md-slider-label-height);
    min-block-size: var(--md-slider-label-height);
    padding: 4px;
    border-radius: 999px;
    background: #{theme.value('primary')};
    color: #{theme.value('on-primary')};
    font: map.get($theme, label-label-text-type);
    transform: translateX(var(--md-slider-center-shift)) scale(0);
    transform-origin: center bottom;
    transition: transform 180ms cubic-bezier(0.2, 0, 0, 1);

    &::before {
      content: '';
      position: absolute;
      inset-block-end: calc(var(--md-slider-label-height) / -10);
      inline-size: calc(var(--md-slider-label-height) / 2);
      block-size: calc(var(--md-slider-label-height) / 2);
      transform: rotate(45deg);
      background: inherit;
    }

    span {
      position: relative;
      z-index: 1;
    }

    &--visible {
      transform: translateX(var(--md-slider-center-shift)) scale(1);
    }
  }

  &__track-container {
    position: absolute;
    inset-inline: calc(var(--md-slider-thumb-size) / 2);
    inset-block-start: calc(var(--md-slider-top-offset) + (var(--md-slider-state-layer-size) / 2));
    block-size: var(--md-slider-track-height);
    transform: translateY(-50%);
    z-index: 1;
  }

  &__track {
    position: absolute;
    inset-block: 0;
    border-radius: map.get($theme, inactive-track-shape);

    &--inactive {
      inset-inline: 0;
      background: #{theme.value('secondary-container')};
    }

    &--active {
      background: #{theme.value('primary')};
    }
  }

  &__tick-container {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 50%;
    block-size: map.get($theme, with-tick-marks-container-size);
    transform: translateY(-50%);
    z-index: 2;
    pointer-events: none;
  }

  &__tick {
    position: absolute;
    inline-size: map.get($theme, with-tick-marks-container-size);
    block-size: map.get($theme, with-tick-marks-container-size);
    border-radius: map.get($theme, with-tick-marks-container-shape);
    background-color: map.get($theme, with-tick-marks-inactive-container-color);
    opacity: map.get($theme, with-tick-marks-inactive-container-opacity);
    transform: translate(var(--md-slider-center-shift), -50%);
    outline: solid map.get($theme, with-overlap-handle-outline-width) map.get($theme, with-tick-marks-inactive-container-color);

    &--active {
      background-color: map.get($theme, with-tick-marks-active-container-color);
      opacity: map.get($theme, with-tick-marks-active-container-opacity);
      outline-color: map.get($theme, with-tick-marks-active-container-color);
    }
  }

  &__input {
    position: absolute;
    inset-inline: 0;
    inset-block-start: var(--md-slider-top-offset);
    inline-size: 100%;
    block-size: var(--md-slider-state-layer-size);
    margin: 0;
    appearance: none;
    background: transparent;
    outline: none;
    cursor: pointer;
    z-index: 3;

    &--on-top {
      z-index: 4;
    }

    &::-webkit-slider-runnable-track {
      appearance: none;
      block-size: var(--md-slider-track-height);
      background: transparent;
    }

    &::-moz-range-track {
      appearance: none;
      block-size: var(--md-slider-track-height);
      background: transparent;
    }

    &::-moz-range-progress {
      appearance: none;
      block-size: var(--md-slider-track-height);
      background: transparent;
    }

    &::-webkit-slider-thumb {
      appearance: none;
      inline-size: var(--md-slider-thumb-size);
      block-size: var(--md-slider-thumb-size);
      margin-block-start: calc((var(--md-slider-track-height) - var(--md-slider-thumb-size)) / 2);
      border-radius: map.get($theme, handle-shape);
      background-color: #{theme.value('primary')};
      border: 0;
      transition: box-shadow 120ms ease;
    }

    &::-moz-range-thumb {
      appearance: none;
      inline-size: var(--md-slider-thumb-size);
      block-size: var(--md-slider-thumb-size);
      border-radius: map.get($theme, handle-shape);
      background-color: #{theme.value('primary')};
      border: 0;
      transition: box-shadow 120ms ease;
    }

    // One unknown vendor selector invalidates a whole list, so each engine needs its own rule.
    @each $thumb in ('::-webkit-slider-thumb', '::-moz-range-thumb') {
      &:hover#{$thumb} {
        box-shadow: 0 0 0 calc(var(--md-slider-state-layer-size) / 4) var(--md-slider-hover-overlay-color);
      }

      &:focus-visible#{$thumb} {
        @include focus.ring;
        box-shadow: 0 0 0 calc(var(--md-slider-state-layer-size) / 4) var(--md-slider-focus-overlay-color);
      }

      &:active#{$thumb} {
        box-shadow: 0 0 0 calc(var(--md-slider-state-layer-size) / 4) var(--md-slider-pressed-overlay-color);
      }
    }
  }

  &--range {
    // Each input only covers its own half; keyboard focus adds room for the ring.
    --md-slider-clip-start: calc(100% - var(--md-slider-split-percent) - (var(--md-slider-thumb-size) / 2));
    --md-slider-clip-end: calc(var(--md-slider-split-percent) - (var(--md-slider-thumb-size) / 2));

    .md-slider__input--start {
      clip-path: inset(0 var(--md-slider-clip-start) 0 0);

      &:focus-visible {
        clip-path: inset(0 calc(var(--md-slider-clip-start) - 5px) 0 -5px);
      }
    }

    .md-slider__input--end {
      clip-path: inset(0 0 0 var(--md-slider-clip-end));

      &:focus-visible {
        clip-path: inset(0 -5px 0 calc(var(--md-slider-clip-end) - 5px));
      }
    }

    &:dir(rtl) .md-slider__input--start {
      clip-path: inset(0 0 0 var(--md-slider-clip-start));

      &:focus-visible {
        clip-path: inset(0 -5px 0 calc(var(--md-slider-clip-start) - 5px));
      }
    }

    &:dir(rtl) .md-slider__input--end {
      clip-path: inset(0 var(--md-slider-clip-end) 0 0);

      &:focus-visible {
        clip-path: inset(0 calc(var(--md-slider-clip-end) - 5px) 0 -5px);
      }
    }
  }

  &--disabled {
    pointer-events: none;

    .md-slider__track--inactive {
      background: #{theme.value('on-surface')};
      opacity: map.get($theme, disabled-inactive-track-opacity);
    }

    .md-slider__track--active {
      background: #{theme.value('on-surface')};
      opacity: map.get($theme, disabled-active-track-opacity);
    }

    .md-slider__tick {
      background-color: map.get($theme, with-tick-marks-disabled-container-color);
      opacity: map.get($theme, with-tick-marks-disabled-container-opacity);
      outline-color: map.get($theme, with-tick-marks-disabled-container-color);
    }

    .md-slider__input {
      @each $thumb in ('::-webkit-slider-thumb', '::-moz-range-thumb') {
        &#{$thumb} {
          background-color: #{theme.value('on-surface')};
          opacity: map.get($theme, disabled-handle-opacity);
          box-shadow: none;
        }
      }
    }
  }
}

@include sizes.styles;
@include vertical.styles;
</style>
