---
layout: false
title: Stays example
search: false
sitemap: false
head:
  - - meta
    - name: robots
      content: noindex
---

<script setup>
import { onMounted } from 'vue';
import Stays from './Stays.vue';
import { restorePalette } from '../.vitepress/theme/ColorPalette.vue';

onMounted(restorePalette);
</script>

<Stays />
