import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdButtonGroup from '@/components/button-group/MdButtonGroup.vue';
import MdFilledButton from '@/components/button/MdFilledButton.vue';

const items = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Year', value: 'year', disabled: true },
];
const pressed = (wrapper) => wrapper.findAll('button').map((button) => button.attributes('aria-pressed'));

describe('MdButtonGroup', () => {
  it('selects one item and clears it on a second press', async () => {
    const wrapper = mount(MdButtonGroup, { props: { items } });
    const [day, week, year] = wrapper.findAll('button');
    await day.trigger('click');
    await week.trigger('click');
    expect(pressed(wrapper)).toEqual(['false', 'true', 'false']);
    await year.trigger('click');
    await week.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([['day'], ['week'], [null]]);
    expect(pressed(wrapper)).toEqual(['false', 'false', 'false']);
  });

  it('keeps the last selected item when required', async () => {
    const wrapper = mount(MdButtonGroup, { props: { items, modelValue: 'day', required: true } });
    await wrapper.findAll('button')[0].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(pressed(wrapper)).toEqual(['true', 'false', 'false']);
  });

  it('selects several items', async () => {
    const wrapper = mount(MdButtonGroup, { props: { items, multiselect: true, modelValue: ['day'] } });
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[['day', 'week']]]);
    expect(pressed(wrapper)).toEqual(['true', 'true', 'false']);
  });

  it('names buttons that show only an icon', () => {
    const wrapper = mount(MdButtonGroup, { props: { items: [{ icon: 'format_bold', ariaLabel: 'Bold' }] } });
    expect(wrapper.get('button').attributes('aria-label')).toBe('Bold');
    expect(wrapper.get('.md-icon').text()).toBe('format_bold');
    expect(wrapper.find('.md-button__leading-icon').exists()).toBe(false);
  });

  it('gives its size and shape to buttons in the slot', async () => {
    const wrapper = mount(MdButtonGroup, {
      props: { size: 'large', shape: 'square' },
      slots: { default: '<MdFilledButton label="A" /><MdFilledButton label="B" size="medium" />' },
      global: { components: { MdFilledButton } },
    });
    const [a, b] = wrapper.findAll('button');
    expect(a.classes()).toEqual(expect.arrayContaining(['md-button--large', 'md-button--square']));
    expect(b.classes()).toContain('md-button--medium');
    expect(a.attributes('aria-pressed')).toBeUndefined();
    await wrapper.setProps({ size: 'xsmall' });
    expect(a.classes()).toContain('md-button--xsmall');
  });

  it('disables every button', () => {
    const wrapper = mount(MdButtonGroup, { props: { items, disabled: true } });
    expect(wrapper.findAll('button').every((button) => button.element.disabled)).toBe(true);
  });
});
