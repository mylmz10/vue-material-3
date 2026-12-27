import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import MdCheckbox from '@/components/checkbox/MdCheckbox.vue';
import MdDatePickerField from '@/components/datepicker/MdDatePickerField.vue';
import MdSwitch from '@/components/switch/MdSwitch.vue';
import Stays from '../../docs/examples/Stays.vue';

describe('stays example', () => {
  let wrapper;
  const cards = () => wrapper.findAll('[data-listing]');
  const button = (text) => wrapper.findAll('button').find((item) => item.text().startsWith(text));
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    wrapper = mount(Stays, { attachTo: document.body });
  });
  afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('filters by category and search text', async () => {
    expect(cards()).toHaveLength(8);
    await wrapper.findAll('[role="tab"]')[1].trigger('click');
    expect(cards()).toHaveLength(2);
    await wrapper.get('input[placeholder="Where to?"]').setValue('shell');
    expect(cards()).toHaveLength(1);
  });

  it('switches between total and nightly prices', async () => {
    expect(wrapper.text()).toContain('$960 for 5 nights');
    await wrapper.getComponent(MdSwitch).get('input').setValue(false);
    expect(wrapper.text()).toContain('$184 per night');
  });

  it('narrows results in the filter sheet and clears them', async () => {
    await button('Filters').trigger('click');
    await wrapper.getComponent(MdCheckbox).get('input').setValue(true);
    expect(cards()).toHaveLength(5);
    await button('Clear all').trigger('click');
    expect(cards()).toHaveLength(8);
  });

  it('keeps the wishlist in its own view', async () => {
    await wrapper.get('[aria-label="Add White Sand Villa to wishlist"]').trigger('click');
    await wrapper.findAll('.md-navigation-tab')[1].trigger('click');
    expect(cards()).toHaveLength(2);
  });

  it('moves focus to the heading when a card leaves the wishlist', async () => {
    await wrapper.findAll('.md-navigation-tab')[1].trigger('click');
    await wrapper.get('[aria-label^="Remove"]').trigger('click');
    await wrapper.vm.$nextTick();
    expect(cards()).toHaveLength(0);
    expect(document.activeElement).toBe(wrapper.get('h1').element);
  });

  it('opens date filters over the Explore results and clears a search without matches', async () => {
    await wrapper.findAll('.md-navigation-tab')[1].trigger('click');
    await wrapper.get('[aria-label="Dates and guests"]').trigger('click');
    expect(cards()).toHaveLength(8);
    await wrapper.findAll('[role="tab"]')[1].trigger('click');
    await wrapper.get('input[placeholder="Where to?"]').setValue('nowhere');
    await button('Clear filters').trigger('click');
    expect(cards()).toHaveLength(8);
  });

  it('reserves a stay once dates are chosen, then cancels it', async () => {
    await wrapper.get('[data-listing="1"]').trigger('click');
    expect(button('Choose dates to reserve').attributes('disabled')).toBeDefined();
    wrapper.getComponent(MdDatePickerField).vm.$emit('update:modelValue', { start: '2031-06-10', end: '2031-06-12' });
    await wrapper.vm.$nextTick();
    await button('Reserve').trigger('click');
    await wrapper.findAll('.md-navigation-tab')[2].trigger('click');
    expect(wrapper.get('.stays__trips').text()).toContain('Jun 10 – Jun 12 · $408');
    await wrapper.get('[aria-label="Cancel White Sand Villa"]').trigger('click');
    expect(wrapper.find('.stays__trips').exists()).toBe(false);
  });
});
