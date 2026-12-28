import { ref } from 'vue';
import MdButtonGroup from '../../../src/components/button-group/MdButtonGroup.vue';

export default {
  title: 'Components/Button Group',
  component: MdButtonGroup,
  argTypes: {
    variant: { control: 'select', options: ['standard', 'connected'] },
    color: { control: 'select', options: ['filled', 'tonal', 'elevated', 'outlined'] },
    size: { control: 'select', options: ['xsmall', 'small', 'medium', 'large', 'xlarge'] },
    shape: { control: 'select', options: ['round', 'square'] },
  },
};

const Template = (args) => ({
  components: { MdButtonGroup },
  setup() {
    const value = ref(args.modelValue);
    return { args, value };
  },
  template: `<MdButtonGroup v-bind="args" v-model="value" aria-label="Range" />`,
});

const items = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
];

export const Standard = Template.bind({});
Standard.args = { variant: 'standard', color: 'filled', size: 'small', shape: 'round', items, modelValue: 'week' };

export const Connected = Template.bind({});
Connected.args = { ...Standard.args, variant: 'connected', color: 'tonal', required: true };
