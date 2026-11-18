// Pública: devolve só QUAIS horários estão ocupados (nunca nomes ou telefones).
import { json, store, readDay, CFG, Core } from "../lib/shared.mjs";

export default async (req) => {
  if (req.method !== "GET") return json({ error: "method" }, 405);
  const date = new URL(req.url).searchParams.get("date") || "";
  if (!Core.isValidDate(date)) return json({ error: "date" }, 400);
  if (!Core.isOpenDay(CFG, date) || !Core.dateInWindow(CFG, date)) {
    return json({ date, dayClosed: true, busy: [] });
  }
  try {
    const { entries, dayClosed } = await readDay(store(), date);
    return json({ date, dayClosed, busy: [...new Set(entries.map((e) => e.time))] });
  } catch (err) {
    console.error("slots", err);
    return json({ error: "storage" }, 503);
  }
};

export const config = { path: "/api/slots" };
