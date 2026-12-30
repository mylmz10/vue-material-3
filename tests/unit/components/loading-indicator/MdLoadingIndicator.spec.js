import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdLoadingIndicator from '@/components/loading-indicator/MdLoadingIndicator.vue';

describe('MdLoadingIndicator', () => {
  it('is a named progressbar without a value', () => {
    const wrapper = mount(MdLoadingIndicator);
    expect(wrapper.attributes()).toMatchObject({ role: 'progressbar', 'aria-label': 'Loading' });
    expect(wrapper.attributes('aria-valuenow')).toBeUndefined();
  });

  it('takes a name, a size and a container', () => {
    const wrapper = mount(MdLoadingIndicator, { props: { ariaLabel: 'Loading messages', size: 96, contained: true } });
    expect(wrapper.attributes('aria-label')).toBe('Loading messages');
    expect(wrapper.element.style.getPropertyValue('--md-loading-indicator-size')).toBe('96px');
    expect(wrapper.classes()).toContain('md-loading-indicator--contained');
  });
});
