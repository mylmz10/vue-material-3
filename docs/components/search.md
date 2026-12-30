<script setup>
import { ref } from 'vue';
const search = ref('');
const trip = ref('');
const open = ref(false);
const trips = [
  { headline: 'Lisbon', supportingText: '12–16 May', icon: 'history' },
  { headline: 'Istanbul', supportingText: '3–9 June', icon: 'history' },
  { headline: 'Tokyo', supportingText: 'Saved place', icon: 'star' },
];
const matches = (text) => trips.filter(({ headline }) => headline.toLowerCase().includes(text.trim().toLowerCase()));
</script>

# Search

Search fields help users enter queries and filter content.

## Example

<div class="md-doc-preview">
  <MdSearch v-model="search" placeholder="Search trips" />
</div>

## Search view

<div class="md-doc-preview">
  <MdSearchView v-model="trip" v-model:open="open" placeholder="Search trips" aria-label="Search trips">
    <template #default="{ query, close }">
      <MdList>
        <MdListItem v-for="item in matches(query)" :key="item.headline" v-bind="item" interactive @click="trip = item.headline; close()" />
        <MdListItem v-if="!matches(query).length" headline="No trips found" icon="search_off" />
      </MdList>
    </template>
  </MdSearchView>
</div>

```vue
<script setup>
import { ref } from 'vue';
import { MdSearchView, MdList, MdListItem } from 'vue-material-3';
const query = ref('');
const results = ref([]);
</script>

<template>
  <MdSearchView v-model="query" placeholder="Search trips" aria-label="Search trips" @search="load">
    <template #default="{ close }">
      <MdList>
        <MdListItem v-for="item in results" :key="item.id" :headline="item.name" :to="item.path" @click="close" />
      </MdList>
    </template>
  </MdSearchView>
</template>
```

`MdSearchView` is a search bar that opens a surface for suggestions, history, or results. On a window narrower than 600px it fills the screen, with a back button in place of the search icon. On a wider one it is docked below the bar. Set `layout` to `docked` or `full-screen` to use one of them everywhere.

The view opens on a click, while typing, and with the Down arrow. Moving the keyboard focus to the bar does not open it. Down and Up move through the links and buttons in the view, and Escape closes it. Enter emits `search` and leaves the view open, so that it can show the results. Your application filters the results; show a message when there are none.

## Import

```js
import { MdSearch, MdSearchView } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdSearch } from 'vue-material-3';
const query = ref('');
</script>

<template>
  <MdSearch v-model="query" placeholder="Search trips" />
</template>
```

## API

### Props

| Prop                  | Default          | Description                                              |
| --------------------- | ---------------- | -------------------------------------------------------- |
| `modelValue`          | `''`             | Search text; bind with `v-model`.                        |
| `placeholder`         | `'Search...'`    | Placeholder text.                                        |
| `disabled / readonly` | `false`          | Prevent editing.                                         |
| `showAvatar`          | `false`          | Display the avatar slot.                                 |
| `supportingText`      | `''`             | Extra text beside the input.                             |
| `twoLine`             | `false`          | Show the supporting text below the input.                |
| `trailingIcon`        | `'mic'`          | Trailing action icon. Empty shows only the clear button. |
| `trailingLabel`       | `'Voice search'` | Accessible label of the voice-search action.             |
| `leadingIcon`         | `'search'`       | Leading action icon.                                     |
| `searchLabel`         | `'Search'`       | Accessible label of the leading search action.           |

`MdSearchView` takes `modelValue`, `placeholder`, `disabled`, `showAvatar`, `searchLabel`, `trailingIcon` (empty by default), and `trailingLabel` too, and:

| Prop        | Default  | Description                                         |
| ----------- | -------- | --------------------------------------------------- |
| `open`      | `false`  | Whether the view is open; bind with `v-model:open`. |
| `layout`    | `'auto'` | `auto`, `docked`, or `full-screen`.                 |
| `backLabel` | `'Back'` | Accessible label of the back button.                |

`aria-label` names the input and the view.

### Events

`update:modelValue(text)` reports edits; `searchClick` reports search-icon activation; `trailingClick` reports `close` or the trailing icon name. `MdSearchView` emits `update:modelValue`, `update:open`, `trailingClick`, and `search(text)` when Enter is pressed.

### Slots

`avatar` supplies avatar content; `trailing` receives `{ icon, dirty }`. The `default` slot of `MdSearchView` holds the results and receives `{ query, close }`; its `avatar` slot shows only in the bar.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-search--search).
