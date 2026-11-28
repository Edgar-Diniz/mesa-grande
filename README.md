# Mesa Grande · SESFA — Sistema de Acompanhamento Familiar

Projeto Web (PI) desenvolvido para os **TDE 3 e 4**, com **Vue 3**, **Vue Router**, **Vite**, **JavaScript** e **Tailwind CSS**. O sistema apoia o cadastro e o acompanhamento de famílias atendidas pela Sociedade de Educação e Saúde à Família (Mesa Grande).

🔗 **Aplicação publicada:** https://edgar-diniz.github.io/Mesa-grande/

---

## Guia rápido para avaliação

> **Não é preciso cadastro nem senha própria.** O sistema roda inteiramente no navegador e já traz contas e dados de demonstração.

### 1. Entrar no sistema (sem ficar preso no login)

1. Abra o link acima. A primeira tela é o **site público**.
2. Clique em **Entrar** (menu) ou em **Acessar Sistema**.
3. Na tela de login, **clique em um dos três perfis** (Administrador, Assistente social ou Voluntário) logo abaixo do botão. O e-mail e a senha são preenchidos automaticamente.
4. Clique em **Entrar no sistema**.

Se preferir digitar:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@mesa-grande.local` | `Admin@2026` |
| Assistente social | `ana@mesa-grande.local` | `Social@2026` |
| Voluntário | `bruno@mesa-grande.local` | `Voluntario@2026` |

**Atenção:** se o navegador sugerir uma senha salva de outro sistema, ignore. Use exatamente as senhas da tabela. Recomendamos começar pelo **Administrador**, que enxerga todas as telas.

### 2. Roteiro sugerido de navegação

| Onde | O que verificar |
| --- | --- |
| **Site público** (Início, Projetos, Quem somos, Contato) | Páginas públicas, busca e filtro em *Projetos*, layout responsivo. |
| **Painel da equipe** | Indicadores calculados a partir dos dados reais cadastrados, com filtro de período (todo o período, mês, 30 dias, 7 dias) e lista de atividades recentes. |
| **Famílias** | Listagem com busca, filtros e paginação. |
| **Famílias → Nova família** | Cadastro em etapas: dados do responsável (CPF validado e único), membros, situação socioeconômica. |
| **Família → Perfil** | Ver, editar, inativar (com motivo) e reativar uma família. |
| **Atendimentos** | Registro e consulta de atendimentos por família. |
| **Ajudas e doações** | Registro de ajudas concedidas e doações. |
| **Usuários e perfis** | Visível **somente para o Administrador**. Entre como voluntário para conferir que o item some do menu. |
| **Sair** | Encerra a sessão e volta ao site público. |

### 3. O que dá para testar

- **Controle de acesso por perfil:** rotas internas exigem login. Sem login, o acesso a uma tela interna redireciona para o login. A tela de usuários é restrita ao administrador.
- **Validações:** CPF inválido ou repetido é recusado, e cada família precisa ter exatamente um responsável.
- **Dados reais no painel:** cadastre uma família ou um atendimento e volte ao painel. Os números e as atividades recentes mudam.
- **Responsividade:** reduza a janela do navegador ou use o modo dispositivo (F12). Abaixo de 900 px o menu lateral vira um menu ☰.
- **Acessibilidade:** navegue só com a tecla Tab. Há link "pular para o conteúdo", foco visível e título da aba diferente em cada tela.

### 4. Dados de demonstração e como recomeçar

- Já existem **3 famílias fictícias** (FAM-0246, FAM-0247 e FAM-0248) e algumas atividades.
- Os dados ficam no **navegador de quem acessa** (`localStorage`). Cada avaliador tem a sua própria cópia, e nada é enviado a servidor algum.
- Para voltar ao estado inicial: abra o link em uma **aba anônima** ou apague os dados do site (F12 → Application → Storage → *Clear site data*) e recarregue.
- Todos os dados e CPFs são **fictícios**.

### 5. Observações

- O endereço usa `#` (por exemplo `.../#/app/familias`). Isso é intencional, para que recarregar a página funcione no GitHub Pages.
- Como o GitHub Pages só publica arquivos estáticos, o back-end original (Express + SQLite + JWT) foi substituído por uma camada de dados local (`src/services/mockApi.js`), que mantém as mesmas regras de negócio.

---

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
