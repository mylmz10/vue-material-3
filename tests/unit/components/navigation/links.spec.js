import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import MdListItem from '@/components/list/MdListItem.vue';
import MdNavigationBar from '@/components/navigation-bar/MdNavigationBar.vue';
import MdNavigationRail from '@/components/navigation-rail/MdNavigationRail.vue';

const RouterLink = { props: ['to'], template: '<a :href="`/app/${to.name || to}`"><slot /></a>' };
const withRouter = { global: { components: { RouterLink } } };
const items = [
  { label: 'Home', icon: 'home', value: 'home', to: { name: 'home' } },
  { label: 'Help', icon: 'help', value: 'help', href: '/help' },
  { label: 'Off', icon: 'block', value: 'off', to: '/off', disabled: true },
  { label: 'Plain', icon: 'star', value: 'plain' },
];
// jsdom does not navigate, but it logs an error for a real link click.
const click = (link, options = {}) => {
  link.element.addEventListener('click', (event) => event.preventDefault(), { once: true });
  return link.trigger('click', options);
};

describe.each([
  ['MdNavigationBar', MdNavigationBar],
  ['MdNavigationRail', MdNavigationRail],
])('%s destinations', (_, component) => {
  const render = (options = withRouter) => mount(component, { props: { items, modelValue: 'home' }, ...options });
  const destinations = (wrapper) => wrapper.findAll('.md-navigation-tab, .md-navigation-rail__destination');

  it('renders a router link, a plain link and buttons', () => {
    const [home, help, off, plain] = destinations(render());
    expect(home.element.tagName).toBe('A');
    expect(home.attributes('href')).toBe('/app/home');
    expect(help.attributes()).toMatchObject({ href: '/help' });
    expect(off.element.tagName).toBe('BUTTON');
    expect(off.element.disabled).toBe(true);
    expect(plain.element.tagName).toBe('BUTTON');
    expect(plain.attributes('href')).toBeUndefined();
  });

  it('falls back to a plain link when no router is registered', () => {
    const wrapper = mount(component, { props: { items: [{ label: 'Inbox', to: '/inbox' }] } });
    expect(destinations(wrapper)[0].attributes('href')).toBe('/inbox');
  });

  it('marks the current page and selects by value', async () => {
    const wrapper = render();
    const [home, help] = destinations(wrapper);
    expect(home.attributes('aria-current')).toBe('page');
    expect(help.attributes('aria-current')).toBeUndefined();
    await click(help);
    expect(wrapper.emitted('update:modelValue')).toEqual([['help']]);
  });

  it('keeps the selection when a click opens the link elsewhere', async () => {
    const wrapper = render();
    const [, help, , plain] = destinations(wrapper);
    await click(help, { metaKey: true });
    await click(help, { ctrlKey: true });
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    // A button has nowhere else to open.
    await plain.trigger('click', { ctrlKey: true });
    expect(wrapper.emitted('update:modelValue')).toEqual([['plain']]);
  });

  it('keeps the selection when the link has a tab of its own', async () => {
    const targets = ['_blank', 'help', '_self'].map((target) => ({ label: target, value: target, href: '/help', target }));
    const wrapper = mount(component, { props: { items: targets } });
    const links = destinations(wrapper);
    expect(links[0].attributes('target')).toBe('_blank');
    for (const link of links) await click(link);
    expect(wrapper.emitted('update:modelValue')).toEqual([['_self']]);
  });

  it('finds an object value that the parent keeps in a ref', async () => {
    const objects = [
      { label: 'A', value: { id: 1 } },
      { label: 'B', value: { id: 2 } },
    ];
    const wrapper = mount(component, { props: { items: objects, modelValue: ref(objects[1].value).value } });
    expect(destinations(wrapper).map((item) => item.attributes('aria-current'))).toEqual([undefined, 'page']);
  });

  it('uses the position when items have no value', async () => {
    const wrapper = mount(component, { props: { items: [{ label: 'A' }, { label: 'B' }], modelValue: 0 } });
    const [first, second] = destinations(wrapper);
    expect(first.attributes('aria-current')).toBe('page');
    await second.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[1]]);
  });
});

describe('MdNavigationBar landmark', () => {
  it('names the landmark and hides the badge number behind its label', () => {
    const wrapper = mount(MdNavigationBar, { props: { ariaLabel: 'Ana menü', items: [{ label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread' }] } });
    expect(wrapper.element.tagName).toBe('NAV');
    expect(wrapper.attributes('aria-label')).toBe('Ana menü');
    expect(wrapper.find('.md-navigation-tab__badge').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.md-navigation-tab__badge-label').text()).toBe('3 unread');
  });
});

describe('MdListItem link', () => {
  it('covers the row with one named link and keeps the row itself out of the tab order', () => {
    const wrapper = mount(MdListItem, { props: { headline: 'Inbox', to: { name: 'inbox' }, selected: true, interactive: true }, ...withRouter });
    const link = wrapper.get('a');
    expect(link.attributes()).toMatchObject({ href: '/app/inbox', 'aria-current': 'page' });
    expect(wrapper.get(`#${link.attributes('aria-labelledby')}`).text()).toContain('Inbox');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('tabindex')).toBeUndefined();
  });

  it('emits one click and ignores row keys that belong to the link', async () => {
    const wrapper = mount(MdListItem, { props: { headline: 'Help', href: '/help' } });
    await click(wrapper.get('a'));
    await wrapper.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('click')).toHaveLength(1);
  });
});
