import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdCard from '@/components/card/MdCard.vue';

describe('MdCard', () => {
  it('does not activate an interactive card from nested controls', async () => {
    const wrapper = mount(MdCard, {
      props: { interactive: true },
      slots: { default: '<button><span>Nested action</span></button><a href="#details">Details</a><input aria-label="Name" /><span class="card-text">Card content</span>' },
    });
    await wrapper.get('button span').trigger('click');
    await wrapper.get('a').trigger('click');
    await wrapper.get('input').trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
    await wrapper.get('.card-text').trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
    wrapper.unmount();
  });

  it('renders header, avatar and footer actions', () => {
    const wrapper = mount(MdCard, {
      props: {
        type: 'outlined',
        headerTitle: 'Release wave',
        headerSubTitle: 'Storybook sync',
        avatarInitials: 'VM',
        actionButtonText: 'Publish',
        cancelButtonText: 'Cancel',
      },
      slots: {
        default: 'Card content',
      },
    });

    expect(wrapper.classes()).toContain('md-card--outlined');
    expect(wrapper.text()).toContain('Release wave');
    expect(wrapper.text()).toContain('Storybook sync');
    expect(wrapper.text()).toContain('VM');
    expect(wrapper.text()).toContain('Card content');
  });

  it('emits action and cancel events from footer buttons', async () => {
    const wrapper = mount(MdCard, {
      props: {
        actionButtonText: 'Save',
        cancelButtonText: 'Dismiss',
      },
    });

    await wrapper.get('.md-outlined-button').trigger('click');
    await wrapper.get('.md-filled-button').trigger('click');

    expect(wrapper.emitted('cancel')).toHaveLength(1);
    expect(wrapper.emitted('action')).toHaveLength(1);
  });

  it('activates interactive cards with the keyboard', async () => {
    const wrapper = mount(MdCard, {
      props: { interactive: true },
    });

    expect(wrapper.attributes('role')).toBe('button');
    expect(wrapper.attributes('tabindex')).toBe('0');

    await wrapper.trigger('keydown', { key: 'Enter' });
    await wrapper.trigger('keydown', { key: ' ' });

    expect(wrapper.emitted('click')).toHaveLength(2);
  });

  it('blocks a disabled card and its footer but keeps it focusable from script', async () => {
    const wrapper = mount(MdCard, { props: { interactive: true, disabled: true, actionButtonText: 'Save', cancelButtonText: 'Dismiss' }, slots: { default: '<span class="card-text">Body</span>' } });

    expect(wrapper.attributes()).toMatchObject({ role: 'button', tabindex: '-1', 'aria-disabled': 'true' });
    await wrapper.get('.card-text').trigger('click');
    await wrapper.trigger('keydown', { key: 'Enter' });
    await wrapper.trigger('keydown', { key: ' ' });
    expect(wrapper.findAll('button').every((button) => button.element.disabled)).toBe(true);
    expect(wrapper.emitted()).not.toHaveProperty('click');

    await wrapper.setProps({ disabled: false });
    expect(wrapper.attributes('tabindex')).toBe('0');
    expect(wrapper.attributes('aria-disabled')).toBeUndefined();
    await wrapper.get('.card-text').trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('shows a press on the card, not on its nested controls or while disabled', async () => {
    const wrapper = mount(MdCard, { props: { interactive: true }, slots: { default: '<button>Nested</button><span class="card-text">Body</span>' } });
    const pressed = () => wrapper.find('.md-card > .md-ripple .md-ripple-surface--pressed').exists();

    await wrapper.get('button').trigger('pointerdown', { button: 0 });
    expect(pressed()).toBe(false);
    await wrapper.setProps({ disabled: true });
    await wrapper.get('.card-text').trigger('pointerdown', { button: 0 });
    expect(pressed()).toBe(false);
    await wrapper.setProps({ disabled: false });
    await wrapper.get('.card-text').trigger('pointerdown', { button: 0 });
    expect(pressed()).toBe(true);
    wrapper.unmount();
    expect(mount(MdCard).find('.md-ripple').exists()).toBe(false);
  });
});
