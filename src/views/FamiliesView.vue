<script setup>
import { onMounted, reactive, ref } from "vue";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import StatusBadge from "../components/StatusBadge.vue";
import * as api from "../services/mockApi.js";
import { session, selection } from "../stores/session.js";
import { formatDate } from "../lib/format.js";

const PAGE_SIZE = 25;
const filters = reactive({ search: "", neighborhood: "", status: "ativa", incomeBand: "" });
const applied = reactive({ ...filters });
const page = ref(1);
const items = ref([]);
const total = ref(0);
const neighborhoods = ref([]);
const loading = ref(false);
const error = ref("");
const actionMessage = ref("");
let requestId = 0;

const dialog = ref(null);
const target = ref(null);
const inactivation = reactive({ userId: session.user?.id ?? "", reason: "" });
const inactivationError = ref("");
const inactivating = ref(false);

async function load() {
  const current = ++requestId;
  loading.value = true;
  error.value = "";
  try {
    const result = await api.listFamilies({ ...applied, page: page.value });
    if (current !== requestId) return;
    items.value = result.items;
    total.value = result.total;
    neighborhoods.value = result.neighborhoods;
  } catch (e) {
    if (current !== requestId) return;
    items.value = [];
    total.value = 0;
    error.value = `Não foi possível consultar as famílias: ${e.message}`;
  } finally {
    if (current === requestId) loading.value = false;
  }
}

function search() {
  Object.assign(applied, filters);
  actionMessage.value = "";
  page.value = 1;
  load();
}

function clear() {
  Object.assign(filters, { search: "", neighborhood: "", status: "ativa", incomeBand: "" });
  search();
}

function goTo(next) {
  page.value = next;
  load();
}

function openInactivation(family) {
  target.value = family;
  inactivation.reason = "";
  inactivation.userId = session.user?.id ?? "";
  inactivationError.value = "";
  actionMessage.value = "";
  dialog.value.showModal();
}

async function confirmInactivation() {
  inactivating.value = true;
  inactivationError.value = "";
  try {
    const result = await api.inactivateFamily(target.value.id, { reason: inactivation.reason, userId: Number(inactivation.userId) });
    actionMessage.value = `Família ${result.familyId} inativada. Motivo registrado: ${result.reason}`;
    dialog.value.close();
    await load();
  } catch (e) {
    inactivationError.value = `Não foi possível inativar a família: ${e.message}`;
  } finally {
    inactivating.value = false;
  }
}

function open(family) {
  selection.familyId = family.id;
}

onMounted(load);
</script>

<template>
  <PageHeading title="Famílias" description="Encontre e acompanhe cada trajetória com atenção.">
    <button class="button button-primary" type="button" @click="$router.push({ name: 'family-new' })">＋ Cadastrar família</button>
  </PageHeading>

  <form class="panel search-panel" @submit.prevent="search">
    <h3>Buscar e filtrar</h3>
    <div class="filter-grid">
      <label class="field"><span>Nome do responsável, CPF ou código</span><input v-model="filters.search" placeholder="Buscar por nome, CPF ou código..."></label>
      <label class="field">
        <span>Bairro</span>
        <select v-model="filters.neighborhood">
          <option value="">Todos os bairros</option>
          <option v-for="item in neighborhoods" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label class="field">
        <span>Status</span>
        <select v-model="filters.status">
          <option value="">Todos os status</option>
          <option value="ativa">Ativa</option>
          <option value="inativa">Inativa</option>
        </select>
      </label>
      <label class="field">
        <span>Faixa de renda familiar</span>
        <select v-model="filters.incomeBand">
          <option value="">Todas as faixas</option>
          <option value="upTo1500">Até R$ 1.500,00</option>
          <option value="from1500To2000">R$ 1.500,01 a R$ 2.000,00</option>
          <option value="above2000">Acima de R$ 2.000,00</option>
        </select>
      </label>
    </div>
    <div class="filter-actions">
      <button class="button button-primary" type="submit">⌕ &nbsp;Buscar famílias</button>
      <button class="text-button" type="button" @click="clear">Limpar filtros</button>
    </div>
  </form>

  <section class="panel table-panel">
    <div class="table-title">
      <div>
        <h3>{{ total }} {{ total === 1 ? "família encontrada" : "famílias encontradas" }}</h3>
        <p class="muted">Dados guardados neste navegador · Mais recentes primeiro</p>
      </div>
      <span class="demo-badge">● Banco local</span>
    </div>
    <NoticeBox v-if="actionMessage" type="success">{{ actionMessage }}</NoticeBox>
    <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Responsável / código</th><th>Bairro</th><th>Membros</th><th>Ingresso</th><th>Status</th><th>Ações</th></tr></thead>
        <tbody>
          <tr v-if="loading"><td colspan="6">Consultando famílias...</td></tr>
          <tr v-else-if="!items.length"><td colspan="6">{{ error ? "Não foi possível carregar os resultados." : "Nenhuma família encontrada." }}</td></tr>
          <template v-else>
            <tr v-for="family in items" :key="family.id">
              <td><b>{{ family.name || "Responsável não informado" }}</b><small>{{ family.id }}</small></td>
              <td>{{ family.neighborhood }}</td>
              <td>{{ family.members }}</td>
              <td>{{ formatDate(family.date) }}</td>
              <td><StatusBadge :status="family.status" /></td>
              <td>
                <RouterLink class="text-button" :to="{ name: 'family-profile', params: { id: family.id } }" @click="open(family)">Abrir</RouterLink>
                <button v-if="family.status === 'ativa'" class="text-button danger" type="button" @click="openInactivation(family)">Inativar</button>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div class="pagination">
      <span>Mostrando {{ total ? (page - 1) * PAGE_SIZE + 1 : 0 }}–{{ Math.min(page * PAGE_SIZE, total) }} de {{ total }}</span>
      <button type="button" :disabled="page <= 1 || loading" @click="goTo(page - 1)">Anterior</button>
      <span>Página {{ page }} de {{ Math.max(Math.ceil(total / PAGE_SIZE), 1) }}</span>
      <button type="button" :disabled="page >= Math.ceil(total / PAGE_SIZE) || loading" @click="goTo(page + 1)">Próxima ›</button>
    </div>
  </section>

  <dialog ref="dialog" class="family-inactivation-dialog" aria-labelledby="inactivation-title">
    <form @submit.prevent="confirmInactivation">
      <h2 id="inactivation-title">Inativar família</h2>
      <p class="muted">A família <b>{{ target?.name }}</b> será marcada como inativa. O histórico será mantido.</p>
      <label class="field"><span>ID do usuário responsável *</span><input v-model="inactivation.userId" type="number" min="1" step="1" required inputmode="numeric"></label>
      <label class="field"><span>Motivo da inativação *</span><textarea v-model="inactivation.reason" rows="3" maxlength="2000" required placeholder="Descreva o motivo"></textarea></label>
      <NoticeBox v-if="inactivationError" type="error">{{ inactivationError }}</NoticeBox>
      <div class="form-actions">
        <button class="button button-outline" type="button" @click="dialog.close()">Cancelar</button>
        <button class="button button-danger" type="submit" :disabled="inactivating">{{ inactivating ? "Inativando..." : "Confirmar inativação" }}</button>
      </div>
    </form>
  </dialog>

  <NoticeBox type="info">ⓘ &nbsp;Um cadastro ativo continua disponível para consulta. Nenhum histórico de atendimento ou ajuda é apagado.</NoticeBox>
</template>
