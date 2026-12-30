<script setup>
import { reactive } from 'vue';
import * as components from '../../src/main.js';
const {
  MdFilledButton,
  MdFilledTonalButton,
  MdOutlinedButton,
  MdTextButton,
  MdElevatedButton,
  MdIconButton,
  MdFab,
  MdFabExtended,
  MdBrandedFab,
  MdCheckbox,
  MdRadio,
  MdSwitch,
  MdSlider,
  MdChipSet,
  MdFilterChip,
  MdInputChip,
  MdTabs,
  MdPrimaryTab,
  MdSecondaryTab,
  MdNavigationBar,
  MdNavigationRail,
  MdSegmentedButtonSet,
  MdList,
  MdListDragHandle,
  MdListGroup,
  MdListSwipeItem,
  MdListItem,
  MdCard,
  MdBadge,
  MdDivider,
  MdFilledTextField,
  MdOutlinedTextField,
  MdLinearProgressIndicator,
  MdMenu,
  MdMenuItem,
  MdSubMenu,
  MdDatePicker,
  MdTimePicker,
  MdDialog,
  MdSideSheet,
  MdBottomSheet,
  MdSearch,
  MdSearchView,
  MdTopAppBar,
  MdOutlinedSelect,
  MdFilledSelect,
  MdSelectOption,
  MdSnackbar,
  MdSplitButton,
  MdButtonGroup,
  MdFabMenu,
  MdToolbar,
  MdLoadingIndicator,
  MdScrollField,
  MdTooltip,
} = components;
const state = reactive({
  tab: 0,
  bar: 0,
  rail: 0,
  segment: 0,
  minutes: 7,
  unit: 'Low',
  date: '2026-10-15',
  time: '10:30',
  dialog: false,
  fullScreen: false,
  railOpen: false,
  group: true,
  revealed: false,
  archived: 0,
  stops: ['Lisbon', 'Porto', 'Madrid', 'Seville'],
  searchOpen: false,
  searchShown: true,
  searchText: '',
  timeOpen: false,
  dateOpen: false,
  sheet: false,
  bottomSheet: false,
  snackbar: false,
  cardDisabled: false,
  slider: 30,
  range: { valueStart: 20, valueEnd: 60 },
});
window.fixture = { state };
const move = ({ from, to }) => state.stops.splice(to, 0, ...state.stops.splice(from, 1));
const destinations = [
  { label: 'Home', icon: 'home', activeIcon: 'home' },
  { label: 'Search', icon: 'search', activeIcon: 'search' },
];
</script>
<template>
  <main>
    <section id="buttons" class="mirror">
      <MdFilledButton label="Filled" icon="add" /><MdFilledTonalButton label="Tonal" /><MdOutlinedButton label="Outlined" /><MdTextButton label="Text" /><MdElevatedButton label="Elevated" />
    </section>
    <section id="button-sizes" class="mirror">
      <MdFilledButton size="medium" shape="square" label="Medium" icon="add" /><MdFilledTonalButton toggle selected label="Toggled" /><MdOutlinedButton toggle label="Not toggled" />
    </section>
    <section id="split" class="mirror">
      <MdSplitButton v-for="color in ['filled', 'outlined']" :key="color" :color="color" icon="send" label="Send"
        ><template #menu><MdMenuItem label="Schedule" /></template
      ></MdSplitButton>
    </section>
    <section id="button-group" class="mirror">
      <MdButtonGroup variant="connected" :model-value="0" :items="[{ label: 'Day' }, { label: 'Whole week' }, { label: 'Month' }]" /><MdButtonGroup :items="[{ label: 'One' }, { label: 'Two' }]" />
    </section>
    <section id="icon-buttons" class="mirror">
      <MdIconButton icon="star" aria-label="Standard" /><MdIconButton filled icon="star" aria-label="Filled" /><MdIconButton tonal icon="star" aria-label="Tonal" />
      <MdIconButton outlined icon="star" aria-label="Outlined" />
      <MdIconButton filled size="medium" shape="square" icon="edit" aria-label="Edit" /><MdIconButton outlined toggle selected width="wide" icon="star" aria-label="Star" />
    </section>
    <section id="fabs" class="mirror">
      <MdFab icon="add" aria-label="Add" /><MdFabExtended icon="add" label="Create" /><MdFabExtended icon="add" label="Medium" size="medium" /><MdBrandedFab icon="add" label="Branded" />
    </section>
    <section id="fab-menu" class="mirror" style="text-align: end">
      <MdFabMenu
        label="New"
        size="large"
        :items="[
          { label: 'Document', icon: 'description' },
          { label: 'Photo', icon: 'photo_camera' },
        ]"
      />
    </section>
    <section id="toolbar" class="mirror">
      <MdToolbar v-for="variant in ['floating', 'docked']" :key="variant" :variant="variant" color="vibrant" :aria-label="variant">
        <MdTooltip text="Star"><MdIconButton toggle selected icon="star" aria-label="Star" /></MdTooltip><MdIconButton icon="delete" aria-label="Delete" /><MdTextButton label="Archive" />
        <template #fab><MdFab icon="add" aria-label="Reply" /></template>
      </MdToolbar>
    </section>
    <section id="selection" class="mirror">
      <MdCheckbox :model-value="true" aria-label="Checked" /><MdCheckbox aria-label="Unchecked" /><MdRadio name="r" value="a" checked aria-label="A" />
      <MdSwitch :model-value="true" aria-label="On" /><MdSwitch aria-label="Off" /><MdSwitch :model-value="true" icon aria-label="With icon" />
    </section>
    <section id="scroll-field" class="mirror">
      <MdScrollField v-model="state.minutes" loop :digits="2" aria-label="Minutes" /><MdScrollField v-model="state.unit" size="large" :items="['Low', 'Medium', 'High']" aria-label="Level" />
    </section>
    <section id="slider"><MdSlider v-model="state.slider" labeled :step="10" aria-label="Volume" /></section>
    <section id="slider-sized" class="mirror"><MdSlider v-model="state.slider" size="medium" aria-label="Sized volume" /></section>
    <section id="slider-variants" class="mirror">
      <MdSlider v-model="state.slider" size="large" icon="volume_up" aria-label="With icon" /><MdSlider v-model="state.slider" centered size="small" aria-label="Centered" />
    </section>
    <section id="slider-vertical"><MdSlider v-model="state.slider" orientation="vertical" size="small" labeled aria-label="Vertical" /></section>
    <section id="range"><MdSlider range v-model="state.range" aria-label="Price" /></section>
    <section id="chips" class="mirror">
      <MdFilterChip selected label="Selected" /><MdChipSet><MdFilterChip label="Other" /><MdInputChip label="Input" removable /></MdChipSet>
    </section>
    <section id="tabs" class="mirror">
      <MdTabs v-model="state.tab"><MdPrimaryTab label="One" /><MdPrimaryTab label="Second tab" /></MdTabs>
      <MdTabs><MdSecondaryTab label="One" icon="star" /><MdSecondaryTab label="Second tab" /></MdTabs>
    </section>
    <section id="bar" class="mirror"><MdNavigationBar v-model="state.bar" :items="destinations" /></section>
    <section id="bar-expressive" class="mirror">
      <MdNavigationBar v-for="layout in ['vertical', 'horizontal']" :key="layout" v-model="state.bar" variant="expressive" :item-layout="layout" :items="destinations" :aria-label="layout" />
    </section>
    <section id="rail" class="mirror"><MdNavigationRail v-model="state.rail" :items="destinations" /></section>
    <section id="rail-modal" class="mirror">
      <MdNavigationRail v-model="state.rail" v-model:expanded="state.railOpen" variant="expressive" modal :items="destinations" aria-label="Modal rail">
        <template #header="{ expanded }"><MdIconButton icon="menu" :aria-label="expanded ? 'Close rail' : 'Open rail'" @click="state.railOpen = !state.railOpen" /></template>
      </MdNavigationRail>
    </section>
    <section id="segmented" class="mirror">
      <MdSegmentedButtonSet v-model="state.segment" :items="[{ label: 'Day' }, { label: 'Whole week' }]" />
    </section>
    <section id="list" class="mirror">
      <MdList><MdListItem interactive headline="Inbox" supporting-text="Three new" icon="inbox" trailing-text="3" selected /><MdListItem interactive headline="Sent" icon="send" /></MdList>
      <MdList variant="segmented"
        ><MdListItem interactive headline="Inbox" icon="inbox" trailing-text="3" selected /><MdListItem interactive headline="Sent" icon="send" /><MdListItem href="#help" headline="Help" icon="help"
      /></MdList>
    </section>
    <section id="list-behaviors" class="mirror">
      <MdList variant="segmented"
        ><MdListGroup v-model:expanded="state.group" headline="Labels" icon="label"><MdListItem interactive headline="Work" /><MdListItem interactive headline="Travel" /></MdListGroup
        ><MdListSwipeItem v-model:revealed="state.revealed"
          ><MdListItem interactive headline="Mail" /><template #actions><MdIconButton tonal icon="archive" aria-label="Archive" @click="state.archived++" /></template></MdListSwipeItem
      ></MdList>
      <MdList id="stops" @reorder="move"
        ><MdListItem v-for="stop in state.stops" :key="stop" :headline="stop"
          ><template #end><MdListDragHandle :label="`Move ${stop}`" /></template></MdListItem
      ></MdList>
    </section>
    <section id="card" class="mirror"><MdCard type="outlined" interactive :disabled="state.cardDisabled" header-title="Card">Body</MdCard></section>
    <section id="misc" class="mirror" style="position: relative; height: 40px"><MdBadge absolute value="3" /><MdDivider vertical /></section>
    <section id="progress" class="mirror"><MdLinearProgressIndicator :value="40" /><MdLinearProgressIndicator wavy :value="40" /><MdLoadingIndicator /></section>
    <section id="fields" class="mirror"><MdOutlinedTextField model-value="Ada" label="Outlined" /><MdFilledTextField model-value="Ada" label="Filled" /><MdOutlinedTextField label="Empty" /></section>
    <section id="search" class="mirror"><MdSearch model-value="Tea" show-avatar supporting-text="Mail" /></section>
    <section id="search-view" class="mirror">
      <MdSearchView v-if="state.searchShown" v-model="state.searchText" v-model:open="state.searchOpen" aria-label="Search trips">
        <template #default="{ close }"
          ><MdList><MdListItem v-for="name in ['Lisbon', 'Tokyo']" :key="name" interactive :headline="name" @click="(state.searchText = name), close()" /></MdList
        ></template>
      </MdSearchView>
    </section>
    <section id="app-bar" class="mirror"><MdTopAppBar title="Title" navigation-icon="menu" :actions="[{ label: 'More', icon: 'more_vert' }]" /></section>
    <section id="app-bar-flexible" class="mirror">
      <MdTopAppBar variant="large-flexible" title="Lisbon" subtitle="May" navigation-icon="arrow_back" :actions="[{ label: 'More', icon: 'more_vert' }]" />
      <MdTopAppBar variant="search" navigation-icon="menu"
        ><template #search><MdSearch aria-label="Search mail" /></template
      ></MdTopAppBar>
    </section>
    <section id="app-bar-collapse" tabindex="-1" style="height: 300px; overflow: auto">
      <MdTopAppBar variant="large-flexible" title="Lisbon" subtitle="May" scroll-behavior="collapse" scroll-target="#app-bar-collapse" />
      <p style="height: 900px; margin: 16px">Content</p>
    </section>
    <section id="select" class="mirror">
      <MdOutlinedSelect label="Size" value="s"><MdSelectOption value="s">Small</MdSelectOption></MdOutlinedSelect>
      <MdFilledSelect label="Size" value="s"><MdSelectOption value="s">Small</MdSelectOption></MdFilledSelect>
    </section>
    <section id="menu">
      <MdMenu>
        <template #activator="{ onClick, onKeydown }"><button id="menu-open" @click="onClick" @keydown="onKeydown">Menu</button></template>
        <MdMenuItem label="First" /><MdSubMenu label="More"><MdMenuItem label="Nested" /></MdSubMenu>
      </MdMenu>
    </section>
    <section id="date"><MdDatePicker v-model="state.date" variant="docked" /></section>
    <MdTimePicker v-model="state.time" v-model:open="state.timeOpen" />
    <MdDatePicker v-model="state.date" v-model:open="state.dateOpen" />
    <MdSideSheet v-model="state.sheet" modal headline="Filters">Body</MdSideSheet>
    <MdBottomSheet v-model="state.bottomSheet" modal headline="Share">Body</MdBottomSheet>
    <MdSnackbar v-model="state.snackbar" text="Saved" action-text="Undo" />
    <MdDialog v-model="state.dialog" aria-label="Plain dialog"><template #header>Dialog</template>Body</MdDialog>
    <MdDialog v-model="state.fullScreen" full-screen="compact"
      ><template #header>New event</template><input id="event-title" aria-label="Title" />
      <p style="height: 1500px">Body</p>
      <template #action><MdTextButton id="event-save" label="Save" /></template
    ></MdDialog>
  </main>
</template>
<style>
body {
  margin: 0;
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font-family: Arial, sans-serif;
}
main {
  padding: 16px;
}
section {
  width: 720px;
  margin: 16px auto;
}
</style>
