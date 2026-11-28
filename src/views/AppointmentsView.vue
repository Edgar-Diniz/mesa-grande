<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import * as api from "../services/mockApi.js";
import { session, selection } from "../stores/session.js";
import { formatDateTime, todayIso } from "../lib/format.js";

const PAGE_SIZE = 25;
const typeLabels = {
  acolhimento: "Acolhimento", visita_domiciliar: "Visita domiciliar", atendimento: "Atendimento",
  orientacao: "Orientação", encaminhamento: "Encaminhamento",
};
const statusLabels = { agendado: "Agendado", realizado: "Realizado", cancelado: "Cancelado" };

const families = ref([]);
const familiesTotal = ref(0);
const familyPage = ref(1);
const users = ref([]);
const familyId = ref("");
const appointments = ref([]);
const total = ref(0);
const page = ref(1);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const message = ref("");
const editingId = ref(null);

const form = reactive({ date: todayIso(), time: "", type: "atendimento", status: "realizado", userId: "", description: "", expectedReturnDate: "", cancellationReason: "" });

const family = computed(() => families.value.find((item) => item.id === familyId.value));
const editing = computed(() => appointments.value.find((item) => item.id === editingId.value));
const pageCount = computed(() => Math.max(Math.ceil(total.value / PAGE_SIZE), 1));

function resetForm() {
  const now = new Date();
  Object.assign(form, {
    date: todayIso(), time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    type: "atendimento", status: "realizado", userId: session.user ? String(session.user.id) : "",
    description: "", expectedReturnDate: "", cancellationReason: "",
  });
}

function fillFromAppointment(item) {
  const date = new Date(item.dateTime);
  const pad = (value) => String(value).padStart(2, "0");
  Object.assign(form, {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
    type: item.type, status: item.status, description: item.description,
    expectedReturnDate: item.expectedReturnDate || "", cancellationReason: item.cancellationReason || "",
  });
}

async function loadAppointments() {
  loading.value = true;
  try {
    const result = await api.listAppointments(familyId.value, page.value);
    appointments.value = result.items;
    total.value = result.total;
    page.value = result.page;
  } catch (e) {
    appointments.value = [];
    total.value = 0;
    error.value = `Não foi possível carregar o histórico: ${e.message}`;
  } finally {
    loading.value = false;
  }
}

async function loadContext() {
  try {
    const [result, activeUsers] = await Promise.all([api.listFamilies({ status: "ativa", page: familyPage.value }), api.activeUsers()]);
    families.value = result.items;
    familiesTotal.value = result.total;
    familyPage.value = result.page;
    users.value = activeUsers;
    if (!families.value.some((item) => item.id === familyId.value)) {
      familyId.value = families.value.some((item) => item.id === selection.familyId) ? selection.familyId : (families.value[0]?.id || "");
    }
    if (familyId.value) await loadAppointments();
  } catch (e) {
    error.value = `Não foi possível carregar as famílias: ${e.message}`;
  }
}

function changeFamily() {
  selection.familyId = familyId.value;
  page.value = 1;
  editingId.value = null;
  message.value = "";
  resetForm();
  loadAppointments();
}

function edit(item) {
  editingId.value = item.id;
  error.value = "";
  message.value = "";
  fillFromAppointment(item);
}

function cancelEdit() {
  editingId.value = null;
  error.value = "";
  resetForm();
}

async function save() {
  saving.value = true;
  error.value = "";
  message.value = "";
  const payload = {
    type: form.type, status: form.status, dateTime: new Date(`${form.date}T${form.time || "00:00"}`).toISOString(),
    description: form.description, expectedReturnDate: form.expectedReturnDate || null,
    cancellationReason: form.status === "cancelado" ? form.cancellationReason : null,
  };
  try {
    if (Number.isNaN(new Date(`${form.date}T${form.time || "00:00"}`).valueOf())) throw new Error("Informe uma data e horário válidos.");
    if (editingId.value === null) {
      await api.createAppointment(familyId.value, { ...payload, userId: Number(form.userId) });
      message.value = "Atendimento registrado com sucesso.";
    } else {
      await api.updateAppointment(editingId.value, payload);
      message.value = "Atendimento atualizado com sucesso.";
      editingId.value = null;
    }
    resetForm();
    await loadAppointments();
  } catch (e) {
    error.value = `Não foi possível salvar o atendimento: ${e.message}`;
  } finally {
    saving.value = false;
  }
}

function goFamilyPage(next) {
  familyPage.value = next;
  loadContext();
}

function goPage(next) {
  page.value = next;
  loadAppointments();
}

const userName = (id) => users.value.find((user) => user.id === id)?.name || `ID ${id}`;

onMounted(() => {
  resetForm();
  loadContext();
});
</script>

<template>
  <PageHeading title="Atendimentos e acompanhamentos" description="Registre, consulte e atualize os acompanhamentos das famílias." />

  <section class="panel form-panel">
    <h3>Família atendida</h3>
    <p class="muted">Selecione uma família ativa cadastrada.</p>
    <label class="field">
      <span>Família *</span>
      <select v-model="familyId" :disabled="loading" @change="changeFamily">
        <option v-for="item in families" :key="item.id" :value="item.id">{{ item.name || "Responsável não informado" }} · {{ item.id }}</option>
      </select>
    </label>
    <div class="pagination">
      <span>Página {{ familyPage }} · {{ familiesTotal }} famílias ativas</span>
      <button type="button" :disabled="familyPage <= 1 || loading" @click="goFamilyPage(familyPage - 1)">Anterior</button>
      <button type="button" :disabled="familyPage * PAGE_SIZE >= familiesTotal || loading" @click="goFamilyPage(familyPage + 1)">Próxima</button>
    </div>
  </section>

  <div class="two-columns">
    <form v-if="family" class="panel form-panel" @submit.prevent="save">
      <h3>{{ editing ? "Editar atendimento" : "Registrar atendimento" }}</h3>
      <p class="muted">* Campos obrigatórios. Os dados serão salvos neste navegador.</p>
      <div class="form-grid">
        <label class="field"><span>Data do atendimento *</span><input v-model="form.date" type="date" required></label>
        <label class="field"><span>Horário *</span><input v-model="form.time" type="time" required></label>
        <label class="field"><span>Tipo de atendimento *</span><select v-model="form.type" required><option v-for="(label, value) in typeLabels" :key="value" :value="value">{{ label }}</option></select></label>
        <label class="field"><span>Status *</span><select v-model="form.status" required><option v-for="(label, value) in statusLabels" :key="value" :value="value">{{ label }}</option></select></label>
        <label v-if="!editing" class="field span-two">
          <span>Profissional responsável *</span>
          <select v-model="form.userId" required>
            <option value="">Selecione</option>
            <option v-for="user in users" :key="user.id" :value="String(user.id)">{{ user.name }} · ID {{ user.id }}</option>
          </select>
        </label>
        <label class="field span-two"><span>Descrição do atendimento *</span><textarea v-model="form.description" rows="4" maxlength="10000" required placeholder="Descreva o atendimento realizado..."></textarea></label>
        <label class="field"><span>Próximo acompanhamento</span><input v-model="form.expectedReturnDate" type="date"></label>
        <label class="field span-two"><span>Motivo do cancelamento</span><textarea v-model="form.cancellationReason" rows="2" maxlength="2000" :required="form.status === 'cancelado'" placeholder="Obrigatório para atendimentos cancelados"></textarea></label>
      </div>
      <NoticeBox type="info">ⓘ &nbsp;Registre somente o necessário ao acompanhamento e evite detalhes sensíveis sem relação com o atendimento.</NoticeBox>
      <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
      <NoticeBox v-if="message" type="success">{{ message }}</NoticeBox>
      <div class="form-actions">
        <button v-if="editing" class="button button-outline" type="button" @click="cancelEdit">Cancelar edição</button>
        <button v-else class="button button-outline" type="button" @click="$router.push({ name: 'family-profile', params: { id: familyId } })">Voltar à ficha</button>
        <button class="button button-primary" type="submit" :disabled="saving">{{ saving ? "Salvando..." : editing ? "Salvar alterações" : "Salvar atendimento" }}</button>
      </div>
    </form>
    <section v-else class="panel">
      <h3>Nenhuma família ativa encontrada</h3>
      <p class="muted">É necessário ter uma família cadastrada e ativa antes de registrar atendimentos.</p>
      <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
    </section>

    <section class="panel">
      <h3>Histórico de atendimentos</h3>
      <p class="muted">{{ total }} registros para {{ family?.name || "a família selecionada" }}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data e hora</th><th>Tipo</th><th>Descrição</th><th>Status</th><th>Profissional responsável</th><th>Ações</th></tr></thead>
          <tbody>
            <tr v-if="loading"><td colspan="6">Carregando histórico...</td></tr>
            <tr v-else-if="!appointments.length"><td colspan="6">{{ family ? "Nenhum atendimento registrado para esta família." : "Selecione uma família ativa para consultar o histórico." }}</td></tr>
            <template v-else>
              <tr v-for="item in appointments" :key="item.id">
                <td>{{ formatDateTime(item.dateTime) }}</td>
                <td>{{ typeLabels[item.type] || item.type }}</td>
                <td>{{ item.description }}</td>
                <td>{{ statusLabels[item.status] || item.status }}</td>
                <td>{{ userName(item.userId) }}</td>
                <td><button class="text-button" type="button" @click="edit(item)">Editar</button></td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
      <div class="pagination">
        <span>Página {{ page }} de {{ pageCount }}</span>
        <button type="button" :disabled="page <= 1 || loading" @click="goPage(page - 1)">Anterior</button>
        <button type="button" :disabled="page >= pageCount || loading" @click="goPage(page + 1)">Próxima</button>
      </div>
    </section>
  </div>
</template>
