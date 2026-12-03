/** Remitos de cantera: material y flete se cobran siempre por m³. */
export type TransporteCantera = "propio" | "cliente" | "tercero";

export interface ImportesCantera { material: number; flete: number; total: number }

const n = (v: unknown) => { const x = Number(v); return Number.isFinite(x) ? x : 0; };

export function importesCantera(r: { cantidad?: unknown; precio_material?: unknown; precio_flete?: unknown }): ImportesCantera {
  const m3 = n(r.cantidad);
  const material = m3 * n(r.precio_material);
  const flete = m3 * n(r.precio_flete);
  return { material, flete, total: material + flete };
}

export const TRANSPORTES_CANTERA: { value: TransporteCantera; label: string }[] = [
  { value: "propio", label: "Camión propio" },
  { value: "cliente", label: "Lo retira el cliente" },
  { value: "tercero", label: "Tercero" },
];

export function nombreTransporteCantera(r: { transporte?: string | null; transporte_tercero?: string | null }, camion?: string) {
  if (r.transporte === "propio") return camion ? `Camión propio (${camion})` : "Camión propio";
  if (r.transporte === "tercero") return r.transporte_tercero ? `Tercero: ${r.transporte_tercero}` : "Tercero";
  return "Lo retira el cliente";
}

/** Tipo Transporte como en el formulario de viajes: Calamina Sur = camión propio, vacío = lo retira el cliente, otro = tercero. */
export function modoTransporteCantera(nombre?: string | null): TransporteCantera {
  const n = (nombre || "").trim();
  if (!n || n === "-") return "cliente";
  return n.toLowerCase() === "calamina sur" ? "propio" : "tercero";
}

export function nombreTipoTransporteCantera(r: { transporte?: string | null; transporte_tercero?: string | null }) {
  if (r.transporte === "propio") return "Calamina Sur";
  if (r.transporte === "tercero") return r.transporte_tercero || "";
  return "";
}
