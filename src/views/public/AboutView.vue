<script setup>
import AccessBanner from "../../components/AccessBanner.vue";

const board = [
  ["Maria Rômilda Vidal", "Presidente"], ["Silane dos S. S.", "Vice-Presidente"],
  ["Elizane da Silva", "1ª Secretária"], ["Ana Karina Alves", "2ª Secretária"],
  ["João Paulo da", "1º Tesoureiro"], ["J. S. Ferreira", "2º Tesoureiro"],
];
</script>

<template>
  <section class="public-hero">
    <h1>Quem Somos</h1>
    <p>Sociedade de Educação e Saúde à Família – Mesa Grande</p>
  </section>
  <main class="public-content">
    <section class="public-metrics">
      <div><b>1985</b><span>Ano de fundação</span></div>
      <div><b>2.931</b><span>Atendidos (0 a 24 anos)</span></div>
      <div><b>4</b><span>Municípios</span></div>
      <div><b>ChildFund</b><span>Parceiro principal</span></div>
    </section>
    <div class="about-grid">
      <section class="public-card public-card-blue">
        <h2><span>▣</span> Nossa História</h2>
        <p>Fundada em 26 de novembro de 1985, a Mesa Grande é uma entidade filantrópica sem fins lucrativos, de caráter social e cultural, com sede em Barbalha, no interior do Ceará.</p>
        <p>Desde 2020, apoia iniciativas de outras organizações e também gere entidades em Crato, Lavras da Mangabeira (Quixadá) e Orós.</p>
        <button class="public-text-link" type="button" @click="$router.push('/projetos')">Conheça nossos projetos</button>
      </section>
      <section class="public-card public-card-orange">
        <h2><span>♡</span> Nossa Causa</h2>
        <blockquote>Acreditamos na educação como motor de transformação social. Atuamos para melhorar a qualidade de vida de crianças, adolescentes, jovens, famílias e comunidades, reduzindo vulnerabilidades e fortalecendo vínculos familiares e comunitários.</blockquote>
        <div class="municipality-tags"><span>Barbalha</span><span>Crato</span><span>Orós</span><span>Quixadá</span></div>
      </section>
      <section class="public-card public-card-green">
        <h2><span>♧</span> Diretoria</h2>
        <div class="board-grid">
          <div v-for="[name, role] in board" :key="role"><b>{{ name }}</b><span>{{ role }}</span></div>
        </div>
        <button class="public-dark-button" type="button" @click="$router.push('/projetos')">Conheça nossos projetos</button>
      </section>
    </div>
    <AccessBanner />
  </main>
</template>
