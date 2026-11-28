<script setup>
import { formatDate } from "../lib/format.js";
import StatusBadge from "./StatusBadge.vue";

defineProps({ family: { type: Object, required: true } });
</script>

<template>
  <div class="family-banner">
    <span class="family-icon">♙</span>
    <div>
      <b>Família de {{ family.name }}</b>
      <small>{{ family.id }} · {{ family.neighborhood }} · {{ family.members }} membros · Ingresso em {{ formatDate(family.date) }}</small>
    </div>
    <StatusBadge :status="family.status" />
    <RouterLink class="text-button" :to="{ name: 'family-profile', params: { id: family.id } }">↗ &nbsp;Abrir ficha</RouterLink>
  </div>
</template>
