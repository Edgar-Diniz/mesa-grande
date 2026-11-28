<script setup>
defineProps({ current: { type: Number, default: 1 } });
const emit = defineEmits(["select"]);
const labels = ["Dados da família", "Membros", "Situação socioeconômica"];
</script>

<template>
  <div class="steps">
    <button
      v-for="(label, index) in labels"
      :key="label"
      type="button"
      :class="current === index + 1 ? 'current' : current > index + 1 ? 'complete' : ''"
      :aria-current="current === index + 1 ? 'step' : undefined"
      @click="emit('select', index + 1)"
    ><b>{{ index + 1 }}</b>{{ label }}</button>
  </div>
</template>
