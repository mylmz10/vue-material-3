---
layout: false
title: Inbox example
search: false
sitemap: false
head:
  - - meta
    - name: robots
      content: noindex
---

<script setup>
import { onMounted } from 'vue';
import Inbox from './Inbox.vue';
import { restorePalette } from '../.vitepress/theme/ColorPalette.vue';

onMounted(restorePalette);
</script>

<Inbox />
