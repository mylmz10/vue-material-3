<template>
  <li class="md-list-group" :class="{ 'md-list-group--expanded': expanded }">
    <MdListItem
      tag="div"
      interactive
      :headline="headline"
      :supporting-text="supportingText"
      :trailing-text="trailingText"
      :icon="icon"
      :aria-expanded="expanded"
      :aria-controls="panelId"
      @click="expanded = !expanded"
    >
      <template v-if="$slots.start" #start><slot name="start" /></template>
      <template #end>
        <span class="md-list-group__indicator" aria-hidden="true"><MdIcon>keyboard_arrow_down</MdIcon></span>
      </template>
    </MdListItem>
    <div :id="panelId" class="md-list-group__panel" :inert="!expanded || undefined">
      <ul class="md-list-group__items" :aria-label="headline">
        <slot />
      </ul>
    </div>
  </li>
</template>

<script setup>
import { useId } from 'vue';
import MdIcon from '../icon/MdIcon.vue';
import MdListItem from './MdListItem.vue';

defineProps({
  headline: { type: String, required: true },
  supportingText: { type: String, default: undefined },
  trailingText: { type: [String, Number], default: undefined },
  icon: { type: String, default: undefined },
});
const expanded = defineModel('expanded', { type: Boolean, default: false });
const panelId = `md-list-group-${useId()}`;
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$theme: tokens.md-comp-list-expand-values(theme.dependencies());

.md-list-group {
  margin: 0;
  list-style: none;

  &__panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 250ms cubic-bezier(0.2, 0, 0, 1);
  }

  &--expanded > &__panel {
    grid-template-rows: 1fr;
  }

  &__items {
    min-block-size: 0;
    margin: 0;
    padding: 0;
    overflow: hidden;
    list-style: none;
  }

  &__indicator {
    display: grid;
    place-items: center;
    inline-size: 32px;
    block-size: 32px;
    margin-inline-start: 16px;
    border-radius: map.get($theme, trailing-icon-shape);
    background: map.get($theme, collapsed-list-item-trailing-icon-container-color);
    color: map.get($theme, collapsed-list-item-trailing-icon-icon-color);
    transition: rotate 250ms cubic-bezier(0.2, 0, 0, 1), background-color 250ms linear;
  }

  .md-list-item__end:has(> &__indicator) {
    display: flex;
    align-items: center;
  }

  &--expanded > .md-list-item &__indicator {
    rotate: 180deg;
    background: map.get($theme, expanded-list-item-trailing-icon-container-color);
    color: map.get($theme, expanded-list-item-trailing-icon-icon-color);
  }

  @media (prefers-reduced-motion: reduce) {
    &__panel,
    &__indicator {
      transition: none;
    }
  }
}
</style>
