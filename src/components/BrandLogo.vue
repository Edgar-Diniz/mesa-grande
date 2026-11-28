<script setup>
defineProps({ small: Boolean });
const src = `${import.meta.env.BASE_URL}assets/logo-mesa-grande.png`;
</script>

<template>
  <img :class="['brand-logo', { 'brand-logo-small': small }]" :src="src" alt="Mesa Grande — 2. Família à mesa">
</template>
