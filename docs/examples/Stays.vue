<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  MdBottomSheet,
  MdCard,
  MdCarousel,
  MdCheckbox,
  MdDivider,
  MdFilledButton,
  MdFilledTonalButton,
  MdIcon,
  MdIconButton,
  MdList,
  MdListItem,
  MdNavigationBar,
  MdOutlinedButton,
  MdOutlinedDatePickerField,
  MdOutlinedSelect,
  MdPrimaryTab,
  MdSearch,
  MdSelectOption,
  MdSideSheet,
  MdSlider,
  MdSnackbar,
  MdSwitch,
  MdTabs,
  MdTextButton,
} from 'vue-material-3';
import { categories, listings } from './staysListings';
import './staysTheme.css';

const CLEANING_FEE = 40;
const DEFAULT_NIGHTS = 5;
const PRICES = { min: 50, max: 200 };

const destinations = [
  { label: 'Explore', icon: 'search', activeIcon: 'search' },
  { label: 'Wishlist', icon: 'favorite', activeIcon: 'favorite' },
  { label: 'Trips', icon: 'luggage', activeIcon: 'luggage' },
];
const destination = ref(0);
const query = ref('');
const category = ref(0);
const showTotal = ref(true);
const wishlist = ref([2]);
const trips = ref([]);

const trip = reactive({ dates: null, guests: '' });
const filters = reactive({ price: { valueStart: PRICES.min, valueEnd: PRICES.max }, freeCancellation: false });

const heading = ref(null);
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

// Sheets rise from the bottom on phones and slide in from the side elsewhere.
const compact = ref(false);
const sheet = computed(() => (compact.value ? MdBottomSheet : MdSideSheet));
let compactQuery;
const syncWindow = () => (compact.value = compactQuery.matches);
onMounted(() => {
  compactQuery = window.matchMedia('(max-width: 599.98px)');
  compactQuery.addEventListener('change', syncWindow);
  syncWindow();
});
onBeforeUnmount(() => compactQuery?.removeEventListener('change', syncWindow));

const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const formatDates = ({ start, end }) => `${formatDate(start)} – ${formatDate(end)}`;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const hasDates = computed(() => !!trip.dates?.start && !!trip.dates?.end && trip.dates.end > trip.dates.start);
const nights = computed(() => (hasDates.value ? Math.round((Date.parse(trip.dates.end) - Date.parse(trip.dates.start)) / 86400000) : DEFAULT_NIGHTS));
const tripSummary = computed(() => `${hasDates.value ? formatDates(trip.dates) : 'Any week'} · ${trip.guests ? plural(Number(trip.guests), 'guest') : 'Add guests'}`);
const total = (listing) => listing.price * nights.value + CLEANING_FEE;

const visibleListings = computed(() => {
  if (destination.value === 1) return listings.filter((listing) => wishlist.value.includes(listing.id));
  const text = query.value.trim().toLowerCase();
  return listings.filter(
    (listing) =>
      (category.value === 0 || listing.category === categories[category.value].label) &&
      listing.sleeps >= Number(trip.guests || 1) &&
      listing.price >= filters.price.valueStart &&
      listing.price <= filters.price.valueEnd &&
      (!filters.freeCancellation || listing.freeCancellation) &&
      [listing.name, listing.place, listing.category].some((value) => value.toLowerCase().includes(text))
  );
});

const filtersOpen = ref(false);
function openFilters() {
  // Filters apply to the Explore results, so show those behind the sheet.
  destination.value = 0;
  filtersOpen.value = true;
}
function clearFilters() {
  query.value = '';
  category.value = 0;
  Object.assign(trip, { dates: null, guests: '' });
  Object.assign(filters, { price: { valueStart: PRICES.min, valueEnd: PRICES.max }, freeCancellation: false });
}

async function toggleWish(id) {
  wishlist.value = wishlist.value.includes(id) ? wishlist.value.filter((item) => item !== id) : [...wishlist.value, id];
  // The card leaves the wishlist view together with its focused button.
  if (destination.value === 1) {
    await nextTick();
    heading.value?.focus();
  }
}

const detailsOpen = ref(false);
const selected = ref(null);
const photo = ref(0);
function openDetails(listing) {
  selected.value = listing;
  photo.value = 0;
  detailsOpen.value = true;
}

const snackbar = reactive({ open: false, text: '' });
function notify(text) {
  Object.assign(snackbar, { open: true, text });
}
function reserve() {
  trips.value.push({ id: Date.now(), name: selected.value.name, dates: { ...trip.dates }, total: total(selected.value) });
  detailsOpen.value = false;
  notify('Stay reserved');
}
async function cancelTrip(id) {
  trips.value = trips.value.filter((item) => item.id !== id);
  notify('Reservation canceled');
  await nextTick();
  heading.value?.focus();
}
</script>

<template>
  <div class="stays">
    <header class="stays__header">
      <div class="stays__brand"><MdIcon aria-hidden="true">holiday_village</MdIcon> Stays</div>
      <MdSearch
        v-model="query"
        class="stays__search"
        placeholder="Where to?"
        aria-label="Search destinations"
        two-line
        :supporting-text="tripSummary"
        trailing-label="Dates and guests"
        @update:model-value="destination = 0"
        @trailing-click="(action) => action !== 'close' && openFilters()"
      >
        <template #trailing="{ dirty }">
          <MdIcon>{{ dirty ? 'close' : 'calendar_month' }}</MdIcon>
        </template>
      </MdSearch>
      <nav class="stays__nav" aria-label="Main">
        <component
          :is="index === destination ? MdFilledTonalButton : MdTextButton"
          v-for="(item, index) in destinations"
          :key="item.label"
          :label="item.label"
          :aria-current="index === destination ? 'page' : undefined"
          @click="destination = index"
        />
      </nav>
    </header>

    <main class="stays__main">
      <template v-if="destination === 0">
        <div class="stays__categories">
          <MdTabs v-model="category" class="stays__tabs" scrollable activation-mode="manual" aria-label="Categories">
            <MdPrimaryTab v-for="(item, index) in categories" :id="`stays-tab-${index}`" :key="item.label" :icon="item.icon" panel-id="stays-results">{{ item.label }}</MdPrimaryTab>
          </MdTabs>
          <MdOutlinedButton label="Filters" trailing-icon="tune" @click="filtersOpen = true" />
        </div>
        <MdCard type="filled" class="stays__card">
          <label class="stays__option">
            <span><strong>Display total price</strong><span class="stays__muted">Includes the cleaning fee</span></span>
            <MdSwitch v-model="showTotal" />
          </label>
        </MdCard>
      </template>

      <h1 ref="heading" class="stays__heading" tabindex="-1">
        {{ destination === 0 ? plural(visibleListings.length, 'stay') : destinations[destination].label }}
      </h1>

      <template v-if="destination === 2">
        <MdList v-if="trips.length" aria-label="Trips" class="stays__trips">
          <MdListItem v-for="item in trips" :key="item.id" icon="luggage" :headline="item.name" :supporting-text="`${formatDates(item.dates)} · $${item.total}`">
            <template #end><MdTextButton label="Cancel" :aria-label="`Cancel ${item.name}`" @click="cancelTrip(item.id)" /></template>
          </MdListItem>
        </MdList>
        <p v-else class="stays__empty">Your reserved stays will show up here.</p>
      </template>

      <div v-else id="stays-results" :role="destination === 0 ? 'tabpanel' : undefined" :aria-labelledby="destination === 0 ? `stays-tab-${category}` : undefined">
        <ul v-if="visibleListings.length" class="stays__grid">
          <li v-for="listing in visibleListings" :key="listing.id">
            <MdCard type="outlined" class="stays__card stays__listing" :image="listing.image">
              <h2 class="stays__name">
                <button type="button" class="stays__open" :data-listing="listing.id" @click="openDetails(listing)">{{ listing.name }}</button>
              </h2>
              <p class="stays__description">{{ listing.description }}</p>
              <div class="stays__row">
                <span
                  ><strong>${{ showTotal ? total(listing) : listing.price }}</strong> <span class="stays__muted">{{ showTotal ? `for ${plural(nights, 'night')}` : 'per night' }}</span></span
                >
                <span class="stays__rating" role="img" :aria-label="`Rated ${listing.rating} out of 5`">{{ listing.rating }} <MdIcon aria-hidden="true">star</MdIcon></span>
              </div>
            </MdCard>
            <MdIconButton
              class="stays__wish"
              icon="favorite"
              :filled="wishlist.includes(listing.id)"
              :tonal="!wishlist.includes(listing.id)"
              :aria-label="wishlist.includes(listing.id) ? `Remove ${listing.name} from wishlist` : `Add ${listing.name} to wishlist`"
              @click="toggleWish(listing.id)"
            />
          </li>
        </ul>
        <div v-else class="stays__empty" role="status">
          <p>{{ destination === 1 ? 'Save a stay and it will show up here.' : 'No stays match your search.' }}</p>
          <MdTextButton v-if="destination === 0" label="Clear filters" @click="clearFilters" />
        </div>
      </div>

      <footer class="stays__footer">
        <MdDivider />
        <p>Stays is a sample layout. Places and prices are made up.</p>
      </footer>
    </main>

    <div class="stays__bar">
      <MdNavigationBar :items="destinations" :model-value="destination" @update:model-value="destination = $event" aria-label="Main" />
    </div>

    <component :is="sheet" v-model="filtersOpen" modal headline="Filters" close-label="Close filters">
      <div class="stays__form">
        <MdOutlinedDatePickerField v-model="trip.dates" label="Dates" selection-mode="range" picker-variant="modal" :min="today" />
        <MdOutlinedSelect v-model="trip.guests" label="Guests">
          <MdSelectOption v-for="count in 8" :key="count" :value="String(count)">{{ plural(count, 'guest') }}</MdSelectOption>
        </MdOutlinedSelect>
        <div>
          <div class="stays__row">
            <strong>Price per night</strong><span class="stays__muted">${{ filters.price.valueStart }} – ${{ filters.price.valueEnd }}</span>
          </div>
          <MdSlider v-model="filters.price" range :min="PRICES.min" :max="PRICES.max" :step="10" aria-label-start="Lowest price" aria-label-end="Highest price" />
        </div>
        <label class="stays__option"><strong>Free cancellation</strong><MdCheckbox v-model="filters.freeCancellation" /></label>
      </div>
      <template #footer="{ close }">
        <MdFilledButton :label="`Show ${plural(visibleListings.length, 'stay')}`" @click="close('done')" />
        <MdTextButton label="Clear all" @click="clearFilters" />
      </template>
    </component>

    <component :is="sheet" v-model="detailsOpen" modal :headline="selected?.name" close-label="Close details">
      <div v-if="selected" class="stays__form">
        <MdCarousel v-model="photo" layout="hero" :items="selected.photos" :aria-label="`Photos of ${selected.name}`" />
        <div class="stays__row">
          <span class="stays__muted">{{ selected.place }} · Sleeps {{ selected.sleeps }}</span>
          <span class="stays__rating" role="img" :aria-label="`Rated ${selected.rating} out of 5`">{{ selected.rating }} <MdIcon aria-hidden="true">star</MdIcon></span>
        </div>
        <p class="stays__description">{{ selected.description }}</p>
        <MdDivider />
        <MdOutlinedDatePickerField v-model="trip.dates" label="Dates" selection-mode="range" picker-variant="modal" :min="today" />
        <div class="stays__row">
          <span>${{ selected.price }} × {{ plural(nights, 'night') }}</span
          ><span>${{ selected.price * nights }}</span>
        </div>
        <div class="stays__row">
          <span>Cleaning fee</span><span>${{ CLEANING_FEE }}</span>
        </div>
        <div class="stays__row">
          <strong>Total</strong><strong>${{ total(selected) }}</strong>
        </div>
      </div>
      <template #footer>
        <MdFilledButton :label="hasDates ? 'Reserve' : 'Choose dates to reserve'" :disabled="!hasDates" @click="reserve" />
      </template>
    </component>

    <MdSnackbar v-model="snackbar.open" class="stays__snackbar" :text="snackbar.text" :timeout="6000" />
  </div>
</template>

<style scoped>
/* Layout and page text only. Component colors come from props and theme tokens. */
.stays {
  --md-side-sheet-width: 440px;
  display: flex;
  flex-direction: column;
  block-size: 100dvh;
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font: 400 16px/24px Roboto, sans-serif;
}

.stays__header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 12px 16px;
}

.stays__brand,
.stays__nav {
  display: none;
}

.stays__main {
  flex: 1;
  min-block-size: 0;
  overflow: auto;
  padding-inline: 16px;
}

.stays__categories {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stays__tabs {
  flex: 1;
  min-inline-size: 0;
}

.stays__card {
  margin: 0;
}

.stays__categories + .stays__card {
  margin-block-start: 16px;
}

.stays__option,
.stays__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stays__option {
  cursor: pointer;
}

.stays__option .stays__muted {
  display: block;
}

.stays__muted {
  color: var(--md-sys-color-on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}

.stays__heading {
  margin: 0;
  padding-block: 24px 16px;
  font: 400 24px/32px Roboto, sans-serif;
}

.stays__heading:focus {
  outline: none;
}

.stays__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 256px), 1fr));
  gap: 24px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.stays__grid > li {
  position: relative;
  display: grid;
}

.stays__name {
  margin: 0;
  font: 500 16px/24px Roboto, sans-serif;
}

.stays__open {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

/* The title button covers the card, so the whole card opens the details. */
.stays__open::after {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  content: '';
}

.stays__open:focus-visible {
  outline: none;
}

.stays__open:focus-visible::after {
  outline: 3px solid var(--md-sys-color-primary);
  outline-offset: -3px;
}

.stays__wish {
  position: absolute;
  inset-block-start: 12px;
  inset-inline-end: 12px;
}

.stays__description {
  margin: 4px 0 8px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}

.stays__form .stays__description {
  margin: 0;
}

.stays__rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.stays__form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  padding-block-start: 8px;
}

.stays__empty {
  padding-block: 48px;
  color: var(--md-sys-color-on-surface-variant);
  text-align: center;
}

.stays__footer {
  padding-block: 32px 16px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}

.stays__snackbar {
  inset-block-end: 96px;
}

/* Medium: destinations move into the header. */
@media (min-width: 600px) {
  .stays__header,
  .stays__main {
    padding-inline: 24px;
  }

  .stays__search {
    flex: 1;
    max-inline-size: 480px;
    margin-inline: auto;
  }

  .stays__nav {
    display: flex;
    gap: 4px;
  }

  .stays__bar {
    display: none;
  }

  .stays__snackbar {
    inset-block-end: 24px;
  }
}

/* Expanded: room for the name beside the search bar. */
@media (min-width: 840px) {
  .stays__brand {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--md-sys-color-primary);
    font: 500 22px/28px Roboto, sans-serif;
  }
}
</style>
