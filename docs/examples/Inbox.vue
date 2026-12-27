<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  MdAvatar,
  MdBadge,
  MdDialog,
  MdDivider,
  MdFab,
  MdFabExtended,
  MdFilledButton,
  MdFilledTonalButton,
  MdIcon,
  MdIconButton,
  MdList,
  MdListItem,
  MdNavigationBar,
  MdNavigationRail,
  MdOutlinedTextField,
  MdSearch,
  MdSnackbar,
  MdTextButton,
} from 'vue-material-3';
import { initialMessages } from './inboxMessages';
import './inboxTheme.css';

const destinations = [
  { label: 'Inbox', icon: 'inbox', activeIcon: 'inbox' },
  { label: 'Starred', icon: 'star', activeIcon: 'star' },
  { label: 'Sent', icon: 'send', activeIcon: 'send' },
  { label: 'Archive', icon: 'archive', activeIcon: 'archive' },
];

const messages = ref(initialMessages.map((message) => ({ ...message })));
const destination = ref(0);
const query = ref('');
const unreadOnly = ref(false);
const railExpanded = ref(false);

// `openId` is the message in the reading pane. `reading` only matters below
// 840px, where the list and the reading pane take turns.
const openId = ref(messages.value[0].id);
const reading = ref(false);

const root = ref(null);
const subject = ref(null);

const folder = computed(() => destinations[destination.value].label);
const unreadCount = computed(() => messages.value.filter((message) => message.folder === 'Inbox' && message.unread).length);
const railItems = computed(() => destinations.map((item) => (item.label === 'Inbox' && unreadCount.value ? { ...item, badge: unreadCount.value, badgeLabel: `${unreadCount.value} unread` } : item)));
const visibleMessages = computed(() => {
  const text = query.value.trim().toLowerCase();
  return messages.value.filter(
    (message) =>
      (folder.value === 'Starred' ? message.starred : message.folder === folder.value) &&
      (!unreadOnly.value || message.unread) &&
      [message.person, message.subject, ...message.body].some((value) => value.toLowerCase().includes(text))
  );
});
const openMessage = computed(() => messages.value.find((message) => message.id === openId.value));

// Start expanded on large windows, and reset when the window crosses that width.
let largeWindow;
const syncRail = () => (railExpanded.value = largeWindow.matches);
onMounted(() => {
  largeWindow = window.matchMedia('(min-width: 1200px)');
  largeWindow.addEventListener('change', syncRail);
  syncRail();
});
onBeforeUnmount(() => largeWindow?.removeEventListener('change', syncRail));

// Swapping panes hides the focused control, so hand focus to the new pane.
async function moveFocus(find) {
  await nextTick();
  const active = document.activeElement;
  if (!active || active === document.body || !active.getClientRects().length) find()?.focus();
}
const focusRow = (id) => moveFocus(() => root.value.querySelector(`[data-message="${id}"]`) ?? root.value.querySelector('[data-message]') ?? root.value.querySelector('.inbox__title'));

function selectDestination(index) {
  destination.value = index;
  openId.value = null;
  reading.value = false;
}

function open(message) {
  message.unread = false;
  openId.value = message.id;
  reading.value = true;
  moveFocus(() => subject.value);
}

function backToList() {
  reading.value = false;
  focusRow(openId.value);
}

const snackbar = reactive({ open: false, text: '', undo: null });
function notify(text, undo = null) {
  Object.assign(snackbar, { open: true, text, undo });
}
function undo() {
  snackbar.undo?.();
  snackbar.open = false;
}

function toggleArchive(message) {
  const previous = message.folder;
  const index = visibleMessages.value.indexOf(message);
  message.folder = previous === 'Archive' ? 'Inbox' : 'Archive';
  notify(previous === 'Archive' ? 'Moved to inbox' : 'Message archived', () => (message.folder = previous));
  openId.value = null;
  reading.value = false;
  focusRow(visibleMessages.value[Math.min(index, visibleMessages.value.length - 1)]?.id);
}

const draft = reactive({ open: false, to: '', subject: '', body: '' });
function compose(message) {
  Object.assign(draft, { open: true, to: message?.person ?? '', subject: message ? `Re: ${message.subject}` : '', body: '' });
}
function send() {
  messages.value.unshift({
    id: Date.now(),
    folder: 'Sent',
    person: draft.to,
    time: 'Now',
    subject: draft.subject || '(no subject)',
    body: [draft.body],
    starred: false,
    unread: false,
  });
  draft.open = false;
  notify('Message sent');
}

const initials = (name) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
</script>

<template>
  <div ref="root" class="inbox" :class="{ 'inbox--reading': reading }">
    <MdNavigationRail class="inbox__rail" variant="expressive" :expanded="railExpanded" :items="railItems" :model-value="destination" aria-label="Mailboxes" @update:model-value="selectDestination">
      <template #header="{ expanded }">
        <div class="inbox__rail-header" :class="{ 'inbox__rail-header--expanded': expanded }">
          <MdIconButton
            :icon="expanded ? 'menu_open' : 'menu'"
            :aria-label="expanded ? 'Collapse navigation' : 'Expand navigation'"
            :aria-expanded="String(expanded)"
            @click="railExpanded = !railExpanded"
          />
          <MdFabExtended v-if="expanded" color="primary" icon="edit" label="Compose" @click="compose()" />
          <MdFab v-else color="primary" icon="edit" aria-label="Compose" @click="compose()" />
        </div>
      </template>
    </MdNavigationRail>

    <main class="inbox__panes">
      <section class="inbox__pane inbox__list-pane" aria-labelledby="inbox-title">
        <div class="inbox__search">
          <MdSearch
            v-model="query"
            placeholder="Search mail"
            show-avatar
            :trailing-label="unreadOnly ? 'Show all messages' : 'Show unread only'"
            @trailing-click="(action) => action !== 'close' && (unreadOnly = !unreadOnly)"
          >
            <template #avatar><MdAvatar class="inbox__account" initials="VM" /></template>
            <template #trailing="{ dirty }">
              <MdIcon>{{ dirty ? 'close' : unreadOnly ? 'filter_list_off' : 'filter_list' }}</MdIcon>
            </template>
          </MdSearch>
        </div>

        <h1 id="inbox-title" class="inbox__title" tabindex="-1">{{ folder }}{{ unreadOnly ? ' · Unread' : '' }}</h1>

        <MdList v-if="visibleMessages.length" class="inbox__list" aria-labelledby="inbox-title">
          <MdListItem
            v-for="message in visibleMessages"
            :key="message.id"
            interactive
            :data-message="message.id"
            :selected="message.id === openId"
            :aria-current="message.id === openId ? 'true' : undefined"
            :headline="message.person"
            :supporting-text="`${message.subject} — ${message.body[0]}`"
            :supporting-text-multiline="2"
            :trailing-text="message.time"
            @click="open(message)"
          >
            <template #start><MdAvatar :initials="initials(message.person)" aria-hidden="true" /></template>
            <template #end>
              <div class="inbox__unread">
                <template v-if="message.unread"><MdBadge :absolute="false" /><span class="inbox__sr-only">Unread</span></template>
              </div>
            </template>
          </MdListItem>
        </MdList>
        <p v-else class="inbox__empty" role="status">No messages here</p>

        <div class="inbox__fab">
          <MdFab color="primary" icon="edit" aria-label="Compose" @click="compose()" />
        </div>
      </section>

      <section class="inbox__pane inbox__reading-pane" aria-label="Message">
        <template v-if="openMessage">
          <div class="inbox__toolbar">
            <MdIconButton class="inbox__back" icon="arrow_back" aria-label="Back to messages" @click="backToList" />
            <span class="inbox__spacer" />
            <MdIconButton
              :icon="openMessage.folder === 'Archive' ? 'move_to_inbox' : 'archive'"
              :aria-label="openMessage.folder === 'Archive' ? 'Move message to inbox' : 'Archive message'"
              @click="toggleArchive(openMessage)"
            />
            <MdIconButton :icon="openMessage.starred ? 'star' : 'star_outline'" :aria-label="openMessage.starred ? 'Remove star' : 'Add star'" @click="openMessage.starred = !openMessage.starred" />
          </div>
          <article class="inbox__message">
            <h2 ref="subject" class="inbox__subject" tabindex="-1">{{ openMessage.subject }}</h2>
            <div class="inbox__sender">
              <MdAvatar :initials="initials(openMessage.person)" aria-hidden="true" />
              <div>
                <strong>{{ openMessage.person }}</strong>
                <div class="inbox__meta">{{ openMessage.folder === 'Sent' ? 'from me' : 'to me' }} · {{ openMessage.time }}</div>
              </div>
            </div>
            <MdDivider />
            <p v-for="(paragraph, index) in openMessage.body" :key="index">{{ paragraph }}</p>
            <MdFilledTonalButton label="Reply" @click="compose(openMessage)" />
          </article>
        </template>
        <p v-else class="inbox__empty">Select a message to read it</p>
      </section>
    </main>

    <div class="inbox__bar">
      <MdNavigationBar :items="destinations" :model-value="destination" @update:model-value="selectDestination" aria-label="Mailboxes" />
    </div>

    <MdDialog v-model="draft.open" initial-focus="input">
      <template #header>New message</template>
      <form id="inbox-compose" class="inbox__form" @submit.prevent="send">
        <MdOutlinedTextField v-model="draft.to" label="To" required />
        <MdOutlinedTextField v-model="draft.subject" label="Subject" />
        <MdOutlinedTextField v-model="draft.body" label="Message" required />
      </form>
      <template #footer>
        <MdTextButton label="Cancel" type="button" @click="draft.open = false" />
        <MdFilledButton label="Send" type="submit" form="inbox-compose" />
      </template>
    </MdDialog>

    <MdSnackbar v-model="snackbar.open" class="inbox__snackbar" :text="snackbar.text" :action-text="snackbar.undo ? 'Undo' : undefined" :timeout="6000" @action="undo" />
  </div>
</template>

<style scoped>
/* Layout only. Component colors come from props, theme tokens, and documented variables. */
.inbox {
  --md-navigation-rail-container-color: transparent;
  display: flex;
  flex-direction: column;
  block-size: 100dvh;
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface);
  font: 400 16px/24px Roboto, sans-serif;
}

.inbox__rail {
  display: none;
}

.inbox__panes {
  flex: 1;
  display: grid;
  min-block-size: 0;
  min-inline-size: 0;
}

.inbox__pane {
  position: relative;
  display: flex;
  flex-direction: column;
  min-block-size: 0;
  min-inline-size: 0;
  overflow: hidden;
  background: var(--md-sys-color-surface);
}

.inbox__search {
  padding: 12px 16px 0;
}

.inbox__account {
  inline-size: 30px;
  block-size: 30px;
}

.inbox__title {
  margin: 0;
  padding: 16px 16px 4px;
  color: var(--md-sys-color-on-surface-variant);
  font: 500 14px/20px Roboto, sans-serif;
}

.inbox__list {
  flex: 1;
  min-block-size: 0;
  padding-block-end: 88px;
}

.inbox__unread {
  display: flex;
  justify-content: flex-end;
  block-size: 6px;
  margin-block-start: 8px;
}

.inbox__fab {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}

.inbox__toolbar {
  display: flex;
  padding: 8px;
}

.inbox__spacer {
  flex: 1;
}

.inbox__message {
  flex: 1;
  min-block-size: 0;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 0 24px 24px;
}

.inbox__message p {
  max-inline-size: 65ch;
  margin-block: 16px;
}

.inbox__subject {
  margin: 0;
  font: 400 28px/36px Roboto, sans-serif;
}

.inbox__title:focus,
.inbox__subject:focus {
  outline: none;
}

.inbox__sender {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-block: 16px;
}

.inbox__meta {
  color: var(--md-sys-color-on-surface-variant);
  font-size: 14px;
  line-height: 20px;
}

.inbox__empty {
  margin: auto;
  padding: 24px;
  color: var(--md-sys-color-on-surface-variant);
}

.inbox__form {
  display: grid;
  gap: 16px;
  padding-block-start: 8px;
}

.inbox__snackbar {
  inset-block-end: 96px;
}

.inbox__sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Medium: the rail replaces the navigation bar. */
@media (min-width: 600px) {
  .inbox {
    flex-direction: row;
  }

  .inbox__rail {
    display: flex;
  }

  .inbox__bar,
  .inbox__fab {
    display: none;
  }

  .inbox__rail-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .inbox__rail-header--expanded {
    align-items: flex-start;
  }

  .inbox__panes {
    gap: 16px;
    padding-block: 16px;
    padding-inline: 0 16px;
  }

  .inbox__pane {
    border-radius: 24px;
  }

  .inbox__list {
    padding-block-end: 8px;
  }

  .inbox__snackbar {
    inset-block-end: 24px;
  }
}

/* Below expanded: one pane at a time. */
@media (max-width: 839.98px) {
  .inbox--reading .inbox__list-pane,
  .inbox:not(.inbox--reading) .inbox__reading-pane {
    display: none;
  }
}

/* Expanded: list and message side by side. */
@media (min-width: 840px) {
  .inbox__panes {
    grid-template-columns: minmax(300px, 2fr) 3fr;
  }

  .inbox__back {
    display: none;
  }
}
</style>
