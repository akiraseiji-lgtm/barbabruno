/* Página do cliente: escolher serviço, dia, horário e confirmar. */
(function () {
  "use strict";
  var BB = window.BB, CFG = BB.CFG, Core = BB.Core, t = BB.t;
  var $ = function (id) { return document.getElementById(id); };

  var prices = { showPrices: false, prices: {} }; // vem do painel do barbeiro
  function priceOf(s) {
    var v = prices.showPrices && prices.prices ? prices.prices[s.id] : null;
    return typeof v === "number" && isFinite(v) ? v : null;
  }
  var state = { service: null, date: null, time: null, slots: null, loadToken: 0, sending: false, lastBooking: null };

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
  function now() { return Core.nowInTz(CFG.fusoHorario); }
  function service() { return state.service ? Core.getService(CFG, state.service) : null; }
  function offline() { var m = BB.api.mode(); return m === "whatsapp" || m === "fallback"; }

  /* ---------- topo: status aberto/fechado, fatos, horários, contato ---------- */
  function renderStatic() {
    var n = now(), wd = Core.weekday(n.date), h = CFG.horarios[wd];
    var dot = $("statusDot"), txt = $("statusText");
    var openToday = h && Core.isOpenDay(CFG, n.date);
    if (openToday && n.minutes >= Core.toMin(h[0]) && n.minutes < Core.toMin(h[1])) {
      dot.classList.add("open"); txt.textContent = t("openNow", { t: h[1] });
    } else {
      dot.classList.remove("open");
      var next = null;
      for (var i = 0; i <= 14 && !next; i++) {
        var d = Core.addDays(n.date, i), hh = CFG.horarios[Core.weekday(d)];
        if (hh && Core.isOpenDay(CFG, d) && (i > 0 || n.minutes < Core.toMin(hh[0]))) next = { d: d, t: hh[0], i: i };
      }
      txt.textContent = next
        ? t("opensAt", { d: next.i === 0 ? t("today") : next.i === 1 ? t("tomorrow") : BB.fmtDate(next.d, { weekday: "long" }), t: next.t })
        : t("closedNow");
    }
    $("heroFacts").innerHTML = "<span>" + t("factDays") + "</span><span>" + t("factWa") + "</span>";

    var list = $("hoursList"); list.textContent = "";
    [2, 3, 4, 5, 6, 0, 1].forEach(function (d) {
      var ref = Core.addDays("2026-11-15", d); // 15/11/2026 foi domingo
      var name = BB.fmtDate(ref, { weekday: "long" });
      var hrs = CFG.horarios[d];
      var li = el("li", { class: d === wd ? "today" : "" }, [
        el("span", { text: name.charAt(0).toUpperCase() + name.slice(1) }),
        el("span", { class: hrs ? "" : "closed", text: hrs ? hrs[0] + " – " + hrs[1] : t("closed") })
      ]);
      list.appendChild(li);
    });

    $("addr").textContent = CFG.endereco;
    $("phoneTxt").textContent = Core.formatPhone(CFG.whatsapp);
    if (CFG.instagram) {
      $("igItem").hidden = false;
      $("igLink").href = "https://instagram.com/" + encodeURIComponent(CFG.instagram);
      $("igLink").textContent = "@" + CFG.instagram;
    }
    var hello = BB.waLink(t("waHello", { shop: CFG.nome }));
    $("heroWa").href = hello; $("contactWa").href = hello;
    $("year").textContent = new Date().getFullYear();
  }

  function renderBanner() {
    var m = BB.api.mode(), b = $("modeBanner");
    var msg = m === "demo" ? t("bannerDemo") : m === "whatsapp" ? t("bannerWa") : m === "fallback" ? t("bannerFallback") : "";
    b.hidden = !msg; $("modeBannerText").textContent = msg;
  }

  /* ---------- 1. serviços ---------- */
  function renderServices() {
    var box = $("services"); box.textContent = "";
    CFG.servicos.forEach(function (s, i) {
      var sel = state.service === s.id;
      var btn = el("button", {
        type: "button", class: "svc", role: "radio", "aria-checked": sel ? "true" : "false", "data-id": s.id,
        tabindex: sel || (!state.service && i === 0) ? "0" : "-1"
      }, [
        el("span", { class: "svc-check", "aria-hidden": "true" }),
        el("span", { class: "svc-name", text: BB.svcName(s) }),
        el("span", { class: "svc-desc", text: BB.svcDesc(s) }),
        el("span", { class: "svc-meta" }, [
          priceOf(s) != null ? el("span", { class: "svc-price", text: BB.money(priceOf(s)) }) : el("span"),
          el("span", { class: "svc-time", text: s.duracao + " " + t("min") })
        ])
      ]);
      box.appendChild(btn);
    });
  }
  function pickService(id, focus) {
    state.service = id; // renderSlots desmarca o horário se o novo serviço não couber nele
    renderServices();
    if (focus) { var b = document.querySelector('.svc[data-id="' + id + '"]'); if (b) b.focus(); }
    if (!state.date) { var first = firstOpenDate(); if (first) pickDate(first, false); }
    else renderSlots();
    refreshSteps();
  }
  $("services").addEventListener("click", function (e) {
    var b = e.target.closest(".svc"); if (b) pickService(b.getAttribute("data-id"));
  });
  $("services").addEventListener("keydown", function (e) {
    var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    var ids = CFG.servicos.map(function (s) { return s.id; });
    var i = ids.indexOf(state.service || ids[0]);
    pickService(ids[(i + keys[e.key] + ids.length) % ids.length], true);
  });

  /* ---------- 2. dias ---------- */
  function dayHasFuture(ds) {
    var all = Core.daySlots(CFG, ds), n = now();
    return all.some(function (x) { return !Core.isPast(CFG, ds, x, n); });
  }
  function firstOpenDate() {
    var n = now();
    for (var i = 0; i <= CFG.diasAFrente; i++) {
      var d = Core.addDays(n.date, i);
      if (Core.isOpenDay(CFG, d) && dayHasFuture(d)) return d;
    }
    return null;
  }
  function renderDates() {
    var box = $("dates"); box.textContent = "";
    var n = now();
    for (var i = 0; i <= CFG.diasAFrente; i++) {
      var d = Core.addDays(n.date, i);
      var open = Core.isOpenDay(CFG, d) && dayHasFuture(d);
      var wdName = i === 0 ? t("today") : i === 1 ? t("tomorrow") : BB.fmtDate(d, { weekday: "short" }).replace(".", "");
      var full = BB.fmtDate(d) + (open ? "" : " — " + t("closed"));
      box.appendChild(el("button", {
        type: "button", class: "day", "data-date": d, "aria-pressed": state.date === d ? "true" : "false",
        disabled: !open, "aria-label": full, title: full
      }, [
        el("span", { class: "dw", text: wdName }),
        el("span", { class: "dn", text: String(+d.slice(8)) }),
        el("span", { class: "dm", text: BB.fmtDate(d, { month: "short" }).replace(".", "") })
      ]));
    }
  }
  function pickDate(d, scroll) {
    state.date = d; state.time = null;
    document.querySelectorAll(".day").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-date") === d ? "true" : "false"); });
    var cur = document.querySelector('.day[data-date="' + d + '"]');
    if (cur && scroll !== false) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    loadSlots();
    refreshSteps();
  }
  $("dates").addEventListener("click", function (e) {
    var b = e.target.closest(".day"); if (b && !b.disabled) pickDate(b.getAttribute("data-date"));
  });
  $("datesPrev").addEventListener("click", function () { $("dates").scrollBy({ left: -300, behavior: "smooth" }); });
  $("datesNext").addEventListener("click", function () { $("dates").scrollBy({ left: 300, behavior: "smooth" }); });

  /* ---------- 3. horários ---------- */
  function loadSlots() {
    var area = $("slotsArea"), date = state.date, token = ++state.loadToken;
    state.slots = null;
    if (!date) { area.innerHTML = ""; area.appendChild(el("div", { class: "empty", text: t("pickDayFirst") })); return; }
    area.textContent = "";
    var sk = el("div", { class: "loading", "aria-hidden": "true" });
    for (var i = 0; i < 8; i++) sk.appendChild(el("div"));
    area.appendChild(sk);
    var p = offline() ? Promise.resolve({ status: 200, body: { busy: [], dayClosed: false } }) : BB.api.slots(date);
    p.then(function (r) {
      if (token !== state.loadToken) return;
      if (r.status !== 200) throw new Error("http " + r.status);
      state.busy = r.body.busy || []; state.dayClosed = !!r.body.dayClosed;
      renderSlots();
    }).catch(function () {
      if (token !== state.loadToken) return;
      area.textContent = "";
      var retry = el("button", { type: "button", class: "btn btn-ghost btn-sm", text: t("retry") });
      retry.addEventListener("click", loadSlots);
      area.appendChild(el("div", { class: "empty" }, [el("p", { text: t("loadError") }), retry]));
    });
  }
  function renderSlots() {
    if (!state.date || state.busy == null) return;
    var area = $("slotsArea"), svc = service() || CFG.servicos[0];
    state.slots = Core.availability(CFG, state.date, svc, state.busy, state.dayClosed, now());
    area.textContent = "";
    var free = state.slots.filter(function (s) { return s.status === "free"; }).length;
    $("slotHint").textContent = free ? t("slotsLeft", { n: free }) : "";
    if (state.time && !state.slots.some(function (s) { return s.time === state.time && s.status === "free"; })) state.time = null;
    if (state.dayClosed || !state.slots.length) { area.appendChild(el("div", { class: "empty", text: t("dayClosedMsg") })); refreshSteps(); return; }
    if (!free) area.appendChild(el("div", { class: "empty", text: t("noSlots") }));
    var groups = [["morning", 0, 720], ["afternoon", 720, 1080], ["evening", 1080, 1440]];
    var statusTxt = { busy: t("lgBusy"), past: t("closed"), closed: t("closed"), short: t("needsSlots", { s: BB.svcName(svc), m: svc.duracao }) };
    groups.forEach(function (g) {
      var items = state.slots.filter(function (s) { var m = Core.toMin(s.time); return m >= g[1] && m < g[2]; });
      if (!items.length || items.every(function (s) { return s.status === "past"; })) return;
      var grid = el("div", { class: "slots", role: "group", "aria-label": t(g[0]) });
      items.forEach(function (s) {
        if (s.status === "past") return;
        var sel = state.time === s.time;
        var label = s.time + (s.status !== "free" ? " — " + statusTxt[s.status] : "");
        grid.appendChild(el("button", {
          type: "button", class: "slot " + s.status, "data-time": s.time, disabled: s.status !== "free",
          "aria-pressed": sel ? "true" : "false", "aria-label": label, title: label, text: s.time
        }));
      });
      area.appendChild(el("div", { class: "slot-group" }, [el("h4", { text: t(g[0]) }), grid]));
    });
    refreshSteps();
  }
  $("slotsArea").addEventListener("click", function (e) {
    var b = e.target.closest(".slot"); if (!b || b.disabled) return;
    state.time = b.getAttribute("data-time");
    document.querySelectorAll("#slotsArea .slot").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    refreshSteps();
    if (window.innerWidth < 960) setTimeout(function () { $("step4").scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
  });

  /* ---------- resumo e etapas ---------- */
  function refreshSteps() {
    var s = service();
    toggleStep("step1", true, !!s);
    toggleStep("step2", !!s, !!state.date);
    toggleStep("step3", !!(s && state.date), !!state.time);
    toggleStep("step4", !!(s && state.date && state.time), false);
    $("sumService").textContent = s ? BB.svcName(s) + " · " + s.duracao + " " + t("min") : "—";
    $("sumDate").textContent = state.date ? BB.fmtDate(state.date, { weekday: "short", day: "2-digit", month: "short" }) : "—";
    $("sumTime").textContent = state.time ? state.time + (s ? " – " + Core.toTime(Core.toMin(state.time) + s.duracao) : "") : "—";
    var pv = s ? priceOf(s) : null;
    $("sumPriceRow").hidden = pv == null;
    $("sumPrice").textContent = pv != null ? BB.money(pv) : "—";
    $("submitBtn").disabled = !(s && state.date && state.time) || state.sending;
    $("submitBtn").firstElementChild.textContent = state.sending ? t("sending") : offline() ? t("confirmWa") : t("confirm");
  }
  function toggleStep(id, unlocked, done) {
    var st = $(id);
    st.classList.toggle("locked", !unlocked);
    st.classList.toggle("done", !!done);
    st.querySelectorAll("input, textarea").forEach(function (i) { if (!i.closest(".hp")) i.disabled = !unlocked; });
  }

  /* ---------- 4. dados e envio ---------- */
  var phone = $("fPhone");
  phone.addEventListener("input", function () {
    var d = phone.value.replace(/\D/g, "").slice(0, 11);
    var out = d;
    if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length > 7) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length === 11 ? 7 : 6) + "-" + d.slice(d.length === 11 ? 7 : 6);
    phone.value = out;
    if (phone.getAttribute("aria-invalid") === "true" && Core.isValidPhone(d)) setErr(phone, "ePhone", "");
  });
  $("fName").addEventListener("input", function () {
    if ($("fName").getAttribute("aria-invalid") === "true" && Core.isValidName($("fName").value)) setErr($("fName"), "eName", "");
  });
  function setErr(input, errId, msg) {
    $(errId).textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function waText(tpl, b) {
    var s = Core.getService(CFG, b.service);
    var txt = t(tpl, {
      shop: CFG.nome, svc: BB.svcName(s), date: BB.fmtDate(b.date, { weekday: "long", day: "2-digit", month: "2-digit" }), time: b.time, name: b.name
    });
    if (b.note) txt += "\n• " + t("noteLbl") + ": " + b.note;
    return txt;
  }

  $("bookForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.sending) return;
    $("formError").textContent = "";
    var name = $("fName").value, ph = $("fPhone").value, ok = true;
    if (!Core.isValidName(name)) { setErr($("fName"), "eName", t("errName")); ok = false; } else setErr($("fName"), "eName", "");
    if (!Core.isValidPhone(ph)) { setErr(phone, "ePhone", t("errPhone")); ok = false; } else setErr(phone, "ePhone", "");
    if (!ok) { (Core.isValidName(name) ? phone : $("fName")).focus(); return; }
    var payload = {
      service: state.service, date: state.date, time: state.time,
      name: Core.cleanText(name, 60), phone: ph, note: Core.cleanText($("fNote").value, 200), website: $("fWebsite").value
    };
    var v = Core.validateBooking(CFG, payload, now());
    if (!v.ok) { $("formError").textContent = errMsg(v.error); if (v.error === "past") loadSlots(); return; }

    if (offline()) { showDone(payload, false); return; }

    state.sending = true; refreshSteps();
    BB.api.book(payload).then(function (r) {
      state.sending = false;
      if (r.status === 201 && r.body.ok) {
        payload.id = r.body.booking.id; payload.cancelToken = r.body.booking.cancelToken;
        showDone(payload, true);
        state.time = null; $("fNote").value = "";
        loadSlots();
      } else {
        $("formError").textContent = errMsg(r.body && r.body.error);
        if (r.status === 409 || (r.body && r.body.error === "past")) loadSlots();
      }
      refreshSteps();
    }).catch(function () {
      state.sending = false; refreshSteps();
      $("formError").textContent = t("errNet");
    });
  });
  function errMsg(code) {
    return ({ name: t("errName"), phone: t("errPhone"), taken: t("errTaken"), limit: t("errLimit"), past: t("errPast"),
      closed: t("errClosed"), window: t("errClosed"), short: t("errTaken") })[code] || t("errGeneric");
  }

  /* ---------- confirmação ----------
     A janela só sai por dois caminhos: "Confirmar pelo WhatsApp" (mantém a reserva)
     ou "Cancelar" (apaga a reserva e libera o horário). Esc e clique fora não fecham. */
  var lastFocus = null;
  function showDone(b, saved) {
    state.lastBooking = { data: b, saved: saved };
    var s = Core.getService(CFG, b.service);
    $("doneTitle").textContent = saved ? t("doneTitle") : t("doneTitleWa");
    $("doneText").textContent = saved ? t("doneText") : t("doneTextWa");
    $("doneError").textContent = "";
    var tk = $("ticket"); tk.textContent = "";
    [[t("sumService"), BB.svcName(s)], [t("sumDate"), BB.fmtDate(b.date)], [t("sumTime"), b.time + " – " + Core.toTime(Core.toMin(b.time) + s.duracao)],
      [t("fName"), Core.cleanText(b.name, 60)], priceOf(s) != null ? [t("sumPrice"), BB.money(priceOf(s))] : null]
      .filter(Boolean).forEach(function (r) { tk.appendChild(el("div", null, [el("span", { text: r[0] }), el("b", { text: r[1] })])); });
    var wa = $("doneWa");
    wa.href = BB.waLink(waText(saved ? "waMsg" : "waMsgReq", { service: b.service, date: b.date, time: b.time, name: Core.cleanText(b.name, 60), note: b.note }));
    wa.textContent = saved ? t("sendWa") : t("sendWaReq");
    var c = $("doneCancel"); c.disabled = false; c.textContent = t("cancelBooking");
    lastFocus = document.activeElement;
    $("doneDialog").hidden = false;
    $("doneTitle").focus();
  }
  function closeDone() { $("doneDialog").hidden = true; state.lastBooking = null; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  $("doneWa").addEventListener("click", function () {
    // o link abre o WhatsApp em outra aba/app; aqui só fechamos a janela mantendo a reserva
    var saved = state.lastBooking && state.lastBooking.saved;
    setTimeout(function () { closeDone(); if (saved) BB.toast(t("waSent")); }, 300);
  });
  $("doneCancel").addEventListener("click", function () {
    var lb = state.lastBooking;
    if (!lb || !lb.saved) { closeDone(); return; }
    var c = $("doneCancel"); c.disabled = true; c.textContent = t("cancelling"); $("doneError").textContent = "";
    BB.api.cancel({ date: lb.data.date, id: lb.data.id, token: lb.data.cancelToken }).then(function (r) {
      if (r.status === 200 || r.status === 404) { // 404 = já não existia (ex.: barbeiro cancelou antes)
        closeDone(); BB.toast(t("bookingCancelled")); loadSlots(); return;
      }
      throw new Error("http " + r.status);
    }).catch(function () {
      c.disabled = false; c.textContent = t("cancelBooking"); $("doneError").textContent = t("cancelFail");
    });
  });
  document.addEventListener("keydown", function (e) {
    if ($("doneDialog").hidden || e.key !== "Tab") return;
    var f = Array.prototype.filter.call($("doneDialog").querySelectorAll("a[href], button:not([disabled]), [tabindex='-1']"), function (x) { return x.offsetParent; });
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* barra fixa "Agendar" no celular some quando o agendamento está na tela */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (x) { $("mobileCta").hidden = x.isIntersecting; });
    }, { threshold: 0.05 }).observe($("agendar"));
  }

  function renderAll() {
    renderStatic(); renderBanner(); renderServices(); renderDates(); refreshSteps();
    if (state.date && state.busy != null) renderSlots();
    else if (!state.date) loadSlots();
  }

  BB.initChrome();
  BB.onLang(renderAll);
  renderStatic(); renderServices(); renderDates(); refreshSteps();
  BB.api.detect().then(function () {
    renderBanner(); refreshSteps(); if (state.date) loadSlots();
    return BB.api.settings().then(function (r) {
      if (r.status === 200 && r.body) { prices = r.body; renderServices(); refreshSteps(); }
    });
  }).catch(function () {});
  // atualiza horários que "passaram" a cada minuto
  setInterval(function () { renderStatic(); if (state.date && state.busy != null) renderSlots(); }, 60000);
})();
