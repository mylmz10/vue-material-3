<script setup>
import { ref } from 'vue';
const activeNav = ref(0);
const flexibleNav = ref(0);
const drawerOpen = ref(false);
const flexibleItems = [
  { label: 'Home', icon: 'home' },
  { label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread messages' },
  { label: 'Saved', icon: 'bookmark' },
  { label: 'Profile', icon: 'person' },
];
const navItems = [
  { label: 'Flights', activeIcon: 'flight' },
  { label: 'Trips', activeIcon: 'luggage' },
  { label: 'Explore', activeIcon: 'explore' },
];
</script>

# Navigation

Navigation components help users move between top-level destinations.

## Example

<div class="md-doc-preview md-doc-preview--column">
  <div class="md-doc-preview__nav">
    <MdNavigationBar v-model="activeNav" :items="navItems" />
  </div>
  <div class="md-doc-preview__drawer">
    <MdNavigationDrawer opened>
      <MdList>
        <MdListItem headline="Inbox" icon="inbox" selected />
        <MdListItem headline="Starred" icon="star" />
        <MdListItem headline="Sent" icon="send" />
      </MdList>
    </MdNavigationDrawer>
  </div>
  <div class="md-doc-preview__surface">
    <MdNavigationTab label="Flights" active-icon="flight" selected />
  </div>
</div>

<div class="md-doc-preview">
  <MdFilledButton label="Open modal drawer" @click="drawerOpen = true" />
  <MdNavigationDrawer v-model="drawerOpen" modal aria-label="Example destinations">
    <nav><MdTextButton label="Close drawer" @click="drawerOpen = false" /></nav>
  </MdNavigationDrawer>
</div>

## Flexible navigation bar

<div class="md-doc-preview md-doc-preview--column">
  <MdNavigationBar v-model="flexibleNav" variant="expressive" item-layout="vertical" :items="flexibleItems" aria-label="Vertical items" />
  <MdNavigationBar v-model="flexibleNav" variant="expressive" item-layout="horizontal" :items="flexibleItems" aria-label="Horizontal items" />
</div>

```vue
<MdNavigationBar v-model="activeIndex" variant="expressive" :items="items" />
```

`variant="expressive"` is the shorter Expressive bar: 64px instead of 80px. By default it puts the icon and the label side by side once the bar itself is at least 600px wide, and stacks them below that. Set `item-layout` to `vertical` or `horizontal` to keep one layout. Horizontal items need room, so keep their labels short and do not force that layout on phones.

## Import

```js
import { MdNavigationBar, MdNavigationDrawer, MdNavigationTab } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdNavigationBar, MdNavigationDrawer, MdNavigationTab } from 'vue-material-3';
const activeIndex = ref(0);
const items = [
  { label: 'Home', activeIcon: 'home' },
  { label: 'Inbox', activeIcon: 'mail' },
];
</script>

<template>
  <MdNavigationBar v-model="activeIndex" :items="items" />
</template>
```

## API

### Props

| Prop                                                                        | Default                | Description                                                           |
| --------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------- |
| `MdNavigationBar.items`                                                     | `[]`                   | Destinations; see [Destinations and links](#destinations-and-links).  |
| `MdNavigationBar.modelValue`                                                | `undefined`            | The selected item's `value`, or its index when items have no `value`. |
| `MdNavigationBar.ariaLabel`                                                 | `'Primary navigation'` | Accessible name of the `<nav>` landmark.                              |
| `MdNavigationBar.variant`                                                   | `'baseline'`           | `'expressive'` for the shorter, flexible bar.                         |
| `MdNavigationBar.itemLayout`                                                | `'auto'`               | `auto`, `vertical`, or `horizontal`, in the Expressive variant.       |
| `MdNavigationDrawer.modelValue`                                             | `undefined`            | Drawer visibility; bind with `v-model`.                               |
| `MdNavigationDrawer.opened`                                                 | `undefined`            | Older form of `modelValue`, paired with `@change`.                    |
| `MdNavigationDrawer.modal`                                                  | `false`                | Enable native modal isolation.                                        |
| `MdNavigationTab.label / activeIcon`                                        | `undefined`            | Destination name and icon.                                            |
| `MdNavigationTab.selected`                                                  | `false`                | Mark the current destination.                                         |
| `MdNavigationTab.icon / badge / badgeLabel / disabled / to / href / target` | `undefined`            | Same meaning as in a destination object.                              |

### Events

`MdNavigationBar` emits `update:modelValue` with the item's `value` or index. `MdNavigationDrawer` emits `update:modelValue(false)` and `change(false)` on dismissal. `MdNavigationTab` accepts native `@click`.

### Slots

`MdNavigationDrawer.default` supplies its contents. The bar and tab have no public slots.

### Destinations and links

A destination accepts `label`, `icon`, `activeIcon`, `value`, `badge` (a number or text, or `true` for a dot), `badgeLabel`, `disabled`, `to`, `href`, and `target`.

A destination with `to` or `href` renders as a real link, so it can be opened in a new tab and copied. `to` takes a Vue Router location and uses the `RouterLink` your application registers. Without Vue Router, a text `to` becomes a plain link.

```vue
<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { MdNavigationBar } from 'vue-material-3';

const route = useRoute();
const current = computed(() => route.name);
const items = [
  { label: 'Home', icon: 'home', value: 'home', to: { name: 'home' } },
  { label: 'Inbox', icon: 'mail', value: 'inbox', to: { name: 'inbox' }, badge: 3, badgeLabel: '3 unread messages' },
];
</script>

<template>
  <MdNavigationBar :model-value="current" :items="items" />
</template>
```

The selected destination always follows `modelValue`. Take it from the current route, as above, so that browser Back also updates it. [`MdNavigationRail`](/components/navigation-rail) accepts the same objects, and [`MdListItem`](/components/list) accepts `to`, `href`, and `target` as props.

### Modal drawer

```vue
<script setup>
import { ref } from 'vue';
import { MdFilledButton, MdNavigationDrawer, MdTextButton } from 'vue-material-3';
const drawerOpen = ref(false);
</script>

<template>
  <MdFilledButton label="Open drawer" @click="drawerOpen = true" />
  <MdNavigationDrawer v-model="drawerOpen" modal aria-label="Main navigation">
    <nav aria-label="Destinations">
      <MdTextButton label="Close drawer" @click="drawerOpen = false" />
    </nav>
  </MdNavigationDrawer>
</template>
```

Modal drawers use the shared native dialog behavior: focus enters the drawer, Tab stays inside, Escape or the scrim closes it, and focus returns to the launcher. The default accessible name is “Navigation”; provide `aria-label` or `aria-labelledby` when a more specific name is needed. Use links or buttons for keyboard-operable destinations. Closing retains slot components and their state. Changing the `modal` variant replaces the root and remounts slot content. Standard drawers remain nonmodal.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-navigationbar--navigation-bar).
