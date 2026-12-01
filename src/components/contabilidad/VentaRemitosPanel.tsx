import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Truck, X } from "lucide-react";
import type { RemitoPendiente, RemitoTipo } from "@/lib/ventas";

const TIPO_LBL: Record<RemitoTipo, string> = { viaje: "Viaje", material: "Material", maquina: "Máquina" };
const fmtD = (s: string) => s ? s.split("-").reverse().join("/") : "";
export const claveRemito = (r: { tipo: string; id: string }) => `${r.tipo}:${r.id}`;

async function cargar(obraId: string, desde: string, hasta: string, cbteId: string | null): Promise<RemitoPendiente[]> {
  const sb = supabase as any;
  const rango = (q: any) => { if (desde) q = q.gte("fecha", desde); if (hasta) q = q.lte("fecha", hasta); return q.order("fecha").limit(500); };
  const [v, m, q, l] = await Promise.all([
    rango(sb.from("remitos").select("id,fecha,numero,remito_local,obra_id,maquinaria_id,material,tipo_material,cantidad,unidad,precio_total,cantidad_viajes").eq("obra_id", obraId)),
    rango(sb.from("remitos_materiales").select("id,fecha,numero_remito,obra_destino_id,material,cantidad,unidad,precio_unitario").eq("obra_destino_id", obraId)),
    rango(sb.from("remitos_maquinas").select("id,fecha,numero_remito,obra_id,maquinaria_id,unidad,cantidad,precio_unitario,maquinaria:maquinarias(codigo,nombre)").eq("obra_id", obraId)),
    sb.from("contab_cbte_remitos").select("remito_tipo,remito_id,comprobante_id"),
  ]);
  for (const r of [v, m, q, l]) if (r.error) throw r.error;
  const usados = new Set((l.data ?? []).filter((x: any) => x.comprobante_id !== cbteId).map((x: any) => `${x.remito_tipo}:${x.remito_id}`));
  const out: RemitoPendiente[] = [
    ...(v.data ?? []).map((r: any) => ({ tipo: "viaje" as const, id: r.id, fecha: r.fecha, numero: String(r.numero ?? r.remito_local ?? ""), obra_id: r.obra_id, maquinaria_id: r.maquinaria_id,
      detalle: `Viaje ${r.tipo_material || r.material || ""}`.trim(), cantidad: +r.cantidad || +r.cantidad_viajes || 1, unidad: r.unidad || "", importe: +r.precio_total || 0 })),
    ...(m.data ?? []).map((r: any) => ({ tipo: "material" as const, id: r.id, fecha: r.fecha, numero: String(r.numero_remito ?? ""), obra_id: r.obra_destino_id, maquinaria_id: null,
      detalle: r.material || "Material", cantidad: +r.cantidad || 1, unidad: r.unidad || "", importe: +((+r.cantidad || 0) * (+r.precio_unitario || 0)).toFixed(2) })),
    ...(q.data ?? []).map((r: any) => ({ tipo: "maquina" as const, id: r.id, fecha: r.fecha, numero: String(r.numero_remito ?? ""), obra_id: r.obra_id, maquinaria_id: r.maquinaria_id,
      detalle: `Alquiler ${r.maquinaria?.codigo || r.maquinaria?.nombre || "máquina"}`, cantidad: +r.cantidad || 1, unidad: r.unidad || "", importe: +((+r.cantidad || 0) * (+r.precio_unitario || 0)).toFixed(2) })),
  ];
  return out.filter((r) => !usados.has(claveRemito(r))).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

interface Props {
  obraId: string; cbteId: string | null; editable: boolean;
  asociados: RemitoPendiente[];
  onAgregar: (rs: RemitoPendiente[], agrupar: boolean) => void;
  onQuitar: (r: RemitoPendiente) => void;
}

export function VentaRemitosPanel({ obraId, cbteId, editable, asociados, onAgregar, onQuitar }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [desde, setDesde] = useState(""); const [hasta, setHasta] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [agrupar, setAgrupar] = useState(true);
  const yaAsoc = useMemo(() => new Set(asociados.map(claveRemito)), [asociados]);
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["venta_remitos_pend", obraId, desde, hasta, cbteId],
    enabled: abierto && !!obraId,
    queryFn: () => cargar(obraId, desde, hasta, cbteId),
  });
  const disponibles = data.filter((r) => !yaAsoc.has(claveRemito(r)));
  const elegidos = disponibles.filter((r) => sel.has(claveRemito(r)));
  const toggle = (k: string) => setSel((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });

  return (
    <div className="mt-4 rounded border p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-base flex items-center gap-2"><Truck className="w-4 h-4" />Remitos asociados</Label>
        {editable && <Button size="sm" variant="outline" disabled={!obraId} onClick={() => setAbierto((v) => !v)}
          title={!obraId ? "Elegí la obra de cabecera para ver sus remitos" : undefined}>{abierto ? "Cerrar" : "Asociar remitos"}</Button>}
      </div>
      {!obraId && editable && <p className="text-xs text-muted-foreground">Elegí la obra de cabecera para buscar sus remitos sin facturar.</p>}
      {asociados.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {asociados.map((r) => (
            <Badge key={claveRemito(r)} variant="secondary" className="gap-1">
              {TIPO_LBL[r.tipo]} {r.numero || "s/n"} · {fmtD(r.fecha)}
              {editable && <button type="button" aria-label={`Quitar remito ${r.numero}`} onClick={() => onQuitar(r)}><X className="w-3 h-3" /></button>}
            </Badge>
          ))}
        </div>
      ) : <p className="text-xs text-muted-foreground">Sin remitos asociados.</p>}
      {abierto && obraId && (
        <div className="space-y-2 border-t pt-2">
          <div className="flex flex-wrap items-end gap-2">
            <div><Label className="text-xs">Desde</Label><Input type="date" className="h-8" value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
            <div><Label className="text-xs">Hasta</Label><Input type="date" className="h-8" value={hasta} onChange={(e) => setHasta(e.target.value)} /></div>
            <label className="flex items-center gap-2 text-sm pb-1"><Checkbox checked={agrupar} onCheckedChange={(v) => setAgrupar(!!v)} />Agrupar iguales en un renglón</label>
          </div>
          {isLoading && <p className="text-sm text-muted-foreground">Cargando remitos…</p>}
          {isError && <p role="alert" className="text-sm text-destructive">No se pudieron cargar los remitos.</p>}
          {!isLoading && !isError && disponibles.length === 0 && <p className="text-sm text-muted-foreground">No hay remitos sin facturar para esta obra.</p>}
          {disponibles.length > 0 && (
            <div className="max-h-64 overflow-y-auto border rounded">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 sticky top-0"><tr>
                  <th className="px-2 py-1 w-8"><Checkbox aria-label="Elegir todos" checked={elegidos.length === disponibles.length}
                    onCheckedChange={(v) => setSel(new Set(v ? disponibles.map(claveRemito) : []))} /></th>
                  <th className="px-2 py-1 text-left">Fecha</th><th className="px-2 py-1 text-left">Tipo</th><th className="px-2 py-1 text-left">Nº</th>
                  <th className="px-2 py-1 text-left">Detalle</th><th className="px-2 py-1 text-right">Cant.</th><th className="px-2 py-1 text-right">Importe</th>
                </tr></thead>
                <tbody>{disponibles.map((r) => (
                  <tr key={claveRemito(r)} className="border-t">
                    <td className="px-2 py-1"><Checkbox aria-label={`Elegir remito ${r.numero}`} checked={sel.has(claveRemito(r))} onCheckedChange={() => toggle(claveRemito(r))} /></td>
                    <td className="px-2 py-1">{fmtD(r.fecha)}</td><td className="px-2 py-1">{TIPO_LBL[r.tipo]}</td><td className="px-2 py-1">{r.numero || "s/n"}</td>
                    <td className="px-2 py-1">{r.detalle}</td><td className="px-2 py-1 text-right">{r.cantidad} {r.unidad}</td>
                    <td className="px-2 py-1 text-right tabular-nums">{r.importe ? r.importe.toFixed(2) : <span className="text-destructive">sin precio</span>}</td>
                  </tr>))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex justify-end">
            <Button size="sm" disabled={!elegidos.length} onClick={() => { onAgregar(elegidos, agrupar); setSel(new Set()); setAbierto(false); }}>
              Agregar {elegidos.length || ""} como renglones
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Remitos ya asociados a un comprobante, con su detalle para mostrarlos. */
export async function cargarAsociados(cbteId: string): Promise<RemitoPendiente[]> {
  const sb = supabase as any;
  const { data: l, error } = await sb.from("contab_cbte_remitos").select("remito_tipo,remito_id").eq("comprobante_id", cbteId);
  if (error) throw error;
  const ids = (t: string) => (l ?? []).filter((x: any) => x.remito_tipo === t).map((x: any) => x.remito_id);
  const out: RemitoPendiente[] = [];
  const base = { obra_id: null, maquinaria_id: null, detalle: "", cantidad: 0, unidad: "", importe: 0 };
  if (ids("viaje").length) { const { data } = await sb.from("remitos").select("id,fecha,numero,remito_local").in("id", ids("viaje")); (data ?? []).forEach((r: any) => out.push({ ...base, tipo: "viaje", id: r.id, fecha: r.fecha, numero: String(r.numero ?? r.remito_local ?? "") })); }
  if (ids("material").length) { const { data } = await sb.from("remitos_materiales").select("id,fecha,numero_remito").in("id", ids("material")); (data ?? []).forEach((r: any) => out.push({ ...base, tipo: "material", id: r.id, fecha: r.fecha, numero: String(r.numero_remito ?? "") })); }
  if (ids("maquina").length) { const { data } = await sb.from("remitos_maquinas").select("id,fecha,numero_remito").in("id", ids("maquina")); (data ?? []).forEach((r: any) => out.push({ ...base, tipo: "maquina", id: r.id, fecha: r.fecha, numero: String(r.numero_remito ?? "") })); }
  return out;
}

/** Deja en la base exactamente los remitos indicados para el comprobante. */
export async function sincronizarRemitos(cbteId: string, remitos: { tipo: RemitoTipo; id: string }[]) {
  const sb = supabase as any;
  const { data: prev, error } = await sb.from("contab_cbte_remitos").select("id,remito_tipo,remito_id").eq("comprobante_id", cbteId);
  if (error) throw error;
  const quiero = new Set(remitos.map(claveRemito));
  const borrar = (prev ?? []).filter((p: any) => !quiero.has(`${p.remito_tipo}:${p.remito_id}`)).map((p: any) => p.id);
  const tengo = new Set((prev ?? []).map((p: any) => `${p.remito_tipo}:${p.remito_id}`));
  const nuevos = remitos.filter((r) => !tengo.has(claveRemito(r))).map((r) => ({ comprobante_id: cbteId, remito_tipo: r.tipo, remito_id: r.id }));
  if (borrar.length) { const { error: e } = await sb.from("contab_cbte_remitos").delete().in("id", borrar); if (e) throw e; }
  if (nuevos.length) {
    const { error: e } = await sb.from("contab_cbte_remitos").insert(nuevos);
    if (e) throw new Error(/duplicate|unique/i.test(e.message) ? "Uno de los remitos ya está asociado a otra factura." : e.message);
  }
}
