# Mesa Grande · SESFA (versão Vue)

Sistema de Acompanhamento Familiar da SESFA reescrito com **Vue 3 + Vue Router + Vite + Tailwind CSS**, para o TDE 3 e 4. Roda 100% no navegador, então pode ser publicado no **GitHub Pages**.

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:5173
npm test         # testes da camada de dados e do CPF
npm run build    # gera a pasta dist/
```

## Contas de demonstração

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | admin@mesa-grande.local | Admin@2026 |
| Assistente social | ana@mesa-grande.local | Social@2026 |
| Voluntário | bruno@mesa-grande.local | Voluntario@2026 |

Na tela de login, clicar em um perfil preenche o formulário. Só o administrador vê **Usuários e perfis**.

## Publicar no GitHub Pages

1. Suba este projeto para um repositório no GitHub (branch `main`).
2. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` roda os testes, faz o build e publica. O link fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.
4. Abra o link, entre com uma conta de demonstração e confira todas as telas antes de enviar no AVA.

O roteador usa `#` na URL (`/#/app/familias`), por isso recarregar a página funciona no GitHub Pages sem configuração extra.

## O que mudou em relação à versão com Express + SQLite

O GitHub Pages só serve arquivos estáticos, então o back-end (Express, SQLite, JWT) não roda lá. Em `src/services/mockApi.js` há uma camada de dados que guarda tudo no `localStorage` do navegador e mantém as regras do back-end: login por perfil, rotas protegidas, CPF válido e único, exatamente um responsável por família, filtros e paginação de famílias, inativação com motivo, situação socioeconômica e atendimentos. Os dados de demonstração (3 famílias) são recriados se o `localStorage` for apagado.

Cada navegador tem a sua própria cópia dos dados. Para o time compartilhar dados, seria preciso hospedar o back-end em outro serviço e trocar `mockApi.js` por chamadas `fetch`.

## Estrutura

```
src/
  main.js, App.vue, router.js          entrada, roteador (hash) e proteção de rotas
  style.css                            Tailwind (sem reset) + CSS do visual original
  css/                                 global.css e public.css do projeto original
  lib/                                 cpf.js e format.js (datas, moeda, máscaras)
  services/mockApi.js                  "API" local com localStorage
  stores/session.js                    usuário logado, família selecionada e mensagens entre telas
  components/                          layouts (público e interno) e peças reutilizáveis
  views/                               uma tela por arquivo; views/public/ = site público
tests/                                 testes automáticos (node --test)
```

## Sobre o Tailwind

O Tailwind CSS v4 está instalado e ativo (`@tailwindcss/vite`), mas sem o reset (`preflight`), para não quebrar o visual já pronto em `global.css` e `public.css`. As telas mantêm as classes do CSS original; classes utilitárias do Tailwind (`flex`, `gap-4`, `grid`...) podem ser usadas nos templates normalmente e valem para telas novas.
