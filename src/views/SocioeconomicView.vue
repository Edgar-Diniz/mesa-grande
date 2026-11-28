<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import StepsBar from "../components/StepsBar.vue";
import FamilyBanner from "../components/FamilyBanner.vue";
import * as api from "../services/mockApi.js";
import { session, selection, setFlash, takeFlash } from "../stores/session.js";
import { amountToCents, formatCurrency } from "../lib/format.js";

const route = useRoute();
const router = useRouter();
const family = ref(null);
const users = ref([]);
const loading = ref(true);
const saving = ref(false);
const error = ref("");
const flash = ref(takeFlash());
const hasRecord = ref(false);

const form = reactive({
  userId: session.user ? String(session.user.id) : "", referenceDate: "",
  workIncome: "0.00", benefitsIncome: "0.00", otherIncome: "0.00", incomeNotes: "",
  tenure: "owned", dwellingType: "masonry", rent: "0.00", rooms: 1, water: "public_network", sewage: "public_network",
  benefits: [],
});

const totalCents = computed(() => amountToCents(form.workIncome) + amountToCents(form.benefitsIncome) + amountToCents(form.otherIncome));
const perPersonCents = computed(() => Math.round(totalCents.value / Math.max(family.value?.members || 1, 1)));

onMounted(async () => {
  try {
    selection.familyId = route.params.id;
    [family.value, users.value] = await Promise.all([api.getFamily(route.params.id), api.activeUsers()]);
    const record = await api.getSocioeconomic(route.params.id);
    if (record) {
      hasRecord.value = true;
      Object.assign(form, {
        userId: String(record.userId), referenceDate: record.referenceDate,
        workIncome: (record.income.workCents / 100).toFixed(2), benefitsIncome: (record.income.benefitsCents / 100).toFixed(2),
        otherIncome: (record.income.otherCents / 100).toFixed(2), incomeNotes: record.income.notes || "",
        tenure: record.housing.tenure, dwellingType: record.housing.type, rent: (record.housing.rentCents / 100).toFixed(2),
        rooms: record.housing.rooms, water: record.housing.water, sewage: record.housing.sewage, benefits: [...record.benefits],
      });
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});

async function save() {
  saving.value = true;
  error.value = "";
  const record = {
    userId: Number(form.userId),
    referenceDate: form.referenceDate,
    income: {
      workCents: amountToCents(form.workIncome), benefitsCents: amountToCents(form.benefitsIncome),
      otherCents: amountToCents(form.otherIncome), notes: form.incomeNotes.trim(),
    },
    housing: {
      tenure: form.tenure, type: form.dwellingType, rentCents: amountToCents(form.rent),
      rooms: Number(form.rooms), water: form.water, sewage: form.sewage,
    },
    benefits: [...form.benefits],
  };
  try {
    await api.saveSocioeconomic(route.params.id, record);
    setFlash("Dados socioeconômicos salvos com sucesso.");
    router.push({ name: "family-profile", params: { id: route.params.id } });
  } catch (e) {
    error.value = e.details?.length ? `${e.message} ${e.details.join(" ")}` : `Não foi possível salvar os dados socioeconômicos: ${e.message}`;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <PageHeading title="Situação socioeconômica" description="Registre as condições informadas pela família para orientar o acompanhamento." />
  <StepsBar
    :current="3"
    @select="(step) => router.push({ name: ['family-edit', 'family-members', 'family-socio'][step - 1], params: { id: route.params.id } })"
  />
  <FamilyBanner v-if="family" :family="family" />
  <NoticeBox v-if="flash.text" :type="flash.type">{{ flash.text }}</NoticeBox>

  <div class="two-columns">
    <section v-if="loading" class="panel"><p class="muted" role="status">Carregando dados socioeconômicos...</p></section>
    <form v-else class="panel form-panel" @submit.prevent="save">
      <h3>Renda familiar mensal</h3>
      <p class="muted">Informe valores em reais.</p>
      <div class="form-grid">
        <label class="field"><span>Rendimentos do trabalho</span><input v-model="form.workIncome" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></label>
        <label class="field"><span>Benefícios sociais</span><input v-model="form.benefitsIncome" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></label>
        <label class="field"><span>Outras rendas</span><input v-model="form.otherIncome" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></label>
        <label class="field span-two"><span>Observação sobre a renda</span><input v-model="form.incomeNotes" maxlength="2000"></label>
      </div>
      <hr>
      <h3>Condições de moradia</h3>
      <div class="form-grid">
        <label class="field"><span>Condição de ocupação</span><select v-model="form.tenure"><option value="owned">Própria</option><option value="rented">Alugada</option><option value="ceded">Cedida</option></select></label>
        <label class="field"><span>Tipo de moradia</span><select v-model="form.dwellingType"><option value="masonry">Alvenaria</option><option value="wood">Madeira</option><option value="mixed">Mista</option><option value="other">Outro</option></select></label>
        <label class="field"><span>Valor mensal do aluguel</span><input v-model="form.rent" type="number" min="0" max="1000000000" step="0.01" inputmode="decimal" required></label>
        <label class="field"><span>Número de cômodos</span><input v-model="form.rooms" type="number" min="1" max="1000" step="1" required></label>
        <label class="field"><span>Abastecimento de água</span><select v-model="form.water"><option value="public_network">Rede pública</option><option value="well">Poço</option><option value="tanker">Carro-pipa</option><option value="other">Outro</option></select></label>
        <label class="field"><span>Esgotamento sanitário</span><select v-model="form.sewage"><option value="public_network">Rede pública</option><option value="septic">Fossa séptica</option><option value="none">Sem esgotamento</option><option value="other">Outro</option></select></label>
      </div>
      <hr>
      <h3>Benefícios recebidos</h3>
      <label class="check-line"><input v-model="form.benefits" type="checkbox" value="bolsa_familia"> Bolsa Família</label>
      <label class="check-line"><input v-model="form.benefits" type="checkbox" value="bpc"> Benefício de Prestação Continuada (BPC)</label>
      <label class="check-line"><input v-model="form.benefits" type="checkbox" value="other"> Outro benefício</label>
      <label class="field"><span>Data de referência das informações</span><input v-model="form.referenceDate" type="date" required></label>
      <label class="field span-two">
        <span>Profissional responsável pelo registro *</span>
        <select v-model="form.userId" required>
          <option value="">Selecione</option>
          <option v-for="user in users" :key="user.id" :value="String(user.id)">{{ user.name }} · ID {{ user.id }}</option>
        </select>
      </label>
      <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
      <div class="form-actions">
        <button class="button button-outline" type="button" @click="router.push({ name: 'family-members', params: { id: route.params.id } })">← Voltar aos membros</button>
        <button class="button button-primary" type="submit" :disabled="saving || !users.length">{{ saving ? "Salvando..." : "✓ Salvar alterações" }}</button>
      </div>
    </form>

    <aside class="side-notes">
      <section class="panel">
        <h3>Resumo familiar</h3>
        <span class="demo-badge">● {{ hasRecord ? "Registro existente" : "Sem dados registrados" }}</span>
        <p class="muted">Composição<br><b>{{ family?.members }} membros</b></p>
        <p class="muted">Renda familiar mensal<strong class="money">{{ formatCurrency(totalCents) }}</strong></p>
        <p class="muted">Renda per capita<br><b>{{ formatCurrency(perPersonCents) }}</b></p>
      </section>
      <NoticeBox type="info">ⓘ &nbsp;Informação de acesso restrito. Dados e benefícios são confidenciais.</NoticeBox>
    </aside>
  </div>
</template>
