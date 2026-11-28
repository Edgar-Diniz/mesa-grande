<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import StepsBar from "../components/StepsBar.vue";
import FamilyBanner from "../components/FamilyBanner.vue";
import CpfInput from "../components/CpfInput.vue";
import * as api from "../services/mockApi.js";
import { cpf } from "../lib/cpf.js";
import { selection } from "../stores/session.js";

const route = useRoute();
const router = useRouter();
const family = ref(null);
const members = ref([]);
const index = ref(0);
const message = ref("");
const messageType = ref("success");
const relations = ["Cônjuge", "Filho", "Filha", "Outro familiar"];

// Cópia de trabalho do membro que está sendo editado.
const form = reactive({ name: "", cpf: "", birth: "", relation: "Filho", schooling: "Ensino médio completo", occupation: "", responsible: false });

function loadForm() {
  const member = members.value[index.value] || { name: "", relation: "Filho" };
  Object.assign(form, {
    name: member.name, cpf: cpf.format(member.cpf || ""), birth: member.birth || "",
    relation: member.relation === "Responsável" ? "Outro familiar" : member.relation,
    schooling: member.schooling || "Ensino médio completo", occupation: member.occupation || "",
    responsible: member.relation === "Responsável",
  });
}

async function refresh() {
  members.value = (await api.listMembers(route.params.id)).map((member) => ({ ...member }));
  family.value = await api.getFamily(route.params.id);
  loadForm();
}

onMounted(async () => {
  try {
    selection.familyId = route.params.id;
    await refresh();
  } catch (e) {
    message.value = e.message;
    messageType.value = "error";
  }
});

const heading = computed(() => members.value[index.value]?.name || "Novo membro");

function edit(position) {
  index.value = position;
  message.value = "";
  loadForm();
}

function add() {
  members.value.push({ name: "", relation: "Filho", birth: "", cpf: "", occupation: "" });
  edit(members.value.length - 1);
}

async function save() {
  message.value = "";
  const next = members.value.map((member, position) => {
    if (position === index.value) {
      return {
        ...member, name: form.name.trim(), cpf: cpf.digits(form.cpf), birth: form.birth, schooling: form.schooling,
        occupation: form.occupation.trim(), relation: form.responsible ? "Responsável" : form.relation,
      };
    }
    return form.responsible && member.relation === "Responsável" ? { ...member, relation: "Outro familiar" } : member;
  });
  try {
    await api.saveMembers(route.params.id, next);
    await refresh();
    messageType.value = "success";
    message.value = "Membro atualizado com sucesso.";
  } catch (e) {
    messageType.value = "error";
    message.value = e.message;
  }
}
</script>

<template>
  <PageHeading title="Membros da família" description="Revise quem faz parte da família e mantenha um responsável identificado." />
  <StepsBar
    :current="2"
    @select="(step) => router.push({ name: ['family-edit', 'family-members', 'family-socio'][step - 1], params: { id: route.params.id } })"
  />
  <FamilyBanner v-if="family" :family="family" />

  <div v-if="family" class="two-columns members-columns">
    <section class="panel">
      <div class="panel-heading"><h3>{{ members.length }} membros cadastrados</h3><span class="muted">Todos os nomes e dados fictícios.</span></div>
      <div v-for="(member, position) in members" :key="position" class="member-row">
        <span class="family-icon">♙</span>
        <div>
          <b>{{ member.name || "Novo membro" }}</b>
          <small>{{ member.relation }}{{ member.relation === "Responsável" ? " · Principal" : member.occupation ? ` · ${member.occupation}` : " · FAMÍLIA" }}</small>
        </div>
        <button class="text-button" type="button" @click="edit(position)">Editar</button>
      </div>
      <button class="button button-outline" type="button" @click="add">＋ Adicionar membro</button>
    </section>

    <section class="panel">
      <h3>Editar membro · {{ heading }}</h3>
      <p class="muted">Informe CPF válido para o responsável. Os demais membros podem ficar sem CPF.</p>
      <form @submit.prevent="save">
        <div class="form-grid">
          <label class="field"><span>Nome completo *</span><input v-model="form.name" required></label>
          <CpfInput v-model="form.cpf" :required="form.responsible">CPF</CpfInput>
          <label class="field"><span>Data de nascimento *</span><input v-model="form.birth" type="date" required></label>
          <label class="field"><span>Parentesco *</span><select v-model="form.relation"><option v-for="item in relations" :key="item">{{ item }}</option></select></label>
          <label class="field"><span>Escolaridade *</span><select v-model="form.schooling"><option>Ensino médio completo</option><option>Ensino fundamental</option></select></label>
          <label class="field span-two"><span>Ocupação *</span><input v-model="form.occupation" placeholder="Estudante"></label>
        </div>
        <label class="check-line"><input v-model="form.responsible" type="checkbox"> Definir como responsável da família</label>
        <NoticeBox v-if="message" :type="messageType">{{ message }}</NoticeBox>
        <button class="button button-light" type="submit">Salvar membro</button>
      </form>
    </section>
  </div>

  <div class="form-actions">
    <button class="button button-outline" type="button" @click="router.push({ name: 'family-edit', params: { id: route.params.id } })">← Voltar aos dados</button>
    <button class="button button-primary" type="button" @click="router.push({ name: 'family-socio', params: { id: route.params.id } })">Continuar para situação socioeconômica →</button>
  </div>
</template>
