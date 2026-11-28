<script setup>
import BrandLogo from "./BrandLogo.vue";
import SkipLink from "./SkipLink.vue";

const items = [
  { to: "/", label: "Início", exact: true },
  { to: "/projetos", label: "Projetos" },
  { to: "/login", label: "Entrar" },
  { to: "/sobre", label: "Sobre" },
  { to: "/contato", label: "Contato" },
];
</script>

<template>
  <div class="public-site">
    <SkipLink />
    <header class="public-header">
      <RouterLink class="public-brand" to="/" aria-label="Mesa Grande — 2. Família à mesa, página inicial">
        <BrandLogo small />
      </RouterLink>
      <nav aria-label="Navegação do site">
        <RouterLink v-for="item in items" :key="item.to" :to="item.to" custom v-slot="{ navigate, isActive, isExactActive }">
          <button type="button" :class="{ 'is-current': item.exact ? isExactActive : isActive }" @click="navigate">{{ item.label }}</button>
        </RouterLink>
      </nav>
    </header>

    <div id="conteudo" tabindex="-1"><RouterView /></div>

    <footer class="public-footer">
      <b>Mesa Grande – Sociedade de Educação e Saúde à Família</b>
      <p>Rua Afonso Correia, 172 – Centro, Barbalha/CE · Atendimento institucional</p>
      <span>© 2026 Mesa Grande · Barbalha · Crato · Orós · Quixadá · Todos os direitos reservados</span>
    </footer>
  </div>
</template>
