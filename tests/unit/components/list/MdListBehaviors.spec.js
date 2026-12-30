import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { h, nextTick, ref } from 'vue';
import MdList from '@/components/list/MdList.vue';
import MdListDragHandle from '@/components/list/MdListDragHandle.vue';
import MdListGroup from '@/components/list/MdListGroup.vue';
import MdListItem from '@/components/list/MdListItem.vue';
import MdListSwipeItem from '@/components/list/MdListSwipeItem.vue';

describe('list behaviors', () => {
  let wrapper;
  afterEach(() => wrapper.unmount());
  const render = (component, options) => (wrapper = mount(component, { attachTo: document.body, ...options }));

  it('opens a group from its row and hides the closed items from everyone', async () => {
    render(MdListGroup, { props: { headline: 'Labels' }, slots: { default: () => h(MdListItem, { headline: 'Work' }) } });
    const row = wrapper.get('[role="button"]');
    const panel = wrapper.get(`[id="${row.attributes('aria-controls')}"]`);
    expect(row.element.tagName).toBe('DIV');
    expect(row.attributes('aria-expanded')).toBe('false');
    expect(panel.element.hasAttribute('inert')).toBe(true);
    expect(panel.get('.md-list-item').element.tagName).toBe('LI');
    await row.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('update:expanded')).toEqual([[true]]);
    expect(row.attributes('aria-expanded')).toBe('true');
    expect(panel.element.hasAttribute('inert')).toBe(false);
  });

  it('shows swipe actions on focus and puts them away without activating the item', async () => {
    const clicks = [];
    render(MdListSwipeItem, {
      slots: {
        default: () => h(MdListItem, { interactive: true, headline: 'Mail', onClick: () => clicks.push('item') }),
        actions: ({ close }) => h('button', { onClick: () => (clicks.push('action'), close()) }, 'Archive'),
      },
    });
    expect(wrapper.findAll('li')).toHaveLength(1);
    const item = wrapper.get('.md-list-item');
    await item.trigger('click');
    await wrapper.get('button').trigger('focusin');
    await item.trigger('click');
    expect(wrapper.emitted('update:revealed')).toEqual([[true], [false]]);
    expect(clicks).toEqual(['item']);
    await wrapper.get('button').trigger('focusin');
    await wrapper.get('button').trigger('click');
    expect(clicks).toEqual(['item', 'action']);
    expect(wrapper.classes()).not.toContain('md-list-swipe--revealed');
    await wrapper.setProps({ revealed: true });
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(wrapper.emitted('update:revealed').at(-1)).toEqual([false]);
  });

  it('moves rows with the arrow keys, keeps the focus and announces the position', async () => {
    const names = ref(['One', 'Two', 'Three']);
    const moves = [];
    const onReorder = ({ from, to }) => {
      moves.push([from, to]);
      names.value.splice(to, 0, ...names.value.splice(from, 1));
    };
    render({
      render: () =>
        h(MdList, { onReorder, moveMessage: (position, total) => `${position}/${total}` }, () => [
          h(MdListItem, { key: 'fixed', headline: 'Fixed' }),
          ...names.value.map((name) => h(MdListItem, { key: name, headline: name }, { end: () => h(MdListDragHandle, { label: name }) })),
        ]),
    });
    const handle = document.querySelector('[aria-label="Three"]');
    const press = async (key) => {
      handle.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await nextTick();
      await nextTick();
    };
    handle.focus();
    await press('ArrowDown');
    expect(moves).toEqual([]);
    await press('ArrowUp');
    expect(moves).toEqual([[2, 1]]);
    expect(names.value).toEqual(['One', 'Three', 'Two']);
    expect(document.activeElement).toBe(handle);
    expect(document.querySelector('body > [role="status"]').textContent).toBe('2/3');
  });
});
