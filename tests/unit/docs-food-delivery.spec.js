import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import MdSwitch from '@/components/switch/MdSwitch.vue';
import FoodDelivery from '../../docs/examples/FoodDelivery.vue';

describe('food delivery example', () => {
  let wrapper;
  const stores = () => wrapper.findAll('[data-store]').map((item) => item.text());
  const button = (text) => wrapper.findAll('button').find((item) => item.text().startsWith(text));
  const render = async (expanded = true) => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: expanded && query.includes('min-width'), addEventListener() {}, removeEventListener() {} }));
    wrapper = mount(FoodDelivery, { attachTo: document.body });
    await wrapper.vm.$nextTick();
  };
  afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('docks filters in expanded windows and opens them in a sheet otherwise', async () => {
    await render();
    expect(wrapper.find('aside.food__filters fieldset').exists()).toBe(true);
    wrapper.unmount();
    await render(false);
    expect(wrapper.find('aside.food__filters').exists()).toBe(false);
    await button('Filter').trigger('click');
    expect(wrapper.find('dialog.food__filters fieldset').exists()).toBe(true);
  });

  it('sorts, filters, and clears', async () => {
    await render();
    await wrapper.get('input[type="radio"][value="time"]').setValue();
    expect(stores()[0]).toBe('Morning Loaf');
    await wrapper.findComponent(MdSwitch).get('input').setValue(true);
    expect(stores()).toEqual(['Citrus Bar', 'Green Bowl', 'Corner Grill']);
    await button('Clear all').trigger('click');
    expect(stores()).toHaveLength(6);
    expect(stores()[0]).toBe('Corner Grill');
  });

  it('orders from one store, with undo when the cart changes store', async () => {
    await render();
    await wrapper.get('[data-store="1"]').trigger('click');
    await wrapper.get('[aria-label="Add one House burger"]').trigger('click');
    await wrapper.get('[aria-label="Add one House burger"]').trigger('click');
    expect(button('Cart').text()).toContain('2');
    await wrapper.get('[data-store="2"]').trigger('click');
    await wrapper.get('[aria-label="Add one Green salad"]').trigger('click');
    expect(button('Cart').text()).toContain('1');
    await button('Undo').trigger('click');
    expect(document.activeElement.className).toContain('food__status');
    expect(button('Cart').text()).toContain('2');

    await button('Cart').trigger('click');
    expect(wrapper.get('.food__totals').text()).toContain('$25');
    await button('Pickup').trigger('click');
    expect(wrapper.get('.food__totals').text()).toContain('Total$22');
    await button('Place order').trigger('click');
    expect(button('Cart').text()).toContain('0');
  });
});
