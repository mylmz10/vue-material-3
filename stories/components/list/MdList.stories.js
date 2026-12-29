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
