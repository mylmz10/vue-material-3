<script setup lang="ts">
import { ref } from 'vue';
import { MdDialog, MdFilledButton, MdNavigationBar, MdOutlinedTextField, MdPrimaryTab, MdTabs } from 'vue-material-3';

const open = ref(false);
const name = ref('');
const tab = ref('one');
const destinations = [{ label: 'Home', icon: 'home', value: 'home' }];
</script>

<template>
  <MdNavigationBar model-value="home" :items="destinations" />
  <MdTabs v-model="tab"><MdPrimaryTab value="one" label="One" /></MdTabs>
  <MdOutlinedTextField v-model="name" label="Name" />
  <MdDialog v-model="open"><template #header>Title</template></MdDialog>
  <MdFilledButton label="Open" @click="open = true" />
  <!-- @vue-expect-error A label is text. -->
  <MdFilledButton :label="{}" />
</template>
