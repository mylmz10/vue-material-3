import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import MdSearchView from '@/components/search/MdSearchView.vue';

describe('MdSearchView', () => {
  let wrapper;
  afterEach(() => wrapper.unmount());
  const render = (props) =>
    (wrapper = mount(MdSearchView, {
      attachTo: document.body,
      props: { layout: 'docked', ...props },
      attrs: { id: 'trips', name: 'q', 'aria-label': 'Search trips', class: 'wide' },
      slots: { default: `<template #default="{ query, close }"><button @click="close()">{{ query }}</button></template>` },
    }));

  it('opens on a click or while typing, and not on focus', async () => {
    render();
    const input = wrapper.get('input');
    await input.trigger('focus');
    expect(wrapper.find('[role="dialog"] button').exists()).toBe(false);
    expect(input.attributes()).toMatchObject({ id: 'trips', role: 'combobox', 'aria-expanded': 'false', 'aria-label': 'Search trips' });
    expect(wrapper.classes()).toContain('wide');
    await input.setValue('Lis');
    expect(wrapper.emitted('update:open')).toEqual([[true]]);
    expect(wrapper.emitted('update:modelValue')).toEqual([['Lis']]);
    expect(input.attributes('aria-controls')).toBe(wrapper.get('[role="dialog"]').attributes('id'));
    await wrapper.get('[role="dialog"] button').trigger('click');
    expect(wrapper.emitted('update:open').at(-1)).toEqual([false]);
    expect(document.activeElement).toBe(input.element);
  });

  it('reports Enter and closes with Escape', async () => {
    render({ modelValue: 'Tokyo', open: true });
    await wrapper.get('input').trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('search')).toEqual([['Tokyo']]);
    await wrapper.get('input').trigger('keydown', { key: 'Enter', isComposing: true });
    expect(wrapper.emitted('search')).toHaveLength(1);
    await wrapper.get('input').trigger('keydown', { key: 'Escape' });
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
  });

  it('stays closed while disabled', async () => {
    render({ disabled: true });
    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown' });
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('moves to an input of its own in the full-screen layout', async () => {
    render({ layout: 'full-screen', modelValue: 'Tokyo' });
    await wrapper.get('input').trigger('click');
    await nextTick();
    const inputs = wrapper.findAll('input');
    expect(inputs).toHaveLength(2);
    expect(document.activeElement).toBe(inputs[1].element);
    expect(inputs[1].attributes('id')).toBeUndefined();
    // A form around the view sends the text once.
    expect(inputs.map((input) => input.attributes('name'))).toEqual(['q', undefined]);
    await wrapper.get('button[aria-label="Back"]').trigger('click');
    expect(wrapper.emitted('update:open')).toEqual([[true], [false]]);
  });
});
