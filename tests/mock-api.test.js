import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as api from "../src/services/mockApi.js";

const family = (overrides = {}) => ({
  name: "Joana Teste", cpf: "39053344705", phone: "(88) 99999-0000", alternatePhone: "", email: "",
  street: "Rua A", number: "1", complement: "", neighborhood: "Centro", city: "Barbalha", state: "CE",
  zip: "", reference: "", date: "2026-10-31", consent: true, consentDate: "2026-10-31", ...overrides,
});
const members = (name = "Joana Teste") => [
  { name, relation: "Responsável", birth: "1990-01-01" },
  { name: "Filho Teste", relation: "Filho", birth: "2015-05-05" },
];

beforeEach(() => {
  api.resetDemoData();
  api.logout();
});

test("rotas exigem login", async () => {
  await assert.rejects(api.listFamilies(), (error) => error.status === 401);
});

test("login com senha errada falha e com a certa funciona", async () => {
  await assert.rejects(api.login("admin@mesa-grande.local", "errada"), (error) => error.status === 401);
  const user = await api.login("admin@mesa-grande.local", "Admin@2026");
  assert.equal(user.profile, "administrador");
});

test("apenas o administrador lista e cria usuários", async () => {
  await api.login("bruno@mesa-grande.local", "Voluntario@2026");
  await assert.rejects(api.listUsers(), (error) => error.status === 403);
  await api.login("admin@mesa-grande.local", "Admin@2026");
  const created = await api.createUser({ name: "Nova Pessoa", email: "nova@exemplo.org", password: "12345678", profile: "voluntario" });
  assert.equal(created.profileLabel, "Voluntário");
});

test("cadastro de família: valida, gera código e bloqueia CPF repetido", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  await assert.rejects(api.createFamily({ userId: 2, family: family({ cpf: "111" }), members: members() }), (error) => error.details.includes("CPF inválido."));
  const created = await api.createFamily({ userId: 2, family: family(), members: members() });
  assert.equal(created.id, "FAM-0249");
  assert.equal(created.members, 2);
  await assert.rejects(api.createFamily({ userId: 2, family: family(), members: members() }), (error) => error.status === 409);
});

test("filtros: busca por CPF, status e faixa de renda", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  assert.equal((await api.listFamilies({ search: "529.982.247-25" })).total, 1);
  assert.equal((await api.listFamilies({ status: "ativa" })).total, 3);
  assert.equal((await api.listFamilies({ incomeBand: "above2000" })).items[0].id, "FAM-0246");
});

test("inativar tira a família da lista padrão", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  await api.inactivateFamily("FAM-0247", { reason: "Mudou de cidade", userId: 2 });
  assert.equal((await api.listFamilies({ status: "ativa" })).total, 2);
  await assert.rejects(api.inactivateFamily("FAM-0247", { reason: "x", userId: 2 }), (error) => error.status === 409);
});

test("atendimentos: cancelado exige motivo e o histórico fica por família", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  const base = { type: "atendimento", status: "cancelado", dateTime: "2026-10-31T10:00:00.000Z", description: "Visita", userId: 2 };
  await assert.rejects(api.createAppointment("FAM-0248", base), (error) => error.details.includes("Informe o motivo do cancelamento."));
  await api.createAppointment("FAM-0248", { ...base, status: "realizado" });
  assert.equal((await api.listAppointments("FAM-0248")).total, 1);
  assert.equal((await api.listAppointments("FAM-0247")).total, 0);
});

test("painel calcula os números a partir dos cadastros", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  let stats = await api.dashboardStats("all");
  assert.equal(stats.registered, 3);
  assert.equal(stats.active, 3);
  assert.equal(stats.appointments, 0);
  assert.equal(stats.donations, 3);
  await api.createFamily({ userId: 2, family: family(), members: members() });
  await api.createAppointment("FAM-0248", { type: "atendimento", status: "realizado", dateTime: new Date().toISOString(), description: "Visita", userId: 2 });
  await api.inactivateFamily("FAM-0247", { reason: "Mudou", userId: 2 });
  stats = await api.dashboardStats("all");
  assert.equal(stats.registered, 4);
  assert.equal(stats.inactive, 1);
  assert.equal(stats.appointments, 1);
  assert.equal(stats.attendedFamilies, 1);
  assert.equal(stats.weeks[3].count, 1);
  assert.equal((await api.dashboardStats("7d")).appointments, 1);
});

test("situação socioeconômica altera a renda exibida na lista", async () => {
  await api.login("ana@mesa-grande.local", "Social@2026");
  await api.saveSocioeconomic("FAM-0248", {
    userId: 2, referenceDate: "2026-10-31",
    income: { workCents: 100000, benefitsCents: 50000, otherCents: 0, notes: "" },
    housing: { tenure: "owned", type: "masonry", rentCents: 0, rooms: 4, water: "public_network", sewage: "public_network" },
    benefits: ["bolsa_familia"],
  });
  const result = await api.listFamilies({ search: "FAM-0248" });
  assert.equal(result.items[0].incomeCents, 150000);
});
