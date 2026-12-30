import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import Inbox from '../../docs/examples/Inbox.vue';

describe('inbox example', () => {
  let wrapper;
  const rows = () => wrapper.findAll('[data-message]');
  const row = (id) => wrapper.get(`[data-message="${id}"]`);
  const button = (label) => wrapper.get(`button[aria-label="${label}"]`);

  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    wrapper = mount(Inbox, { attachTo: document.body });
  });
  afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('opens a message, marks it as read, and goes back to the list', async () => {
    expect(row(2).text()).toContain('Unread');
    await row(2).trigger('click');
    expect(wrapper.classes()).toContain('inbox--reading');
    expect(wrapper.get('.inbox__subject').text()).toBe('Design review notes');
    expect(row(2).text()).not.toContain('Unread');
    await button('Back to messages').trigger('click');
    expect(wrapper.classes()).not.toContain('inbox--reading');
  });

  it('filters by search text and unread state', async () => {
    await wrapper.get('input[placeholder="Search mail"]').setValue('basil');
    expect(rows()).toHaveLength(1);
    await button('Clear search').trigger('click');
    expect(rows()).toHaveLength(8);
    await button('Show unread only').trigger('click');
    expect(rows()).toHaveLength(2);
  });

  it('archives a message and restores it with undo', async () => {
    await row(2).trigger('click');
    await button('Archive message').trigger('click');
    expect(wrapper.find('[data-message="2"]').exists()).toBe(false);
    await wrapper.get('.md-snackbar__action-text').trigger('click');
    expect(wrapper.find('[data-message="2"]').exists()).toBe(true);
  });

  it('sends a reply to the Sent mailbox', async () => {
    await wrapper.get('.inbox__message button').trigger('click');
    await flushPromises();
    const fields = wrapper.findAll('#inbox-compose input');
    expect(fields[1].element.value).toBe('Re: Trail plan for Saturday');
    await fields[2].setValue('See you there');
    await wrapper.get('#inbox-compose').trigger('submit');
    await wrapper.findAll('.md-navigation-tab')[2].trigger('click');
    expect(rows()[0].text()).toContain('See you there');
  });
});
