import { json, adminConfigured, CFG } from "../lib/shared.mjs";

export default async () => json({ ok: true, adminConfigured: adminConfigured(), modo: CFG.modo });

export const config = { path: "/api/health" };
