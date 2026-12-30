import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdFilledButton from '@/components/button/MdFilledButton.vue';
import MdTextButton from '@/components/button/MdTextButton.vue';

describe('button size, shape and toggle', () => {
  it('keeps the default look until one of them is set', async () => {
    const wrapper = mount(MdFilledButton, { props: { label: 'Save' } });
    expect(wrapper.classes()).toEqual(['md-button', 'md-filled-button']);
    expect(wrapper.attributes('aria-pressed')).toBeUndefined();

    await wrapper.setProps({ shape: 'square' });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['md-button--small', 'md-button--square']));
    await wrapper.setProps({ size: 'xlarge' });
    expect(wrapper.classes()).toContain('md-button--xlarge');
    expect(wrapper.classes()).not.toContain('md-button--small');
  });

  it('shows a leading icon before the label', () => {
    const wrapper = mount(MdTextButton, { props: { label: 'Edit', icon: 'edit' } });
    expect(wrapper.get('.md-button__leading-icon').element.compareDocumentPosition(wrapper.get('.md-button__label').element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('toggles by itself', async () => {
    const wrapper = mount(MdFilledButton, { props: { label: 'Bold', toggle: true } });
    await wrapper.trigger('click');
    expect(wrapper.attributes('aria-pressed')).toBe('true');
    expect(wrapper.classes()).toContain('md-button--selected');
  });

  it('waits for the parent when selected is bound', async () => {
    const changes = [];
    const wrapper = mount(MdFilledButton, { props: { label: 'Bold', toggle: true, selected: false, 'onUpdate:selected': (value) => changes.push(value) } });
    await wrapper.trigger('click');
    expect(changes).toEqual([true]);
    expect(wrapper.attributes('aria-pressed')).toBe('false');
    await wrapper.setProps({ selected: true });
    expect(wrapper.attributes('aria-pressed')).toBe('true');
  });

  it('does not toggle while soft disabled or as a link', async () => {
    const wrapper = mount(MdFilledButton, { props: { label: 'Bold', toggle: true, softDisabled: true } });
    await wrapper.trigger('click');
    expect(wrapper.attributes('aria-pressed')).toBe('false');
    expect(mount(MdFilledButton, { props: { label: 'Docs', toggle: true, href: '/docs' } }).attributes('aria-pressed')).toBeUndefined();
  });
});
