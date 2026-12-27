import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import MdNavigationDrawer from '@/components/navigation-drawer/MdNavigationDrawer.vue';
import MdSegmentedButtonSet from '@/components/segmented-button/MdSegmentedButtonSet.vue';
import MdPrimaryTab from '@/components/tabs/MdPrimaryTab.vue';
import MdTabs from '@/components/tabs/MdTabs.vue';

const lastModel = (wrapper) => wrapper.emitted('update:modelValue').at(-1)[0];

describe('segmented button values', () => {
  const items = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
  ];

  it('selects one item by its value and clears it on a second press', async () => {
    const wrapper = mount(MdSegmentedButtonSet, { props: { items, modelValue: 'day' } });
    const [day, week] = wrapper.findAll('button');
    expect(day.classes().join()).toContain('selected');
    await week.trigger('click');
    expect(lastModel(wrapper)).toBe('week');
    await week.trigger('click');
    expect(lastModel(wrapper)).toBeNull();
  });

  it('collects values with multiselect and never changes the given array', async () => {
    const modelValue = ['day'];
    const wrapper = mount(MdSegmentedButtonSet, { props: { items, modelValue, multiselect: true } });
    await wrapper.findAll('button')[1].trigger('click');
    expect(lastModel(wrapper)).toEqual(['day', 'week']);
    expect(modelValue).toEqual(['day']);
  });

  it('keeps a required value', async () => {
    const wrapper = mount(MdSegmentedButtonSet, { props: { items, modelValue: 'day', required: true } });
    await wrapper.findAll('button')[0].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});

describe('tab values', () => {
  const render = (modelValue, tabs) => mount(MdTabs, { props: { modelValue }, slots: { default: () => tabs.map((tab) => h(MdPrimaryTab, { key: tab.value, ...tab })) }, attachTo: document.body });
  const selected = (wrapper) => wrapper.findAll('[role="tab"]').map((tab) => tab.attributes('aria-selected') === 'true');
  const tabs = [
    { value: 'one', label: 'One' },
    { value: 'two', label: 'Two' },
    { value: 'off', label: 'Off', disabled: true },
  ];

  it('selects and emits values', async () => {
    const wrapper = render('two', tabs);
    await nextTick();
    expect(selected(wrapper)).toEqual([false, true, false]);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    await wrapper.findAll('[role="tab"]')[0].trigger('click');
    expect(lastModel(wrapper)).toBe('one');
    expect(wrapper.emitted('change')[0][0]).toMatchObject({ index: 0, value: 'one' });
    wrapper.unmount();
  });

  it('corrects an unknown value to the first tab that can be selected', async () => {
    const wrapper = render('gone', tabs);
    await nextTick();
    await nextTick();
    expect(lastModel(wrapper)).toBe('one');
    wrapper.unmount();
  });
});

describe('drawer model', () => {
  it('opens and closes with v-model', async () => {
    const wrapper = mount(MdNavigationDrawer, { props: { modelValue: false } });
    expect(wrapper.classes()).not.toContain('md-navigation-drawer--opened');
    await wrapper.setProps({ modelValue: true });
    expect(wrapper.classes()).toContain('md-navigation-drawer--opened');
  });

  it.each([['modelValue'], ['opened']])('reports a dismissal through both events when %s is used', async (prop) => {
    const wrapper = mount(MdNavigationDrawer, { props: { [prop]: true, modal: true }, attachTo: document.body });
    await nextTick();
    document.querySelector('.md-navigation-drawer__overlay').click();
    await nextTick();
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
    expect(wrapper.emitted('change')).toEqual([[false]]);
    wrapper.unmount();
  });
});
