<template>
  <div class="md-date-picker-header" :class="`md-date-picker-header--${variant}`">
    <template v-if="variant === 'docked'">
      <div class="md-date-picker-header__group">
        <MdIconButton icon="chevron_left" type="button" :disabled="!canPrevMonth" :aria-label="text.previousMonth" @click="$emit('prev-month')" />
        <button type="button" class="md-date-picker-header__value" :class="{ 'md-date-picker-header__value--disabled': viewMode === 'years' }" @click="$emit('toggle-months')">
          <span>{{ monthLabel }}</span>
          <MdIcon>arrow_drop_down</MdIcon>
        </button>
        <MdIconButton icon="chevron_right" type="button" :disabled="!canNextMonth" :aria-label="text.nextMonth" @click="$emit('next-month')" />
      </div>

      <div class="md-date-picker-header__group">
        <MdIconButton icon="chevron_left" type="button" :disabled="!canPrevYear" :aria-label="text.previousYear" @click="$emit('prev-year')" />
        <button type="button" class="md-date-picker-header__value" :class="{ 'md-date-picker-header__value--disabled': viewMode === 'months' }" @click="$emit('toggle-years')">
          <span>{{ year }}</span>
          <MdIcon>arrow_drop_down</MdIcon>
        </button>
        <MdIconButton icon="chevron_right" type="button" :disabled="!canNextYear" :aria-label="text.nextYear" @click="$emit('next-year')" />
      </div>
    </template>

    <template v-else>
      <button
        type="button"
        class="md-date-picker-header__value md-date-picker-header__value--combined"
        :class="{ 'md-date-picker-header__value--active': viewMode === 'years' }"
        @click="$emit('toggle-years')"
      >
        <span>{{ combinedMonthYearLabel }}</span>
        <MdIcon>{{ viewMode === 'years' ? 'arrow_drop_up' : 'arrow_drop_down' }}</MdIcon>
      </button>
      <div v-if="viewMode !== 'years'" class="md-date-picker-header__group md-date-picker-header__group--trailing">
        <MdIconButton icon="chevron_left" type="button" :disabled="!canPrevMonth" :aria-label="text.previousMonth" @click="$emit('prev-month')" />
        <MdIconButton icon="chevron_right" type="button" :disabled="!canNextMonth" :aria-label="text.nextMonth" @click="$emit('next-month')" />
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import MdIconButton from '../icon-button/MdIconButton.vue';
import MdIcon from '../icon/MdIcon.vue';
import { DATE_PICKER_LABELS } from './datePickerLabels';
import { formatMonthLabel, getCombinedMonthYearLabel } from './datePickerUtils';

const props = defineProps({
  canNextMonth: {
    type: Boolean,
    default: true,
  },
  canNextYear: {
    type: Boolean,
    default: true,
  },
  canPrevMonth: {
    type: Boolean,
    default: true,
  },
  canPrevYear: {
    type: Boolean,
    default: true,
  },
  // Replaces any of the fixed texts, for example `{ selectDate: 'Tarih seçin' }`.
  labels: {
    type: Object,
    default: () => ({}),
  },
  locale: {
    type: String,
    default: 'en-US',
  },
  month: {
    type: Number,
    required: true,
  },
  variant: {
    type: String,
    default: 'modal',
  },
  viewMode: {
    type: String,
    default: 'day',
  },
  year: {
    type: Number,
    required: true,
  },
});

defineEmits(['next-month', 'next-year', 'prev-month', 'prev-year', 'toggle-months', 'toggle-years']);

const text = computed(() => ({ ...DATE_PICKER_LABELS, ...props.labels }));
const monthLabel = computed(() => formatMonthLabel(props.year, props.month, props.locale, { short: props.variant === 'docked' }));
const combinedMonthYearLabel = computed(() => getCombinedMonthYearLabel(props.year, props.month, props.locale));
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;
@use '../../styles/focus/focus-ring' as focus;

$docked-theme: tokens.md-comp-date-picker-docked-values(theme.dependencies());
$modal-theme: tokens.md-comp-date-picker-modal-values(theme.dependencies());

.md-date-picker-header {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px 12px;

  // Previous and next follow the reading direction.
  .md-icon-button:dir(rtl) .md-icon {
    transform: scaleX(-1);
  }

  &--docked {
    gap: 12px;
  }

  &__group,
  &__modal-center {
    align-items: center;
    display: flex;
    gap: 8px;
  }

  &__group {
    flex: 1;
    justify-content: space-between;
  }

  &__group--trailing {
    flex: 0 0 auto;
    justify-content: flex-end;
  }

  &__modal-center {
    flex: 1;
    justify-content: center;
  }

  &__value {
    align-items: center;
    background: transparent;
    border: none;
    border-radius: var(--menu-button-container-shape, #{map.get($docked-theme, menu-button-container-shape)});
    color: var(--menu-button-label-text-color, #{map.get($docked-theme, menu-button-label-text-color)});
    cursor: pointer;
    display: inline-flex;
    font-family: var(--menu-button-label-text-font, #{map.get($docked-theme, menu-button-label-text-font)});
    font-size: var(--menu-button-label-text-size, #{map.get($docked-theme, menu-button-label-text-size)});
    font-weight: var(--menu-button-label-text-weight, #{map.get($docked-theme, menu-button-label-text-weight)});
    gap: 4px;
    isolation: isolate;
    min-height: var(--menu-button-container-height, #{map.get($docked-theme, menu-button-container-height)});
    padding: 0 12px;
    position: relative;
    transition: background-color 150ms ease, color 150ms ease;

    &::before {
      background-color: var(--menu-button-hover-state-layer-color, #{map.get($docked-theme, menu-button-hover-state-layer-color)});
      border-radius: inherit;
      content: '';
      inset: 0;
      opacity: 0;
      pointer-events: none;
      position: absolute;
      transition: opacity 150ms ease;
      z-index: -1;
    }

    &:hover,
    &:focus-visible {
      &::before {
        opacity: var(--menu-button-hover-state-layer-opacity, #{map.get($docked-theme, menu-button-hover-state-layer-opacity)});
      }
    }

    &:focus-visible {
      @include focus.ring;
    }

    &:focus-visible::before {
      background-color: var(--menu-button-focus-state-layer-color, #{map.get($docked-theme, menu-button-focus-state-layer-color)});
      opacity: var(--menu-button-focus-state-layer-opacity, #{map.get($docked-theme, menu-button-focus-state-layer-opacity)});
    }

    &--active {
      &::before {
        opacity: var(--menu-button-focus-state-layer-opacity, #{map.get($docked-theme, menu-button-focus-state-layer-opacity)});
      }
    }

    &--disabled {
      opacity: var(--menu-button-disabled-label-text-opacity, #{map.get($docked-theme, menu-button-disabled-label-text-opacity)});
    }
  }

  &--modal {
    align-items: center;
    gap: 8px;
    min-height: var(--date-grid-row-height, #{map.get($docked-theme, date-container-height)});
    padding-block: 4px;
    padding-inline: 24px 8px;

    .md-date-picker-header__value {
      color: var(--modal-menu-button-label-text-color, #{map.get($modal-theme, weekdays-label-text-color)});
      min-height: var(--menu-button-container-height, #{map.get($docked-theme, menu-button-container-height)});
    }

    .md-date-picker-header__value--combined {
      justify-content: flex-start;
      padding-inline-start: 16px;
      padding-inline-end: 8px;
    }

    .md-date-picker-header__group--trailing {
      gap: 0;
    }

    .md-icon-button {
      height: var(--date-grid-row-height, #{map.get($docked-theme, date-container-height)});
      margin: 0;
      width: var(--date-grid-column-width, #{map.get($docked-theme, date-container-width)});
    }
  }
}
</style>
