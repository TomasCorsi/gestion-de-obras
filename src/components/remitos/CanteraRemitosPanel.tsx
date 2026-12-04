import { useCallback, useDeferredValue, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useObras } from "@/hooks/useObras";
import { useMaquinarias } from "@/hooks/useMaquinarias";
import { useClientes } from "@/hooks/useClientes";
import { useUrlState } from "@/hooks/useUrlState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CanteraRemitosGrid, canteraFilterValue, type CanteraGridRow } from "@/components/remitos/CanteraRemitosGrid";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { DollarSign, Download, Loader2, Package, Plus, Receipt, Search, Truck } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { MultiSelectFilter } from "@/components/shared/MultiSelectFilter";
import { RemitosControlBar } from "@/components/remitos/RemitosControlBar";
import { SectorObraField } from "@/components/remitos/SectorObraField";
import { RemitoFotoField } from "@/components/remitos/RemitoFoto";
import { MaterialCombo, Pick, useCatalogo, useChoferes, type Material } from "@/components/remitos/MaterialesRemitosPanel";
import { advertenciaGuardado, AlertaRemito, EstadoLiquidacion, idsFiltrados, sinObra, sinPrecio } from "@/lib/remitosControl";
import { normalizarMaterial } from "@/lib/materiales";
import { importesCantera, modoTransporteCantera, nombreTipoTransporteCantera, nombreTransporteCantera, TRANSPORTES_CANTERA } from "@/lib/remitosCantera";
import { SectionTitle, TIPO_TRANSPORTE_OPTIONS } from "@/components/remitos/RemitoQuickFormDialog";
import { Combobox } from "@/components/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Row = Record<string, any>;
const sb = supabase as any;
const ORIGEN = "Cantera San Vicente";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const num = (v: any) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? 0 : n; };
const money = (n: number) => `$${n.toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
const empty = () => ({ fecha: today(), numero_remito: "", cliente_id: "", obra_destino_id: "", hasta: "", material_id: "", sector_obra: "", cantidad: "", cantidad_uni: "", precio_material: "", precio_flete: "", transporte: "cliente", transporte_tercero: "", tipo_transporte: "", patente_tercero: "", forma_pago: "", camion_id: "", chofer_id: "", cantidad_viajes: "1", observaciones: "", foto_url: "" });

export function CanteraRemitosPanel() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { obras } = useObras();
  const { maquinarias } = useMaquinarias();
  const { clientes } = useClientes();
  const { data: personal } = useChoferes();
  const { data: catalogo = [] } = useCatalogo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Row>(empty());
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useUrlState<string>({ key: "can_q", defaultValue: "" });
  const [desde, setDesde] = useUrlState<string>({ key: "can_desde", defaultValue: "" });
  const [hasta, setHasta] = useUrlState<string>({ key: "can_hasta", defaultValue: "" });
  const [colRaw, setColRaw] = useUrlState<string>({ key: "can_cols", defaultValue: "" });
  const columnFilters = useMemo<Record<string, Set<string>>>(() => {
    try { const o = colRaw ? JSON.parse(colRaw) : {}; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new Set(v as string[])])); } catch { return {}; }
  }, [colRaw]);
  const setColumnFilters: Dispatch<SetStateAction<Record<string, Set<string>>>> = (u) => {
    const next = typeof u === "function" ? u(columnFilters) : u;
    const o = Object.fromEntries(Object.entries(next).filter(([, v]) => v && v.size > 0).map(([k, v]) => [k, [...v]]));
    setColRaw(Object.keys(o).length ? JSON.stringify(o) : "");
  };
  const toggleColumnFilter = (col: string, val: string) => setColumnFilters((prev) => { const s = new Set(prev[col] || []); s.has(val) ? s.delete(val) : s.add(val); return { ...prev, [col]: s }; });
  const clearColumnFilter = (col: string) => setColumnFilters((prev) => { const n = { ...prev }; delete n[col]; return n; });
  const [estadoLiq, setEstadoLiq] = useUrlState<string>({ key: "can_liq", defaultValue: "" });
  const [alerta, setAlerta] = useUrlState<string>({ key: "can_alerta", defaultValue: "" });

  const { data: remitos = [], isLoading } = useQuery<Row[]>({
    queryKey: ["remitos_cantera"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const COLS = "id,fecha,numero_remito,cliente_id,obra_destino_id,hasta,material_id,sector_obra,cantidad,precio_material,precio_flete,transporte,transporte_tercero,camion_id,chofer_id,cantidad_viajes,observaciones,foto_url,liquidado,updated_at,forma_pago,patente_tercero";
      const { count, error: ce } = await sb.from("remitos_cantera").select("id", { count: "exact", head: true });
      if (ce) throw ce;
      const pages = Math.max(1, Math.ceil((count || 0) / 1000));
      const res = await Promise.all(Array.from({ length: pages }, (_, i) =>
        sb.from("remitos_cantera").select(COLS).order("fecha", { ascending: false }).order("id").range(i * 1000, i * 1000 + 999)));
      const all: Row[] = [];
      for (const { data, error } of res) { if (error) throw error; all.push(...(data || [])); }
      return all;
    },
  });

  const matName = useMemo(() => Object.fromEntries(catalogo.map((m) => [m.id, m.nombre])), [catalogo]) as Record<string, string>;
  const obraName = useMemo(() => Object.fromEntries((obras || []).map((o: any) => [o.id, o.nombre])), [obras]) as Record<string, string>;
  const ORIGEN_LABEL = (() => { const o: any = (obras || []).find((x: any) => x.nombre === ORIGEN); return o?.numero ? `${o.numero} - ${ORIGEN}` : ORIGEN; })();
  const obraCliente = useMemo(() => Object.fromEntries((obras || []).map((o: any) => [o.id, o.cliente_id || ""])), [obras]) as Record<string, string>;
  const clienteName = useMemo(() => Object.fromEntries((clientes || []).map((c: any) => [c.id, c.nombre])), [clientes]) as Record<string, string>;
  const maqName = useMemo(() => Object.fromEntries((maquinarias || []).map((m: any) => [m.id, [m.codigo, m.nombre].filter(Boolean).join(" - ")])), [maquinarias]) as Record<string, string>;
  const choferName = useMemo(() => Object.fromEntries((personal || []).map((p: any) => [p.id, `${p.apellido || ""} ${p.nombre || ""}`.trim()])), [personal]) as Record<string, string>;
  const clienteDe = (r: Row) => r.cliente_id || obraCliente[r.obra_destino_id] || "";

  const todas = useMemo(() => remitos.map((r) => {
    const imp = importesCantera(r);
    const d: Record<string, string | number> = {
      Fecha: formatDate(r.fecha),
      "N° Remito": r.numero_remito || "",
      Desde: ORIGEN_LABEL,
      Hasta: obraName[r.obra_destino_id] || r.hasta || "",
      Cliente: clienteName[clienteDe(r)] || "",
      Destino: obraName[r.obra_destino_id] || r.hasta || "",
      "Sector de obra": r.sector_obra || "",
      Material: matName[r.material_id] || "",
      "M³": Number(r.cantidad) || 0,
      "Precio material": Number(r.precio_material) || 0,
      "Precio flete": Number(r.precio_flete) || 0,
      "Material $": imp.material,
      "Flete $": imp.flete,
      Total: imp.total,
      Transporte: nombreTransporteCantera(r, maqName[r.camion_id]),
      Chofer: choferName[r.chofer_id] || "",
      Viajes: r.cantidad_viajes || "",
      "Patente tercero": r.patente_tercero || "",
      "Forma de pago": r.forma_pago || "",
      Observaciones: r.observaciones || "",
    };
    const ctl = { importe: imp.total, obra: String(d.Destino) };
    const transporte = nombreTipoTransporteCantera(r) || "Lo retira el cliente";
    const vehiculo = [maqName[r.camion_id], r.patente_tercero].filter(Boolean).join(" · ");
    return { r, d, alerta: sinPrecio(ctl) || sinObra(ctl), transporte, vehiculo, cli: clienteDe(r), txt: normalizarMaterial(Object.values(d).join(" ") + " " + vehiculo) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }).sort((a, b) => {
    const na = String(a.r.numero_remito || "").trim(), nb = String(b.r.numero_remito || "").trim();
    if (na && !nb) return -1;
    if (!na && nb) return 1;
    const c = nb.localeCompare(na, undefined, { numeric: true });
    return c || String(b.r.fecha || "").localeCompare(String(a.r.fecha || ""));
  }), [remitos, matName, obraName, clienteName, maqName, choferName, obraCliente]);

  const searchDiferido = useDeferredValue(search);
  const filasPre = useMemo(() => {
    const terms = normalizarMaterial(searchDiferido).split(" ").filter(Boolean);
    return todas.filter((x) => {
      const r = x.r;
      if (desde && r.fecha < desde) return false;
      if (hasta && r.fecha > hasta) return false;
      return terms.every((t) => x.txt.includes(t));
    });
  }, [todas, searchDiferido, desde, hasta]);
  const getUniqueValues = (col: string) => Array.from(new Set(filasPre.map((x) => canteraFilterValue(x as CanteraGridRow, col) || ""))).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
  const filasBase = useMemo(() => {
    const act = Object.entries(columnFilters).filter(([, v]) => v.size > 0);
    if (!act.length) return filasPre;
    return filasPre.filter((x) => act.every(([c, v]) => v.has(canteraFilterValue(x as CanteraGridRow, c) || "")));
  }, [filasPre, columnFilters]);

  const filasControl = useMemo(() => filasBase.map(({ r, d }) => ({ id: r.id, cliente: String(d.Cliente || ""), obra: String(d.Destino || ""), importe: Number(d.Total) || 0, liquidado: r.liquidado })), [filasBase]);
  const filas = useMemo(() => { const ok = idsFiltrados(filasControl, estadoLiq as EstadoLiquidacion, alerta as AlertaRemito); return filasBase.filter((x) => ok.has(x.r.id)); }, [filasBase, filasControl, estadoLiq, alerta]);
  const tot = filas.reduce((s, { d }) => ({ m3: s.m3 + Number(d["M³"]), mat: s.mat + Number(d["Material $"]), fl: s.fl + Number(d["Flete $"]), t: s.t + Number(d.Total) }), { m3: 0, mat: 0, fl: 0, t: 0 });
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  const openNew = () => { const h = empty() as Row; const tosca = catalogo.find((m) => m.nombre_normalizado === normalizarMaterial("Tosca")); if (tosca) h.material_id = tosca.id; setF(h); setEditId(null); setOpen(true); };
  const openEdit = useCallback((r: Row) => { const h = empty() as Row; Object.keys(h).forEach((k) => (h[k] = r[k] == null ? "" : String(r[k]))); const v = Math.max(1, Number(r.cantidad_viajes) || 1); h.cantidad_viajes = String(v); h.cantidad_uni = String(Math.round((Number(r.cantidad) || 0) / v * 100) / 100); h.tipo_transporte = nombreTipoTransporteCantera(r); setF(h); setEditId(r.id); setOpen(true); }, []);

  const crearMaterial = async (nombre: string) => {
    const { data, error } = await sb.from("materiales_catalogo").insert({ nombre, unidad_default: "M3", created_by: user?.id }).select("id,nombre,nombre_normalizado,unidad_default,activo").single();
    if (error) { toast.error(error.code === "23505" ? "Ese material ya existe en el catálogo" : error.message); return; }
    qc.setQueryData<Material[]>(["materiales_catalogo"], (old = []) => [...old, data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    set("material_id", data.id);
  };

  const viajesF = Math.max(0, parseInt(f.cantidad_viajes) || 0);
  const cantTotal = Math.round(viajesF * num(f.cantidad_uni) * 100) / 100;
  const imp = importesCantera({ cantidad: cantTotal, precio_material: num(f.precio_material), precio_flete: num(f.precio_flete) });

  const save = async () => {
    if (!f.fecha) return toast.error("La fecha es obligatoria");
    if (!f.material_id) return toast.error("Elegí el tipo de material");
    if (cantTotal <= 0) return toast.error("La cantidad total debe ser mayor a 0");
    const modo = modoTransporteCantera(f.tipo_transporte);
    const propio = modo === "propio";
    if (propio && !f.camion_id) return toast.error("Elegí la maquinaria (camión) que hizo el viaje");
    if (modo === "tercero" && !String(f.patente_tercero || "").trim() && !window.confirm("No cargaste la patente del transporte tercero. ¿Guardar igual?")) return;
    const aviso = advertenciaGuardado({ importe: imp.total, obra: f.obra_destino_id || f.hasta });
    if (aviso && !window.confirm(aviso)) return;
    const p: Row = {};
    Object.entries(f).forEach(([k, v]) => (p[k] = v === "" ? null : v));
    delete p.cantidad_uni; delete p.tipo_transporte;
    p.transporte = modo;
    p.cantidad = cantTotal; p.precio_material = num(f.precio_material); p.precio_flete = num(f.precio_flete);
    p.transporte_tercero = modo === "tercero" ? (f.tipo_transporte || "").trim() : null;
    p.cantidad_viajes = Math.max(1, viajesF);
    if (!propio) p.chofer_id = null;
    setSaving(true);
    try {
      let id = editId;
      if (id) {
        const { error } = await sb.from("remitos_cantera").update(p).eq("id", id);
        if (error) throw error;
      } else {
        const { data, error } = await sb.from("remitos_cantera").insert({ ...p, created_by: user?.id }).select("id").single();
        if (error) throw error;
        id = data.id;
      }
      // Viaje del camionero cuando el flete lo hace un camión propio
      const { data: viajePrev } = await sb.from("remitos").select("id").eq("remito_cantera_id", id).maybeSingle();
      if (propio) {
        const material = matName[p.material_id] || "Material";
        const destino = obraName[p.obra_destino_id] || p.hasta || null;
        const viaje = {
          remito_cantera_id: id,
          numero: p.numero_remito || `CAN-${String(id).slice(0, 8)}`,
          remito_tercero: p.numero_remito,
          fecha: p.fecha,
          obra_id: p.obra_destino_id,
          maquinaria_id: p.camion_id,
          tipo_transporte: "Calamina Sur",
          cantidad_viajes: p.cantidad_viajes,
          desde: ORIGEN,
          hasta: destino,
          cliente_cantera: clienteName[clienteDe(p)] || null,
          material,
          tipo_material: material,
          cantidad: p.cantidad,
          unidad: "M3",
          precio_unitario: 0,
          precio_total: 0,
          sector_obra: p.sector_obra,
          recibido_por: choferName[p.chofer_id] || "",
          firmado: false,
          observaciones: `Flete de remito cantera ${p.numero_remito || ""}`.trim(),
        };
        const { error: e } = viajePrev
          ? await sb.from("remitos").update(viaje).eq("id", viajePrev.id)
          : await sb.from("remitos").insert({ ...viaje, created_by: user?.id });
        if (e) throw new Error("El remito se guardó, pero no el viaje del camión: " + e.message);
      } else if (viajePrev) {
        await sb.from("remitos").delete().eq("id", viajePrev.id);
      }
      toast.success(editId ? "Remito actualizado" : propio ? "Remito y viaje del camión cargados" : "Remito cargado");
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["remitos_cantera"] });
      qc.invalidateQueries({ queryKey: ["remitos"] });
    } catch (e: any) {
      toast.error("No se pudo guardar: " + (e.message || e));
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!deleteId) return;
    const { error } = await sb.from("remitos_cantera").delete().eq("id", deleteId);
    if (error) toast.error("No se pudo eliminar");
    else { toast.success("Remito eliminado"); qc.invalidateQueries({ queryKey: ["remitos_cantera"] }); qc.invalidateQueries({ queryKey: ["remitos"] }); }
    setDeleteId(null);
  };

  const exportar = () => {
    const ws = XLSX.utils.json_to_sheet(filas.map((x) => x.d));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cantera");
    XLSX.writeFile(wb, `remitos_cantera_${today()}.xlsx`);
  };
  const exportarHistorico = () => {
    const ws = XLSX.utils.json_to_sheet([...todas].sort((a, b) => String(a.r.fecha || "").localeCompare(String(b.r.fecha || ""))).map((x) => x.d));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Histórico cantera");
    XLSX.writeFile(wb, `remitos_cantera_historico_${today()}.xlsx`);
  };
  const FILTROS_ARRIBA: [string, string][] = [["Cliente", "Cliente"], ["Destino", "Obra"], ["Material", "Material"], ["Sector de obra", "Sector"], ["transporte", "Transporte"], ["vehiculo", "Vehículo"]];

  const obraOpts = (obras || []).map((o: any) => ({ value: o.id, label: o.numero ? `${o.numero} - ${o.nombre}` : o.nombre }));
  const clienteOpts = (clientes || []).map((c: any) => ({ value: c.id, label: c.nombre, keywords: c.cuit || "" }));
  const matOpts = catalogo.map((m) => ({ value: m.id, label: m.nombre }));
  const camionOpts = (maquinarias || []).map((m) => ({
    value: m.id,
    label: [maqName[m.id], m.patente].filter(Boolean).join(" · "),
    searchValue: [m.codigo, m.nombre, m.patente, m.patente?.replace(/[\s-]/g, "")].filter(Boolean).join(" "),
  }));
  const hastaOpts = f.hasta && !f.obra_destino_id ? [...obraOpts, { value: f.hasta, label: f.hasta }] : obraOpts;
  const transporteOpts = Array.from(new Set([...TIPO_TRANSPORTE_OPTIONS, ...remitos.map((r) => r.transporte_tercero).filter(Boolean), f.tipo_transporte].filter(Boolean))).map((t) => ({ value: t, label: t }));
  const choferOpts = (personal || []).filter((p: any) => p.rol === "chofer" || p.id === f.chofer_id).map((p: any) => ({ value: p.id, label: `${p.apellido || ""} ${p.nombre || ""}`.trim() }));
  const hayFiltros = search || desde || hasta || colRaw;

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar" className="pl-8 h-9" />
          </div>
          <div className="space-y-1"><Label className="text-xs">Desde</Label><Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="h-9 w-40" /></div>
          <div className="space-y-1"><Label className="text-xs">Hasta</Label><Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="h-9 w-40" /></div>
          {FILTROS_ARRIBA.map(([col, t]) => (
            <MultiSelectFilter key={col} className="w-[200px]" allLabel={`${t} (todos)`} itemsLabel={t.toLowerCase()} placeholder="Buscar..."
              options={getUniqueValues(col).map((v) => ({ value: v, label: v || "(Vacío)" }))}
              selected={[...(columnFilters[col] || [])]}
              onChange={(vs) => setColumnFilters((prev) => ({ ...prev, [col]: new Set(vs) }))} />
          ))}
          {hayFiltros && <Button variant="ghost" size="sm" className="h-9" onClick={() => { setSearch(""); setDesde(""); setHasta(""); setColRaw(""); }}>Limpiar filtros</Button>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-industrial p-4 flex items-center justify-between"><div><p className="text-2xl font-bold text-foreground">{filas.length}</p><p className="text-sm text-muted-foreground">Total Remitos</p></div><Receipt className="w-8 h-8 text-primary" /></div>
          <div className="card-industrial p-4 flex items-center justify-between"><div><p className="text-2xl font-bold text-foreground">{filas.reduce((s, { r }) => s + (Number(r.cantidad_viajes) || 0), 0).toLocaleString("es-AR")}</p><p className="text-sm text-muted-foreground">Total Viajes</p></div><Truck className="w-8 h-8 text-success" /></div>
          <div className="card-industrial p-4 flex items-center justify-between"><div><p className="text-2xl font-bold text-foreground">{tot.m3.toLocaleString("es-AR")} <span className="text-sm text-muted-foreground">M3</span></p><p className="text-sm text-muted-foreground">Cantidad Total</p></div><Package className="w-8 h-8 text-warning" /></div>
          <div className="card-industrial p-4 flex items-center justify-between"><div><p className="text-2xl font-bold text-foreground">${tot.t.toLocaleString("es-AR")}</p><p className="text-sm text-muted-foreground">Precio Total</p></div><DollarSign className="w-8 h-8 text-muted-foreground" /></div>
        </div>
        <RemitosControlBar filas={filasControl} estado={estadoLiq as EstadoLiquidacion} onEstado={setEstadoLiq} alerta={alerta as AlertaRemito} onAlerta={setAlerta} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">{filas.length} remitos · {tot.m3.toLocaleString("es-AR")} m³ · Material {money(tot.mat)} · Flete {money(tot.fl)} · Total {money(tot.t)}</span>
          <div className="flex-1" />
          <Button variant="outline" onClick={exportar} disabled={!filas.length}><Download className="w-4 h-4 mr-1" />Excel</Button>
          <Button variant="outline" onClick={exportarHistorico} disabled={!todas.length}><Download className="w-4 h-4 mr-1" />Excel histórico</Button>
          <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" />Nuevo remito cantera</Button>
        </div>
        <div>
          {isLoading ? (
            <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : !filas.length ? (
            <p className="p-10 text-center text-muted-foreground">No hay remitos de cantera cargados.</p>
          ) : (
            <CanteraRemitosGrid filas={filas as CanteraGridRow[]} onEdit={openEdit} onDelete={setDeleteId} filters={{ columnFilters, getUniqueValues, toggleColumnFilter, clearColumnFilter, setColumnFilters }} />
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:w-screen max-sm:max-w-none max-sm:rounded-none max-sm:p-4">
          <DialogHeader><DialogTitle>{editId ? "Editar" : "Nuevo"} remito cantera</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            <SectionTitle>Datos Generales</SectionTitle>
            <div className="space-y-1.5"><Label htmlFor="can-fecha" className="text-xs truncate block">Fecha</Label><Input id="can-fecha" type="date" value={f.fecha} onChange={(e) => set("fecha", e.target.value)} className="h-9 text-sm" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-num" className="text-xs truncate block">Remito Local</Label><Input id="can-num" value={f.numero_remito} onChange={(e) => set("numero_remito", e.target.value)} className="h-9 text-sm" placeholder="Nro..." /></div>

            <SectionTitle>Cliente Cantera</SectionTitle>
            <div className="col-span-1 sm:col-span-2 md:col-span-3 space-y-1.5">
              <Label className="text-xs truncate block">Cliente</Label>
              <Combobox options={clienteOpts} value={f.cliente_id} onValueChange={(v) => set("cliente_id", v)} placeholder="Seleccionar cliente..." />
            </div>

            <SectionTitle>Logística</SectionTitle>
            <div className="space-y-1.5"><Label className="text-xs truncate block">Desde (Obra)</Label><Input value={(() => { const o: any = (obras || []).find((x: any) => x.nombre === ORIGEN); return o?.numero ? `${o.numero} - ${ORIGEN}` : ORIGEN; })()} readOnly className="h-9 text-sm bg-muted" /></div>
            <div className="space-y-1.5">
              <Label className="text-xs truncate block">Hasta (Obra)</Label>
              <Combobox options={hastaOpts} value={f.obra_destino_id || f.hasta} onValueChange={(v) => { const esObra = obraOpts.some((o) => o.value === v); if ((esObra ? v : "") !== f.obra_destino_id) set("sector_obra", ""); set("obra_destino_id", esObra ? v : ""); set("hasta", esObra ? "" : v); }} placeholder="Obra destino..." allowCustom customLabel="Usar destino" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs truncate block">Tipo Material</Label>
              <MaterialCombo value={f.material_id} catalogo={catalogo} onPick={(m) => set("material_id", m.id)} onCreate={crearMaterial} />
            </div>
            <SectorObraField obraId={f.obra_destino_id} value={f.sector_obra} onChange={(v) => set("sector_obra", v)} />
            <div className="space-y-1.5">
              <Label className="text-xs truncate block">Tipo Transporte</Label>
              <Combobox options={transporteOpts} value={f.tipo_transporte} onValueChange={(v) => set("tipo_transporte", v)} placeholder="Transporte..." allowCustom customLabel="Agregar transporte" />
            </div>

            <SectionTitle>Vehículo</SectionTitle>
            <div className="space-y-1.5">
              <Label className="text-xs truncate block">Maquinaria</Label>
              <Combobox options={camionOpts} value={f.camion_id} onValueChange={(v) => set("camion_id", v)} placeholder="Maquinaria..." searchPlaceholder="Buscar por código, nombre o patente..." />
            </div>
            <div className="space-y-1.5"><Label htmlFor="can-pat" className="text-xs truncate block">Patente Tercero</Label><Input id="can-pat" value={f.patente_tercero} onChange={(e) => set("patente_tercero", e.target.value)} className="h-9 text-sm" placeholder="Patente..." /></div>
            {modoTransporteCantera(f.tipo_transporte) === "propio" ? (
              <div className="space-y-1.5"><Label className="text-xs truncate block">Chofer</Label><Combobox options={choferOpts} value={f.chofer_id} onValueChange={(v) => set("chofer_id", v)} placeholder="Chofer..." /></div>
            ) : <div />}

            <SectionTitle>Cantidades y Precios</SectionTitle>
            <div className="space-y-1.5"><Label htmlFor="can-viajes" className="text-xs truncate block">Cant. Viajes</Label><Input id="can-viajes" type="number" min={0} value={f.cantidad_viajes} onChange={(e) => set("cantidad_viajes", e.target.value.replace(/\D/g, ""))} className="h-9 text-sm" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-uni" className="text-xs truncate block">Cant. Unitaria</Label><Input id="can-uni" inputMode="decimal" autoComplete="off" value={f.cantidad_uni} onChange={(e) => set("cantidad_uni", e.target.value)} placeholder="0.00" className="h-9 text-sm" /></div>
            <div className="space-y-1.5"><Label className="text-xs truncate block">Unidad</Label><Input value="M3" readOnly className="h-9 text-sm bg-muted" /></div>
            <div className="space-y-1.5"><Label className="text-xs truncate block">Cantidad Total</Label><Input value={cantTotal} readOnly className="h-9 text-sm bg-muted" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-pm" className="text-xs truncate block">Precio Material</Label><Input id="can-pm" inputMode="decimal" autoComplete="off" value={f.precio_material} onChange={(e) => set("precio_material", e.target.value)} placeholder="0.00" className="h-9 text-sm" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-pf" className="text-xs truncate block">Precio Flete</Label><Input id="can-pf" inputMode="decimal" autoComplete="off" value={f.precio_flete} onChange={(e) => set("precio_flete", e.target.value)} placeholder="0.00" className="h-9 text-sm" /></div>
            <div className="space-y-1.5"><Label className="text-xs truncate block">Precio Total</Label><Input value={imp.total} readOnly className="h-9 text-sm bg-muted" title={`Material ${money(imp.material)} · Flete ${money(imp.flete)}`} /></div>
            <div />
            <div className="space-y-1.5">
              <Label className="text-xs truncate block">Forma de Pago</Label>
              <Select value={f.forma_pago || "__none__"} onValueChange={(v) => set("forma_pago", v === "__none__" ? "" : v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Sin especificar</SelectItem>
                  <SelectItem value="efectivo">Efectivo</SelectItem>
                  <SelectItem value="transferencia">Transferencia</SelectItem>
                  <SelectItem value="cuenta_corriente">Cuenta Corriente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-1 sm:col-span-2 md:col-span-3 space-y-1.5"><Label htmlFor="can-obs" className="text-xs truncate block">Observaciones</Label><Textarea id="can-obs" value={f.observaciones} onChange={(e) => set("observaciones", e.target.value)} className="text-sm h-16 resize-none" placeholder="Observaciones..." /></div>
            <div className="col-span-1 sm:col-span-2 md:col-span-3"><RemitoFotoField value={f.foto_url || ""} onChange={(v) => set("foto_url", v)} /></div>
          </div>
          <DialogFooter className="max-sm:sticky max-sm:bottom-0 max-sm:-mx-4 max-sm:-mb-4 max-sm:border-t max-sm:border-border max-sm:bg-background max-sm:p-3 max-sm:flex-row max-sm:gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={save} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} onConfirm={remove} title="¿Eliminar remito cantera?" description="Si tenía un viaje de camión propio, también se elimina." />
    </>
  );
}
