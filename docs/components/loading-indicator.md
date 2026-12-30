# Loading Indicator

A loading indicator changes shape while content loads. Use it for waits of up to five seconds without a known end, and a [progress indicator](/components/progress) for longer or measurable ones.

## Example

<div class="md-doc-preview">
  <MdLoadingIndicator />
  <MdLoadingIndicator contained />
  <MdLoadingIndicator :size="96" />
  <MdLoadingIndicator contained :size="96" />
</div>

## Import

```js
import { MdLoadingIndicator } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdLoadingIndicator } from 'vue-material-3';
</script>

<template>
  <MdLoadingIndicator v-if="loading" aria-label="Loading messages" />
</template>
```

Set `contained` when the indicator sits over other content, such as during pull to refresh.

## API

### Props

| Prop        | Default     | Description                                                            |
| ----------- | ----------- | ---------------------------------------------------------------------- |
| `contained` | `false`     | Draw the shape on a round container.                                   |
| `size`      | `48`        | Side of the container in px, from 24 to 240. The shape scales with it. |
| `ariaLabel` | `'Loading'` | Accessible name. Say what is loading.                                  |

### Events

No component events.

### Slots

No public slots.

### Reduced motion

When the system asks for less motion, the shape stays still and fades slowly instead.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-loading-indicator--loading-indicator).
