<script setup>
// "Pular para o conteúdo": o roteador usa "#" na URL, então um link âncora comum quebraria a navegação.
function skip() {
  const target = document.getElementById("conteudo");
  if (target) {
    target.focus();
    target.scrollIntoView();
  }
}
</script>

<template>
  <button type="button" class="skip-link" @click="skip">Pular para o conteúdo</button>
</template>
