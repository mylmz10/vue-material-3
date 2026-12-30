<script setup>
import { ref } from 'vue';
const selected = ref('Inbox');
const folders = [
  { headline: 'Inbox', supportingText: '3 new messages', icon: 'inbox', trailingText: '3' },
  { headline: 'Starred', supportingText: 'Messages to come back to', icon: 'star' },
  { headline: 'Sent', supportingText: 'Last sent yesterday', icon: 'send' },
];
const expanded = ref(true);
const mails = ref([
  { id: 1, headline: 'Ada', supportingText: 'Lunch on Friday?' },
  { id: 2, headline: 'Grace', supportingText: 'The slides are ready' },
  { id: 3, headline: 'Linus', supportingText: 'Review, please' },
]);
const remove = (id) => (mails.value = mails.value.filter((mail) => mail.id !== id));
const stops = ref(['Lisbon', 'Porto', 'Madrid', 'Barcelona']);
const move = ({ from, to }) => stops.value.splice(to, 0, ...stops.value.splice(from, 1));
</script>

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

## Segmented list

<div class="md-doc-preview md-doc-preview--column">
  <MdList variant="segmented">
    <MdListItem v-for="folder in folders" :key="folder.headline" v-bind="folder" interactive :selected="selected === folder.headline" :aria-pressed="selected === folder.headline" @click="selected = folder.headline" />
  </MdList>
</div>

```vue
<MdList variant="segmented">
  <MdListItem interactive selected headline="Inbox" icon="inbox" />
  <MdListItem interactive headline="Starred" icon="star" />
</MdList>
```

`variant="segmented"` is the Expressive list. Each item is a surface of its own with a small gap to the next one, and its corners become rounder when it is hovered, focused, pressed, or selected. Place the list on a container color, such as `surface-container`, because the items use the `surface` color. Set `--md-list-item-container-color` on the list to change that. The gaps replace dividers.

## Expandable items

<div class="md-doc-preview md-doc-preview--column">
  <MdList variant="segmented">
    <MdListItem interactive headline="Inbox" icon="inbox" />
    <MdListGroup v-model:expanded="expanded" headline="Labels" icon="label">
      <MdListItem interactive headline="Work" icon="work" />
      <MdListItem interactive headline="Travel" icon="flight" />
    </MdListGroup>
    <MdListItem interactive headline="Trash" icon="delete" />
  </MdList>
</div>

```vue
<MdListGroup v-model:expanded="expanded" headline="Labels" icon="label">
  <MdListItem interactive headline="Work" icon="work" />
  <MdListItem interactive headline="Travel" icon="flight" />
</MdListGroup>
```

`MdListGroup` is an item that shows and hides the items inside it. It works in both list variants and also without `v-model:expanded`.

## Swipe actions

<div class="md-doc-preview md-doc-preview--column">
  <MdList variant="segmented">
    <MdListSwipeItem v-for="mail in mails" :key="mail.id" :actions-label="`Actions for ${mail.headline}`">
      <MdListItem interactive :headline="mail.headline" :supporting-text="mail.supportingText" icon="mail" />
      <template #actions="{ close }">
        <MdIconButton tonal icon="archive" :aria-label="`Archive ${mail.headline}`" @click="close" />
        <MdIconButton filled icon="delete" :aria-label="`Delete ${mail.headline}`" @click="remove(mail.id)" />
      </template>
    </MdListSwipeItem>
  </MdList>
</div>

```vue
<MdListSwipeItem v-for="mail in mails" :key="mail.id" :actions-label="`Actions for ${mail.sender}`">
  <MdListItem interactive :headline="mail.sender" />
  <template #actions="{ close }">
    <MdIconButton tonal icon="archive" :aria-label="`Archive ${mail.sender}`" @click="close" />
    <MdIconButton filled icon="delete" :aria-label="`Delete ${mail.sender}`" @click="remove(mail)" />
  </template>
</MdListSwipeItem>
```

Swipe the item towards its start, or drag it with a mouse, to uncover the actions. They also appear when they receive keyboard focus. A press on the item or anywhere else puts them away. Because a swipe is easy to miss, offer the same actions in another place too, such as a menu or the page that the item opens. Bind `v-model:revealed` to show them from your own control.

## Reordering

<div class="md-doc-preview md-doc-preview--column">
  <MdList variant="segmented" @reorder="move">
    <MdListItem v-for="stop in stops" :key="stop" :headline="stop" icon="location_on">
      <template #end><MdListDragHandle :label="`Move ${stop}`" /></template>
    </MdListItem>
  </MdList>
</div>

```vue
<script setup>
import { ref } from 'vue';
import { MdList, MdListDragHandle, MdListItem } from 'vue-material-3';
const stops = ref(['Lisbon', 'Porto', 'Madrid']);
const move = ({ from, to }) => stops.value.splice(to, 0, ...stops.value.splice(from, 1));
</script>

<template>
  <MdList variant="segmented" @reorder="move">
    <MdListItem v-for="stop in stops" :key="stop" :headline="stop">
      <template #end><MdListDragHandle :label="`Move ${stop}`" /></template>
    </MdListItem>
  </MdList>
</template>
```

Put an `MdListDragHandle` in the `end` or `start` slot of every item that can move, and change the order of your data when the list emits `reorder`. `from` and `to` count only the items with a handle. A handle moves an item of the list itself, or a whole `MdListGroup`, and not an item inside a group. Drag the handle with a pointer, or focus it and press the Up and Down arrows. Escape cancels a drag. The list scrolls while an item is held near its edge.

Every item needs a `key` of its own that is not its index. Set `move-message` on the list to translate what a screen reader hears after a move with the keyboard.

## Import

```js
import { MdList, MdListItem, MdListDivider, MdListDragHandle, MdListGroup, MdListSwipeItem } from 'vue-material-3';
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

| Prop                                                          | Default               | Description                                                   |
| ------------------------------------------------------------- | --------------------- | ------------------------------------------------------------- |
| `MdList.variant`                                              | `'baseline'`          | `baseline` or `segmented`.                                    |
| `MdListItem.headline / supportingText`                        | `undefined`           | Primary and supporting row text.                              |
| `MdListItem.icon / trailingText`                              | `undefined`           | Leading icon and trailing text.                               |
| `MdListItem.interactive`                                      | `false`               | Enable keyboard activation.                                   |
| `MdListItem.selected`                                         | `false`               | Selected row styling. On a link it also sets `aria-current`.  |
| `MdListItem.to / href / target`                               | `undefined`           | Make the row a link. `to` is a Vue Router location.           |
| `MdList.moveMessage`                                          | `Moved to position …` | Function of `(position, total)` for the message after a move. |
| `MdListGroup.expanded`                                        | `false`               | Show the items; bind with `v-model:expanded`.                 |
| `MdListGroup.headline / supportingText / trailingText / icon` | `undefined`           | Content of the row that opens the group.                      |
| `MdListSwipeItem.revealed`                                    | `false`               | Show the actions; bind with `v-model:revealed`.               |
| `MdListSwipeItem.actionsLabel`                                | `'Item actions'`      | Accessible name of the actions.                               |
| `MdListDragHandle.label`                                      | `'Reorder'`           | Accessible name of the handle. Name the item in it.           |

### Events

`MdListItem` emits `click` when an interactive row is activated. `MdList` emits `reorder` with `{ from, to }`. `MdListGroup` emits `update:expanded`, and `MdListSwipeItem` emits `update:revealed`.

### Slots

`MdList.default` holds rows. `MdListItem` supports `default`, `start`, `end`, and `supporting-text`. `MdListGroup` takes its items in `default` and has a `start` slot. `MdListSwipeItem` takes one `MdListItem` in `default`, and `actions` receives `{ close }`. `MdListDivider` and `MdListDragHandle` have no slots.

### Behavior

`MdList` grows with its rows. Set a height or `max-height` on the list, or put it in a scrolling container, when it should scroll. Lists inside `MdMenu` stay capped at 280px. Set `--md-list-container-color` on the list to change its background, for example to `transparent` inside a sheet.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-list--list).
