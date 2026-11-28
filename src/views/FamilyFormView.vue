<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import PageHeading from "../components/PageHeading.vue";
import NoticeBox from "../components/NoticeBox.vue";
import StepsBar from "../components/StepsBar.vue";
import CpfInput from "../components/CpfInput.vue";
import * as api from "../services/mockApi.js";
import { cpf } from "../lib/cpf.js";
import { session, selection, setFlash } from "../stores/session.js";

const route = useRoute();
const router = useRouter();
const editing = computed(() => route.name === "family-edit");
const familyId = computed(() => route.params.id);

const step = ref(1);
const saving = ref(false);
const message = ref("");
const users = ref([]);

const form = reactive({
  name: "", cpf: "", date: "", phone: "", alternatePhone: "", email: "",
  street: "", number: "", complement: "", neighborhood: "", city: "Barbalha", state: "CE", zip: "", reference: "",
  consent: false, consentDate: "", userId: session.user ? String(session.user.id) : "",
});
const members = ref([{ name: "", relation: "Responsável", birth: "", cpf: "", occupation: "" }]);
const relations = ["Cônjuge", "Filho", "Filha", "Outro familiar"];
const stepNames = ["Dados da família", "Membros", "Situação socioeconômica"];

onMounted(async () => {
  try { users.value = await api.activeUsers(); } catch { users.value = []; }
  if (!editing.value) return;
  try {
    const family = await api.getFamily(familyId.value);
    Object.assign(form, {
      name: family.name, cpf: cpf.format(family.cpf), date: family.date, phone: family.phone,
      alternatePhone: family.alternatePhone, email: family.email, street: family.street, number: family.number,
      complement: family.complement, neighborhood: family.neighborhood, city: family.city, state: family.state,
      zip: family.zip, reference: family.reference, consent: family.consent, consentDate: family.consentDate,
    });
    const list = await api.listMembers(familyId.value);
    // O responsável sempre vem primeiro; os demais mantêm a ordem do cadastro.
    const responsible = list.find((member) => member.relation === "Responsável");
    const others = list.filter((member) => member !== responsible);
    members.value = [responsible, ...others].filter(Boolean).map((member) => ({ ...member, cpf: member.cpf || "" }));
  } catch (e) {
    message.value = e.message;
  }
});

function syncResponsible() {
  members.value[0] = { ...members.value[0], name: form.name.trim(), relation: "Responsável", cpf: cpf.digits(form.cpf) };
}

function next() {
  message.value = "";
  if (step.value === 1) syncResponsible();
  if (step.value === 2) {
    const responsibles = members.value.filter((member) => member.relation === "Responsável" && member.name.trim());
    if (responsibles.length !== 1 || members.value[0].relation !== "Responsável") {
      message.value = "A família precisa ter exatamente um responsável identificado.";
      return;
    }
  }
  if (step.value < 3) {
    step.value += 1;
    return;
  }
  save();
}

function back() {
  message.value = "";
  if (step.value > 1) step.value -= 1;
  else router.push(editing.value ? { name: "family-profile", params: { id: familyId.value } } : { name: "families" });
}

function goToStep(target) {
  if (target < step.value) step.value = target;
}

function addMember() {
  members.value.push({ name: "", relation: "Filho", birth: "", cpf: "", occupation: "" });
}

function removeMember(index) {
  members.value.splice(index, 1);
}

async function save() {
  saving.value = true;
  message.value = "";
  const family = {
    name: form.name, cpf: cpf.digits(form.cpf), phone: form.phone, alternatePhone: form.alternatePhone, email: form.email,
    street: form.street, number: form.number, complement: form.complement, neighborhood: form.neighborhood,
    city: form.city, state: form.state, zip: cpf.digits(form.zip), reference: form.reference,
    date: form.date, consent: form.consent, consentDate: form.consentDate,
  };
  try {
    if (editing.value) {
      await api.updateFamily(familyId.value, { family, members: members.value });
      setFlash("Cadastro da família atualizado com sucesso.");
      router.push({ name: "family-profile", params: { id: familyId.value } });
    } else {
      const created = await api.createFamily({ userId: Number(form.userId), family, members: members.value });
      selection.familyId = created.id;
      setFlash(`Família ${created.id} cadastrada com ${created.members} membros. Registre agora a situação socioeconômica.`);
      router.push({ name: "family-socio", params: { id: created.id } });
    }
  } catch (e) {
    message.value = `Não foi possível salvar o cadastro da família: ${e.details?.length ? e.details.join(" ") : e.message}`;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <PageHeading
    :title="editing ? 'Editar cadastro da família' : 'Cadastrar família'"
    description="Comece pelos dados do responsável. Os membros serão incluídos na próxima etapa."
  />
  <StepsBar :current="step" @select="goToStep" />

  <div class="form-layout">
    <form class="form-main" @submit.prevent="next">
      <NoticeBox v-if="message" type="error">{{ message }}</NoticeBox>

      <template v-if="step === 1">
        <section class="panel form-panel">
          <h3>Responsável e contato</h3>
          <p class="muted">* Campos obrigatórios. Toda família deve ter um responsável.</p>
          <div class="form-grid">
            <label class="field"><span>Nome completo do responsável *</span><input v-model="form.name" required placeholder="Nome completo"></label>
            <CpfInput v-model="form.cpf" required>CPF do responsável *</CpfInput>
            <label class="field"><span>Data de ingresso *</span><input v-model="form.date" type="date" required></label>
            <label class="field"><span>Telefone de contato *</span><input v-model="form.phone" required placeholder="(88) 99999-0021"></label>
            <label class="field"><span>Contato alternativo</span><input v-model="form.alternatePhone" placeholder="(88) 99999-0036"></label>
            <label class="field span-two"><span>E-mail (opcional)</span><input v-model="form.email" type="email" placeholder="nome@exemplo.org"></label>
          </div>
        </section>

        <section class="panel form-panel">
          <h3>Endereço da família</h3>
          <div class="form-grid">
            <label class="field"><span>Logradouro *</span><input v-model="form.street" required placeholder="Rua de Exemplo"></label>
            <label class="field"><span>Número *</span><input v-model="form.number" required placeholder="120"></label>
            <label class="field"><span>Bairro *</span><input v-model="form.neighborhood" required placeholder="Centro"></label>
            <label class="field"><span>Complemento</span><input v-model="form.complement" placeholder="Casa"></label>
            <label class="field"><span>Município *</span><input v-model="form.city" required></label>
            <label class="field"><span>UF *</span><select v-model="form.state"><option>CE</option><option>PI</option><option>MA</option></select></label>
            <label class="field"><span>CEP</span><input v-model="form.zip" placeholder="63000-000"></label>
            <label class="field span-two"><span>Ponto de referência</span><input v-model="form.reference" placeholder="Próximo à praça do bairro (exemplo)"></label>
          </div>
        </section>

        <section class="panel form-panel">
          <h3>Consentimento LGPD</h3>
          <p class="muted">Explique que os dados serão usados no cadastro e no acompanhamento social.</p>
          <label class="check-line"><input v-model="form.consent" type="checkbox" required> O responsável recebeu a explicação e manifestou consentimento para o tratamento dos dados informados.</label>
          <div class="form-grid">
            <label class="field"><span>Data do consentimento *</span><input v-model="form.consentDate" type="date" required></label>
            <label v-if="!editing" class="field">
              <span>Profissional responsável pelo cadastro *</span>
              <select v-model="form.userId" required>
                <option value="">Selecione um profissional ativo</option>
                <option v-for="user in users" :key="user.id" :value="String(user.id)">{{ user.name }} · ID {{ user.id }}</option>
              </select>
            </label>
          </div>
        </section>
      </template>

      <section v-else-if="step === 2" class="panel form-panel">
        <h3>Membros da família</h3>
        <p class="muted">Preencha nome, parentesco e nascimento de cada integrante. O responsável é identificado no cadastro inicial.</p>
        <div v-for="(member, index) in members" :key="index" class="member-edit">
          <label class="field"><span>Nome completo {{ index === 0 ? "(responsável)" : "" }} *</span><input v-model="member.name" required :readonly="index === 0"></label>
          <label class="field">
            <span>Parentesco *</span>
            <input v-if="index === 0" value="Responsável" readonly required>
            <select v-else v-model="member.relation" required><option v-for="item in relations" :key="item">{{ item }}</option></select>
          </label>
          <label class="field"><span>Nascimento *</span><input v-model="member.birth" type="date" required></label>
          <button v-if="index > 0" type="button" class="text-button danger" @click="removeMember(index)">Remover</button>
        </div>
        <button type="button" class="button button-outline" @click="addMember">＋ Adicionar membro</button>
      </section>

      <section v-else class="panel form-panel">
        <h3>Situação socioeconômica</h3>
        <p class="muted">Ao concluir o cadastro, você seguirá para o formulário para registrar renda, benefícios e condições de moradia.</p>
        <NoticeBox type="info">Os dados desta etapa serão salvos separadamente após a família e seus membros.</NoticeBox>
      </section>

      <div class="form-actions">
        <button class="button button-outline" type="button" @click="back">{{ step > 1 ? "← Voltar" : "Cancelar" }}</button>
        <button class="button button-primary" type="submit" :disabled="saving">
          {{ saving ? "Salvando..." : step < 3 ? "Continuar →" : editing ? "✓ Salvar alterações" : "✓ Salvar família e membros" }}
        </button>
      </div>
    </form>

    <aside class="side-notes">
      <section class="panel">
        <h3>Um cadastro, uma família</h3>
        <p class="muted">Confira o nome e o CPF. O cadastro e os membros serão salvos neste navegador.</p>
        <b>Etapa atual</b>
        <p class="muted">{{ step }} de 3 · {{ stepNames[step - 1] }}</p>
      </section>
      <NoticeBox type="info">ⓘ &nbsp;Campos obrigatórios serão validados antes de salvar.</NoticeBox>
    </aside>
  </div>
</template>
