<template>
  <div ref="rootEl" class="md-search-view" :class="$attrs.class" :style="$attrs.style" @focusout="onFocusout">
    <MdSearch
      v-bind="{ ...controlAttrs(), ...searchProps }"
      :id="$attrs.id"
      v-model="query"
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      :search-label="searchLabel"
      @click="show"
      @input="show"
      @keydown="onInputKeydown"
      @search-click="showFromIcon"
      @trailing-click="emit('trailingClick', $event)"
    >
      <template v-if="$slots.avatar" #avatar><slot name="avatar" /></template>
    </MdSearch>

    <MdDialog v-if="isFullScreen" v-model="open" :aria-label="label()" container-class="md-search-view__full-screen" initial-focus="input" @opened="moveCaretToEnd">
      <template #header>
        <MdSearch
          v-bind="{ ...controlAttrs(), ...searchProps, name: undefined }"
          v-model="query"
          leading-icon="arrow_back"
          :search-label="backLabel"
          trailing-icon=""
          :show-avatar="false"
          @keydown="onInputKeydown"
          @search-click="close"
        />
      </template>
      <div :id="panelId" @keydown="onPanelKeydown"><slot :query="query" :close="close" /></div>
    </MdDialog>
    <MdAutocompletePopup v-else class="md-search-view__docked" :gap="2" :max-height="480" :open="open" :anchor="() => rootEl?.querySelector('.search-container')" @dismiss="open = false">
      <div :id="panelId" role="dialog" :aria-label="label()" @keydown="onPanelKeydown"><slot v-if="open" :query="query" :close="close" /></div>
    </MdAutocompletePopup>
  </div>
</template>

<script setup>
import { computed, ref, useAttrs, useId } from 'vue';
import MdAutocompletePopup from '../autocomplete/MdAutocompletePopup.vue';
import MdDialog from '../dialog/MdDialog.vue';
import MdSearch from './MdSearch.vue';
import { getControlAttrs } from '../field/fieldAttrs';
import { COMPACT_WINDOW, useMediaQuery } from '../../composables/useMediaQuery';

defineOptions({ inheritAttrs: false });

const props = defineProps({
  // `auto` fills the window below 600px and is docked to the search bar above that.
  layout: { type: /** @type {import('vue').PropType<'auto' | 'docked' | 'full-screen'>} */ (String), default: 'auto', validator: (value) => ['auto', 'docked', 'full-screen'].includes(value) },
  placeholder: { type: String, default: 'Search...' },
  disabled: { type: Boolean, default: false },
  searchLabel: { type: String, default: 'Search' },
  backLabel: { type: String, default: 'Back' },
  trailingIcon: { type: String, default: '' },
  trailingLabel: { type: String, default: 'Voice search' },
  showAvatar: { type: Boolean, default: false },
});
const query = defineModel({ type: String, default: '' });
const open = defineModel('open', { type: Boolean, default: false });
const emit = defineEmits(['search', 'trailingClick']);
const attrs = useAttrs();

const rootEl = ref(null);
const panelId = `md-search-view-${useId()}`;
const isCompact = useMediaQuery(COMPACT_WINDOW);
const isFullScreen = computed(() => props.layout === 'full-screen' || (props.layout === 'auto' && isCompact.value));
// Attributes are not reactive, so read them while rendering.
const label = () => attrs['aria-label'] || props.searchLabel;
const controlAttrs = () => {
  const controls = getControlAttrs(attrs);
  delete controls.id;
  return controls;
};
const searchProps = computed(() => {
  const { placeholder, disabled, trailingIcon, trailingLabel, showAvatar } = props;
  return { placeholder, disabled, trailingIcon, trailingLabel, showAvatar };
});

const inputs = () => [...(rootEl.value?.querySelectorAll('.search-input') ?? [])];
// A full-screen view has an input of its own, after the one of the search bar. Only the first has the `name`, so a form sends the text once.
const activeInput = () => inputs().at(-1);

const show = () => {
  if (!props.disabled) open.value = true;
};
const showFromIcon = () => {
  show();
  activeInput()?.focus();
};
const close = () => {
  if (!open.value) return;
  // A dialog restores the focus on its own.
  if (!isFullScreen.value) activeInput()?.focus();
  open.value = false;
};
const moveCaretToEnd = () => activeInput()?.setSelectionRange(query.value.length, query.value.length);

const onFocusout = (event) => {
  if (!isFullScreen.value && event.relatedTarget && !rootEl.value.contains(event.relatedTarget)) open.value = false;
};

const results = () => [...(document.getElementById(panelId)?.querySelectorAll('a[href], button:not(:disabled), [tabindex="0"]') ?? [])].filter((element) => element.getClientRects().length);

const onInputKeydown = (event) => {
  if (event.isComposing || event.defaultPrevented) return;
  if (event.key === 'Enter') emit('search', query.value);
  else if (event.key === 'Escape' && open.value && !isFullScreen.value) {
    event.preventDefault();
    event.stopPropagation();
    close();
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (open.value) results()[0]?.focus();
    else show();
  }
};
const onPanelKeydown = (event) => {
  if (event.defaultPrevented) return;
  if (event.key === 'Escape' && !isFullScreen.value) {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
  if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || event.target.matches('input, textarea, select')) return;
  const items = results();
  const index = items.indexOf(event.target);
  if (index === -1) return;
  event.preventDefault();
  if (event.key === 'ArrowUp' && index === 0) activeInput()?.focus();
  else items[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
};
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$theme: tokens.md-comp-search-view-values(theme.dependencies());

.md-search-view {
  inline-size: 100%;

  &__docked.md-autocomplete-popup {
    padding-block: 8px;
    border-radius: map.get($theme, contained-docked-results-shape);
    background: var(--md-search-view-container-color, #{map.get($theme, container-color)});
    color: #{theme.value('on-surface')};
  }

  // Child selectors keep a dialog that is opened from the results intact.
  > .md-modal > .md-search-view__full-screen {
    inset: 0;
    max-block-size: none;
    max-inline-size: none;
    padding: 0;
    border-radius: map.get($theme, full-screen-container-shape);
    background: var(--md-search-view-container-color, #{map.get($theme, contained-background-color)});

    > .md-modal__header {
      padding-block: calc(8px + env(safe-area-inset-top, 0px)) 8px;
      padding-inline: map.get($theme, contained-leading-margin) map.get($theme, contained-trailing-margin);
    }

    > .md-modal__content {
      flex: 1;
      margin: 0;
      padding: 0 12px env(safe-area-inset-bottom, 0px);
      overscroll-behavior: contain;
      color: #{theme.value('on-surface')};

      .md-list {
        background: transparent;
      }
    }

    > .md-modal__footer {
      display: none;
    }
  }
}
</style>
