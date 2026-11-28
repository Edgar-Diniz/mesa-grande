<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import FamilyBanner from "../components/FamilyBanner.vue";
import ActivityList from "../components/ActivityList.vue";
import * as api from "../services/mockApi.js";
import { selection, takeFlash } from "../stores/session.js";
import { formatCurrency, formatDate, maskedCpf, socioeconomicTotal } from "../lib/format.js";

const route = useRoute();
const family = ref(null);
const members = ref([]);
const socio = ref(null);
const activities = ref([]);
const donations = ref([]);
const error = ref("");
const flash = ref(takeFlash());

const address = computed(() => [family.value.street, family.value.number, family.value.complement].filter(Boolean).join(", "));
const locality = computed(() => [family.value.city, family.value.state].filter(Boolean).join("–"));
const income = computed(() => (socio.value ? socioeconomicTotal(socio.value) : family.value.incomeCents));
const perPerson = computed(() => (income.value == null ? null : Math.round(income.value / Math.max(family.value.members, 1))));

onMounted(async () => {
  try {
    const id = route.params.id;
    family.value = await api.getFamily(id);
    selection.familyId = id;
    [members.value, socio.value, activities.value, donations.value] = await Promise.all([
      api.listMembers(id), api.getSocioeconomic(id), api.listActivities({ familyId: id }), api.listDonations(id),
    ]);
  } catch (e) {
    error.value = e.message;
  }
});
</script>

<template>
  <NoticeBox v-if="error" type="error">{{ error }}</NoticeBox>
  <template v-if="family">
    <PageHeading title="Ficha da família" description="Uma visão integrada de cadastro, dos vínculos e do acompanhamento.">
      <div>
        <button class="button button-light" type="button" @click="$router.push({ name: 'family-edit', params: { id: family.id } })">✎ Editar cadastro</button>
        <button class="button button-primary" type="button" @click="$router.push({ name: 'appointments' })">＋ Registrar atendimento</button>
      </div>
    </PageHeading>
    <FamilyBanner :family="family" />
    <NoticeBox v-if="flash.text" :type="flash.type">{{ flash.text }}</NoticeBox>

    <div class="two-columns profile-columns">
      <div class="stack">
        <section class="panel">
          <h3>Identificação e contato</h3>
          <div class="details-grid">
            <div><small>Responsável</small><b>{{ family.name }}</b></div>
            <div><small>CPF</small><b>{{ maskedCpf(family.cpf) }}</b></div>
            <div><small>Telefone de contato</small><b>{{ family.phone || "Não informado" }}</b></div>
            <div><small>Endereço</small><b>{{ address || "Não informado" }}</b></div>
            <div><small>Bairro</small><b>{{ [family.neighborhood, locality].filter(Boolean).join(" · ") || "Não informado" }}</b></div>
            <div><small>Consentimento registrado</small><b>{{ formatDate(family.consentDate) }} · Cadastro protegido</b></div>
          </div>
        </section>
        <section class="panel">
          <h3>Composição familiar</h3>
          <p class="muted">{{ family.members }} membros · Responsável identificado</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Nome completo</th><th>Parentesco</th><th>Nascimento</th></tr></thead>
              <tbody>
                <tr v-if="!members.length"><td colspan="3">Membros ainda não detalhados.</td></tr>
                <tr v-for="member in members" :key="member.name"><td>{{ member.name }}</td><td>{{ member.relation }}</td><td>{{ formatDate(member.birth) }}</td></tr>
              </tbody>
            </table>
          </div>
          <RouterLink class="text-button" :to="{ name: 'family-members', params: { id: family.id } }">♙ &nbsp;Gerenciar membros</RouterLink>
        </section>
        <section class="panel">
          <h3>Histórico da família</h3>
          <p class="muted">Atendimentos, ajudas e alterações · Mais recentes primeiro</p>
          <ActivityList :activities="activities" />
        </section>
      </div>
      <div class="stack">
        <section class="panel">
          <h3>Situação socioeconômica</h3>
          <p class="muted">Renda familiar mensal</p>
          <strong class="money">{{ income == null ? "Não informado" : formatCurrency(income) }}</strong>
          <p class="muted">Renda per capita · {{ perPerson == null ? "Não informado" : formatCurrency(perPerson) }} · {{ family.members }} membros</p>
          <RouterLink class="text-button" :to="{ name: 'family-socio', params: { id: family.id } }">✎ Editar situação</RouterLink>
        </section>
        <section class="panel">
          <h3>Projetos vinculados</h3>
          <p class="muted">Vínculos demonstrativos com iniciativas da Mesa Grande.</p>
          <b>Potência Feminina</b>
          <p><span class="status status-active">• Vínculo ativo</span></p>
        </section>
        <section class="panel">
          <h3>Ajudas recebidas</h3>
          <p class="muted">Última entrega</p>
          <b>{{ donations[0] ? `${formatDate(donations[0].date)} · ${donations[0].type}` : "Nenhuma ajuda registrada" }}</b>
          <p><RouterLink class="text-button" :to="{ name: 'support' }">Registrar ajuda</RouterLink></p>
        </section>
      </div>
    </div>
  </template>
</template>
