<template>
  <component
    :is="rootTag"
    class="md-list-item"
    :class="{
      'md-list-item--interactive': interactive || isLink,
      'md-list-item--link': isLink,
      'md-list-item--selected': selected,
      'md-list-item--multiline': !!supportingTextMultiline,
      'md-list-item--two-line': supportingTextMultiline === 2,
      'md-list-item--three-line': supportingTextMultiline === 3,
    }"
    :role="interactive && !isLink ? 'button' : undefined"
    :tabindex="interactive && !isLink ? 0 : undefined"
    @mouseover="mouseover = true"
    @mouseleave="mouseover = false"
    @click="$emit('click', $event)"
    @keydown="onKeydown"
  >
    <div class="md-list-item__state-layer"></div>
    <MdRipple v-if="mouseover" style="z-index: 0"></MdRipple>
    <ActionElement v-if="isLink" class="md-list-item__link" :to="to" :href="href" :target="target" :aria-labelledby="bodyId" :aria-current="selected ? 'page' : undefined" />
    <div v-if="renderStartSlot" class="md-list-item__start">
      <MdIcon v-if="icon">{{ icon }}</MdIcon>
      <slot name="start" />
    </div>
    <div :id="isLink ? bodyId : undefined" class="md-list-item__body">
      <span v-if="headline" class="md-list-item__label-text">
        {{ headline }}
        <slot />
      </span>
      <span v-if="renderSupportingText" class="md-list-item__supporting-text" :class="{ 'md-list-item__supporting-text--multiline': !!supportingTextMultiline }">
        {{ supportingText }}
        <slot name="supporting-text" />
      </span>
    </div>
    <div v-if="renderEndSlot" class="md-list-item__end">
      <span v-if="trailingText" class="md-list-item__trailing-text">{{ trailingText }}</span>
      <slot name="end" />
    </div>
  </component>
</template>

<script setup>
import { inject, useSlots, computed, ref, toRefs, useId } from 'vue';
import ActionElement from '../../composables/ActionElement';
import { linkProps } from '../../composables/link';
import MdIcon from '../icon/MdIcon.vue';
import MdRipple from '../ripple/MdRipple.vue';

const props = defineProps({
  ...linkProps,
  // The root element. `MdListSwipeItem` and `MdListGroup` set it, because they are the `li` themselves.
  tag: { type: String, default: undefined },
  headline: {
    type: String,
  },
  supportingText: {
    type: String,
  },
  supportingTextMultiline: {
    type: Number,
  },
  trailingText: {
    type: [String, Number],
  },
  icon: {
    type: String,
  },
  selected: {
    type: Boolean,
  },
  interactive: {
    type: Boolean,
    default: false,
  },
});
const { headline, supportingText, supportingTextMultiline, trailingText, icon, selected, interactive } = toRefs(props);

const listItemTag = inject('mdListItemTag', 'li');
const rootTag = computed(() => props.tag || listItemTag);
const isLink = computed(() => props.to !== undefined || !!props.href);
const bodyId = `md-list-item-${useId()}`;
const slots = useSlots();
const mouseover = ref(false);
const emit = defineEmits(['click']);

const onKeydown = (event) => {
  // The link inside handles its own keys.
  if (isLink.value || !interactive.value || event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) {
    return;
  }

  event.preventDefault();
  emit('click', event);
};

const renderStartSlot = computed(() => {
  return slots.start || icon.value;
});

const renderEndSlot = computed(() => {
  return slots.end || trailingText.value;
});

const renderSupportingText = computed(() => {
  return slots['supporting-text'] || supportingText.value;
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../ripple/ripple';
@use '../elevation/surface';
@use '../../styles/density/density' as density;
@use '../../styles/focus/focus-ring' as focus;

$theme: tokens.md-comp-list-values(theme.dependencies());

.md-list-item {
  --md-list-item-label-text-color: #{theme.value('on-surface')};
  --md-list-item-supporting-text-color: #{theme.value('on-surface-variant')};
  --md-list-item-trailing-text-color: #{theme.value('on-surface-variant')};
  --md-list-item-selected-state-layer-color: #{theme.value('on-secondary-container')};
  $this: &;
  position: relative;
  display: flex;
  align-items: center;
  margin: 0;
  padding-inline-start: map.get($theme, list-item-leading-space);
  padding-inline-end: map.get($theme, list-item-trailing-space);
  list-style: none;
  @include density.min-height(map.get($theme, list-item-one-line-container-height), 44px);
  border-radius: map.get($theme, list-item-container-shape);
  --line: 1;
  cursor: default;

  &:focus-visible {
    @include focus.ring(-3px);
  }

  &--two-line {
    --line: 2;
    min-height: density.size(map.get($theme, list-item-two-line-container-height), 64px);
  }
  &--three-line {
    --line: 3;
    min-height: density.size(map.get($theme, list-item-three-line-container-height), 76px);
  }

  $ripple-tokens: (
    hover-state-layer-color: list-item-hover-state-layer-color,
    focus-state-layer-color: list-item-focus-state-layer-color,
    pressed-state-layer-color: list-item-pressed-state-layer-color,
    hover-state-layer-opacity: list-item-hover-state-layer-opacity,
    focus-state-layer-opacity: list-item-focus-state-layer-opacity,
    pressed-state-layer-opacity: list-item-pressed-state-layer-opacity,
  );
  @include ripple.ripple($theme, $ripple-tokens, 0);

  &--selected {
    #{$this}__state-layer {
      background-color: var(--md-list-item-selected-state-layer-color);
      opacity: map.get($theme, list-item-hover-state-layer-opacity);
    }
  }

  &__state-layer {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }

  // Covers the row, so the whole item is one link and trailing actions stay outside it.
  &__link {
    position: absolute;
    inset: 0;
    z-index: 1;
    border-radius: inherit;

    &:focus-visible {
      @include focus.ring(-3px);
    }
  }

  &--link &__end {
    z-index: 2;
    pointer-events: none;

    :where(a, button, input, select, textarea, label, [tabindex]) {
      pointer-events: auto;
    }
  }

  &__start {
    flex: 0 0 auto;

    .md-icon,
    .md-avatar {
      display: block;
    }
  }

  &__body {
    flex: 1 1 100%;
    display: flex;
    flex-direction: column;
    padding-inline-start: map.get($theme, list-item-leading-space);

    #{$this}__label-text {
      color: var(--md-list-item-label-text-color);
      font-family: map.get($theme, list-item-label-text-font);
      line-height: map.get($theme, list-item-label-text-line-height);
      font-size: map.get($theme, list-item-label-text-size);
      letter-spacing: map.get($theme, list-item-label-text-tracking);
      font-weight: map.get($theme, list-item-label-text-weight);
    }
    #{$this}__supporting-text {
      color: var(--md-list-item-supporting-text-color);
      font-family: map.get($theme, list-item-supporting-text-font);
      line-height: map.get($theme, list-item-supporting-text-line-height);
      font-size: map.get($theme, list-item-supporting-text-size);
      letter-spacing: map.get($theme, list-item-supporting-text-tracking);
      font-weight: map.get($theme, list-item-supporting-text-weight);
    }
    #{$this}__supporting-text--multiline {
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--line);
      display: -webkit-box;
      overflow: hidden;
      white-space: normal;
      text-overflow: ellipsis;
    }
  }

  &__end {
    flex: 0 0 auto;
    position: relative;

    #{$this}__trailing-text {
      padding-inline-start: map.get($theme, list-item-leading-space);
      color: var(--md-list-item-trailing-text-color);
      font-family: map.get($theme, list-item-trailing-supporting-text-font);
      line-height: map.get($theme, list-item-trailing-supporting-text-line-height);
      font-size: map.get($theme, list-item-trailing-supporting-text-size);
      letter-spacing: map.get($theme, list-item-trailing-supporting-text-tracking);
      font-weight: map.get($theme, list-item-trailing-supporting-text-weight);
    }
  }
}
</style>
