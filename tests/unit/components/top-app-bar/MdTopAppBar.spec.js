import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import MdTopAppBar from '@/components/top-app-bar/MdTopAppBar.vue';
describe('MdTopAppBar', () => {
  it('names navigation and actions and never submits a form', async () => {
    const action = { icon: 'search', label: 'Search library' };
    const wrapper = mount(MdTopAppBar, { props: { title: 'Library', navigationIcon: 'menu', actions: [action] } });
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.attributes('type'))).toEqual(['button', 'button']);
    expect(buttons.map((button) => button.attributes('aria-label'))).toEqual(['Open navigation', 'Search library']);
    await buttons[0].trigger('click');
    await buttons[1].trigger('click');
    expect(wrapper.emitted('navigation')).toHaveLength(1);
    expect(wrapper.emitted('action')[0].slice(0, 2)).toEqual([action, 0]);
    expect(wrapper.get('h1').text()).toBe('Library');
  });
  it('collapses large bars from a supplied scroll container and cleans up listeners', async () => {
    const target = document.createElement('div');
    const remove = vi.spyOn(target, 'removeEventListener');
    const wrapper = mount(MdTopAppBar, { props: { title: 'A long page title', variant: 'large', scrollBehavior: 'collapse', scrollTarget: target } });
    expect(wrapper.attributes('style')).toContain('152px');
    target.scrollTop = 100;
    target.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).toContain('md-top-app-bar--collapsed');
    expect(wrapper.attributes('style')).toContain('64px');
    expect(wrapper.findAll('h1')).toHaveLength(1);
    target.scrollTop = 0;
    target.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).not.toContain('md-top-app-bar--collapsed');
    wrapper.unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
  });
  it.each([
    ['small', '64px', '64px'],
    ['medium', '112px', '136px'],
    ['large', '152px', '184px'],
    ['medium-flexible', '112px', '136px'],
    ['large-flexible', '120px', '152px'],
  ])('makes room for a subtitle in the %s bar', async (variant, plain, withSubtitle) => {
    const wrapper = mount(MdTopAppBar, { props: { title: 'Library', variant } });
    expect(wrapper.attributes('style')).toContain(plain);
    expect(wrapper.find('.md-top-app-bar__subtitle').exists()).toBe(false);
    await wrapper.setProps({ subtitle: '24 books' });
    expect(wrapper.attributes('style')).toContain(withSubtitle);
    expect(wrapper.get('.md-top-app-bar__subtitle').text()).toBe('24 books');
    expect(wrapper.get('h1').text()).toBe('Library');
  });
  it('keeps the subtitle when a flexible bar collapses', async () => {
    const target = document.createElement('div');
    const wrapper = mount(MdTopAppBar, { props: { title: 'Library', variant: 'large-flexible', scrollBehavior: 'collapse', scrollTarget: target }, slots: { subtitle: '24 books' } });
    target.scrollTop = 87;
    target.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).not.toContain('md-top-app-bar--collapsed');
    target.scrollTop = 88;
    target.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).toContain('md-top-app-bar--collapsed');
    expect(wrapper.attributes('style')).toContain('64px');
    expect(wrapper.get('.md-top-app-bar__row .md-top-app-bar__subtitle').text()).toBe('24 books');
    wrapper.unmount();
  });
  it('keeps its space in the layout only inside the scroll container that collapses it', async () => {
    const target = document.createElement('div');
    const props = { variant: 'medium-flexible', scrollBehavior: 'collapse', scrollTarget: target };
    target.scrollTop = 30;
    const outside = mount(MdTopAppBar, { props });
    const inside = mount(MdTopAppBar, { props, attachTo: target });
    await inside.vm.$nextTick();
    expect(outside.attributes('style')).toBe('--md-top-app-bar-height: 82px;');
    expect(outside.classes()).not.toContain('md-top-app-bar--collapsible');
    expect(inside.attributes('style')).toBe('--md-top-app-bar-height: 82px; --md-top-app-bar-kept-space: 30px;');
    expect(inside.classes()).toContain('md-top-app-bar--collapsible');
    outside.unmount();
    inside.unmount();
  });
  it('centers any variant but the search bar, which keeps its title as a hidden heading', async () => {
    const wrapper = mount(MdTopAppBar, { props: { title: 'Mail', variant: 'medium-flexible', centered: true }, slots: { search: '<input aria-label="Search mail" />' } });
    expect(wrapper.classes()).toContain('md-top-app-bar--center-aligned');
    expect(wrapper.find('input').exists()).toBe(false);
    await wrapper.setProps({ variant: 'search' });
    expect(wrapper.classes()).not.toContain('md-top-app-bar--center-aligned');
    expect(wrapper.get('.md-top-app-bar__search input').exists()).toBe(true);
    expect(wrapper.get('h1').text()).toBe('Mail');
    expect(wrapper.attributes('style')).toContain('64px');
  });
  it('keeps pinned bars expanded and rebinds scroll targets', async () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    const wrapper = mount(MdTopAppBar, { props: { variant: 'medium', scrollTarget: first } });
    await wrapper.setProps({ scrollTarget: second });
    first.scrollTop = 200;
    first.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).not.toContain('md-top-app-bar--scrolled');
    second.scrollTop = 20;
    second.dispatchEvent(new Event('scroll'));
    await wrapper.vm.$nextTick();
    expect(wrapper.classes()).toContain('md-top-app-bar--scrolled');
    expect(wrapper.attributes('style')).toContain('112px');
    wrapper.unmount();
  });
});
