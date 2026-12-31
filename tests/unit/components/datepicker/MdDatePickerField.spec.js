import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import MdDatePickerField from '@/components/datepicker/MdDatePickerField.vue';
import MdFilledDatePickerField from '@/components/datepicker/MdFilledDatePickerField.vue';
import MdOutlinedDatePickerField from '@/components/datepicker/MdOutlinedDatePickerField.vue';
import { isRangeAllowed } from '@/components/datepicker/datePickerUtils';

const findButtonByText = (wrapper, text) => wrapper.findAll('button').find((button) => button.text().includes(text));

describe('MdDatePickerField', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-01T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('requires a complete committed range in modal mode', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const wrapper = mount(MdDatePickerField, {
      attachTo: form,
      props: { pickerVariant: 'modal', selectionMode: 'range', required: true, name: 'dates' },
    });
    try {
      expect(form.reportValidity()).toBe(false);
      expect(document.activeElement).toBe(wrapper.get('input[name="dates"]').element);
      await wrapper.setProps({ modelValue: { start: '2026-03-14', end: null } });
      expect(form.checkValidity()).toBe(false);
      await wrapper.setProps({ modelValue: { start: '2026-03-14', end: '2026-03-18' } });
      expect(form.checkValidity()).toBe(true);
      expect(new FormData(form).getAll('dates')).toHaveLength(1);
      const selectedDates = new FormData(form).get('dates');
      form.reset();
      await nextTick();
      await nextTick();
      await nextTick();
      await nextTick();
      expect(wrapper.emitted('update:modelValue')).toEqual([[null]]);
      expect(form.checkValidity()).toBe(true);
      expect(new FormData(form).get('dates')).toBe(selectedDates);
      await wrapper.setProps({ modelValue: null, readonly: true });
      expect(form.checkValidity()).toBe(true);
    } finally {
      wrapper.unmount();
      form.remove();
    }
  });

  it('opens the docked picker and commits the selected date', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: '2026-03-14',
        pickerVariant: 'docked',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');
    await wrapper.get('[data-iso="2026-03-18"]').trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026-03-18']);
  });

  it('emits invalid-input for invalid manual values in docked mode', async () => {
    const wrapper = mount(MdDatePickerField, {
      props: {
        modelValue: '2026-03-14',
        pickerVariant: 'docked',
      },
    });

    const input = wrapper.get('input');
    await input.setValue('not-a-date');
    await input.trigger('change');

    expect(wrapper.emitted('invalid-input')?.at(-1)).toEqual(['not-a-date']);
  });

  it('rejects manual values outside the allowed range', async () => {
    const wrapper = mount(MdDatePickerField, {
      props: {
        min: '2026-03-10',
        max: '2026-03-20',
        modelValue: '2026-03-14',
        pickerVariant: 'docked',
      },
    });

    const input = wrapper.get('input');
    await input.setValue('03/25/2026');
    await input.trigger('change');

    expect(wrapper.emitted('invalid-input')?.at(-1)).toEqual(['03/25/2026']);
  });

  it('opens the modal field variant and confirms the selected date', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: '2026-03-14',
        pickerVariant: 'modal',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');
    await wrapper.get('[data-iso="2026-03-18"]').trigger('click');
    await findButtonByText(wrapper, 'OK').trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026-03-18']);
  });

  it('forwards invalid-input from the modal input variant', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: '2026-03-14',
        pickerVariant: 'modal-input',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');

    const input = wrapper.get('.md-date-picker__input-panel input');
    await input.setValue('not-a-date');
    await input.trigger('change');

    expect(wrapper.emitted('invalid-input')?.at(-1)).toEqual(['not-a-date']);
  });

  it('commits a selected range when selectionMode is range', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: {
          start: null,
          end: null,
        },
        pickerVariant: 'docked',
        selectionMode: 'range',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');
    await wrapper.get('[data-iso="2026-03-14"]').trigger('click');
    await wrapper.get('[data-iso="2026-03-20"]').trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      {
        start: '2026-03-14',
        end: '2026-03-20',
      },
    ]);
  });

  it('opens the modal field variant and confirms the selected range when selectionMode is range', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: {
          start: '2026-03-14',
          end: '2026-03-21',
        },
        pickerVariant: 'modal',
        selectionMode: 'range',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');
    await wrapper.get('[data-iso="2026-03-18"]').trigger('click');
    await wrapper.get('[data-iso="2026-03-23"]').trigger('click');
    await findButtonByText(wrapper, 'OK').trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      {
        start: '2026-03-18',
        end: '2026-03-23',
      },
    ]);
  });

  it('emits invalid-input for invalid manual range values when selectionMode is range', async () => {
    const wrapper = mount(MdDatePickerField, {
      props: {
        modelValue: {
          start: '2026-03-14',
          end: '2026-03-21',
        },
        pickerVariant: 'docked',
        selectionMode: 'range',
      },
    });

    const input = wrapper.get('input');
    await input.setValue('not-a-range');
    await input.trigger('change');

    expect(wrapper.emitted('invalid-input')?.at(-1)).toEqual(['not-a-range']);
  });

  it('forwards invalid-input from the modal input variant when selectionMode is range', async () => {
    const wrapper = mount(MdDatePickerField, {
      attachTo: document.body,
      props: {
        modelValue: {
          start: '2026-03-14',
          end: '2026-03-21',
        },
        pickerVariant: 'modal-input',
        selectionMode: 'range',
      },
    });

    await wrapper.get('.md-date-picker-field__control').trigger('click');

    const input = wrapper.get('.md-date-picker__input-panel input');
    await input.setValue('not-a-range');
    await input.trigger('change');

    expect(wrapper.emitted('invalid-input')?.at(-1)).toEqual(['not-a-range']);
  });

  it('renders the filled wrapper with the filled text field surface', () => {
    const wrapper = mount(MdFilledDatePickerField, {
      props: {
        modelValue: '2026-03-14',
      },
    });

    expect(wrapper.find('.md-filled-text-field').exists()).toBe(true);
  });

  it('renders the outlined wrapper with the outlined text field surface', () => {
    const wrapper = mount(MdOutlinedDatePickerField, {
      props: {
        modelValue: '2026-03-14',
      },
    });

    expect(wrapper.find('.md-outlined-text-field').exists()).toBe(true);
  });

  it('does not walk a large range when there is no disabled-date predicate', () => {
    expect(
      isRangeAllowed({
        start: '0001-01-01',
        end: '9999-12-31',
      })
    ).toBe(true);
  });

  it('validates long ranges without an arbitrary duration limit', () => {
    const isDateDisabled = vi.fn(() => false);

    expect(
      isRangeAllowed(
        {
          start: '2000-01-01',
          end: '2020-01-01',
        },
        { isDateDisabled }
      )
    ).toBe(true);
    expect(isDateDisabled.mock.calls.length).toBeGreaterThan(7300);
    expect(isRangeAllowed({ start: '2000-01-01', end: '2020-01-01' }, { isDateDisabled: (date) => date === '2015-06-01' })).toBe(false);
  });
});
