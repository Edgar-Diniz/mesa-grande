<script setup>
import { computed, ref } from "vue";

const programs = [
  ["PACTO", "PA", "Participação Cívica, Transformação e Oportunidades. Para jovens de 20 a 24 anos."],
  ["Eu Me Amo, Eu Me Cuido", "EM", "Educação integral da sexualidade e saúde sexual e reprodutiva. De 6 a 19 anos."],
  ["Advocacy", "AD", "Ações de defesa e promoção de direitos."],
  ["Crescendo com Você", "CV", "Programa de acompanhamento e formação."],
  ["Comitê de Proteção", "CP", "Proteção de crianças e adolescentes, com participação das famílias."],
  ["REJUDES", "RJ", "Rede de jovens lideranças para a garantia de direitos."],
  ["Afaluton", "AF", "Educação social e formação para crianças."],
  ["Aflatelen", "AT", "Educação social e formação para adolescentes."],
  ["Caminhos da Leitura", "CL", "Espaço de incentivo à leitura."],
];
const projects = [
  ["Potência Feminina", "PF", "Fortalecimento e autonomia de mulheres."],
  ["Projeto LEGO", "LG", "Aprender brincando, com foco no desenvolvimento infantil."],
  ["Ponto de Cultura", "PC", "Ações artísticas e culturais na comunidade."],
  ["I Feira de Empoderamento da Mulher", "FM", "Feira com mulheres empreendedoras da região."],
  ["Construindo Cidadania", "CP", "Formação cidadã para crianças e jovens."],
  ["Cada ponto, um conto", "CP", "Projeto cultural de memória e narrativa."],
  ["Eu não estou sozinho", "NS", "Acolhimento e apoio às famílias."],
];
const categories = ["Todos", "Programas", "Projetos"];

const search = ref("");
const category = ref("Todos");

const matches = (item) => item[0].toLowerCase().includes(search.value.toLowerCase());
const shownPrograms = computed(() => (category.value === "Projetos" ? [] : programs.filter(matches)));
const shownProjects = computed(() => (category.value === "Programas" ? [] : projects.filter(matches)));
const total = computed(() => shownPrograms.value.length + shownProjects.value.length);
</script>

<template>
  <section class="public-hero">
    <h1>Projetos e Programas</h1>
    <p>Conheça as iniciativas da Mesa Grande voltadas à proteção, à formação e à inclusão social.</p>
  </section>
  <main class="public-content projects-content">
    <div class="initiative-search">
      <label><span>⌕</span><input v-model="search" aria-label="Buscar projeto ou programa" placeholder="Buscar projeto ou programa..."></label>
      <div>
        <button v-for="item in categories" :key="item" type="button" :class="{ selected: category === item }" @click="category = item">{{ item }}</button>
      </div>
      <span class="results-count">{{ total }} iniciativas encontradas</span>
    </div>

    <section v-if="shownPrograms.length" class="initiative-section">
      <h2>Programas</h2>
      <div class="initiative-grid">
        <article v-for="[title, tag, description] in shownPrograms" :key="title" class="initiative-card program-card">
          <div class="initiative-meta"><span>Programa</span><b>{{ tag }}</b></div>
          <h3>{{ title }}</h3>
          <p>{{ description }}</p>
          <button type="button" @click="$router.push('/contato')">Saiba mais</button>
        </article>
      </div>
    </section>

    <section v-if="shownProjects.length" class="initiative-section">
      <h2>Projetos</h2>
      <div class="initiative-grid">
        <article v-for="[title, tag, description] in shownProjects" :key="title" class="initiative-card project-card">
          <div class="initiative-meta"><span>Projeto</span><b>{{ tag }}</b></div>
          <h3>{{ title }}</h3>
          <p>{{ description }}</p>
          <button type="button" @click="$router.push('/contato')">Saiba mais</button>
        </article>
      </div>
    </section>

    <div v-if="total === 0" class="public-empty">Não encontramos iniciativas com esse nome. Tente outra busca.</div>

    <section class="projects-cta">
      <h2>Quer conhecer mais sobre nossos projetos?</h2>
      <p>Entre em contato com a equipe da Mesa Grande e saiba como a sua família pode participar.</p>
      <button type="button" @click="$router.push('/contato')">Falar com a equipe</button>
    </section>
  </main>
</template>
