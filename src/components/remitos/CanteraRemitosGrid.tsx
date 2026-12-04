import React, { memo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Button } from "@/components/ui/button";
import { Camera, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { abrirFotoRemito } from "@/components/remitos/RemitoFoto";
import { ColumnFilterHeader } from "@/components/shared/GridFilterToolbar";

export interface CanteraGridRow {
  r: Record<string, any>;
  d: Record<string, string | number>;
  alerta: boolean;
  vehiculo: string;
  transporte: string;
}

const ROW_HEIGHT = 34;
const fmt = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
const COLUMNS: { key: string; label: string; width: number; align?: "right" | "center"; get?: (x: CanteraGridRow) => string }[] = [
  { key: "Fecha", label: "Fecha", width: 95 },
  { key: "N° Remito", label: "N° Remito", width: 100 },
  { key: "desde", label: "Desde", width: 150, get: () => "Cantera San Vicente" },
  { key: "Destino", label: "Hasta", width: 170 },
  { key: "Material", label: "Material", width: 140 },
  { key: "Sector de obra", label: "Sector", width: 110 },
  { key: "transporte", label: "Transporte", width: 130, get: (x) => x.transporte },
  { key: "vehiculo", label: "Vehículo / Pat.", width: 150, get: (x) => x.vehiculo },
  { key: "Cliente", label: "Cli. Cantera", width: 160 },
  { key: "Viajes", label: "Viajes", width: 65, align: "right" },
  { key: "M³", label: "M³", width: 75, align: "right", get: (x) => fmt(Number(x.d["M³"])) },
  { key: "Precio material", label: "P. Material", width: 95, align: "right", get: (x) => `$${fmt(Number(x.d["Precio material"]))}` },
  { key: "Precio flete", label: "P. Flete", width: 90, align: "right", get: (x) => `$${fmt(Number(x.d["Precio flete"]))}` },
  { key: "Total", label: "P. Total", width: 110, align: "right", get: (x) => `$${fmt(Number(x.d.Total))}` },
  { key: "Observaciones", label: "Observaciones", width: 200 },
  { key: "acciones", label: "Acciones", width: 110, align: "center" },
];
export const CANTERA_FILTER_COLUMNS = ["Fecha", "Destino", "Material", "Sector de obra", "transporte", "vehiculo", "Cliente"];
export const canteraFilterValue = (x: CanteraGridRow, key: string): string => {
  const c = COLUMNS.find((k) => k.key === key);
  return c?.get ? c.get(x) : String(x.d[key] ?? "");
};
export interface CanteraFilterProps {
  columnFilters: Record<string, Set<string>>;
  getUniqueValues: (column: string) => string[];
  toggleColumnFilter: (column: string, value: string) => void;
  clearColumnFilter: (column: string) => void;
  setColumnFilters: React.Dispatch<React.SetStateAction<Record<string, Set<string>>>>;
}
const totalWidth = COLUMNS.reduce((s, c) => s + c.width, 0);
const alignOf = (a?: string) => (a === "right" ? "justify-end text-right" : a === "center" ? "justify-center text-center" : "");

const Row = memo(function Row({ x, top, onEdit, onDelete }: { x: CanteraGridRow; top: number; onEdit: (r: any) => void; onDelete: (id: string) => void }) {
  const cell = "px-3 py-2 border-b border-border text-xs truncate flex items-center";
  return (
    <div className={`flex absolute left-0 hover:bg-muted/40 ${x.alerta ? "bg-destructive/10" : ""}`} style={{ top: 0, width: totalWidth, height: ROW_HEIGHT, transform: `translateY(${top}px)` }}>
      {COLUMNS.map((c) => {
        if (c.key === "acciones") return (
          <div key={c.key} className={`${cell} justify-center gap-1`} style={{ width: c.width, minWidth: c.width }}>
            {x.r.liquidado && <span title="Liquidado"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" aria-label="Liquidado" /></span>}
            {x.r.foto_url && <Button variant="ghost" size="icon" className="h-7 w-7" title="Ver foto del remito" aria-label="Ver foto del remito" onClick={() => abrirFotoRemito(x.r.foto_url)}><Camera className="h-3.5 w-3.5 text-primary" /></Button>}
            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Editar" title="Editar" onClick={() => onEdit(x.r)}><Pencil className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" aria-label="Eliminar" title="Eliminar" onClick={() => onDelete(x.r.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        );
        const v = c.get ? c.get(x) : String(x.d[c.key] ?? "") || "-";
        return <div key={c.key} className={`${cell} ${alignOf(c.align)}`} style={{ width: c.width, minWidth: c.width }} title={v}>{v || "-"}</div>;
      })}
    </div>
  );
});

export function CanteraRemitosGrid({ filas, onEdit, onDelete, filters }: { filas: CanteraGridRow[]; onEdit: (r: any) => void; onDelete: (id: string) => void; filters: CanteraFilterProps }) {
  const ref = useRef<HTMLDivElement>(null);
  const v = useVirtualizer({ count: filas.length, getScrollElement: () => ref.current, estimateSize: () => ROW_HEIGHT, overscan: 12 });
  return (
    <div ref={ref} className="overflow-auto border rounded-md relative bg-card" style={{ height: "calc(100vh - 360px)", minHeight: 400 }} data-testid="cantera-grid">
      <div style={{ width: totalWidth, minWidth: "100%" }}>
        <div className="flex sticky top-0 z-20 bg-muted shadow-sm" style={{ width: totalWidth }}>
          {COLUMNS.map((c) => <div key={c.key} className={`px-3 py-2 text-xs font-medium border-b border-border flex items-center ${alignOf(c.align)}`} style={{ width: c.width, minWidth: c.width }}>{CANTERA_FILTER_COLUMNS.includes(c.key) ? <ColumnFilterHeader column={c.key} title={c.label} {...filters} /> : c.label}</div>)}
        </div>
        {filas.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 text-sm">No hay remitos de cantera para mostrar</div>
        ) : (
          <div style={{ height: v.getTotalSize(), position: "relative", width: totalWidth }}>
            {v.getVirtualItems().map((vi) => <Row key={filas[vi.index].r.id} x={filas[vi.index]} top={vi.start} onEdit={onEdit} onDelete={onDelete} />)}
          </div>
        )}
      </div>
    </div>
  );
}
