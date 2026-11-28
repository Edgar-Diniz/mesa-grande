<script setup>
import { computed, onMounted, ref, watch } from "vue";
import PageHeading from "../components/PageHeading.vue";
import ActivityList from "../components/ActivityList.vue";
import * as api from "../services/mockApi.js";

const periods = [
  ["all", "Todo o período"],
  ["month", "Mês atual"],
  ["30d", "Últimos 30 dias"],
  ["7d", "Últimos 7 dias"],
];
const period = ref("all");
const stats = ref(null);
const activities = ref([]);
const error = ref("");

const periodLabel = computed(() => periods.find(([value]) => value === period.value)?.[1].toLowerCase());
const cards = computed(() => (stats.value ? [
  ["Famílias cadastradas", stats.value.registered, `${stats.value.active} ativas · ${stats.value.inactive} inativas na base`, "♧"],
  ["Famílias atendidas", stats.value.attendedFamilies, `Famílias únicas · ${periodLabel.value}`, "♡"],
  ["Atendimentos", stats.value.appointments, `Registros · ${periodLabel.value}`, "▤"],
  ["Ajudas entregues", stats.value.donations, `Entregas registradas · ${periodLabel.value}`, "♢"],
] : []));
const chartMax = computed(() => Math.max(1, ...(stats.value?.weeks.map((week) => week.count) ?? [1])));
const weeksTotal = computed(() => stats.value?.weeks.reduce((sum, week) => sum + week.count, 0) ?? 0);

async function load() {
  try {
    [stats.value, activities.value] = await Promise.all([api.dashboardStats(period.value), api.listActivities({ limit: 5 })]);
  } catch (e) {
    error.value = `Não foi possível carregar o painel: ${e.message}`;
  }
}

watch(period, load);
onMounted(load);
</script>

<template>
  <PageHeading title="Bom trabalho começa com cuidado." description="Acompanhe as famílias e organize os próximos passos da equipe.">
    <button class="button button-primary" type="button" @click="$router.push({ name: 'family-new' })">＋ Cadastrar família</button>
  </PageHeading>

  <div class="period-bar">
    <div><b>Visão geral da equipe</b><small>Calculado a partir dos cadastros deste navegador</small></div>
    <label>Período
      <select v-model="period">
        <option v-for="[value, label] in periods" :key="value" :value="value">{{ label }}</option>
      </select>
    </label>
  </div>

  <p v-if="error" class="notice notice-error" role="alert">{{ error }}</p>

  <div class="stats-grid">
    <article v-for="[label, value, note, icon] in cards" :key="label" class="stat-card">
      <div>{{ label }}<span>{{ icon }}</span></div>
      <strong>{{ value }}</strong>
      <small>{{ note }}</small>
    </article>
  </div>

  <div class="dashboard-columns">
    <section class="panel chart-panel">
      <h3>Atendimentos nas últimas 4 semanas</h3>
      <p class="muted">{{ weeksTotal }} {{ weeksTotal === 1 ? "registro" : "registros" }} · Agrupados por semana</p>
      <div class="chart">
        <div v-for="week in stats?.weeks ?? []" :key="week.label" class="bar-column">
          <b>{{ week.count }}</b>
          <span :style="{ height: `${Math.max(4, (week.count / chartMax) * 140)}px` }"></span>
          <small>{{ week.label }}</small>
        </div>
      </div>
      <div class="panel-foot">● &nbsp;{{ stats?.newFamilies ?? 0 }} {{ stats?.newFamilies === 1 ? "nova família" : "novas famílias" }} &nbsp;·&nbsp; Ingressos em {{ periodLabel }}</div>
    </section>
    <section class="panel quick-panel">
      <h3>Como podemos ajudar hoje?</h3>
      <p class="muted">Ações para a rotina da equipe</p>
      <button class="button button-light" type="button" @click="$router.push({ name: 'appointments' })">▤ &nbsp;Registrar atendimento</button>
      <button class="button button-outline" type="button" @click="$router.push({ name: 'support' })">♧ &nbsp;Registrar ajuda à família</button>
      <hr>
      <b>Antes de começar</b>
      <p class="muted">Busque a família pelo nome ou CPF para evitar cadastros duplicados.</p>
    </section>
  </div>

  <section class="panel activity-panel">
    <h3>Atividades recentes</h3>
    <p class="muted">Últimos registros · Autoria e data preservadas</p>
    <ActivityList :activities="activities" with-family-link />
  </section>
</template>
