<script setup>
import { ref } from 'vue';
const drawerOpen = ref(false);
const destination = ref('Library');
const lastAction = ref('');
const query = ref('');
const actions = [{ icon: 'search', label: 'Search library' }];
const destinations = ['Library', 'Reading list', 'Favorites'];
function chooseDestination(item) {
  destination.value = item;
  drawerOpen.value = false;
}
</script>

# Top App Bar

`MdTopAppBar` supports the baseline Material 3 `small`, `center-aligned`, `medium`, and `large` variants (64/64/112/152px), the Expressive `medium-flexible` and `large-flexible` variants, and a `search` variant.

## Example

<div class="md-doc-preview md-doc-preview--column">
  <div id="docs-app-bar-scroll" class="md-doc-preview__scroll">
    <MdTopAppBar :title="destination" navigation-icon="menu" navigation-label="Open library navigation" :actions="actions"
      variant="large" scroll-behavior="collapse" scroll-target="#docs-app-bar-scroll"
      @navigation="drawerOpen = true" @action="lastAction = $event.label" />
    <div class="md-doc-preview__scroll-content">Scroll this panel to collapse the app bar.</div>
  </div>
  <MdNavigationDrawer :opened="drawerOpen" modal aria-label="Library destinations" @change="drawerOpen = $event">
    <nav aria-label="Library">
      <MdList>
        <MdListItem v-for="item in destinations" :key="item" :headline="item" :selected="destination === item"
          :aria-current="destination === item ? 'page' : undefined" interactive @click="chooseDestination(item)" />
      </MdList>
      <MdTextButton label="Close menu" @click="drawerOpen = false" />
    </nav>
  </MdNavigationDrawer>
  <p v-if="lastAction" role="status">{{ lastAction }}</p>
</div>

## Flexible app bars

<div class="md-doc-preview md-doc-preview--column">
  <MdTopAppBar title="Lisbon" subtitle="12–16 May" navigation-icon="arrow_back" navigation-label="Back" :actions="actions" style="position: static" />
  <MdTopAppBar variant="medium-flexible" title="Lisbon" subtitle="12–16 May" navigation-icon="arrow_back" navigation-label="Back" :actions="actions" style="position: static" />
  <MdTopAppBar variant="large-flexible" centered title="Lisbon" subtitle="12–16 May" navigation-icon="arrow_back" navigation-label="Back" :actions="actions" style="position: static" />
</div>

```vue
<MdTopAppBar variant="large-flexible" centered title="Lisbon" subtitle="12–16 May" scroll-behavior="collapse" />
```

`medium-flexible` is 112px high and `large-flexible` 120px, or 136px and 152px with a `subtitle`. Both have a larger title than the baseline variants and collapse in the same way. `subtitle` and `centered` also work with the other variants, except `search`.

## Search app bar

<div class="md-doc-preview md-doc-preview--column">
  <MdTopAppBar variant="search" title="Mail" navigation-icon="menu" :actions="[{ icon: 'account_circle', label: 'Account' }]" style="position: static">
    <template #search><MdSearch v-model="query" placeholder="Search mail" aria-label="Search mail" trailing-icon="" /></template>
  </MdTopAppBar>
</div>

```vue
<MdTopAppBar variant="search" title="Mail" navigation-icon="menu">
  <template #search>
    <MdSearch v-model="query" placeholder="Search mail" aria-label="Search mail" trailing-icon="" />
  </template>
</MdTopAppBar>
```

Put a [search bar](/components/search) in the `search` slot. The app bar sets its colors, also while the page is scrolled. `title` is not visible in this variant; it stays available to screen readers as the page heading.

## Import

```js
import { MdTopAppBar, MdNavigationDrawer } from 'vue-material-3';
```

## Usage

```vue
<script setup>
import { ref } from 'vue';
import { MdTopAppBar, MdNavigationDrawer, MdTextButton } from 'vue-material-3';
const drawerOpen = ref(false);
</script>

<template>
  <MdTopAppBar title="Library" navigation-icon="menu" navigation-label="Open library navigation" @navigation="drawerOpen = true" />
  <MdNavigationDrawer :opened="drawerOpen" modal aria-label="Library destinations" @change="drawerOpen = $event">
    <nav aria-label="Library">
      <a href="/library">Library</a>
      <MdTextButton label="Close menu" @click="drawerOpen = false" />
    </nav>
  </MdNavigationDrawer>
</template>
```

## API

### Props

| Prop             | Default     | Description                                                                                     |
| ---------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `title`          | `''`        | Visible page title.                                                                             |
| `subtitle`       | `''`        | Second line below the title.                                                                    |
| `variant`        | `'small'`   | `small`, `center-aligned`, `medium`, `large`, `medium-flexible`, `large-flexible`, or `search`. |
| `centered`       | `false`     | Center the title and subtitle.                                                                  |
| `navigationIcon` | `''`        | Optional navigation action icon.                                                                |
| `actions`        | `[]`        | Objects with `icon`, accessible `label`, and optional `disabled`.                               |
| `scrollBehavior` | `'pinned'`  | `pinned` or `collapse`.                                                                         |
| `scrollTarget`   | `undefined` | Scroll element or selector; defaults to the window.                                             |

### Events

`navigation(event)` reports navigation activation; `action(action, index, event)` identifies the selected action.

### Slots

`navigation`, `title`, `subtitle`, and `actions` replace their respective regions. `search` holds the search bar of the `search` variant.

The title renders as an `h1`, truncates long text within available space, and remains available through its text/title attribute. Navigation and actions use non-submitting icon buttons. Every action requires a meaningful `label`; `navigationLabel` defaults to “Open navigation”. Actions accept `icon`, `label`, and `disabled`. The `action` event supplies `(action, index, event)`; `navigation` supplies the click event. The `title`, `navigation`, and `actions` slots replace their respective default content; name slotted icon controls yourself.

The bar is sticky at the top of its containing scroll area. `scrollBehavior="pinned"` (default) preserves its height and applies a surface fill when scrolled. `collapse` reduces medium and large bars, flexible ones included, to 64px as content scrolls. `scrollTarget` accepts a DOM element or selector; omitted, it observes the window. Set it to the containing scroll element when using an overflow panel. Dynamic targets are rebound and listeners are removed on unmount. Selector targets must exist when mounted or when the prop changes.

Reference: [Material app bars](https://m3.material.io/components/app-bars/overview).

## Storybook

Explore variants and controls in [Storybook](https://mylmz10.github.io/vue-material-3/storybook/?path=/story/components-topappbar--collapsing).
