// Motor de idiomas do VelClipe. Precisa de config.js e idiomas.js carregados antes.
(function () {
  var DIC = window.IDIOMAS || {};
  var DISPONIVEIS = Object.keys(DIC);

  // Brasil (pt) paga em reais pela Kiwify; os outros idiomas veem dolar e pagam pela Digistore24
  function internacional() { return LANG !== "pt"; }
  function precos() {
    var C = window.VELCLIP || {};
    if (internacional()) return { mensal: C.PRECO_USD_MENSAL || "", anual: C.PRECO_USD_ANUAL || "" };
    return { mensal: C.PRECO_MENSAL || "", anual: C.PRECO_ANUAL || "" };
  }
  function checkout(plano) {
    var C = window.VELCLIP || {};
    if (internacional()) return plano === "anual" ? C.CHECKOUT_DS_ANUAL : C.CHECKOUT_DS_MENSAL;
    return plano === "anual" ? C.CHECKOUT_ANUAL : C.CHECKOUT_MENSAL;
  }

  function escolher() {
    try {
      var q = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
      if (q && DIC[q]) { localStorage.setItem("velclipe_lang", q); return q; }
    } catch (e) {}
    try { var s = localStorage.getItem("velclipe_lang"); if (s && DIC[s]) return s; } catch (e) {}
    var n = (navigator.language || "en").slice(0, 2).toLowerCase();
    return DIC[n] ? n : "en";
  }

  var LANG = escolher();

  function subst(txt, vars) {
    var p = precos(); vars = vars || {};
    return String(txt)
      .replace(/{mensal}/g, p.mensal).replace(/{anual}/g, p.anual)
      .replace(/{(\w+)}/g, function (m, k) { return (k in vars) ? vars[k] : m; });
  }

  function t(key, vars) {
    var d = DIC[LANG] || {};
    var v = (key in d) ? d[key] : ((DIC.pt || {})[key] || "");
    return subst(v, vars);
  }

  function aplicar() {
    var d = DIC[LANG] || {};
    document.documentElement.lang = LANG;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n"); if (!(k in d)) return;
      var val = subst(d[k]);
      var attr = el.getAttribute("data-i18n-attr");
      if (attr) el.setAttribute(attr, val);
      else if (el.tagName === "TITLE") el.textContent = val;
      else el.innerHTML = val;
    });
    var sel = document.getElementById("seletorIdioma");
    if (sel && !sel.dataset.pronto) {
      DISPONIVEIS.forEach(function (l) {
        var o = document.createElement("option"); o.value = l; o.textContent = (DIC[l]._nome || l); sel.appendChild(o);
      });
      sel.dataset.pronto = "1";
      sel.addEventListener("change", function () {
        LANG = sel.value;
        try { localStorage.setItem("velclipe_lang", LANG); } catch (e) {}
        aplicar();
        if (window.aoTrocarIdioma) window.aoTrocarIdioma();
      });
    }
    if (sel) sel.value = LANG;
    document.querySelectorAll("[data-checkout]").forEach(function (a) {
      var u = checkout(a.dataset.checkout);
      a.href = u || "#"; a.dataset.vazio = u ? "" : "1";
    });
    document.querySelectorAll("[data-so-pt]").forEach(function (el) { el.style.display = internacional() ? "none" : ""; });
  }

  window.i18n = { t: t, aplicar: aplicar, checkout: checkout, internacional: internacional, get lang() { return LANG; } };
})();
