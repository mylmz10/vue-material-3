import MdFabExtended from '../../../src/components/fab/MdFabExtended.vue';

export default {
  title: 'Components/Fab',
  component: MdFabExtended,
  argTypes: { size: { control: 'select', options: [undefined, 'small', 'medium', 'large'] } },
};

const Template = (args) => ({
  components: { MdFabExtended },
  setup() {
    return { args };
  },
  template: `<MdFabExtended v-bind="args"></MdFabExtended>`,
});

export const FabExtended = Template.bind({});
FabExtended.args = {
  icon: 'local_taxi',
  label: 'Extended',
};

export const FabExtendedSizes = () => ({
  components: { MdFabExtended },
  template: `<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
    <MdFabExtended v-for="size in ['small', 'medium', 'large']" :key="size" :size="size" icon="edit" label="Compose" color="primary" />
  </div>`,
});
