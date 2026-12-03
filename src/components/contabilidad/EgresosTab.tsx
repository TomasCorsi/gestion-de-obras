import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import { FileDown, FileSpreadsheet, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/searchable-select";
import { useContabTerceros, useContabPlanCuentas, useChequesRecibidos } from "@/hooks/useContabilidad";
import { useObras } from "@/hooks/useObras";
import { useMaquinarias } from "@/hooks/useMaquinarias";
import { opcionObra, opcionMaquina } from "@/lib/contabSelectorOptions";
import { esCuentaDisponibilidad } from "@/lib/planCuentas";
import { netoAPagar, totalValores, errorAplicacion, errorOrdenPago, grupoValor, importeValor } from "@/lib/ordenPago";

const fmt = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(Number(n || 0));
const fmtDate = (s?: string | null) => { if (!s) return "—"; const [y, m, d] = s.slice(0, 10).split("-"); return `${d}/${m}/${y}`; };
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const nroCbte = (c: any) => c ? `${c.tipo} ${String(c.punto_venta ?? 0).padStart(5, "0")}-${String(c.numero ?? 0).padStart(8, "0")}` : "—";

type TipoValor = "efectivo" | "transferencia" | "cheque_propio" | "echeq_propio" | "cheque_tercero";
const TIPOS_VALOR: { v: TipoValor; l: string }[] = [
  { v: "efectivo", l: "Efectivo" }, { v: "transferencia", l: "Transferencia" },
  { v: "cheque_propio", l: "Cheque propio" }, { v: "echeq_propio", l: "E-cheq propio" },
  { v: "cheque_tercero", l: "Cheque de terceros (cartera)" },
];
interface FilaValor { tipo: TipoValor; moneda: "ARS" | "USD"; importe_moneda: number; cotizacion: number; cuenta_id?: string; referencia?: string; cheque_banco?: string; cheque_numero?: string; cheque_fecha_pago?: string; cheque_tercero_id?: string }

const MEDIO_LABEL = (v: any) => v.cheque_origen === "tercero" ? "Cheque de terceros" : v.cheque_origen === "propio" ? (v.medio === "echeck" ? "E-cheq propio" : "Cheque propio") : v.medio === "efectivo" ? "Efectivo" : v.medio === "transferencia" ? "Transferencia" : v.medio;

export const useOrdenesPago = (desde?: string, hasta?: string) =>
  useQuery({
    queryKey: ["contab_ordenes_pago", desde, hasta],
    queryFn: async () => {
      let q = (supabase as any).from("contab_pagos")
        .select("*, tercero:contab_terceros(razon_social, cuit, domicilio), cuenta_debe:contab_plan_cuentas!contab_pagos_cuenta_debe_id_fkey(codigo,nombre), obra:obras(nombre), valores:contab_pago_valores!contab_pago_valores_pago_id_fkey(*, cuenta:contab_plan_cuentas(codigo,nombre)), aplicaciones:contab_pago_aplicaciones(importe, comprobante:contab_comprobantes(tipo,letra,punto_venta,numero,fecha,total))")
        .eq("es_cobro", false).order("fecha", { ascending: false }).order("numero_op", { ascending: false });
      if (desde) q = q.gte("fecha", desde);
      if (hasta) q = q.lte("fecha", hasta);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

const netoOP = (p: any) => Number(p.monto) - Number(p.ret_iibb || 0) - Number(p.ret_ganancias || 0) - Number(p.ret_iva || 0);

async function descargarPDF(p: any) {
  const { generateOrdenPagoPDF } = await import("@/utils/generateOrdenPagoPDF");
  await generateOrdenPagoPDF(p);
}

// ============================ ORDEN DE PAGO (LISTADO) ============================
export function EgresosTab({ modo = "op", abrirAlta }: { modo?: "op" | "planilla" | "informe"; abrirAlta?: boolean }) {
  if (modo === "planilla") return <PlanillaDiaria />;
  if (modo === "informe") return <InformeEgresos />;
  return <ListadoOP abrirAlta={abrirAlta} />;
}

function ListadoOP({ abrirAlta }: { abrirAlta?: boolean }) {
  const [open, setOpen] = useState(!!abrirAlta);
  const [buscar, setBuscar] = useState("");
  const { data = [], isLoading } = useOrdenesPago();
  const filas = useMemo(() => {
    const t = buscar.trim().toLowerCase();
    return t ? data.filter((p) => `${p.numero_op ?? ""} ${p.tercero?.razon_social ?? ""} ${p.concepto ?? ""}`.toLowerCase().includes(t)) : data;
  }, [data, buscar]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input className="max-w-xs" placeholder="Buscar por N° O.P., proveedor o concepto" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <div className="flex-1" />
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" />Nueva orden de pago</Button>
      </div>
      <Card><CardContent className="p-0"><div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr>
            <th className="px-3 py-2">O.P. N°</th><th className="px-3 py-2">Fecha</th><th className="px-3 py-2">Proveedor / concepto</th>
            <th className="px-3 py-2">Facturas</th><th className="px-3 py-2">Medios</th>
            <th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2 text-right">Retenciones</th><th className="px-3 py-2 text-right">Neto pagado</th><th></th>
          </tr></thead>
          <tbody>
            {isLoading && <tr><td colSpan={9} className="px-3 py-6 text-center text-muted-foreground">Cargando…</td></tr>}
            {!isLoading && filas.length === 0 && <tr><td colSpan={9} className="px-3 py-6 text-center text-muted-foreground">Sin órdenes de pago</td></tr>}
            {filas.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-3 py-2 font-mono">{p.numero_op ?? "—"}</td>
                <td className="px-3 py-2">{fmtDate(p.fecha)}</td>
                <td className="px-3 py-2">{p.tercero?.razon_social ?? p.concepto ?? p.cuenta_debe?.nombre ?? "—"}{p.tipo_op === "comun" && <span className="ml-1 text-xs text-muted-foreground">(común)</span>}</td>
                <td className="px-3 py-2 text-xs font-mono">{(p.aplicaciones ?? []).map((a: any) => nroCbte(a.comprobante)).join(", ") || "—"}</td>
                <td className="px-3 py-2 text-xs">{[...new Set((p.valores ?? []).map(MEDIO_LABEL))].join(", ") || p.medio}</td>
                <td className="px-3 py-2 text-right tabular-nums">{fmt(p.monto)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{fmt(Number(p.ret_iibb || 0) + Number(p.ret_ganancias || 0) + Number(p.ret_iva || 0))}</td>
                <td className="px-3 py-2 text-right tabular-nums font-semibold">{fmt(netoOP(p))}</td>
                <td className="px-3 py-2 text-right"><Button size="icon" variant="ghost" title="Descargar PDF" onClick={() => descargarPDF(p)}><FileDown className="w-4 h-4" /></Button></td>
              </tr>
            ))}
          </tbody>
          {filas.length > 0 && <tfoot className="border-t bg-muted/30 font-semibold"><tr>
            <td colSpan={5} className="px-3 py-2">{filas.length} órdenes</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(filas.reduce((s, p) => s + Number(p.monto), 0))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(filas.reduce((s, p) => s + Number(p.monto) - netoOP(p), 0))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(filas.reduce((s, p) => s + netoOP(p), 0))}</td><td />
          </tr></tfoot>}
        </table>
      </div></CardContent></Card>
      {open && <OrdenPagoDialog onClose={() => setOpen(false)} />}
    </div>
  );
}

// ============================ FORMULARIO ============================
function OrdenPagoDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { data: terceros = [] } = useContabTerceros();
  const { data: cuentas = [] } = useContabPlanCuentas();
  const { data: cheques = [] } = useChequesRecibidos();
  const { obras = [] } = useObras();
  const { maquinarias: maquinas = [] } = useMaquinarias();

  const [tipoOp, setTipoOp] = useState<"proveedor" | "comun">("proveedor");
  const [fecha, setFecha] = useState(hoy());
  const [tercero, setTercero] = useState("");
  const [cuentaDebe, setCuentaDebe] = useState("");
  const [importeComun, setImporteComun] = useState(0);
  const [concepto, setConcepto] = useState("");
  const [aplic, setAplic] = useState<Record<string, number>>({});
  const [ret, setRet] = useState({ iibb: 0, ganancias: 0, iva: 0 });
  const [valores, setValores] = useState<FilaValor[]>([{ tipo: "transferencia", moneda: "ARS", importe_moneda: 0, cotizacion: 1 }]);
  const [obs, setObs] = useState("");
  const [obra, setObra] = useState("");
  const [maq, setMaq] = useState("");
  const [pdf, setPdf] = useState(true);

  const proveedores = terceros.filter((t: any) => t.tipo !== "cliente");
  const terceroSel: any = terceros.find((t: any) => t.id === tercero);
  const disponibles = cuentas.filter((c: any) => c.activa !== false && c.imputable !== false && esCuentaDisponibilidad(c.codigo));
  const imputables = cuentas.filter((c: any) => c.activa !== false && c.imputable !== false);
  const enCartera = cheques.filter((c: any) => c.cheque_estado === "en_cartera");

  const { data: pendientes = [], isFetching } = useQuery({
    queryKey: ["contab_op_pendientes", tercero],
    enabled: tipoOp === "proveedor" && !!tercero,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("contab_op_pendientes", { _tercero_id: tercero });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const total = tipoOp === "proveedor" ? Object.values(aplic).reduce((s, n) => s + (Number(n) || 0), 0) : Number(importeComun) || 0;
  const neto = netoAPagar(total, ret);
  const vs = valores.map((v) => ({ ...v, importe_moneda: Number(v.importe_moneda) || 0, cotizacion: Number(v.cotizacion) || 0 }));
  const sumValores = totalValores(vs);
  const errAplic = tipoOp === "proveedor" ? Object.entries(aplic).map(([id, imp]) => errorAplicacion(imp, Number(pendientes.find((p) => p.id === id)?.saldo ?? 0))).find(Boolean) : null;
  const err = errAplic ?? errorOrdenPago(total, ret, vs);

  const setValor = (i: number, patch: Partial<FilaValor>) => setValores((arr) => arr.map((v, j) => j === i ? { ...v, ...patch } : v));
  const usados = new Set(valores.map((v) => v.cheque_tercero_id).filter(Boolean));

  const save = useMutation({
    mutationFn: async () => {
      const cabecera = {
        tipo_op: tipoOp, fecha, tercero_id: tipoOp === "proveedor" ? tercero : (tercero || null),
        cuenta_debe_id: tipoOp === "comun" ? cuentaDebe : null, importe: tipoOp === "comun" ? importeComun : null,
        concepto: concepto || null, observaciones: obs || null, obra_id: obra || null, maquinaria_id: maq || null,
        ret_iibb: ret.iibb, ret_ganancias: ret.ganancias, ret_iva: ret.iva,
      };
      const aplicaciones = tipoOp === "proveedor" ? Object.entries(aplic).filter(([, n]) => n > 0).map(([comprobante_id, importe]) => ({ comprobante_id, importe })) : [];
      const vals = vs.map((v) => {
        const src: any = v.tipo === "cheque_tercero" ? cheques.find((c: any) => c.id === v.cheque_tercero_id) : null;
        return {
          medio: v.tipo === "efectivo" ? "efectivo" : v.tipo === "transferencia" ? "transferencia" : v.tipo === "echeq_propio" ? "echeck" : src ? src.medio : "cheque",
          cheque_origen: v.tipo === "cheque_propio" || v.tipo === "echeq_propio" ? "propio" : v.tipo === "cheque_tercero" ? "tercero" : null,
          moneda: v.tipo === "cheque_tercero" ? "ARS" : v.moneda, importe_moneda: v.importe_moneda, cotizacion: v.moneda === "ARS" ? 1 : v.cotizacion,
          cuenta_id: v.cuenta_id || null, referencia: v.referencia || null, cheque_banco: v.cheque_banco || null,
          cheque_numero: v.cheque_numero || null, cheque_fecha_pago: v.cheque_fecha_pago || null, cheque_tercero_id: v.cheque_tercero_id || null,
        };
      });
      const { data, error } = await (supabase as any).rpc("contab_guardar_orden_pago", { p_cabecera: cabecera, p_aplicaciones: aplicaciones, p_valores: vals });
      if (error) throw error;
      return data as string;
    },
    onSuccess: async (id) => {
      ["contab_ordenes_pago", "contab_pagos", "contab_cheques", "contab_comprobantes", "contab_asientos", "contab_op_pendientes"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast.success("Orden de pago registrada");
      if (pdf) {
        const { data } = await (supabase as any).from("contab_pagos")
          .select("*, tercero:contab_terceros(razon_social, cuit, domicilio), cuenta_debe:contab_plan_cuentas!contab_pagos_cuenta_debe_id_fkey(codigo,nombre), obra:obras(nombre), valores:contab_pago_valores!contab_pago_valores_pago_id_fkey(*, cuenta:contab_plan_cuentas(codigo,nombre)), aplicaciones:contab_pago_aplicaciones(importe, comprobante:contab_comprobantes(tipo,letra,punto_venta,numero,fecha,total))")
          .eq("id", id).maybeSingle();
        if (data) descargarPDF(data).catch(() => toast.error("No se pudo generar el PDF"));
      }
      onClose();
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Nueva orden de pago</DialogTitle></DialogHeader>

        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <Label>Tipo de O.P.</Label>
            <div className="mt-2 flex gap-4 text-sm">
              {(["proveedor", "comun"] as const).map((t) => (
                <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" checked={tipoOp === t} onChange={() => { setTipoOp(t); setAplic({}); }} />{t === "proveedor" ? "Proveedor" : "Común"}
                </label>
              ))}
            </div>
          </div>
          <div><Label>Fecha</Label><Input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
          <div className="md:col-span-2">
            <Label>Proveedor{tipoOp === "comun" && " (opcional)"}</Label>
            <Select value={tercero || "_"} onValueChange={(v) => { setTercero(v === "_" ? "" : v); setAplic({}); }}>
              <SelectTrigger><SelectValue placeholder="Buscar por nombre o CUIT" /></SelectTrigger>
              <SelectContent>
                {tipoOp === "comun" && <SelectItem value="_">— sin proveedor —</SelectItem>}
                {proveedores.map((t: any) => <SelectItem key={t.id} value={t.id} searchValue={`${t.razon_social} ${t.cuit ?? ""}`}>{t.razon_social}{t.cuit ? ` · ${t.cuit}` : ""}</SelectItem>)}
              </SelectContent>
            </Select>
            {terceroSel && <p className="mt-1 text-xs text-muted-foreground">CUIT {terceroSel.cuit ?? "—"}{terceroSel.domicilio ? ` · ${terceroSel.domicilio}` : ""}</p>}
          </div>
        </div>

        {/* DEBE */}
        <section className="rounded-md border">
          <div className="border-b bg-muted/40 px-3 py-1.5 text-sm font-semibold">Qué se paga</div>
          {tipoOp === "proveedor" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr>
                  <th className="px-3 py-1.5 w-8"></th><th className="px-3 py-1.5">Comprobante</th><th className="px-3 py-1.5">Fecha</th>
                  <th className="px-3 py-1.5 text-right">Total</th><th className="px-3 py-1.5 text-right">Saldo</th><th className="px-3 py-1.5 text-right w-44">A cancelar</th>
                </tr></thead>
                <tbody>
                  {!tercero && <tr><td colSpan={6} className="px-3 py-4 text-center text-muted-foreground">Elegí un proveedor para ver sus facturas pendientes</td></tr>}
                  {tercero && isFetching && <tr><td colSpan={6} className="px-3 py-4 text-center text-muted-foreground">Buscando facturas…</td></tr>}
                  {tercero && !isFetching && pendientes.length === 0 && <tr><td colSpan={6} className="px-3 py-4 text-center text-muted-foreground">Este proveedor no tiene facturas confirmadas pendientes de pago</td></tr>}
                  {pendientes.map((c) => {
                    const sel = c.id in aplic;
                    return (
                      <tr key={c.id} className="border-t">
                        <td className="px-3 py-1.5"><Checkbox checked={sel} onCheckedChange={(v) => setAplic((a) => { const n = { ...a }; if (v) n[c.id] = Number(c.saldo); else delete n[c.id]; return n; })} /></td>
                        <td className="px-3 py-1.5 font-mono text-xs">{nroCbte(c)}</td>
                        <td className="px-3 py-1.5">{fmtDate(c.fecha)}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums">{fmt(c.total)}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums">{fmt(c.saldo)}</td>
                        <td className="px-3 py-1.5 text-right">{sel && <Input type="number" step="0.01" className="h-8 text-right" value={aplic[c.id]} onChange={(e) => setAplic((a) => ({ ...a, [c.id]: Number(e.target.value) }))} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-3 p-3 md:grid-cols-3">
              <div className="md:col-span-2">
                <Label>Cuenta del gasto</Label>
                <Select value={cuentaDebe} onValueChange={setCuentaDebe}>
                  <SelectTrigger><SelectValue placeholder="Elegir cuenta" /></SelectTrigger>
                  <SelectContent>{imputables.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.codigo} · {c.nombre}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Importe</Label><Input type="number" step="0.01" value={importeComun || ""} onChange={(e) => setImporteComun(Number(e.target.value))} /></div>
              <div className="md:col-span-3"><Label>Concepto</Label><Input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Ej.: pago de servicio, anticipo…" /></div>
            </div>
          )}
          <div className="flex justify-end gap-2 border-t px-3 py-1.5 text-sm"><span className="text-muted-foreground">Total a cancelar:</span><span className="font-semibold tabular-nums">{fmt(total)}</span></div>
        </section>

        {/* HABER */}
        <section className="rounded-md border">
          <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-1.5 text-sm font-semibold">
            <span>Con qué se paga</span>
            <Button size="sm" variant="outline" onClick={() => setValores((a) => [...a, { tipo: a.at(-1)?.tipo === "cheque_tercero" ? "cheque_tercero" : "cheque_propio", moneda: "ARS", importe_moneda: Math.max(0, neto - sumValores), cotizacion: 1 }])}><Plus className="w-4 h-4 mr-1" />Agregar valor</Button>
          </div>
          <div className="space-y-2 p-3">
            {valores.map((v, i) => (
              <div key={i} className="grid items-end gap-2 rounded border p-2 md:grid-cols-12">
                <div className="md:col-span-3"><Label className="text-xs">Medio</Label>
                  <Select value={v.tipo} onValueChange={(t) => setValor(i, { tipo: t as TipoValor, cheque_tercero_id: undefined, moneda: "ARS" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{TIPOS_VALOR.map((t) => <SelectItem key={t.v} value={t.v}>{t.l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {v.tipo === "cheque_tercero" ? (
                  <div className="md:col-span-6"><Label className="text-xs">Cheque en cartera</Label>
                    <Select value={v.cheque_tercero_id ?? ""} onValueChange={(id) => { const c: any = enCartera.find((x: any) => x.id === id); setValor(i, { cheque_tercero_id: id, importe_moneda: Number(c?.importe ?? 0) }); }}>
                      <SelectTrigger><SelectValue placeholder="Buscar cheque" /></SelectTrigger>
                      <SelectContent>{enCartera.filter((c: any) => c.id === v.cheque_tercero_id || !usados.has(c.id)).map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{`Nº ${c.cheque_numero ?? "—"} · ${c.cheque_banco ?? ""} · vto ${fmtDate(c.cheque_fecha_pago)} · ${fmt(c.importe)} · ${c.pago?.tercero?.razon_social ?? ""}`}</SelectItem>
                      ))}</SelectContent>
                    </Select>
                  </div>
                ) : (
                  <>
                    <div className="md:col-span-3"><Label className="text-xs">{v.tipo === "efectivo" ? "Caja" : "Banco"}</Label>
                      <Select value={v.cuenta_id || "_"} onValueChange={(c) => setValor(i, { cuenta_id: c === "_" ? undefined : c })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="_">Automática</SelectItem>
                          {disponibles.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.codigo} · {c.nombre}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    {(v.tipo === "cheque_propio" || v.tipo === "echeq_propio") ? (
                      <>
                        <div className="md:col-span-2"><Label className="text-xs">N° cheque</Label><Input value={v.cheque_numero ?? ""} onChange={(e) => setValor(i, { cheque_numero: e.target.value })} /></div>
                        <div className="md:col-span-1"><Label className="text-xs">Vto.</Label><Input type="date" className="px-1" value={v.cheque_fecha_pago ?? ""} onChange={(e) => setValor(i, { cheque_fecha_pago: e.target.value })} /></div>
                      </>
                    ) : (
                      <>
                        <div className="md:col-span-1"><Label className="text-xs">Moneda</Label>
                          <Select value={v.moneda} onValueChange={(m) => setValor(i, { moneda: m as any })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="ARS">$</SelectItem><SelectItem value="USD">US$</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="md:col-span-2">{v.moneda === "USD"
                          ? <><Label className="text-xs">Cotización</Label><Input type="number" value={v.cotizacion || ""} onChange={(e) => setValor(i, { cotizacion: Number(e.target.value) })} /></>
                          : <><Label className="text-xs">Referencia</Label><Input value={v.referencia ?? ""} onChange={(e) => setValor(i, { referencia: e.target.value })} placeholder="N° operación" /></>}
                        </div>
                      </>
                    )}
                  </>
                )}
                <div className="md:col-span-2"><Label className="text-xs">Importe{v.moneda === "USD" ? " US$" : ""}</Label>
                  <Input type="number" step="0.01" className="text-right" disabled={v.tipo === "cheque_tercero"} value={v.importe_moneda || ""} onChange={(e) => setValor(i, { importe_moneda: Number(e.target.value) })} />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <Button size="icon" variant="ghost" disabled={valores.length === 1} onClick={() => setValores((a) => a.filter((_, j) => j !== i))}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2 grid gap-3 md:grid-cols-2">
            <div><Label>Obra (opcional)</Label>
              <Select value={obra || "_"} onValueChange={(v) => setObra(v === "_" ? "" : v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="_">—</SelectItem>{obras.map((o: any) => { const op = opcionObra(o); return <SelectItem key={o.id} value={o.id} searchValue={op.searchValue}>{op.label}</SelectItem>; })}</SelectContent>
              </Select>
            </div>
            <div><Label>Máquina (opcional)</Label>
              <Select value={maq || "_"} onValueChange={(v) => setMaq(v === "_" ? "" : v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="_">—</SelectItem>{maquinas.map((m: any) => { const op = opcionMaquina(m); return <SelectItem key={m.id} value={m.id} searchValue={op.searchValue}>{op.label}</SelectItem>; })}</SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2"><Label>Observaciones</Label><Textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} /></div>
          </div>
          <div className="space-y-1.5 rounded-md border p-3 text-sm">
            <div className="flex justify-between"><span>Total comprobantes</span><span className="tabular-nums">{fmt(total)}</span></div>
            {([["iibb", "Ret. IIBB"], ["ganancias", "Ret. Ganancias"], ["iva", "Ret. IVA"]] as const).map(([k, l]) => (
              <div key={k} className="flex items-center justify-between gap-2"><span>{l}</span>
                <Input type="number" step="0.01" className="h-8 w-32 text-right" value={ret[k] || ""} onChange={(e) => setRet((r) => ({ ...r, [k]: Number(e.target.value) }))} />
              </div>
            ))}
            <div className="flex justify-between border-t pt-1.5 font-semibold"><span>Neto a pagar</span><span className="tabular-nums">{fmt(neto)}</span></div>
            <div className={`flex justify-between ${Math.abs(sumValores - neto) > 0.01 ? "text-destructive" : "text-muted-foreground"}`}><span>Valores cargados</span><span className="tabular-nums">{fmt(sumValores)}</span></div>
          </div>
        </div>

        <DialogFooter className="items-center gap-3">
          {err && <p className="mr-auto text-sm text-destructive">{err}</p>}
          <label className="flex items-center gap-1.5 text-sm"><Checkbox checked={pdf} onCheckedChange={(v) => setPdf(!!v)} />Descargar PDF al guardar</label>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button disabled={!!err || save.isPending || (tipoOp === "comun" && !cuentaDebe) || (tipoOp === "proveedor" && !tercero) || vs.some((v) => v.tipo === "cheque_tercero" && !v.cheque_tercero_id)} onClick={() => save.mutate()}>
            {save.isPending ? "Guardando…" : "Guardar orden de pago"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================ PLANILLA DIARIA ============================
function PlanillaDiaria() {
  const [desde, setDesde] = useState(hoy());
  const [hasta, setHasta] = useState(hoy());
  const { data = [], isLoading } = useOrdenesPago(desde, hasta);
  const lineas = useMemo(() => data.flatMap((p) => (p.valores ?? []).map((v: any) => ({ p, v, grupo: grupoValor(v) }))), [data]);
  const grupos = useMemo(() => {
    const m = new Map<string, typeof lineas>();
    lineas.forEach((l) => m.set(l.grupo, [...(m.get(l.grupo) ?? []), l]));
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [lineas]);
  const retenciones = data.reduce((s, p) => s + Number(p.monto) - netoOP(p), 0);
  const total = lineas.reduce((s, l) => s + Number(l.v.importe), 0);

  const exportar = () => {
    const rows = lineas.map(({ p, v, grupo }) => ({ Fecha: fmtDate(p.fecha), "O.P.": p.numero_op, Proveedor: p.tercero?.razon_social ?? p.concepto ?? "", Grupo: grupo, Medio: MEDIO_LABEL(v), "N° cheque": v.cheque_numero ?? "", Vto: fmtDate(v.cheque_fecha_pago), Importe: Number(v.importe) }));
    const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Planilla");
    XLSX.writeFile(wb, `planilla_egresos_${desde}_${hasta}.xlsx`);
  };
  const pdf = async () => { const { generatePlanillaEgresosPDF } = await import("@/utils/generateOrdenPagoPDF"); generatePlanillaEgresosPDF(desde, hasta, grupos.map(([g, ls]) => ({ grupo: g, filas: ls.map(({ p, v }) => [fmtDate(p.fecha), String(p.numero_op ?? ""), p.tercero?.razon_social ?? p.concepto ?? "", MEDIO_LABEL(v) + (v.cheque_numero ? ` Nº ${v.cheque_numero}` : ""), Number(v.importe)]) })), retenciones); };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <div><Label>Desde</Label><Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
        <div><Label>Hasta</Label><Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="flex-1" />
        <Button variant="outline" onClick={exportar} disabled={!lineas.length}><FileSpreadsheet className="w-4 h-4 mr-2" />Excel</Button>
        <Button variant="outline" onClick={pdf} disabled={!lineas.length}><FileDown className="w-4 h-4 mr-2" />PDF</Button>
      </div>
      {isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
      {!isLoading && grupos.length === 0 && <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">No hay egresos en estas fechas</CardContent></Card>}
      {grupos.map(([g, ls]) => (
        <Card key={g}><CardContent className="p-0">
          <div className="flex justify-between border-b bg-muted/40 px-3 py-1.5 text-sm font-semibold"><span>{g}</span><span className="tabular-nums">{fmt(ls.reduce((s, l) => s + Number(l.v.importe), 0))}</span></div>
          <table className="w-full text-sm"><tbody>
            {ls.map(({ p, v }) => (
              <tr key={v.id} className="border-t first:border-t-0">
                <td className="px-3 py-1.5 w-24">{fmtDate(p.fecha)}</td><td className="px-3 py-1.5 w-20 font-mono">O.P. {p.numero_op}</td>
                <td className="px-3 py-1.5">{p.tercero?.razon_social ?? p.concepto ?? "—"}</td>
                <td className="px-3 py-1.5 text-xs">{MEDIO_LABEL(v)}{v.cheque_numero ? ` Nº ${v.cheque_numero}` : ""}{v.cheque_fecha_pago ? ` · vto ${fmtDate(v.cheque_fecha_pago)}` : ""}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{fmt(v.importe)}</td>
              </tr>
            ))}
          </tbody></table>
        </CardContent></Card>
      ))}
      {grupos.length > 0 && <div className="flex justify-end gap-6 rounded-md border px-3 py-2 text-sm">
        <span>Retenciones practicadas: <b className="tabular-nums">{fmt(retenciones)}</b></span>
        <span>Total egresado: <b className="tabular-nums">{fmt(total)}</b></span>
      </div>}
    </div>
  );
}

// ============================ INFORME DE EGRESOS ============================
function InformeEgresos() {
  const d = new Date();
  const [desde, setDesde] = useState(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
  const [hasta, setHasta] = useState(hoy());
  const [prov, setProv] = useState("");
  const [medio, setMedio] = useState("");
  const [obra, setObra] = useState("");
  const { data = [], isLoading } = useOrdenesPago(desde, hasta);
  const { obras = [] } = useObras();
  const provs = useMemo(() => [...new Map(data.filter((p) => p.tercero_id).map((p) => [p.tercero_id, p.tercero?.razon_social ?? ""])).entries()], [data]);
  const filas = data.filter((p) => (!prov || p.tercero_id === prov) && (!obra || p.obra_id === obra) && (!medio || (p.valores ?? []).some((v: any) => MEDIO_LABEL(v) === medio)));
  const tot = (f: (p: any) => number) => filas.reduce((s, p) => s + f(p), 0);
  const exportar = () => {
    const rows = filas.map((p) => ({ "O.P.": p.numero_op, Fecha: fmtDate(p.fecha), Proveedor: p.tercero?.razon_social ?? p.concepto ?? "", Facturas: (p.aplicaciones ?? []).map((a: any) => nroCbte(a.comprobante)).join(", "), Obra: p.obra?.nombre ?? "", Medios: [...new Set((p.valores ?? []).map(MEDIO_LABEL))].join(", "), Total: Number(p.monto), "Ret. IIBB": Number(p.ret_iibb || 0), "Ret. Ganancias": Number(p.ret_ganancias || 0), "Ret. IVA": Number(p.ret_iva || 0), Neto: netoOP(p) }));
    const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Egresos");
    XLSX.writeFile(wb, `informe_egresos_${desde}_${hasta}.xlsx`);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <div><Label>Desde</Label><Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
        <div><Label>Hasta</Label><Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></div>
        <div className="w-56"><Label>Proveedor</Label>
          <Select value={prov || "_"} onValueChange={(v) => setProv(v === "_" ? "" : v)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="_">Todos</SelectItem>{provs.map(([id, n]) => <SelectItem key={id} value={id}>{n}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="w-48"><Label>Medio</Label>
          <Select value={medio || "_"} onValueChange={(v) => setMedio(v === "_" ? "" : v)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="_">Todos</SelectItem>{["Efectivo", "Transferencia", "Cheque propio", "E-cheq propio", "Cheque de terceros"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select>
        </div>
        <div className="w-56"><Label>Obra</Label>
          <Select value={obra || "_"} onValueChange={(v) => setObra(v === "_" ? "" : v)}><SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="_">Todas</SelectItem>{obras.map((o: any) => { const op = opcionObra(o); return <SelectItem key={o.id} value={o.id} searchValue={op.searchValue}>{op.label}</SelectItem>; })}</SelectContent></Select>
        </div>
        <div className="flex-1" />
        <Button variant="outline" onClick={exportar} disabled={!filas.length}><FileSpreadsheet className="w-4 h-4 mr-2" />Excel</Button>
      </div>
      <Card><CardContent className="p-0"><div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr>
            <th className="px-3 py-2">O.P.</th><th className="px-3 py-2">Fecha</th><th className="px-3 py-2">Proveedor / concepto</th><th className="px-3 py-2">Obra</th><th className="px-3 py-2">Medios</th>
            <th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2 text-right">Ret. IIBB</th><th className="px-3 py-2 text-right">Ret. Gcias.</th><th className="px-3 py-2 text-right">Ret. IVA</th><th className="px-3 py-2 text-right">Neto</th>
          </tr></thead>
          <tbody>
            {isLoading && <tr><td colSpan={10} className="px-3 py-6 text-center text-muted-foreground">Cargando…</td></tr>}
            {!isLoading && filas.length === 0 && <tr><td colSpan={10} className="px-3 py-6 text-center text-muted-foreground">Sin egresos para estos filtros</td></tr>}
            {filas.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-3 py-1.5 font-mono">{p.numero_op ?? "—"}</td><td className="px-3 py-1.5">{fmtDate(p.fecha)}</td>
                <td className="px-3 py-1.5">{p.tercero?.razon_social ?? p.concepto ?? "—"}</td><td className="px-3 py-1.5">{p.obra?.nombre ?? "—"}</td>
                <td className="px-3 py-1.5 text-xs">{[...new Set((p.valores ?? []).map(MEDIO_LABEL))].join(", ") || p.medio}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{fmt(p.monto)}</td><td className="px-3 py-1.5 text-right tabular-nums">{fmt(p.ret_iibb)}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{fmt(p.ret_ganancias)}</td><td className="px-3 py-1.5 text-right tabular-nums">{fmt(p.ret_iva)}</td>
                <td className="px-3 py-1.5 text-right tabular-nums font-semibold">{fmt(netoOP(p))}</td>
              </tr>
            ))}
          </tbody>
          {filas.length > 0 && <tfoot className="border-t bg-muted/30 font-semibold"><tr>
            <td colSpan={5} className="px-3 py-2">{filas.length} órdenes</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(tot((p) => Number(p.monto)))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(tot((p) => Number(p.ret_iibb || 0)))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(tot((p) => Number(p.ret_ganancias || 0)))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(tot((p) => Number(p.ret_iva || 0)))}</td>
            <td className="px-3 py-2 text-right tabular-nums">{fmt(tot(netoOP))}</td>
          </tr></tfoot>}
        </table>
      </div></CardContent></Card>
    </div>
  );
}

export { importeValor };
