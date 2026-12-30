<script setup>
import { ref } from 'vue';
const value = ref(40);
const start = ref(25);
const end = ref(75);
const sized = ref({ xsmall: 30, small: 40, medium: 50, large: 60, xlarge: 70 });
const price = ref({ valueStart: 20, valueEnd: 60 });
const balance = ref(20);
const volume = ref(60);
const level = ref(40);
</script>

# Slider

Sliders let users choose values from a range.

## Example

<div class="md-doc-preview md-doc-preview--column">
  <MdSlider aria-label="Volume" v-model="value" class="md-doc-preview__slider" :min="0" :max="100" labeled ticks :step="10" />
  <MdSlider class="md-doc-preview__slider" range :value-start="start" :value-end="end" @update:valueStart="start = $event" @update:valueEnd="end = $event" />
</div>

## Import

```js
import { MdSlider } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdSlider } from 'vue-material-3';
const value = ref(40);
const range = ref({ valueStart: 25, valueEnd: 75 });
</script>

<template>
  <MdSlider aria-label="Volume" v-model="value" :min="0" :max="100" />
  <MdSlider v-model="range" range aria-label-start="Minimum price" aria-label-end="Maximum price" />
</template>
```

For a range, `v-model` uses an object with `valueStart` and `valueEnd`:

```vue
<script setup>
import { ref } from 'vue';
import { MdSlider } from 'vue-material-3';
const range = ref({ valueStart: 25, valueEnd: 75 });
</script>

<template>
  <MdSlider range v-model="range" />
</template>
```

Each model endpoint takes precedence over its corresponding `value-start` or `value-end` prop. Missing model endpoints fall back to those props, then the minimum or maximum on initialization. Values are aligned to `step`, clamped to the bounds, and ordered from start to end.

### Sizes

`size` switches to the Material 3 Expressive slider: a bar-shaped handle that becomes thinner while it is pressed, between tracks of five heights. Without `size`, the slider keeps its thin track and round handle.

<div class="md-doc-preview md-doc-preview--column">
  <MdSlider v-for="(_, size) in sized" :key="size" v-model="sized[size]" class="md-doc-preview__slider" :size="size" :aria-label="size" />
  <MdSlider v-model="sized.small" class="md-doc-preview__slider" size="small" labeled ticks :step="10" aria-label="With ticks" />
  <MdSlider v-model="price" class="md-doc-preview__slider" size="medium" range aria-label-start="Minimum price" aria-label-end="Maximum price" />
  <MdSlider class="md-doc-preview__slider" size="small" :model-value="40" disabled aria-label="Disabled" />
</div>

```vue
<template>
  <MdSlider v-model="volume" size="medium" aria-label="Volume" />
</template>
```

### Centered

`centered` fills the track from the middle, for values that can go either way.

<div class="md-doc-preview md-doc-preview--column">
  <MdSlider v-model="balance" class="md-doc-preview__slider" centered :min="-50" :max="50" labeled aria-label="Balance" />
  <MdSlider v-model="balance" class="md-doc-preview__slider" centered size="small" :min="-50" :max="50" aria-label="Balance, small" />
</div>

```vue
<MdSlider v-model="balance" centered size="small" :min="-50" :max="50" aria-label="Balance" />
```

### Icon

From `medium` on, the track has room for an `icon`. The icon moves to the other side of the handle while the active track is too short for it.

<div class="md-doc-preview md-doc-preview--column">
  <MdSlider v-model="volume" class="md-doc-preview__slider" size="medium" icon="volume_up" aria-label="Volume" />
  <MdSlider v-model="volume" class="md-doc-preview__slider" size="xlarge" icon="light_mode" aria-label="Brightness" />
</div>

```vue
<MdSlider v-model="volume" size="medium" icon="volume_up" aria-label="Volume" />
```

The icon is decorative, so the slider still needs its own label. It is not shown with `range` or `centered`.

### Vertical

<div class="md-doc-preview">
  <MdSlider v-model="level" orientation="vertical" labeled aria-label="Level" />
  <MdSlider v-model="level" orientation="vertical" size="medium" icon="volume_up" aria-label="Level, medium" />
  <MdSlider v-model="balance" orientation="vertical" size="small" centered :min="-50" :max="50" aria-label="Level, centered" />
  <MdSlider v-model="price" orientation="vertical" size="small" range ticks :step="10" aria-label-start="Lowest level" aria-label-end="Highest level" />
</div>

```vue
<MdSlider v-model="level" orientation="vertical" size="medium" style="height: 240px" aria-label="Level" />
```

A vertical slider is 200px high unless you set a `height`. Its value grows from bottom to top, and its label appears on the left.

## API

### Props

| Prop                                 | Default        | Description                                                    |
| ------------------------------------ | -------------- | -------------------------------------------------------------- |
| `modelValue`                         | `undefined`    | Number, or `{ valueStart, valueEnd }` for a range.             |
| `min / max`                          | `0` / `100`    | Allowed bounds.                                                |
| `step`                               | `1`            | Value increment.                                               |
| `size`                               | `undefined`    | `xsmall`, `small`, `medium`, `large`, or `xlarge`.             |
| `orientation`                        | `'horizontal'` | `horizontal` or `vertical`.                                    |
| `centered`                           | `false`        | Fill the track from the middle. Ignored for a range.           |
| `icon`                               | `''`           | Icon inside the track, with a `size` of `medium` or more.      |
| `range / disabled / labeled / ticks` | `false`        | Range selection, disabled state, value labels, and tick marks. |
| `valueStart / valueEnd`              | `undefined`    | Fallback range endpoint values.                                |

### Events

`update:modelValue` reports a number or range object. `update:valueStart` and `update:valueEnd` report endpoints. `input`, `change`, `focus`, and `blur` report interaction.

### Slots

No public slots.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-slider--single).
