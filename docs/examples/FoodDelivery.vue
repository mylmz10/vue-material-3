<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  MdBottomSheet,
  MdCard,
  MdChipSet,
  MdDivider,
  MdFilledButton,
  MdFilledTonalButton,
  MdFilterChip,
  MdIcon,
  MdList,
  MdListItem,
  MdMenu,
  MdMenuItem,
  MdOutlinedButton,
  MdRadio,
  MdSearch,
  MdSegmentedButtonSet,
  MdSideSheet,
  MdSnackbar,
  MdSwitch,
  MdTextButton,
} from 'vue-material-3';
import FoodQuantity from './FoodQuantity.vue';
import { categories, stores } from './foodStores';
import './foodDeliveryTheme.css';

const modes = [{ label: 'Delivery' }, { label: 'Pickup' }];
const addresses = [
  { label: 'Home', icon: 'home' },
  { label: 'Work', icon: 'work' },
];
const sorts = [
  { value: 'picked', label: 'Picked for you' },
  { value: 'rating', label: 'Rating' },
  { value: 'time', label: 'Fastest' },
];

const mode = ref(0);
const address = ref(0);
const query = ref('');
const category = ref(null);
const defaults = { sort: 'picked', prices: [], deals: false, topRated: false };
const filters = reactive({ ...defaults });
const pickup = computed(() => mode.value === 1);

// Filters stay on the page in expanded windows. Otherwise they open in a sheet,
// from the bottom on phones and from the side on tablets.
const compact = ref(false);
const expanded = ref(true);
const sheet = computed(() => (compact.value ? MdBottomSheet : MdSideSheet));
const filtersOpen = ref(false);
const filterProps = computed(() =>
  expanded.value
    ? { 'aria-label': 'Filters' }
    : { modal: true, headline: 'Filters', closeLabel: 'Close filters', modelValue: filtersOpen.value, 'onUpdate:modelValue': (value) => (filtersOpen.value = value) }
);
let queries = [];
function syncWindow() {
  [compact.value, expanded.value] = queries.map((item) => item.matches);
  if (expanded.value) filtersOpen.value = false;
}
onMounted(() => {
  queries = ['(max-width: 599.98px)', '(min-width: 840px)'].map((item) => window.matchMedia(item));
  queries.forEach((item) => item.addEventListener('change', syncWindow));
  syncWindow();
});
onBeforeUnmount(() => queries.forEach((item) => item.removeEventListener('change', syncWindow)));

const visibleStores = computed(() => {
  const text = query.value.trim().toLowerCase();
  const result = stores.filter(
    (store) =>
      (!category.value || store.category === category.value) &&
      (!filters.prices.length || filters.prices.includes(store.priceLevel)) &&
      (!filters.deals || store.deal) &&
      (!filters.topRated || store.rating >= 4.7) &&
      [store.name, store.category, ...store.menu.map((item) => item.name)].some((value) => value.toLowerCase().includes(text))
  );
  if (filters.sort === 'rating') result.sort((a, b) => b.rating - a.rating);
  if (filters.sort === 'time') result.sort((a, b) => a.minutes - b.minutes);
  return result;
});
const storeCount = computed(() => `${visibleStores.value.length} ${visibleStores.value.length === 1 ? 'store' : 'stores'}`);
const feeText = (store) => (pickup.value ? 'Free pickup' : store.fee ? `$${store.fee} delivery` : 'Free delivery');

function clearFilters() {
  Object.assign(filters, defaults, { prices: [] });
  category.value = null;
  query.value = '';
}

const storeOpen = ref(false);
const openStore = ref(null);
function showStore(store) {
  openStore.value = store;
  replacedCart.value = null;
  storeOpen.value = true;
}

const snackbar = reactive({ open: false, text: '' });
function notify(text) {
  Object.assign(snackbar, { open: true, text });
}

// A cart holds dishes from one store. `replacedCart` is the one a new store
// pushed out; the undo sits in the menu sheet, because a snackbar would be
// behind it.
const replacedCart = ref(null);
const storeInfo = ref(null);
const cartOpen = ref(false);
const cart = ref({ store: null, lines: [] });
const cartStatus = ref(null);
const cartCount = computed(() => cart.value.lines.reduce((sum, line) => sum + line.count, 0));
const subtotal = computed(() => cart.value.lines.reduce((sum, line) => sum + line.count * line.item.price, 0));
const fee = computed(() => (pickup.value || !cart.value.store ? 0 : cart.value.store.fee));
const countOf = (item) => cart.value.lines.find((line) => line.item.id === item.id)?.count ?? 0;

function add(store, item) {
  const previous = cart.value;
  const lines = previous.store?.id === store.id ? previous.lines : [];
  const known = lines.some((line) => line.item.id === item.id);
  cart.value = { store, lines: known ? lines.map((line) => (line.item.id === item.id ? { ...line, count: line.count + 1 } : line)) : [...lines, { item, count: 1 }] };
  if (previous.lines.length && previous.store.id !== store.id) replacedCart.value = previous;
}
function restoreCart() {
  cart.value = replacedCart.value;
  replacedCart.value = null;
  // The undo button is about to disappear.
  storeInfo.value?.focus();
}
async function remove(item) {
  const lines = cart.value.lines.map((line) => (line.item.id === item.id ? { ...line, count: line.count - 1 } : line)).filter((line) => line.count > 0);
  const lineRemoved = lines.length < cart.value.lines.length;
  cart.value = { store: lines.length ? cart.value.store : null, lines };
  // The row and its focused button are gone, so move focus to the item count.
  if (lineRemoved && cartOpen.value) {
    await nextTick();
    cartStatus.value?.focus();
  }
}
function placeOrder() {
  const { name, minutes } = cart.value.store;
  cart.value = { store: null, lines: [] };
  cartOpen.value = false;
  notify(pickup.value ? `Ready at ${name} in ${minutes} min` : `${name} will arrive in ${minutes} min`);
}
</script>

<template>
  <div class="food">
    <header class="food__header">
      <div class="food__row">
        <div class="food__brand"><MdIcon aria-hidden="true">restaurant</MdIcon><span>Market Street</span></div>
        <MdSegmentedButtonSet v-model="mode" class="food__modes" :items="modes" required role="group" aria-label="Order type" />
        <MdFilledButton trailing-icon="shopping_cart" class="food__cart" :label="`Cart · ${cartCount}`" @click="cartOpen = true" />
      </div>
      <div class="food__row">
        <MdMenu>
          <template #activator="{ onClick, onKeydown, ariaExpanded, ariaHaspopup }">
            <MdFilledTonalButton
              :label="addresses[address].label"
              trailing-icon="expand_more"
              :aria-label="`${pickup ? 'Pick up near' : 'Deliver to'} ${addresses[address].label}`"
              :aria-expanded="ariaExpanded"
              :aria-haspopup="ariaHaspopup"
              @click="onClick"
              @keydown="onKeydown"
            />
          </template>
          <MdMenuItem v-for="(item, index) in addresses" :key="item.label" :label="item.label" :icon="item.icon" @click="address = index" />
        </MdMenu>
        <MdSearch v-model="query" class="food__search" placeholder="Stores and dishes" aria-label="Search stores and dishes" trailing-icon="" />
      </div>
    </header>

    <main class="food__main">
      <div class="food__categories" role="group" aria-label="Categories">
        <button
          v-for="item in categories"
          :key="item.label"
          type="button"
          class="food__category"
          :aria-pressed="category === item.label"
          @click="category = category === item.label ? null : item.label"
        >
          <img :src="item.image" alt="" />
          {{ item.label }}
        </button>
      </div>
      <MdDivider />

      <div class="food__content">
        <component :is="expanded ? 'aside' : sheet" v-bind="filterProps" class="food__filters">
          <div class="food__form">
            <fieldset>
              <legend>Sort</legend>
              <label v-for="item in sorts" :key="item.value" class="food__option food__option--start"><MdRadio v-model="filters.sort" name="food-sort" :value="item.value" />{{ item.label }}</label>
            </fieldset>
            <fieldset>
              <legend>Price</legend>
              <MdChipSet v-model="filters.prices" selection-mode="multi" aria-label="Price">
                <MdFilterChip v-for="level in 4" :key="level" :value="level" :label="'$'.repeat(level)" />
              </MdChipSet>
            </fieldset>
            <fieldset>
              <legend>Offers</legend>
              <label class="food__option">Deals<MdSwitch v-model="filters.deals" /></label>
              <label class="food__option">Top rated<MdSwitch v-model="filters.topRated" /></label>
            </fieldset>
            <div><MdTextButton label="Clear all" @click="clearFilters" /></div>
          </div>
        </component>

        <section class="food__results" aria-labelledby="food-results-title">
          <div class="food__row food__results-header">
            <h1 id="food-results-title" class="food__heading" role="status">{{ storeCount }}</h1>
            <MdOutlinedButton class="food__filter-button" label="Filter" trailing-icon="tune" @click="filtersOpen = true" />
          </div>
          <ul v-if="visibleStores.length" class="food__grid">
            <li v-for="store in visibleStores" :key="store.id">
              <MdCard type="outlined" class="food__card" :image="store.image">
                <div class="food__row">
                  <h2 class="food__name">
                    <button type="button" class="food__open" :data-store="store.id" @click="showStore(store)">{{ store.name }}</button>
                  </h2>
                  <span class="food__rating" role="img" :aria-label="`Rated ${store.rating} out of 5`">{{ store.rating }}</span>
                </div>
                <p class="food__muted">
                  {{ feeText(store) }} · {{ store.minutes }} min · {{ '$'.repeat(store.priceLevel) }}<template v-if="store.deal"> · <strong>Deal</strong></template>
                </p>
              </MdCard>
            </li>
          </ul>
          <div v-else class="food__empty">
            <p>Nothing matches these filters.</p>
            <MdTextButton label="Clear filters" @click="clearFilters" />
          </div>
        </section>
      </div>
    </main>

    <component :is="sheet" v-model="storeOpen" modal :headline="openStore?.name" close-label="Close menu">
      <template v-if="openStore">
        <p ref="storeInfo" class="food__status" tabindex="-1">{{ feeText(openStore) }} · {{ openStore.minutes }} min · Rated {{ openStore.rating }}</p>
        <div role="status">
          <div v-if="replacedCart" class="food__row">
            <span>This replaced your {{ replacedCart.store.name }} cart.</span>
            <MdTextButton label="Undo" @click="restoreCart" />
          </div>
        </div>
        <MdList class="food__list" aria-label="Menu">
          <MdListItem v-for="item in openStore.menu" :key="item.id" class="food__line" :headline="item.name" :supporting-text="`$${item.price} · ${item.description}`">
            <template #end><FoodQuantity :name="item.name" :count="countOf(item)" @add="add(openStore, item)" @remove="remove(item)" /></template>
          </MdListItem>
        </MdList>
      </template>
      <template #footer="{ close }">
        <MdFilledButton
          :label="cartCount ? `View cart · $${subtotal}` : 'Cart is empty'"
          :disabled="!cartCount"
          @click="
            close('cart');
            cartOpen = true;
          "
        />
      </template>
    </component>

    <component :is="sheet" v-model="cartOpen" modal headline="Your cart" close-label="Close cart">
      <p ref="cartStatus" class="food__status" tabindex="-1">{{ cartCount ? `${cartCount} ${cartCount === 1 ? 'item' : 'items'} from ${cart.store.name}` : 'Your cart is empty.' }}</p>
      <template v-if="cartCount">
        <MdList class="food__list" aria-label="Cart items">
          <MdListItem v-for="line in cart.lines" :key="line.item.id" class="food__line" :headline="line.item.name" :supporting-text="`$${line.item.price * line.count}`">
            <template #end><FoodQuantity :name="line.item.name" :count="line.count" @add="add(cart.store, line.item)" @remove="remove(line.item)" /></template>
          </MdListItem>
        </MdList>
        <MdDivider />
        <dl class="food__totals">
          <dt>Subtotal</dt>
          <dd>${{ subtotal }}</dd>
          <dt>{{ pickup ? 'Pickup' : `Delivery to ${addresses[address].label}` }}</dt>
          <dd>{{ fee ? `$${fee}` : 'Free' }}</dd>
          <dt><strong>Total</strong></dt>
          <dd>
            <strong>${{ subtotal + fee }}</strong>
          </dd>
        </dl>
      </template>
      <template #footer>
        <MdFilledButton label="Place order" :disabled="!cartCount" @click="placeOrder" />
      </template>
    </component>

    <MdSnackbar v-model="snackbar.open" :text="snackbar.text" :timeout="6000" />
  </div>
</template>

<style scoped>
/* Layout, page text, and the category buttons. Component colors come from props and theme tokens. */
.food {
  --md-side-sheet-width: 420px;
  display: flex;
  flex-direction: column;
  block-size: 100dvh;
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font: 400 16px/24px Roboto, sans-serif;
}

.food__header {
  display: grid;
  gap: 12px;
  padding: 12px 16px;
}

.food__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.food__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--md-sys-color-primary);
  font: 500 22px/28px Roboto, sans-serif;
}

.food__brand span {
  display: none;
}

.food__modes {
  min-inline-size: 0;
  max-inline-size: 240px;
}

/* The order type gives way first, so the cart label stays on one line. */
.food__cart {
  flex: none;
}

.food__search {
  flex: 1;
  min-inline-size: 0;
}

.food__main {
  flex: 1;
  min-block-size: 0;
  overflow: auto;
  padding: 0 16px 24px;
}

.food__categories {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 4px 4px 16px;
  scrollbar-width: none;
}

.food__category {
  flex: none;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: 500 14px/20px Roboto, sans-serif;
  cursor: pointer;
}

.food__category img {
  inline-size: 104px;
  block-size: 72px;
  border-radius: 36px;
  object-fit: cover;
}

.food__category[aria-pressed='true'] {
  color: var(--md-sys-color-primary);
}

.food__category[aria-pressed='true'] img {
  outline: 3px solid var(--md-sys-color-primary);
}

.food__category:focus-visible {
  border-radius: 12px;
  outline: 2px solid var(--md-sys-color-secondary);
  outline-offset: 2px;
}

.food__form,
.food__form fieldset {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.food__form {
  gap: 24px;
}

.food__form fieldset {
  gap: 4px;
  margin: 0;
  padding: 0;
  border: 0;
}

.food__form legend {
  padding: 0 0 8px;
  font: 500 16px/24px Roboto, sans-serif;
}

.food__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-block-size: 48px;
  cursor: pointer;
}

.food__option--start {
  justify-content: flex-start;
  gap: 8px;
}

.food__results-header {
  min-block-size: 40px;
  padding-block: 16px;
}

.food__heading {
  margin: 0;
  font: 400 24px/32px Roboto, sans-serif;
}

.food__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.food__grid > li {
  position: relative;
  display: grid;
}

.food__card {
  margin: 0;
}

.food__name {
  margin: 0;
  font: 500 16px/24px Roboto, sans-serif;
}

.food__open {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

/* The name button covers the card, so the whole card opens the menu. */
.food__open::after {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  content: '';
}

.food__open:focus-visible {
  outline: none;
}

.food__open:focus-visible::after {
  outline: 3px solid var(--md-sys-color-primary);
  outline-offset: -3px;
}

.food__rating {
  padding: 2px 8px;
  border-radius: 12px;
  background: var(--md-sys-color-secondary-container);
  color: var(--md-sys-color-on-secondary-container);
  font: 500 12px/20px Roboto, sans-serif;
}

.food__muted {
  margin: 4px 0 0;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}

.food__list {
  --md-list-container-color: transparent;
  margin-inline: -16px;
}

.food__line {
  padding-inline-start: 0;
}

.food__status {
  margin: 0;
  color: var(--md-sys-color-on-surface-variant);
}

.food__status:focus {
  outline: none;
}

.food__totals {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  margin: 16px 0 0;
}

.food__totals dd {
  margin: 0;
  text-align: end;
}

.food__empty {
  padding-block: 48px;
  color: var(--md-sys-color-on-surface-variant);
  text-align: center;
}

/* The page renders the docked panel first; keep it hidden until the sheet replaces it. */
@media (max-width: 839.98px) {
  aside.food__filters {
    display: none;
  }
}

@media (min-width: 600px) {
  .food__header,
  .food__main {
    padding-inline: 24px;
  }

  .food__brand span {
    display: inline;
  }
}

/* Expanded: filters stay beside the results. */
@media (min-width: 840px) {
  .food__content {
    display: grid;
    grid-template-columns: 272px minmax(0, 1fr);
    gap: 32px;
  }

  aside.food__filters {
    padding-block-start: 24px;
  }

  .food__filter-button {
    display: none;
  }
}
</style>
