<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import ActivityList from "../components/ActivityList.vue";
import * as api from "../services/mockApi.js";
import { session } from "../stores/session.js";

const accounts = ref([]);
const search = ref("");
const profile = ref("");
const message = ref("");
const messageType = ref("success");
const invite = reactive({ name: "", email: "", password: "", role: "voluntario", reviewed: false });

const audit = [
  { type: "Convite de Lia Barros criado · Perfil voluntário", date: "30/10/2026", detail: "Convite pendente de aceite. Perfil limitado às atividades de apoio.", staff: "Marina Costa" },
  { type: "Acesso de Bruno Lima revisado", date: "29/10/2026", detail: "Perfil Voluntário mantido sem acesso a dados pessoais e CPF.", staff: "Marina Costa" },
];

const shown = computed(() => {
  const term = search.value.trim().toLocaleLowerCase("pt-BR");
  return accounts.value.filter((account) => {
    const matches = !term || `${account.name} ${account.email} ${account.profileLabel}`.toLocaleLowerCase("pt-BR").includes(term);
    return matches && (!profile.value || account.profile === profile.value);
  });
});

async function load() {
  try {
    accounts.value = await api.listUsers();
  } catch (e) {
    message.value = e.message;
    messageType.value = "error";
  }
}

async function create() {
  message.value = "";
  try {
    const created = await api.createUser({ name: invite.name, email: invite.email, password: invite.password, profile: invite.role });
    message.value = `Conta criada para ${created.name} (${created.profileLabel}).`;
    messageType.value = "success";
    Object.assign(invite, { name: "", email: "", password: "", role: "voluntario", reviewed: false });
    await load();
  } catch (e) {
    message.value = e.details?.length ? e.details.join(" ") : e.message;
    messageType.value = "error";
  }
}

async function toggle(account) {
  message.value = "";
  try {
    await api.setUserActive(account.id, !account.active);
    await load();
  } catch (e) {
    message.value = e.message;
    messageType.value = "error";
  }
}

onMounted(load);
</script>

<template>
  <PageHeading title="Usuários e perfis" description="Gerencie os acessos da equipe e consulte as permissões por perfil." />
  <div class="two-columns">
    <section class="panel">
      <h3>Contas da equipe</h3>
      <p class="muted">{{ shown.length }} de {{ accounts.length }} contas exibidas</p>
      <div class="filter-grid">
        <label class="field"><span>Buscar conta</span><input v-model="search" placeholder="Nome ou e-mail"></label>
        <label class="field">
          <span>Perfil</span>
          <select v-model="profile">
            <option value="">Todos os perfis</option>
            <option value="administrador">Administrador</option>
            <option value="assistente_social">Assistente social</option>
            <option value="voluntario">Voluntário</option>
          </select>
        </label>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Pessoa / e-mail</th><th>Perfil</th><th>Estado</th><th>Ação</th></tr></thead>
          <tbody>
            <tr v-if="!shown.length"><td colspan="4">Nenhuma conta encontrada com esses filtros.</td></tr>
            <tr v-for="account in shown" :key="account.id">
              <td><b>{{ account.name }}{{ account.id === session.user.id ? " · Você" : "" }}</b><small>{{ account.email }}</small></td>
              <td>{{ account.profileLabel }}</td>
              <td><span :class="['status', account.active ? 'status-active' : 'status-pending']">• {{ account.active ? "Ativa" : "Inativa" }}</span></td>
              <td>
                <template v-if="account.id === session.user.id">Você</template>
                <button v-else class="text-button" type="button" @click="toggle(account)">{{ account.active ? "Desativar" : "Ativar" }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <h3>Convidar pessoa</h3>
      <p class="muted">Somente administradores podem convidar novos usuários.</p>
      <form @submit.prevent="create">
        <label class="field"><span>Nome completo *</span><input v-model="invite.name" required placeholder="Nome da pessoa"></label>
        <label class="field"><span>E-mail de acesso *</span><input v-model="invite.email" type="email" required placeholder="nome@exemplo.org"></label>
        <label class="field"><span>Senha inicial * (mínimo 8 caracteres)</span><input v-model="invite.password" type="password" minlength="8" maxlength="128" required autocomplete="new-password"></label>
        <label class="field"><span>Perfil *</span><select v-model="invite.role"><option value="voluntario">Voluntário</option><option value="assistente_social">Assistente social</option><option value="administrador">Administrador</option></select></label>
        <p class="muted">Acesso limitado à administração e ao registro de ajudas, conforme o perfil escolhido.</p>
        <label class="check-line"><input v-model="invite.reviewed" type="checkbox" required> Revisei as permissões de acesso deste perfil.</label>
        <button class="button button-primary" type="submit">➤ &nbsp;Criar conta</button>
        <NoticeBox v-if="message" :type="messageType">{{ message }}</NoticeBox>
      </form>
    </section>
  </div>

  <section class="panel table-panel">
    <h3>Permissões por perfil</h3>
    <p class="muted">Resumo de permissões · Acesso conforme a atividade exercida.</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Área do sistema</th><th>Administrador</th><th>Assistente social</th><th>Voluntário</th></tr></thead>
        <tbody>
          <tr><td>Cadastro e membros</td><td>Consultar e editar</td><td>Consultar e editar</td><td>Identificação básica</td></tr>
          <tr><td>Dados familiares e CPF</td><td>Acesso completo</td><td>Acesso restrito</td><td>Sem acesso</td></tr>
          <tr><td>Registro de atendimentos</td><td>Consultar e registrar</td><td>Consultar e registrar</td><td>Sem acesso</td></tr>
          <tr><td>Ajudas recebidas</td><td>Consultar e registrar</td><td>Consultar e registrar</td><td>Registrar ajuda</td></tr>
          <tr><td>Relatórios e exportações</td><td>Acesso completo</td><td>Dados agregados</td><td>Sem acesso</td></tr>
        </tbody>
      </table>
    </div>
    <NoticeBox type="info">ⓘ &nbsp;O responsável pelo tratamento deve revisar periodicamente as permissões e manter o acesso restrito à equipe autorizada.</NoticeBox>
  </section>

  <section class="panel">
    <h3>Auditoria de acessos</h3>
    <p class="muted">Últimos eventos de registro demonstrativo</p>
    <ActivityList :activities="audit" />
  </section>
</template>
