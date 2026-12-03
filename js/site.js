/* LD Bordados: menu, cores litúrgicas, consentimento de cookies e medição (GA4 só depois do aceite). */
(function () {
  'use strict';
  var GA_ID = 'G-RW9LR2LWG4';
  var CHAVE = 'ld-consentimento';
  document.documentElement.classList.add('js');

  /* ---- menu do celular ---- */
  var botaoMenu = document.querySelector('.menu-botao');
  var menu = document.getElementById('menu');
  if (botaoMenu && menu) {
    var fecharMenu = function () { menu.classList.remove('aberto'); botaoMenu.setAttribute('aria-expanded', 'false'); botaoMenu.textContent = 'Menu'; };
    botaoMenu.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botaoMenu.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      botaoMenu.textContent = aberto ? 'Fechar' : 'Menu';
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fecharMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecharMenu(); botaoMenu.focus(); } });
  }

  /* ---- cores litúrgicas: sem JS todas aparecem; com JS, uma por vez ---- */
  var faixas = document.querySelectorAll('.faixa');
  var paineis = document.querySelectorAll('.cor');
  function mostrarCor(cor) {
    faixas.forEach(function (f) { f.setAttribute('aria-pressed', f.dataset.cor === cor ? 'true' : 'false'); });
    paineis.forEach(function (p) { p.hidden = p.dataset.cor !== cor; });
  }
  if (faixas.length) {
    faixas.forEach(function (f) { f.addEventListener('click', function () { mostrarCor(f.dataset.cor); }); });
    mostrarCor('roxo');
  }

  /* ---- consentimento e medição ---- */
  function lerConsentimento() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravarConsentimento(v) { try { localStorage.setItem(CHAVE, v); } catch (e) { /* navegação privada: vale só nesta visita */ } }

  var gaCarregado = false;
  function carregarGA() {
    if (gaCarregado) return;
    gaCarregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  var aviso = document.getElementById('cookies');
  function abrirAviso() { if (aviso) { aviso.hidden = false; var b = aviso.querySelector('button'); if (b) b.focus({ preventScroll: true }); } }
  function fecharAviso() { if (aviso) aviso.hidden = true; }

  var escolha = lerConsentimento();
  if (escolha === 'aceito') carregarGA();
  else if (escolha !== 'recusado' && aviso) aviso.hidden = false;

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cookies]');
    if (b) {
      if (b.dataset.cookies === 'aceitar') { gravarConsentimento('aceito'); carregarGA(); }
      else {
        gravarConsentimento('recusado');
        if (gaCarregado) window.location.reload(); /* tira o GA da página atual */
      }
      fecharAviso();
      return;
    }
    if (e.target.closest('[data-abrir-cookies]')) { abrirAviso(); return; }

    /* eventos de clique no WhatsApp e no telefone (só com aceite) */
    var link = e.target.closest('[data-evento]');
    if (link && gaCarregado && typeof window.gtag === 'function') {
      var nome = link.dataset.evento;
      window.gtag('event', nome.indexOf('ligacao') === 0 ? 'clique_telefone' : 'clique_whatsapp', { local: nome });
    }
  });
})();
