<script setup>
defineProps({ status: String });
</script>

<template>
  <span :class="['status', status === 'ativa' ? 'status-active' : 'status-inactive']">• {{ status === "ativa" ? "Ativa" : "Inativa" }}</span>
</template>
