import { ref } from 'vue';
import MdIconButton from '../../../src/components/icon-button/MdIconButton.vue';
import MdListDragHandle from '../../../src/components/list/MdListDragHandle.vue';
import MdListGroup from '../../../src/components/list/MdListGroup.vue';
import MdListSwipeItem from '../../../src/components/list/MdListSwipeItem.vue';
import MdList from '../../../src/components/list/MdList.vue';
import MdListItem from '../../../src/components/list/MdListItem.vue';
import MdListDivider from '../../../src/components/list/MdListDivider.vue';

export default {
  title: 'Components/List',
  component: MdList,
};

const Template = (args) => ({
  components: { MdList, MdListItem, MdListDivider },
  setup() {
    return { args };
  },
  template: `<MdList>
    <MdListItem headline="Wi-Fi" icon="wifi" trailing-text="On" />
    <MdListItem headline="Bluetooth" icon="bluetooth" trailing-text="Off" />
    <MdListDivider />
    <MdListItem
      headline="Notifications"
      supporting-text="Manage app notifications"
      :supporting-text-multiline="2"
      icon="notifications"
    />
  </MdList>`,
});

export const List = Template.bind({});

export const Segmented = () => ({
  components: { MdList, MdListItem },
  template: `<div style="padding: 16px; background: var(--md-sys-color-surface-container)">
    <MdList variant="segmented">
      <MdListItem interactive selected headline="Inbox" supporting-text="3 new messages" icon="inbox" trailing-text="3" />
      <MdListItem interactive headline="Starred" icon="star" />
      <MdListItem interactive headline="Sent" icon="send" />
    </MdList>
  </div>`,
});

const surface = (content) => `<div style="padding: 16px; background: var(--md-sys-color-surface-container)">${content}</div>`;

export const Expandable = () => ({
  components: { MdList, MdListGroup, MdListItem },
  setup: () => ({ expanded: ref(true) }),
  template: surface(`<MdList variant="segmented">
    <MdListItem interactive headline="Inbox" icon="inbox" />
    <MdListGroup v-model:expanded="expanded" headline="Labels" icon="label">
      <MdListItem interactive headline="Work" icon="work" />
      <MdListItem interactive headline="Travel" icon="flight" />
    </MdListGroup>
  </MdList>`),
});

export const SwipeActions = () => ({
  components: { MdIconButton, MdList, MdListItem, MdListSwipeItem },
  template: surface(`<MdList variant="segmented">
    <MdListSwipeItem v-for="name in ['Ada', 'Grace']" :key="name" :revealed="name === 'Ada'" :actions-label="'Actions for ' + name">
      <MdListItem interactive :headline="name" icon="mail" />
      <template #actions="{ close }"><MdIconButton tonal icon="archive" :aria-label="'Archive ' + name" @click="close" /></template>
    </MdListSwipeItem>
  </MdList>`),
});

export const Reorderable = () => ({
  components: { MdList, MdListDragHandle, MdListItem },
  setup() {
    const stops = ref(['Lisbon', 'Porto', 'Madrid']);
    return { stops, move: ({ from, to }) => stops.value.splice(to, 0, ...stops.value.splice(from, 1)) };
  },
  template: surface(`<MdList variant="segmented" @reorder="move">
    <MdListItem v-for="stop in stops" :key="stop" :headline="stop">
      <template #end><MdListDragHandle :label="'Move ' + stop" /></template>
    </MdListItem>
  </MdList>`),
});
