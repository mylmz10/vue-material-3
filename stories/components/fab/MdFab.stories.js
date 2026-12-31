import MdFab from '../../../src/components/fab/MdFab.vue';

export default {
  title: 'Components/Fab',
  component: MdFab,
  argTypes: { color: { control: 'select', options: ['surface', 'primary', 'secondary', 'tertiary'] } },
};

const Template = (args) => ({
  components: { MdFab },
  setup() {
    return { args };
  },
  template: `<MdFab v-bind="args"></MdFab>`,
});

export const Fab = Template.bind({});
Fab.args = {
  icon: 'local_taxi',
  size: 'medium',
};
