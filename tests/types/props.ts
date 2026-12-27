import { h } from 'vue';
import { MdCarousel, MdDatePicker, MdFab, MdFilledButton, MdNavigationBar, MdNavigationRail, MdSlider, MdTimePicker } from 'vue-material-3';
import type { DateRange, NavigationItem } from 'vue-material-3';

const destinations: NavigationItem[] = [
  { label: 'Home', icon: 'home', value: 'home', to: { name: 'home' } },
  { label: 'Help', icon: 'help', value: 'help', href: '/help', badge: 3 },
];
const range: DateRange = { start: '2026-10-05', end: null };

h(MdNavigationBar, { items: destinations, modelValue: 'home' });
h(MdNavigationRail, { items: destinations, modelValue: 0, variant: 'expressive' });
h(MdDatePicker, { modelValue: range, selectionMode: 'range', labels: { selectDates: 'Tarih seçin' }, isDateDisabled: (isoDate) => isoDate.endsWith('-01') });
h(MdTimePicker, { labels: { hour: 'Saat' }, entryMode: 'input' });
h(MdSlider, { modelValue: { valueStart: 1, valueEnd: 2 }, range: true });
h(MdCarousel, { items: ['First', { label: 'Second' }] });
h(MdFilledButton, { label: 'Save', type: 'submit' });

// @ts-expect-error A destination needs a label.
const unnamed: NavigationItem = { icon: 'home' };
// @ts-expect-error Unknown color.
h(MdFab, { color: 'pink' });
// @ts-expect-error Unknown label key.
h(MdDatePicker, { labels: { pickOne: 'Seç' } });
// @ts-expect-error Unknown variant.
h(MdNavigationRail, { variant: 'huge' });

export { unnamed };
