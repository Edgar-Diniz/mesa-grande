<script setup>
defineProps({ type: { type: String, default: "info" } });
</script>

<template>
  <div :class="['notice', `notice-${type}`]" :role="type === 'error' ? 'alert' : 'status'"><slot /></div>
</template>
