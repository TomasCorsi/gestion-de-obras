import { useMemo, useState } from "react";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Download, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { RemitosControlBar, LiquidadoBadge } from "@/components/remitos/RemitosControlBar";
import { SectorObraField } from "@/components/remitos/SectorObraField";
import { RemitoFotoField, FotoRemitoBoton } from "@/components/remitos/RemitoFoto";
import { MaterialCombo, Pick, useCatalogo, useChoferes, type Material } from "@/components/remitos/MaterialesRemitosPanel";
import { advertenciaGuardado, AlertaRemito, EstadoLiquidacion, idsFiltrados, sinObra, sinPrecio } from "@/lib/remitosControl";
import { normalizarMaterial } from "@/lib/materiales";
import { importesCantera, nombreTransporteCantera, TRANSPORTES_CANTERA } from "@/lib/remitosCantera";

type Row = Record<string, any>;
const sb = supabase as any;
const ORIGEN = "Cantera San Vicente";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const num = (v: any) => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? 0 : n; };
const money = (n: number) => `$${n.toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
const empty = () => ({ fecha: today(), numero_remito: "", cliente_id: "", obra_destino_id: "", hasta: "", material_id: "", sector_obra: "", cantidad: "", precio_material: "", precio_flete: "", transporte: "cliente", transporte_tercero: "", camion_id: "", chofer_id: "", cantidad_viajes: "", observaciones: "", foto_url: "" });
const MONEY_COLS = ["Precio material", "Precio flete", "Material $", "Flete $", "Total"];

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
  const [clienteF, setClienteF] = useUrlState<string>({ key: "can_cli", defaultValue: "" });
  const [obraF, setObraF] = useUrlState<string>({ key: "can_obra", defaultValue: "" });
  const [materialF, setMaterialF] = useUrlState<string>({ key: "can_mat", defaultValue: "" });
  const [transpF, setTranspF] = useUrlState<string>({ key: "can_tr", defaultValue: "" });
  const [estadoLiq, setEstadoLiq] = useUrlState<string>({ key: "can_liq", defaultValue: "" });
  const [alerta, setAlerta] = useUrlState<string>({ key: "can_alerta", defaultValue: "" });

  const { data: remitos = [], isLoading } = useQuery<Row[]>({
    queryKey: ["remitos_cantera"],
    queryFn: async () => {
      const all: Row[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from("remitos_cantera").select("*").order("fecha", { ascending: false }).range(from, from + 999);
        if (error) throw error;
        all.push(...(data || []));
        if (!data || data.length < 1000) break;
      }
      return all;
    },
  });

  const matName = useMemo(() => Object.fromEntries(catalogo.map((m) => [m.id, m.nombre])), [catalogo]) as Record<string, string>;
  const obraName = useMemo(() => Object.fromEntries((obras || []).map((o: any) => [o.id, o.nombre])), [obras]) as Record<string, string>;
  const obraCliente = useMemo(() => Object.fromEntries((obras || []).map((o: any) => [o.id, o.cliente_id || ""])), [obras]) as Record<string, string>;
  const clienteName = useMemo(() => Object.fromEntries((clientes || []).map((c: any) => [c.id, c.nombre])), [clientes]) as Record<string, string>;
  const maqName = useMemo(() => Object.fromEntries((maquinarias || []).map((m: any) => [m.id, [m.codigo, m.nombre].filter(Boolean).join(" - ")])), [maquinarias]) as Record<string, string>;
  const choferName = useMemo(() => Object.fromEntries((personal || []).map((p: any) => [p.id, `${p.apellido || ""} ${p.nombre || ""}`.trim()])), [personal]) as Record<string, string>;
  const clienteDe = (r: Row) => r.cliente_id || obraCliente[r.obra_destino_id] || "";

  const filasBase = useMemo(() => {
    const q = normalizarMaterial(search);
    return remitos.map((r) => {
      const imp = importesCantera(r);
      const d: Record<string, string | number> = {
        Fecha: formatDate(r.fecha),
        "N° Remito": r.numero_remito || "",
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
        Observaciones: r.observaciones || "",
      };
      return { r, d };
    }).filter(({ r, d }) => {
      if (desde && r.fecha < desde) return false;
      if (hasta && r.fecha > hasta) return false;
      if (obraF && r.obra_destino_id !== obraF) return false;
      if (clienteF && clienteDe(r) !== clienteF) return false;
      if (materialF && r.material_id !== materialF) return false;
      if (transpF && r.transporte !== transpF) return false;
      if (!q) return true;
      const txt = normalizarMaterial(Object.values(d).join(" "));
      return q.split(" ").every((t) => txt.includes(t));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remitos, matName, obraName, clienteName, maqName, choferName, obraCliente, search, desde, hasta, obraF, clienteF, materialF, transpF]);

  const filasControl = useMemo(() => filasBase.map(({ r, d }) => ({ id: r.id, cliente: String(d.Cliente || ""), obra: String(d.Destino || ""), importe: Number(d.Total) || 0, liquidado: r.liquidado })), [filasBase]);
  const filas = useMemo(() => { const ok = idsFiltrados(filasControl, estadoLiq as EstadoLiquidacion, alerta as AlertaRemito); return filasBase.filter((x) => ok.has(x.r.id)); }, [filasBase, filasControl, estadoLiq, alerta]);
  const tot = filas.reduce((s, { d }) => ({ m3: s.m3 + Number(d["M³"]), mat: s.mat + Number(d["Material $"]), fl: s.fl + Number(d["Flete $"]), t: s.t + Number(d.Total) }), { m3: 0, mat: 0, fl: 0, t: 0 });
  const cols = Object.keys(filasBase[0]?.d || { Fecha: 0, "N° Remito": 0, Cliente: 0, Destino: 0, "Sector de obra": 0, Material: 0, "M³": 0, "Precio material": 0, "Precio flete": 0, "Material $": 0, "Flete $": 0, Total: 0, Transporte: 0, Chofer: 0, Viajes: 0, Observaciones: 0 });
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  const openNew = () => { setF(empty()); setEditId(null); setOpen(true); };
  const openEdit = (r: Row) => { const h = empty() as Row; Object.keys(h).forEach((k) => (h[k] = r[k] == null ? "" : String(r[k]))); setF(h); setEditId(r.id); setOpen(true); };

  const crearMaterial = async (nombre: string) => {
    const { data, error } = await sb.from("materiales_catalogo").insert({ nombre, unidad_default: "M3", created_by: user?.id }).select("id,nombre,nombre_normalizado,unidad_default,activo").single();
    if (error) { toast.error(error.code === "23505" ? "Ese material ya existe en el catálogo" : error.message); return; }
    qc.setQueryData<Material[]>(["materiales_catalogo"], (old = []) => [...old, data].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    set("material_id", data.id);
  };

  const imp = importesCantera({ cantidad: num(f.cantidad), precio_material: num(f.precio_material), precio_flete: num(f.precio_flete) });

  const save = async () => {
    if (!f.fecha) return toast.error("La fecha es obligatoria");
    if (!f.material_id) return toast.error("Elegí el material");
    if (num(f.cantidad) <= 0) return toast.error("Los m³ deben ser mayores a 0");
    const propio = f.transporte === "propio";
    if (propio && !f.camion_id) return toast.error("Elegí el camión propio que hizo el viaje");
    const aviso = advertenciaGuardado({ importe: imp.total, obra: f.obra_destino_id || f.hasta });
    if (aviso && !window.confirm(aviso)) return;
    const p: Row = {};
    Object.entries(f).forEach(([k, v]) => (p[k] = v === "" ? null : v));
    p.cantidad = num(f.cantidad); p.precio_material = num(f.precio_material); p.precio_flete = num(f.precio_flete);
    p.transporte_tercero = f.transporte === "tercero" ? (f.transporte_tercero || "").trim() || null : null;
    p.cantidad_viajes = propio ? Math.max(1, parseInt(f.cantidad_viajes) || 1) : null;
    if (!propio) { p.camion_id = null; p.chofer_id = null; }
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

  const obraOpts = (obras || []).map((o: any) => ({ value: o.id, label: o.numero ? `${o.numero} - ${o.nombre}` : o.nombre }));
  const clienteOpts = (clientes || []).map((c: any) => ({ value: c.id, label: c.nombre, keywords: c.cuit || "" }));
  const matOpts = catalogo.map((m) => ({ value: m.id, label: m.nombre }));
  const camionOpts = (maquinarias || []).filter((m: any) => ["camion", "batea", "acoplado", "carreton"].includes(m.tipo) || m.id === f.camion_id).map((m: any) => ({ value: m.id, label: maqName[m.id] }));
  const choferOpts = (personal || []).filter((p: any) => p.rol === "chofer" || p.id === f.chofer_id).map((p: any) => ({ value: p.id, label: `${p.apellido || ""} ${p.nombre || ""}`.trim() }));
  const hayFiltros = search || desde || hasta || clienteF || obraF || materialF || transpF;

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
          <div className="w-52"><Pick label="Cliente" value={clienteF} onChange={setClienteF} options={clienteOpts} /></div>
          <div className="w-52"><Pick label="Obra" value={obraF} onChange={setObraF} options={obraOpts} /></div>
          <div className="w-52"><Pick label="Material" value={materialF} onChange={setMaterialF} options={matOpts} /></div>
          <div className="w-48"><Pick label="Transporte" value={transpF} onChange={setTranspF} options={TRANSPORTES_CANTERA} /></div>
          {hayFiltros && <Button variant="ghost" size="sm" className="h-9" onClick={() => { setSearch(""); setDesde(""); setHasta(""); setClienteF(""); setObraF(""); setMaterialF(""); setTranspF(""); }}>Limpiar filtros</Button>}
        </div>
        <RemitosControlBar filas={filasControl} estado={estadoLiq as EstadoLiquidacion} onEstado={setEstadoLiq} alerta={alerta as AlertaRemito} onAlerta={setAlerta} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">{filas.length} remitos · {tot.m3.toLocaleString("es-AR")} m³ · Material {money(tot.mat)} · Flete {money(tot.fl)} · Total {money(tot.t)}</span>
          <div className="flex-1" />
          <Button variant="outline" onClick={exportar} disabled={!filas.length}><Download className="w-4 h-4 mr-1" />Excel cantera</Button>
          <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" />Nuevo remito cantera</Button>
        </div>
        <div className="rounded-lg border border-border bg-card overflow-auto">
          {isLoading ? (
            <div className="flex justify-center p-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : !filas.length ? (
            <p className="p-10 text-center text-muted-foreground">No hay remitos de cantera cargados.</p>
          ) : (
            <Table>
              <TableHeader><TableRow>{cols.map((c) => <TableHead key={c} className="whitespace-nowrap">{c}</TableHead>)}<TableHead /></TableRow></TableHeader>
              <TableBody>
                {filas.map(({ r, d }) => {
                  const ctl = { importe: Number(d.Total), obra: String(d.Destino) };
                  return (
                    <TableRow key={r.id} className={sinPrecio(ctl) || sinObra(ctl) ? "bg-destructive/10" : ""}>
                      {cols.map((c) => (
                        <TableCell key={c} className="whitespace-nowrap">
                          {MONEY_COLS.includes(c) ? money(Number(d[c])) : typeof d[c] === "number" ? Number(d[c]).toLocaleString("es-AR") : d[c]}
                        </TableCell>
                      ))}
                      <TableCell className="whitespace-nowrap">
                        <LiquidadoBadge liquidado={r.liquidado} /><FotoRemitoBoton path={r.foto_url} />
                        <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => openEdit(r)}><Pencil className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" aria-label="Eliminar" onClick={() => setDeleteId(r.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:w-screen max-sm:max-w-none max-sm:rounded-none max-sm:p-4">
          <DialogHeader><DialogTitle>{editId ? "Editar" : "Nuevo"} remito cantera</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">Origen: {ORIGEN}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="can-fecha" className="text-xs">Fecha</Label><Input id="can-fecha" type="date" value={f.fecha} onChange={(e) => set("fecha", e.target.value)} className="h-9" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-num" className="text-xs">N° Remito</Label><Input id="can-num" value={f.numero_remito} onChange={(e) => set("numero_remito", e.target.value)} className="h-9" /></div>
            <Pick label="Cliente" value={f.cliente_id} onChange={(v) => set("cliente_id", v)} options={clienteOpts} />
            <Pick label="Obra destino" value={f.obra_destino_id} onChange={(v) => { if (v !== f.obra_destino_id) set("sector_obra", ""); set("obra_destino_id", v); }} options={obraOpts} />
            {!f.obra_destino_id && (
              <div className="space-y-1.5"><Label htmlFor="can-hasta" className="text-xs">Destino (si no es una obra)</Label><Input id="can-hasta" value={f.hasta} onChange={(e) => set("hasta", e.target.value)} className="h-9" /></div>
            )}
            <SectorObraField obraId={f.obra_destino_id} value={f.sector_obra} onChange={(v) => set("sector_obra", v)} labelClassName="text-xs" />
            <div className="space-y-1.5">
              <Label className="text-xs">Material</Label>
              <MaterialCombo value={f.material_id} catalogo={catalogo} onPick={(m) => set("material_id", m.id)} onCreate={crearMaterial} />
            </div>
            <div className="space-y-1.5"><Label htmlFor="can-m3" className="text-xs">Cantidad (m³)</Label><Input id="can-m3" inputMode="decimal" value={f.cantidad} onChange={(e) => set("cantidad", e.target.value)} className="h-9" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-pm" className="text-xs">Precio material (por m³)</Label><Input id="can-pm" inputMode="decimal" value={f.precio_material} onChange={(e) => set("precio_material", e.target.value)} placeholder="0" className="h-9" /></div>
            <div className="space-y-1.5"><Label htmlFor="can-pf" className="text-xs">Precio flete (por m³)</Label><Input id="can-pf" inputMode="decimal" value={f.precio_flete} onChange={(e) => set("precio_flete", e.target.value)} placeholder="0" className="h-9" /></div>
            <Pick label="Transporte" value={f.transporte} onChange={(v) => set("transporte", v || "cliente")} options={TRANSPORTES_CANTERA} />
            {f.transporte === "tercero" && (
              <div className="space-y-1.5"><Label htmlFor="can-tercero" className="text-xs">Transporte tercero</Label><Input id="can-tercero" value={f.transporte_tercero} onChange={(e) => set("transporte_tercero", e.target.value)} placeholder="Nombre del transporte" className="h-9" /></div>
            )}
            {f.transporte === "propio" && (
              <>
                <Pick label="Camión (interno)" value={f.camion_id} onChange={(v) => set("camion_id", v)} options={camionOpts} />
                <Pick label="Chofer" value={f.chofer_id} onChange={(v) => set("chofer_id", v)} options={choferOpts} />
                <div className="space-y-1.5"><Label htmlFor="can-viajes" className="text-xs">Cantidad de viajes</Label><Input id="can-viajes" inputMode="numeric" value={f.cantidad_viajes} onChange={(e) => set("cantidad_viajes", e.target.value.replace(/\D/g, ""))} className="h-9" /></div>
              </>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-md border border-border p-3 text-sm">
            <div><span className="block text-xs text-muted-foreground">Material</span>{money(imp.material)}</div>
            <div><span className="block text-xs text-muted-foreground">Flete</span>{money(imp.flete)}</div>
            <div className="font-semibold"><span className="block text-xs font-normal text-muted-foreground">Total</span>{money(imp.total)}</div>
          </div>
          <RemitoFotoField value={f.foto_url || ""} onChange={(v) => set("foto_url", v)} />
          <div className="space-y-1.5"><Label htmlFor="can-obs" className="text-xs">Observaciones</Label><Textarea id="can-obs" value={f.observaciones} onChange={(e) => set("observaciones", e.target.value)} rows={2} /></div>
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
