<script setup>
import { ref } from 'vue';
const destination = ref(0);
const expanded = ref(false);
const modalOpen = ref(false);
const items = [
  { label: 'Home', icon: 'home' },
  { label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread messages' },
  { label: 'Settings', icon: 'settings' },
];
</script>

# Navigation Rail

`MdNavigationRail` implements the standard compact Material 3 rail: an 80px column for primary destinations on larger screens. Use the navigation bar instead on compact screens; the host application chooses its breakpoint. Use `variant="expressive"` to opt into the collapsed and expanded Expressive layouts.

## Example

<div class="md-doc-preview">
  <MdNavigationRail v-model="destination" :items="items" aria-label="Example navigation" />
  <p role="status">Selected destination: {{ items[destination].label }}</p>
</div>

## Expressive rail

<div class="md-doc-preview">
  <MdOutlinedButton :label="expanded ? 'Collapse rail' : 'Expand rail'" aria-controls="expressive-rail-example" :aria-expanded="expanded" @click="expanded = !expanded" />
  <MdNavigationRail id="expressive-rail-example" v-model="destination" variant="expressive" :expanded="expanded" :items="items" aria-label="Expressive navigation" />
</div>

Set `expanded` from the application layout or connect it to a menu button. Inline expansion preserves the destination buttons and their focus.

## Modal rail

<div class="md-doc-preview">
  <MdNavigationRail v-model="destination" v-model:expanded="modalOpen" variant="expressive" modal :items="items" aria-label="Modal navigation">
    <template #header="{ expanded }">
      <MdIconButton :icon="expanded ? 'menu_open' : 'menu'" :aria-label="expanded ? 'Close navigation' : 'Open navigation'" :aria-expanded="expanded" @click="modalOpen = !modalOpen" />
    </template>
  </MdNavigationRail>
</div>

```vue
<MdNavigationRail v-model="destination" v-model:expanded="open" variant="expressive" modal :items="items">
  <template #header="{ expanded }">
    <MdIconButton :icon="expanded ? 'menu_open' : 'menu'" :aria-label="expanded ? 'Close navigation' : 'Open navigation'" @click="open = !open" />
  </template>
</MdNavigationRail>
```

With `modal` the expanded rail opens over the page and the collapsed rail keeps its place, so the content does not move. Choosing a destination, pressing Escape, or clicking the scrim closes it, and focus returns to the button that opened it. The `header` and `footer` slots show in both rails.

On a narrow window add `hide-collapsed`, and open the rail from a menu button in the app bar. This replaces the navigation drawer in the Expressive design. Do not hide the component with CSS there, because that hides the modal rail too.

## Import

```js
import { MdNavigationRail } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdNavigationRail } from 'vue-material-3';
const destination = ref(0);
const items = [
  { label: 'Home', icon: 'home' },
  { label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread messages' },
];
</script>

<template>
  <MdNavigationRail v-model="destination" :items="items" aria-label="Primary navigation" />
</template>
```

## API

### Props

| Prop            | Default                | Description                                                           |
| --------------- | ---------------------- | --------------------------------------------------------------------- |
| `modelValue`    | `undefined`            | The selected item's `value`, or its index when items have no `value`. |
| `items`         | `[]`                   | Destination objects with label, icon, badge, and disabled state.      |
| `variant`       | `'baseline'`           | Use `'expressive'` for the wide rail layouts.                         |
| `expanded`      | `false`                | Show the horizontal layout in the Expressive variant.                 |
| `modal`         | `false`                | Open the expanded Expressive rail over the page.                      |
| `hideCollapsed` | `false`                | Leave out the collapsed rail beside a modal one.                      |
| `labels`        | `'all'`                | Show `all`, `selected`, or `none` of the visible labels.              |
| `ariaLabel`     | `'Primary navigation'` | Accessible navigation landmark name.                                  |

### Events

`update:expanded` reports that a modal rail closes; bind with `v-model:expanded`. `update:modelValue` requests a selection with the item's `value` or index. Ctrl, Cmd, Shift, or Alt with a click on a link opens it elsewhere and does not change the selection.

### Slots

`header` and `footer` hold optional controls or content. The `header` slot receives the current `expanded` state.

`modelValue` works as in `MdNavigationBar`. Selection is controlled: handle `update:modelValue` or use `v-model`. Items accept `value`, `to`, `href`, and `target` (see [Destinations and links](/components/navigation#destinations-and-links)), `label`, `icon`, `activeIcon`, `disabled`, `badge` (number/string, or `true` for a dot), and `badgeLabel` for an accessible badge description. Supply a meaningful label for every destination. `labels` accepts `all` (default), `selected`, or `none`; hidden labels remain accessible. `ariaLabel` names the navigation landmark.

Up/Down wrap through enabled destinations; Home/End focus the first/last. Moving focus does not change selection. Enter/Space activate the native button or link. Header and footer slots accommodate a menu button or FAB and additional content; provide accessible names on slotted controls.

Reference: [Material navigation rail](https://m3.material.io/components/navigation-rail/overview). The Expressive rail uses 96 px collapsed and 220 px expanded widths by default. Override `--md-navigation-rail-expanded-width` if destinations need more room. Set `--md-navigation-rail-container-color` to change the background in every rail layout.

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-navigationrail--standard).
