import { cpf } from "./cpf.js";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** "2026-10-05" -> "05/10/2026" */
export function formatDate(iso) {
  if (!iso) return "Não informado";
  const date = new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.valueOf()) ? "Não informado" : dateFormatter.format(date);
}

export function formatDateTime(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.valueOf()) ? "" : dateTimeFormatter.format(date);
}

export function formatCurrency(cents) {
  return currencyFormatter.format(cents / 100);
}

export function maskedCpf(value) {
  const number = cpf.digits(value);
  return cpf.isValid(number) ? `***.***.***-${number.slice(-2)}` : "Não informado";
}

export function initials(name) {
  return String(name || "").split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase("pt-BR")).join("");
}

export function socioeconomicTotal(record) {
  return record.income.workCents + record.income.benefitsCents + record.income.otherCents;
}

export function amountToCents(value) {
  return Math.round(Number(value) * 100);
}

export function todayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
