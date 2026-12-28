# Split Button

Split buttons pair one main action with a menu of related actions.

## Example

<div class="md-doc-preview">
  <MdSplitButton v-for="color in ['filled', 'tonal', 'elevated', 'outlined']" :key="color" :color="color" icon="send" label="Send" menu-label="More send options">
    <template #menu>
      <MdMenuItem icon="schedule_send" label="Schedule" />
      <MdMenuItem icon="draft" label="Save draft" />
    </template>
  </MdSplitButton>
</div>

## Import

```js
import { MdMenuItem, MdSplitButton } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdMenuItem, MdSplitButton } from 'vue-material-3';

const send = () => {};
const onSelect = ({ value }) => {};
</script>

<template>
  <MdSplitButton icon="send" label="Send" menu-label="More send options" @click="send" @select="onSelect">
    <template #menu>
      <MdMenuItem icon="schedule_send" label="Schedule" value="schedule" />
      <MdMenuItem icon="draft" label="Save draft" value="draft" />
    </template>
  </MdSplitButton>
</template>
```

### Sizes

<div class="md-doc-preview md-doc-preview--fit">
  <MdSplitButton v-for="size in ['xsmall', 'small', 'medium', 'large', 'xlarge']" :key="size" :size="size" icon="edit" label="Edit">
    <template #menu>
      <MdMenuItem label="Duplicate" />
      <MdMenuItem label="Move" />
    </template>
  </MdSplitButton>
</div>

## API

### Props

| Prop                              | Default          | Description                                                       |
| --------------------------------- | ---------------- | ----------------------------------------------------------------- |
| `label / icon`                    | `undefined`      | Text and leading Material Symbols icon of the main action.        |
| `color`                           | `'filled'`       | `filled`, `tonal`, `elevated`, or `outlined`.                     |
| `size`                            | `'small'`        | `xsmall`, `small`, `medium`, `large`, or `xlarge`.                |
| `open`                            | `false`          | Open state of the menu; bind with `v-model:open` or omit it.      |
| `menuLabel`                       | `'More options'` | Accessible name of the menu button. Describe what the menu holds. |
| `disabled`                        | `false`          | Disable both halves.                                              |
| `menuDisabled`                    | `false`          | Disable only the menu button.                                     |
| `href / target / download / type` | See Button       | Passed to the main action.                                        |

### Events

`click` reports the main action. `select` reports the `label` and `value` of the chosen menu item. `update:open` reports menu changes.

### Slots

| Slot      | Description                                        |
| --------- | -------------------------------------------------- |
| `default` | Main action label when `label` is not provided.    |
| `icon`    | Custom leading icon. Overrides `icon`.             |
| `menu`    | `MdMenuItem` and `MdSubMenu` children of the menu. |

### Accessibility

Each half is its own tab stop. The menu button opens with Enter, Space, or an arrow key, and focus returns to it when the menu closes.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-split-button--split-button).
