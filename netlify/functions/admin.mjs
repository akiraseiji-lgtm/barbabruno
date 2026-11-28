// Painel do barbeiro. Exige a senha da variável de ambiente ADMIN_PASSWORD.
import { json, store, readDay, keySlot, keyDay, keySettings, readSettings, readBody, checkAdmin, claimSlots, CFG, Core, randomUUID } from "../lib/shared.mjs";

export default async (req) => {
  const auth = await checkAdmin(req);
  if (auth === "not-configured") return json({ error: "not-configured" }, 503);
  if (auth !== "ok") return json({ error: "unauthorized" }, 401);
  const st = store();

  try {
    if (req.method === "GET") {
      const url = new URL(req.url);
      const date = url.searchParams.get("date") || "";
      const days = Math.min(14, Math.max(1, +url.searchParams.get("days") || 1));
      if (!Core.isValidDate(date)) return json({ error: "date" }, 400);
      const out = [];
      for (let i = 0; i < days; i++) {
        const d = Core.addDays(date, i);
        const { entries, dayClosed } = await readDay(st, d);
        out.push({
          date: d, dayClosed, openByConfig: Core.isOpenDay(CFG, d),
          bookings: entries.filter((e) => e.type === "booking" && e.primary)
            .map(({ key, cancelHash, ...e }) => e),
          blocks: entries.filter((e) => e.type === "block").map((e) => e.time)
        });
      }
      return json({ days: out, settings: await readSettings(st) });
    }

    if (req.method !== "POST") return json({ error: "method" }, 405);
    let body;
    try { body = await readBody(req); } catch { return json({ error: "invalid" }, 400); }
    const { action, date, time, id } = body;
    if (action === "saveSettings") {
      // preços: número de 0 a 10000 (até 2 casas) ou vazio = sem preço
      const prices = {};
      for (const s of CFG.servicos) {
        const raw = body.prices ? body.prices[s.id] : null;
        if (raw === null || raw === undefined || raw === "") { prices[s.id] = null; continue; }
        const n = Number(raw);
        if (!isFinite(n) || n < 0 || n > 10000) return json({ error: "price", service: s.id }, 400);
        prices[s.id] = Math.round(n * 100) / 100;
      }
      await st.setJSON(keySettings, { showPrices: !!body.showPrices, prices, at: new Date().toISOString() });
      return json({ ok: true, settings: await readSettings(st) });
    }
    if (!Core.isValidDate(date)) return json({ error: "date" }, 400);

    if (action === "cancel") {
      if (typeof id !== "string" || id.length > 64) return json({ error: "id" }, 400);
      const { entries } = await readDay(st, date);
      const mine = entries.filter((e) => e.type === "booking" && e.id === id);
      if (!mine.length) return json({ error: "not-found" }, 404);
      await Promise.all(mine.map((e) => st.delete(e.key)));
      return json({ ok: true });
    }
    if (action === "block" || action === "unblock") {
      if (!Core.isValidTime(time) || Core.daySlots(CFG, date).indexOf(time) < 0) return json({ error: "time" }, 400);
      const k = keySlot(date, time);
      if (action === "block") {
        const res = await st.setJSON(k, { type: "block", time, date, createdAt: new Date().toISOString() }, { onlyIfNew: true });
        if (!res.modified) return json({ error: "taken" }, 409);
      } else {
        const cur = await st.get(k, { type: "json" });
        if (cur && cur.type === "block") await st.delete(k);
      }
      return json({ ok: true });
    }
    if (action === "book") {
      // agendamento manual (cliente que ligou ou chegou na hora). Telefone é opcional.
      const service = Core.getService(CFG, body.service);
      if (!service) return json({ error: "service" }, 400);
      if (!Core.isValidTime(time)) return json({ error: "time" }, 400);
      const slots = Core.slotsFor(CFG, date, time, service);
      if (!slots) return json({ error: "short" }, 400);
      if (!Core.isValidName(body.name)) return json({ error: "name" }, 400);
      const phoneRaw = String(body.phone || "").trim();
      if (phoneRaw && !Core.isValidPhone(phoneRaw)) return json({ error: "phone" }, 400);
      const record = {
        type: "booking", id: randomUUID(), date, start: time, service: service.id, slots,
        name: Core.cleanText(body.name, 60), phone: phoneRaw ? Core.normalizePhone(phoneRaw) : "",
        note: Core.cleanText(body.note, 200), manual: true, createdAt: new Date().toISOString()
      };
      const ok = await claimSlots(st, record);
      if (!ok) return json({ error: "taken" }, 409);
      return json({ ok: true });
    }
    if (action === "clearDay") {
      // apaga TODOS os agendamentos e bloqueios do dia
      const { entries } = await readDay(st, date);
      await Promise.all(entries.map((e) => st.delete(e.key)));
      return json({ ok: true, removed: entries.filter((e) => e.type === "booking" && e.primary).length });
    }
    if (action === "closeDay") {
      await st.setJSON(keyDay(date), { closed: true, at: new Date().toISOString() });
      return json({ ok: true });
    }
    if (action === "openDay") {
      await st.delete(keyDay(date));
      return json({ ok: true });
    }
    return json({ error: "action" }, 400);
  } catch (err) {
    console.error("admin", err);
    return json({ error: "storage" }, 503);
  }
};

export const config = { path: "/api/admin" };
