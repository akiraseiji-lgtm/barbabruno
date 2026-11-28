// Utilidades comuns às funções do servidor (Netlify Functions + Netlify Blobs).
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual, randomUUID } from "node:crypto";
import CFG from "../../public/config.js";
import Core from "../../public/agenda-core.js";

export { CFG, Core, randomUUID };

export function store() {
  // consistency "strong": leitura logo após escrita já enxerga o dado novo.
  return getStore({ name: "agenda", consistency: "strong" });
}

export const keySlot = (date, time) => `s/${date}/${time.replace(":", "")}`;
export const keyDay = (date) => `d/${date}`;
export const prefixDay = (date) => `s/${date}/`;
export const keySettings = "config/precos";

/* Preços definidos pelo dono no painel. Sem nada salvo = site sem preço. */
export async function readSettings(st) {
  const v = await st.get(keySettings, { type: "json" });
  const prices = {};
  CFG.servicos.forEach((s) => {
    const p = v && v.prices ? v.prices[s.id] : null;
    prices[s.id] = typeof p === "number" && isFinite(p) && p >= 0 ? p : null;
  });
  return { showPrices: !!(v && v.showPrices), prices };
}

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

/* Lê tudo que ocupa o dia: { entries: [{time, ...}], dayClosed } */
export async function readDay(st, date) {
  const [list, day] = await Promise.all([
    st.list({ prefix: prefixDay(date) }),
    st.get(keyDay(date), { type: "json" })
  ]);
  const entries = await Promise.all(
    list.blobs.map(async (b) => {
      const v = await st.get(b.key, { type: "json" });
      return v ? { ...v, key: b.key } : null;
    })
  );
  return {
    entries: entries.filter(Boolean).sort((a, b) => a.time.localeCompare(b.time)),
    dayClosed: !!(day && day.closed)
  };
}

/* Senha do painel: vem SÓ da variável de ambiente ADMIN_PASSWORD no Netlify. */
export function adminConfigured() {
  const p = process.env.ADMIN_PASSWORD || "";
  return p.length >= 8;
}
export async function checkAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (expected.length < 8) return "not-configured";
  const auth = req.headers.get("authorization") || "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const h = (s) => createHash("sha256").update(s, "utf8").digest();
  const ok = given.length > 0 && timingSafeEqual(h(given), h(expected));
  if (!ok) await new Promise((r) => setTimeout(r, 700)); // freia tentativas de adivinhar a senha
  return ok ? "ok" : "denied";
}

export const sha = (s) => createHash("sha256").update(String(s), "utf8").digest("hex");

/* Grava os horários de um agendamento; se algum já estiver ocupado, desfaz tudo. */
export async function claimSlots(st, record) {
  const written = [];
  for (const t of record.slots) {
    const res = await st.setJSON(keySlot(record.date, t), { ...record, time: t, primary: t === record.start }, { onlyIfNew: true });
    if (!res.modified) {
      await Promise.all(written.map((k) => st.delete(k)));
      return false;
    }
    written.push(keySlot(record.date, t));
  }
  return written;
}

export async function readBody(req) {
  const text = await req.text();
  if (text.length > 4000) throw new Error("too-large");
  return JSON.parse(text || "{}");
}
