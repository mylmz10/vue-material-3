import { ref } from 'vue';
import MdSearch from '../../../src/components/search/MdSearch.vue';
import MdSearchView from '../../../src/components/search/MdSearchView.vue';
import MdList from '../../../src/components/list/MdList.vue';
import MdListItem from '../../../src/components/list/MdListItem.vue';
export default {
  title: 'Components/Search',
  component: MdSearch,
  args: {
    modelValue: '',
    placeholder: 'Search trips',
    supportingText: '',
    twoLine: false,
    showAvatar: false,
  },
};

const Template = (args) => ({
  components: { MdSearch },
  setup() {
    const value = ref(args.modelValue);
    return { args, value };
  },
  template: `<div style="max-width: 560px;">
    <MdSearch
      v-model="value"
      :placeholder="args.placeholder"
      :supporting-text="args.supportingText"
      :two-line="args.twoLine"
      :show-avatar="args.showAvatar"
    />
  </div>`,
});

export const Search = Template.bind({});

export const SearchView = () => ({
  components: { MdSearchView, MdList, MdListItem },
  setup: () => ({ value: ref(''), trips: ['Lisbon', 'Istanbul', 'Tokyo'] }),
  template: `<div style="max-width: 560px;">
    <MdSearchView v-model="value" placeholder="Search trips" aria-label="Search trips">
      <template #default="{ query, close }">
        <MdList>
          <MdListItem v-for="trip in trips.filter((name) => name.toLowerCase().includes(query.toLowerCase()))" :key="trip" interactive icon="history" :headline="trip" @click="value = trip; close()" />
        </MdList>
      </template>
    </MdSearchView>
  </div>`,
});
