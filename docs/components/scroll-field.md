<script setup>
import { ref } from 'vue';
const minutes = ref(7);
const temperature = ref(107);
const year = ref(2026);
const hours = ref(1);
const rest = ref(30);
const editing = ref(false);
const heat = ref('Medium');
</script>

# Scroll Field

Scroll fields pick a value from a short list, mostly numbers such as a duration, a distance, or a temperature. For a time of day, use a [time picker](/components/time-picker).

## Example

<div class="md-doc-preview">
  <MdScrollField v-model="minutes" loop :digits="2" aria-label="Minutes" />
  <MdScrollField v-model="temperature" size="medium" :min="60" :max="120" aria-label="Temperature" />
  <MdScrollField v-model="year" size="large" :min="1990" :max="2030" aria-label="Year" />
</div>

## Import

```js
import { MdScrollField } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdScrollField } from 'vue-material-3';

const minutes = ref(7);
</script>

<template>
  <MdScrollField v-model="minutes" loop :max="59" :digits="2" aria-label="Minutes" />
</template>
```

Numbers from `min` to `max` are the values, unless you pass `items`. Give the model an initial value: without one, the first value shows but the model stays `undefined` until someone changes it. Keep lists short, or use a larger `step`, so that no value is far away.

### Text input

Material asks for a way to type the value. Enter or Space on the field already opens a text input. Add a button for everyone else, and bind it with `v-model:editing`.

<div class="md-doc-preview">
  <MdScrollField v-model="hours" v-model:editing="editing" :max="23" :digits="2" aria-label="Hours" />
  <MdScrollField v-model="rest" v-model:editing="editing" loop :digits="2" aria-label="Minutes" />
  <MdIconButton :icon="editing ? 'unfold_more' : 'keyboard'" :aria-label="editing ? 'Switch to scrolling' : 'Switch to text input'" @click="editing = !editing" />
</div>

```vue
<template>
  <MdScrollField v-model="hours" v-model:editing="editing" :max="23" :digits="2" aria-label="Hours" />
  <MdScrollField v-model="minutes" v-model:editing="editing" loop :digits="2" aria-label="Minutes" />
  <MdIconButton :icon="editing ? 'unfold_more' : 'keyboard'" :aria-label="editing ? 'Switch to scrolling' : 'Switch to text input'" @click="editing = !editing" />
</template>
```

### Other values

`items` takes strings, numbers, or objects with `value` and `label`. Typed text completes to the first match.

<div class="md-doc-preview">
  <MdScrollField v-model="heat" size="large" :items="['Low', 'Medium', 'High']" aria-label="Heat" />
  <MdScrollField disabled :model-value="12" aria-label="Disabled" />
</div>

### Custom size

Set `width` and `height` with CSS to fill a larger layout. A height that cuts off the outer values shows that there are more.

<div class="md-doc-preview">
  <MdScrollField v-model="rest" loop :digits="2" style="width: 100%; height: 200px" aria-label="Seconds" />
</div>

## API

### Props

| Prop         | Default     | Description                                                                                  |
| ------------ | ----------- | -------------------------------------------------------------------------------------------- |
| `modelValue` | `undefined` | Selected value; bind with `v-model`.                                                         |
| `min / max`  | `0 / 59`    | First and last number.                                                                       |
| `step`       | `1`         | Distance between numbers.                                                                    |
| `digits`     | `0`         | Pad numbers with zeros to this length.                                                       |
| `items`      | `undefined` | Values to use instead of the number range.                                                   |
| `loop`       | `false`     | Continue with the first value after the last one.                                            |
| `size`       | `'small'`   | `small` for one or two digits, `medium` for three, `large` for four.                         |
| `editing`    | `false`     | Show the text input; bind with `v-model:editing` or omit it.                                 |
| `disabled`   | `false`     | Disable the field.                                                                           |
| `ariaLabel`  | `undefined` | Accessible name. Always set it, and show a visible label when fields track different values. |

### Events

`update:modelValue` reports a value once it comes to rest in the center, or once typed text is accepted. `update:editing` reports the text input opening and closing.

### Slots

No public slots.

### Accessibility

The field is a listbox with one tab stop. Up and Down select the value above or below, and Home and End the first and last one. Enter or Space opens the text input, where Enter accepts the text and Escape drops it. A text that matches no value is marked as invalid on Enter and dropped when focus leaves.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-scroll-field--scroll-field).
