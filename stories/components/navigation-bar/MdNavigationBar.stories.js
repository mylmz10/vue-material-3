import { ref } from 'vue';
import MdNavigationBar from '../../../src/components/navigation-bar/MdNavigationBar.vue';

export default {
  title: 'Components/NavigationBar',
  component: MdNavigationBar,
  argTypes: {
    variant: { control: 'select', options: ['baseline', 'expressive'] },
    itemLayout: { control: 'select', options: ['auto', 'vertical', 'horizontal'] },
  },
  args: {
    modelValue: 0,
    items: [
      { label: 'Flights', activeIcon: 'flight' },
      { label: 'Trips', activeIcon: 'luggage' },
      { label: 'Explore', activeIcon: 'explore' },
    ],
  },
};

const Template = (args) => ({
  components: { MdNavigationBar },
  setup() {
    const activeIndex = ref(args.modelValue);
    return { args, activeIndex };
  },
  template: `<div :style="{ maxWidth: args.variant === 'expressive' ? '720px' : '420px' }">
    <MdNavigationBar v-model="activeIndex" :items="args.items" :variant="args.variant" :item-layout="args.itemLayout" />
  </div>`,
});

export const NavigationBar = Template.bind({});

export const Expressive = Template.bind({});
Expressive.args = { variant: 'expressive' };
