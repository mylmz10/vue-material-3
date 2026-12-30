<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { MdAvatar, MdBadge, MdIcon, MdIconButton, MdList, MdListItem, MdNavigationBar, MdNavigationRail, MdOutlinedTextField, MdSearch, MdSideSheet } from 'vue-material-3';
import { initialConversations } from './chatConversations';
import './chatTheme.css';

const destinations = [
  { label: 'Chats', icon: 'chat', activeIcon: 'chat' },
  { label: 'Groups', icon: 'groups', activeIcon: 'groups' },
  { label: 'People', icon: 'person', activeIcon: 'person' },
];

const conversations = ref(initialConversations.map((item) => ({ ...item, messages: [...item.messages] })));
const destination = ref(0);
const query = ref('');
const unreadOnly = ref(false);
const draft = ref('');

// `openId` is the conversation on screen. `reading` only matters below 840px,
// where the list and the conversation take turns.
const openId = ref(1);
const reading = ref(false);

// The member list sits beside the conversation on large windows and opens as a
// modal sheet on smaller ones.
const largeWindow = ref(false);
const membersOpen = ref(false);

const root = ref(null);
const title = ref(null);
const log = ref(null);

const conversation = computed(() => conversations.value.find((item) => item.id === openId.value));
const visibleConversations = computed(() => {
  const text = query.value.trim().toLowerCase();
  return conversations.value.filter((item) => (destination.value === 0 || item.group === (destination.value === 1)) && (!unreadOnly.value || item.unread) && item.name.toLowerCase().includes(text));
});
const status = computed(() => {
  const { group, members } = conversation.value;
  return group ? `${members.length} members, ${members.filter((member) => member.status === 'Online').length} online` : members[1].status;
});
const messages = computed(() =>
  conversation.value.messages.map((message, index, all) => ({
    ...message,
    mine: message.from === 'you',
    author: conversation.value.members.find((member) => member.id === message.from).name,
    first: all[index - 1]?.from !== message.from,
  }))
);
const lastMessage = (item) => item.messages[item.messages.length - 1];

let largeQuery;
const syncWindow = () => (largeWindow.value = membersOpen.value = largeQuery.matches);
onMounted(() => {
  largeQuery = window.matchMedia('(min-width: 1200px)');
  largeQuery.addEventListener('change', syncWindow);
  syncWindow();
  scrollToEnd();
});
onBeforeUnmount(() => largeQuery?.removeEventListener('change', syncWindow));

async function scrollToEnd() {
  await nextTick();
  if (log.value) log.value.scrollTop = log.value.scrollHeight;
}

// Swapping panes hides the focused control, so hand focus to the new pane.
async function moveFocus(find) {
  await nextTick();
  const active = document.activeElement;
  if (!active || active === document.body || !active.getClientRects().length) find()?.focus();
}

function open(item) {
  if (item.id !== openId.value) draft.value = '';
  item.unread = 0;
  openId.value = item.id;
  reading.value = true;
  scrollToEnd();
  moveFocus(() => title.value);
}

function backToList() {
  reading.value = false;
  moveFocus(() => root.value.querySelector(`[data-conversation="${openId.value}"]`) ?? root.value.querySelector('.chat__list-title'));
}

function selectDestination(index) {
  destination.value = index;
  reading.value = false;
}

function send() {
  const text = draft.value.trim();
  if (!text) return;
  conversation.value.messages.push({ from: 'you', time: 'Now', text });
  draft.value = '';
  scrollToEnd();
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
  <div ref="root" class="chat" :class="{ 'chat--reading': reading }">
    <MdNavigationRail class="chat__rail" variant="expressive" :items="destinations" :model-value="destination" aria-label="Conversations" @update:model-value="selectDestination" />

    <main class="chat__panes">
      <section class="chat__pane chat__list-pane" aria-labelledby="chat-list-title">
        <div class="chat__search">
          <MdSearch
            v-model="query"
            placeholder="Search chats"
            :trailing-label="unreadOnly ? 'Show all chats' : 'Show unread only'"
            @trailing-click="(action) => action !== 'close' && (unreadOnly = !unreadOnly)"
          >
            <template #trailing="{ dirty }">
              <MdIcon>{{ dirty ? 'close' : unreadOnly ? 'filter_list_off' : 'filter_list' }}</MdIcon>
            </template>
          </MdSearch>
        </div>

        <h1 id="chat-list-title" class="chat__list-title" tabindex="-1">{{ destinations[destination].label }}{{ unreadOnly ? ' · Unread' : '' }}</h1>

        <MdList v-if="visibleConversations.length" class="chat__list" aria-labelledby="chat-list-title">
          <MdListItem
            v-for="item in visibleConversations"
            :key="item.id"
            interactive
            :data-conversation="item.id"
            :selected="item.id === openId"
            :aria-current="item.id === openId ? 'true' : undefined"
            :headline="item.name"
            :supporting-text="lastMessage(item).text"
            :supporting-text-multiline="1"
            :trailing-text="lastMessage(item).time"
            @click="open(item)"
          >
            <template #start><MdAvatar :initials="initials(item.name)" aria-hidden="true" /></template>
            <template #end>
              <div class="chat__unread">
                <template v-if="item.unread"><MdBadge :absolute="false" :value="item.unread" /><span class="chat__sr-only">unread</span></template>
              </div>
            </template>
          </MdListItem>
        </MdList>
        <p v-else class="chat__empty" role="status">No chats here</p>
      </section>

      <section class="chat__pane chat__conversation" aria-labelledby="chat-title">
        <header class="chat__header">
          <MdIconButton class="chat__back" icon="arrow_back" aria-label="Back to chats" @click="backToList" />
          <MdAvatar class="chat__header-avatar" :initials="initials(conversation.name)" aria-hidden="true" />
          <div class="chat__heading">
            <h2 id="chat-title" ref="title" class="chat__title" tabindex="-1">{{ conversation.name }}</h2>
            <div class="chat__meta">{{ status }}</div>
          </div>
          <MdIconButton icon="group" :aria-label="membersOpen ? 'Hide members' : 'Show members'" :aria-expanded="String(membersOpen)" @click="membersOpen = !membersOpen" />
        </header>

        <div ref="log" class="chat__log" role="log" aria-label="Messages" tabindex="0">
          <div v-for="(message, index) in messages" :key="index" class="chat__message" :class="{ 'chat__message--mine': message.mine, 'chat__message--first': message.first }">
            <div v-if="message.first" class="chat__meta">{{ message.author }} · {{ message.time }}</div>
            <div class="chat__bubble">{{ message.text }}</div>
          </div>
        </div>

        <form class="chat__composer" @submit.prevent="send">
          <MdOutlinedTextField v-model="draft" class="chat__input" :label="`Message ${conversation.name}`" autocomplete="off" />
          <MdIconButton filled icon="send" type="submit" aria-label="Send" :disabled="!draft.trim()" />
        </form>
      </section>

      <div :class="largeWindow && membersOpen ? 'chat__pane chat__members' : 'chat__members-host'">
        <MdSideSheet v-model="membersOpen" :modal="!largeWindow" headline="Members" close-label="Close members">
          <MdList aria-label="Members" class="chat__member-list">
            <MdListItem v-for="member in conversation.members" :key="member.id" :headline="member.name" :supporting-text="member.status">
              <template #start><MdAvatar :initials="initials(member.name)" aria-hidden="true" /></template>
            </MdListItem>
          </MdList>
        </MdSideSheet>
      </div>
    </main>

    <div class="chat__bar">
      <MdNavigationBar :items="destinations" :model-value="destination" @update:model-value="selectDestination" aria-label="Conversations" />
    </div>
  </div>
</template>

<style scoped>
/* Layout and message bubbles only. Component colors come from props, theme tokens, and documented variables. */
.chat {
  --md-navigation-rail-container-color: transparent;
  --md-side-sheet-width: 300px;
  --md-sheet-max-height: 100%;
  display: flex;
  flex-direction: column;
  block-size: 100dvh;
  background: var(--md-sys-color-surface-container);
  color: var(--md-sys-color-on-surface);
  font: 400 16px/24px Roboto, sans-serif;
}

.chat__rail {
  display: none;
}

.chat__panes {
  flex: 1;
  display: flex;
  min-block-size: 0;
  min-inline-size: 0;
}

.chat__pane {
  display: flex;
  flex-direction: column;
  min-block-size: 0;
  min-inline-size: 0;
  overflow: hidden;
  background: var(--md-sys-color-surface);
}

.chat__list-pane,
.chat__conversation {
  flex: 1;
}

.chat__members-host {
  display: contents;
}

.chat__search {
  padding: 12px 16px 0;
}

.chat__list-title {
  margin: 0;
  padding: 16px 16px 4px;
  color: var(--md-sys-color-on-surface-variant);
  font: 500 14px/20px Roboto, sans-serif;
}

.chat__list {
  flex: 1;
  min-block-size: 0;
}

/* Let the sheet's own surface show through, docked or modal. */
.chat__member-list {
  --md-list-container-color: transparent;
}

.chat__unread {
  display: flex;
  justify-content: flex-end;
  block-size: 16px;
  margin-block-start: 4px;
}

.chat__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}

.chat__header-avatar {
  flex: none;
}

.chat__heading {
  flex: 1;
  min-inline-size: 0;
  padding-inline-start: 8px;
}

.chat__title {
  margin: 0;
  overflow: hidden;
  font: 500 16px/24px Roboto, sans-serif;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat__list-title:focus,
.chat__title:focus {
  outline: none;
}

.chat__meta {
  color: var(--md-sys-color-on-surface-variant);
  font-size: 12px;
  line-height: 16px;
}

.chat__log {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-block-size: 0;
  overflow: auto;
  padding: 8px 16px;
}

.chat__log:focus-visible {
  outline: 2px solid var(--md-sys-color-primary);
  outline-offset: -2px;
}

.chat__message {
  flex: none;
  align-self: flex-start;
  max-inline-size: min(80%, 480px);
}

/* Pushes a short conversation to the bottom without breaking scrolling. */
.chat__message:first-child {
  margin-block-start: auto;
}

.chat__message--first:not(:first-child) {
  margin-block-start: 12px;
}

.chat__message--mine {
  align-self: flex-end;
}

.chat__message--mine .chat__meta {
  text-align: end;
}

.chat__bubble {
  margin-block-start: 4px;
  padding: 8px 16px;
  border-radius: 20px;
  background: var(--md-sys-color-surface-container-high);
  overflow-wrap: anywhere;
}

.chat__message--mine .chat__bubble {
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
}

.chat__composer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px 16px;
}

.chat__input {
  flex: 1;
  min-inline-size: 0;
}

.chat__empty {
  margin: auto;
  padding: 24px;
  color: var(--md-sys-color-on-surface-variant);
}

.chat__sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Compact: an open conversation uses the whole window. */
@media (max-width: 599.98px) {
  .chat--reading .chat__bar {
    display: none;
  }
}

/* Medium: the rail replaces the navigation bar. */
@media (min-width: 600px) {
  .chat {
    flex-direction: row;
  }

  .chat__rail {
    display: flex;
  }

  .chat__bar {
    display: none;
  }

  .chat__panes {
    gap: 16px;
    padding-block: 16px;
    padding-inline: 0 16px;
  }

  .chat__pane {
    border-radius: 24px;
  }
}

/* Below expanded: one pane at a time. */
@media (max-width: 839.98px) {
  .chat--reading .chat__list-pane,
  .chat:not(.chat--reading) .chat__conversation {
    display: none;
  }
}

/* Expanded: list and conversation side by side. */
@media (min-width: 840px) {
  .chat__list-pane {
    flex: 0 0 320px;
  }

  .chat__back {
    display: none;
  }
}
</style>
