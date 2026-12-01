// Reglas de comprobantes de venta (Factura X, condición de venta, remitos asociados).
export const esTipoX = (tipo: string | null | undefined) => !!tipo && /_X$/.test(tipo);

/** Los comprobantes X (sin CAE) no van al Libro IVA ni a reportes fiscales. */
export const vaAlLibroIva = (tipo: string) => !esTipoX(tipo);

/** Vencimiento por condición de venta: contado = misma fecha; plazo = fecha + días. */
export function vencimientoPorPlazo(fecha: string, condicion: "contado" | "plazo", dias: number): string {
  if (!fecha) return "";
  if (condicion === "contado") return fecha;
  const [y, m, d] = fecha.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + Math.max(0, Math.round(dias || 0))));
  return dt.toISOString().slice(0, 10);
}

export type RemitoTipo = "viaje" | "material" | "maquina";
export interface RemitoPendiente {
  tipo: RemitoTipo; id: string; fecha: string; numero: string;
  obra_id: string | null; maquinaria_id: string | null;
  detalle: string; cantidad: number; unidad: string; importe: number;
}

/** Convierte remitos en renglones de factura; agrupa los de igual detalle/unidad/precio unitario. */
export function remitosARenglones(rs: RemitoPendiente[], agrupar: boolean) {
  const out: { descripcion: string; cantidad: number; precio_unit: number; obra_id: string | null; maquinaria_id: string | null; numeros: string[] }[] = [];
  for (const r of rs) {
    const cantidad = +r.cantidad > 0 ? +r.cantidad : 1;
    const pu = +(r.importe / cantidad).toFixed(2);
    const g = agrupar ? out.find((o) => o.descripcion.startsWith(r.detalle) && o.precio_unit === pu && o.obra_id === r.obra_id && o.maquinaria_id === r.maquinaria_id) : undefined;
    if (g) { g.cantidad = +(g.cantidad + cantidad).toFixed(3); g.numeros.push(r.numero); }
    else out.push({ descripcion: r.detalle, cantidad, precio_unit: pu, obra_id: r.obra_id, maquinaria_id: r.maquinaria_id, numeros: [r.numero] });
  }
  return out.map((o) => ({ ...o, descripcion: `${o.descripcion} (Rto. ${o.numeros.filter(Boolean).join(", ") || "s/n"})` }));
}
