import MdLinearProgressIndicator from '../../../src/components/progress-indicator/MdLinearProgressIndicator.vue';

export default {
  title: 'Components/Progress Indicators',
  component: MdLinearProgressIndicator,
  argTypes: {
    wavy: { control: 'boolean' },
    thick: { control: 'boolean' },
  },
};

const Template = (args) => ({
  components: { MdLinearProgressIndicator },
  setup() {
    return { args };
  },
  template: `<MdLinearProgressIndicator v-bind="args" />`,
});

export const LinearProgressIndicator = Template.bind({});
LinearProgressIndicator.args = {
  value: 40,
  indeterminate: true,
};

export const WavyLinearProgressIndicator = Template.bind({});
WavyLinearProgressIndicator.args = {
  value: 40,
  wavy: true,
};
