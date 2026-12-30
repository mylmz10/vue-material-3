# FAB

Floating action buttons represent the primary action on a screen.

## Example

<div class="md-doc-preview">
  <MdFab aria-label="Create" icon="add" size="small" />
  <MdFab aria-label="Create" icon="add" />
  <MdFab aria-label="Create" icon="add" size="large" />
  <MdBrandedFab aria-label="Book a taxi">
    <template #icon><MdIcon style="color: var(--md-sys-color-primary); font-size: inherit">local_taxi</MdIcon></template>
  </MdBrandedFab>
  <MdBrandedFab aria-label="Book a taxi" size="large">
    <template #icon><MdIcon style="color: var(--md-sys-color-primary); font-size: inherit">local_taxi</MdIcon></template>
  </MdBrandedFab>
  <MdFabExtended icon="add" label="Create" />
  <MdFab aria-label="Edit" icon="edit" color="primary" />
  <MdFab aria-label="Edit" icon="edit" color="secondary" />
  <MdFab aria-label="Edit" icon="edit" color="tertiary" />
  <MdFabExtended icon="edit" label="Compose" color="primary" />
</div>

## Extended FAB sizes

<div class="md-doc-preview">
  <MdFabExtended icon="edit" label="Small" color="primary" size="small" />
  <MdFabExtended icon="edit" label="Medium" color="primary" size="medium" />
  <MdFabExtended icon="edit" label="Large" color="primary" size="large" />
</div>

```vue
<MdFabExtended icon="edit" label="Compose" color="primary" size="medium" />
```

The sizes are 56, 80, and 96px high. Without `size`, the extended FAB keeps its original 56px layout with a smaller label.

## Import

```js
import { MdFab, MdBrandedFab, MdFabExtended, MdIcon } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdFab, MdBrandedFab, MdFabExtended, MdIcon } from 'vue-material-3';
</script>

<template>
  <MdFab aria-label="Create" icon="add" size="small" />
  <MdFab aria-label="Create" icon="add" />
  <MdFab aria-label="Create" icon="add" size="large" />

  <MdBrandedFab aria-label="Book a taxi">
    <template #icon>
      <MdIcon style="color: var(--md-sys-color-primary); font-size: inherit">local_taxi</MdIcon>
    </template>
  </MdBrandedFab>

  <MdFabExtended icon="add" label="Create" />
  <MdFabExtended icon="edit" label="Compose" color="primary" />
</template>
```

## API

### Props

| Prop                  | Default     | Description                                                              |
| --------------------- | ----------- | ------------------------------------------------------------------------ |
| `icon`                | `undefined` | Material Symbols icon name.                                              |
| `disabled`            | `false`     | Disable the action.                                                      |
| `color`               | `'surface'` | `surface`, `primary`, `secondary`, or `tertiary`. Not on `MdBrandedFab`. |
| `MdFab.size`          | `undefined` | `small`, omitted normal size, or `large`.                                |
| `MdBrandedFab.size`   | `'medium'`  | `medium` or `large`.                                                     |
| `MdFabExtended.label` | `undefined` | Visible action label.                                                    |
| `MdFabExtended.size`  | `undefined` | `small`, `medium`, or `large`. Omit for the original layout.             |

### Events

Use native `@click` to handle the action.

### Slots

`MdBrandedFab` provides an `icon` slot. The taxi icon in the example uses the primary color token, so it follows the selected palette. `MdFab` and `MdFabExtended` have no public slots.

### Sizes

- `MdFab` supports `small`, default, and `large` sizes through the `size` prop.
- `MdBrandedFab` supports default and `large` sizes through the `size` prop.
- `MdFabExtended` supports `small`, `medium`, and `large` sizes through the `size` prop.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-fab--fab).
