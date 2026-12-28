import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import MdToolbar from '@/components/toolbar/MdToolbar.vue';

let wrapper;
const mountToolbar = (props = {}, slots = {}) =>
  (wrapper = mount(MdToolbar, {
    attachTo: document.body,
    props,
    slots: { default: '<button id="a">A</button><button id="b" disabled>B</button><button id="c">C</button><input id="d" />', fab: '<button id="fab">F</button>', ...slots },
  }));
const press = async (key) => {
  await wrapper.get(`#${document.activeElement.id}`).trigger('keydown', { key });
  return document.activeElement.id;
};

afterEach(() => {
  document.documentElement.dir = '';
  wrapper.unmount();
});

describe('MdToolbar', () => {
  it('moves focus over enabled controls with the arrow keys', async () => {
    mountToolbar();
    wrapper.get('#a').element.focus();
    expect(await press('ArrowRight')).toBe('c');
    expect(await press('ArrowLeft')).toBe('a');
    expect(await press('ArrowLeft')).toBe('fab');
    expect(await press('ArrowRight')).toBe('a');
    expect(await press('End')).toBe('fab');
    expect(await press('Home')).toBe('a');
    expect(await press('ArrowDown')).toBe('a');
  });

  it('leaves arrow keys to text fields', async () => {
    mountToolbar();
    wrapper.get('#d').element.focus();
    expect(await press('ArrowLeft')).toBe('d');
  });

  it('uses the vertical arrows when vertical', async () => {
    mountToolbar({ orientation: 'vertical' });
    expect(wrapper.attributes()).toMatchObject({ role: 'toolbar', 'aria-orientation': 'vertical' });
    wrapper.get('#a').element.focus();
    expect(await press('ArrowDown')).toBe('c');
    expect(await press('ArrowRight')).toBe('c');
  });

  it('keeps docked toolbars horizontal and without a FAB', () => {
    mountToolbar({ variant: 'docked', orientation: 'vertical' });
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal');
    expect(wrapper.classes()).not.toContain('md-toolbar--vertical');
    expect(wrapper.find('#fab').exists()).toBe(false);
  });
});
