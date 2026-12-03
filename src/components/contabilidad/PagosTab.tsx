import { useState } from "react";
import { CobroDialog } from "./CobroDialog";
import { ValoresCartera, BuscarValores } from "./ValoresCartera";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useContabPagos, useDeletePago } from "@/hooks/useContabilidad";

const fmt = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(Number(n || 0));
const fmtDate = (s: string) => { const [y,m,d]=s.split("-"); return `${d}/${m}/${y}`; };

export function PagosTab({ inicial, abrirAlta, modoValores = "cartera" }: { inicial?: "cobros" | "cheques"; abrirAlta?: boolean; modoValores?: "cartera" | "buscar" } = {}) {
  const [tab, setTab] = useState<"cobros" | "cheques">(inicial ?? "cobros");
  const { data = [] } = useContabPagos({ esCobro: true });
  const del = useDeletePago();
  const [open, setOpen] = useState(!!abrirAlta);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Tabs value={tab} onValueChange={(v) => setTab(v === "cheques" ? "cheques" : "cobros")}>
          <TabsList>
            <TabsTrigger value="cobros">Cobranzas</TabsTrigger>
            <TabsTrigger value="cheques">Valores en cartera</TabsTrigger>
          </TabsList>
        </Tabs>
        {tab !== "cheques" && <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nuevo cobro
        </Button>}
      </div>

      {tab === "cheques" ? (modoValores === "buscar" ? <BuscarValores /> : <ValoresCartera />) : <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="px-3 py-2">Fecha</th>
                  <th className="px-3 py-2">Tercero</th>
                  <th className="px-3 py-2">Comprobante</th>
                  <th className="px-3 py-2">Medio</th>
                  <th className="px-3 py-2">Referencia</th>
                  <th className="px-3 py-2 text-right">Monto</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">Sin movimientos</td></tr>
                )}
                {data.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="px-3 py-2">{fmtDate(p.fecha)}</td>
                    <td className="px-3 py-2">{p.tercero?.razon_social ?? "—"}</td>
                    <td className="px-3 py-2 text-xs font-mono">
                      {p.comprobante ? `${p.comprobante.tipo} ${String(p.comprobante.punto_venta).padStart(5,"0")}-${String(p.comprobante.numero).padStart(8,"0")}` : "—"}
                    </td>
                    <td className="px-3 py-2 capitalize">{p.medio === "otro" ? "varios" : p.medio === "echeck" ? "e-check" : p.medio}</td>
                    <td className="px-3 py-2 text-xs">{p.es_cobro && (p as any).recibo_letra ? <span className="mr-1 rounded border px-1 font-semibold">{(p as any).recibo_letra === "N" ? "N · Negro" : "X · Blanco"}</span> : null}{(p as any).recibo_numero ?? p.referencia ?? "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{fmt(p.monto)}</td>
                    <td className="px-3 py-2 text-right">
                      <Button size="icon" variant="ghost" onClick={() => del.mutate(p.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>}

      {open && <CobroDialog open={open} onClose={() => setOpen(false)} />}
    </div>
  );
}
