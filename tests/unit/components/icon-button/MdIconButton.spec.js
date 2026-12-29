import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdButtonGroup from '@/components/button-group/MdButtonGroup.vue';
import MdIconButton from '@/components/icon-button/MdIconButton.vue';

describe('MdIconButton', () => {
  it('does not submit forms unless asked to', () => {
    expect(mount(MdIconButton, { props: { icon: 'star' } }).attributes('type')).toBe('button');
    expect(mount(MdIconButton, { props: { icon: 'send', type: 'submit' } }).attributes('type')).toBe('submit');
  });

  it('toggles selected state and emits v-model events', async () => {
    const wrapper = mount(MdIconButton, {
      props: {
        icon: 'favorite',
        selectedIcon: 'favorite_filled',
        toggle: true,
        selected: false,
      },
    });

    await wrapper.trigger('click');

    expect(wrapper.emitted('update:selected')).toEqual([[true]]);
    expect(wrapper.emitted('input')).toEqual([[true]]);
    expect(wrapper.emitted('change')).toEqual([[true]]);
  });

  it('renders selected icon when selected', () => {
    const wrapper = mount(MdIconButton, {
      props: {
        icon: 'bookmark',
        selectedIcon: 'bookmark_added',
        toggle: true,
        selected: true,
      },
    });

    expect(wrapper.text()).toContain('bookmark_added');
  });

  it('prevents interaction for disabled links', async () => {
    const wrapper = mount(MdIconButton, {
      props: {
        icon: 'link',
        href: 'https://example.com',
        disabled: true,
        toggle: true,
      },
    });

    await wrapper.trigger('click');

    expect(wrapper.attributes('aria-disabled')).toBe('true');
    expect(wrapper.emitted('update:selected')).toBeUndefined();
  });

  it('keeps its fixed look without a size, shape, or width', () => {
    expect(mount(MdIconButton, { props: { icon: 'star', toggle: true } }).classes()).not.toContain('md-icon-button--sized');
  });

  it('applies size, shape, and width', () => {
    const wrapper = mount(MdIconButton, { props: { icon: 'star', size: 'large', shape: 'square', width: 'wide' } });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['md-icon-button--sized', 'md-icon-button--large', 'md-icon-button--square', 'md-icon-button--wide']));
    expect(mount(MdIconButton, { props: { icon: 'star', width: 'narrow' } }).classes()).toEqual(expect.arrayContaining(['md-icon-button--small', 'md-icon-button--narrow']));
  });

  it('takes the size and shape of its button group', () => {
    const wrapper = mount({
      components: { MdButtonGroup, MdIconButton },
      template: '<MdButtonGroup size="medium" shape="square"><MdIconButton icon="star" /><MdIconButton icon="star" shape="round" /></MdButtonGroup>',
    });
    const [first, second] = wrapper.findAll('.md-icon-button');
    expect(first.classes()).toEqual(expect.arrayContaining(['md-icon-button--medium', 'md-icon-button--square']));
    expect(second.classes()).not.toContain('md-icon-button--square');
  });
});
