import { reactive } from "vue";
import * as api from "../services/mockApi.js";

// Estado global simples (sem Pinia): quem está logado, a família em foco e uma mensagem "de uma tela para outra".
export const session = reactive({ user: api.currentUser() });

export async function login(email, password) {
  session.user = await api.login(email, password);
}

export function logout() {
  api.logout();
  session.user = null;
}

export const isAdmin = () => session.user?.profile === "administrador";

export const selection = reactive({ familyId: "FAM-0248" });

export const flash = reactive({ text: "", type: "success" });

export function setFlash(message, type = "success") {
  flash.text = message;
  flash.type = type;
}

/** Lê a mensagem pendente e a apaga, para aparecer só uma vez. */
export function takeFlash() {
  const value = { text: flash.text, type: flash.type };
  flash.text = "";
  return value;
}
