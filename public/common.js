/* Partes comuns ao site e ao painel: idioma, tema, comunicação com o servidor. */
(function () {
  "use strict";
  var CFG = window.BARBEARIA_CONFIG, Core = window.AgendaCore;

  /* ---------------- textos ---------------- */
  var I18N = {
    pt: {
      skip: "Pular para o agendamento", navBook: "Agendar", navHours: "Horários", navContact: "Contato",
      heroTitle: "Seu estilo <em>na régua.</em>",
      heroLead: "Corte e barba feitos com navalha, toalha quente e atenção aos detalhes. Escolha o horário livre e agende em menos de um minuto.",
      ctaBook: "Agendar horário", bookTitle: "Agende seu horário",
      bookSub: "Escolha o serviço, o dia e um horário livre. Em vermelho riscado estão os horários já ocupados.",
      s1: "Serviço", s2: "Dia", s3: "Horário", s4: "Seus dados",
      pickDayFirst: "Escolha um dia para ver os horários.", lgFree: "Livre", lgSel: "Selecionado", lgBusy: "Ocupado",
      fName: "Nome", fPhone: "WhatsApp", fNote: "Observação", optional: "(opcional)", notePh: "Ex.: degradê baixo, tesoura em cima",
      sumTitle: "Resumo", sumService: "Serviço", sumDate: "Dia", sumTime: "Horário", sumPrice: "Valor",
      confirm: "Confirmar agendamento", confirmWa: "Enviar pedido pelo WhatsApp", sending: "Agendando…",
      fine: "Seus dados são usados só para este agendamento. Pagamento na barbearia.",
      hoursTitle: "Horário de funcionamento", contactTitle: "Contato e endereço", talkWa: "Falar no WhatsApp",
      barberArea: "Área do barbeiro", addCal: "Salvar na minha agenda", close: "Fechar",
      closed: "Fechado", openNow: "Aberto agora · fecha às {t}", closedNow: "Fechado agora", opensAt: "Fechado · abre {d} às {t}",
      today: "hoje", tomorrow: "amanhã", min: "min", priceNote: "* Preços de exemplo — confirme os valores na barbearia.",
      factDays: "<b>Ter a Sáb</b> com hora marcada", factWa: "Confirmação pelo <b>WhatsApp</b>",
      morning: "Manhã", afternoon: "Tarde", evening: "Noite",
      noSlots: "Nenhum horário livre neste dia. Tente outro dia.", dayClosedMsg: "A barbearia não abre neste dia.",
      loadError: "Não foi possível carregar os horários. Verifique a internet e tente de novo.", retry: "Tentar de novo",
      slotsLeft: "{n} livres", needsSlots: "{s} ocupa {m} min",
      errName: "Digite seu nome (só letras, pelo menos 2).", errPhone: "Digite um celular válido com DDD, ex.: (11) 91234-5678.",
      errTaken: "Esse horário acabou de ser ocupado. Escolha outro, por favor.", errLimit: "Este telefone já tem um agendamento neste dia. Para mudar, fale com a gente no WhatsApp.",
      errPast: "Esse horário já passou. Escolha outro.", errClosed: "A barbearia não atende nesse dia/horário.",
      errGeneric: "Algo deu errado. Tente de novo ou agende pelo WhatsApp.", errNet: "Sem conexão com a agenda. Tente de novo ou use o WhatsApp.",
      doneTitle: "Horário reservado!", doneText: "Para finalizar, envie a confirmação pelo WhatsApp. Mudou de ideia? Toque em Cancelar e o horário fica livre de novo.",
      cancelBooking: "Cancelar", cancelling: "Cancelando…", bookingCancelled: "Reserva cancelada. O horário ficou livre.",
      waSent: "Reserva feita! Envie a mensagem que abriu no WhatsApp.", cancelFail: "Não deu para cancelar agora. Tente de novo ou avise pelo WhatsApp.",
      doneTitleWa: "Quase lá!", doneTextWa: "Envie a mensagem no WhatsApp para a barbearia confirmar seu horário.",
      sendWa: "Confirmar pelo WhatsApp", sendWaReq: "Enviar pedido no WhatsApp",
      bannerDemo: "Modo demonstração: o arquivo foi aberto direto no computador, então os agendamentos ficam só neste navegador. Publicado no Netlify, a agenda fica real e compartilhada.",
      bannerWa: "Agenda por WhatsApp: escolha serviço, dia e horário e envie o pedido. A barbearia confirma pelo WhatsApp.",
      bannerFallback: "A agenda online está fora do ar agora. Seu pedido será enviado pelo WhatsApp para a barbearia confirmar.",
      waMsg: "Olá! Quero confirmar meu agendamento na {shop}:\n• Serviço: {svc}\n• Dia: {date}\n• Horário: {time}\n• Nome: {name}",
      waMsgReq: "Olá! Gostaria de agendar na {shop}:\n• Serviço: {svc}\n• Dia: {date}\n• Horário: {time}\n• Nome: {name}\nEsse horário está livre?",
      waHello: "Olá! Vim pelo site da {shop}.", noteLbl: "Obs.",
      // painel
      adminTitle: "Painel do barbeiro", password: "Senha", enter: "Entrar", logout: "Sair", back: "Ver site",
      wrongPass: "Senha incorreta.", notConfigured: "A senha do painel ainda não foi configurada no Netlify (variável ADMIN_PASSWORD, mínimo 8 caracteres). Veja o LEIA-ME.",
      date: "Data", showDays: "Mostrar", day1: "1 dia", day7: "7 dias", refresh: "Atualizar",
      noBookings: "Nenhum agendamento.", cancel: "Cancelar", confirmCancel: "Cancelar o horário de {name} às {time}? Clique de novo para confirmar.",
      cancelled: "Agendamento cancelado.", blocked: "Horário bloqueado.", unblocked: "Horário liberado.",
      closeDay: "Fechar o dia", openDay: "Reabrir o dia", dayClosedTag: "Dia fechado", closedByCfg: "Fechado (configuração)",
      dayClosedOk: "Dia fechado para agendamentos.", dayOpenedOk: "Dia reaberto.",
      blockHelp: "Toque num horário livre para bloquear (ex.: compromisso). Toque num bloqueado para liberar.",
      bookingsN: "{n} agendamento(s)", sessionExpired: "Sessão expirada. Entre de novo.", adminDemo: "Modo demonstração: qualquer senha entra e os dados ficam só neste navegador.",
      msgClient: "Mensagem",
      pricesTitle: "Preços dos serviços", showPricesLbl: "Mostrar preços no site", pricesHelp: "Deixe em branco para não mostrar o preço daquele serviço. Desmarcando a caixa, o site fica sem nenhum preço.",
      savePrices: "Salvar preços", pricesSaved: "Preços salvos. Já aparecem no site.", pricesHidden: "Salvo. O site está sem preços.", errPrice: "Preço inválido. Use só números, ex.: 45 ou 37,50.",
      manualTitle: "Marcar horário manualmente", manualBtn: "Marcar", phoneOpt: "Telefone (opcional)", service: "Serviço", time: "Horário",
      manualOk: "Agendamento manual salvo.", clearDay: "Limpar o dia", confirmClear: "Apagar TODOS os agendamentos e bloqueios deste dia? Clique de novo para confirmar.",
      clearedOk: "Dia limpo.", manualTag: "manual", noFreeSlots: "Sem horários livres", fixErrors: "Confira nome e telefone."
    },
    en: {
      skip: "Skip to booking", navBook: "Book", navHours: "Hours", navContact: "Contact",
      heroTitle: "Your style, <em>sharp.</em>",
      heroLead: "Cuts and beards done with straight razor, hot towel and attention to detail. Pick a free time and book in under a minute.",
      ctaBook: "Book now", bookTitle: "Book your appointment",
      bookSub: "Choose the service, the day and a free time. Times struck through in red are already taken.",
      s1: "Service", s2: "Day", s3: "Time", s4: "Your details",
      pickDayFirst: "Pick a day to see available times.", lgFree: "Free", lgSel: "Selected", lgBusy: "Taken",
      fName: "Name", fPhone: "WhatsApp", fNote: "Note", optional: "(optional)", notePh: "E.g.: low fade, scissors on top",
      sumTitle: "Summary", sumService: "Service", sumDate: "Day", sumTime: "Time", sumPrice: "Price",
      confirm: "Confirm booking", confirmWa: "Send request on WhatsApp", sending: "Booking…",
      fine: "Your data is only used for this booking. Pay at the shop.",
      hoursTitle: "Opening hours", contactTitle: "Contact & address", talkWa: "Chat on WhatsApp",
      barberArea: "Barber area", addCal: "Add to my calendar", close: "Close",
      closed: "Closed", openNow: "Open now · closes at {t}", closedNow: "Closed now", opensAt: "Closed · opens {d} at {t}",
      today: "today", tomorrow: "tomorrow", min: "min", priceNote: "* Sample prices — confirm at the shop.",
      factDays: "<b>Tue to Sat</b> by appointment", factWa: "Confirmation via <b>WhatsApp</b>",
      morning: "Morning", afternoon: "Afternoon", evening: "Evening",
      noSlots: "No free times on this day. Try another day.", dayClosedMsg: "The shop is closed on this day.",
      loadError: "Couldn't load times. Check your connection and try again.", retry: "Try again",
      slotsLeft: "{n} free", needsSlots: "{s} takes {m} min",
      errName: "Enter your name (letters only, at least 2).", errPhone: "Enter a valid Brazilian mobile with area code, e.g. (11) 91234-5678.",
      errTaken: "That time was just taken. Please pick another.", errLimit: "This phone already has a booking on this day. To change it, message us on WhatsApp.",
      errPast: "That time has passed. Pick another.", errClosed: "The shop doesn't work at this day/time.",
      errGeneric: "Something went wrong. Try again or book via WhatsApp.", errNet: "Can't reach the booking system. Try again or use WhatsApp.",
      doneTitle: "You're booked!", doneText: "To finish, send the confirmation on WhatsApp. Changed your mind? Tap Cancel and the time is released.",
      cancelBooking: "Cancel", cancelling: "Cancelling…", bookingCancelled: "Booking cancelled. The time is free again.",
      waSent: "Booked! Send the message that opened in WhatsApp.", cancelFail: "Couldn't cancel right now. Try again or tell us on WhatsApp.",
      doneTitleWa: "Almost there!", doneTextWa: "Send the WhatsApp message so the shop can confirm your time.",
      sendWa: "Confirm on WhatsApp", sendWaReq: "Send request on WhatsApp",
      bannerDemo: "Demo mode: the file was opened directly on this computer, so bookings stay in this browser only. Once on Netlify, the schedule is real and shared.",
      bannerWa: "WhatsApp booking: pick service, day and time and send the request. The shop confirms on WhatsApp.",
      bannerFallback: "Online booking is down right now. Your request will be sent via WhatsApp for the shop to confirm.",
      waMsg: "Hi! I'd like to confirm my booking at {shop}:\n• Service: {svc}\n• Day: {date}\n• Time: {time}\n• Name: {name}",
      waMsgReq: "Hi! I'd like to book at {shop}:\n• Service: {svc}\n• Day: {date}\n• Time: {time}\n• Name: {name}\nIs this time free?",
      waHello: "Hi! I found {shop} on the website.", noteLbl: "Note",
      adminTitle: "Barber panel", password: "Password", enter: "Sign in", logout: "Sign out", back: "View site",
      wrongPass: "Wrong password.", notConfigured: "The panel password isn't set on Netlify yet (ADMIN_PASSWORD variable, 8+ characters). See the README.",
      date: "Date", showDays: "Show", day1: "1 day", day7: "7 days", refresh: "Refresh",
      noBookings: "No bookings.", cancel: "Cancel", confirmCancel: "Cancel {name}'s booking at {time}? Click again to confirm.",
      cancelled: "Booking cancelled.", blocked: "Time blocked.", unblocked: "Time released.",
      closeDay: "Close the day", openDay: "Reopen the day", dayClosedTag: "Day closed", closedByCfg: "Closed (settings)",
      dayClosedOk: "Day closed for bookings.", dayOpenedOk: "Day reopened.",
      blockHelp: "Tap a free time to block it (e.g. appointment). Tap a blocked one to release it.",
      bookingsN: "{n} booking(s)", sessionExpired: "Session expired. Sign in again.", adminDemo: "Demo mode: any password works and data stays in this browser.",
      msgClient: "Message",
      pricesTitle: "Service prices", showPricesLbl: "Show prices on the site", pricesHelp: "Leave blank to hide that service's price. Unchecking the box hides all prices.",
      savePrices: "Save prices", pricesSaved: "Prices saved. They now show on the site.", pricesHidden: "Saved. The site shows no prices.", errPrice: "Invalid price. Use numbers only, e.g. 45 or 37.50.",
      manualTitle: "Add a booking manually", manualBtn: "Add", phoneOpt: "Phone (optional)", service: "Service", time: "Time",
      manualOk: "Manual booking saved.", clearDay: "Clear the day", confirmClear: "Delete ALL bookings and blocks on this day? Click again to confirm.",
      clearedOk: "Day cleared.", manualTag: "manual", noFreeSlots: "No free times", fixErrors: "Check name and phone."
    }
  };

  var lang = "pt";
  try { if (localStorage.getItem("bb-lang") === "en") lang = "en"; } catch (e) {}

  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || I18N.pt[key] || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function applyI18n(root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    root.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); }); // só textos fixos acima
    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    var b = document.getElementById("langBtn");
    if (b) b.textContent = lang === "en" ? "PT" : "EN";
  }
  var langListeners = [];
  function setLang(l) {
    lang = l === "en" ? "en" : "pt";
    try { localStorage.setItem("bb-lang", lang); } catch (e) {}
    applyI18n();
    langListeners.forEach(function (fn) { fn(lang); });
  }
  function locale() { return lang === "en" ? "en-US" : "pt-BR"; }

  /* ---------------- tema ---------------- */
  function currentTheme() {
    var a = document.documentElement.getAttribute("data-theme");
    if (a) return a;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function paintThemeBtn() {
    var b = document.getElementById("themeBtn");
    if (!b) return;
    var dark = currentTheme() === "dark";
    b.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    b.setAttribute("aria-label", lang === "en" ? (dark ? "Switch to light theme" : "Switch to dark theme") : (dark ? "Mudar para tema claro" : "Mudar para tema escuro"));
  }
  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("bb-theme", next); } catch (e) {}
    paintThemeBtn();
  }

  function initChrome() {
    applyI18n();
    paintThemeBtn();
    var lb = document.getElementById("langBtn"), tb = document.getElementById("themeBtn");
    if (lb) lb.addEventListener("click", function () { setLang(lang === "en" ? "pt" : "en"); paintThemeBtn(); });
    if (tb) tb.addEventListener("click", toggleTheme);
  }

  /* ---------------- formatação ---------------- */
  function money(v) {
    return new Intl.NumberFormat(locale(), { style: "currency", currency: "BRL", maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  }
  function dateObj(ds) { var p = ds.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
  function fmtDate(ds, opts) {
    return new Intl.DateTimeFormat(locale(), opts || { weekday: "long", day: "2-digit", month: "long" }).format(dateObj(ds));
  }
  function svcName(s) { return (s.nome && (s.nome[lang] || s.nome.pt)) || s.id; }
  function svcDesc(s) { return (s.descricao && (s.descricao[lang] || s.descricao.pt)) || ""; }
  function waLink(text) {
    return "https://wa.me/" + String(CFG.whatsapp).replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------------- servidor (ou simulação local) ---------------- */
  // Modo demonstração: só quando o arquivo é aberto direto do computador (file://).
  var DEMO_KEY = "bb-demo-db";
  function demoDb() { try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || { slots: {}, days: {} }; } catch (e) { return { slots: {}, days: {} }; } }
  function demoSave(db) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)); } catch (e) {} }
  function demoDay(db, date) {
    var entries = Object.keys(db.slots).filter(function (k) { return k.indexOf(date + " ") === 0; }).map(function (k) { return db.slots[k]; });
    entries.sort(function (a, b) { return a.time.localeCompare(b.time); });
    return { entries: entries, dayClosed: !!db.days[date] };
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  var DEMO_SET = "bb-demo-settings";
  function demoSettings() { try { return JSON.parse(localStorage.getItem(DEMO_SET)) || { showPrices: false, prices: {} }; } catch (e) { return { showPrices: false, prices: {} }; } }
  var demo = {
    slots: function (date) {
      if (!Core.isOpenDay(CFG, date) || !Core.dateInWindow(CFG, date)) return { status: 200, body: { date: date, dayClosed: true, busy: [] } };
      var d = demoDay(demoDb(), date);
      return { status: 200, body: { date: date, dayClosed: d.dayClosed, busy: d.entries.map(function (e) { return e.time; }) } };
    },
    book: function (body) {
      var v = Core.validateBooking(CFG, body);
      if (!v.ok) return { status: 400, body: { error: v.error } };
      var b = v.data, db = demoDb(), d = demoDay(db, b.date);
      if (d.dayClosed) return { status: 409, body: { error: "closed" } };
      if (b.slots.some(function (s) { return db.slots[b.date + " " + s]; })) return { status: 409, body: { error: "taken" } };
      var same = d.entries.filter(function (e) { return e.type === "booking" && e.primary && e.phone === b.phone; });
      if (same.length >= (CFG.agendamentosPorTelefonePorDia || 1)) return { status: 409, body: { error: "limit" } };
      var id = uid();
      b.slots.forEach(function (s) {
        db.slots[b.date + " " + s] = { type: "booking", id: id, date: b.date, start: b.time, service: b.service, slots: b.slots, name: b.name, phone: b.phone, note: b.note, time: s, primary: s === b.time, createdAt: new Date().toISOString() };
      });
      demoSave(db);
      return { status: 201, body: { ok: true, booking: { id: id, cancelToken: id, date: b.date, time: b.time, service: b.service, name: b.name } } };
    },
    cancel: function (b) {
      var db = demoDb(), n = 0;
      Object.keys(db.slots).forEach(function (k) { if (db.slots[k].id === b.id && b.token === b.id) { delete db.slots[k]; n++; } });
      demoSave(db);
      return n ? { status: 200, body: { ok: true } } : { status: 404, body: { error: "not-found" } };
    },
    adminGet: function (date, days) {
      var db = demoDb(), out = [];
      for (var i = 0; i < days; i++) {
        var dd = Core.addDays(date, i), d = demoDay(db, dd);
        out.push({ date: dd, dayClosed: d.dayClosed, openByConfig: Core.isOpenDay(CFG, dd),
          bookings: d.entries.filter(function (e) { return e.type === "booking" && e.primary; }),
          blocks: d.entries.filter(function (e) { return e.type === "block"; }).map(function (e) { return e.time; }) });
      }
      return { status: 200, body: { days: out, settings: demoSettings() } };
    },
    adminPost: function (b) {
      if (b.action === "saveSettings") {
        var pr = {};
        CFG.servicos.forEach(function (sv) { var v = b.prices && b.prices[sv.id]; pr[sv.id] = v === "" || v == null ? null : Number(v); });
        try { localStorage.setItem(DEMO_SET, JSON.stringify({ showPrices: !!b.showPrices, prices: pr })); } catch (e) {}
        return { status: 200, body: { ok: true, settings: demoSettings() } };
      }
      var db = demoDb();
      if (b.action === "cancel") Object.keys(db.slots).forEach(function (k) { if (db.slots[k].id === b.id) delete db.slots[k]; });
      else if (b.action === "block") { if (db.slots[b.date + " " + b.time]) return { status: 409, body: { error: "taken" } }; db.slots[b.date + " " + b.time] = { type: "block", time: b.time, date: b.date }; }
      else if (b.action === "unblock") { var c = db.slots[b.date + " " + b.time]; if (c && c.type === "block") delete db.slots[b.date + " " + b.time]; }
      else if (b.action === "closeDay") db.days[b.date] = true;
      else if (b.action === "clearDay") Object.keys(db.slots).forEach(function (k) { if (k.indexOf(b.date + " ") === 0) delete db.slots[k]; });
      else if (b.action === "book") {
        var svc = Core.getService(CFG, b.service), sl = svc && Core.slotsFor(CFG, b.date, b.time, svc);
        if (!sl) return { status: 400, body: { error: "short" } };
        if (!Core.isValidName(b.name) || (b.phone && !Core.isValidPhone(b.phone))) return { status: 400, body: { error: "name" } };
        if (sl.some(function (x) { return db.slots[b.date + " " + x]; })) return { status: 409, body: { error: "taken" } };
        var mid = uid();
        sl.forEach(function (x) { db.slots[b.date + " " + x] = { type: "booking", id: mid, date: b.date, start: b.time, service: svc.id, slots: sl, name: Core.cleanText(b.name, 60), phone: b.phone ? Core.normalizePhone(b.phone) : "", note: Core.cleanText(b.note, 200), manual: true, time: x, primary: x === b.time }; });
      }
      else if (b.action === "openDay") delete db.days[b.date];
      demoSave(db);
      return { status: 200, body: { ok: true } };
    }
  };

  var mode = null; // "online" | "demo" | "whatsapp" | "fallback"
  function fetchJson(url, opts, timeoutMs) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 12000) : null;
    opts = opts || {};
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) { return { status: r.status, body: body }; });
    }).finally(function () { if (timer) clearTimeout(timer); });
  }
  function detectMode() {
    if (mode) return Promise.resolve(mode);
    if (CFG.modo === "whatsapp") return Promise.resolve(mode = "whatsapp");
    if (location.protocol === "file:") return Promise.resolve(mode = "demo");
    return fetchJson("/api/health", { cache: "no-store" }, 6000)
      .then(function (r) { return (mode = r.status === 200 && r.body && r.body.ok ? "online" : "fallback"); })
      .catch(function () { return (mode = "fallback"); });
  }
  var api = {
    mode: function () { return mode; },
    detect: detectMode,
    slots: function (date) {
      if (mode === "demo") return Promise.resolve(demo.slots(date));
      return fetchJson("/api/slots?date=" + encodeURIComponent(date), { cache: "no-store" });
    },
    book: function (payload) {
      if (mode === "demo") return Promise.resolve(demo.book(payload));
      return fetchJson("/api/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    },
    settings: function () {
      if (mode === "demo") { var d = demoSettings(); return Promise.resolve({ status: 200, body: d.showPrices ? d : { showPrices: false, prices: {} } }); }
      if (mode !== "online") return Promise.resolve({ status: 200, body: { showPrices: false, prices: {} } });
      return fetchJson("/api/settings", { cache: "no-store" }, 8000);
    },
    cancel: function (payload) {
      if (mode === "demo") return Promise.resolve(demo.cancel(payload));
      return fetchJson("/api/cancel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    },
    adminGet: function (pass, date, days) {
      if (mode === "demo") return Promise.resolve(demo.adminGet(date, days));
      return fetchJson("/api/admin?date=" + encodeURIComponent(date) + "&days=" + days, { headers: { authorization: "Bearer " + pass }, cache: "no-store" });
    },
    adminPost: function (pass, body) {
      if (mode === "demo") return Promise.resolve(demo.adminPost(body));
      return fetchJson("/api/admin", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + pass }, body: JSON.stringify(body) });
    }
  };

  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.hidden = true; }, 3200);
  }

  window.BB = {
    CFG: CFG, Core: Core, t: t, lang: function () { return lang; }, onLang: function (fn) { langListeners.push(fn); },
    initChrome: initChrome, money: money, fmtDate: fmtDate, svcName: svcName, svcDesc: svcDesc, waLink: waLink,
    api: api, toast: toast, locale: locale
  };
})();
