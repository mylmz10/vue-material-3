import MdToolbar from '../../../src/components/toolbar/MdToolbar.vue';
import MdFab from '../../../src/components/fab/MdFab.vue';
import MdIconButton from '../../../src/components/icon-button/MdIconButton.vue';

export default {
  title: 'Components/Toolbar',
  component: MdToolbar,
  argTypes: {
    variant: { control: 'select', options: ['floating', 'docked'] },
    color: { control: 'select', options: ['standard', 'vibrant'] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
};

const buttons = `
  <MdIconButton icon="undo" aria-label="Undo" />
  <MdIconButton icon="redo" aria-label="Redo" />
  <MdIconButton toggle selected icon="format_bold" aria-label="Bold" />
  <MdIconButton icon="more_vert" aria-label="More" />`;

const Template = (args) => ({
  components: { MdToolbar, MdFab, MdIconButton },
  setup() {
    return { args };
  },
  template: `<MdToolbar v-bind="args" aria-label="Editing">${buttons}<template #fab><MdFab icon="edit" aria-label="Edit" /></template></MdToolbar>`,
});

export const Floating = Template.bind({});
Floating.args = { variant: 'floating', color: 'standard', orientation: 'horizontal' };

export const Docked = Template.bind({});
Docked.args = { variant: 'docked', color: 'standard', orientation: 'horizontal' };
