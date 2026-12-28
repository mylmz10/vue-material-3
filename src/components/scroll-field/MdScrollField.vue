<template>
  <div class="md-scroll-field" :class="[`md-scroll-field--${size}`, { 'md-scroll-field--editing': editing, 'md-scroll-field--disabled': disabled, 'md-scroll-field--invalid': invalid }]">
    <input
      v-if="editing"
      ref="inputEl"
      class="md-scroll-field__input"
      type="text"
      autocomplete="off"
      :inputmode="inputMode"
      :value="draft"
      :style="{ '--md-scroll-field-length': `${longest + (isNumeric ? 0 : 1)}ch` }"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-invalid="invalid || undefined"
      @focus="$event.target.select()"
      @input="onInput"
      @keydown="onInputKeydown"
      @blur="onBlur"
    />
    <div
      v-else
      :id="listId"
      ref="listEl"
      class="md-scroll-field__list"
      role="listbox"
      :tabindex="disabled ? -1 : 0"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      :aria-activedescendant="options.length ? optionId(selectedIndex) : undefined"
      @keydown="onListKeydown"
      @scroll.passive="onScroll"
      @scrollend="settle"
      @wheel.passive="target = null"
      @pointerdown.passive="target = null"
    >
      <div
        v-for="position in options.length * copies"
        :id="isMainCopy(position - 1) ? optionId(toIndex(position - 1)) : undefined"
        :key="position"
        class="md-scroll-field__option"
        :class="{ 'md-scroll-field__option--active': position - 1 === activePosition }"
        :role="isMainCopy(position - 1) ? 'option' : undefined"
        :aria-hidden="isMainCopy(position - 1) ? undefined : 'true'"
        :aria-selected="isMainCopy(position - 1) ? toIndex(position - 1) === selectedIndex : undefined"
        @click="onOptionClick(position - 1)"
      >
        {{ options[toIndex(position - 1)].label }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { createOptions, findCompletion, findTyped } from './scrollFieldOptions';

const props = defineProps({
  // Primitives, or objects with `value` and `label`. Overrides the number range.
  items: { type: Array, default: undefined },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 59 },
  step: { type: Number, default: 1 },
  // Pads numbers with zeros to this length.
  digits: { type: Number, default: 0 },
  // Continues with the first value after the last one.
  loop: { type: Boolean, default: false },
  size: {
    type: /** @type {import('vue').PropType<'small' | 'medium' | 'large'>} */ (String),
    default: 'small',
    validator: (value) => ['small', 'medium', 'large'].includes(value),
  },
  disabled: { type: Boolean, default: false },
  ariaLabel: { type: String, default: undefined },
});

const OPTION_HEIGHT = 60;
// Enough values on both sides that a fling does not reach the end of a looping list.
const LOOP_REACH = 60;

const model = defineModel({ type: /** @type {import('vue').PropType<string | number>} */ ([String, Number]), default: undefined });
const editing = defineModel('editing', { type: Boolean, default: false });

const listId = useId();
const listEl = ref(null);
const inputEl = ref(null);
const draft = ref('');
const invalid = ref(false);
const activePosition = ref(0);
// The position a scroll that we started is heading for. User scrolling clears it.
const target = ref(null);

const options = computed(() => createOptions(props));
const isNumeric = computed(() => options.value.every((option) => typeof option.value === 'number'));
// The number keyboard of iOS has no minus sign.
const inputMode = computed(() => (isNumeric.value && options.value.every((option) => option.value >= 0) ? 'decimal' : 'text'));
const longest = computed(() => Math.max(0, ...options.value.map((option) => option.label.length)));
const sideCopies = computed(() => (props.loop && options.value.length > 1 ? Math.ceil(LOOP_REACH / options.value.length) : 0));
const copies = computed(() => sideCopies.value * 2 + 1);
const selectedIndex = computed(() =>
  Math.max(
    0,
    options.value.findIndex((option) => option.value === model.value)
  )
);

const optionId = (index) => `${listId}-${index}`;
const toIndex = (position) => position % options.value.length;
const isMainCopy = (position) => Math.floor(position / options.value.length) === sideCopies.value;
const mainPosition = (index) => sideCopies.value * options.value.length + index;

const scrollToPosition = (position, smooth) => {
  const list = listEl.value;
  if (!list) return;
  activePosition.value = position;
  const top = position * OPTION_HEIGHT;
  const animate = smooth && !!list.scrollTo && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.value = animate && Math.abs(list.scrollTop - top) > 1 ? position : null;
  if (target.value === null) list.scrollTop = top;
  else list.scrollTo({ top, behavior: 'smooth' });
};

const jumpToSelected = () => scrollToPosition(mainPosition(selectedIndex.value), false);

const select = (index) => {
  const option = options.value[index];
  if (option && !props.disabled && option.value !== model.value) model.value = option.value;
};

// Runs when scrolling stops: takes the centered value and returns a looping list to its middle.
let settleTimer;
const settle = () => {
  clearTimeout(settleTimer);
  const list = listEl.value;
  if (!list || !options.value.length || !list.clientHeight) return;
  const position = Math.max(0, Math.min(options.value.length * copies.value - 1, Math.round(list.scrollTop / OPTION_HEIGHT)));
  if (target.value !== null && target.value !== position) return;
  // Without a model value the first one shows as selected. Coming to rest there is not a choice.
  if (toIndex(position) !== selectedIndex.value) select(toIndex(position));
  // Also returns to the old value when the parent did not take the new one.
  nextTick(jumpToSelected);
};

const onScroll = () => {
  if (target.value === null) activePosition.value = Math.round(listEl.value.scrollTop / OPTION_HEIGHT);
  // A timer cannot tell a pause during a drag from the end, so it is only for browsers without `scrollend`.
  if ('onscrollend' in window) return;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(settle, 150);
};

const onOptionClick = (position) => {
  if (props.disabled || position === activePosition.value) return;
  scrollToPosition(position, true);
  select(toIndex(position));
};

const move = (index) => {
  const { length } = options.value;
  select(props.loop ? (index + length) % length : Math.max(0, Math.min(length - 1, index)));
};

let opensWithKey = false;
const onListKeydown = (event) => {
  if (props.disabled || !options.value.length || event.altKey || event.ctrlKey || event.metaKey) return;
  const index = { ArrowUp: selectedIndex.value - 1, ArrowDown: selectedIndex.value + 1, Home: 0, End: options.value.length - 1 }[event.key];
  const edits = event.key === 'Enter' || event.key === ' ';
  if (index === undefined && !edits) return;
  event.preventDefault();
  if (!edits) {
    move(index);
    return;
  }
  opensWithKey = true;
  editing.value = true;
};

// An editor that the keyboard opened closes again. One that the parent opened stays until the parent closes it.
const closeEditor = (refocus) => {
  if (!opensWithKey) return;
  opensWithKey = false;
  editing.value = false;
  if (refocus) nextTick(() => listEl.value?.focus());
};

const resetDraft = () => {
  invalid.value = false;
  draft.value = options.value[selectedIndex.value]?.label ?? '';
};

const commit = () => {
  const index = findTyped(options.value, draft.value);
  invalid.value = index === -1;
  if (invalid.value) return false;
  select(index);
  nextTick(resetDraft);
  return true;
};

const onInput = (event) => {
  invalid.value = false;
  draft.value = event.target.value;
  if (isNumeric.value || !event.inputType?.startsWith('insert') || event.isComposing) return;
  const typed = draft.value;
  const completion = findCompletion(options.value, typed);
  if (!completion || completion.label.length <= typed.length) return;
  draft.value = completion.label;
  nextTick(() => inputEl.value?.setSelectionRange(typed.length, completion.label.length));
};

const onInputKeydown = (event) => {
  if (event.isComposing) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    if (commit()) closeEditor(true);
  } else if (event.key === 'Escape' && opensWithKey) {
    event.preventDefault();
    event.stopPropagation();
    resetDraft();
    closeEditor(true);
  }
};

const onBlur = () => {
  if (!editing.value) return;
  if (!commit()) resetDraft();
  closeEditor(false);
};

watch(
  editing,
  (value) => {
    if (!value) return;
    resetDraft();
    if (opensWithKey) nextTick(() => inputEl.value?.focus());
  },
  { immediate: true }
);

// Follows the model with the nearest copy of the value.
watch(selectedIndex, (index) => {
  if (editing.value) {
    resetDraft();
    return;
  }
  if (toIndex(activePosition.value) === index) return;
  const { length } = options.value;
  const candidates = Array.from({ length: copies.value }, (_, copy) => copy * length + index);
  scrollToPosition(
    candidates.reduce((best, position) => (Math.abs(position - activePosition.value) < Math.abs(best - activePosition.value) ? position : best)),
    true
  );
});

// Compares the content, because a parent may create the same list again on every render.
watch(() => [props.loop, ...options.value.map((option) => option.label)].join('\n'), jumpToSelected, { flush: 'post' });

// A hidden list, such as one in a closed dialog, cannot scroll until it gets a size.
let observer;
watch(
  listEl,
  (list) => {
    observer?.disconnect();
    if (!list) return;
    jumpToSelected();
    if (typeof ResizeObserver === 'undefined') return;
    observer = new ResizeObserver(jumpToSelected);
    observer.observe(list);
  },
  { flush: 'post' }
);

onBeforeUnmount(() => {
  observer?.disconnect();
  clearTimeout(settleTimer);
});
</script>

<style lang="scss">
@use 'sass:list';
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/focus/focus-ring' as focus;

// Material has no tokens for scroll fields. These values come from the component specs.
$typescale: tokens.md-sys-typescale-values();
$state: tokens.md-sys-state-values();
$option-height: 60px;
$active-size: map.get($typescale, 'display-large-size');
// The size of display medium, reached by scaling so that it can animate.
$inactive-scale: 0.79;
$disabled: 38%;
$sizes: (
  'small': 100px 16px,
  'medium': 144px 16px,
  'large': 186px 24px,
);

.md-scroll-field {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  height: 120px;
  border-radius: 16px;
  background-color: theme.value('surface-container-lowest');
  color: theme.value('on-surface');
  font-family: map.get($typescale, 'display-large-font');
  font-size: $active-size;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: $option-height;
  letter-spacing: map.get($typescale, 'display-large-tracking');
  text-align: center;
  vertical-align: middle;

  // Hover
  &::before {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-color: theme.value('on-surface');
    opacity: 0;
    pointer-events: none;
    content: '';
  }

  &:hover:not(&--disabled)::before {
    opacity: map.get($state, hover-state-layer-opacity);
  }

  &__list,
  &__input {
    flex: 1 1 auto;
    box-sizing: border-box;
    height: 100%;
    margin: 0;
    border-radius: inherit;
  }

  &__list {
    overflow: hidden auto;
    overscroll-behavior: contain;
    scroll-snap-type: y mandatory;
    scrollbar-width: none;
    cursor: pointer;
    user-select: none;

    &::-webkit-scrollbar {
      display: none;
    }

    // Lets the first and last value reach the center at any height.
    &::before,
    &::after {
      display: block;
      height: calc(50% - #{$option-height * 0.5});
      content: '';
    }

    &:focus-visible {
      @include focus.ring;
    }
  }

  &__option {
    height: $option-height;
    color: theme.value('outline');
    scroll-snap-align: center;
    transform: scale($inactive-scale);
    transition: transform 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms linear;
    white-space: nowrap;

    &--active {
      color: theme.value('on-surface');
      transform: none;
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &__input {
    position: relative;
    width: 0;
    border: 2px solid theme.value('primary');
    background: transparent;
    color: theme.value('primary');
    caret-color: theme.value('primary');
    font: inherit;
    letter-spacing: inherit;
    text-align: center;
    outline: none;

    &:focus-visible {
      @include focus.ring;
    }
  }

  &--invalid &__input {
    border-color: theme.value('error');
    color: theme.value('error');
    caret-color: theme.value('error');
  }

  &--disabled {
    background-color: color-mix(in srgb, #{theme.value('surface-container-lowest')} $disabled, transparent);

    .md-scroll-field__list {
      overflow: hidden;
      cursor: default;
    }

    .md-scroll-field__option,
    .md-scroll-field__input {
      border-color: theme.value('on-surface');
      color: theme.value('on-surface');
      opacity: 0.38;
    }
  }

  @each $size, $values in $sizes {
    &--#{$size} {
      min-width: list.nth($values, 1);

      .md-scroll-field__option,
      .md-scroll-field__input {
        padding-inline: list.nth($values, 2);
      }

      // Room for the longest value and the border, so the field keeps its width.
      .md-scroll-field__input {
        min-width: calc(var(--md-scroll-field-length) + #{2 * list.nth($values, 2) + 4px});
      }
    }
  }
}
</style>
