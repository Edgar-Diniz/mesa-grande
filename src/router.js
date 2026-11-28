import { createRouter, createWebHashHistory } from "vue-router";
import { session, isAdmin, setFlash } from "./stores/session.js";

import PublicLayout from "./components/PublicLayout.vue";
import AppShell from "./components/AppShell.vue";

const routes = [
  {
    path: "/",
    component: PublicLayout,
    children: [
      { path: "", name: "home", component: () => import("./views/public/HomeView.vue"), meta: { title: "Início" } },
      { path: "projetos", name: "projects", component: () => import("./views/public/ProjectsView.vue"), meta: { title: "Projetos e programas" } },
      { path: "sobre", name: "about", component: () => import("./views/public/AboutView.vue"), meta: { title: "Quem somos" } },
      { path: "contato", name: "contact", component: () => import("./views/public/ContactView.vue"), meta: { title: "Contato" } },
    ],
  },
  { path: "/login", name: "login", component: () => import("./views/LoginView.vue"), meta: { title: "Entrar" } },
  {
    path: "/app",
    component: AppShell,
    meta: { requiresAuth: true },
    children: [
      { path: "", redirect: { name: "dashboard" } },
      { path: "painel", name: "dashboard", component: () => import("./views/DashboardView.vue"), meta: { title: "Painel da equipe" } },
      { path: "familias", name: "families", component: () => import("./views/FamiliesView.vue"), meta: { title: "Famílias" } },
      { path: "familias/nova", name: "family-new", component: () => import("./views/FamilyFormView.vue"), meta: { title: "Cadastrar família" } },
      { path: "familias/:id", name: "family-profile", component: () => import("./views/ProfileView.vue"), meta: { title: "Ficha da família" } },
      { path: "familias/:id/editar", name: "family-edit", component: () => import("./views/FamilyFormView.vue"), meta: { title: "Cadastrar família" } },
      { path: "familias/:id/membros", name: "family-members", component: () => import("./views/MembersView.vue"), meta: { title: "Membros da família" } },
      { path: "familias/:id/socioeconomico", name: "family-socio", component: () => import("./views/SocioeconomicView.vue"), meta: { title: "Situação socioeconômica" } },
      { path: "atendimentos", name: "appointments", component: () => import("./views/AppointmentsView.vue"), meta: { title: "Atendimentos e acompanhamentos" } },
      { path: "ajudas", name: "support", component: () => import("./views/SupportView.vue"), meta: { title: "Ajudas e doações" } },
      { path: "usuarios", name: "users", component: () => import("./views/UsersView.vue"), meta: { title: "Usuários e perfis", admin: true } },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: { name: "home" } },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  if (to.matched.some((route) => route.meta.requiresAuth) && !session.user) {
    setFlash("Faça login para acessar o sistema.", "error");
    return { name: "login" };
  }
  if (to.name === "login" && session.user) return { name: "dashboard" };
  if (to.meta.admin && !isAdmin()) return { name: "dashboard" };
  return true;
});

// Título da aba muda a cada tela (ajuda leitores de tela e quem usa várias abas).
router.afterEach((to) => {
  const title = to.meta.title;
  document.title = title ? `${title} | Mesa Grande` : "Mesa Grande | Sistema de Acompanhamento Familiar";
});

export default router;
