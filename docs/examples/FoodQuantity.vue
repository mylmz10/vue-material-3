<script setup>
import { MdIconButton } from 'vue-material-3';

defineProps({ name: { type: String, required: true }, count: { type: Number, default: 0 } });
defineEmits(['add', 'remove']);
</script>

<template>
  <div class="food-quantity" role="group" :aria-label="`${name} quantity`">
    <MdIconButton icon="remove" :aria-label="`Remove one ${name}`" :soft-disabled="count === 0" @click="$emit('remove')" />
    <span aria-live="polite">{{ count }}</span>
    <MdIconButton icon="add" :aria-label="`Add one ${name}`" @click="$emit('add')" />
  </div>
</template>

<style scoped>
.food-quantity {
  display: flex;
  align-items: center;
}

.food-quantity span {
  min-inline-size: 20px;
  text-align: center;
}
</style>
