import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import MdFabMenu from '@/components/fab-menu/MdFabMenu.vue';

const items = [{ label: 'Document', icon: 'description', value: 'doc' }, { label: 'Folder', disabled: true }, { label: 'Photo' }];
let wrapper;
const mountMenu = (props = {}) => (wrapper = mount(MdFabMenu, { attachTo: document.body, props: { label: 'Create', items, ...props } }));
const fab = () => wrapper.get('.md-fab');

afterEach(() => wrapper.unmount());

describe('MdFabMenu', () => {
  it('turns the FAB into a close button and back', async () => {
    mountMenu();
    expect(fab().attributes()).toMatchObject({ 'aria-label': 'Create', 'aria-expanded': 'false', 'aria-haspopup': 'menu' });
    await fab().trigger('click');
    expect(fab().get('.md-icon').text()).toBe('close');
    expect(fab().attributes('aria-expanded')).toBe('true');
    await fab().trigger('click');
    expect(fab().get('.md-icon').text()).toBe('add');
    expect(wrapper.emitted('update:open')).toEqual([[true], [false]]);
  });

  it('moves through enabled items with the keyboard and reports the choice', async () => {
    mountMenu();
    await fab().trigger('keydown', { key: 'Enter' });
    await nextTick();
    expect(document.activeElement.textContent).toContain('Document');
    await wrapper.get('[role="menu"]').trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement.textContent).toContain('Photo');
    document.activeElement.click();
    await nextTick();
    await nextTick();
    expect(wrapper.emitted('select')).toEqual([[{ label: 'Photo', value: 'Photo' }]]);
    expect(document.activeElement).toBe(fab().element);
  });

  it('follows v-model:open, color and size', async () => {
    mountMenu({ open: true, color: 'tertiary', size: 'large' });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['md-fab-menu--open', 'md-fab-menu--tertiary', 'md-fab-menu--large']));
    await wrapper.setProps({ open: false });
    expect(fab().attributes('aria-expanded')).toBe('false');
  });
});
