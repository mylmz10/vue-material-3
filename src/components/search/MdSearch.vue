<template>
  <div class="search-wrapper" :class="$attrs.class" :style="$attrs.style">
    <div class="search-container" :class="{ 'search-container--two-line': twoLine }">
      <button :aria-label="searchLabel" class="search-action search-action--leading" type="button" :disabled="disabled" @click="$emit('searchClick')">
        <MdIcon>{{ leadingIcon }}</MdIcon>
      </button>

      <span class="search-text">
        <input
          ref="inputEl"
          v-bind="getControlAttrs($attrs)"
          :aria-describedby="[$attrs['aria-describedby'], twoLine && supportingText ? supportingTextId : ''].filter(Boolean).join(' ') || undefined"
          :aria-label="$attrs['aria-label'] || 'Search'"
          v-model="inputValue"
          :disabled="disabled"
          :readonly="readonly"
          type="text"
          :placeholder="placeholder"
          class="search-input"
          @input="handleInput"
        />

        <span v-if="supportingText" :id="supportingTextId" class="supporting-text">
          {{ supportingText }}
        </span>
      </span>

      <div v-if="showAvatar" class="avatar">
        <slot name="avatar"></slot>
      </div>

      <button
        v-if="resolvedTrailingIcon"
        :aria-label="inputValue ? 'Clear search' : trailingLabel"
        class="search-action search-action--trailing"
        type="button"
        :disabled="disabled || (readonly && !!inputValue)"
        @click="handleTrailingClick"
      >
        <slot name="trailing" :icon="resolvedTrailingIcon" :dirty="!!inputValue">
          <MdIcon>{{ resolvedTrailingIcon }}</MdIcon>
        </slot>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, useId, watch } from 'vue';
import MdIcon from '../icon/MdIcon.vue';
import { getControlAttrs } from '../field/fieldAttrs';
defineOptions({ inheritAttrs: false });

const props = defineProps({
  disabled: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  leadingIcon: { type: String, default: 'search' },
  searchLabel: { type: String, default: 'Search' },
  trailingLabel: { type: String, default: 'Voice search' },
  // An empty icon leaves only the clear button, shown while there is text.
  trailingIcon: { type: String, default: 'mic' },
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: 'Search...',
  },
  supportingText: {
    type: String,
    default: '',
  },
  // Places the supporting text below the input instead of beside it.
  twoLine: { type: Boolean, default: false },
  showAvatar: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'searchClick', 'trailingClick']);

const inputEl = ref(null);
const inputValue = ref(props.modelValue);
const supportingTextId = `md-search-${useId()}-supporting-text`;

watch(
  () => props.modelValue,
  (newValue) => {
    inputValue.value = newValue;
  }
);

const resolvedTrailingIcon = computed(() => (inputValue.value ? 'close' : props.trailingIcon));

const handleInput = () => {
  emit('update:modelValue', inputValue.value);
};

const handleTrailingClick = () => {
  const action = resolvedTrailingIcon.value;
  if (props.disabled || (props.readonly && action === 'close')) return;

  if (action === 'close') {
    inputValue.value = '';
    emit('update:modelValue', '');
    // Without a trailing icon the clear button disappears, so keep focus here.
    if (!props.trailingIcon) inputEl.value?.focus();
  }

  emit('trailingClick', action);
};
</script>

<style lang="scss" scoped>
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/density/density' as density;
@use '../../styles/focus/focus-ring' as focus;

$theme: tokens.md-comp-search-bar-values();

.search-wrapper {
  width: 100%;
}

.search-container {
  --md-search-container-color: #{theme.value('surface-container-high')};
  --md-search-leading-icon-color: #{theme.value('on-surface')};
  --md-search-trailing-icon-color: #{theme.value('on-surface-variant')};
  --md-search-input-text-color: #{theme.value('on-surface')};
  --md-search-supporting-text-color: #{theme.value('on-surface-variant')};
  --md-search-hover-state-layer-color: #{theme.value('on-surface')};
  --md-search-pressed-state-layer-color: #{theme.value('on-surface')};
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  @include density.min-height(map.get($theme, container-height), 48px);
  padding-inline: 4px;
  background: var(--md-search-container-color);
  border-radius: map.get($theme, container-shape);
  overflow: hidden;
}

.search-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  color: var(--md-search-trailing-icon-color);
  cursor: pointer;
  flex: 0 0 auto;

  &:focus-visible {
    @include focus.ring(-3px);
  }

  .material-symbols-outlined {
    font-size: 24px;
    line-height: 1;
  }

  &:hover {
    background: color-mix(in srgb, var(--md-search-hover-state-layer-color) calc(map.get($theme, hover-state-layer-opacity) * 100%), transparent);
  }

  &:active {
    background: color-mix(in srgb, var(--md-search-pressed-state-layer-color) calc(map.get($theme, pressed-state-layer-opacity) * 100%), transparent);
  }
}

.search-action--leading {
  color: var(--md-search-leading-icon-color);
}

.search-text {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  min-inline-size: 0;
}

.search-container--two-line .search-text {
  flex-direction: column;
  align-items: stretch;
  gap: 0;

  .search-input {
    flex: none;
    padding: 0;
  }

  .supporting-text {
    overflow: hidden;
    padding: 0;
    font-size: 12px;
    line-height: 16px;
    text-overflow: ellipsis;
  }
}

.search-input {
  flex: 1;
  min-inline-size: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--md-search-input-text-color);
  font-family: map.get($theme, input-text-font);
  font-size: map.get($theme, input-text-size);
  font-weight: map.get($theme, input-text-weight);
  letter-spacing: map.get($theme, input-text-tracking);
  line-height: map.get($theme, input-text-line-height);

  &::placeholder {
    color: var(--md-search-supporting-text-color);
  }
}

.supporting-text {
  color: var(--md-search-supporting-text-color);
  font-family: map.get($theme, supporting-text-font);
  font-size: map.get($theme, supporting-text-size);
  font-weight: map.get($theme, supporting-text-weight);
  letter-spacing: map.get($theme, supporting-text-tracking);
  line-height: map.get($theme, supporting-text-line-height);
  white-space: nowrap;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: map.get($theme, avatar-size);
  height: map.get($theme, avatar-size);
  margin-inline: 4px;
  border-radius: map.get($theme, avatar-shape);
  flex: 0 0 auto;
}
</style>
