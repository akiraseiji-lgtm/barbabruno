// Pública: o próprio cliente cancela a reserva que acabou de fazer (botão "Cancelar").
// Só funciona com o código secreto que o servidor devolveu na hora do agendamento.
import { json, store, readDay, readBody, sha, Core } from "../lib/shared.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body;
  try { body = await readBody(req); } catch { return json({ error: "invalid" }, 400); }
  const { date, id, token } = body;
  if (!Core.isValidDate(date) || typeof id !== "string" || typeof token !== "string" || id.length > 64 || token.length > 64) {
    return json({ error: "invalid" }, 400);
  }
  try {
    const st = store();
    const { entries } = await readDay(st, date);
    const mine = entries.filter((e) => e.type === "booking" && e.id === id && e.cancelHash && e.cancelHash === sha(token));
    if (!mine.length) return json({ error: "not-found" }, 404);
    await Promise.all(mine.map((e) => st.delete(e.key)));
    return json({ ok: true });
  } catch (err) {
    console.error("cancel", err);
    return json({ error: "storage" }, 503);
  }
};

export const config = { path: "/api/cancel" };
