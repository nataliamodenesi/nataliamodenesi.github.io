/* Natália Modenesi — interações do site (sem dependências) */
(function () {
  "use strict";
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduceMotion = mq("(prefers-reduced-motion: reduce)");

  /* Cabeçalho: sombra ao rolar */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu móvel (padrão "disclosure": o botão vem antes da navegação no DOM) */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  if (toggle && nav) {
    var openIcon = toggle.innerHTML;
    var closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    var isOpen = function () { return nav.classList.contains("is-open"); };
    var setMenu = function (open, returnFocus) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      toggle.innerHTML = open ? closeIcon : openIcon;
      if (!open && returnFocus) toggle.focus();
    };
    toggle.addEventListener("click", function () { setMenu(!isOpen()); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) setMenu(false, true);
    });
    document.addEventListener("click", function (e) {
      if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    /* fecha quando o foco sai do menu (ex.: Tab depois do último link) */
    nav.addEventListener("focusout", function (e) {
      var next = e.relatedTarget;
      if (isOpen() && next && !nav.contains(next) && next !== toggle) setMenu(false);
    });
    window.addEventListener("resize", function () { if (isOpen() && mq("(min-width: 981px)")) setMenu(false); });
  }

  /* Revelar ao rolar (conteúdo abaixo da primeira tela) */
  var reveals = document.querySelectorAll(".reveal");
  var showAll = function () { reveals.forEach(function (el) { el.classList.add("is-in"); }); };
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    /* se o foco do teclado chegar a um elemento ainda oculto, mostra na hora */
    document.addEventListener("focusin", function (e) {
      var r = e.target.closest && e.target.closest(".reveal");
      if (r) r.classList.add("is-in");
    });
  } else {
    showAll();
  }

  /* Barra fixa no celular: aparece depois que o botão principal da página sai da tela */
  var bar = document.querySelector(".mobile-bar");
  if (bar) {
    bar.removeAttribute("hidden");
    var primary = document.querySelector('[data-cta="hero"],[data-cta$="-topo"],[data-cta="contato-card"]');
    var headerH = header ? header.offsetHeight : 76;
    if (primary && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        bar.classList.toggle("is-visible", !en.isIntersecting && en.boundingClientRect.top < headerH);
      }, { rootMargin: "-" + headerH + "px 0px 0px 0px" }).observe(primary);
    } else {
      bar.classList.add("is-visible");
    }
  }

  /* Balão do WhatsApp (só no computador): uma vez por visita, fechável */
  var bubble = document.querySelector(".wa-float__bubble");
  var waBtn = document.querySelector(".wa-float__btn");
  if (bubble && mq("(min-width: 761px)")) {
    var KEY = "nm-bubble-seen", seen = false, hideTimer;
    try { seen = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
    var engaged = function () { return bubble.matches(":hover") || bubble.contains(document.activeElement); };
    var hide = function (returnFocus) {
      clearTimeout(hideTimer);
      var hadFocus = bubble.contains(document.activeElement);
      bubble.classList.remove("is-visible");
      setTimeout(function () { bubble.hidden = true; }, 400);
      if ((returnFocus || hadFocus) && waBtn) waBtn.focus();
    };
    var scheduleHide = function () {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { engaged() ? scheduleHide() : hide(false); }, 12000);
    };
    if (!seen) {
      setTimeout(function () {
        bubble.hidden = false;
        requestAnimationFrame(function () { bubble.classList.add("is-visible"); });
        try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
        scheduleHide();
      }, 9000);
    }
    var closeBtn = bubble.querySelector(".wa-float__close");
    if (closeBtn) closeBtn.addEventListener("click", function () { hide(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && bubble.classList.contains("is-visible")) hide(bubble.contains(document.activeElement));
    });
  }

  /* Respire comigo: 4 s inspirar · 4 s segurar · 6 s expirar, 4 ciclos (≈ 1 min) */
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
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var setPhase = function (p, cycle) {
      box.classList.remove("is-in", "is-hold", "is-out");
      box.classList.add(p.cls);
      if (circle && !reduceMotion) circle.style.transitionDuration = (p.ms / 1000) + "s";
      label.innerHTML = p.text + "<small>" + cycle + " de " + CYCLES + "</small>";
      if (live) live.textContent = p.text;
    };
    var stop = function (done) {
      clear(); running = false;
      if (circle) circle.style.transitionDuration = "";
      box.classList.remove("is-in", "is-hold", "is-out");
      label.innerHTML = done ? "Muito bem.<small>Como você se sente?</small>" : "Pronto(a)?<small>cerca de 1 minuto</small>";
      if (live) live.textContent = done ? "Exercício concluído." : "Exercício interrompido.";
      btn.querySelector("span").textContent = done ? "Repetir" : "Começar";
    };
    var start = function () {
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
    };
    btn.addEventListener("click", function () { running ? stop(false) : start(); });
  }
})();
