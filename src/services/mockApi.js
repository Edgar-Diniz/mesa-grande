// Camada de dados do navegador. Substitui o back-end Express + SQLite, que não roda no GitHub Pages.
// Guarda tudo no localStorage (cada navegador tem a sua cópia) e mantém as mesmas regras do back-end original.
import { cpf } from "../lib/cpf.js";

const DB_KEY = "mesa_grande_db_v1";
const SESSION_KEY = "mesa_grande_session";
const PAGE_SIZE = 25;

export const profileLabels = {
  administrador: "Administrador",
  assistente_social: "Assistente social",
  voluntario: "Voluntário",
};

export class ApiError extends Error {
  constructor(message, status = 400, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// ---------- Armazenamento (localStorage com fallback em memória) ----------

const clone = (value) => JSON.parse(JSON.stringify(value));
let cache = null;
let memorySession = null;

function seed() {
  const members = (familyId, rows) => rows.map(([name, relation, birth], index) => ({
    familyId, name, relation, birth, cpf: "", occupation: "", responsible: index === 0,
  }));
  const families = [
    { id: "FAM-0248", name: "Helena Duarte", cpf: "52998224725", neighborhood: "Coroa Grande", date: "2026-10-05", incomeCents: 160000, phone: "(88) 99999-0021" },
    { id: "FAM-0247", name: "Rosa Nogueira", cpf: "11144477735", neighborhood: "Centro", date: "2026-10-04", incomeCents: 132000, phone: "(88) 99999-0018" },
    { id: "FAM-0246", name: "Mauro Azevedo", cpf: "12345678909", neighborhood: "Malvinas", date: "2026-10-04", incomeCents: 210000, phone: "(88) 99999-0045" },
  ].map((family) => ({
    street: "Rua de Exemplo", number: "120", complement: "", city: "Barbalha", state: "CE", zip: "",
    reference: "", email: "", alternatePhone: "", consent: true, consentDate: family.date,
    status: "ativa", inactivationReason: "", ...family,
  }));
  const allMembers = [
    ...members("FAM-0248", [["Helena Duarte", "Responsável", "1988-03-12"], ["Marcos Duarte", "Cônjuge", "1986-07-21"], ["Daniel Duarte", "Filho", "2004-02-08"], ["Clara Duarte", "Filha", "2008-05-16"]]),
    ...members("FAM-0247", [["Rosa Nogueira", "Responsável", "1990-06-14"], ["Paulo Nogueira", "Cônjuge", "1988-11-02"], ["Lara Nogueira", "Filha", "2013-09-20"]]),
    ...members("FAM-0246", [["Mauro Azevedo", "Responsável", "1985-01-19"], ["Renata Azevedo", "Cônjuge", "1987-04-03"], ["Lucas Azevedo", "Filho", "2008-08-11"], ["Bia Azevedo", "Filha", "2012-12-01"], ["Caio Azevedo", "Filho", "2016-05-23"]]),
  ];
  for (const family of families) {
    const responsible = allMembers.find((member) => member.familyId === family.id && member.responsible);
    responsible.cpf = family.cpf;
  }
  return {
    users: [
      { id: 1, name: "Marina Costa", email: "admin@mesa-grande.local", password: "Admin@2026", profile: "administrador", active: true },
      { id: 2, name: "Ana Ribeiro", email: "ana@mesa-grande.local", password: "Social@2026", profile: "assistente_social", active: true },
      { id: 3, name: "Bruno Lima", email: "bruno@mesa-grande.local", password: "Voluntario@2026", profile: "voluntario", active: true },
    ],
    families,
    members: allMembers,
    socio: {},
    appointments: [],
    nextAppointmentId: 1,
    activities: [
      { familyId: "FAM-0248", type: "Visita domiciliar", date: "2026-10-28", detail: "Orientação para atualização do Cadastro Único.", staff: "Ana Ribeiro" },
      { familyId: "FAM-0248", type: "Cesta de alimentos recebida", date: "2026-10-22", detail: "1 cesta entregue e registrada para a família.", staff: "Bruno Lima" },
      { familyId: "FAM-0248", type: "Renda familiar atualizada", date: "2026-10-18", detail: "Renda familiar atualizada após revisão do cadastro.", staff: "Ana Ribeiro" },
    ],
    donations: [
      { familyId: "FAM-0248", date: "2026-10-22", type: "Cesta de alimentos", quantity: "1 cesta", received: "Helena Duarte", registered: "Bruno Lima" },
      { familyId: "FAM-0248", date: "2026-10-12", type: "Itens de higiene", quantity: "1 kit", received: "Helena Duarte", registered: "Bruno Lima" },
      { familyId: "FAM-0248", date: "2026-10-06", type: "Cesta de alimentos", quantity: "1 cesta", received: "Helena Duarte", registered: "Ana Ribeiro" },
    ],
  };
}

function db() {
  if (cache) return cache;
  try {
    const raw = globalThis.localStorage?.getItem(DB_KEY);
    if (raw) {
      cache = JSON.parse(raw);
      return cache;
    }
  } catch { /* segue com os dados de demonstração */ }
  cache = seed();
  save();
  return cache;
}

function save() {
  try { globalThis.localStorage?.setItem(DB_KEY, JSON.stringify(cache)); } catch { /* sem armazenamento: fica só na memória */ }
}

/** Apaga as alterações locais e volta aos dados de demonstração. */
export function resetDemoData() {
  cache = seed();
  save();
}

// ---------- Utilidades ----------

const isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(new Date(`${value}T00:00:00Z`).valueOf()) && value >= "1900-01-01" && value <= "2100-01-01";
const text = (value) => String(value ?? "").trim();
const publicUser = (user) => ({
  id: user.id, name: user.name, email: user.email, profile: user.profile,
  profileLabel: profileLabels[user.profile], active: user.active,
});
const ok = (value) => Promise.resolve(clone(value));
const fail = (message, status = 400, details = []) => Promise.reject(new ApiError(message, status, details));

function sessionStore() {
  return {
    get() { try { return globalThis.sessionStorage?.getItem(SESSION_KEY) || memorySession; } catch { return memorySession; } },
    set(value) { memorySession = value; try { globalThis.sessionStorage?.setItem(SESSION_KEY, value); } catch { /* só memória */ } },
    clear() { memorySession = null; try { globalThis.sessionStorage?.removeItem(SESSION_KEY); } catch { /* nada */ } },
  };
}
const sessionKeeper = sessionStore();

function loggedUser() {
  const id = Number(sessionKeeper.get());
  return db().users.find((user) => user.id === id && user.active) || null;
}

function requireLogin() {
  const user = loggedUser();
  if (!user) throw new ApiError("Sessão expirada. Entre novamente.", 401);
  return user;
}

function familyByCode(id) {
  return db().families.find((family) => family.id === id);
}

function familyIncome(family) {
  const record = db().socio[family.id];
  if (record) return record.income.workCents + record.income.benefitsCents + record.income.otherCents;
  return family.incomeCents ?? null;
}

function familyView(family) {
  const count = db().members.filter((member) => member.familyId === family.id).length;
  return { ...clone(family), members: count, incomeCents: familyIncome(family) };
}

function activeUser(id) {
  return db().users.find((user) => user.id === Number(id) && user.active);
}

// ---------- Autenticação ----------

export function currentUser() {
  const user = loggedUser();
  return user ? publicUser(user) : null;
}

export async function login(email, password) {
  const user = db().users.find((item) => item.email.toLowerCase() === text(email).toLowerCase());
  if (!user || user.password !== password) return fail("E-mail ou senha incorretos.", 401);
  if (!user.active) return fail("Esta conta está desativada. Fale com o administrador.", 403);
  sessionKeeper.set(String(user.id));
  return ok(publicUser(user));
}

export function logout() {
  sessionKeeper.clear();
}

// ---------- Usuários ----------

export async function listUsers() {
  const user = requireLogin();
  if (user.profile !== "administrador") return fail("Somente administradores podem gerenciar contas.", 403);
  return ok(db().users.map(publicUser));
}

export async function activeUsers() {
  requireLogin();
  return ok(db().users.filter((user) => user.active).map((user) => ({ id: user.id, name: user.name })));
}

export async function createUser({ name, email, password, profile }) {
  const user = requireLogin();
  if (user.profile !== "administrador") return fail("Somente administradores podem criar contas.", 403);
  const errors = [];
  if (!text(name)) errors.push("Informe o nome completo.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text(email))) errors.push("Informe um e-mail válido.");
  if (String(password || "").length < 8) errors.push("A senha deve ter pelo menos 8 caracteres.");
  if (!profileLabels[profile]) errors.push("Perfil inválido.");
  if (errors.length) return fail("Revise os dados da conta.", 400, errors);
  if (db().users.some((item) => item.email.toLowerCase() === text(email).toLowerCase())) {
    return fail("Já existe uma conta com este e-mail.", 409);
  }
  const created = { id: Math.max(0, ...db().users.map((item) => item.id)) + 1, name: text(name), email: text(email), password, profile, active: true };
  db().users.push(created);
  save();
  return ok(publicUser(created));
}

export async function setUserActive(id, active) {
  const user = requireLogin();
  if (user.profile !== "administrador") return fail("Somente administradores podem alterar contas.", 403);
  const target = db().users.find((item) => item.id === Number(id));
  if (!target) return fail("Conta não encontrada.", 404);
  if (target.id === user.id) return fail("Você não pode desativar a sua própria conta.", 400);
  target.active = Boolean(active);
  save();
  return ok(publicUser(target));
}

// ---------- Famílias ----------

const incomeBands = {
  upTo1500: (cents) => cents <= 150000,
  from1500To2000: (cents) => cents >= 150001 && cents <= 200000,
  above2000: (cents) => cents > 200000,
};

export async function listFamilies({ search = "", neighborhood = "", status = "", incomeBand = "", page = 1 } = {}) {
  requireLogin();
  const term = text(search).toLocaleLowerCase("pt-BR");
  const termDigits = cpf.digits(search);
  const all = db().families.map(familyView);
  const neighborhoods = [...new Set(all.map((family) => family.neighborhood))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const filtered = all.filter((family) => {
    if (term && !(family.name.toLocaleLowerCase("pt-BR").includes(term)
      || family.id.toLowerCase().includes(term)
      || (termDigits && family.cpf.includes(termDigits)))) return false;
    if (neighborhood && family.neighborhood !== neighborhood) return false;
    if (status && family.status !== status) return false;
    if (incomeBand && !(family.incomeCents != null && incomeBands[incomeBand]?.(family.incomeCents))) return false;
    return true;
  }).sort((a, b) => b.id.localeCompare(a.id));
  const current = Math.max(1, Number(page) || 1);
  return ok({
    items: filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    total: filtered.length,
    page: current,
    neighborhoods,
  });
}

export async function getFamily(id) {
  requireLogin();
  const family = familyByCode(id);
  return family ? ok(familyView(family)) : fail("Família não encontrada.", 404);
}

function validateFamily(family, members, userId, { editing }) {
  const errors = [];
  if (!editing && !activeUser(userId)) errors.push("Selecione um profissional ativo para registrar o cadastro.");
  for (const [field, label, max] of [["name", "Nome", 150], ["phone", "Telefone", 20], ["street", "Logradouro", 200], ["number", "Número", 20], ["neighborhood", "Bairro", 100], ["city", "Município", 100]]) {
    if (!text(family[field])) errors.push(`${label} é obrigatório.`);
    else if (text(family[field]).length > max) errors.push(`${label} deve ter até ${max} caracteres.`);
  }
  if (!cpf.isValid(family.cpf)) errors.push("CPF inválido.");
  if (!/^[A-Z]{2}$/.test(family.state || "")) errors.push("UF inválida.");
  if (family.zip && !/^\d{8}$/.test(family.zip)) errors.push("O CEP deve ter oito dígitos ou ficar vazio.");
  if (family.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(family.email)) errors.push("E-mail inválido.");
  if (!isDate(family.date)) errors.push("Data de ingresso inválida.");
  if (family.consent !== true) errors.push("É necessário registrar o consentimento LGPD.");
  if (!isDate(family.consentDate)) errors.push("Data do consentimento inválida.");
  if (!Array.isArray(members) || !members.length) {
    errors.push("A família precisa ter pelo menos um membro.");
  } else {
    members.forEach((member, index) => {
      if (!text(member.name)) errors.push(`Membro ${index + 1}: informe o nome.`);
      if (!isDate(member.birth)) errors.push(`Membro ${index + 1}: informe uma data de nascimento válida.`);
    });
    const responsibles = members.filter((member) => member.relation === "Responsável");
    if (responsibles.length !== 1) errors.push("A família deve ter exatamente um responsável.");
    else if (text(responsibles[0].name) !== text(family.name)) errors.push("O nome do membro responsável deve corresponder ao responsável do cadastro.");
  }
  return errors;
}

function nextFamilyCode() {
  const highest = Math.max(0, ...db().families.map((family) => Number(family.id.replace(/\D/g, "")) || 0));
  return `FAM-${String(highest + 1).padStart(4, "0")}`;
}

function normalizeFamily(family) {
  return {
    name: text(family.name), cpf: cpf.digits(family.cpf), phone: text(family.phone),
    alternatePhone: text(family.alternatePhone), email: text(family.email),
    street: text(family.street), number: text(family.number), complement: text(family.complement),
    neighborhood: text(family.neighborhood), city: text(family.city), state: family.state,
    zip: cpf.digits(family.zip), reference: text(family.reference),
    date: family.date, consent: family.consent === true, consentDate: family.consentDate,
  };
}

function normalizeMembers(familyId, family, members) {
  return members.map((member) => {
    const responsible = member.relation === "Responsável";
    return {
      familyId, name: text(member.name), relation: member.relation, birth: member.birth,
      cpf: responsible ? cpf.digits(family.cpf) : cpf.digits(member.cpf), occupation: text(member.occupation),
      schooling: member.schooling || "", responsible,
    };
  });
}

export async function createFamily({ userId, family, members }) {
  requireLogin();
  const errors = validateFamily(family, members, userId, { editing: false });
  if (errors.length) return fail("Revise os dados da família.", 400, errors);
  const digits = cpf.digits(family.cpf);
  if (db().members.some((member) => member.cpf && member.cpf === digits)) return fail("Este CPF já está cadastrado.", 409);
  const id = nextFamilyCode();
  db().families.unshift({ id, ...normalizeFamily(family), status: "ativa", inactivationReason: "", incomeCents: null });
  db().members.push(...normalizeMembers(id, family, members));
  db().activities.push({
    familyId: id, type: "Família cadastrada", date: normalizeFamily(family).date,
    detail: `Cadastro criado com ${members.length} membros.`, staff: activeUser(userId)?.name || "Equipe",
  });
  save();
  return ok(familyView(familyByCode(id)));
}

export async function updateFamily(id, { family, members }) {
  requireLogin();
  const current = familyByCode(id);
  if (!current) return fail("Família não encontrada.", 404);
  const errors = validateFamily(family, members, null, { editing: true });
  if (errors.length) return fail("Revise os dados da família.", 400, errors);
  const digits = cpf.digits(family.cpf);
  if (db().members.some((member) => member.cpf && member.cpf === digits && member.familyId !== id)) {
    return fail("Este CPF já está cadastrado em outra família.", 409);
  }
  Object.assign(current, normalizeFamily(family));
  db().members = db().members.filter((member) => member.familyId !== id).concat(normalizeMembers(id, family, members));
  save();
  return ok(familyView(current));
}

export async function inactivateFamily(id, { reason, userId }) {
  requireLogin();
  const family = familyByCode(id);
  if (!family) return fail("Família não encontrada.", 404);
  if (family.status !== "ativa") return fail("A família já está inativa.", 409);
  if (!text(reason) || text(reason).length > 2000) return fail("Informe o motivo da inativação (até 2000 caracteres).");
  if (!activeUser(userId)) return fail("O usuário responsável não existe ou está inativo.");
  family.status = "inativa";
  family.inactivationReason = text(reason);
  save();
  return ok({ familyId: id, status: "inativa", reason: text(reason) });
}

// ---------- Membros ----------

export async function listMembers(familyId) {
  requireLogin();
  return ok(db().members.filter((member) => member.familyId === familyId));
}

export async function saveMembers(familyId, members) {
  requireLogin();
  const family = familyByCode(familyId);
  if (!family) return fail("Família não encontrada.", 404);
  const filled = members.filter((member) => text(member.name));
  if (filled.filter((member) => member.relation === "Responsável").length !== 1) {
    return fail("A família precisa manter exatamente um responsável.");
  }
  const responsible = filled.find((member) => member.relation === "Responsável");
  if (responsible.cpf && !cpf.isValid(responsible.cpf)) return fail("O CPF do responsável é inválido.");
  const digits = cpf.digits(responsible.cpf);
  if (digits && db().members.some((member) => member.cpf === digits && member.familyId !== familyId)) {
    return fail("Este CPF já está cadastrado em outra família.", 409);
  }
  family.name = text(responsible.name);
  if (digits) family.cpf = digits;
  db().members = db().members.filter((member) => member.familyId !== familyId)
    .concat(filled.map((member) => ({
      familyId, name: text(member.name), relation: member.relation, birth: member.birth || "",
      cpf: cpf.digits(member.cpf), occupation: text(member.occupation), schooling: member.schooling || "",
      responsible: member.relation === "Responsável",
    })));
  save();
  return ok(db().members.filter((member) => member.familyId === familyId));
}

// ---------- Situação socioeconômica ----------

export async function getSocioeconomic(familyId) {
  requireLogin();
  return ok(db().socio[familyId] ?? null);
}

export async function saveSocioeconomic(familyId, record) {
  requireLogin();
  if (!familyByCode(familyId)) return fail("Família não encontrada.", 404);
  const errors = [];
  if (!activeUser(record.userId)) errors.push("Selecione um profissional ativo.");
  if (!isDate(record.referenceDate)) errors.push("Informe a data de referência.");
  for (const [label, value] of [["Rendimentos do trabalho", record.income.workCents], ["Benefícios sociais", record.income.benefitsCents], ["Outras rendas", record.income.otherCents], ["Aluguel", record.housing.rentCents]]) {
    if (!Number.isFinite(value) || value < 0) errors.push(`${label}: informe um valor igual ou maior que zero.`);
  }
  if (!Number.isInteger(record.housing.rooms) || record.housing.rooms < 1) errors.push("Informe o número de cômodos (mínimo 1).");
  if (errors.length) return fail("Revise os dados socioeconômicos.", 400, errors);
  db().socio[familyId] = clone(record);
  save();
  return ok(record);
}

// ---------- Atendimentos ----------

export async function listAppointments(familyId, page = 1) {
  requireLogin();
  const items = db().appointments.filter((item) => item.familyId === familyId)
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  const current = Math.max(1, Number(page) || 1);
  return ok({ items: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), total: items.length, page: current });
}

function validateAppointment(payload, { creating }) {
  const errors = [];
  if (!["acolhimento", "visita_domiciliar", "atendimento", "orientacao", "encaminhamento"].includes(payload.type)) errors.push("Tipo de atendimento inválido.");
  if (!["agendado", "realizado", "cancelado"].includes(payload.status)) errors.push("Status inválido.");
  if (Number.isNaN(new Date(payload.dateTime).valueOf())) errors.push("Informe uma data e horário válidos.");
  if (!text(payload.description)) errors.push("Descreva o atendimento.");
  if (payload.status === "cancelado" && !text(payload.cancellationReason)) errors.push("Informe o motivo do cancelamento.");
  if (creating && !activeUser(payload.userId)) errors.push("Selecione um profissional ativo.");
  return errors;
}

export async function createAppointment(familyId, payload) {
  requireLogin();
  const family = familyByCode(familyId);
  if (!family) return fail("Família não encontrada.", 404);
  if (family.status !== "ativa") return fail("Só é possível registrar atendimentos para famílias ativas.", 409);
  const errors = validateAppointment(payload, { creating: true });
  if (errors.length) return fail(errors.join(" "), 400, errors);
  const appointment = {
    id: db().nextAppointmentId, familyId, userId: Number(payload.userId), type: payload.type, status: payload.status,
    dateTime: new Date(payload.dateTime).toISOString(), description: text(payload.description),
    expectedReturnDate: payload.expectedReturnDate || null,
    cancellationReason: payload.status === "cancelado" ? text(payload.cancellationReason) : null,
  };
  db().nextAppointmentId += 1;
  db().appointments.push(appointment);
  db().activities.push({
    familyId, type: "Atendimento registrado", date: appointment.dateTime.slice(0, 10),
    detail: appointment.description, staff: activeUser(appointment.userId)?.name || "Equipe",
  });
  save();
  return ok(appointment);
}

export async function updateAppointment(id, payload) {
  requireLogin();
  const appointment = db().appointments.find((item) => item.id === Number(id));
  if (!appointment) return fail("Atendimento não encontrado.", 404);
  const errors = validateAppointment(payload, { creating: false });
  if (errors.length) return fail(errors.join(" "), 400, errors);
  Object.assign(appointment, {
    type: payload.type, status: payload.status, dateTime: new Date(payload.dateTime).toISOString(),
    description: text(payload.description), expectedReturnDate: payload.expectedReturnDate || null,
    cancellationReason: payload.status === "cancelado" ? text(payload.cancellationReason) : null,
  });
  save();
  return ok(appointment);
}

// ---------- Ajudas e atividades ----------

export async function listDonations(familyId) {
  requireLogin();
  return ok(db().donations.filter((item) => item.familyId === familyId).sort((a, b) => b.date.localeCompare(a.date)));
}

export async function addDonation(familyId, { date, type, quantity, unit }) {
  const user = requireLogin();
  const family = familyByCode(familyId);
  if (!family) return fail("Família não encontrada.", 404);
  if (!isDate(date) || !text(type) || !(Number(quantity) >= 1)) return fail("Informe tipo, data e quantidade da ajuda.");
  db().donations.unshift({ familyId, date, type, quantity: `${quantity} ${unit}`, received: family.name, registered: user.name });
  db().activities.push({ familyId, type: `${type} recebida`, date, detail: `${quantity} ${unit} entregue(s) e registrada(s) para a família.`, staff: user.name });
  save();
  return ok(db().donations[0]);
}

const DAY = 86400000;
const dayKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Início do período em "AAAA-MM-DD" (vazio = sem limite). */
function periodStart(period) {
  const now = new Date();
  if (period === "month") return dayKey(new Date(now.getFullYear(), now.getMonth(), 1));
  if (period === "30d") return dayKey(new Date(now.getTime() - 29 * DAY));
  if (period === "7d") return dayKey(new Date(now.getTime() - 6 * DAY));
  return "";
}

/** Números do painel, calculados a partir do que está cadastrado. */
export async function dashboardStats(period = "all") {
  requireLogin();
  const start = periodStart(period);
  const inPeriod = (iso) => !start || String(iso).slice(0, 10) >= start;
  const families = db().families;
  const held = db().appointments.filter((item) => item.status !== "cancelado");
  const periodAppointments = held.filter((item) => inPeriod(dayKey(new Date(item.dateTime))));

  // Atendimentos por semana: as 4 últimas semanas, terminando hoje.
  const today = new Date();
  const weeks = [3, 2, 1, 0].map((back) => {
    const end = new Date(today.getTime() - back * 7 * DAY);
    const begin = new Date(end.getTime() - 6 * DAY);
    const label = `${begin.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}–${end.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
    const count = held.filter((item) => {
      const key = dayKey(new Date(item.dateTime));
      return key >= dayKey(begin) && key <= dayKey(end);
    }).length;
    return { label, count };
  });

  return ok({
    registered: families.length,
    active: families.filter((family) => family.status === "ativa").length,
    inactive: families.filter((family) => family.status !== "ativa").length,
    attendedFamilies: new Set(periodAppointments.map((item) => item.familyId)).size,
    appointments: periodAppointments.length,
    donations: db().donations.filter((item) => inPeriod(item.date)).length,
    newFamilies: families.filter((family) => inPeriod(family.date)).length,
    weeks,
  });
}

export async function listActivities({ familyId = "", limit = 0 } = {}) {
  requireLogin();
  let items = db().activities.filter((item) => !familyId || item.familyId === familyId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((item) => ({ ...item, familyName: familyByCode(item.familyId)?.name || "" }));
  if (limit) items = items.slice(0, limit);
  return ok(items);
}
