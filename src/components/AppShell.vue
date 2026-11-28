<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import BrandLogo from "./BrandLogo.vue";
import SkipLink from "./SkipLink.vue";
import { session, logout, isAdmin } from "../stores/session.js";
import { initials } from "../lib/format.js";

const route = useRoute();
const router = useRouter();

const navItems = computed(() => [
  { name: "dashboard", label: "Painel da equipe", icon: "▦" },
  { name: "families", label: "Famílias", icon: "♧" },
  { name: "appointments", label: "Atendimentos", icon: "▤" },
  { name: "support", label: "Ajudas e doações", icon: "♧" },
  ...(isAdmin() ? [{ name: "users", label: "Usuários e perfis", icon: "♙" }] : []),
]);

// As telas de uma família (ficha, edição, membros, socioeconômico) ficam sob "Famílias".
const activeName = computed(() => (String(route.name).startsWith("family") ? "families" : route.name));

// Em telas pequenas o menu lateral é uma gaveta: abre pelo botão ☰ e fecha ao navegar, no fundo escuro ou com Esc.
const menuOpen = ref(false);
const closeMenu = () => { menuOpen.value = false; };
const onKey = (event) => { if (event.key === "Escape") closeMenu(); };
watch(() => route.fullPath, closeMenu);
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));

function leave() {
  logout();
  router.push({ name: "login" });
}
</script>

<template>
  <div class="app-shell">
    <SkipLink />
    <button v-if="menuOpen" class="scrim" type="button" aria-label="Fechar menu" @click="closeMenu"></button>
    <aside id="menu-lateral" :class="['sidebar', { open: menuOpen }]">
      <RouterLink class="brand-button" :to="{ name: 'dashboard' }" aria-label="Ir ao painel">
        <BrandLogo small />
        <strong>Módulo Famílias</strong>
        <small>Acompanhamento social</small>
      </RouterLink>
      <nav class="main-nav" aria-label="Navegação principal">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          custom
          v-slot="{ navigate }"
        >
          <button type="button" :class="{ active: activeName === item.name }" @click="navigate"><span>{{ item.icon }}</span>{{ item.label }}</button>
        </RouterLink>
      </nav>
      <div class="sidebar-bottom">
        <div class="privacy-card"><b>♙ &nbsp; Cuidar também é proteger.</b><p>Consulte apenas os dados necessários ao atendimento.</p></div>
        <a href="mailto:contato@mesa-grande.org.br">ⓘ &nbsp; Ajuda para a equipe</a>
        <small>Mesa Grande · Uso interno</small>
      </div>
    </aside>

    <main class="workspace">
      <header class="app-header">
        <div class="header-left">
          <button class="menu-toggle" type="button" aria-label="Abrir menu" aria-controls="menu-lateral" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">☰</button>
          <div class="breadcrumbs">Módulo Famílias <span>/</span> {{ route.meta.title }}</div>
        </div>
        <div class="account-area">
          <span class="demo-badge">• Ambiente demonstrativo</span>
          <span class="avatar">{{ initials(session.user?.name) }}</span>
          <span><b>{{ session.user?.name }}</b><small>{{ session.user?.profileLabel }}</small></span>
          <button class="text-button" type="button" aria-label="Sair do sistema" @click="leave">Sair</button>
        </div>
      </header>
      <div id="conteudo" class="view" tabindex="-1"><RouterView :key="route.fullPath" /></div>
      <footer class="app-footer">ⓘ &nbsp;Ambiente de demonstração com dados fictícios. As informações exibidas não representam registros reais da Mesa Grande.</footer>
    </main>
  </div>
</template>
