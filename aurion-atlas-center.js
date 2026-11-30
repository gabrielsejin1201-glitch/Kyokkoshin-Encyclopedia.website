/* AURION · Centro unificado de atlas. Agrupa accesos existentes sin duplicar sus módulos. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const modules = [
    {id:'cosmos',code:'AT-01',title:'Atlas cosmológico',kind:'Cosmología',desc:'Estructura del universo, existencia, dimensiones y fenómenos documentados.',scope:'Mapa conceptual y jerarquía cosmológica.',symbol:'◉'},
    {id:'atlas-expanded',code:'AT-02',title:'Atlas universal',kind:'Cartografía y capas',desc:'Registros espaciales, regiones, capas, fuentes y coordenadas verificadas.',scope:'Cartografía documental editable.',symbol:'⌖'},
    {id:'body-atlas',code:'AT-03',title:'Atlas anatómico-energético 3D',kind:'Anatomía científica · mallas volumétricas',desc:'Modelo WebGL de cuerpo, esqueleto, músculos, órganos, sistema nervioso y campo energético conceptual, con piezas independientes.',scope:'Modelo 3D volumétrico monocromático, rotación 360° y capas separables.',symbol:'⟐'},
    {id:'atlas-studio',code:'AT-04',title:'Atlas espacial 3D',kind:'Exploración tridimensional',desc:'Nodos espaciales, relaciones, capas y navegación 3D del espacio de trabajo.',scope:'Visor espacial interactivo y registros locales.',symbol:'⌬'}
  ];
  function render(){
    return `<header class="page-header"><div><span class="micro-label">AURION · CARTOGRAFÍA CIENTÍFICA</span><h1 class="page-title">Centro unificado de Atlas</h1><p class="page-description">Un único punto de acceso para los cuatro atlas especializados. Cada módulo conserva su propósito y abre una herramienta distinta; no se duplican vistas ni registros.</p></div></header>
      <section class="aurion-atlas-center"><div class="aurion-atlas-center-head"><div><span class="micro-label">ÍNDICE DE EXPLORACIÓN</span><h2>Selecciona un sistema</h2><p>Los módulos se mantienen separados por disciplina, pero se organizan desde este centro común.</p></div><span class="aurion-atlas-count">04 MÓDULOS</span></div>
      <div class="aurion-atlas-grid">${modules.map(m=>`<article class="aurion-atlas-card"><div class="aurion-atlas-card-top"><span>${esc(m.code)} · ${esc(m.kind)}</span><i>${esc(m.symbol)}</i></div><h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p><div class="aurion-atlas-scope"><small>ALCANCE</small><b>${esc(m.scope)}</b></div><button class="btn primary" type="button" data-page="${esc(m.id)}">Abrir módulo <span aria-hidden="true">↗</span></button></article>`).join('')}</div>
      <div class="aurion-atlas-integrity"><b>INTEGRIDAD DE DATOS</b><p>Los mapas conceptuales no se presentan como mediciones físicas. Las coordenadas, escalas y estructuras anatómicas no verificadas permanecen identificadas como esquemáticas o pendientes.</p></div></section>`;
  }
  window.AurionAtlasCenter = {render};
})();
