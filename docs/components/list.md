# List

Lists display related rows of content and actions.

## Example

<div class="md-doc-preview">
  <MdList class="md-doc-preview__surface">
    <MdListItem headline="Wi-Fi" icon="wifi" trailing-text="On" />
    <MdListItem headline="Bluetooth" icon="bluetooth" trailing-text="Off" />
    <MdListDivider />
    <MdListItem headline="Notifications" supporting-text="Manage app notifications" icon="notifications" />
  </MdList>
</div>

## Import

```js
import { MdList, MdListItem, MdListDivider } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { MdList, MdListItem, MdListDivider } from 'vue-material-3';
</script>

<template>
  <MdList>
    <MdListItem headline="Wi-Fi" icon="wifi" trailing-text="On" />
    <MdListDivider />
    <MdListItem headline="Notifications" icon="notifications" />
  </MdList>
</template>
```

For a row that performs an action, add `interactive` so it can be reached and activated with the keyboard.

```vue
<MdListItem interactive headline="Notifications" @click="$emit('open-notifications')" />
```

For a row that opens a page, set `to` or `href`. The whole row becomes a real link, and controls in the `end` slot stay separately clickable.

```vue
<MdListItem headline="Inbox" icon="inbox" to="/inbox" />
```

## API

### Props

| Prop                                   | Default     | Description                                                  |
| -------------------------------------- | ----------- | ------------------------------------------------------------ |
| `MdListItem.headline / supportingText` | `undefined` | Primary and supporting row text.                             |
| `MdListItem.icon / trailingText`       | `undefined` | Leading icon and trailing text.                              |
| `MdListItem.interactive`               | `false`     | Enable keyboard activation.                                  |
| `MdListItem.selected`                  | `false`     | Selected row styling. On a link it also sets `aria-current`. |
| `MdListItem.to / href / target`        | `undefined` | Make the row a link. `to` is a Vue Router location.          |

### Events

`MdListItem` emits `click` when an interactive row is activated.

### Slots

`MdList.default` holds rows. `MdListItem` supports `default`, `start`, `end`, and `supporting-text`. `MdListDivider` has no slots.

### Behavior

`MdList` grows with its rows. Set a height or `max-height` on the list, or put it in a scrolling container, when it should scroll. Lists inside `MdMenu` stay capped at 280px. Set `--md-list-container-color` on the list to change its background, for example to `transparent` inside a sheet.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-list--list).
