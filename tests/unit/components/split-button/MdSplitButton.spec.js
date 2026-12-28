import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import MdSplitButton from '@/components/split-button/MdSplitButton.vue';
import MdMenuItem from '@/components/menu/MdMenuItem.vue';

let wrapper;
const mountSplit = (props = {}) =>
  (wrapper = mount(MdSplitButton, {
    attachTo: document.body,
    props: { label: 'Send', ...props },
    slots: { menu: '<MdMenuItem label="Schedule" value="schedule" /><MdMenuItem label="Save draft" value="draft" />' },
    global: { components: { MdMenuItem } },
  }));
const leading = () => wrapper.get('.md-split-button__leading');
const trailing = () => wrapper.get('.md-split-button__trailing');

afterEach(() => wrapper.unmount());

describe('MdSplitButton', () => {
  it('runs the main action without opening the menu', async () => {
    mountSplit();
    await leading().trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('opens a named menu, reports the choice and returns focus', async () => {
    mountSplit({ menuLabel: 'Send options' });
    expect(trailing().attributes()).toMatchObject({ 'aria-label': 'Send options', 'aria-haspopup': 'menu', 'aria-expanded': 'false' });
    expect(wrapper.get('[role="menu"]').attributes('id')).toBe(trailing().attributes('aria-controls'));

    await trailing().trigger('click');
    await nextTick();
    expect(trailing().attributes('aria-expanded')).toBe('true');
    expect(wrapper.classes()).toContain('md-split-button--open');
    expect(document.activeElement.textContent).toContain('Schedule');

    await wrapper.findAll('[role="menuitem"]')[1].trigger('click');
    await nextTick();
    expect(wrapper.emitted('select')).toEqual([[{ label: 'Save draft', value: 'draft' }]]);
    expect(wrapper.emitted('update:open')).toEqual([[true], [false]]);
    expect(wrapper.emitted('click')).toBeUndefined();
    expect(document.activeElement).toBe(trailing().element);
  });

  it('follows v-model:open', async () => {
    mountSplit({ open: true });
    expect(trailing().attributes('aria-expanded')).toBe('true');
    await wrapper.setProps({ open: false });
    expect(trailing().attributes('aria-expanded')).toBe('false');
  });

  it('disables both halves or only the menu', async () => {
    mountSplit({ disabled: true });
    expect([leading().element.disabled, trailing().element.disabled]).toEqual([true, true]);
    await wrapper.setProps({ disabled: false, menuDisabled: true });
    expect([leading().element.disabled, trailing().element.disabled]).toEqual([false, true]);
  });

  it.each([
    ['filled', 'md-filled-button'],
    ['tonal', 'md-filled-tonal-button'],
    ['elevated', 'md-elevated-button'],
    ['outlined', 'md-outlined-button'],
  ])('uses the %s button for both halves', (color, className) => {
    mountSplit({ color, size: 'large' });
    expect(wrapper.findAll(`.${className}.md-button--large`)).toHaveLength(2);
  });
});
