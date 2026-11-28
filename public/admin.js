/* Painel do barbeiro: ver, cancelar e bloquear horários. */
(function () {
  "use strict";
  var BB = window.BB, CFG = BB.CFG, Core = BB.Core, t = BB.t;
  var $ = function (id) { return document.getElementById(id); };
  var pass = null, data = null, armed = null;
  try { pass = sessionStorage.getItem("bb-admin"); } catch (e) {}

  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function showLogin(msg) {
    pass = null; try { sessionStorage.removeItem("bb-admin"); } catch (e) {}
    $("panel").hidden = true; $("loginForm").hidden = false; $("logoutBtn").hidden = true;
    $("loginError").textContent = msg || "";
    $("pass").focus();
  }
  function showPanel() {
    $("panel").hidden = false; $("loginForm").hidden = true; $("logoutBtn").hidden = false;
  }
  function handleAuthError(r) {
    if (r.status === 401) { showLogin(pass ? t("wrongPass") : t("sessionExpired")); return true; }
    if (r.status === 503 && r.body && r.body.error === "not-configured") { showLogin(t("notConfigured")); return true; }
    return false;
  }

  function load() {
    var date = $("aDate").value, days = +$("aDays").value || 1;
    if (!Core.isValidDate(date)) return;
    return BB.api.adminGet(pass, date, days).then(function (r) {
      if (handleAuthError(r)) return false;
      if (r.status !== 200) { BB.toast(t("errGeneric")); return false; }
      data = r.body.days; showPanel(); render();
      if (r.body.settings && !pricesDirty) renderPrices(r.body.settings);
      return true;
    }).catch(function () { BB.toast(t("errNet")); return false; });
  }

  function render() {
    var box = $("days"); box.textContent = "";
    var n = Core.nowInTz(CFG.fusoHorario);
    data.forEach(function (d) {
      var head = el("header", null, [
        el("h3", { text: BB.fmtDate(d.date) }),
        d.bookings.length ? el("span", { class: "tag", text: t("bookingsN", { n: d.bookings.length }) }) : null,
        d.dayClosed ? el("span", { class: "tag red", text: t("dayClosedTag") }) : null,
        !d.openByConfig ? el("span", { class: "tag", text: t("closedByCfg") }) : null
      ]);
      if (d.bookings.length || d.blocks.length) {
        var ckey = "clear" + d.date;
        var clr = el("button", { type: "button", class: "btn btn-sm btn-danger", text: armed === ckey ? t("clearDay") + "?" : t("clearDay") });
        clr.addEventListener("click", function () {
          if (armed !== ckey) { armed = ckey; BB.toast(t("confirmClear")); render(); return; }
          armed = null; act({ action: "clearDay", date: d.date }, t("clearedOk"));
        });
        head.appendChild(clr);
      }
      if (d.openByConfig) {
        var tg = el("button", { type: "button", class: "btn btn-sm " + (d.dayClosed ? "btn-ghost" : "btn-danger"), text: d.dayClosed ? t("openDay") : t("closeDay") });
        tg.addEventListener("click", function () { act({ action: d.dayClosed ? "openDay" : "closeDay", date: d.date }, d.dayClosed ? t("dayOpenedOk") : t("dayClosedOk")); });
        head.appendChild(tg);
      }
      var card = el("div", { class: "card day-card" }, [head]);

      if (!d.bookings.length) card.appendChild(el("p", { class: "fine", text: t("noBookings") }));
      d.bookings.forEach(function (b) {
        var s = Core.getService(CFG, b.service);
        var wa = b.phone ? el("a", { class: "btn btn-wa btn-sm", href: "https://wa.me/55" + b.phone, target: "_blank", rel: "noopener", text: "WhatsApp" }) : null;
        var key = d.date + b.id;
        var cancel = el("button", { type: "button", class: "btn btn-danger btn-sm", text: armed === key ? t("cancel") + "?" : t("cancel"),
          "aria-label": t("cancel") + " " + b.name + " " + b.start });
        cancel.addEventListener("click", function () {
          if (armed !== key) { armed = key; BB.toast(t("confirmCancel", { name: b.name, time: b.start })); render(); return; }
          armed = null; act({ action: "cancel", date: d.date, id: b.id }, t("cancelled"));
        });
        card.appendChild(el("div", { class: "bk" }, [
          el("time", { text: b.start }),
          el("div", { class: "who" }, [
            el("b", null, [b.name, b.manual ? el("span", { class: "tag", text: t("manualTag") }) : null]),
            el("small", { text: [s ? BB.svcName(s) : b.service, b.phone ? Core.formatPhone(b.phone) : "", b.note].filter(Boolean).join(" · ") })
          ]),
          el("div", { class: "acts" }, [wa, cancel])
        ]));
      });

      if (d.openByConfig && !d.dayClosed) {
        var booked = {};
        d.bookings.forEach(function (b) { (b.slots || [b.start]).forEach(function (x) { booked[x] = true; }); });
        var grid = el("div", { class: "slots" });
        Core.daySlots(CFG, d.date).forEach(function (x) {
          var past = Core.isPast(CFG, d.date, x, n);
          var blocked = d.blocks.indexOf(x) >= 0;
          var st = booked[x] ? "booked" : blocked ? "blocked" : "free";
          var btn = el("button", { type: "button", class: "slot " + st, text: x, disabled: past || st === "booked",
            "aria-pressed": blocked ? "true" : "false", "aria-label": x + (st === "booked" ? " — " + t("lgBusy") : blocked ? " — " + t("blocked") : "") });
          btn.addEventListener("click", function () {
            act({ action: blocked ? "unblock" : "block", date: d.date, time: x }, blocked ? t("unblocked") : t("blocked"));
          });
          grid.appendChild(btn);
        });
        card.appendChild(el("div", { class: "slot-group" }, [grid]));
        card.appendChild(manualForm(d, booked));
      }
      box.appendChild(card);
    });
  }

  /* preços dos serviços (o site só mostra se a caixa estiver marcada) */
  var pricesDirty = false, lastSettings = null;
  function renderPrices(st) {
    lastSettings = st;
    var g = $("pricesGrid"); g.textContent = "";
    CFG.servicos.forEach(function (sv) {
      var v = st.prices ? st.prices[sv.id] : null;
      var inp = el("input", { id: "price-" + sv.id, "data-id": sv.id, inputmode: "decimal", maxlength: "8", placeholder: "—", autocomplete: "off",
        value: v == null ? "" : (v % 1 ? v.toFixed(2) : String(v)).replace(".", BB.lang() === "en" ? "." : ",") });
      g.appendChild(el("div", { class: "field" }, [
        el("label", { for: inp.id, text: BB.svcName(sv) + " (R$)" }), inp
      ]));
    });
    $("showPrices").checked = !!st.showPrices;
  }
  $("pricesForm").addEventListener("input", function () { pricesDirty = true; });
  $("pricesForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var out = {}, bad = null;
    document.querySelectorAll("#pricesGrid input").forEach(function (i) {
      var raw = i.value.trim().replace(/\s/g, "").replace("R$", "");
      if (!raw) { out[i.getAttribute("data-id")] = null; i.removeAttribute("aria-invalid"); return; }
      raw = raw.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
      var n = Number(raw);
      if (!/^\d+(\.\d{1,2})?$/.test(raw) || n > 10000) { bad = bad || i; i.setAttribute("aria-invalid", "true"); return; }
      i.removeAttribute("aria-invalid");
      out[i.getAttribute("data-id")] = n;
    });
    if (bad) { BB.toast(t("errPrice")); bad.focus(); return; }
    var show = $("showPrices").checked;
    BB.api.adminPost(pass, { action: "saveSettings", prices: out, showPrices: show }).then(function (r) {
      if (handleAuthError(r)) return;
      if (r.status !== 200) { BB.toast(r.body && r.body.error === "price" ? t("errPrice") : t("errGeneric")); return; }
      pricesDirty = false; renderPrices(r.body.settings);
      var any = show && Object.keys(r.body.settings.prices).some(function (k) { return r.body.settings.prices[k] != null; });
      BB.toast(any ? t("pricesSaved") : t("pricesHidden"));
    }).catch(function () { BB.toast(t("errNet")); });
  });

  /* formulário "marcar horário manualmente" (cliente que ligou ou chegou na hora) */
  var manualSvc = {};
  function manualForm(d, booked) {
    var busy = Object.keys(booked).concat(d.blocks);
    var uid = d.date.replace(/-/g, "");
    var svcSel = el("select", { id: "mSvc" + uid, class: "tool" });
    CFG.servicos.forEach(function (s) { svcSel.appendChild(el("option", { value: s.id, text: BB.svcName(s) + " (" + s.duracao + " " + t("min") + ")" })); });
    svcSel.value = manualSvc[d.date] || CFG.servicos[0].id;
    var timeSel = el("select", { id: "mTime" + uid, class: "tool" });
    function fillTimes() {
      timeSel.textContent = "";
      var svc = Core.getService(CFG, svcSel.value);
      Core.daySlots(CFG, d.date).forEach(function (x) {
        var need = Core.slotsFor(CFG, d.date, x, svc);
        if (need && !need.some(function (y) { return busy.indexOf(y) >= 0; })) timeSel.appendChild(el("option", { value: x, text: x }));
      });
      if (!timeSel.options.length) timeSel.appendChild(el("option", { value: "", text: t("noFreeSlots") }));
    }
    svcSel.addEventListener("change", function () { manualSvc[d.date] = svcSel.value; fillTimes(); });
    fillTimes();
    var name = el("input", { id: "mName" + uid, maxlength: "60", autocomplete: "off" });
    var phone = el("input", { id: "mPhone" + uid, type: "tel", inputmode: "numeric", maxlength: "16", placeholder: "(11) 91234-5678", autocomplete: "off" });
    var btn = el("button", { type: "submit", class: "btn btn-primary btn-sm", text: t("manualBtn") });
    var f = el("form", { class: "manual", novalidate: true }, [
      el("h4", { text: t("manualTitle") }),
      el("div", { class: "manual-grid" }, [
        el("div", { class: "field" }, [el("label", { for: timeSel.id, text: t("time") }), timeSel]),
        el("div", { class: "field" }, [el("label", { for: svcSel.id, text: t("service") }), svcSel]),
        el("div", { class: "field" }, [el("label", { for: name.id, text: t("fName") }), name]),
        el("div", { class: "field" }, [el("label", { for: phone.id, text: t("phoneOpt") }), phone]),
        el("div", { class: "field" }, [btn])
      ])
    ]);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!timeSel.value) return;
      if (!Core.isValidName(name.value) || (phone.value.trim() && !Core.isValidPhone(phone.value))) { BB.toast(t("fixErrors")); return; }
      act({ action: "book", date: d.date, time: timeSel.value, service: svcSel.value, name: name.value, phone: phone.value }, t("manualOk"));
    });
    return f;
  }

  function act(body, okMsg) {
    BB.api.adminPost(pass, body).then(function (r) {
      if (handleAuthError(r)) return;
      if (r.status === 200) BB.toast(okMsg);
      else BB.toast(r.body && r.body.error === "taken" ? t("errTaken") : t("errGeneric"));
      load();
    }).catch(function () { BB.toast(t("errNet")); });
  }

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = $("pass").value;
    if (!p) return;
    pass = p;
    load().then(function (ok) {
      if (ok) { try { sessionStorage.setItem("bb-admin", pass); } catch (er) {} $("pass").value = ""; }
    });
  });
  $("logoutBtn").addEventListener("click", function () { showLogin(""); });
  $("refreshBtn").addEventListener("click", load);
  $("aDate").addEventListener("change", load);
  $("aDays").addEventListener("change", load);

  BB.initChrome();
  BB.onLang(function () { if (data) render(); if (lastSettings && !pricesDirty) renderPrices(lastSettings); });
  $("aDate").value = Core.nowInTz(CFG.fusoHorario).date;
  BB.api.detect().then(function (m) {
    var msg = m === "demo" ? t("adminDemo") : (m === "whatsapp" || m === "fallback") ? t("bannerFallback") : "";
    $("adminBanner").hidden = !msg; $("adminBannerText").textContent = msg;
    if (pass) load(); else $("pass").focus();
  });
})();
