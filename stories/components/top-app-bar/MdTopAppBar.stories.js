import MdSearch from '../../../src/components/search/MdSearch.vue';
import MdTopAppBar from '../../../src/components/top-app-bar/MdTopAppBar.vue';
export default { title: 'Components/TopAppBar', component: MdTopAppBar };
const actions = [
  { icon: 'search', label: 'Search' },
  { icon: 'more_vert', label: 'More options' },
];
export const Small = { args: { title: 'Library', navigationIcon: 'menu', actions } };
export const CenterAligned = { args: { ...Small.args, variant: 'center-aligned' } };
export const Medium = { args: { ...Small.args, variant: 'medium' } };
export const Large = { args: { ...Small.args, title: 'A long library title that keeps actions reachable on smaller screens', variant: 'large' } };
export const MediumFlexible = { args: { ...Small.args, subtitle: '24 books', variant: 'medium-flexible' } };
export const LargeFlexible = { args: { ...Small.args, subtitle: '24 books', variant: 'large-flexible', centered: true } };
export const Search = {
  render: () => ({
    components: { MdSearch, MdTopAppBar },
    setup: () => ({ actions }),
    template:
      '<MdTopAppBar variant="search" title="Library" navigation-icon="menu" :actions="actions"><template #search><MdSearch placeholder="Search library" trailing-icon="" /></template></MdTopAppBar>',
  }),
};
export const Collapsing = {
  render: () => ({
    components: { MdTopAppBar },
    setup: () => ({ actions }),
    template:
      '<div id="app-bar-scroll-demo" style="height:300px;overflow:auto"><MdTopAppBar title="Library" variant="large" scroll-behavior="collapse" scroll-target="#app-bar-scroll-demo" navigation-icon="menu" :actions="actions" /><div style="height:1000px;padding:16px">Scroll to collapse the title.</div></div>',
  }),
};
