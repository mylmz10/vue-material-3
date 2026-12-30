import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import MdScrollField from '@/components/scroll-field/MdScrollField.vue';
import { createOptions, findTyped } from '@/components/scroll-field/scrollFieldOptions';

let wrapper;
const mountField = (props = {}) => (wrapper = mount(MdScrollField, { attachTo: document.body, props: { ariaLabel: 'Minutes', ...props } }));
const list = () => wrapper.get('[role="listbox"]');
const selected = () => wrapper.get('[role="option"][aria-selected="true"]').text();
const updates = () => (wrapper.emitted('update:modelValue') || []).flat();

afterEach(() => wrapper?.unmount());

describe('scroll field options', () => {
  it('builds decimal ranges without rounding errors', () => {
    expect(createOptions({ min: 0, max: 0.3, step: 0.1, digits: 0 }).map((option) => option.value)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(createOptions({ min: -5, max: 5, step: 5, digits: 2 }).map((option) => option.label)).toEqual(['-05', '00', '05']);
    expect(createOptions({ min: 5, max: 12, step: 5, digits: 2 })).toEqual([
      { value: 5, label: '05' },
      { value: 10, label: '10' },
    ]);
    expect(createOptions({ min: 5, max: 1, step: 1, digits: 0 })).toEqual([]);
  });

  it('matches typed text by label and by number', () => {
    const options = createOptions({ min: 0, max: 59, step: 1, digits: 2 });
    expect(['07', '7', ' 7 ', '60', '', 'x'].map((text) => findTyped(options, text))).toEqual([7, 7, 7, -1, -1, -1]);
  });
});

describe('MdScrollField', () => {
  it('describes the selected value', () => {
    mountField({ modelValue: 7, digits: 2 });
    expect(list().attributes('aria-label')).toBe('Minutes');
    expect(selected()).toBe('07');
    expect(list().attributes('aria-activedescendant')).toBe(wrapper.get('[aria-selected="true"]').attributes('id'));
  });

  it('moves with the arrow keys and stops at the ends', async () => {
    mountField({ max: 3, modelValue: 2, 'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }) });
    await list().trigger('keydown', { key: 'ArrowDown' });
    await list().trigger('keydown', { key: 'ArrowDown' });
    expect(selected()).toBe('3');
    await list().trigger('keydown', { key: 'Home' });
    await list().trigger('keydown', { key: 'ArrowUp' });
    expect(selected()).toBe('0');
    expect(updates()).toEqual([3, 0]);
  });

  it('loops, and exposes every value once', async () => {
    mountField({ max: 3, loop: true, modelValue: 3 });
    expect(wrapper.findAll('[role="option"]')).toHaveLength(4);
    expect(wrapper.findAll('.md-scroll-field__option').length).toBeGreaterThan(100);
    await list().trigger('keydown', { key: 'ArrowDown' });
    expect(updates()).toEqual([0]);
  });

  it('selects a clicked value', async () => {
    mountField({ items: ['Low', { value: 'mid', label: 'Medium' }], modelValue: 'Low' });
    await wrapper.findAll('[role="option"]')[1].trigger('click');
    expect(updates()).toEqual(['mid']);
  });

  it('edits with the keyboard and returns focus', async () => {
    mountField({ digits: 2 });
    await list().trigger('keydown', { key: 'Enter' });
    await nextTick();
    const input = wrapper.get('input');
    expect(document.activeElement).toBe(input.element);
    expect(input.element.value).toBe('00');

    await input.setValue('75');
    await input.trigger('keydown', { key: 'Enter' });
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(updates()).toEqual([]);

    await input.setValue('8');
    await input.trigger('keydown', { key: 'Enter' });
    await nextTick();
    expect(updates()).toEqual([8]);
    expect(document.activeElement).toBe(list().element);
    expect(selected()).toBe('08');
  });

  it('drops the text on Escape and on an unknown value', async () => {
    mountField({ modelValue: 4 });
    await list().trigger('keydown', { key: ' ' });
    await wrapper.get('input').setValue('9');
    await wrapper.get('input').trigger('keydown', { key: 'Escape' });
    await nextTick();
    await list().trigger('keydown', { key: ' ' });
    await wrapper.get('input').setValue('999');
    await wrapper.get('input').trigger('blur');
    expect(updates()).toEqual([]);
    expect(selected()).toBe('4');
  });

  it('asks for a keyboard that can type every value', async () => {
    mountField({ editing: true });
    expect(wrapper.get('input').attributes('inputmode')).toBe('decimal');
    await wrapper.setProps({ min: -10 });
    expect(wrapper.get('input').attributes('inputmode')).toBe('text');
  });

  it('stays editable while the parent keeps it open', async () => {
    mountField({ modelValue: 4, editing: true });
    expect(document.activeElement).not.toBe(wrapper.get('input').element);
    await wrapper.get('input').setValue('9');
    await wrapper.get('input').trigger('blur');
    expect(updates()).toEqual([9]);
    expect(wrapper.find('input').exists()).toBe(true);
  });

  it('keeps its scroll position when the parent passes an equal list', async () => {
    mountField({ items: ['a', 'b', 'c'], modelValue: 'a' });
    await nextTick();
    // jsdom does not keep a scroll position.
    Object.defineProperty(list().element, 'scrollTop', { value: 70, writable: true });
    await wrapper.setProps({ items: ['a', 'b', 'c'] });
    expect(list().element.scrollTop).toBe(70);
    await wrapper.setProps({ items: ['x', 'a', 'b'] });
    expect(list().element.scrollTop).toBe(60);
  });

  it('ignores input while disabled', async () => {
    mountField({ modelValue: 4, disabled: true });
    expect(list().attributes()).toMatchObject({ tabindex: '-1', 'aria-disabled': 'true' });
    await list().trigger('keydown', { key: 'ArrowDown' });
    await wrapper.findAll('[role="option"]')[6].trigger('click');
    expect(updates()).toEqual([]);
  });
});
