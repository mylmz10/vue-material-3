import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdAvatar from '@/components/avatar/MdAvatar.vue';
import MdBadge from '@/components/badge/MdBadge.vue';
import MdCircularProgressIndicator from '@/components/progress-indicator/MdCircularProgressIndicator.vue';
import MdDivider from '@/components/divider/MdDivider.vue';
import MdIcon from '@/components/icon/MdIcon.vue';
import MdLinearProgressIndicator from '@/components/progress-indicator/MdLinearProgressIndicator.vue';

describe('visual primitives', () => {
  it('renders icon slot content', () => {
    const wrapper = mount(MdIcon, {
      slots: {
        default: 'settings',
      },
    });

    expect(wrapper.get('.material-symbols-outlined').text()).toBe('settings');
  });

  it('renders badge value and large class when populated', () => {
    const wrapper = mount(MdBadge, {
      props: {
        value: 9,
        absolute: false,
      },
    });

    expect(wrapper.classes()).toContain('md-badge--large');
    expect(wrapper.classes()).not.toContain('md-badge--absolute');
    expect(wrapper.text()).toContain('9');
  });

  it('renders zero as a number badge', () => {
    const wrapper = mount(MdBadge, {
      props: { value: 0 },
    });

    expect(wrapper.classes()).toContain('md-badge--large');
    expect(wrapper.text()).toContain('0');
  });

  it('renders avatar initials', () => {
    const wrapper = mount(MdAvatar, {
      props: {
        initials: 'VM',
      },
    });

    expect(wrapper.text()).toContain('VM');
  });

  it('uses initials as image alt text and renders initials only as a fallback', () => {
    const wrapper = mount(MdAvatar, {
      props: { image: '/avatar.png', initials: 'VM' },
    });

    expect(wrapper.get('img').attributes('alt')).toBe('VM');
    expect(wrapper.findAll('.md-avatar > div')).toHaveLength(0);
  });

  it('renders divider with requested tag and orientation', () => {
    const wrapper = mount(MdDivider, {
      props: {
        tag: 'li',
        vertical: true,
      },
    });

    expect(wrapper.element.tagName).toBe('LI');
    expect(wrapper.classes()).toContain('md-divider--vertical');
  });

  it('renders determinate and indeterminate linear progress states', async () => {
    const wrapper = mount(MdLinearProgressIndicator, {
      props: {
        value: 35,
      },
    });

    expect(wrapper.get('.md-linear-progress-indicator__indicator').attributes('style')).toContain('35%');
    expect(wrapper.attributes('role')).toBe('progressbar');
    expect(wrapper.attributes('aria-valuenow')).toBe('35');

    await wrapper.setProps({ indeterminate: true });
    expect(wrapper.classes()).toContain('md-linear-progress-indicator--indeterminate');
    expect(wrapper.attributes('aria-valuenow')).toBeUndefined();
  });

  it.each([0, 35, 99, 100])('keeps an endpoint marker for determinate linear progress at %s percent', async (value) => {
    const wrapper = mount(MdLinearProgressIndicator, { props: { value } });
    expect(wrapper.get('.md-linear-progress-indicator__stop').attributes('aria-hidden')).toBe('true');
    expect(wrapper.get('.md-linear-progress-indicator__indicator').element.style.width).toBe(`${value}%`);
    await wrapper.setProps({ indeterminate: true });
    expect(wrapper.find('.md-linear-progress-indicator__stop').exists()).toBe(false);
    await wrapper.setProps({ indeterminate: false });
    expect(wrapper.find('.md-linear-progress-indicator__stop').exists()).toBe(true);
    wrapper.unmount();
  });

  it('renders circular progress value and indeterminate mode', async () => {
    const wrapper = mount(MdCircularProgressIndicator, {
      props: {
        value: 72,
      },
    });

    expect(wrapper.attributes('value')).toBe('72');
    expect(wrapper.find('.md-linear-progress-indicator__stop').exists()).toBe(false);

    await wrapper.setProps({ indeterminate: true });
    expect(wrapper.attributes('value')).toBeUndefined();
    expect(wrapper.classes()).toContain('md-circular-progress-indicator--indeterminate');
  });

  it.each([MdLinearProgressIndicator, MdCircularProgressIndicator])('draws a wave that flattens near both ends', async (component) => {
    const wrapper = mount(component, { props: { value: 50, wavy: true } });
    const path = () => wrapper.findAll('path').at(-1).attributes('d');
    const wave = path();
    expect(wrapper.attributes()).toMatchObject({ role: 'progressbar', 'aria-valuenow': '50' });
    expect(wrapper.element.style.getPropertyValue('--md-progress-end')).toBe('50');
    await wrapper.setProps({ value: 100 });
    expect(path()).not.toBe(wave);
    await wrapper.setProps({ indeterminate: true });
    expect(wrapper.attributes('aria-valuenow')).toBeUndefined();
    await wrapper.setProps({ wavy: false });
    expect(wrapper.find('svg').exists()).toBe(false);
  });
});
