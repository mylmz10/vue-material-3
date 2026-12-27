import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import dayjs from 'dayjs';
import { nextTick } from 'vue';
import MdDatePicker from '@/components/datepicker/MdDatePicker.vue';
import MdOutlinedDatePickerField from '@/components/datepicker/MdOutlinedDatePickerField.vue';
import { DATE_PICKER_LABELS } from '@/components/datepicker/datePickerLabels';
import { resolveDayjsLocale } from '@/components/datepicker/datePickerUtils';
import MdOutlinedTimePickerField from '@/components/timepicker/MdOutlinedTimePickerField.vue';
import MdTimePicker from '@/components/timepicker/MdTimePicker.vue';
import { TIME_PICKER_LABELS } from '@/components/timepicker/timePickerLabels';

// Every text becomes «key», so an English word that is left over is a hard-coded one.
const marked = (labels) => Object.fromEntries(Object.entries(labels).map(([key, text]) => [key, text.includes('{value}') ? `«${key}» {value}` : `«${key}»`]));
const texts = () => {
  const found = [...document.querySelectorAll('[aria-label], [title]')].flatMap((element) => [element.getAttribute('aria-label'), element.getAttribute('title')]);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('.md-icon')) found.push(walker.currentNode.data);
  return found.filter(Boolean).map((text) => text.trim());
};
const english = (labels) => {
  const words = Object.values(labels).map((text) => text.replace(' {value}', ''));
  return texts().filter((text) => words.some((word) => text === word || text.startsWith(`${word},`) || text.includes(`, ${word}`)));
};
const show = async (component, props) => {
  const wrapper = mount(component, { props, attachTo: document.body });
  await nextTick();
  await nextTick();
  return wrapper;
};
afterEach(() => {
  document.body.innerHTML = '';
});

describe('date picker labels', () => {
  const labels = marked(DATE_PICKER_LABELS);

  it.each([
    ['docked', { variant: 'docked' }],
    ['modal calendar', { open: true }],
    ['modal input', { open: true, entryMode: 'input' }],
    ['empty range', { open: true, selectionMode: 'range' }],
    ['range', { open: true, selectionMode: 'range', modelValue: { start: '2026-10-05', end: '2026-10-09' }, max: '2026-10-20' }],
  ])('has no fixed English text in the %s view', async (_, props) => {
    const wrapper = await show(MdDatePicker, { labels, ...props });
    expect(texts().some((text) => text.includes('«'))).toBe(true);
    expect(english(DATE_PICKER_LABELS)).toEqual([]);
    wrapper.unmount();
  });

  it('passes the texts from a field to its picker and keeps the others', async () => {
    const wrapper = await show(MdOutlinedDatePickerField, { labels: { openPicker: 'Aç', selectDate: 'Tarih seçin' }, cancelText: 'Vazgeç', pickerVariant: 'modal' });
    await wrapper.get('button[aria-label="Aç"]').trigger('click');
    await nextTick();
    const shown = texts();
    expect(shown).toContain('Tarih seçin');
    expect(shown).toContain('Vazgeç');
    expect(shown).toContain('No date selected');
    wrapper.unmount();
  });

  it('uses any dayjs locale the application has loaded', async () => {
    expect(resolveDayjsLocale('tr-TR')).toBe('tr');
    expect(resolveDayjsLocale('de-AT')).toBe('en');
    await import('dayjs/locale/de');
    expect(dayjs.locale()).toBe('en');
    expect(resolveDayjsLocale('de-AT')).toBe('de');
  });
});

describe('time picker labels', () => {
  const labels = marked(TIME_PICKER_LABELS);

  it.each([['dial'], ['input']])('has no fixed English text in the %s view', async (entryMode) => {
    const wrapper = await show(MdTimePicker, { labels, open: true, entryMode });
    expect(texts().some((text) => text.includes('«'))).toBe(true);
    expect(english(TIME_PICKER_LABELS)).toEqual([]);
    wrapper.unmount();
  });

  it('passes the texts from a field to its picker', async () => {
    const wrapper = await show(MdOutlinedTimePickerField, { labels: { openPicker: 'Aç', selectTime: 'Saat seçin' } });
    await wrapper.get('button[aria-label="Aç"]').trigger('click');
    await nextTick();
    expect(texts()).toContain('Saat seçin');
    wrapper.unmount();
  });
});
