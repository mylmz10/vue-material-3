import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import Chat from '../../docs/examples/Chat.vue';

describe('chat example', () => {
  let wrapper;
  const render = (large = false) => {
    vi.stubGlobal('matchMedia', () => ({ matches: large, addEventListener() {}, removeEventListener() {} }));
    wrapper = mount(Chat, { attachTo: document.body });
    return wrapper.vm.$nextTick();
  };
  const row = (id) => wrapper.get(`[data-conversation="${id}"]`);
  afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('opens a conversation, clears its unread count, and goes back', async () => {
    await render();
    expect(row(2).find('.md-badge').exists()).toBe(true);
    await row(2).trigger('click');
    expect(wrapper.classes()).toContain('chat--reading');
    expect(wrapper.get('#chat-title').text()).toBe('Jordan Lee');
    expect(row(2).find('.md-badge').exists()).toBe(false);
    await wrapper.get('[aria-label="Back to chats"]').trigger('click');
    expect(wrapper.classes()).not.toContain('chat--reading');
  });

  it('sends a trimmed message and ignores an empty one', async () => {
    await render();
    const before = wrapper.findAll('.chat__bubble').length;
    await wrapper.get('.chat__composer').trigger('submit');
    expect(wrapper.findAll('.chat__bubble')).toHaveLength(before);
    await wrapper.get('.chat__composer input').setValue('  On my way  ');
    await wrapper.get('.chat__composer').trigger('submit');
    expect(wrapper.findAll('.chat__bubble').at(-1).text()).toBe('On my way');
    expect(wrapper.get('.chat__composer input').element.value).toBe('');
    expect(row(1).text()).toContain('On my way');
  });

  it('docks members on large windows and opens them as a dialog on smaller ones', async () => {
    await render(true);
    expect(wrapper.find('section.md-sheet--standard').exists()).toBe(true);
    wrapper.unmount();
    await render(false);
    expect(wrapper.find('.md-sheet').exists()).toBe(false);
    await wrapper.get('[aria-label="Show members"]').trigger('click');
    expect(wrapper.find('dialog.md-sheet').exists()).toBe(true);
  });
});
