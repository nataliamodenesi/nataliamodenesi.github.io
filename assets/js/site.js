/* Natália Modenesi — interações do site (sem dependências) */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Cabeçalho: sombra ao rolar */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu móvel */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  if (toggle && nav) {
    var openIcon = toggle.innerHTML;
    var closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      toggle.innerHTML = open ? closeIcon : openIcon;
    }
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
  }

  /* Revelar ao rolar */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Barra fixa no celular: aparece quando o botão principal sai da tela */
  var bar = document.querySelector(".mobile-bar");
  var heroCta = document.querySelector('[data-cta="hero"]') || document.querySelector(".page-hero .btn");
  if (bar) {
    if (heroCta && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle("is-visible", !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0);
      }).observe(heroCta);
    } else {
      bar.classList.add("is-visible");
    }
  }

  /* Balão do WhatsApp: uma vez por visita, depois de alguns segundos */
  var bubble = document.querySelector(".wa-float__bubble");
  if (bubble) {
    var KEY = "nm-bubble-seen";
    var seen = false;
    try { seen = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
    if (!seen) {
      setTimeout(function () {
        bubble.classList.add("is-visible");
        try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
        setTimeout(function () { bubble.classList.remove("is-visible"); }, 12000);
      }, 9000);
    }
    var close = bubble.querySelector(".wa-float__close");
    if (close) close.addEventListener("click", function () { bubble.classList.remove("is-visible"); });
  }

  /* Respire comigo: 4s inspirar · 4s segurar · 6s expirar, 4 ciclos (~1 min) */
  var box = document.querySelector("[data-breathe]");
  if (box) {
    var btn = box.querySelector("[data-breathe-start]");
    var label = box.querySelector("[data-breathe-label]");
    var live = box.querySelector("[data-breathe-live]");
    var circle = box.querySelector(".breathe__circle");
    var timers = [];
    var running = false;
    var phases = [
      { cls: "is-in", text: "Inspire", ms: 4000 },
      { cls: "is-hold", text: "Segure", ms: 4000 },
      { cls: "is-out", text: "Expire", ms: 6000 }
    ];
    var CYCLES = 4;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function setPhase(p, cycle) {
      box.classList.remove("is-in", "is-hold", "is-out");
      box.classList.add(p.cls);
      if (circle) circle.style.transitionDuration = (p.ms / 1000) + "s";
      label.innerHTML = p.text + "<small>" + cycle + " de " + CYCLES + "</small>";
      if (live) live.textContent = p.text;
    }
    function stop(done) {
      clear(); running = false;
      box.classList.remove("is-in", "is-hold", "is-out");
      label.innerHTML = done ? "Muito bem.<small>Como você se sente?</small>" : "Pronto(a)?<small>1 minuto</small>";
      if (live) live.textContent = done ? "Exercício concluído." : "";
      btn.querySelector("span").textContent = done ? "Repetir" : "Começar";
    }
    function start() {
      clear(); running = true;
      btn.querySelector("span").textContent = "Parar";
      var t = 0;
      for (var c = 1; c <= CYCLES; c++) {
        phases.forEach(function (p) {
          var cycle = c;
          timers.push(setTimeout(function () { setPhase(p, cycle); }, t));
          t += p.ms;
        });
      }
      timers.push(setTimeout(function () { stop(true); }, t));
    }
    btn.addEventListener("click", function () { running ? stop(false) : start(); });
  }
})();
