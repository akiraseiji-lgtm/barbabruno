/* Regras da agenda — usadas pelo site E pelo servidor (mesma lógica nos dois lados). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AgendaCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function toTime(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }

  /* Data/hora "agora" no fuso da barbearia, independente do fuso do aparelho. */
  function nowInTz(tz, date) {
    var d = date || new Date();
    var parts = {};
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(d).forEach(function (p) { parts[p.type] = p.value; });
    return { date: parts.year + "-" + parts.month + "-" + parts.day, minutes: (+parts.hour % 24) * 60 + +parts.minute };
  }

  function isValidDate(s) {
    if (typeof s !== "string" || !DATE_RE.test(s)) return false;
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }
  function isValidTime(s) { return typeof s === "string" && TIME_RE.test(s); }

  function weekday(dateStr) {
    var p = dateStr.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
  }
  function addDays(dateStr, n) {
    var p = dateStr.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function daysBetween(a, b) {
    var pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }

  function getService(cfg, id) {
    for (var i = 0; i < cfg.servicos.length; i++) if (cfg.servicos[i].id === id) return cfg.servicos[i];
    return null;
  }
  function slotsNeeded(cfg, service) {
    return Math.max(1, Math.ceil((service.duracao || cfg.intervaloMinutos) / cfg.intervaloMinutos));
  }

  /* Dia aberto pela configuração (sem considerar bloqueios do barbeiro). */
  function isOpenDay(cfg, dateStr) {
    if (!isValidDate(dateStr)) return false;
    if ((cfg.feriados || []).indexOf(dateStr) >= 0) return false;
    return !!cfg.horarios[weekday(dateStr)];
  }

  /* Todos os inícios de horário do dia (ex.: 09:00, 09:30 ... 18:30). */
  function daySlots(cfg, dateStr) {
    if (!isOpenDay(cfg, dateStr)) return [];
    var h = cfg.horarios[weekday(dateStr)], step = cfg.intervaloMinutos;
    var out = [];
    for (var m = toMin(h[0]); m + step <= toMin(h[1]); m += step) {
      var inPause = (cfg.pausas || []).some(function (p) { return m >= toMin(p[0]) && m < toMin(p[1]); });
      if (!inPause) out.push(toTime(m));
    }
    return out;
  }

  /* Horários que um serviço ocupa começando em `time`; null se não cabe no expediente. */
  function slotsFor(cfg, dateStr, time, service) {
    var all = daySlots(cfg, dateStr), idx = all.indexOf(time);
    if (idx < 0) return null;
    var n = slotsNeeded(cfg, service), out = [];
    for (var i = 0; i < n; i++) {
      var t = toTime(toMin(time) + i * cfg.intervaloMinutos);
      if (all[idx + i] !== t) return null; // passa do fechamento ou entra numa pausa
      out.push(t);
    }
    return out;
  }

  /* Data dentro da janela permitida (hoje .. hoje + diasAFrente). */
  function dateInWindow(cfg, dateStr, now) {
    now = now || nowInTz(cfg.fusoHorario);
    var diff = daysBetween(now.date, dateStr);
    return diff >= 0 && diff <= cfg.diasAFrente;
  }

  /* Horário já passou (ou está dentro da antecedência mínima)? */
  function isPast(cfg, dateStr, time, now) {
    now = now || nowInTz(cfg.fusoHorario);
    var diff = daysBetween(now.date, dateStr);
    if (diff < 0) return true;
    if (diff > 0) return false;
    return toMin(time) < now.minutes + (cfg.antecedenciaMinutos || 0);
  }

  /* Monta a disponibilidade do dia para um serviço. busy = lista de horários ocupados/bloqueados. */
  function availability(cfg, dateStr, service, busy, dayClosed, now) {
    var set = {};
    (busy || []).forEach(function (t) { set[t] = true; });
    return daySlots(cfg, dateStr).map(function (t) {
      var status = "free";
      if (dayClosed) status = "closed";
      else if (isPast(cfg, dateStr, t, now)) status = "past";
      else if (set[t]) status = "busy";
      else {
        var need = slotsFor(cfg, dateStr, t, service);
        if (!need) status = "short";
        else if (need.some(function (x) { return set[x]; })) status = "short";
      }
      return { time: t, status: status };
    });
  }

  function cleanText(s, max) {
    return String(s == null ? "" : s).replace(/[\u0000-\u001F\u007F<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }
  function normalizePhone(s) {
    var d = String(s == null ? "" : s).replace(/\D/g, "");
    if ((d.length === 12 || d.length === 13) && d.indexOf("55") === 0) d = d.slice(2);
    return d;
  }
  /* Celular/fixo BR com DDD: 10 ou 11 dígitos, DDD 11-99, celular começa com 9. */
  function isValidPhone(s) {
    var d = normalizePhone(s);
    if (!/^\d{10,11}$/.test(d)) return false;
    if (+d.slice(0, 2) < 11) return false;
    if (d.length === 11 && d[2] !== "9") return false;
    if (/^(\d)\1+$/.test(d)) return false;
    return true;
  }
  function isValidName(s) {
    var n = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    if (n.length > 60) return false;
    return n.length >= 2 && /^[A-Za-zÀ-ÖØ-öø-ÿ' .-]+$/.test(n) && /[A-Za-zÀ-ÖØ-öø-ÿ]{2}/.test(n);
  }
  function formatPhone(s) {
    var d = normalizePhone(s);
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return d;
  }

  /* Valida um pedido de agendamento completo. Retorna { ok, error, data }. */
  function validateBooking(cfg, input, now) {
    input = input || {};
    var service = getService(cfg, input.service);
    if (!service) return { ok: false, error: "service" };
    if (!isValidDate(input.date)) return { ok: false, error: "date" };
    if (!isOpenDay(cfg, input.date)) return { ok: false, error: "closed" };
    if (!dateInWindow(cfg, input.date, now)) return { ok: false, error: "window" };
    if (!isValidTime(input.time)) return { ok: false, error: "time" };
    if (isPast(cfg, input.date, input.time, now)) return { ok: false, error: "past" };
    var slots = slotsFor(cfg, input.date, input.time, service);
    if (!slots) return { ok: false, error: "short" };
    if (!isValidName(input.name)) return { ok: false, error: "name" };
    if (!isValidPhone(input.phone)) return { ok: false, error: "phone" };
    return {
      ok: true,
      data: {
        date: input.date, time: input.time, service: service.id, slots: slots,
        name: cleanText(input.name, 60), phone: normalizePhone(input.phone),
        note: cleanText(input.note, 200)
      }
    };
  }

  return {
    pad: pad, toMin: toMin, toTime: toTime, nowInTz: nowInTz, isValidDate: isValidDate, isValidTime: isValidTime,
    weekday: weekday, addDays: addDays, daysBetween: daysBetween, getService: getService, slotsNeeded: slotsNeeded,
    isOpenDay: isOpenDay, daySlots: daySlots, slotsFor: slotsFor, dateInWindow: dateInWindow, isPast: isPast,
    availability: availability, cleanText: cleanText, normalizePhone: normalizePhone, isValidPhone: isValidPhone,
    isValidName: isValidName, formatPhone: formatPhone, validateBooking: validateBooking
  };
});
