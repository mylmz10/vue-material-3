# Toolbar

Toolbars hold frequent actions for the current page. A floating toolbar sits above the content, and a docked toolbar spans the bottom of the window.

## Example

<div class="md-doc-preview">
  <MdToolbar aria-label="Editing">
    <MdIconButton icon="undo" aria-label="Undo" />
    <MdIconButton icon="redo" aria-label="Redo" />
    <MdIconButton toggle selected icon="format_bold" aria-label="Bold" />
    <MdIconButton toggle icon="format_italic" aria-label="Italic" />
  </MdToolbar>
  <MdToolbar color="vibrant" aria-label="Message">
    <MdIconButton toggle selected icon="star" aria-label="Star" />
    <MdIconButton icon="archive" aria-label="Archive" />
    <MdIconButton icon="delete" aria-label="Delete" />
    <template #fab><MdFab icon="reply" aria-label="Reply" /></template>
  </MdToolbar>
</div>

## Import

```js
import { MdFab, MdIconButton, MdToolbar } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdFab, MdIconButton, MdToolbar } from 'vue-material-3';
</script>

<template>
  <MdToolbar class="message-toolbar" aria-label="Message">
    <MdIconButton toggle icon="star" aria-label="Star" />
    <MdIconButton icon="archive" aria-label="Archive" />
    <MdIconButton icon="delete" aria-label="Delete" />
    <template #fab>
      <MdFab icon="reply" aria-label="Reply" />
    </template>
  </MdToolbar>
</template>

<style>
/* The toolbar does not place itself. Keep it 16px from the window edges. */
.message-toolbar {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
}
</style>
```

### Docked

Docked toolbars take the full width. Their actions spread out in compact windows and gather in the center from 600px. Do not show one together with a navigation bar.

<div class="md-doc-preview" style="padding: 0">
  <MdToolbar variant="docked" aria-label="Page">
    <MdIconButton icon="arrow_back" aria-label="Back" />
    <MdIconButton icon="arrow_forward" aria-label="Forward" />
    <MdIconButton filled icon="add" aria-label="New tab" />
    <MdIconButton icon="tab" aria-label="Tabs" />
    <MdIconButton icon="more_vert" aria-label="More" />
  </MdToolbar>
</div>

```vue
<MdToolbar variant="docked" aria-label="Page">
  <MdIconButton icon="arrow_back" aria-label="Back" />
  <MdIconButton filled icon="add" aria-label="New tab" />
  <MdIconButton icon="more_vert" aria-label="More" />
</MdToolbar>
```

### Vertical

<div class="md-doc-preview">
  <MdToolbar v-for="color in ['standard', 'vibrant']" :key="color" :color="color" orientation="vertical" :aria-label="`Drawing, ${color}`">
    <MdIconButton toggle selected icon="edit" aria-label="Pen" />
    <MdIconButton toggle icon="ink_eraser" aria-label="Eraser" />
    <MdIconButton disabled icon="palette" aria-label="Color" />
    <template #fab><MdFab icon="check" aria-label="Done" /></template>
  </MdToolbar>
</div>

## API

### Props

| Prop          | Default        | Description                                                  |
| ------------- | -------------- | ------------------------------------------------------------ |
| `variant`     | `'floating'`   | `floating` or `docked`.                                      |
| `color`       | `'standard'`   | `standard`, or `vibrant` for more emphasis.                  |
| `orientation` | `'horizontal'` | `horizontal` or `vertical`. Docked toolbars stay horizontal. |

### Events

No events of its own. Handle the events of the controls inside.

### Slots

| Slot      | Description                                                                                                                |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `default` | Controls. Standard icon buttons and text buttons take the toolbar colors; filled, tonal, and outlined ones keep their own. |
| `fab`     | A `MdFab` next to a floating toolbar. It takes the matching color.                                                         |

### Accessibility

Name the toolbar with `aria-label`. Every control is a tab stop, and the arrow keys, Home, and End also move between them. Text fields and sliders keep the arrow keys for themselves.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-toolbar--floating).
