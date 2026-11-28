<script setup>
import { ref, watch, onMounted } from "vue";
import { cpf } from "../lib/cpf.js";

const props = defineProps({
  modelValue: { type: String, default: "" },
  required: Boolean,
  name: { type: String, default: "cpf" },
});
const emit = defineEmits(["update:modelValue"]);
const input = ref(null);
const error = ref("");

function validate() {
  const invalid = props.modelValue.length > 0 && !cpf.isValid(props.modelValue);
  error.value = invalid ? "CPF inválido. Confira os 11 dígitos." : "";
  input.value?.setCustomValidity(invalid ? "Informe um CPF válido, com os dígitos verificadores corretos." : "");
}

function onInput(event) {
  emit("update:modelValue", cpf.format(event.target.value));
}

watch(() => props.modelValue, validate);
onMounted(validate);
</script>

<template>
  <label class="field">
    <span><slot>CPF</slot></span>
    <input
      ref="input"
      :name="name"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      maxlength="14"
      placeholder="000.000.000-00"
      :required="required"
      :value="modelValue"
      :aria-invalid="error ? 'true' : 'false'"
      @input="onInput"
    >
    <small class="field-error" aria-live="polite">{{ error }}</small>
  </label>
</template>
