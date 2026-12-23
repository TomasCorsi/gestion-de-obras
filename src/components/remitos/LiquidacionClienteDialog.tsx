import { useState, useMemo, useEffect } from "react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileText, Loader2, Search } from "lucide-react";
import { totalItems } from "@/hooks/useRemitoItems";
import { RemitoWithRelations } from "@/hooks/useRemitos";
import { useRemitoItemsMap } from "@/hooks/useRemitoItems";
import { toast } from "sonner";
import ExcelJS from "exceljs";
import { useQuery } from "@tanstack/react-query";
import { fetchRenglonesOtros } from "@/lib/remitosOtros";
import { contarLiquidadosExcluidos, paraLiquidar, textoAccionLiquidacion } from "@/lib/remitosControl";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { enRango, type RenglonRemito, type SeccionRemito } from "@/lib/remitosResumen";
import { Label } from "@/components/ui/label";
import {
  COLUMNAS_DETALLE_CANTERA,
  filaDetalleCantera,
  filaTotalDetalleCantera,
} from "@/lib/liquidacionCanteraExcel";

interface LiquidacionClienteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  remitos: RemitoWithRelations[];
}

interface TipoResumen {
  seccion?: SeccionRemito;
  tipo: string;
  viajes: number;
  cantidad: number;
  unidad: string;
  precioTotal: number;
}

/** Un viaje pertenece a un cliente si figura como cliente, cliente destino o cliente cantera. */
export function clientesDeViaje(r: { cliente?: string | null; cliente_destino?: string | null; cliente_cantera?: string | null }): string[] {
  return [...new Set([r.cliente, r.cliente_destino, r.cliente_cantera].filter((c): c is string => !!c))];
}

export function LiquidacionClienteDialog({
  open,
  onOpenChange,
  remitos,
}: LiquidacionClienteDialogProps) {
  const [selectedClientes, setSelectedClientes] = useState<Set<string>>(new Set());
  const [searchCliente, setSearchCliente] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
  const [typesInitialized, setTypesInitialized] = useState(false);
  const { itemsMap } = useRemitoItemsMap();
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [secciones, setSecciones] = useState<Set<SeccionRemito>>(new Set(["Viajes", "Materiales", "Máquinas", "Cantera"]));
  const { data: otrosAll = [], isLoading: cargandoOtros } = useQuery({
    queryKey: ["liquidacion_remitos_otros"],
    queryFn: () => fetchRenglonesOtros({ detalleCantera: true }),
    enabled: open,
    staleTime: 60_000,
  });
  const [incluirLiquidados, setIncluirLiquidados] = useState(false);
  const [marcando, setMarcando] = useState(false);
  const [quiereExcel, setQuiereExcel] = useState(true);
  const [quiereLiquidar, setQuiereLiquidar] = useState(false);
  const { roles } = useAuth();
  const esAdmin = roles?.includes("admin");
  const qc = useQueryClient();
  const otros = useMemo(
    () => paraLiquidar(otrosAll.filter((r) => r.cliente && secciones.has(r.seccion) && enRango(r.fecha, desde, hasta)), incluirLiquidados).rows,
    [otrosAll, secciones, desde, hasta, incluirLiquidados]
  );
  const remitosBase = remitos;
  remitos = useMemo(
    () => (secciones.has("Viajes") ? paraLiquidar(remitosBase.filter((r) => enRango(r.fecha, desde, hasta)), incluirLiquidados).rows : []),
    [remitosBase, secciones, desde, hasta, incluirLiquidados]
  );

  const clientesUnicos = useMemo(() => {
    const set = new Set<string>();
    remitos.forEach((r) => clientesDeViaje(r).forEach((c) => set.add(c)));
    otros.forEach((r) => set.add(r.cliente));
    return [...set].sort();
  }, [remitos, otros]);

  const filteredClientes = useMemo(() => {
    const q = searchCliente.trim().toLowerCase();
    if (!q) return clientesUnicos;
    return clientesUnicos.filter((c) => c.toLowerCase().includes(q));
  }, [clientesUnicos, searchCliente]);

  const remitosCliente = useMemo(() => {
    if (selectedClientes.size === 0) return [];
    return remitos.filter((r) => clientesDeViaje(r).some((c) => selectedClientes.has(c)));
  }, [remitos, selectedClientes]);

  const otrosCliente: RenglonRemito[] = useMemo(
    () => otros.filter((r) => selectedClientes.has(r.cliente)),
    [otros, selectedClientes]
  );
  const agregarOtros = (map: Record<string, TipoResumen>, rows: RenglonRemito[]) => {
    rows.forEach((r) => {
      const key = `${r.seccion} · ${r.detalle || "Sin detalle"} (${r.unidad})`;
      map[key] ||= { seccion: r.seccion, tipo: key, viajes: 0, cantidad: 0, unidad: r.unidad, precioTotal: 0 };
      map[key].cantidad += r.cantidad || 0;
      map[key].precioTotal += r.importe || 0;
    });
  };
  const ordenSeccion = (t: TipoResumen) => ["Viajes", "Materiales", "Máquinas", "Cantera"].indexOf(t.seccion || "Viajes");

  // Get unique types for selected clients
  const tiposUnicos = useMemo(() => {
    const set = new Set<string>();
    remitosCliente.forEach((r) => {
      if (r.tipo_material) set.add(r.tipo_material);
    });
    return [...set].sort();
  }, [remitosCliente]);

  // Initialize selectedTypes when client selection changes
  useEffect(() => {
    if (tiposUnicos.length > 0 && !typesInitialized) {
      setSelectedTypes(new Set(tiposUnicos));
      setTypesInitialized(true);
    }
  }, [tiposUnicos, typesInitialized]);


  const toggleCliente = (cliente: string) => {
    setSelectedClientes((prev) => {
      const next = new Set(prev);
      if (next.has(cliente)) next.delete(cliente);
      else next.add(cliente);
      return next;
    });
    setTypesInitialized(false);
  };

  const selectAllClientes = () => {
    setSelectedClientes(new Set(filteredClientes));
    setTypesInitialized(false);
  };
  const deselectAllClientes = () => {
    setSelectedClientes(new Set());
    setTypesInitialized(false);
    setSelectedTypes(new Set());
  };

  const toggleType = (tipo: string) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(tipo)) next.delete(tipo);
      else next.add(tipo);
      return next;
    });
  };

  const selectAllTypes = () => setSelectedTypes(new Set(tiposUnicos));
  const deselectAllTypes = () => setSelectedTypes(new Set());

  // Calculate summary grouped by tipo_material
  const resumen: TipoResumen[] = useMemo(() => {
    const map: Record<string, TipoResumen> = {};

    remitosCliente
      .filter((r) => r.tipo_material && selectedTypes.has(r.tipo_material))
      .forEach((r) => {
        const tipo = r.tipo_material!;
        if (!map[tipo]) {
          map[tipo] = { seccion: "Viajes", tipo, viajes: 0, cantidad: 0, unidad: r.unidad || "M3", precioTotal: 0 };
        }
        map[tipo].viajes += r.cantidad_viajes || 1;
        map[tipo].cantidad += r.cantidad || 0;
        map[tipo].precioTotal += r.precio_total || 0;
      });
    // Ítems adicionales de remitos (jornadas de máquina, servicios) como línea propia
    remitosCliente
      .filter((r) => r.tipo_material && selectedTypes.has(r.tipo_material))
      .forEach((r) => {
        for (const it of itemsMap[r.id] || []) {
          const key = it.concepto || "Ítems adicionales";
          if (!map[key]) {
            map[key] = { seccion: "Viajes", tipo: key, viajes: 0, cantidad: 0, unidad: it.unidad || "DIA", precioTotal: 0 };
          }
          map[key].cantidad += it.cantidad || 0;
          map[key].precioTotal += it.precio_total || 0;
        }
      });
    agregarOtros(map, otrosCliente);

    return Object.values(map).sort((a, b) => ordenSeccion(a) - ordenSeccion(b) || a.tipo.localeCompare(b.tipo));
  }, [remitosCliente, selectedTypes, otrosCliente, itemsMap]);
  const subtotalesSeccion = useMemo(() => {
    const m: Record<string, number> = {};
    resumen.forEach((r) => { m[r.seccion || "Viajes"] = (m[r.seccion || "Viajes"] || 0) + r.precioTotal; });
    return m;
  }, [resumen]);

  const totales = useMemo(
    () => ({
      viajes: resumen.reduce((s, r) => s + r.viajes, 0),
      cantidad: resumen.reduce((s, r) => s + r.cantidad, 0),
      precioTotal: resumen.reduce((s, r) => s + r.precioTotal, 0),
    }),
    [resumen]
  );

  const exportarExcel = async (): Promise<boolean> => {
    if (resumen.length === 0) {
      toast.error("No hay datos para exportar");
      return false;
    }

    const wb = new ExcelJS.Workbook();
    wb.creator = "Gestión de Obras";
    wb.created = new Date();

    // Style helpers
    const COLOR_RED = "FFB00020";
    const COLOR_BLACK = "FF0F0F0F";
    const COLOR_GRAY_LIGHT = "FFF7F7F7";
    const COLOR_GRAY_MED = "FFE5E5E5";
    const COLOR_WHITE = "FFFFFFFF";
    const COLOR_BORDER = "FFBFBFBF";

    const thinBorder = {
      top: { style: "thin" as const, color: { argb: COLOR_BORDER } },
      left: { style: "thin" as const, color: { argb: COLOR_BORDER } },
      bottom: { style: "thin" as const, color: { argb: COLOR_BORDER } },
      right: { style: "thin" as const, color: { argb: COLOR_BORDER } },
    };

    const applyHeaderStyle = (row: ExcelJS.Row) => {
      row.height = 22;
      row.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: COLOR_WHITE }, size: 11 };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_BLACK } };
        cell.alignment = { vertical: "middle", horizontal: "center" };
        cell.border = thinBorder;
      });
    };

    const applyTotalStyle = (row: ExcelJS.Row) => {
      row.height = 22;
      row.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: COLOR_WHITE }, size: 11 };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_RED } };
        cell.alignment = { vertical: "middle" };
        cell.border = thinBorder;
      });
    };

    // ---------- Sheet 1: Liquidación ----------
    const clientesOrdenados = [...selectedClientes].sort((a, b) => a.localeCompare(b));

    const matchCliente = (r: RemitoWithRelations, cliente: string) => clientesDeViaje(r).includes(cliente);

    type FormaPagoTotales = {
      efectivo: number;
      transferencia: number;
      cuenta_corriente: number;
      sin_especificar: number;
    };

    type ClienteResumen = {
      cliente: string;
      tipos: TipoResumen[];
      viajes: number;
      cantidad: number;
      precioTotal: number;
      totalesPorFormaPago: FormaPagoTotales;
    };

    const normalizarFormaPago = (fp: string | null | undefined): keyof FormaPagoTotales => {
      if (!fp) return "sin_especificar";
      const v = fp.toLowerCase().trim();
      if (v.includes("efectivo")) return "efectivo";
      if (v.includes("transfer")) return "transferencia";
      if (v.includes("cuenta") || v.includes("cta") || v.includes("corriente")) return "cuenta_corriente";
      return "sin_especificar";
    };

    const resumenPorCliente: ClienteResumen[] = clientesOrdenados
      .map((cliente) => {
        const map: Record<string, TipoResumen> = {};
        const totalesPorFormaPago: FormaPagoTotales = {
          efectivo: 0,
          transferencia: 0,
          cuenta_corriente: 0,
          sin_especificar: 0,
        };
        remitosCliente
          .filter(
            (r) =>
              matchCliente(r, cliente) &&
              r.tipo_material &&
              selectedTypes.has(r.tipo_material)
          )
          .forEach((r) => {
            const tipo = r.tipo_material!;
            if (!map[tipo]) {
              map[tipo] = {
                tipo,
                viajes: 0,
                cantidad: 0,
                unidad: r.unidad || "M3",
                precioTotal: 0,
              };
            }
            map[tipo].viajes += r.cantidad_viajes || 1;
            map[tipo].cantidad += r.cantidad || 0;
            map[tipo].precioTotal += r.precio_total || 0;
            const fpKey = normalizarFormaPago(r.forma_pago);
            totalesPorFormaPago[fpKey] += r.precio_total || 0;
            for (const it of itemsMap[r.id] || []) {
              const key = it.concepto || "Ítems adicionales";
              if (!map[key]) {
                map[key] = { tipo: key, viajes: 0, cantidad: 0, unidad: it.unidad || "DIA", precioTotal: 0 };
              }
              map[key].cantidad += it.cantidad || 0;
              map[key].precioTotal += it.precio_total || 0;
              totalesPorFormaPago[fpKey] += it.precio_total || 0;
            }
          });
        const otrosDeCliente = otrosCliente.filter((r) => r.cliente === cliente);
        agregarOtros(map, otrosDeCliente);
        otrosDeCliente.forEach((r) => { totalesPorFormaPago.sin_especificar += r.importe || 0; });
        const tipos = Object.values(map).sort((a, b) => ordenSeccion(a) - ordenSeccion(b) || a.tipo.localeCompare(b.tipo));
        return {
          cliente,
          tipos,
          viajes: tipos.reduce((s, t) => s + t.viajes, 0),
          cantidad: tipos.reduce((s, t) => s + t.cantidad, 0),
          precioTotal: tipos.reduce((s, t) => s + t.precioTotal, 0),
          totalesPorFormaPago,
        };
      })
      .filter((c) => c.tipos.length > 0);

    const ws = wb.addWorksheet("Liquidación");
    ws.columns = [
      { width: 28 },
      { width: 12 },
      { width: 14 },
      { width: 10 },
      { width: 18 },
    ];

    resumenPorCliente.forEach((c) => {
      // Cliente title row (merged)
      const titleRow = ws.addRow([`Cliente: ${c.cliente}`]);
      ws.mergeCells(titleRow.number, 1, titleRow.number, 5);
      const titleCell = titleRow.getCell(1);
      titleCell.font = { bold: true, color: { argb: COLOR_WHITE }, size: 12 };
      titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_RED } };
      titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      titleRow.height = 24;

      // Header
      const headerRow = ws.addRow(["Tipo Material", "Viajes", "Cantidad", "Unidad", "Precio Total"]);
      applyHeaderStyle(headerRow);

      // Data rows
      c.tipos.forEach((t, idx) => {
        const dataRow = ws.addRow([t.tipo, t.viajes, t.cantidad, t.unidad, t.precioTotal]);
        const zebra = idx % 2 === 1;
        dataRow.eachCell((cell, col) => {
          cell.border = thinBorder;
          if (zebra) {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_LIGHT } };
          }
          if (col === 1) cell.alignment = { vertical: "middle", horizontal: "left" };
          else if (col === 4) cell.alignment = { vertical: "middle", horizontal: "center" };
          else cell.alignment = { vertical: "middle", horizontal: "right" };
        });
        dataRow.getCell(2).numFmt = "#,##0";
        dataRow.getCell(3).numFmt = "#,##0.00";
        dataRow.getCell(5).numFmt = '"$"#,##0.00';
      });

      // Subtotal
      const unidadesUnicas = new Set(c.tipos.map((t) => t.unidad));
      const unidadSubtotal = unidadesUnicas.size === 1 ? [...unidadesUnicas][0] : "";
      const subRow = ws.addRow([`Subtotal ${c.cliente}`, c.viajes, c.cantidad, unidadSubtotal, c.precioTotal]);
      subRow.height = 20;
      subRow.eachCell((cell, col) => {
        cell.font = { bold: true, color: { argb: COLOR_BLACK } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_MED } };
        cell.border = {
          ...thinBorder,
          top: { style: "medium", color: { argb: COLOR_BLACK } },
        };
        if (col === 1) cell.alignment = { vertical: "middle", horizontal: "left" };
        else if (col === 4) cell.alignment = { vertical: "middle", horizontal: "center" };
        else cell.alignment = { vertical: "middle", horizontal: "right" };
      });
      subRow.getCell(2).numFmt = "#,##0";
      subRow.getCell(3).numFmt = "#,##0.00";
      subRow.getCell(5).numFmt = '"$"#,##0.00';

      ws.addRow([]);
    });

    const totalGeneral = {
      viajes: resumenPorCliente.reduce((s, c) => s + c.viajes, 0),
      cantidad: resumenPorCliente.reduce((s, c) => s + c.cantidad, 0),
      precioTotal: resumenPorCliente.reduce((s, c) => s + c.precioTotal, 0),
    };
    const totalRow = ws.addRow([
      "TOTAL GENERAL",
      totalGeneral.viajes,
      totalGeneral.cantidad,
      "",
      totalGeneral.precioTotal,
    ]);
    applyTotalStyle(totalRow);
    totalRow.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    totalRow.getCell(2).alignment = { vertical: "middle", horizontal: "right" };
    totalRow.getCell(3).alignment = { vertical: "middle", horizontal: "right" };
    totalRow.getCell(5).alignment = { vertical: "middle", horizontal: "right" };
    totalRow.getCell(2).numFmt = "#,##0";
    totalRow.getCell(3).numFmt = "#,##0.00";
    totalRow.getCell(5).numFmt = '"$"#,##0.00';

    // ---------- Sheet 2: Liquidación General ----------
    const wsGeneral = wb.addWorksheet("Liquidación General", {
      views: [{ state: "frozen", ySplit: 1 }],
    });

    // Detect if any forma_pago info exists
    const hayFormaPago = resumenPorCliente.some(
      (c) =>
        c.totalesPorFormaPago.efectivo > 0 ||
        c.totalesPorFormaPago.transferencia > 0 ||
        c.totalesPorFormaPago.cuenta_corriente > 0
    );

    const moneyFmt = '"$"#,##0.00;[Red]("$"#,##0.00);"-"';

    if (hayFormaPago) {
      wsGeneral.columns = [
        { width: 36 },
        { width: 18 },
        { width: 18 },
        { width: 18 },
        { width: 18 },
        { width: 20 },
      ];
      const genHeader = wsGeneral.addRow([
        "Cliente",
        "Efectivo",
        "Transferencia",
        "Cta. Corriente",
        "Sin especificar",
        "Precio Total",
      ]);
      applyHeaderStyle(genHeader);

      resumenPorCliente.forEach((c, idx) => {
        const r = wsGeneral.addRow([
          c.cliente,
          c.totalesPorFormaPago.efectivo,
          c.totalesPorFormaPago.transferencia,
          c.totalesPorFormaPago.cuenta_corriente,
          c.totalesPorFormaPago.sin_especificar,
          c.precioTotal,
        ]);
        const zebra = idx % 2 === 1;
        r.eachCell((cell, col) => {
          cell.border = thinBorder;
          if (zebra) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_LIGHT } };
          cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "right" };
          if (col >= 2) cell.numFmt = moneyFmt;
        });
      });

      const sumFP = resumenPorCliente.reduce(
        (acc, c) => ({
          efectivo: acc.efectivo + c.totalesPorFormaPago.efectivo,
          transferencia: acc.transferencia + c.totalesPorFormaPago.transferencia,
          cuenta_corriente: acc.cuenta_corriente + c.totalesPorFormaPago.cuenta_corriente,
          sin_especificar: acc.sin_especificar + c.totalesPorFormaPago.sin_especificar,
        }),
        { efectivo: 0, transferencia: 0, cuenta_corriente: 0, sin_especificar: 0 }
      );

      const genTotal = wsGeneral.addRow([
        "TOTAL",
        sumFP.efectivo,
        sumFP.transferencia,
        sumFP.cuenta_corriente,
        sumFP.sin_especificar,
        totalGeneral.precioTotal,
      ]);
      applyTotalStyle(genTotal);
      genTotal.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      for (let col = 2; col <= 6; col++) {
        genTotal.getCell(col).alignment = { vertical: "middle", horizontal: "right" };
        genTotal.getCell(col).numFmt = moneyFmt;
      }
    } else {
      wsGeneral.columns = [{ width: 36 }, { width: 20 }];
      const genHeader = wsGeneral.addRow(["Cliente", "Precio Total"]);
      applyHeaderStyle(genHeader);

      resumenPorCliente.forEach((c, idx) => {
        const r = wsGeneral.addRow([c.cliente, c.precioTotal]);
        const zebra = idx % 2 === 1;
        r.eachCell((cell, col) => {
          cell.border = thinBorder;
          if (zebra) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_LIGHT } };
          cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "right" };
        });
        r.getCell(2).numFmt = '"$"#,##0.00';
      });

      const genTotal = wsGeneral.addRow(["TOTAL", totalGeneral.precioTotal]);
      applyTotalStyle(genTotal);
      genTotal.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      genTotal.getCell(2).alignment = { vertical: "middle", horizontal: "right" };
      genTotal.getCell(2).numFmt = '"$"#,##0.00';
    }

    // ---------- Sheet 3: Detalle Remitos ----------
    const detalleRemitos = remitosCliente
      .filter((r) => r.tipo_material && selectedTypes.has(r.tipo_material))
      .sort((a, b) => {
        const f = (a.fecha || "").localeCompare(b.fecha || "");
        if (f !== 0) return f;
        return (a.numero || "").localeCompare(b.numero || "");
      });

    const fmtFecha = (f: string | null) => {
      if (!f) return "";
      try {
        return format(parseISO(f), "dd/MM/yyyy");
      } catch {
        return f;
      }
    };

    if (detalleRemitos.length > 0) {
      const wsDetalle = wb.addWorksheet("Detalle Remitos", {
        views: [{ state: "frozen", ySplit: 1 }],
      });
      const headers = [
        "Fecha",
        "N° Remito",
        "Remito Tercero",
        "Cliente",
        "Cliente Destino",
        "Cliente Cantera",
        "Desde",
        "Hasta",
        "Tipo Material",
        "Viajes",
        "Cantidad",
        "Unidad",
        "Precio Unitario",
        "Precio Total",
        "Transporte",
        "Patente",
        "Observaciones",
      ];
      wsDetalle.columns = headers.map((h) => ({
        width: Math.max(h.length + 2, 14),
      }));

      const detHeader = wsDetalle.addRow(headers);
      applyHeaderStyle(detHeader);

      detalleRemitos.forEach((r, idx) => {
        const row = wsDetalle.addRow([
          fmtFecha(r.fecha),
          r.numero || "",
          r.remito_tercero || "",
          r.cliente || "",
          r.cliente_destino || "",
          r.cliente_cantera || "",
          r.desde || "",
          r.hasta || "",
          r.tipo_material || "",
          r.cantidad_viajes || 0,
          r.cantidad || 0,
          r.unidad || "",
          r.precio_unitario || 0,
          r.precio_total || 0,
          r.tipo_transporte || "",
          r.maquinaria?.patente || r.patente_tercero || "",
          r.observaciones || "",
        ]);
        const zebra = idx % 2 === 1;
        row.eachCell((cell) => {
          cell.border = thinBorder;
          if (zebra) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_LIGHT } };
          cell.alignment = { vertical: "middle" };
        });
        row.getCell(10).numFmt = "#,##0";
        row.getCell(11).numFmt = "#,##0.00";
        row.getCell(13).numFmt = '"$"#,##0.00';
        row.getCell(14).numFmt = '"$"#,##0.00';
      });

      wsDetalle.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: 1, column: headers.length },
      };
    }

    for (const sec of ["Materiales", "Máquinas", "Cantera"] as const) {
      const rows = otrosCliente.filter((r) => r.seccion === sec).sort((a, b) => (a.fecha || "").localeCompare(b.fecha || ""));
      if (!rows.length) continue;
      const esCantera = sec === "Cantera";
      const wsO = wb.addWorksheet(`Detalle ${sec}`, { views: [{ state: "frozen", ySplit: 1 }] });
      const hs: string[] = esCantera
        ? [...COLUMNAS_DETALLE_CANTERA]
        : ["Fecha", "N° Remito", "Cliente", "Obra", sec === "Máquinas" ? "Máquina" : "Material", "Cantidad", "Unidad", "Precio Unitario", "Importe"];
      const columnasAnchas = esCantera
        ? ["Cliente", "Desde", "Hasta / Obra", "Sector de obra", "Material", "Transporte", "Vehículo / Patente", "Chofer", "Forma de pago", "Observaciones"]
        : ["Cliente", "Obra", "Material", "Máquina"];
      wsO.columns = hs.map((h) => ({ width: columnasAnchas.includes(h) ? 30 : esCantera ? 18 : 15 }));
      applyHeaderStyle(wsO.addRow(hs));
      rows.forEach((r, idx) => {
        const row = wsO.addRow(esCantera
          ? filaDetalleCantera(r, fmtFecha(r.fecha))
          : [fmtFecha(r.fecha), r.numero, r.cliente, r.obra, r.detalle, r.cantidad, r.unidad, r.precioUnitario, r.importe]);
        row.eachCell((c) => {
          c.border = thinBorder;
          if (esCantera && idx % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COLOR_GRAY_LIGHT } };
        });
        if (esCantera) {
          row.getCell(8).numFmt = "#,##0";
          row.getCell(9).numFmt = "#,##0.00";
          for (let col = 10; col <= 15; col++) row.getCell(col).numFmt = moneyFmt;
        } else {
          row.getCell(8).numFmt = '"$"#,##0.00';
          row.getCell(9).numFmt = '"$"#,##0.00';
        }
      });
      const tot = wsO.addRow(esCantera
        ? filaTotalDetalleCantera(rows)
        : ["TOTAL", "", "", "", "", "", "", "", rows.reduce((s, r) => s + r.importe, 0)]);
      applyTotalStyle(tot);
      if (esCantera) {
        tot.getCell(8).numFmt = "#,##0";
        tot.getCell(9).numFmt = "#,##0.00";
        for (let col = 13; col <= 15; col++) tot.getCell(col).numFmt = moneyFmt;
      } else {
        tot.getCell(9).numFmt = '"$"#,##0.00';
      }
      wsO.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: hs.length } };
    }

    // ---------- Download ----------
    const prefijo = "Liquidacion";
    const clientesArr = [...selectedClientes];
    const sufijo =
      clientesArr.length === 1
        ? clientesArr[0].replace(/\s/g, "_")
        : `${clientesArr.length}_clientes`;
    const fileName = `${prefijo}_${sufijo}_${format(new Date(), "yyyyMMdd")}.xlsx`;

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Excel exportado");
    return true;
  };

  const hasSelection = selectedClientes.size > 0;
  const viajesIncluidos = remitosCliente.filter((r) => !r.tipo_material || selectedTypes.has(r.tipo_material));
  const idsPorTipo = {
    viajes: [...new Set(viajesIncluidos.map((r) => r.id))],
    materiales: [...new Set(otrosCliente.filter((r) => r.seccion === "Materiales").map((r) => r.remitoId))],
    maquinas: [...new Set(otrosCliente.filter((r) => r.seccion === "Máquinas").map((r) => r.remitoId))],
    cantera: [...new Set(otrosCliente.filter((r) => r.seccion === "Cantera").map((r) => r.remitoId))],
  };
  const totalAMarcar = idsPorTipo.viajes.length + idsPorTipo.materiales.length + idsPorTipo.maquinas.length + idsPorTipo.cantera.length;
  const yaLiquidadosEnSeleccion = viajesIncluidos.filter((r) => r.liquidado).length + new Set(otrosCliente.filter((r) => r.liquidado).map((r) => r.remitoId)).size;
  const excluidosLiquidados = incluirLiquidados ? 0 : contarLiquidadosExcluidos(remitosBase, otrosAll, secciones, desde, hasta);
  const sinPrecioSeleccion = viajesIncluidos.filter((r) => !((r.precio_total || 0) + totalItems(itemsMap[r.id]))).length + new Set(otrosCliente.filter((r) => !r.importe).map((r) => r.remitoId)).size;
  const dmy = (f: string) => f.split("-").reverse().join("/");
  const periodo = desde || hasta ? `${desde ? dmy(desde) : "inicio"} al ${hasta ? dmy(hasta) : "hoy"}` : "todas las fechas";
  const marcarLiquidados = async (valor: boolean, confirmar = true) => {
    if (!totalAMarcar) return;
    const msg = valor
      ? `Vas a marcar como LIQUIDADOS:\n\n• ${totalAMarcar} remitos\n• ${selectedClientes.size} ${selectedClientes.size === 1 ? "cliente" : "clientes"}\n• Período: ${periodo}\n• Importe: $${totales.precioTotal.toLocaleString("es-AR")}\n\nDejarán de aparecer en las próximas liquidaciones. ¿Confirmás?`
      : `¿Desmarcar ${totalAMarcar} remitos? Volverán a figurar como pendientes.`;
    if (confirmar && !window.confirm(msg)) return;
    setMarcando(true);
    try {
      let n = 0;
      for (const [tipo, ids] of Object.entries(idsPorTipo)) {
        if (!ids.length) continue;
        const { data, error } = await (supabase as any).rpc("marcar_remitos_liquidados", { _tipo: tipo, _ids: ids, _valor: valor });
        if (error) throw error;
        n += Number(data) || 0;
      }
      toast.success(valor ? `${n} remitos marcados como liquidados` : `${n} remitos vuelven a pendientes`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["remitos"] }),
        qc.invalidateQueries({ queryKey: ["liquidacion_remitos_otros"] }),
        qc.invalidateQueries({ queryKey: ["remitos_materiales"] }),
        qc.invalidateQueries({ queryKey: ["remitos_maquinas"] }),
        qc.invalidateQueries({ queryKey: ["remitos_cantera"] }),
      ]);
    } catch (e: any) {
      toast.error("No se pudo actualizar: " + (e?.message || e));
    } finally {
      setMarcando(false);
    }
  };
  const hacerExcel = quiereExcel && resumen.length > 0;
  const textoAccion = textoAccionLiquidacion(hacerExcel, quiereLiquidar, totalAMarcar);
  const ejecutar = async () => {
    const liquidar = quiereLiquidar && totalAMarcar > 0;
    if (liquidar && !window.confirm(`Vas a marcar como LIQUIDADOS:\n\n• ${totalAMarcar} remitos\n• ${selectedClientes.size} ${selectedClientes.size === 1 ? "cliente" : "clientes"}\n• Período: ${periodo}\n• Importe: $${totales.precioTotal.toLocaleString("es-AR")}\n\nDejarán de aparecer en las próximas liquidaciones. ¿Confirmás?`)) return;
    setMarcando(true);
    try {
      if (hacerExcel) {
        let ok = false;
        try { ok = await exportarExcel(); } catch (e: any) { toast.error("No se pudo exportar el Excel: " + (e?.message || e)); }
        if (!ok) { if (liquidar) toast.error("No se marcó ningún remito como liquidado."); return; }
      }
      if (liquidar) { await marcarLiquidados(true, false); setQuiereLiquidar(false); }
    } finally {
      setMarcando(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Liquidación por Cliente
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label htmlFor="liq-desde" className="text-xs">Desde</Label><Input id="liq-desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="bg-card" /></div>
            <div className="space-y-1"><Label htmlFor="liq-hasta" className="text-xs">Hasta</Label><Input id="liq-hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="bg-card" /></div>
          </div>
          <div>
            <span className="text-sm font-medium text-foreground mb-1 block">Tipos de remito a incluir</span>
            <div className="flex flex-wrap gap-4">
              {(["Viajes", "Materiales", "Máquinas", "Cantera"] as SeccionRemito[]).map((sec) => (
                <label key={sec} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={secciones.has(sec)}
                    onCheckedChange={() => { setSecciones((p) => { const n = new Set(p); if (n.has(sec)) n.delete(sec); else n.add(sec); return n; }); setTypesInitialized(false); }}
                  />
                  {sec}
                </label>
              ))}
              {cargandoOtros && <span className="text-xs text-muted-foreground">Cargando materiales y máquinas…</span>}
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer mt-2">
              <Checkbox checked={incluirLiquidados} onCheckedChange={(v) => { setIncluirLiquidados(!!v); setTypesInitialized(false); }} />
              Incluir remitos ya liquidados
            </label>
            {excluidosLiquidados > 0 && <p className="text-sm font-medium text-destructive mt-2">{excluidosLiquidados} remitos del período ya están liquidados y no se incluyen.</p>}
          </div>
          {/* Clientes multi-select with search */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-foreground">
                Cliente{" "}
                {selectedClientes.size > 0 && (
                  <span className="text-muted-foreground font-normal">
                    ({selectedClientes.size} seleccionados)
                  </span>
                )}
              </label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={selectAllClientes} disabled={filteredClientes.length === 0}>
                  Seleccionar todos
                </Button>
                <Button variant="ghost" size="sm" onClick={deselectAllClientes} disabled={selectedClientes.size === 0}>
                  Ninguno
                </Button>
              </div>
            </div>

            <div className="relative mb-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchCliente}
                onChange={(e) => setSearchCliente(e.target.value)}
                placeholder="Buscar cliente..."
                className="pl-9 bg-card"
              />
            </div>

            <div className="rounded-md border max-h-60 overflow-y-auto bg-card">
              {filteredClientes.length === 0 ? (
                <div className="px-3 py-6 text-sm text-muted-foreground text-center">
                  {clientesUnicos.length > 0 ? "No se encontraron clientes" : cargandoOtros ? "Cargando remitos…" : excluidosLiquidados > 0 ? (
                    <div className="space-y-3">
                      <p className="text-foreground">Los {excluidosLiquidados} remitos de este período ya están liquidados.</p>
                      <Button variant="outline" size="sm" onClick={() => { setIncluirLiquidados(true); setTypesInitialized(false); }}>Mostrar remitos ya liquidados</Button>
                    </div>
                  ) : "No hay remitos en estas fechas para los tipos elegidos"}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {filteredClientes.map((c) => (
                    <li key={c}>
                      <label className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-accent/40">
                        <Checkbox
                          checked={selectedClientes.has(c)}
                          onCheckedChange={() => toggleCliente(c)}
                        />
                        <span className="truncate">{c}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Type checkboxes */}
          {hasSelection && tiposUnicos.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-foreground">
                  Tipos de material a incluir
                </label>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={selectAllTypes}>
                    Todos
                  </Button>
                  <Button variant="ghost" size="sm" onClick={deselectAllTypes}>
                    Ninguno
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {tiposUnicos.map((tipo) => (
                  <label
                    key={tipo}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedTypes.has(tipo)}
                      onCheckedChange={() => toggleType(tipo)}
                    />
                    {tipo}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Summary table */}
          {hasSelection && resumen.length > 0 && (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sección</TableHead>
                      <TableHead>Detalle</TableHead>
                      <TableHead className="text-center">Viajes</TableHead>
                      <TableHead className="text-center">Cantidad</TableHead>
                      <TableHead className="text-center">Unidad</TableHead>
                      <TableHead className="text-right">Precio Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resumen.map((r) => (
                      <TableRow key={r.tipo}>
                        <TableCell className="text-muted-foreground">{r.seccion || "Viajes"}</TableCell>
                        <TableCell className="font-medium">{r.tipo.replace(/^(Materiales|Máquinas|Cantera) · /, "")}</TableCell>
                        <TableCell className="text-center">{r.viajes}</TableCell>
                        <TableCell className="text-center">
                          {r.cantidad.toLocaleString("es-AR")}
                        </TableCell>
                        <TableCell className="text-center">{r.unidad}</TableCell>
                        <TableCell className="text-right">
                          ${r.precioTotal.toLocaleString("es-AR")}
                        </TableCell>
                      </TableRow>
                    ))}
                    {Object.entries(subtotalesSeccion).map(([sec, v]) => (
                      <TableRow key={`sub-${sec}`} className="bg-muted/30">
                        <TableCell colSpan={5} className="font-semibold">Subtotal {sec}</TableCell>
                        <TableCell className="text-right font-semibold">${v.toLocaleString("es-AR")}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-bold">
                      <TableCell colSpan={2}>TOTAL</TableCell>
                      <TableCell className="text-center">{totales.viajes}</TableCell>
                      <TableCell className="text-center">
                        {totales.cantidad.toLocaleString("es-AR")}
                      </TableCell>
                      <TableCell />
                      <TableCell className="text-right">
                        ${totales.precioTotal.toLocaleString("es-AR")}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </>
          )}

          {hasSelection && sinPrecioSeleccion > 0 && (
            <p className="text-sm text-destructive">{sinPrecioSeleccion} remitos sin precio: no suman al total. Revisalos antes de enviar la liquidación.</p>
          )}
          {hasSelection && yaLiquidadosEnSeleccion > 0 && (
            <p className="text-sm text-destructive">Atención: {yaLiquidadosEnSeleccion} remitos de esta liquidación ya figuran como liquidados.</p>
          )}
          {hasSelection && (resumen.length > 0 || totalAMarcar > 0) && (
            <div className="mt-6 rounded-md border p-3 space-y-3">
              <span className="text-sm font-medium text-foreground block">¿Qué querés hacer con esta liquidación?</span>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={quiereExcel} disabled={resumen.length === 0} onCheckedChange={(v) => setQuiereExcel(!!v)} />
                Exportar Excel
              </label>
              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <Checkbox className="mt-0.5" checked={quiereLiquidar} disabled={totalAMarcar === 0} onCheckedChange={(v) => setQuiereLiquidar(!!v)} />
                <span>
                  Marcar los remitos como liquidados
                  <span className="block text-xs text-muted-foreground">Dejan de aparecer en las próximas liquidaciones.</span>
                </span>
              </label>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {esAdmin && yaLiquidadosEnSeleccion > 0 ? (
                  <Button variant="link" size="sm" className="px-0 text-muted-foreground" disabled={marcando} onClick={() => marcarLiquidados(false)}>Desmarcar liquidados</Button>
                ) : <span />}
                <Button disabled={marcando || !textoAccion} onClick={ejecutar} className="gap-2">
                  {marcando ? <Loader2 className="w-4 h-4 animate-spin" /> : hacerExcel ? <Download className="w-4 h-4" /> : null}
                  {textoAccion || "Elegí al menos una opción"}
                </Button>
              </div>
            </div>
          )}
          {hasSelection && remitosCliente.length === 0 && otrosCliente.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              No hay remitos para los clientes seleccionados en el período.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
