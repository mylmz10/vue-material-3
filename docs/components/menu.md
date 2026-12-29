<script setup>
import { ref } from 'vue';
const open = ref(false);
const sort = ref('name');
</script>

# Menu

Menus display a list of actions from a temporary surface.

## Example

<div class="md-doc-preview md-doc-preview__menu-anchor">
  <MdMenu v-model="open">
    <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
      <MdFilledButton label="Open menu" @click="onClick" @keydown="onKeydown" :aria-expanded="ariaExpanded" :aria-haspopup="ariaHaspopup" />
    </template>
    <MdMenuItem label="Profile" icon="person" />
    <MdSubMenu label="Share" icon="share">
      <MdMenuItem label="Copy link" icon="link" />
      <MdMenuItem label="Email" icon="mail" />
    </MdSubMenu>
    <MdMenuItem label="Archive" icon="archive" />
    <MdMenuItem label="Delete" icon="delete" disabled />
  </MdMenu>
</div>

## Expressive menu

<div class="md-doc-preview md-doc-preview__menu-anchor">
  <MdMenu v-for="color in ['standard', 'vibrant']" :key="color" variant="expressive" :color="color">
    <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
      <MdFilledTonalButton :label="color === 'vibrant' ? 'Vibrant' : 'Standard'" @click="onClick" @keydown="onKeydown" :aria-expanded="ariaExpanded" :aria-haspopup="ariaHaspopup" />
    </template>
    <MdMenuGroup label="Sort by">
      <MdMenuItem label="Name" icon="sort_by_alpha" :selected="sort === 'name'" @select="sort = 'name'" />
      <MdMenuItem label="Date" icon="calendar_today" :selected="sort === 'date'" @select="sort = 'date'" />
    </MdMenuGroup>
    <MdMenuGroup>
      <MdSubMenu label="Share" icon="share">
        <MdMenuItem label="Copy link" icon="link" />
        <MdMenuItem label="Email" icon="mail" />
      </MdSubMenu>
      <MdMenuItem label="Delete" icon="delete" disabled />
    </MdMenuGroup>
  </MdMenu>
</div>

```vue
<MdMenu variant="expressive" color="vibrant">
  <template #activator="{ onClick, onKeydown }">
    <MdFilledButton label="Options" @click="onClick" @keydown="onKeydown" />
  </template>
  <MdMenuGroup label="Sort by">
    <MdMenuItem label="Name" selected />
    <MdMenuItem label="Date" />
  </MdMenuGroup>
  <MdMenuGroup>
    <MdMenuItem label="Delete" icon="delete" />
  </MdMenuGroup>
</MdMenu>
```

`variant="expressive"` gives the menu rounder corners and inset items, in `standard` or `vibrant` colors. Submenus follow the menu they belong to. `MdMenuGroup` splits the items into separate surfaces and can name them with a `label`. Once a menu has a group, put all of its items in groups. In the baseline menu, a line separates the groups.

## Import

```js
import { MdMenu, MdMenuGroup, MdMenuItem, MdSubMenu } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdMenu, MdMenuItem, MdSubMenu, MdFilledButton } from 'vue-material-3';
const open = ref(false);
</script>

<template>
  <MdMenu v-model="open">
    <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
      <MdFilledButton label="Open menu" @click="onClick" @keydown="onKeydown" :aria-expanded="ariaExpanded" :aria-haspopup="ariaHaspopup" />
    </template>
    <MdMenuItem label="Profile" icon="person" />
  </MdMenu>
</template>
```

## API

### Props

| Prop                                                  | Default      | Description                                                                                             |
| ----------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------- |
| `modelValue`                                          | `undefined`  | Open state; bind with `v-model` or omit for internal state.                                             |
| `closeOnOutsideClick / closeOnSelect / closeOnEscape` | `true`       | Automatic dismissal behavior.                                                                           |
| `focusFirstItemOnOpen / restoreFocusOnClose`          | `true`       | Focus management.                                                                                       |
| `align`                                               | `'start'`    | The activator edge the menu lines up with: `start` or `end`.                                            |
| `side`                                                | `'bottom'`   | Preferred side of the activator: `bottom` or `top`. The menu flips when it only fits on the other side. |
| `variant`                                             | `'baseline'` | `baseline` or `expressive`. Submenus inherit it.                                                        |
| `color`                                               | `'standard'` | `standard` or `vibrant`, in the expressive variant.                                                     |
| `MdMenuGroup.label`                                   | `''`         | Visible and accessible name of a group.                                                                 |
| `MdMenuItem.label`                                    | `''`         | Visible action label.                                                                                   |
| `MdMenuItem.disabled / selected / keepOpen`           | `false`      | Item state and dismissal override.                                                                      |

### Events

`MdMenu` emits `update:modelValue`, `open`, `close`, and `select`. `MdMenuItem` emits `click` and `select` for activation. `MdSubMenu` emits `update:modelValue`, `open`, and `close`.

### Slots

`default` holds menu items or groups, and the one of `MdMenuGroup` holds its items. `activator` receives `onClick`, `onKeydown`, `open`, `close`, `toggle`, `ariaExpanded`, and `ariaHaspopup`. Items support `default`, `start`, and `end`; submenus support `trigger` and `default`.

### Accessibility

Submenu triggers identify their popup as a menu and expose its expanded state. `aria-controls` references the actual nested menu content through a stable ID. Standalone menus can set `content-id` when an external control needs the same relationship.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-menu--menu).
