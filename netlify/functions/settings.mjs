// Pública: preços que o dono definiu no painel (ou nenhum, se ainda não definiu / escolheu ocultar).
import { json, store, readSettings } from "../lib/shared.mjs";

export default async (req) => {
  if (req.method !== "GET") return json({ error: "method" }, 405);
  try {
    const s = await readSettings(store());
    return json(s.showPrices ? s : { showPrices: false, prices: {} });
  } catch (err) {
    console.error("settings", err);
    return json({ showPrices: false, prices: {} });
  }
};

export const config = { path: "/api/settings" };
