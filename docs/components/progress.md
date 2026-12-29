<script setup>
import { ref } from 'vue';
const progress = ref(40);
</script>

# Progress

Progress indicators communicate that a process is underway. For waits of up to five seconds without a known end, Material 3 Expressive recommends the [loading indicator](/components/loading-indicator).

## Example

<div class="md-doc-preview md-doc-preview--column">
  <MdLinearProgressIndicator :value="40" />
  <MdCircularProgressIndicator aria-label="Loading" :value="40" />
  <MdLinearProgressIndicator indeterminate />
  <MdCircularProgressIndicator aria-label="Loading" indeterminate />
</div>

## Import

```js
import { MdLinearProgressIndicator, MdCircularProgressIndicator } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdLinearProgressIndicator, MdCircularProgressIndicator } from 'vue-material-3';
</script>

<template>
  <MdLinearProgressIndicator :value="40" />
  <MdCircularProgressIndicator aria-label="Loading" indeterminate />
</template>
```

### Wavy and thick

`wavy` draws the active part as a traveling wave, which flattens near both ends. `thick` doubles the thickness to 8px. Both use the rounded Material 3 Expressive shape, with a gap between the active part and the track. Without them, the indicators keep their plain look.

<div class="md-doc-preview md-doc-preview--column">
  <MdSlider v-model="progress" class="md-doc-preview__slider" size="xsmall" aria-label="Progress of the examples" />
  <MdLinearProgressIndicator wavy :value="progress" />
  <MdLinearProgressIndicator wavy thick :value="progress" />
  <MdLinearProgressIndicator thick :value="progress" />
  <MdLinearProgressIndicator wavy indeterminate />
  <div class="md-doc-preview__row">
    <MdCircularProgressIndicator aria-label="Loading" wavy :value="progress" />
    <MdCircularProgressIndicator aria-label="Loading" wavy thick :value="progress" />
    <MdCircularProgressIndicator aria-label="Loading" thick :value="progress" />
    <MdCircularProgressIndicator aria-label="Loading" wavy indeterminate />
  </div>
</div>

```vue
<template>
  <MdLinearProgressIndicator wavy thick :value="40" />
  <MdCircularProgressIndicator aria-label="Loading" wavy indeterminate />
</template>
```

## API

### Props

| Prop                                  | Default      | Description                                                  |
| ------------------------------------- | ------------ | ------------------------------------------------------------ |
| `value`                               | `0`          | String or number clamped to the 0–100 range.                 |
| `indeterminate`                       | `false`      | Show activity without a known completion value.              |
| `wavy`                                | `false`      | Draw the active part as a wave.                              |
| `thick`                               | `false`      | Use 8px in place of 4px.                                     |
| `MdLinearProgressIndicator.ariaLabel` | `'Progress'` | Accessible name; use `aria-label` on the circular indicator. |

### Events

No component events.

### Slots

No public slots.

### Determinate endpoint

Determinate linear indicators include a 4px, primary-colored stop marker to identify the end of low-contrast tracks. It merges into the active bar at completion and follows the inline direction in RTL layouts. Indeterminate and circular indicators do not use a stop marker.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-progress-indicators--linear-progress-indicator).
