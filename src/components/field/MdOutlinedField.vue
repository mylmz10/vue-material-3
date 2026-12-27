<template>
  <MdField class="md-field--outlined" v-bind="$props">
    <template v-for="(_, slot) in $slots" v-slot:[slot]>
      <slot :name="slot"></slot>
    </template>
  </MdField>
</template>

<script setup>
import MdField from './MdField.vue';

defineProps({
  disabled: { type: Boolean },
  error: { type: Boolean },
  label: { type: String },
  inputId: { type: String },
  supportingTextId: { type: String },
  populated: { type: Boolean },
  required: { type: Boolean },
  focused: { type: Boolean },
});
</script>

<style lang="scss">
@use 'sass:map';
@use '../../styles/tokens';
@use '../../styles/theme/md-sys-color' as theme;

$theme: tokens.md-comp-outlined-text-field-values(theme.dependencies());

.md-field {
  position: relative;
  $this: &;

  &--outlined {
    --md-field-outline-color: #{theme.value('outline')};
    --md-field-label-color: #{theme.value('on-surface-variant')};
    --md-field-supporting-text-color: #{theme.value('on-surface-variant')};
    #{$this}__outline {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      border-radius: map.get($theme, container-shape);
      color: var(--md-field-outline-color, #{map.get($theme, outline-color)});
      pointer-events: none;
      --md-field-outline-width: #{map.get($theme, outline-width)};
    }

    #{$this}__outline::before {
      content: '';
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      border: solid var(--md-field-outline-width) var(--md-field-outline-color);
      border-radius: inherit;
    }

    #{$this}__outline-start,
    #{$this}__outline-end {
      align-self: stretch;
      border-top: solid var(--md-field-outline-width) var(--md-field-outline-color);
      box-sizing: border-box;
      height: auto;
      min-height: 100%;
      position: relative;
    }

    #{$this}__outline-start {
      border-inline-start: solid var(--md-field-outline-width) var(--md-field-outline-color);
      border-end-start-radius: map.get($theme, container-shape);
      border-start-start-radius: map.get($theme, container-shape);
      flex: 0 0 calc(var(--md-field-label-offset, 0px) + 6px);
      min-width: 6px;
    }

    #{$this}__outline-notch {
      align-items: flex-start;
      display: none;
      flex: 0 0 auto;
      padding: 0 4px;
    }

    #{$this}__outline-notch-label {
      color: inherit;
      font-size: map.get($theme, label-text-populated-size);
      line-height: map.get($theme, label-text-populated-line-height);
      font-family: map.get($theme, label-text-font);
      font-weight: map.get($theme, label-text-weight);
      letter-spacing: map.get($theme, label-text-tracking);
      width: min-content;
      max-width: 100%;
    }

    #{$this}__outline-end {
      border-inline-end: solid var(--md-field-outline-width) var(--md-field-outline-color);
      border-end-end-radius: map.get($theme, container-shape);
      border-start-end-radius: map.get($theme, container-shape);
      flex: 1 1 auto;
      min-width: 8px;
    }

    &#{$this}--focused,
    &#{$this}--populated {
      #{$this}__outline {
        align-items: flex-start;
        display: flex;
      }

      #{$this}__outline::before {
        border-top: none;
      }

      #{$this}__outline-start,
      #{$this}__outline-end {
        display: block;
      }

      #{$this}__outline-notch {
        display: flex;
      }
    }

    &#{$this}--focused {
      #{$this}__outline {
        --md-field-outline-color: #{theme.value('primary')};
        --md-field-outline-width: #{map.get($theme, focus-outline-width)};
      }
    }

    &#{$this}--error {
      .md-text-field__input {
        caret-color: #{theme.value('error')};
      }

      #{$this}__supporting-text {
        color: #{theme.value('error')};
      }

      #{$this}__middle {
        #{$this}__label {
          color: #{theme.value('error')};
        }
      }

      #{$this}__outline {
        --md-field-outline-color: #{theme.value('error')};
        --md-field-outline-width: #{map.get($theme, outline-width)};
      }
    }

    &#{$this}--error#{$this}--focused {
      #{$this}__outline {
        --md-field-outline-color: #{theme.value('error')};
        --md-field-outline-width: #{map.get($theme, focus-outline-width)};
      }
    }

    #{$this}__container {
      #{$this}__label {
        font-size: map.get($theme, label-text-size);
        line-height: map.get($theme, label-text-line-height);
        font-family: map.get($theme, label-text-font);
        font-weight: map.get($theme, label-text-weight);
        letter-spacing: map.get($theme, label-text-tracking);
        color: var(--md-field-label-color);
        inset-inline-start: calc(var(--md-field-label-offset, 0px) + 10px);
        padding-inline: 4px;
      }
    }

    #{$this}__supporting-text {
      color: var(--md-field-supporting-text-color);
      font-family: map.get($theme, supporting-text-font);
      line-height: map.get($theme, supporting-text-line-height);
      font-size: map.get($theme, supporting-text-size);
      font-weight: map.get($theme, supporting-text-weight);
      padding-top: 4px;
    }

    &#{$this}--focused {
      #{$this}__middle {
        #{$this}__label {
          color: #{theme.value('primary')};
        }
        #{$this}__content {
        }
      }
    }

    &#{$this}--error {
      #{$this}__supporting-text {
        color: #{theme.value('error')};
      }

      #{$this}__middle {
        #{$this}__label {
          color: #{theme.value('error')};
        }
      }
    }
  }
}
</style>
