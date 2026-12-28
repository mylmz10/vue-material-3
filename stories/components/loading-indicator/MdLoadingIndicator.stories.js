import MdLoadingIndicator from '../../../src/components/loading-indicator/MdLoadingIndicator.vue';

export default {
  title: 'Components/Loading Indicator',
  component: MdLoadingIndicator,
  argTypes: { size: { control: { type: 'range', min: 24, max: 240 } } },
};

const Template = (args) => ({
  components: { MdLoadingIndicator },
  setup() {
    return { args };
  },
  template: `<MdLoadingIndicator v-bind="args" />`,
});

export const LoadingIndicator = Template.bind({});
LoadingIndicator.args = { size: 48, contained: false, ariaLabel: 'Loading' };

export const Contained = Template.bind({});
Contained.args = { ...LoadingIndicator.args, contained: true };
