<script setup>
const items = [
  { label: 'Document', icon: 'description' },
  { label: 'Photo', icon: 'photo_camera' },
  { label: 'Folder', icon: 'folder' },
];
</script>

# FAB Menu

A FAB menu opens from a [FAB](/components/fab) to show two to six related actions.

## Example

<div class="md-doc-preview">
  <div style="box-sizing: border-box; display: flex; width: 100%; padding-top: 188px; justify-content: space-around">
    <MdFabMenu label="Create" :items="items" />
    <MdFabMenu label="Create" color="secondary" :items="items" />
    <MdFabMenu label="Create" color="tertiary" size="large" :items="items" />
  </div>
</div>

## Import

```js
import { MdFabMenu } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdFabMenu } from 'vue-material-3';

const items = [
  { label: 'Document', icon: 'description', value: 'document' },
  { label: 'Photo', icon: 'photo_camera', value: 'photo' },
  { label: 'Folder', icon: 'folder', value: 'folder' },
];
const onSelect = ({ value }) => {};
</script>

<template>
  <MdFabMenu class="create" label="Create" :items="items" @select="onSelect" />
</template>

<style>
.create {
  position: fixed;
  bottom: 16px;
  inset-inline-end: 16px;
}
</style>
```

The menu opens above the FAB, lined up with its trailing edge. It opens below when there is more room there.

## API

### Props

| Prop       | Default     | Description                                                         |
| ---------- | ----------- | ------------------------------------------------------------------- |
| `label`    | Required    | Accessible name of the button, such as "Create".                    |
| `items`    | `[]`        | Objects with `label`, `icon`, `value`, and `disabled`.              |
| `icon`     | `'add'`     | Material Symbols icon of the closed FAB.                            |
| `color`    | `'primary'` | `primary`, `secondary`, or `tertiary`.                              |
| `size`     | `'medium'`  | FAB size: `small`, `medium`, or `large`. The menu looks the same.   |
| `open`     | `false`     | Open state; bind with `v-model:open` or omit it for internal state. |
| `disabled` | `false`     | Disable the button.                                                 |

### Events

`select` reports the `label` and `value` of the chosen item. Without a `value`, the label is used. `update:open` reports menu changes.

### Slots

No public slots; supply the actions through `items`.

### Accessibility

Opening moves focus to the first item. Arrow keys, Home, and End move between items. Escape or a choice closes the menu and returns focus to the button.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-fab-menu--fab-menu).
