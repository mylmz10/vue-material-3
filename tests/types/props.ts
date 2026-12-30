import { h } from 'vue';
import {
  MdButtonGroup,
  MdCarousel,
  MdDatePicker,
  MdDialog,
  MdFab,
  MdFabExtended,
  MdFabMenu,
  MdFilledButton,
  MdIconButton,
  MdLinearProgressIndicator,
  MdList,
  MdListDragHandle,
  MdListGroup,
  MdListSwipeItem,
  MdMenu,
  MdMenuGroup,
  MdNavigationBar,
  MdNavigationRail,
  MdScrollField,
  MdSearchView,
  MdSlider,
  MdSplitButton,
  MdTimePicker,
  MdToolbar,
  MdTopAppBar,
} from 'vue-material-3';
import type { ButtonGroupItem, DateRange, NavigationItem } from 'vue-material-3';

const destinations: NavigationItem[] = [
  { label: 'Home', icon: 'home', value: 'home', to: { name: 'home' } },
  { label: 'Help', icon: 'help', value: 'help', href: '/help', badge: 3 },
];
const range: DateRange = { start: '2026-10-05', end: null };

h(MdNavigationBar, { items: destinations, modelValue: 'home' });
h(MdNavigationBar, { items: destinations, variant: 'expressive', itemLayout: 'horizontal' });
h(MdNavigationRail, { items: destinations, modelValue: 0, variant: 'expressive', modal: true, hideCollapsed: true, 'onUpdate:expanded': (expanded: boolean) => expanded });
h(MdDatePicker, { modelValue: range, selectionMode: 'range', labels: { selectDates: 'Tarih seçin' }, isDateDisabled: (isoDate) => isoDate.endsWith('-01') });
h(MdTimePicker, { labels: { hour: 'Saat' }, entryMode: 'input' });
h(MdSlider, { modelValue: { valueStart: 1, valueEnd: 2 }, range: true });
h(MdCarousel, { items: ['First', { label: 'Second' }] });
h(MdFilledButton, { label: 'Save', type: 'submit' });
const ranges: ButtonGroupItem[] = [
  { label: 'Day', value: 'day' },
  { icon: 'list', ariaLabel: 'List' },
];
h(MdFilledButton, { label: 'Bold', size: 'large', shape: 'square', toggle: true, selected: true, 'onUpdate:selected': (selected: boolean) => selected });
h(MdIconButton, { icon: 'edit', size: 'large', shape: 'square', width: 'wide' });
h(MdFabExtended, { icon: 'edit', label: 'Compose', size: 'large' });
h(MdDialog, { modelValue: true, fullScreen: 'compact', closeLabel: 'Kapat' });
h(MdList, { variant: 'segmented', moveMessage: (position, total) => `${position}/${total}`, onReorder: ({ from, to }) => from + to }, () => [
  h(MdListGroup, { headline: 'Labels', expanded: true }),
  h(MdListSwipeItem, { revealed: true, actionsLabel: 'Actions' }),
  h(MdListDragHandle, { label: 'Move' }),
]);
h(MdMenu, { variant: 'expressive', color: 'vibrant' }, () => h(MdMenuGroup, { label: 'Sort by' }));
h(MdSlider, { size: 'medium', modelValue: 40, icon: 'volume_up', orientation: 'vertical' });
h(MdSearchView, { modelValue: '', open: true, layout: 'docked', onSearch: (text: string) => text });
h(MdSlider, { centered: true });
h(MdLinearProgressIndicator, { wavy: true, thick: true, value: 40 });
h(MdSplitButton, { label: 'Send', color: 'tonal', size: 'xsmall', open: true });
h(MdButtonGroup, { items: ranges, modelValue: 'day', variant: 'connected' });
h(MdFabMenu, { label: 'Create', items: [{ label: 'Photo', icon: 'photo' }] });
h(MdToolbar, { variant: 'docked', color: 'vibrant' });
h(MdTopAppBar, { title: 'Lisbon', subtitle: '12–16 May', variant: 'large-flexible', centered: true });
h(MdScrollField, { modelValue: 7, loop: true, 'onUpdate:editing': (editing: boolean) => editing });

// @ts-expect-error A destination needs a label.
const unnamed: NavigationItem = { icon: 'home' };
// @ts-expect-error Unknown color.
h(MdFab, { color: 'pink' });
// @ts-expect-error Unknown size.
h(MdSplitButton, { size: 'huge' });
// @ts-expect-error Unknown label key.
h(MdDatePicker, { labels: { pickOne: 'Seç' } });
// @ts-expect-error Unknown variant.
h(MdNavigationRail, { variant: 'huge' });

export { unnamed };
