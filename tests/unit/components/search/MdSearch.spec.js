import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdSearch from '@/components/search/MdSearch.vue';

describe('MdSearch', () => {
  it('emits model updates from input changes', async () => {
    const wrapper = mount(MdSearch, {
      props: {
        modelValue: '',
        placeholder: 'Search',
      },
    });

    await wrapper.get('input').setValue('tabs');

    expect(wrapper.emitted('update:modelValue')).toEqual([['tabs']]);
  });

  it('emits icon button interactions and renders avatar slot', async () => {
    const wrapper = mount(MdSearch, {
      props: {
        showAvatar: true,
      },
      slots: {
        avatar: '<span class="avatar-slot">VM</span>',
      },
    });

    const buttons = wrapper.findAll('.search-action');
    await buttons[0].trigger('click');
    await buttons[1].trigger('click');

    expect(wrapper.emitted('searchClick')).toHaveLength(1);
    expect(wrapper.emitted('trailingClick')).toHaveLength(1);
    expect(wrapper.get('.avatar-slot').text()).toBe('VM');
  });

  it('reports close when the trailing action clears a search', async () => {
    const wrapper = mount(MdSearch, {
      props: {
        modelValue: 'tabs',
      },
    });

    await wrapper.get('.search-action--trailing').trigger('click');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['']);
    expect(wrapper.emitted('trailingClick')?.at(-1)).toEqual(['close']);
  });

  it('describes the input with supporting text on its second line', () => {
    const wrapper = mount(MdSearch, { props: { supportingText: 'Any week', twoLine: true }, attrs: { 'aria-describedby': 'hint' } });
    expect(wrapper.find('.search-container--two-line').exists()).toBe(true);
    expect(wrapper.get('input').attributes('aria-describedby')).toBe(`hint ${wrapper.get('.supporting-text').attributes('id')}`);
    expect(mount(MdSearch).get('input').attributes('aria-describedby')).toBeUndefined();
  });

  it('shows only a clear button without a trailing icon and returns focus to the input', async () => {
    const wrapper = mount(MdSearch, { props: { trailingIcon: '' }, attachTo: document.body });
    expect(wrapper.find('.search-action--trailing').exists()).toBe(false);
    await wrapper.get('input').setValue('tabs');
    await wrapper.get('[aria-label="Clear search"]').trigger('click');
    expect(wrapper.find('.search-action--trailing').exists()).toBe(false);
    expect(document.activeElement).toBe(wrapper.get('input').element);
    wrapper.unmount();
  });
});
