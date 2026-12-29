<script setup>
import { ref } from 'vue';
const range = ref('week');
const styles = ref(['bold']);
const ranges = [{ label: 'Day', value: 'day' }, { label: 'Week', value: 'week' }, { label: 'Month', value: 'month' }];
const formats = [
  { icon: 'format_bold', ariaLabel: 'Bold', value: 'bold' },
  { icon: 'format_italic', ariaLabel: 'Italic', value: 'italic' },
  { icon: 'format_underlined', ariaLabel: 'Underline', value: 'underline' },
];
</script>

# Button Group

Button groups arrange related buttons and let them react to each other. Connected groups replace [segmented buttons](/components/segmented-button) in Material 3 Expressive.

## Example

<div class="md-doc-preview">
  <MdButtonGroup v-model="range" variant="connected" color="tonal" required aria-label="Range" :items="ranges" />
  <MdButtonGroup v-model="styles" multiselect aria-label="Text style" :items="formats" />
</div>

## Import

```js
import { MdButtonGroup } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdButtonGroup } from 'vue-material-3';

const range = ref('week');
const items = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
];
</script>

<template>
  <MdButtonGroup v-model="range" variant="connected" color="tonal" required aria-label="Range" :items="items" />
</template>
```

### Variants

A `standard` group keeps space between its buttons, and a pressed button grows while its neighbors give way where the browser supports `calc-size()`. A `connected` group keeps a 2px gap, fills the width you give it, and rounds the selected button.

<div class="md-doc-preview">
  <MdButtonGroup v-for="color in ['filled', 'tonal', 'elevated', 'outlined']" :key="color" v-model="range" :color="color" :aria-label="color" :items="ranges" />
  <MdButtonGroup v-for="color in ['filled', 'tonal', 'elevated', 'outlined']" :key="color" v-model="range" variant="connected" :color="color" :aria-label="color" :items="ranges" />
</div>

### Sizes

<div class="md-doc-preview md-doc-preview--scroll">
  <MdButtonGroup v-for="size in ['xsmall', 'small', 'medium', 'large', 'xlarge']" :key="size" v-model="styles" multiselect variant="connected" shape="square" :size="size" :aria-label="size" :items="formats" />
</div>

### Actions

Put buttons in the default slot when they run actions instead of holding a selection. They take the size and shape of the group. [Icon buttons](/components/icon-button) work as well.

<div class="md-doc-preview">
  <MdButtonGroup aria-label="Trip" size="medium">
    <MdFilledButton label="Start" icon="play_arrow" />
    <MdFilledTonalButton label="Share" />
    <MdOutlinedButton label="Save" />
  </MdButtonGroup>
  <MdButtonGroup variant="connected" aria-label="Playback">
    <MdIconButton tonal icon="skip_previous" aria-label="Previous" />
    <MdIconButton tonal width="wide" icon="play_arrow" aria-label="Play" />
    <MdIconButton tonal icon="skip_next" aria-label="Next" />
  </MdButtonGroup>
</div>

```vue
<MdButtonGroup aria-label="Trip" size="medium">
  <MdFilledButton label="Start" icon="play_arrow" />
  <MdFilledTonalButton label="Share" />
  <MdOutlinedButton label="Save" />
</MdButtonGroup>

<MdButtonGroup variant="connected" aria-label="Playback">
  <MdIconButton tonal icon="skip_previous" aria-label="Previous" />
  <MdIconButton tonal width="wide" icon="play_arrow" aria-label="Play" />
  <MdIconButton tonal icon="skip_next" aria-label="Next" />
</MdButtonGroup>
```

## API

### Props

| Prop          | Default      | Description                                                                         |
| ------------- | ------------ | ----------------------------------------------------------------------------------- |
| `modelValue`  | `undefined`  | The selected item's `value`, or its index without one. An array with `multiselect`. |
| `items`       | `[]`         | Objects with `label`, `icon`, `ariaLabel`, `value`, and `disabled`.                 |
| `variant`     | `'standard'` | `standard` or `connected`.                                                          |
| `color`       | `'filled'`   | `filled`, `tonal`, `elevated`, or `outlined`. Applies to `items`.                   |
| `size`        | `'small'`    | `xsmall`, `small`, `medium`, `large`, or `xlarge`.                                  |
| `shape`       | `'round'`    | `round` or `square`.                                                                |
| `multiselect` | `false`      | Allow several selected buttons.                                                     |
| `required`    | `false`      | Keep at least one button selected.                                                  |
| `disabled`    | `false`      | Disable every button made from `items`.                                             |

### Events

`update:modelValue` reports a value (or index), `null` when the selection is cleared, or an array with `multiselect`.

### Slots

`default` replaces `items` with your own buttons.

### Accessibility

Give the group an `aria-label`, and give every item without a `label` an `ariaLabel`. Each button is a tab stop and reports its state with `aria-pressed`.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-button-group--connected).
