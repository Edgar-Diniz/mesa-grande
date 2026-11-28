<script setup>
import AccessBanner from "../../components/AccessBanner.vue";
</script>

<template>
  <section class="public-hero">
    <h1>Informações para a Família</h1>
    <p>Recursos, agendas e contatos para apoiar sua família.</p>
  </section>
  <main class="public-content">
    <div class="public-info-grid">
      <section class="public-card public-card-blue">
        <h2><span>▣</span> Agenda Semanal</h2>
        <div class="schedule-row"><b>Segunda</b><span>Atividades de Apoio<small>13h</small></span></div>
        <div class="schedule-row"><b>Quarta</b><span>Grupo de Pais<small>14h</small></span></div>
        <div class="schedule-row"><b>Sexta</b><span>Reuniões de Orientação<small>15h</small></span></div>
        <p class="card-note">Os horários podem sofrer alterações. Confirme com a equipe da Mesa Grande antes de comparecer.</p>
      </section>
      <section class="public-card public-card-orange">
        <h2><span>♡</span> Apoio e Recurso</h2>
        <div class="resource-row"><b>Assistência Social</b><span>Acompanhamento para famílias.</span></div>
        <div class="resource-row"><b>Banco de Alimentos</b><span>Disponível em bairros prioritários.</span></div>
        <div class="resource-row"><b>Cursos Profissionalizantes</b><span>Inscrições abertas. Procure a equipe.</span></div>
      </section>
      <section class="public-card public-card-green">
        <h2><span>☎</span> Contatos Úteis</h2>
        <div class="contact-row"><b>Central de Atendimento</b><span>(88) 3214-5678</span></div>
        <div class="contact-row"><b>Endereço</b><span>Rua Afonso Correia, 172<small>Barbalha – CE</small></span></div>
        <div class="contact-row"><b>E-mail</b><span>familia@ong-mesa-grande.org.br</span></div>
      </section>
    </div>
    <AccessBanner />
  </main>
</template>
