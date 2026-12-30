import { ref } from 'vue';
import MdIconButton from '../../../src/components/icon-button/MdIconButton.vue';
import MdNavigationRail from '../../../src/components/navigation-rail/MdNavigationRail.vue';
export default { title: 'Components/NavigationRail', component: MdNavigationRail };
export const Standard = {
  render: () => ({
    components: { MdNavigationRail },
    setup: () => ({
      selected: ref(0),
      items: [
        { label: 'Home', icon: 'home' },
        { label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread messages' },
        { label: 'Settings', icon: 'settings' },
      ],
    }),
    template: '<MdNavigationRail v-model="selected" :items="items" />',
  }),
};
export const Modal = {
  render: () => ({
    components: { MdNavigationRail, MdIconButton },
    setup: () => ({
      open: ref(false),
      selected: ref(0),
      items: [
        { label: 'Home', icon: 'home' },
        { label: 'Inbox', icon: 'mail', badge: 3, badgeLabel: '3 unread messages' },
      ],
    }),
    template: `<MdNavigationRail v-model="selected" v-model:expanded="open" variant="expressive" modal :items="items">
      <template #header="{ expanded }"><MdIconButton :icon="expanded ? 'menu_open' : 'menu'" :aria-label="expanded ? 'Close navigation' : 'Open navigation'" @click="open = !open" /></template>
    </MdNavigationRail>`,
  }),
};
