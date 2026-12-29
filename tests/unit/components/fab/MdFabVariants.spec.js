import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdBrandedFab from '@/components/fab/MdBrandedFab.vue';
import MdFab from '@/components/fab/MdFab.vue';
import MdFabExtended from '@/components/fab/MdFabExtended.vue';

describe('fab variants', () => {
  it.each([
    [MdFab, 'md-fab--'],
    [MdFabExtended, 'md-fab--extended-'],
  ])('applies the color role', (component, prefix) => {
    expect(mount(component, { props: { icon: 'add', label: 'Create' } }).classes()).toContain(`${prefix}surface`);
    expect(mount(component, { props: { icon: 'add', label: 'Create', color: 'tertiary' } }).classes()).toContain(`${prefix}tertiary`);
  });

  it.each([
    [MdFab, {}],
    [MdBrandedFab, {}],
    [MdFabExtended, { label: 'Create' }],
  ])('renders icons with Material Symbols', (component, props) => {
    const wrapper = mount(component, { props: { icon: 'add', ...props }, attrs: { 'aria-label': 'Create' } });
    expect(wrapper.find('.material-icons').exists()).toBe(false);
    expect(wrapper.get('.material-symbols-outlined').attributes('aria-hidden')).toBe('true');
  });

  it('keeps the ligature as a fallback name when an icon-only FAB has no label', () => {
    expect(
      mount(MdFab, { props: { icon: 'add' } })
        .get('.md-icon')
        .attributes('aria-hidden')
    ).toBeUndefined();
  });

  it('renders fab icon and size modifier', () => {
    const wrapper = mount(MdFab, {
      props: {
        icon: 'add',
        size: 'large',
      },
    });

    expect(wrapper.classes()).toContain('md-fab--large');
    expect(wrapper.text()).toContain('add');
  });

  it('renders branded fab extended variant when label is present', () => {
    const wrapper = mount(MdBrandedFab, {
      props: {
        icon: 'edit',
        label: 'Compose',
      },
    });

    expect(wrapper.classes()).toContain('md-branded-fab--extended');
    expect(wrapper.text()).toContain('Compose');
  });

  it('sizes the extended fab only when asked', () => {
    const props = { icon: 'add', label: 'Create' };
    expect(mount(MdFabExtended, { props }).classes()).toEqual(['md-fab--extended', 'md-fab--extended-surface']);
    expect(mount(MdFabExtended, { props: { ...props, size: 'large' } }).classes()).toContain('md-fab--extended-large');
  });

  it('renders extended fab label and disabled attribute', () => {
    const wrapper = mount(MdFabExtended, {
      props: {
        icon: 'share',
        label: 'Share',
        disabled: true,
      },
    });

    expect(wrapper.text()).toContain('Share');
    expect(wrapper.attributes('disabled')).toBeDefined();
  });
});
