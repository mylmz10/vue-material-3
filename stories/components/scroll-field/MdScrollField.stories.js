import { ref } from 'vue';
import MdScrollField from '../../../src/components/scroll-field/MdScrollField.vue';

export default {
  title: 'Components/Scroll Field',
  component: MdScrollField,
  argTypes: { size: { control: 'select', options: ['small', 'medium', 'large'] } },
};

const Template = (args) => ({
  components: { MdScrollField },
  setup() {
    const value = ref(args.modelValue);
    return { args, value };
  },
  template: `<MdScrollField v-bind="args" v-model="value" />`,
});

export const ScrollField = Template.bind({});
ScrollField.args = { modelValue: 7, min: 0, max: 59, step: 1, digits: 2, loop: true, size: 'small', disabled: false, ariaLabel: 'Minutes' };

export const Words = Template.bind({});
Words.args = { modelValue: 'Medium', items: ['Low', 'Medium', 'High'], size: 'large', ariaLabel: 'Heat' };
