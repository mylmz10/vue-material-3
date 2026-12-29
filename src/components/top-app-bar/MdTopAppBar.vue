<template>
  <header
    ref="bar"
    class="md-top-app-bar"
    :class="[
      `md-top-app-bar--${variant}`,
      {
        'md-top-app-bar--center-aligned': centered && variant !== 'search',
        'md-top-app-bar--scrolled': scrollTop > 0,
        'md-top-app-bar--collapsed': collapsed,
        'md-top-app-bar--collapsible': keepsSpace,
      },
    ]"
    :style="barStyle"
  >
    <div class="md-top-app-bar__row">
      <div class="md-top-app-bar__navigation">
        <slot name="navigation">
          <MdIconButton v-if="navigationIcon" :icon="navigationIcon" :aria-label="navigationLabel" type="button" @click="$emit('navigation', $event)" />
        </slot>
      </div>
      <template v-if="variant === 'search'">
        <h1 v-if="title" class="md-top-app-bar__hidden-title">{{ title }}</h1>
        <div class="md-top-app-bar__search"><slot name="search" /></div>
      </template>
      <div v-else-if="!expanded" class="md-top-app-bar__heading">
        <h1 class="md-top-app-bar__title" :title="title">
          <slot name="title">{{ title }}</slot>
        </h1>
        <div v-if="hasSubtitle" class="md-top-app-bar__subtitle">
          <slot name="subtitle">{{ subtitle }}</slot>
        </div>
      </div>
      <div v-else class="md-top-app-bar__spacer"></div>
      <div class="md-top-app-bar__actions">
        <slot name="actions">
          <MdIconButton
            v-for="(action, index) in actions"
            :key="index"
            :icon="action.icon"
            :aria-label="action.label"
            :disabled="action.disabled"
            type="button"
            @click="$emit('action', action, index, $event)"
          />
        </slot>
      </div>
    </div>
    <div v-if="expanded" class="md-top-app-bar__heading md-top-app-bar__expanded-heading">
      <h1 class="md-top-app-bar__title md-top-app-bar__expanded-title" :title="title">
        <slot name="title">{{ title }}</slot>
      </h1>
      <div v-if="hasSubtitle" class="md-top-app-bar__subtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import MdIconButton from '../icon-button/MdIconButton.vue';

// Heights from the Material app bar tokens.
const COLLAPSED_HEIGHT = 64;
const EXPANDED_HEIGHTS = {
  medium: { plain: 112, subtitle: 136 },
  large: { plain: 152, subtitle: 184 },
  'medium-flexible': { plain: 112, subtitle: 136 },
  'large-flexible': { plain: 120, subtitle: 152 },
};

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  // Centers the title and subtitle of any variant except `search`.
  centered: { type: Boolean, default: false },
  variant: {
    type: /** @type {import('vue').PropType<'small' | 'center-aligned' | 'medium' | 'large' | 'medium-flexible' | 'large-flexible' | 'search'>} */ (String),
    default: 'small',
    validator: (value) => ['small', 'center-aligned', 'medium', 'large', 'medium-flexible', 'large-flexible', 'search'].includes(value),
  },
  navigationIcon: { type: String, default: '' },
  navigationLabel: { type: String, default: 'Open navigation' },
  actions: {
    type: /** @type {import('vue').PropType<import('../../types').TopAppBarAction[]>} */ (Array),
    default: () => [],
    validator: (items) => items.every((item) => typeof item.label === 'string' && item.label.trim()),
  },
  scrollBehavior: { type: /** @type {import('vue').PropType<'pinned' | 'collapse'>} */ (String), default: 'pinned', validator: (value) => ['pinned', 'collapse'].includes(value) },
  scrollTarget: { type: [String, Object], default: undefined },
});
defineEmits(['navigation', 'action']);
const bar = ref(null);
const scrollTop = ref(0);
// Whether the bar scrolls with the content that it reacts to.
const insideTarget = ref(false);
let target;
const slots = useSlots();
const hasSubtitle = computed(() => !!(props.subtitle || slots.subtitle));
const fullHeight = computed(() => EXPANDED_HEIGHTS[props.variant]?.[hasSubtitle.value ? 'subtitle' : 'plain'] ?? COLLAPSED_HEIGHT);
const expandedVariant = computed(() => fullHeight.value > COLLAPSED_HEIGHT);
const collapseDistance = computed(() => fullHeight.value - COLLAPSED_HEIGHT);
const collapsed = computed(() => expandedVariant.value && props.scrollBehavior === 'collapse' && scrollTop.value >= collapseDistance.value);
const expanded = computed(() => expandedVariant.value && !collapsed.value);
const shrunkBy = computed(() => (props.scrollBehavior === 'collapse' ? Math.min(scrollTop.value, collapseDistance.value) : 0));
// The space that a shrinking bar gives up stays in the layout. Otherwise the content moves and the browser corrects the scroll position, which changes the bar again.
const keepsSpace = computed(() => insideTarget.value && expandedVariant.value && props.scrollBehavior === 'collapse');
const barStyle = computed(() => ({
  '--md-top-app-bar-height': `${fullHeight.value - shrunkBy.value}px`,
  '--md-top-app-bar-kept-space': keepsSpace.value ? `${shrunkBy.value}px` : undefined,
}));
const updateScroll = () => {
  scrollTop.value = Math.max(0, target === window ? window.scrollY : target?.scrollTop || 0);
};
const bindScroll = () => {
  target?.removeEventListener('scroll', updateScroll);
  target = typeof props.scrollTarget === 'string' ? document.querySelector(props.scrollTarget) : props.scrollTarget || window;
  insideTarget.value = target === window || !!target?.contains?.(bar.value);
  target?.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
};
onMounted(bindScroll);
watch(
  () => props.scrollTarget,
  () => {
    if (typeof window !== 'undefined') bindScroll();
  }
);
onBeforeUnmount(() => target?.removeEventListener('scroll', updateScroll));
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$typescale: tokens.md-sys-typescale-values();

@mixin text($name) {
  font-size: map.get($typescale, '#{$name}-size');
  font-weight: map.get($typescale, '#{$name}-weight');
  letter-spacing: map.get($typescale, '#{$name}-tracking');
  line-height: map.get($typescale, '#{$name}-line-height');
}

.md-top-app-bar {
  position: sticky;
  top: 0;
  z-index: 10;
  box-sizing: border-box;
  width: 100%;
  height: var(--md-top-app-bar-height);
  overflow: hidden;
  background: #{theme.value('surface')};
  color: #{theme.value('on-surface')};
  display: flex;
  flex-direction: column;
  &--collapsible {
    // As an inline box, so that its margin does not collapse with the one of the content.
    display: inline-flex;
    vertical-align: top;
    margin-block-end: var(--md-top-app-bar-kept-space);
  }
  &--scrolled {
    background: #{theme.value('surface-container')};
  }
  &__row {
    display: flex;
    align-items: center;
    min-height: 64px;
    padding-inline: 4px;
    gap: 4px;
  }
  &__navigation,
  &__actions {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  &__heading {
    flex: 1;
    min-width: 0;
  }
  &__title {
    font-family: inherit;
    font-size: 22px;
    line-height: 28px;
    font-weight: 400;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__subtitle {
    @include text('label-medium');
    overflow: hidden;
    color: #{theme.value('on-surface-variant')};
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__hidden-title {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    overflow: hidden;
    clip-path: inset(50%);
  }
  &__search {
    flex: 1;
    min-width: 0;
    max-width: 720px;
    margin-inline: auto;
    padding-inline: 4px;
  }
  // Two classes on the bar, to win over the styles of the search bar in any order.
  &#{&}--search .search-container {
    --md-search-container-color: #{theme.value('surface-container')};
  }
  &#{&}--search#{&}--scrolled .search-container {
    --md-search-container-color: #{theme.value('surface-container-highest')};
  }
  &__spacer {
    flex: 1;
  }
  &__expanded-heading {
    flex: 0 1 auto;
    min-height: 0;
    width: 100%;
    padding: 0 16px 12px;
    box-sizing: border-box;
    margin-top: auto;
    overflow: hidden;
  }
  &__expanded-heading &__subtitle {
    @include text('label-large');
  }
  &--large &__expanded-heading &__subtitle,
  &--large-flexible &__expanded-heading &__subtitle {
    @include text('title-medium');
  }
  &__expanded-title {
    font-size: 24px;
    line-height: 32px;
  }
  &--large &__expanded-title {
    font-size: 28px;
    line-height: 36px;
  }
  &--medium-flexible &__expanded-title {
    @include text('headline-medium');
  }
  &--large-flexible &__expanded-title {
    @include text('display-small');
  }
  &--center-aligned &__row {
    display: grid;
    grid-template-columns: minmax(max-content, 1fr) minmax(0, auto) minmax(max-content, 1fr);
  }
  &--center-aligned &__heading {
    text-align: center;
  }
  &--center-aligned &__actions {
    justify-content: end;
  }
  &__navigation:empty + &__heading {
    margin-inline-start: 12px;
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: background-color 150ms;
  }
}
</style>
