import MdFabMenu from '../../../src/components/fab-menu/MdFabMenu.vue';

export default {
  title: 'Components/FAB Menu',
  component: MdFabMenu,
  argTypes: {
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
  },
};

const Template = (args) => ({
  components: { MdFabMenu },
  setup() {
    return { args };
  },
  template: `<div style="display: flex; justify-content: flex-end; padding-top: 280px"><MdFabMenu v-bind="args" /></div>`,
});

export const FabMenu = Template.bind({});
FabMenu.args = {
  label: 'Create',
  icon: 'add',
  color: 'primary',
  size: 'medium',
  items: [
    { label: 'Document', icon: 'description' },
    { label: 'Photo', icon: 'photo_camera' },
    { label: 'Folder', icon: 'folder' },
  ],
  disabled: false,
};
