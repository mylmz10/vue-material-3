import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdSegmentedButton from '@/components/segmented-button/MdSegmentedButton.vue';
import MdSegmentedButtonSet from '@/components/segmented-button/MdSegmentedButtonSet.vue';

describe('segmented button components', () => {
  it('renders selected state and hides checkmark when requested', () => {
    const wrapper = mount(MdSegmentedButton, {
      props: {
        label: 'Overview',
        selected: true,
        noCheckmark: true,
      },
    });

    expect(wrapper.classes()).toContain('md-segmented-button--selected');
    expect(wrapper.find('.md-segmented-button__checkmark--show').exists()).toBe(false);
  });

  it('updates selected button in single-select set', async () => {
    const wrapper = mount(MdSegmentedButtonSet, {
      props: {
        items: [
          { label: 'Overview' },
          { label: 'Specs' },
        ],
        modelValue: 0,
      },
    });

    const buttons = wrapper.findAll('.md-segmented-button');
    expect(buttons[0].classes()).toContain('md-segmented-button--selected');

    await buttons[1].trigger('click');
    await wrapper.vm.$nextTick();

    expect(wrapper.findAll('.md-segmented-button')[1].classes()).toContain('md-segmented-button--selected');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1]);

    await wrapper.setProps({ modelValue: 1 });
    await wrapper.setProps({ modelValue: 0 });
    expect(wrapper.findAll('.md-segmented-button')[0].classes()).toContain('md-segmented-button--selected');
  });

  it('supports multi-select mode', async () => {
    const wrapper = mount(MdSegmentedButtonSet, {
      props: {
        multiselect: true,
        items: [
          { label: 'Alpha' },
          { label: 'Beta' },
        ],
        modelValue: [],
      },
    });

    const buttons = wrapper.findAll('.md-segmented-button');
    await buttons[0].trigger('click');
    await buttons[1].trigger('click');
    await wrapper.vm.$nextTick();

    const updatedButtons = wrapper.findAll('.md-segmented-button');
    expect(updatedButtons[0].classes()).toContain('md-segmented-button--selected');
    expect(updatedButtons[1].classes()).toContain('md-segmented-button--selected');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[0, 1]]);

    await wrapper.setProps({ modelValue: [1] });
    expect(wrapper.findAll('.md-segmented-button')[0].classes()).not.toContain('md-segmented-button--selected');
    expect(wrapper.findAll('.md-segmented-button')[1].classes()).toContain('md-segmented-button--selected');
  });

  it('keeps one segment selected when required', async () => {
    const items = [{ label: 'Delivery' }, { label: 'Pickup' }];
    const single = mount(MdSegmentedButtonSet, { props: { items, modelValue: 0, required: true } });
    await single.findAll('button')[0].trigger('click');
    expect(single.emitted('update:modelValue')).toBeUndefined();
    await single.findAll('button')[1].trigger('click');
    expect(single.emitted('update:modelValue')).toEqual([[1]]);

    const multi = mount(MdSegmentedButtonSet, { props: { items, modelValue: [0, 1], multiselect: true, required: true } });
    await multi.findAll('button')[0].trigger('click');
    await multi.findAll('button')[1].trigger('click');
    expect(multi.emitted('update:modelValue')).toEqual([[[1]]]);
  });
});
