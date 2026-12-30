import MdSplitButton from '../../../src/components/split-button/MdSplitButton.vue';
import MdMenuItem from '../../../src/components/menu/MdMenuItem.vue';

export default {
  title: 'Components/Split Button',
  component: MdSplitButton,
  argTypes: {
    color: { control: 'select', options: ['filled', 'tonal', 'elevated', 'outlined'] },
    size: { control: 'select', options: ['xsmall', 'small', 'medium', 'large', 'xlarge'] },
  },
};

const Template = (args) => ({
  components: { MdSplitButton, MdMenuItem },
  setup() {
    return { args };
  },
  template: `<MdSplitButton v-bind="args"><template #menu><MdMenuItem icon="schedule_send" label="Schedule" /><MdMenuItem icon="draft" label="Save draft" /></template></MdSplitButton>`,
});

export const SplitButton = Template.bind({});
SplitButton.args = {
  label: 'Send',
  icon: 'send',
  color: 'filled',
  size: 'small',
  menuLabel: 'More send options',
  disabled: false,
  menuDisabled: false,
};
