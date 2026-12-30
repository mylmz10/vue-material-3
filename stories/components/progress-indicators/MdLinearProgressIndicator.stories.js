import MdCircularProgressIndicator from '../../../src/components/progress-indicator/MdCircularProgressIndicator.vue';

export default {
  title: 'Components/Progress Indicators',
  component: MdCircularProgressIndicator,
  argTypes: {
    wavy: { control: 'boolean' },
    thick: { control: 'boolean' },
  },
};

const Template = (args) => ({
  components: { MdCircularProgressIndicator },
  setup() {
    return { args };
  },
  template: `<MdCircularProgressIndicator v-bind="args" />`,
});

export const CircularProgressIndicator = Template.bind({});
CircularProgressIndicator.args = {
  value: 40,
  indeterminate: true,
};

export const WavyCircularProgressIndicator = Template.bind({});
WavyCircularProgressIndicator.args = {
  value: 40,
  wavy: true,
};
