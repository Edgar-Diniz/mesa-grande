<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import BrandLogo from "../components/BrandLogo.vue";
import { login, takeFlash } from "../stores/session.js";

const router = useRouter();
const email = ref("");
const password = ref("");
const loading = ref(false);
const initial = takeFlash();
const message = ref(initial.text);
const messageType = ref(initial.type);

const demoAccounts = [
  ["Administrador", "admin@mesa-grande.local", "Admin@2026"],
  ["Assistente social", "ana@mesa-grande.local", "Social@2026"],
  ["Voluntário", "bruno@mesa-grande.local", "Voluntario@2026"],
];

function fill([, demoEmail, demoPassword]) {
  email.value = demoEmail;
  password.value = demoPassword;
}

async function submit() {
  loading.value = true;
  message.value = "";
  try {
    await login(email.value, password.value);
    router.push({ name: "dashboard" });
  } catch (error) {
    message.value = error.message;
    messageType.value = "error";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-intro">
      <div class="login-brand"><BrandLogo /></div>
      <div class="intro-copy">
        <div class="intro-benefits">
          <span>◈ <b>Demonstração local</b><small>Entre com a sua conta</small></span>
          <span>♡ <b>Gestão Familiar</b><small>Acompanhamento em um só lugar</small></span>
        </div>
        <h1>Sistema de Acompanhamento Familiar</h1>
        <p>Mesa Grande – Sociedade de Educação e Saúde à Família</p>
        <hr>
        <small>Barbalha · Crato · Orós · Quixadá</small>
      </div>
    </section>

    <section class="login-area">
      <header class="login-topbar">
        <span>Acesso restrito à equipe credenciada</span>
        <a href="mailto:contato@mesa-grande.org.br">ⓘ Precisa de ajuda?</a>
      </header>
      <div class="login-center">
        <form class="login-card" @submit.prevent="submit">
          <div class="login-logo"><BrandLogo small /></div>
          <h2>Bem-vindo à equipe Mesa Grande</h2>
          <p class="muted centered">Entre com as suas credenciais para continuar.</p>
          <p class="login-explanation">Seu perfil é definido pela conta: administrador, assistente social ou voluntário.</p>
          <label class="field"><span>E-mail institucional</span><input v-model="email" name="email" type="email" placeholder="nome@mesa-grande.org.br" required></label>
          <label class="field"><span>Senha</span><input v-model="password" name="password" type="password" placeholder="Digite sua senha" required></label>
          <div class="forgot"><a href="#/login" @click.prevent="message = 'Para redefinir a sua senha, entre em contato com a administração da Mesa Grande.'; messageType = 'error'">Esqueci minha senha</a></div>
          <button class="button button-primary" type="submit" :disabled="loading">↪ &nbsp; {{ loading ? "Entrando..." : "Entrar no sistema" }}</button>
          <p v-if="message" :class="['notice', messageType === 'success' ? 'notice-success' : 'notice-error']">{{ message }}</p>
          <p class="security">♧ &nbsp; Ambiente de demonstração com dados fictícios. Não use dados pessoais reais.</p>
          <div class="role-dots">
            <span v-for="account in demoAccounts" :key="account[1]" role="button" tabindex="0" :title="`Preencher com ${account[1]}`" @click="fill(account)" @keydown.enter="fill(account)">{{ account[0] }}</span>
          </div>
          <p class="muted centered">Contas de demonstração: clique em um perfil acima para preencher o login.</p>
        </form>
      </div>
      <footer class="login-footer">Mesa Grande · Sociedade de Educação e Saúde à Família<small>Atendimento institucional</small></footer>
    </section>
  </main>
</template>
