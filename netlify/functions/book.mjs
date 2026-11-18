// Pública: cria um agendamento. Cada horário de 30 min é uma chave gravada com
// "onlyIfNew" (só grava se ainda não existir) — isso impede agendamento duplo
// mesmo que duas pessoas cliquem no mesmo segundo.
import { json, store, readDay, keySlot, keyDay, readBody, claimSlots, sha, CFG, Core, randomUUID } from "../lib/shared.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (CFG.modo !== "online") return json({ error: "offline-mode" }, 403);
  let body;
  try { body = await readBody(req); } catch { return json({ error: "invalid" }, 400); }
  if (body.website) return json({ error: "invalid" }, 400); // campo-isca anti-robô

  const v = Core.validateBooking(CFG, body);
  if (!v.ok) return json({ error: v.error }, 400);
  const b = v.data;

  try {
    const st = store();
    const { entries, dayClosed } = await readDay(st, b.date);
    if (dayClosed) return json({ error: "closed" }, 409);
    const busy = new Set(entries.map((e) => e.time));
    if (b.slots.some((t) => busy.has(t))) return json({ error: "taken" }, 409);
    const samePhone = entries.filter((e) => e.type === "booking" && e.primary && e.phone === b.phone);
    if (samePhone.length >= (CFG.agendamentosPorTelefonePorDia || 1)) return json({ error: "limit" }, 409);

    const id = randomUUID();
    const cancelToken = randomUUID(); // só o cliente que agendou recebe; serve para ele mesmo cancelar
    const record = {
      type: "booking", id, date: b.date, start: b.time, service: b.service, slots: b.slots,
      name: b.name, phone: b.phone, note: b.note, cancelHash: sha(cancelToken), createdAt: new Date().toISOString()
    };
    const written = await claimSlots(st, record);
    if (!written) return json({ error: "taken" }, 409);
    // dia pode ter sido fechado pelo barbeiro durante a gravação
    const day = await st.get(keyDay(b.date), { type: "json" });
    if (day && day.closed) {
      await Promise.all(written.map((k) => st.delete(k)));
      return json({ error: "closed" }, 409);
    }
    return json({ ok: true, booking: { id, cancelToken, date: b.date, time: b.time, service: b.service, name: b.name } }, 201);
  } catch (err) {
    console.error("book", err);
    return json({ error: "storage" }, 503);
  }
};

export const config = { path: "/api/book" };
