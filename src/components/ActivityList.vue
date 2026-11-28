<script setup>
import { formatDate } from "../lib/format.js";

defineProps({
  activities: { type: Array, default: () => [] },
  withFamilyLink: Boolean,
});
</script>

<template>
  <p v-if="!activities.length" class="muted">Nenhum registro encontrado.</p>
  <div v-else class="activity-list">
    <div v-for="(activity, index) in activities" :key="index" class="activity-row">
      <span class="activity-icon">{{ index % 2 ? "♧" : "▤" }}</span>
      <div>
        <b>{{ activity.type }}<template v-if="activity.familyName"> · Família de {{ activity.familyName }}</template></b>
        <small>{{ activity.date.includes("-") ? formatDate(activity.date) : activity.date }} · {{ activity.staff }} · Assistente social</small>
        <p>{{ activity.detail }}</p>
      </div>
      <RouterLink
        v-if="withFamilyLink && activity.familyId"
        class="text-button"
        :to="{ name: 'family-profile', params: { id: activity.familyId } }"
      >Abrir ficha</RouterLink>
    </div>
  </div>
</template>
