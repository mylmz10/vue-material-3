---
layout: false
title: Chat example
search: false
sitemap: false
head:
  - - meta
    - name: robots
      content: noindex
---

<script setup>
import { onMounted } from 'vue';
import Chat from './Chat.vue';
import { restorePalette } from '../.vitepress/theme/ColorPalette.vue';

onMounted(restorePalette);
</script>

<Chat />
