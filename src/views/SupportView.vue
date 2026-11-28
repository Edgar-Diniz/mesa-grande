<script setup>
import { onMounted, reactive, ref } from "vue";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import FamilyBanner from "../components/FamilyBanner.vue";
import * as api from "../services/mockApi.js";
import { session, selection } from "../stores/session.js";
import { formatDate, todayIso } from "../lib/format.js";

const family = ref(null);
const donations = ref([]);
const message = ref("");
const error = ref("");
const form = reactive({ type: "Itens de higiene", date: todayIso(), quantity: 1, unit: "kit", notes: "" });

async function load() {
  family.value = await api.getFamily(selection.familyId);
  donations.value = await api.listDonations(selection.familyId);
}

onMounted(async () => {
  try {
    await load();
  } catch (e) {
    error.value = e.message;
  }
});

async function save() {
  message.value = "";
  error.value = "";
  try {
    await api.addDonation(selection.familyId, { date: form.date, type: form.type, quantity: form.quantity, unit: form.unit });
    message.value = "Ajuda registrada com sucesso.";
    await load();
  } catch (e) {
    error.value = e.message;
  }
}
</script>

<template>
  <PageHeading title="Ajudas e doações" description="Registre as ajudas entregues e recebidas pela família, com data e quantidade." />
  <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
  <template v-if="family">
    <FamilyBanner :family="family" />
    <div class="two-columns">
      <form class="panel form-panel" @submit.prevent="save">
        <h3>Registrar ajuda recebida pela família</h3>
        <p class="muted">* Campos obrigatórios. Uma nova entrega ainda não registrada.</p>
        <div class="form-grid">
          <label class="field"><span>Tipo de ajuda *</span><select v-model="form.type"><option>Itens de higiene</option><option>Cesta de alimentos</option><option>Roupas</option><option>Material escolar</option></select></label>
          <label class="field"><span>Data da entrega *</span><input v-model="form.date" type="date" required></label>
          <label class="field"><span>Quantidade *</span><input v-model="form.quantity" type="number" min="1" required></label>
          <label class="field"><span>Unidade *</span><select v-model="form.unit"><option>kit</option><option>cesta</option><option>unidade</option></select></label>
          <label class="field"><span>Registrado por</span><input :value="session.user?.name" readonly></label>
          <label class="field span-two"><span>Recebido por *</span><select><option>{{ family.name }} · Responsável familiar</option></select></label>
          <label class="field span-two"><span>Observações da entrega</span><textarea v-model="form.notes" rows="3" placeholder="Informações adicionais sobre a entrega"></textarea></label>
        </div>
        <div class="form-actions">
          <button class="button button-outline" type="button" @click="$router.push({ name: 'family-profile', params: { id: family.id } })">Cancelar</button>
          <button class="button button-primary" type="submit">♧ &nbsp;Registrar ajuda</button>
        </div>
        <NoticeBox v-if="message" type="success">{{ message }}</NoticeBox>
      </form>
      <section class="panel">
        <h3>Apoio à família</h3>
        <span class="demo-badge">● {{ donations.length }} entregas registradas</span>
        <p class="muted">Última entrega<br><b>{{ donations[0] ? `${formatDate(donations[0].date)} · ${donations[0].type}` : "Sem registros" }}</b></p>
        <NoticeBox type="info">ⓘ &nbsp;Não há controle de estoque. Esta tela registra o que a família recebeu, não representa entrada ou movimentação de almoxarifado.</NoticeBox>
      </section>
    </div>

    <section class="panel table-panel">
      <h3>Ajudas anteriores</h3>
      <p class="muted">Entregas registradas para a família de {{ family.name }}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Tipo de ajuda</th><th>Quantidade</th><th>Recebido por</th><th>Registrado por</th><th>Situação</th></tr></thead>
          <tbody>
            <tr v-if="!donations.length"><td colspan="6">Nenhuma ajuda registrada para esta família.</td></tr>
            <tr v-for="(donation, index) in donations" :key="index">
              <td>{{ formatDate(donation.date) }}</td><td>{{ donation.type }}</td><td>{{ donation.quantity }}</td>
              <td>{{ donation.received }}</td><td>{{ donation.registered }}</td>
              <td><span class="status status-active">• Recebida</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="muted">Mostrando {{ donations.length }} entregas · Quantidades mantidas nas unidades de cada tipo de ajuda.</p>
    </section>
  </template>
</template>
