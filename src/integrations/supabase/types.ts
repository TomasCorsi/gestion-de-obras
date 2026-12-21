export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      adelantos_personal: {
        Row: {
          aplicado_at: string | null
          created_at: string
          estado: Database["public"]["Enums"]["adelanto_estado"]
          fecha: string
          id: string
          liquidacion_id: string | null
          monto: number
          motivo: string | null
          personal_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicado_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["adelanto_estado"]
          fecha?: string
          id?: string
          liquidacion_id?: string | null
          monto: number
          motivo?: string | null
          personal_id: string
          updated_at?: string
        }
        Update: {
          aplicado_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["adelanto_estado"]
          fecha?: string
          id?: string
          liquidacion_id?: string | null
          monto?: number
          motivo?: string | null
          personal_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "adelantos_personal_liquidacion_id_fkey"
            columns: ["liquidacion_id"]
            isOneToOne: false
            referencedRelation: "liquidaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adelantos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adelantos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adelantos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      cargas_combustible_repartidor: {
        Row: {
          created_at: string | null
          fecha: string
          horas: number | null
          id: string
          km: number | null
          litros: number
          maquinaria_id: string | null
          numero_remito: number | null
          obra_id: string | null
          observaciones: string | null
          operador_id: string | null
          parte_diario_id: string | null
          repartidor_id: string | null
          tipo_movimiento: string
          tipo_operador: string | null
          tipo_producto: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          fecha: string
          horas?: number | null
          id?: string
          km?: number | null
          litros?: number
          maquinaria_id?: string | null
          numero_remito?: number | null
          obra_id?: string | null
          observaciones?: string | null
          operador_id?: string | null
          parte_diario_id?: string | null
          repartidor_id?: string | null
          tipo_movimiento?: string
          tipo_operador?: string | null
          tipo_producto?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          fecha?: string
          horas?: number | null
          id?: string
          km?: number | null
          litros?: number
          maquinaria_id?: string | null
          numero_remito?: number | null
          obra_id?: string | null
          observaciones?: string | null
          operador_id?: string | null
          parte_diario_id?: string | null
          repartidor_id?: string | null
          tipo_movimiento?: string
          tipo_operador?: string | null
          tipo_producto?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cargas_combustible_repartidor_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_parte_diario_id_fkey"
            columns: ["parte_diario_id"]
            isOneToOne: false
            referencedRelation: "partes_diarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_repartidor_id_fkey"
            columns: ["repartidor_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_repartidor_id_fkey"
            columns: ["repartidor_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargas_combustible_repartidor_repartidor_id_fkey"
            columns: ["repartidor_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      certificado_conceptos: {
        Row: {
          activo: boolean
          cantidad_total: number
          categoria: string
          created_at: string
          etapa: string | null
          id: string
          nombre: string
          obra_id: string
          orden: number
          precio_unitario: number
          tipo: string
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          cantidad_total?: number
          categoria?: string
          created_at?: string
          etapa?: string | null
          id?: string
          nombre: string
          obra_id: string
          orden?: number
          precio_unitario?: number
          tipo?: string
          unidad: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          cantidad_total?: number
          categoria?: string
          created_at?: string
          etapa?: string | null
          id?: string
          nombre?: string
          obra_id?: string
          orden?: number
          precio_unitario?: number
          tipo?: string
          unidad?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificado_conceptos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      certificado_items: {
        Row: {
          cantidad: number
          certificado_id: string
          concepto_id: string | null
          created_at: string
          descripcion: string
          etapa: string | null
          id: string
          observaciones: string | null
          precio_unitario: number
          seccion: string | null
          subtotal: number
          unidad: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          certificado_id: string
          concepto_id?: string | null
          created_at?: string
          descripcion: string
          etapa?: string | null
          id?: string
          observaciones?: string | null
          precio_unitario?: number
          seccion?: string | null
          subtotal?: number
          unidad: string
        }
        Update: {
          cantidad?: number
          certificado_id?: string
          concepto_id?: string | null
          created_at?: string
          descripcion?: string
          etapa?: string | null
          id?: string
          observaciones?: string | null
          precio_unitario?: number
          seccion?: string | null
          subtotal?: number
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificado_items_certificado_id_fkey"
            columns: ["certificado_id"]
            isOneToOne: false
            referencedRelation: "certificados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificado_items_concepto_id_fkey"
            columns: ["concepto_id"]
            isOneToOne: false
            referencedRelation: "certificado_conceptos"
            referencedColumns: ["id"]
          },
        ]
      }
      certificado_pagos: {
        Row: {
          banco: string | null
          certificado_id: string
          comprobante_url: string | null
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
          metodo: string | null
          monto: number
          referencia: string | null
        }
        ComputedFields: never
        Insert: {
          banco?: string | null
          certificado_id: string
          comprobante_url?: string | null
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          metodo?: string | null
          monto?: number
          referencia?: string | null
        }
        Update: {
          banco?: string | null
          certificado_id?: string
          comprobante_url?: string | null
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          metodo?: string | null
          monto?: number
          referencia?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certificado_pagos_certificado_id_fkey"
            columns: ["certificado_id"]
            isOneToOne: false
            referencedRelation: "certificados"
            referencedColumns: ["id"]
          },
        ]
      }
      certificados: {
        Row: {
          anticipo_porcentaje: number
          created_at: string
          estado: Database["public"]["Enums"]["estado_certificado"]
          fecha_certificado: string
          fecha_emision: string | null
          id: string
          incluir_iva: boolean
          iva: number
          numero: string
          obra_id: string
          observaciones: string | null
          periodo: string
          subtotal: number
          tipo: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anticipo_porcentaje?: number
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_certificado"]
          fecha_certificado?: string
          fecha_emision?: string | null
          id?: string
          incluir_iva?: boolean
          iva?: number
          numero: string
          obra_id: string
          observaciones?: string | null
          periodo: string
          subtotal?: number
          tipo?: string
          total?: number
          updated_at?: string
        }
        Update: {
          anticipo_porcentaje?: number
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_certificado"]
          fecha_certificado?: string
          fecha_emision?: string | null
          id?: string
          incluir_iva?: boolean
          iva?: number
          numero?: string
          obra_id?: string
          observaciones?: string | null
          periodo?: string
          subtotal?: number
          tipo?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          activo: boolean
          contacto: string | null
          created_at: string
          cuit: string | null
          direccion: string | null
          email: string | null
          id: string
          localidad: string | null
          nombre: string
          observaciones: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          contacto?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          localidad?: string | null
          nombre: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          contacto?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          localidad?: string | null
          nombre?: string
          observaciones?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contab_asiento_lineas: {
        Row: {
          asiento_id: string
          cotizacion: number
          created_at: string
          cuenta_id: string | null
          debe: number
          descripcion: string | null
          haber: number
          id: string
          importe_origen: number | null
          item_id: string | null
          maquinaria_id: string | null
          moneda: string
          obra_id: string | null
          orden: number
          regla_cuenta: string | null
        }
        ComputedFields: never
        Insert: {
          asiento_id: string
          cotizacion?: number
          created_at?: string
          cuenta_id?: string | null
          debe?: number
          descripcion?: string | null
          haber?: number
          id?: string
          importe_origen?: number | null
          item_id?: string | null
          maquinaria_id?: string | null
          moneda?: string
          obra_id?: string | null
          orden?: number
          regla_cuenta?: string | null
        }
        Update: {
          asiento_id?: string
          cotizacion?: number
          created_at?: string
          cuenta_id?: string | null
          debe?: number
          descripcion?: string | null
          haber?: number
          id?: string
          importe_origen?: number | null
          item_id?: string | null
          maquinaria_id?: string | null
          moneda?: string
          obra_id?: string | null
          orden?: number
          regla_cuenta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contab_asiento_lineas_asiento_id_fkey"
            columns: ["asiento_id"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["asiento_id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_asiento_id_fkey"
            columns: ["asiento_id"]
            isOneToOne: false
            referencedRelation: "contab_asientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobante_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_asientos: {
        Row: {
          clave_evento: string
          comprobante_id: string | null
          confirmado_at: string | null
          confirmado_por: string | null
          created_at: string
          created_by: string | null
          descripcion: string
          ejercicio_id: string | null
          estado: string
          fecha: string
          id: string
          motivo: string | null
          numero: number
          numero_ejercicio: number | null
          origen: string | null
          origen_id: string | null
          origen_tipo: string | null
          pago_id: string | null
          periodo_id: string | null
          reversa_de: string | null
          revertido_por: string | null
          total_debe: number
          total_haber: number
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          clave_evento?: string
          comprobante_id?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          created_at?: string
          created_by?: string | null
          descripcion: string
          ejercicio_id?: string | null
          estado?: string
          fecha: string
          id?: string
          motivo?: string | null
          numero?: number
          numero_ejercicio?: number | null
          origen?: string | null
          origen_id?: string | null
          origen_tipo?: string | null
          pago_id?: string | null
          periodo_id?: string | null
          reversa_de?: string | null
          revertido_por?: string | null
          total_debe?: number
          total_haber?: number
          updated_at?: string
          version?: number
        }
        Update: {
          clave_evento?: string
          comprobante_id?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          created_at?: string
          created_by?: string | null
          descripcion?: string
          ejercicio_id?: string | null
          estado?: string
          fecha?: string
          id?: string
          motivo?: string | null
          numero?: number
          numero_ejercicio?: number | null
          origen?: string | null
          origen_id?: string | null
          origen_tipo?: string | null
          pago_id?: string | null
          periodo_id?: string | null
          reversa_de?: string | null
          revertido_por?: string | null
          total_debe?: number
          total_haber?: number
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contab_asientos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_ejercicio_id_fkey"
            columns: ["ejercicio_id"]
            isOneToOne: false
            referencedRelation: "contab_ejercicios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_pago_id_fkey"
            columns: ["pago_id"]
            isOneToOne: false
            referencedRelation: "contab_pagos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_periodo_id_fkey"
            columns: ["periodo_id"]
            isOneToOne: false
            referencedRelation: "contab_periodos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_reversa_de_fkey"
            columns: ["reversa_de"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["asiento_id"]
          },
          {
            foreignKeyName: "contab_asientos_reversa_de_fkey"
            columns: ["reversa_de"]
            isOneToOne: false
            referencedRelation: "contab_asientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_revertido_por_fkey"
            columns: ["revertido_por"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["asiento_id"]
          },
          {
            foreignKeyName: "contab_asientos_revertido_por_fkey"
            columns: ["revertido_por"]
            isOneToOne: false
            referencedRelation: "contab_asientos"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_auditoria: {
        Row: {
          accion: string
          antes: Json | null
          created_at: string
          despues: Json | null
          id: number
          registro_id: string | null
          tabla: string
          usuario: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          antes?: Json | null
          created_at?: string
          despues?: Json | null
          id?: number
          registro_id?: string | null
          tabla: string
          usuario?: string | null
        }
        Update: {
          accion?: string
          antes?: Json | null
          created_at?: string
          despues?: Json | null
          id?: number
          registro_id?: string | null
          tabla?: string
          usuario?: string | null
        }
        Relationships: []
      }
      contab_cbte_remitos: {
        Row: {
          comprobante_id: string
          created_at: string
          id: string
          remito_id: string
          remito_tipo: string
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          created_at?: string
          id?: string
          remito_id: string
          remito_tipo: string
        }
        Update: {
          comprobante_id?: string
          created_at?: string
          id?: string
          remito_id?: string
          remito_tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_cbte_remitos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_centros_costo: {
        Row: {
          activo: boolean
          codigo: string
          created_at: string
          created_by: string | null
          id: string
          nombre: string
          orden: number
          tipo: string
          updated_at: string
          vigente_desde: string
          vigente_hasta: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          codigo: string
          created_at?: string
          created_by?: string | null
          id?: string
          nombre: string
          orden?: number
          tipo?: string
          updated_at?: string
          vigente_desde?: string
          vigente_hasta?: string | null
        }
        Update: {
          activo?: boolean
          codigo?: string
          created_at?: string
          created_by?: string | null
          id?: string
          nombre?: string
          orden?: number
          tipo?: string
          updated_at?: string
          vigente_desde?: string
          vigente_hasta?: string | null
        }
        Relationships: []
      }
      contab_comprobante_items: {
        Row: {
          alicuota_iva: number
          cantidad: number
          comprobante_id: string
          concepto_fiscal: string
          created_at: string
          cuenta_id: string | null
          descripcion: string
          id: string
          iva: number
          maquinaria_id: string | null
          neto: number
          obra_id: string | null
          oc_linea_id: string | null
          orden: number
          precio_unit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alicuota_iva?: number
          cantidad?: number
          comprobante_id: string
          concepto_fiscal?: string
          created_at?: string
          cuenta_id?: string | null
          descripcion: string
          id?: string
          iva?: number
          maquinaria_id?: string | null
          neto?: number
          obra_id?: string | null
          oc_linea_id?: string | null
          orden?: number
          precio_unit?: number
          updated_at?: string
        }
        Update: {
          alicuota_iva?: number
          cantidad?: number
          comprobante_id?: string
          concepto_fiscal?: string
          created_at?: string
          cuenta_id?: string | null
          descripcion?: string
          id?: string
          iva?: number
          maquinaria_id?: string | null
          neto?: number
          obra_id?: string | null
          oc_linea_id?: string | null
          orden?: number
          precio_unit?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_comprobante_items_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobante_items_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobante_items_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobante_items_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_comprobantes: {
        Row: {
          anulado_at: string | null
          asiento_id: string | null
          cae: string | null
          cae_vto: string | null
          condicion_venta: string | null
          confirmado_at: string | null
          confirmado_por: string | null
          cotizacion: number
          created_at: string
          created_by: string | null
          empresa_id: string | null
          es_venta: boolean
          estado: Database["public"]["Enums"]["contab_cbte_estado"]
          exento: number
          fecha: string
          fecha_vto: string | null
          fiscal_condicion_iva:
            | Database["public"]["Enums"]["contab_cond_iva"]
            | null
          fiscal_doc_numero: string | null
          fiscal_doc_tipo: string | null
          fiscal_domicilio: string | null
          fiscal_razon_social: string | null
          id: string
          iva_105: number
          iva_21: number
          iva_27: number
          letra: string | null
          maquinaria_id: string | null
          moneda: string
          neto_0: number
          neto_105: number
          neto_21: number
          neto_27: number
          no_gravado: number
          numero: number
          obra_id: string | null
          observaciones: string | null
          oc_snapshot: Json | null
          orden_compra_id: string | null
          perc_iibb: number
          perc_iva: number
          perc_otras: number
          plazo_dias: number | null
          punto_venta: number
          referencia_cliente: string | null
          tercero_id: string | null
          tipo: Database["public"]["Enums"]["contab_cbte_tipo"]
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anulado_at?: string | null
          asiento_id?: string | null
          cae?: string | null
          cae_vto?: string | null
          condicion_venta?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          cotizacion?: number
          created_at?: string
          created_by?: string | null
          empresa_id?: string | null
          es_venta?: boolean
          estado?: Database["public"]["Enums"]["contab_cbte_estado"]
          exento?: number
          fecha: string
          fecha_vto?: string | null
          fiscal_condicion_iva?:
            | Database["public"]["Enums"]["contab_cond_iva"]
            | null
          fiscal_doc_numero?: string | null
          fiscal_doc_tipo?: string | null
          fiscal_domicilio?: string | null
          fiscal_razon_social?: string | null
          id?: string
          iva_105?: number
          iva_21?: number
          iva_27?: number
          letra?: string | null
          maquinaria_id?: string | null
          moneda?: string
          neto_0?: number
          neto_105?: number
          neto_21?: number
          neto_27?: number
          no_gravado?: number
          numero: number
          obra_id?: string | null
          observaciones?: string | null
          oc_snapshot?: Json | null
          orden_compra_id?: string | null
          perc_iibb?: number
          perc_iva?: number
          perc_otras?: number
          plazo_dias?: number | null
          punto_venta?: number
          referencia_cliente?: string | null
          tercero_id?: string | null
          tipo: Database["public"]["Enums"]["contab_cbte_tipo"]
          total?: number
          updated_at?: string
        }
        Update: {
          anulado_at?: string | null
          asiento_id?: string | null
          cae?: string | null
          cae_vto?: string | null
          condicion_venta?: string | null
          confirmado_at?: string | null
          confirmado_por?: string | null
          cotizacion?: number
          created_at?: string
          created_by?: string | null
          empresa_id?: string | null
          es_venta?: boolean
          estado?: Database["public"]["Enums"]["contab_cbte_estado"]
          exento?: number
          fecha?: string
          fecha_vto?: string | null
          fiscal_condicion_iva?:
            | Database["public"]["Enums"]["contab_cond_iva"]
            | null
          fiscal_doc_numero?: string | null
          fiscal_doc_tipo?: string | null
          fiscal_domicilio?: string | null
          fiscal_razon_social?: string | null
          id?: string
          iva_105?: number
          iva_21?: number
          iva_27?: number
          letra?: string | null
          maquinaria_id?: string | null
          moneda?: string
          neto_0?: number
          neto_105?: number
          neto_21?: number
          neto_27?: number
          no_gravado?: number
          numero?: number
          obra_id?: string | null
          observaciones?: string | null
          oc_snapshot?: Json | null
          orden_compra_id?: string | null
          perc_iibb?: number
          perc_iva?: number
          perc_otras?: number
          plazo_dias?: number | null
          punto_venta?: number
          referencia_cliente?: string | null
          tercero_id?: string | null
          tipo?: Database["public"]["Enums"]["contab_cbte_tipo"]
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_comprobantes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "contab_empresa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobantes_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobantes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobantes_orden_compra_id_fkey"
            columns: ["orden_compra_id"]
            isOneToOne: false
            referencedRelation: "ordenes_compra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_comprobantes_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: false
            referencedRelation: "contab_terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_cuentas_config: {
        Row: {
          clave: string
          cuenta_id: string
          descripcion: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          clave: string
          cuenta_id: string
          descripcion?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          clave?: string
          cuenta_id?: string
          descripcion?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contab_cuentas_config_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_ejercicios: {
        Row: {
          cerrado_at: string | null
          cerrado_por: string | null
          created_at: string
          created_by: string | null
          estado: string
          fecha_desde: string
          fecha_hasta: string
          id: string
          nombre: string
          ultimo_numero: number
        }
        ComputedFields: never
        Insert: {
          cerrado_at?: string | null
          cerrado_por?: string | null
          created_at?: string
          created_by?: string | null
          estado?: string
          fecha_desde: string
          fecha_hasta: string
          id?: string
          nombre: string
          ultimo_numero?: number
        }
        Update: {
          cerrado_at?: string | null
          cerrado_por?: string | null
          created_at?: string
          created_by?: string | null
          estado?: string
          fecha_desde?: string
          fecha_hasta?: string
          id?: string
          nombre?: string
          ultimo_numero?: number
        }
        Relationships: []
      }
      contab_empresa: {
        Row: {
          activa: boolean
          condicion_iva: Database["public"]["Enums"]["contab_cond_iva"]
          cp: string | null
          created_at: string
          cuit: string
          domicilio_fiscal: string | null
          email: string | null
          id: string
          iibb: string | null
          inicio_actividades: string | null
          localidad: string | null
          logo_url: string | null
          nombre_fantasia: string | null
          pie_factura: string | null
          provincia: string | null
          razon_social: string
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          condicion_iva?: Database["public"]["Enums"]["contab_cond_iva"]
          cp?: string | null
          created_at?: string
          cuit: string
          domicilio_fiscal?: string | null
          email?: string | null
          id?: string
          iibb?: string | null
          inicio_actividades?: string | null
          localidad?: string | null
          logo_url?: string | null
          nombre_fantasia?: string | null
          pie_factura?: string | null
          provincia?: string | null
          razon_social: string
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activa?: boolean
          condicion_iva?: Database["public"]["Enums"]["contab_cond_iva"]
          cp?: string | null
          created_at?: string
          cuit?: string
          domicilio_fiscal?: string | null
          email?: string | null
          id?: string
          iibb?: string | null
          inicio_actividades?: string | null
          localidad?: string | null
          logo_url?: string | null
          nombre_fantasia?: string | null
          pie_factura?: string | null
          provincia?: string | null
          razon_social?: string
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contab_imputaciones_analiticas: {
        Row: {
          centro_codigo_snap: string | null
          centro_id_snap: string | null
          centro_nombre_snap: string | null
          created_at: string
          created_by: string | null
          id: string
          importe: number
          item_id: string | null
          linea_id: string
          maquinaria_id: string | null
          naturaleza: string
          nota: string | null
          obra_atribucion: string | null
          obra_id: string | null
          origen_fuente: string
          origen_imputacion_id: string | null
          reparto_id: string | null
          signo: number
          subcentro_codigo_snap: string | null
          subcentro_id: string
          subcentro_nombre_snap: string | null
          tipo_movimiento: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          centro_codigo_snap?: string | null
          centro_id_snap?: string | null
          centro_nombre_snap?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          importe: number
          item_id?: string | null
          linea_id: string
          maquinaria_id?: string | null
          naturaleza: string
          nota?: string | null
          obra_atribucion?: string | null
          obra_id?: string | null
          origen_fuente?: string
          origen_imputacion_id?: string | null
          reparto_id?: string | null
          signo?: number
          subcentro_codigo_snap?: string | null
          subcentro_id: string
          subcentro_nombre_snap?: string | null
          tipo_movimiento?: string
          updated_at?: string
        }
        Update: {
          centro_codigo_snap?: string | null
          centro_id_snap?: string | null
          centro_nombre_snap?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          importe?: number
          item_id?: string | null
          linea_id?: string
          maquinaria_id?: string | null
          naturaleza?: string
          nota?: string | null
          obra_atribucion?: string | null
          obra_id?: string | null
          origen_fuente?: string
          origen_imputacion_id?: string | null
          reparto_id?: string | null
          signo?: number
          subcentro_codigo_snap?: string | null
          subcentro_id?: string
          subcentro_nombre_snap?: string | null
          tipo_movimiento?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_imputaciones_analiticas_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: false
            referencedRelation: "contab_asiento_lineas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_origen_imputacion_id_fkey"
            columns: ["origen_imputacion_id"]
            isOneToOne: false
            referencedRelation: "contab_analitica_efecto"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_origen_imputacion_id_fkey"
            columns: ["origen_imputacion_id"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_origen_imputacion_id_fkey"
            columns: ["origen_imputacion_id"]
            isOneToOne: false
            referencedRelation: "contab_imputaciones_analiticas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_subcentro_id_fkey"
            columns: ["subcentro_id"]
            isOneToOne: false
            referencedRelation: "contab_subcentros_costo"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_item_repartos: {
        Row: {
          ajuste_redondeo: number
          created_at: string
          created_by: string | null
          id: string
          importe: number
          importe_efectivo: number | null
          item_id: string
          maquinaria_id: string | null
          modo: string
          nota: string | null
          obra_atribucion: string | null
          obra_id: string | null
          porcentaje: number | null
          subcentro_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ajuste_redondeo?: number
          created_at?: string
          created_by?: string | null
          id?: string
          importe: number
          importe_efectivo?: never
          item_id: string
          maquinaria_id?: string | null
          modo: string
          nota?: string | null
          obra_atribucion?: string | null
          obra_id?: string | null
          porcentaje?: number | null
          subcentro_id: string
          updated_at?: string
        }
        Update: {
          ajuste_redondeo?: number
          created_at?: string
          created_by?: string | null
          id?: string
          importe?: number
          importe_efectivo?: never
          item_id?: string
          maquinaria_id?: string | null
          modo?: string
          nota?: string | null
          obra_atribucion?: string | null
          obra_id?: string | null
          porcentaje?: number | null
          subcentro_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_item_repartos_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobante_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_item_repartos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_item_repartos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_item_repartos_subcentro_id_fkey"
            columns: ["subcentro_id"]
            isOneToOne: false
            referencedRelation: "contab_subcentros_costo"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_oc_decisiones: {
        Row: {
          accion: string
          comprobante_id: string | null
          created_at: string
          firma: Json | null
          id: string
          motivo: string
          orden_compra_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          accion: string
          comprobante_id?: string | null
          created_at?: string
          firma?: Json | null
          id?: string
          motivo: string
          orden_compra_id: string
          usuario_id: string
        }
        Update: {
          accion?: string
          comprobante_id?: string | null
          created_at?: string
          firma?: Json | null
          id?: string
          motivo?: string
          orden_compra_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_oc_decisiones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_oc_decisiones_orden_compra_id_fkey"
            columns: ["orden_compra_id"]
            isOneToOne: false
            referencedRelation: "ordenes_compra"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_pago_aplicaciones: {
        Row: {
          comprobante_id: string
          created_at: string
          id: string
          importe: number
          pago_id: string
        }
        ComputedFields: never
        Insert: {
          comprobante_id: string
          created_at?: string
          id?: string
          importe: number
          pago_id: string
        }
        Update: {
          comprobante_id?: string
          created_at?: string
          id?: string
          importe?: number
          pago_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_pago_aplicaciones_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pago_aplicaciones_pago_id_fkey"
            columns: ["pago_id"]
            isOneToOne: false
            referencedRelation: "contab_pagos"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_pago_valores: {
        Row: {
          cheque_banco: string | null
          cheque_cuit: string | null
          cheque_estado: string
          cheque_fecha_pago: string | null
          cheque_librador: string | null
          cheque_numero: string | null
          cheque_origen: string | null
          cheque_tercero_id: string | null
          cotizacion: number
          created_at: string
          cuenta_id: string | null
          id: string
          importe: number
          importe_moneda: number
          medio: Database["public"]["Enums"]["contab_pago_medio"]
          moneda: string
          orden: number
          pago_id: string
          referencia: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cheque_banco?: string | null
          cheque_cuit?: string | null
          cheque_estado?: string
          cheque_fecha_pago?: string | null
          cheque_librador?: string | null
          cheque_numero?: string | null
          cheque_origen?: string | null
          cheque_tercero_id?: string | null
          cotizacion?: number
          created_at?: string
          cuenta_id?: string | null
          id?: string
          importe: number
          importe_moneda: number
          medio: Database["public"]["Enums"]["contab_pago_medio"]
          moneda?: string
          orden?: number
          pago_id: string
          referencia?: string | null
          updated_at?: string
        }
        Update: {
          cheque_banco?: string | null
          cheque_cuit?: string | null
          cheque_estado?: string
          cheque_fecha_pago?: string | null
          cheque_librador?: string | null
          cheque_numero?: string | null
          cheque_origen?: string | null
          cheque_tercero_id?: string | null
          cotizacion?: number
          created_at?: string
          cuenta_id?: string | null
          id?: string
          importe?: number
          importe_moneda?: number
          medio?: Database["public"]["Enums"]["contab_pago_medio"]
          moneda?: string
          orden?: number
          pago_id?: string
          referencia?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_pago_valores_cheque_tercero_id_fkey"
            columns: ["cheque_tercero_id"]
            isOneToOne: false
            referencedRelation: "contab_pago_valores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pago_valores_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pago_valores_pago_id_fkey"
            columns: ["pago_id"]
            isOneToOne: false
            referencedRelation: "contab_pagos"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_pagos: {
        Row: {
          asiento_id: string | null
          comprobante_id: string | null
          concepto: string | null
          created_at: string
          created_by: string | null
          cuenta_debe_id: string | null
          cuenta_id: string | null
          es_cobro: boolean
          fecha: string
          id: string
          importe_declarado: number | null
          maquinaria_id: string | null
          medio: Database["public"]["Enums"]["contab_pago_medio"]
          moneda_declarada: string
          monto: number
          numero_op: number | null
          obra_id: string | null
          observaciones: string | null
          recibo_letra: string
          recibo_numero: string | null
          recibo_provisorio: string | null
          referencia: string | null
          ret_ganancias: number
          ret_iibb: number
          ret_iva: number
          tercero_id: string | null
          tipo_op: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asiento_id?: string | null
          comprobante_id?: string | null
          concepto?: string | null
          created_at?: string
          created_by?: string | null
          cuenta_debe_id?: string | null
          cuenta_id?: string | null
          es_cobro?: boolean
          fecha: string
          id?: string
          importe_declarado?: number | null
          maquinaria_id?: string | null
          medio?: Database["public"]["Enums"]["contab_pago_medio"]
          moneda_declarada?: string
          monto?: number
          numero_op?: number | null
          obra_id?: string | null
          observaciones?: string | null
          recibo_letra?: string
          recibo_numero?: string | null
          recibo_provisorio?: string | null
          referencia?: string | null
          ret_ganancias?: number
          ret_iibb?: number
          ret_iva?: number
          tercero_id?: string | null
          tipo_op?: string
          updated_at?: string
        }
        Update: {
          asiento_id?: string | null
          comprobante_id?: string | null
          concepto?: string | null
          created_at?: string
          created_by?: string | null
          cuenta_debe_id?: string | null
          cuenta_id?: string | null
          es_cobro?: boolean
          fecha?: string
          id?: string
          importe_declarado?: number | null
          maquinaria_id?: string | null
          medio?: Database["public"]["Enums"]["contab_pago_medio"]
          moneda_declarada?: string
          monto?: number
          numero_op?: number | null
          obra_id?: string | null
          observaciones?: string | null
          recibo_letra?: string
          recibo_numero?: string | null
          recibo_provisorio?: string | null
          referencia?: string | null
          ret_ganancias?: number
          ret_iibb?: number
          ret_iva?: number
          tercero_id?: string | null
          tipo_op?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_pagos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pagos_cuenta_debe_id_fkey"
            columns: ["cuenta_debe_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pagos_cuenta_id_fkey"
            columns: ["cuenta_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pagos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pagos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_pagos_tercero_id_fkey"
            columns: ["tercero_id"]
            isOneToOne: false
            referencedRelation: "contab_terceros"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_periodos: {
        Row: {
          anio: number
          cerrado_at: string | null
          cerrado_por: string | null
          ejercicio_id: string
          estado: string
          fecha_desde: string
          fecha_hasta: string
          id: string
          mes: number
          motivo_reapertura: string | null
          reabierto_at: string | null
          reabierto_por: string | null
        }
        ComputedFields: never
        Insert: {
          anio: number
          cerrado_at?: string | null
          cerrado_por?: string | null
          ejercicio_id: string
          estado?: string
          fecha_desde: string
          fecha_hasta: string
          id?: string
          mes: number
          motivo_reapertura?: string | null
          reabierto_at?: string | null
          reabierto_por?: string | null
        }
        Update: {
          anio?: number
          cerrado_at?: string | null
          cerrado_por?: string | null
          ejercicio_id?: string
          estado?: string
          fecha_desde?: string
          fecha_hasta?: string
          id?: string
          mes?: number
          motivo_reapertura?: string | null
          reabierto_at?: string | null
          reabierto_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contab_periodos_ejercicio_id_fkey"
            columns: ["ejercicio_id"]
            isOneToOne: false
            referencedRelation: "contab_ejercicios"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_plan_cuentas: {
        Row: {
          activa: boolean
          codigo: string
          contad_mon: string | null
          created_at: string
          descripcion: string | null
          id: string
          imputable: boolean
          nombre: string
          parent_id: string | null
          requiere_analitica: boolean
          tipo: Database["public"]["Enums"]["contab_cuenta_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          codigo: string
          contad_mon?: string | null
          created_at?: string
          descripcion?: string | null
          id?: string
          imputable?: boolean
          nombre: string
          parent_id?: string | null
          requiere_analitica?: boolean
          tipo: Database["public"]["Enums"]["contab_cuenta_tipo"]
          updated_at?: string
        }
        Update: {
          activa?: boolean
          codigo?: string
          contad_mon?: string | null
          created_at?: string
          descripcion?: string | null
          id?: string
          imputable?: boolean
          nombre?: string
          parent_id?: string | null
          requiere_analitica?: boolean
          tipo?: Database["public"]["Enums"]["contab_cuenta_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_plan_cuentas_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_puntos_venta: {
        Row: {
          activo: boolean
          created_at: string
          descripcion: string | null
          empresa_id: string
          id: string
          numero: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          created_at?: string
          descripcion?: string | null
          empresa_id: string
          id?: string
          numero: number
          updated_at?: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          descripcion?: string | null
          empresa_id?: string
          id?: string
          numero?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_puntos_venta_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "contab_empresa"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_respaldo_funciones: {
        Row: {
          acl: string | null
          created_at: string
          definicion: string
          fase: string
          firma: string
          id: number
          nombre: string
          owner_oid: unknown
        }
        ComputedFields: never
        Insert: {
          acl?: string | null
          created_at?: string
          definicion: string
          fase: string
          firma: string
          id?: number
          nombre: string
          owner_oid: unknown
        }
        Update: {
          acl?: string | null
          created_at?: string
          definicion?: string
          fase?: string
          firma?: string
          id?: number
          nombre?: string
          owner_oid?: unknown
        }
        Relationships: []
      }
      contab_reversa_permisos: {
        Row: {
          asiento_reversa_id: string
          txid: number
        }
        ComputedFields: never
        Insert: {
          asiento_reversa_id: string
          txid?: number
        }
        Update: {
          asiento_reversa_id?: string
          txid?: number
        }
        Relationships: []
      }
      contab_subcentros_costo: {
        Row: {
          activo: boolean
          centro_id: string
          codigo: string
          created_at: string
          created_by: string | null
          id: string
          maquinaria_id: string | null
          nombre: string
          obra_id: string | null
          updated_at: string
          vigente_desde: string
          vigente_hasta: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          centro_id: string
          codigo: string
          created_at?: string
          created_by?: string | null
          id?: string
          maquinaria_id?: string | null
          nombre: string
          obra_id?: string | null
          updated_at?: string
          vigente_desde?: string
          vigente_hasta?: string | null
        }
        Update: {
          activo?: boolean
          centro_id?: string
          codigo?: string
          created_at?: string
          created_by?: string | null
          id?: string
          maquinaria_id?: string | null
          nombre?: string
          obra_id?: string | null
          updated_at?: string
          vigente_desde?: string
          vigente_hasta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contab_subcentros_costo_centro_id_fkey"
            columns: ["centro_id"]
            isOneToOne: false
            referencedRelation: "contab_centros_costo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_subcentros_costo_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_subcentros_costo_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_terceros: {
        Row: {
          activo: boolean
          banco: string | null
          cbu: string | null
          cbu_alias: string | null
          cliente_id: string | null
          condicion_iva: Database["public"]["Enums"]["contab_cond_iva"]
          cp: string | null
          created_at: string
          cuenta_deudores_id: string | null
          cuenta_proveedores_id: string | null
          cuit: string | null
          doc_numero: string | null
          doc_tipo: string
          domicilio: string | null
          domicilio_fiscal: string | null
          email: string | null
          exencion_detalle: string | null
          exencion_vigencia_hasta: string | null
          ganancias_regimen: string | null
          id: string
          iibb_condicion: string | null
          iibb_jurisdiccion: string | null
          iibb_numero: string | null
          localidad: string | null
          notas: string | null
          numero_cuenta: string | null
          plazo_pago_dias: number | null
          proveedor_id: string | null
          provincia: string | null
          razon_social: string
          telefono: string | null
          tipo: Database["public"]["Enums"]["contab_tercero_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          banco?: string | null
          cbu?: string | null
          cbu_alias?: string | null
          cliente_id?: string | null
          condicion_iva?: Database["public"]["Enums"]["contab_cond_iva"]
          cp?: string | null
          created_at?: string
          cuenta_deudores_id?: string | null
          cuenta_proveedores_id?: string | null
          cuit?: string | null
          doc_numero?: never
          doc_tipo?: string
          domicilio?: string | null
          domicilio_fiscal?: string | null
          email?: string | null
          exencion_detalle?: string | null
          exencion_vigencia_hasta?: string | null
          ganancias_regimen?: string | null
          id?: string
          iibb_condicion?: string | null
          iibb_jurisdiccion?: string | null
          iibb_numero?: string | null
          localidad?: string | null
          notas?: string | null
          numero_cuenta?: string | null
          plazo_pago_dias?: number | null
          proveedor_id?: string | null
          provincia?: string | null
          razon_social: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["contab_tercero_tipo"]
          updated_at?: string
        }
        Update: {
          activo?: boolean
          banco?: string | null
          cbu?: string | null
          cbu_alias?: string | null
          cliente_id?: string | null
          condicion_iva?: Database["public"]["Enums"]["contab_cond_iva"]
          cp?: string | null
          created_at?: string
          cuenta_deudores_id?: string | null
          cuenta_proveedores_id?: string | null
          cuit?: string | null
          doc_numero?: never
          doc_tipo?: string
          domicilio?: string | null
          domicilio_fiscal?: string | null
          email?: string | null
          exencion_detalle?: string | null
          exencion_vigencia_hasta?: string | null
          ganancias_regimen?: string | null
          id?: string
          iibb_condicion?: string | null
          iibb_jurisdiccion?: string | null
          iibb_numero?: string | null
          localidad?: string | null
          notas?: string | null
          numero_cuenta?: string | null
          plazo_pago_dias?: number | null
          proveedor_id?: string | null
          provincia?: string | null
          razon_social?: string
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["contab_tercero_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_terceros_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_terceros_cuenta_deudores_id_fkey"
            columns: ["cuenta_deudores_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_terceros_cuenta_proveedores_id_fkey"
            columns: ["cuenta_proveedores_id"]
            isOneToOne: false
            referencedRelation: "contab_plan_cuentas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_terceros_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_vinculos_operativos: {
        Row: {
          anulado_at: string | null
          anulado_motivo: string | null
          clase: string
          comprobante_id: string
          created_at: string
          created_by: string | null
          doc_id: string
          doc_tipo: string
          estado: string
          id: string
          importe_vinculado: number | null
          item_id: string | null
          nota: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anulado_at?: string | null
          anulado_motivo?: string | null
          clase: string
          comprobante_id: string
          created_at?: string
          created_by?: string | null
          doc_id: string
          doc_tipo: string
          estado?: string
          id?: string
          importe_vinculado?: number | null
          item_id?: string | null
          nota?: string | null
          updated_at?: string
        }
        Update: {
          anulado_at?: string | null
          anulado_motivo?: string | null
          clase?: string
          comprobante_id?: string
          created_at?: string
          created_by?: string | null
          doc_id?: string
          doc_tipo?: string
          estado?: string
          id?: string
          importe_vinculado?: number | null
          item_id?: string | null
          nota?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contab_vinculos_operativos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_vinculos_operativos_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobante_items"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizacion_anticipos: {
        Row: {
          cotizacion_id: string
          created_at: string
          descripcion: string
          id: string
          monto: number
          orden: number
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          cotizacion_id: string
          created_at?: string
          descripcion?: string
          id?: string
          monto?: number
          orden?: number
          tipo?: string
          valor?: number
        }
        Update: {
          cotizacion_id?: string
          created_at?: string
          descripcion?: string
          id?: string
          monto?: number
          orden?: number
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "cotizacion_anticipos_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizacion_categorias: {
        Row: {
          cotizacion_id: string
          created_at: string | null
          id: string
          nombre: string
          numero: number
          orden: number | null
        }
        ComputedFields: never
        Insert: {
          cotizacion_id: string
          created_at?: string | null
          id?: string
          nombre: string
          numero: number
          orden?: number | null
        }
        Update: {
          cotizacion_id?: string
          created_at?: string | null
          id?: string
          nombre?: string
          numero?: number
          orden?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cotizacion_categorias_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizacion_items: {
        Row: {
          altura_promedio: number | null
          cantidad: number
          cantidad_m2: number | null
          cantidad_m3: number | null
          categoria_id: string | null
          cotizacion_id: string
          created_at: string
          descripcion: string
          id: string
          numero: string | null
          precio_unitario: number
          subtotal: number
          total: number | null
          unidad: string
        }
        ComputedFields: never
        Insert: {
          altura_promedio?: number | null
          cantidad: number
          cantidad_m2?: number | null
          cantidad_m3?: number | null
          categoria_id?: string | null
          cotizacion_id: string
          created_at?: string
          descripcion: string
          id?: string
          numero?: string | null
          precio_unitario: number
          subtotal: number
          total?: number | null
          unidad: string
        }
        Update: {
          altura_promedio?: number | null
          cantidad?: number
          cantidad_m2?: number | null
          cantidad_m3?: number | null
          categoria_id?: string | null
          cotizacion_id?: string
          created_at?: string
          descripcion?: string
          id?: string
          numero?: string | null
          precio_unitario?: number
          subtotal?: number
          total?: number | null
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "cotizacion_items_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "cotizacion_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizacion_items_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizaciones: {
        Row: {
          anticipo_monto: number
          anticipo_tipo: string
          anticipo_valor: number
          created_at: string
          descripcion: string | null
          estado: Database["public"]["Enums"]["estado_cotizacion"]
          fecha_creacion: string
          fecha_vencimiento: string | null
          id: string
          iva: number
          moneda: string
          notas: string | null
          numero: string | null
          obra_id: string | null
          responsable: string | null
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anticipo_monto?: number
          anticipo_tipo?: string
          anticipo_valor?: number
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_cotizacion"]
          fecha_creacion?: string
          fecha_vencimiento?: string | null
          id?: string
          iva?: number
          moneda?: string
          notas?: string | null
          numero?: string | null
          obra_id?: string | null
          responsable?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          anticipo_monto?: number
          anticipo_tipo?: string
          anticipo_valor?: number
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_cotizacion"]
          fecha_creacion?: string
          fecha_vencimiento?: string | null
          id?: string
          iva?: number
          moneda?: string
          notas?: string | null
          numero?: string | null
          obra_id?: string | null
          responsable?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cotizaciones_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      empleado_documentos: {
        Row: {
          created_at: string
          descripcion: string | null
          firma_data_url: string | null
          firmado_at: string | null
          firmado_ip: string | null
          id: string
          mime_type: string | null
          nombre_original: string | null
          periodo: string | null
          personal_id: string
          storage_path: string
          tamano_bytes: number | null
          tipo: Database["public"]["Enums"]["tipo_documento_empleado"]
          titulo: string
          updated_at: string
          uploaded_by: string | null
          visto_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          firma_data_url?: string | null
          firmado_at?: string | null
          firmado_ip?: string | null
          id?: string
          mime_type?: string | null
          nombre_original?: string | null
          periodo?: string | null
          personal_id: string
          storage_path: string
          tamano_bytes?: number | null
          tipo: Database["public"]["Enums"]["tipo_documento_empleado"]
          titulo: string
          updated_at?: string
          uploaded_by?: string | null
          visto_at?: string | null
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          firma_data_url?: string | null
          firmado_at?: string | null
          firmado_ip?: string | null
          id?: string
          mime_type?: string | null
          nombre_original?: string | null
          periodo?: string | null
          personal_id?: string
          storage_path?: string
          tamano_bytes?: number | null
          tipo?: Database["public"]["Enums"]["tipo_documento_empleado"]
          titulo?: string
          updated_at?: string
          uploaded_by?: string | null
          visto_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empleado_documentos_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "empleado_documentos_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "empleado_documentos_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      entrega_epp_items: {
        Row: {
          cantidad: number
          created_at: string
          entrega_id: string
          id: string
          marca: string | null
          posee_certificacion: boolean | null
          producto: string
          tipo_modelo: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          created_at?: string
          entrega_id: string
          id?: string
          marca?: string | null
          posee_certificacion?: boolean | null
          producto: string
          tipo_modelo?: string | null
        }
        Update: {
          cantidad?: number
          created_at?: string
          entrega_id?: string
          id?: string
          marca?: string | null
          posee_certificacion?: boolean | null
          producto?: string
          tipo_modelo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entrega_epp_items_entrega_id_fkey"
            columns: ["entrega_id"]
            isOneToOne: false
            referencedRelation: "entregas_epp"
            referencedColumns: ["id"]
          },
        ]
      }
      entregas_epp: {
        Row: {
          created_at: string
          fecha: string
          id: string
          personal_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fecha?: string
          id?: string
          personal_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fecha?: string
          id?: string
          personal_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "entregas_epp_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entregas_epp_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entregas_epp_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      horas_maquina: {
        Row: {
          created_at: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          horas_trabajadas: number
          id: string
          maquinaria_id: string
          obra_id: string
          observaciones: string | null
          operador_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fecha: string
          hora_fin: string
          hora_inicio: string
          horas_trabajadas: number
          id?: string
          maquinaria_id: string
          obra_id: string
          observaciones?: string | null
          operador_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fecha?: string
          hora_fin?: string
          hora_inicio?: string
          horas_trabajadas?: number
          id?: string
          maquinaria_id?: string
          obra_id?: string
          observaciones?: string | null
          operador_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "horas_maquina_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horas_maquina_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horas_maquina_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horas_maquina_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horas_maquina_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      liquidacion_config_personal: {
        Row: {
          banco: string | null
          cbu: string | null
          created_at: string
          embargo: boolean
          embargo_nota: string | null
          id: string
          modalidad: Database["public"]["Enums"]["liquidacion_modalidad"]
          monto_banco_fijo: number
          numero_cuenta: string | null
          personal_id: string
          presentismo_monto: number
          presentismo_porcentaje: number
          resto_efectivo: boolean
          sueldo_blanco: number
          sueldo_negro: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          banco?: string | null
          cbu?: string | null
          created_at?: string
          embargo?: boolean
          embargo_nota?: string | null
          id?: string
          modalidad?: Database["public"]["Enums"]["liquidacion_modalidad"]
          monto_banco_fijo?: number
          numero_cuenta?: string | null
          personal_id: string
          presentismo_monto?: number
          presentismo_porcentaje?: number
          resto_efectivo?: boolean
          sueldo_blanco?: number
          sueldo_negro?: number
          updated_at?: string
        }
        Update: {
          banco?: string | null
          cbu?: string | null
          created_at?: string
          embargo?: boolean
          embargo_nota?: string | null
          id?: string
          modalidad?: Database["public"]["Enums"]["liquidacion_modalidad"]
          monto_banco_fijo?: number
          numero_cuenta?: string | null
          personal_id?: string
          presentismo_monto?: number
          presentismo_porcentaje?: number
          resto_efectivo?: boolean
          sueldo_blanco?: number
          sueldo_negro?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "liquidacion_config_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: true
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacion_config_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: true
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacion_config_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: true
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      liquidacion_items: {
        Row: {
          adelantos: number
          banco_snapshot: string | null
          bruto_blanco: number
          bruto_negro: number
          cbu_snapshot: string | null
          created_at: string
          cuota_prestamo: number
          dias_falta: number
          dias_licencia: number
          embargo: boolean
          horas_extras_100: number
          horas_extras_50: number
          id: string
          importe_he: number
          liquidacion_id: string
          monto_banco: number
          monto_efectivo: number
          neto_blanco: number
          neto_negro: number
          neto_total: number
          numero_cuenta_snapshot: string | null
          observaciones: string | null
          otros_adicionales: number
          otros_descuentos: number
          pagado: boolean
          pagado_at: string | null
          personal_id: string
          presentismo: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adelantos?: number
          banco_snapshot?: string | null
          bruto_blanco?: number
          bruto_negro?: number
          cbu_snapshot?: string | null
          created_at?: string
          cuota_prestamo?: number
          dias_falta?: number
          dias_licencia?: number
          embargo?: boolean
          horas_extras_100?: number
          horas_extras_50?: number
          id?: string
          importe_he?: number
          liquidacion_id: string
          monto_banco?: number
          monto_efectivo?: number
          neto_blanco?: number
          neto_negro?: number
          neto_total?: number
          numero_cuenta_snapshot?: string | null
          observaciones?: string | null
          otros_adicionales?: number
          otros_descuentos?: number
          pagado?: boolean
          pagado_at?: string | null
          personal_id: string
          presentismo?: number
          updated_at?: string
        }
        Update: {
          adelantos?: number
          banco_snapshot?: string | null
          bruto_blanco?: number
          bruto_negro?: number
          cbu_snapshot?: string | null
          created_at?: string
          cuota_prestamo?: number
          dias_falta?: number
          dias_licencia?: number
          embargo?: boolean
          horas_extras_100?: number
          horas_extras_50?: number
          id?: string
          importe_he?: number
          liquidacion_id?: string
          monto_banco?: number
          monto_efectivo?: number
          neto_blanco?: number
          neto_negro?: number
          neto_total?: number
          numero_cuenta_snapshot?: string | null
          observaciones?: string | null
          otros_adicionales?: number
          otros_descuentos?: number
          pagado?: boolean
          pagado_at?: string | null
          personal_id?: string
          presentismo?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "liquidacion_items_liquidacion_id_fkey"
            columns: ["liquidacion_id"]
            isOneToOne: false
            referencedRelation: "liquidaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacion_items_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacion_items_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacion_items_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      liquidaciones: {
        Row: {
          anio: number
          cerrada_at: string | null
          created_at: string
          estado: Database["public"]["Enums"]["liquidacion_estado"]
          fecha_pago: string | null
          id: string
          mes: number
          observaciones: string | null
          pagada_at: string | null
          periodo: Database["public"]["Enums"]["liquidacion_periodo"]
          total_banco: number
          total_blanco: number
          total_efectivo: number
          total_negro: number
          total_neto: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anio: number
          cerrada_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["liquidacion_estado"]
          fecha_pago?: string | null
          id?: string
          mes: number
          observaciones?: string | null
          pagada_at?: string | null
          periodo: Database["public"]["Enums"]["liquidacion_periodo"]
          total_banco?: number
          total_blanco?: number
          total_efectivo?: number
          total_negro?: number
          total_neto?: number
          updated_at?: string
        }
        Update: {
          anio?: number
          cerrada_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["liquidacion_estado"]
          fecha_pago?: string | null
          id?: string
          mes?: number
          observaciones?: string | null
          pagada_at?: string | null
          periodo?: Database["public"]["Enums"]["liquidacion_periodo"]
          total_banco?: number
          total_blanco?: number
          total_efectivo?: number
          total_negro?: number
          total_neto?: number
          updated_at?: string
        }
        Relationships: []
      }
      mantenimientos: {
        Row: {
          adjunto_url: string | null
          alerta_campo: string | null
          checklist_cambio: Json | null
          checklist_chequeo: Json | null
          costo_mano_obra: number
          costo_repuestos: number
          costo_total: number
          created_at: string
          descripcion: string
          estado: Database["public"]["Enums"]["estado_mantenimiento"]
          fecha: string
          horas_maquina: number
          id: string
          informe_tecnico: string | null
          kilometros: number | null
          maquinaria_id: string
          observacion_reporte_id: string | null
          observaciones: string | null
          proximo_mantenimiento: string | null
          proximo_service_hr: number | null
          proximo_service_km: number | null
          repuestos: string | null
          tecnico: string
          tecnico_id: string | null
          tipo: Database["public"]["Enums"]["tipo_mantenimiento"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adjunto_url?: string | null
          alerta_campo?: string | null
          checklist_cambio?: Json | null
          checklist_chequeo?: Json | null
          costo_mano_obra?: number
          costo_repuestos?: number
          costo_total?: number
          created_at?: string
          descripcion: string
          estado?: Database["public"]["Enums"]["estado_mantenimiento"]
          fecha: string
          horas_maquina: number
          id?: string
          informe_tecnico?: string | null
          kilometros?: number | null
          maquinaria_id: string
          observacion_reporte_id?: string | null
          observaciones?: string | null
          proximo_mantenimiento?: string | null
          proximo_service_hr?: number | null
          proximo_service_km?: number | null
          repuestos?: string | null
          tecnico: string
          tecnico_id?: string | null
          tipo: Database["public"]["Enums"]["tipo_mantenimiento"]
          updated_at?: string
        }
        Update: {
          adjunto_url?: string | null
          alerta_campo?: string | null
          checklist_cambio?: Json | null
          checklist_chequeo?: Json | null
          costo_mano_obra?: number
          costo_repuestos?: number
          costo_total?: number
          created_at?: string
          descripcion?: string
          estado?: Database["public"]["Enums"]["estado_mantenimiento"]
          fecha?: string
          horas_maquina?: number
          id?: string
          informe_tecnico?: string | null
          kilometros?: number | null
          maquinaria_id?: string
          observacion_reporte_id?: string | null
          observaciones?: string | null
          proximo_mantenimiento?: string | null
          proximo_service_hr?: number | null
          proximo_service_km?: number | null
          repuestos?: string | null
          tecnico?: string
          tecnico_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_mantenimiento"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mantenimientos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_observacion_reporte_id_fkey"
            columns: ["observacion_reporte_id"]
            isOneToOne: false
            referencedRelation: "observaciones_maquina_estado"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      maquinarias: {
        Row: {
          anio: number | null
          codigo: string | null
          created_at: string
          estado: Database["public"]["Enums"]["estado_maquinaria"]
          horas_acumuladas: number
          id: string
          km_acumulados: number | null
          marca: string | null
          nombre: string | null
          obra_id: string | null
          operador_asignado_id: string | null
          patente: string | null
          tipo: Database["public"]["Enums"]["tipo_maquinaria"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anio?: number | null
          codigo?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_maquinaria"]
          horas_acumuladas?: number
          id?: string
          km_acumulados?: number | null
          marca?: string | null
          nombre?: string | null
          obra_id?: string | null
          operador_asignado_id?: string | null
          patente?: string | null
          tipo?: Database["public"]["Enums"]["tipo_maquinaria"]
          updated_at?: string
        }
        Update: {
          anio?: number | null
          codigo?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_maquinaria"]
          horas_acumuladas?: number
          id?: string
          km_acumulados?: number | null
          marca?: string | null
          nombre?: string | null
          obra_id?: string | null
          operador_asignado_id?: string | null
          patente?: string | null
          tipo?: Database["public"]["Enums"]["tipo_maquinaria"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maquinarias_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maquinarias_operador_asignado_id_fkey"
            columns: ["operador_asignado_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maquinarias_operador_asignado_id_fkey"
            columns: ["operador_asignado_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maquinarias_operador_asignado_id_fkey"
            columns: ["operador_asignado_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      materiales_catalogo: {
        Row: {
          activo: boolean
          categoria: string | null
          created_at: string
          created_by: string | null
          id: string
          nombre: string
          nombre_normalizado: string
          unidad_default: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nombre: string
          nombre_normalizado: string
          unidad_default?: string
        }
        Update: {
          activo?: boolean
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nombre?: string
          nombre_normalizado?: string
          unidad_default?: string
        }
        Relationships: []
      }
      movimientos_stock: {
        Row: {
          cantidad: number
          comprobante: string | null
          created_at: string
          fecha: string
          id: string
          item_id: string
          motivo: string
          obra_id: string | null
          observaciones: string | null
          responsable_id: string
          stock_anterior: number
          stock_nuevo: number
          tipo: Database["public"]["Enums"]["tipo_movimiento_stock"]
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          comprobante?: string | null
          created_at?: string
          fecha: string
          id?: string
          item_id: string
          motivo: string
          obra_id?: string | null
          observaciones?: string | null
          responsable_id: string
          stock_anterior: number
          stock_nuevo: number
          tipo: Database["public"]["Enums"]["tipo_movimiento_stock"]
        }
        Update: {
          cantidad?: number
          comprobante?: string | null
          created_at?: string
          fecha?: string
          id?: string
          item_id?: string
          motivo?: string
          obra_id?: string | null
          observaciones?: string | null
          responsable_id?: string
          stock_anterior?: number
          stock_nuevo?: number
          tipo?: Database["public"]["Enums"]["tipo_movimiento_stock"]
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_stock_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "stock_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_stock_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_stock_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_stock_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimientos_stock_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      obras: {
        Row: {
          cliente_id: string | null
          created_at: string
          descripcion: string | null
          estado: Database["public"]["Enums"]["estado_obra"]
          fecha_fin_estimada: string | null
          fecha_inicio: string | null
          id: string
          nombre: string
          numero: string | null
          responsable_id: string | null
          ubicacion: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_obra"]
          fecha_fin_estimada?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre: string
          numero?: string | null
          responsable_id?: string | null
          ubicacion?: string | null
          updated_at?: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_obra"]
          fecha_fin_estimada?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre?: string
          numero?: string | null
          responsable_id?: string | null
          ubicacion?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "obras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      observaciones_maquina_estado: {
        Row: {
          atendida: boolean
          atendida_por: string | null
          created_at: string
          fecha_atencion: string | null
          fecha_reporte: string
          id: string
          maquinaria_id: string | null
          notas_resolucion: string | null
          observacion: string
          parte_diario_id: string
        }
        ComputedFields: never
        Insert: {
          atendida?: boolean
          atendida_por?: string | null
          created_at?: string
          fecha_atencion?: string | null
          fecha_reporte: string
          id?: string
          maquinaria_id?: string | null
          notas_resolucion?: string | null
          observacion?: string
          parte_diario_id: string
        }
        Update: {
          atendida?: boolean
          atendida_por?: string | null
          created_at?: string
          fecha_atencion?: string | null
          fecha_reporte?: string
          id?: string
          maquinaria_id?: string | null
          notas_resolucion?: string | null
          observacion?: string
          parte_diario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "observaciones_maquina_estado_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observaciones_maquina_estado_parte_diario_id_fkey"
            columns: ["parte_diario_id"]
            isOneToOne: true
            referencedRelation: "partes_diarios"
            referencedColumns: ["id"]
          },
        ]
      }
      orden_compra_items: {
        Row: {
          articulo: string | null
          cantidad: number
          created_at: string
          descripcion: string
          id: string
          orden: number
          orden_id: string
          precio_unitario: number
          subtotal: number
          unidad: string
        }
        ComputedFields: never
        Insert: {
          articulo?: string | null
          cantidad?: number
          created_at?: string
          descripcion: string
          id?: string
          orden?: number
          orden_id: string
          precio_unitario?: number
          subtotal?: number
          unidad?: string
        }
        Update: {
          articulo?: string | null
          cantidad?: number
          created_at?: string
          descripcion?: string
          id?: string
          orden?: number
          orden_id?: string
          precio_unitario?: number
          subtotal?: number
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "orden_compra_items_orden_id_fkey"
            columns: ["orden_id"]
            isOneToOne: false
            referencedRelation: "ordenes_compra"
            referencedColumns: ["id"]
          },
        ]
      }
      ordenes_compra: {
        Row: {
          condiciones_pago: string | null
          created_at: string
          estado: string
          fecha: string
          fecha_entrega_estimada: string | null
          id: string
          incluir_iva: boolean
          iva: number
          iva_porcentaje: number
          maquinaria_id: string | null
          moneda: string
          numero: string
          numero_factura: string | null
          obra_id: string | null
          observaciones: string | null
          percepcion_iibb: number
          percepcion_iva: number
          proveedor_id: string | null
          sector: string | null
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          condiciones_pago?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          fecha_entrega_estimada?: string | null
          id?: string
          incluir_iva?: boolean
          iva?: number
          iva_porcentaje?: number
          maquinaria_id?: string | null
          moneda?: string
          numero: string
          numero_factura?: string | null
          obra_id?: string | null
          observaciones?: string | null
          percepcion_iibb?: number
          percepcion_iva?: number
          proveedor_id?: string | null
          sector?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          condiciones_pago?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          fecha_entrega_estimada?: string | null
          id?: string
          incluir_iva?: boolean
          iva?: number
          iva_porcentaje?: number
          maquinaria_id?: string | null
          moneda?: string
          numero?: string
          numero_factura?: string | null
          obra_id?: string | null
          observaciones?: string | null
          percepcion_iibb?: number
          percepcion_iva?: number
          proveedor_id?: string | null
          sector?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordenes_compra_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_compra_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordenes_compra_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      otros_gastos: {
        Row: {
          categoria: string
          comprobante: string | null
          created_at: string
          descripcion: string
          fecha: string
          id: string
          maquinaria_id: string | null
          monto: number
          obra_id: string | null
          observaciones: string | null
          proveedor: string | null
          sector: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          comprobante?: string | null
          created_at?: string
          descripcion: string
          fecha: string
          id?: string
          maquinaria_id?: string | null
          monto?: number
          obra_id?: string | null
          observaciones?: string | null
          proveedor?: string | null
          sector?: string | null
          updated_at?: string
        }
        Update: {
          categoria?: string
          comprobante?: string | null
          created_at?: string
          descripcion?: string
          fecha?: string
          id?: string
          maquinaria_id?: string | null
          monto?: number
          obra_id?: string | null
          observaciones?: string | null
          proveedor?: string | null
          sector?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "otros_gastos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "otros_gastos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      partes_diarios: {
        Row: {
          ausencias: string[] | null
          cantidad_movimiento_interno: number | null
          cantidad_viajes: number | null
          check_aceite_hidraulico: boolean | null
          check_aceite_motor: boolean | null
          check_filtro_aire: boolean | null
          check_liquido_refrigerante: boolean | null
          check_uria: boolean | null
          combustible: number | null
          created_at: string | null
          estado: string
          estado_maquina: string | null
          fecha: string
          hora_entrada: string | null
          hora_salida: string | null
          horometro_fin: number | null
          horometro_inicio: number | null
          id: string
          km_camion: number | null
          maquinaria_id: string | null
          novedades: string | null
          obra_id: string | null
          observacion_maquina: string | null
          observaciones_inconvenientes: string | null
          personal_id: string
          tareas: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ausencias?: string[] | null
          cantidad_movimiento_interno?: number | null
          cantidad_viajes?: number | null
          check_aceite_hidraulico?: boolean | null
          check_aceite_motor?: boolean | null
          check_filtro_aire?: boolean | null
          check_liquido_refrigerante?: boolean | null
          check_uria?: boolean | null
          combustible?: number | null
          created_at?: string | null
          estado?: string
          estado_maquina?: string | null
          fecha?: string
          hora_entrada?: string | null
          hora_salida?: string | null
          horometro_fin?: number | null
          horometro_inicio?: number | null
          id?: string
          km_camion?: number | null
          maquinaria_id?: string | null
          novedades?: string | null
          obra_id?: string | null
          observacion_maquina?: string | null
          observaciones_inconvenientes?: string | null
          personal_id: string
          tareas?: string | null
          updated_at?: string | null
        }
        Update: {
          ausencias?: string[] | null
          cantidad_movimiento_interno?: number | null
          cantidad_viajes?: number | null
          check_aceite_hidraulico?: boolean | null
          check_aceite_motor?: boolean | null
          check_filtro_aire?: boolean | null
          check_liquido_refrigerante?: boolean | null
          check_uria?: boolean | null
          combustible?: number | null
          created_at?: string | null
          estado?: string
          estado_maquina?: string | null
          fecha?: string
          hora_entrada?: string | null
          hora_salida?: string | null
          horometro_fin?: number | null
          horometro_inicio?: number | null
          id?: string
          km_camion?: number | null
          maquinaria_id?: string | null
          novedades?: string | null
          obra_id?: string | null
          observacion_maquina?: string | null
          observaciones_inconvenientes?: string | null
          personal_id?: string
          tareas?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partes_diarios_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partes_diarios_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partes_diarios_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partes_diarios_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partes_diarios_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      personal: {
        Row: {
          activo: boolean
          apellido: string | null
          banco: string | null
          created_at: string
          dni: string | null
          email: string | null
          estado_laboral: string | null
          fecha_alta: string | null
          fecha_baja: string | null
          fecha_ingreso: string | null
          id: string
          legajo: string | null
          licencia: string | null
          modalidad_pago: string | null
          nombre: string | null
          numero_cuenta: string | null
          observaciones: string | null
          puesto: string | null
          rol: Database["public"]["Enums"]["rol_personal"]
          sector: string | null
          situacion_laboral: string | null
          sueldo: number | null
          sueldo_negro: number | null
          telefono: string | null
          updated_at: string
          user_id: string | null
          vencimiento_licencia: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          apellido?: string | null
          banco?: string | null
          created_at?: string
          dni?: string | null
          email?: string | null
          estado_laboral?: string | null
          fecha_alta?: string | null
          fecha_baja?: string | null
          fecha_ingreso?: string | null
          id?: string
          legajo?: string | null
          licencia?: string | null
          modalidad_pago?: string | null
          nombre?: string | null
          numero_cuenta?: string | null
          observaciones?: string | null
          puesto?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"]
          sector?: string | null
          situacion_laboral?: string | null
          sueldo?: number | null
          sueldo_negro?: number | null
          telefono?: string | null
          updated_at?: string
          user_id?: string | null
          vencimiento_licencia?: string | null
        }
        Update: {
          activo?: boolean
          apellido?: string | null
          banco?: string | null
          created_at?: string
          dni?: string | null
          email?: string | null
          estado_laboral?: string | null
          fecha_alta?: string | null
          fecha_baja?: string | null
          fecha_ingreso?: string | null
          id?: string
          legajo?: string | null
          licencia?: string | null
          modalidad_pago?: string | null
          nombre?: string | null
          numero_cuenta?: string | null
          observaciones?: string | null
          puesto?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"]
          sector?: string | null
          situacion_laboral?: string | null
          sueldo?: number | null
          sueldo_negro?: number | null
          telefono?: string | null
          updated_at?: string
          user_id?: string | null
          vencimiento_licencia?: string | null
        }
        Relationships: []
      }
      precios_productos_mes: {
        Row: {
          anio: number
          created_at: string
          id: string
          mes: number
          precio_unitario: number
          producto: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anio: number
          created_at?: string
          id?: string
          mes: number
          precio_unitario?: number
          producto: string
          updated_at?: string
        }
        Update: {
          anio?: number
          created_at?: string
          id?: string
          mes?: number
          precio_unitario?: number
          producto?: string
          updated_at?: string
        }
        Relationships: []
      }
      prestamo_cuotas: {
        Row: {
          aplicada_at: string | null
          created_at: string
          estado: Database["public"]["Enums"]["cuota_estado"]
          id: string
          liquidacion_id: string | null
          monto: number
          numero_cuota: number
          prestamo_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicada_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["cuota_estado"]
          id?: string
          liquidacion_id?: string | null
          monto: number
          numero_cuota: number
          prestamo_id: string
          updated_at?: string
        }
        Update: {
          aplicada_at?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["cuota_estado"]
          id?: string
          liquidacion_id?: string | null
          monto?: number
          numero_cuota?: number
          prestamo_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestamo_cuotas_liquidacion_id_fkey"
            columns: ["liquidacion_id"]
            isOneToOne: false
            referencedRelation: "liquidaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestamo_cuotas_prestamo_id_fkey"
            columns: ["prestamo_id"]
            isOneToOne: false
            referencedRelation: "prestamos_personal"
            referencedColumns: ["id"]
          },
        ]
      }
      prestamos_personal: {
        Row: {
          cantidad_cuotas: number
          created_at: string
          estado: Database["public"]["Enums"]["prestamo_estado"]
          fecha: string
          id: string
          monto_cuota: number
          monto_total: number
          motivo: string | null
          personal_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cantidad_cuotas: number
          created_at?: string
          estado?: Database["public"]["Enums"]["prestamo_estado"]
          fecha?: string
          id?: string
          monto_cuota: number
          monto_total: number
          motivo?: string | null
          personal_id: string
          updated_at?: string
        }
        Update: {
          cantidad_cuotas?: number
          created_at?: string
          estado?: Database["public"]["Enums"]["prestamo_estado"]
          fecha?: string
          id?: string
          monto_cuota?: number
          monto_total?: number
          motivo?: string | null
          personal_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prestamos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestamos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prestamos_personal_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          nombre_completo: string
          telefono: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nombre_completo: string
          telefono?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nombre_completo?: string
          telefono?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      proveedores: {
        Row: {
          activo: boolean
          contacto: string | null
          created_at: string
          cuit: string | null
          direccion: string | null
          email: string | null
          id: string
          localidad: string | null
          nombre: string
          observaciones: string | null
          rubro: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          contacto?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          localidad?: string | null
          nombre: string
          observaciones?: string | null
          rubro?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          activo?: boolean
          contacto?: string | null
          created_at?: string
          cuit?: string | null
          direccion?: string | null
          email?: string | null
          id?: string
          localidad?: string | null
          nombre?: string
          observaciones?: string | null
          rubro?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      registros_hh: {
        Row: {
          capataz_id: string
          created_at: string
          estado: Database["public"]["Enums"]["estado_presentismo"]
          fecha: string
          hora_entrada: string
          hora_salida: string
          horas_extra: number
          horas_normales: number
          horas_totales: number
          id: string
          obra_id: string
          observaciones: string | null
          persona_id: string
          tarea: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capataz_id: string
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_presentismo"]
          fecha: string
          hora_entrada: string
          hora_salida: string
          horas_extra?: number
          horas_normales?: number
          horas_totales?: number
          id?: string
          obra_id: string
          observaciones?: string | null
          persona_id: string
          tarea: string
          updated_at?: string
        }
        Update: {
          capataz_id?: string
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_presentismo"]
          fecha?: string
          hora_entrada?: string
          hora_salida?: string
          horas_extra?: number
          horas_normales?: number
          horas_totales?: number
          id?: string
          obra_id?: string
          observaciones?: string | null
          persona_id?: string
          tarea?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registros_hh_capataz_id_fkey"
            columns: ["capataz_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_capataz_id_fkey"
            columns: ["capataz_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_capataz_id_fkey"
            columns: ["capataz_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_hh_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      remito_items: {
        Row: {
          cantidad: number
          concepto: string
          created_at: string
          id: string
          observaciones: string | null
          orden: number
          precio_total: number
          precio_unitario: number
          remito_id: string
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          concepto?: string
          created_at?: string
          id?: string
          observaciones?: string | null
          orden?: number
          precio_total?: number
          precio_unitario?: number
          remito_id: string
          unidad?: string
          updated_at?: string
        }
        Update: {
          cantidad?: number
          concepto?: string
          created_at?: string
          id?: string
          observaciones?: string | null
          orden?: number
          precio_total?: number
          precio_unitario?: number
          remito_id?: string
          unidad?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remito_items_remito_id_fkey"
            columns: ["remito_id"]
            isOneToOne: false
            referencedRelation: "remitos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remito_items_remito_id_fkey"
            columns: ["remito_id"]
            isOneToOne: false
            referencedRelation: "remitos_list_view"
            referencedColumns: ["id"]
          },
        ]
      }
      remito_maquina_items: {
        Row: {
          cantidad: number
          id: string
          maquinaria_id: string
          observaciones: string | null
          operador: string | null
          orden: number
          precio_unitario: number
          remito_id: string
          unidad: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          id?: string
          maquinaria_id: string
          observaciones?: string | null
          operador?: string | null
          orden?: number
          precio_unitario?: number
          remito_id: string
          unidad?: string
        }
        Update: {
          cantidad?: number
          id?: string
          maquinaria_id?: string
          observaciones?: string | null
          operador?: string | null
          orden?: number
          precio_unitario?: number
          remito_id?: string
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "remito_maquina_items_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remito_maquina_items_remito_id_fkey"
            columns: ["remito_id"]
            isOneToOne: false
            referencedRelation: "remitos_maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      remito_material_items: {
        Row: {
          cantidad: number
          created_at: string
          id: string
          material_id: string
          orden: number
          precio_unitario: number
          remito_id: string
          unidad: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          created_at?: string
          id?: string
          material_id: string
          orden?: number
          precio_unitario?: number
          remito_id: string
          unidad?: string
        }
        Update: {
          cantidad?: number
          created_at?: string
          id?: string
          material_id?: string
          orden?: number
          precio_unitario?: number
          remito_id?: string
          unidad?: string
        }
        Relationships: [
          {
            foreignKeyName: "remito_material_items_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiales_catalogo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remito_material_items_remito_id_fkey"
            columns: ["remito_id"]
            isOneToOne: false
            referencedRelation: "remitos_materiales"
            referencedColumns: ["id"]
          },
        ]
      }
      remito_sectores_obra: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          nombre: string
          obra_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          nombre: string
          obra_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          nombre?: string
          obra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "remito_sectores_obra_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      remito_tipos_material: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          nombre: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      remitos: {
        Row: {
          cantidad: number
          cantidad_uni: number | null
          cantidad_viajes: number | null
          cliente: string | null
          cliente_cantera: string | null
          cliente_destino: string | null
          created_at: string
          created_by: string | null
          desde: string | null
          evidencia_url: string | null
          fecha: string
          firmado: boolean
          forma_pago: string | null
          hasta: string | null
          id: string
          liquidado: boolean
          liquidado_at: string | null
          liquidado_by: string | null
          maquinaria_id: string | null
          material: string
          numero: string
          obra_id: string | null
          observaciones: string | null
          orden: number | null
          patente_tercero: string | null
          precio_calc_mode: string | null
          precio_total: number | null
          precio_unitario: number | null
          proveedor: string | null
          recibido_por: string
          remito_cantera_id: string | null
          remito_local: string | null
          remito_material_id: string | null
          remito_tercero: string | null
          row_color: string | null
          sector_obra: string | null
          tipo_material: string | null
          tipo_transporte: string | null
          unidad: string
          updated_at: string
          viaje_id: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          cantidad_uni?: number | null
          cantidad_viajes?: number | null
          cliente?: string | null
          cliente_cantera?: string | null
          cliente_destino?: string | null
          created_at?: string
          created_by?: string | null
          desde?: string | null
          evidencia_url?: string | null
          fecha: string
          firmado?: boolean
          forma_pago?: string | null
          hasta?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          material: string
          numero: string
          obra_id?: string | null
          observaciones?: string | null
          orden?: number | null
          patente_tercero?: string | null
          precio_calc_mode?: string | null
          precio_total?: number | null
          precio_unitario?: number | null
          proveedor?: string | null
          recibido_por: string
          remito_cantera_id?: string | null
          remito_local?: string | null
          remito_material_id?: string | null
          remito_tercero?: string | null
          row_color?: string | null
          sector_obra?: string | null
          tipo_material?: string | null
          tipo_transporte?: string | null
          unidad: string
          updated_at?: string
          viaje_id?: string | null
        }
        Update: {
          cantidad?: number
          cantidad_uni?: number | null
          cantidad_viajes?: number | null
          cliente?: string | null
          cliente_cantera?: string | null
          cliente_destino?: string | null
          created_at?: string
          created_by?: string | null
          desde?: string | null
          evidencia_url?: string | null
          fecha?: string
          firmado?: boolean
          forma_pago?: string | null
          hasta?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          material?: string
          numero?: string
          obra_id?: string | null
          observaciones?: string | null
          orden?: number | null
          patente_tercero?: string | null
          precio_calc_mode?: string | null
          precio_total?: number | null
          precio_unitario?: number | null
          proveedor?: string | null
          recibido_por?: string
          remito_cantera_id?: string | null
          remito_local?: string | null
          remito_material_id?: string | null
          remito_tercero?: string | null
          row_color?: string | null
          sector_obra?: string | null
          tipo_material?: string | null
          tipo_transporte?: string | null
          unidad?: string
          updated_at?: string
          viaje_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "remitos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_remito_cantera_id_fkey"
            columns: ["remito_cantera_id"]
            isOneToOne: false
            referencedRelation: "remitos_cantera"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_remito_material_id_fkey"
            columns: ["remito_material_id"]
            isOneToOne: false
            referencedRelation: "remitos_materiales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_viaje_id_fkey"
            columns: ["viaje_id"]
            isOneToOne: false
            referencedRelation: "viajes"
            referencedColumns: ["id"]
          },
        ]
      }
      remitos_backup_cantera_2026_12: {
        Row: {
          cantidad: number | null
          cantidad_uni: number | null
          cantidad_viajes: number | null
          cliente: string | null
          cliente_cantera: string | null
          cliente_destino: string | null
          created_at: string | null
          created_by: string | null
          desde: string | null
          evidencia_url: string | null
          fecha: string | null
          firmado: boolean | null
          forma_pago: string | null
          hasta: string | null
          id: string | null
          liquidado: boolean | null
          liquidado_at: string | null
          liquidado_by: string | null
          maquinaria_id: string | null
          material: string | null
          numero: string | null
          obra_id: string | null
          observaciones: string | null
          orden: number | null
          patente_tercero: string | null
          precio_calc_mode: string | null
          precio_total: number | null
          precio_unitario: number | null
          proveedor: string | null
          recibido_por: string | null
          remito_cantera_id: string | null
          remito_local: string | null
          remito_material_id: string | null
          remito_tercero: string | null
          row_color: string | null
          sector_obra: string | null
          tipo_material: string | null
          tipo_transporte: string | null
          unidad: string | null
          updated_at: string | null
          viaje_id: string | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number | null
          cantidad_uni?: number | null
          cantidad_viajes?: number | null
          cliente?: string | null
          cliente_cantera?: string | null
          cliente_destino?: string | null
          created_at?: string | null
          created_by?: string | null
          desde?: string | null
          evidencia_url?: string | null
          fecha?: string | null
          firmado?: boolean | null
          forma_pago?: string | null
          hasta?: string | null
          id?: string | null
          liquidado?: boolean | null
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          material?: string | null
          numero?: string | null
          obra_id?: string | null
          observaciones?: string | null
          orden?: number | null
          patente_tercero?: string | null
          precio_calc_mode?: string | null
          precio_total?: number | null
          precio_unitario?: number | null
          proveedor?: string | null
          recibido_por?: string | null
          remito_cantera_id?: string | null
          remito_local?: string | null
          remito_material_id?: string | null
          remito_tercero?: string | null
          row_color?: string | null
          sector_obra?: string | null
          tipo_material?: string | null
          tipo_transporte?: string | null
          unidad?: string | null
          updated_at?: string | null
          viaje_id?: string | null
        }
        Update: {
          cantidad?: number | null
          cantidad_uni?: number | null
          cantidad_viajes?: number | null
          cliente?: string | null
          cliente_cantera?: string | null
          cliente_destino?: string | null
          created_at?: string | null
          created_by?: string | null
          desde?: string | null
          evidencia_url?: string | null
          fecha?: string | null
          firmado?: boolean | null
          forma_pago?: string | null
          hasta?: string | null
          id?: string | null
          liquidado?: boolean | null
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          material?: string | null
          numero?: string | null
          obra_id?: string | null
          observaciones?: string | null
          orden?: number | null
          patente_tercero?: string | null
          precio_calc_mode?: string | null
          precio_total?: number | null
          precio_unitario?: number | null
          proveedor?: string | null
          recibido_por?: string | null
          remito_cantera_id?: string | null
          remito_local?: string | null
          remito_material_id?: string | null
          remito_tercero?: string | null
          row_color?: string | null
          sector_obra?: string | null
          tipo_material?: string | null
          tipo_transporte?: string | null
          unidad?: string | null
          updated_at?: string | null
          viaje_id?: string | null
        }
        Relationships: []
      }
      remitos_cantera: {
        Row: {
          camion_id: string | null
          cantidad: number
          cantidad_viajes: number | null
          chofer_id: string | null
          cliente_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          forma_pago: string | null
          foto_url: string | null
          hasta: string | null
          id: string
          liquidado: boolean
          liquidado_at: string | null
          liquidado_by: string | null
          material_id: string | null
          migrado_de_remito_id: string | null
          numero_remito: string | null
          obra_destino_id: string | null
          observaciones: string | null
          patente_tercero: string | null
          precio_flete: number
          precio_material: number
          sector_obra: string | null
          transporte: string
          transporte_tercero: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          camion_id?: string | null
          cantidad?: number
          cantidad_viajes?: number | null
          chofer_id?: string | null
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          forma_pago?: string | null
          foto_url?: string | null
          hasta?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          material_id?: string | null
          migrado_de_remito_id?: string | null
          numero_remito?: string | null
          obra_destino_id?: string | null
          observaciones?: string | null
          patente_tercero?: string | null
          precio_flete?: number
          precio_material?: number
          sector_obra?: string | null
          transporte?: string
          transporte_tercero?: string | null
          updated_at?: string
        }
        Update: {
          camion_id?: string | null
          cantidad?: number
          cantidad_viajes?: number | null
          chofer_id?: string | null
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          forma_pago?: string | null
          foto_url?: string | null
          hasta?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          material_id?: string | null
          migrado_de_remito_id?: string | null
          numero_remito?: string | null
          obra_destino_id?: string | null
          observaciones?: string | null
          patente_tercero?: string | null
          precio_flete?: number
          precio_material?: number
          sector_obra?: string | null
          transporte?: string
          transporte_tercero?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remitos_cantera_camion_id_fkey"
            columns: ["camion_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiales_catalogo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_cantera_obra_destino_id_fkey"
            columns: ["obra_destino_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      remitos_cantera_backup_precios_2026_12: {
        Row: {
          cantidad: number | null
          id: string | null
          precio_flete: number | null
          precio_material: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number | null
          id?: string | null
          precio_flete?: number | null
          precio_material?: number | null
        }
        Update: {
          cantidad?: number | null
          id?: string | null
          precio_flete?: number | null
          precio_material?: number | null
        }
        Relationships: []
      }
      remitos_maquinas: {
        Row: {
          cantidad: number
          cliente_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          foto_url: string | null
          id: string
          liquidado: boolean
          liquidado_at: string | null
          liquidado_by: string | null
          maquinaria_id: string | null
          numero_remito: string | null
          obra_id: string | null
          observaciones: string | null
          operador: string | null
          precio_unitario: number
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          foto_url?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          numero_remito?: string | null
          obra_id?: string | null
          observaciones?: string | null
          operador?: string | null
          precio_unitario?: number
          unidad?: string
          updated_at?: string
        }
        Update: {
          cantidad?: number
          cliente_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          foto_url?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          maquinaria_id?: string | null
          numero_remito?: string | null
          obra_id?: string | null
          observaciones?: string | null
          operador?: string | null
          precio_unitario?: number
          unidad?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remitos_maquinas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_maquinas_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_maquinas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      remitos_materiales: {
        Row: {
          camion_id: string | null
          cantidad: number
          cantidad_viajes: number | null
          chofer_id: string | null
          created_at: string
          created_by: string | null
          fecha: string
          foto_url: string | null
          id: string
          liquidado: boolean
          liquidado_at: string | null
          liquidado_by: string | null
          material: string
          movimiento: string
          numero_remito: string | null
          obra_destino_id: string | null
          obra_origen_id: string | null
          observaciones: string | null
          precio_unitario: number
          proveedor_id: string | null
          sector_obra: string | null
          transporte: string
          transporte_tercero: string | null
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          camion_id?: string | null
          cantidad?: number
          cantidad_viajes?: number | null
          chofer_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          foto_url?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          material: string
          movimiento?: string
          numero_remito?: string | null
          obra_destino_id?: string | null
          obra_origen_id?: string | null
          observaciones?: string | null
          precio_unitario?: number
          proveedor_id?: string | null
          sector_obra?: string | null
          transporte?: string
          transporte_tercero?: string | null
          unidad?: string
          updated_at?: string
        }
        Update: {
          camion_id?: string | null
          cantidad?: number
          cantidad_viajes?: number | null
          chofer_id?: string | null
          created_at?: string
          created_by?: string | null
          fecha?: string
          foto_url?: string | null
          id?: string
          liquidado?: boolean
          liquidado_at?: string | null
          liquidado_by?: string | null
          material?: string
          movimiento?: string
          numero_remito?: string | null
          obra_destino_id?: string | null
          obra_origen_id?: string | null
          observaciones?: string | null
          precio_unitario?: number
          proveedor_id?: string | null
          sector_obra?: string | null
          transporte?: string
          transporte_tercero?: string | null
          unidad?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remitos_materiales_camion_id_fkey"
            columns: ["camion_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_obra_destino_id_fkey"
            columns: ["obra_destino_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_obra_origen_id_fkey"
            columns: ["obra_origen_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_materiales_proveedor_id_fkey"
            columns: ["proveedor_id"]
            isOneToOne: false
            referencedRelation: "proveedores"
            referencedColumns: ["id"]
          },
        ]
      }
      rrhh_feriados: {
        Row: {
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          fecha: string
          id?: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
        }
        Relationships: []
      }
      rrhh_jornada_config: {
        Row: {
          domingo: number
          id: string
          jueves: number
          lunes: number
          martes: number
          miercoles: number
          sabado: number
          updated_at: string
          viernes: number
        }
        ComputedFields: never
        Insert: {
          domingo?: number
          id?: string
          jueves?: number
          lunes?: number
          martes?: number
          miercoles?: number
          sabado?: number
          updated_at?: string
          viernes?: number
        }
        Update: {
          domingo?: number
          id?: string
          jueves?: number
          lunes?: number
          martes?: number
          miercoles?: number
          sabado?: number
          updated_at?: string
          viernes?: number
        }
        Relationships: []
      }
      rrhh_novedades: {
        Row: {
          created_at: string
          created_by: string | null
          dias: number | null
          fecha: string | null
          fecha_desde: string | null
          fecha_hasta: string | null
          horas: number | null
          id: string
          monto: number | null
          observacion: string | null
          periodo_id: string | null
          personal_id: string
          tipo: Database["public"]["Enums"]["rrhh_novedad_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          dias?: number | null
          fecha?: string | null
          fecha_desde?: string | null
          fecha_hasta?: string | null
          horas?: number | null
          id?: string
          monto?: number | null
          observacion?: string | null
          periodo_id?: string | null
          personal_id: string
          tipo: Database["public"]["Enums"]["rrhh_novedad_tipo"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dias?: number | null
          fecha?: string | null
          fecha_desde?: string | null
          fecha_hasta?: string | null
          horas?: number | null
          id?: string
          monto?: number | null
          observacion?: string | null
          periodo_id?: string | null
          personal_id?: string
          tipo?: Database["public"]["Enums"]["rrhh_novedad_tipo"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rrhh_novedades_periodo_id_fkey"
            columns: ["periodo_id"]
            isOneToOne: false
            referencedRelation: "rrhh_periodos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rrhh_novedades_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rrhh_novedades_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rrhh_novedades_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      rrhh_periodos: {
        Row: {
          anio: number
          created_at: string
          estado: Database["public"]["Enums"]["rrhh_periodo_estado"]
          fecha_desde: string
          fecha_hasta: string
          horas_normales: number
          id: string
          mes: number
          observaciones: string | null
          tipo: Database["public"]["Enums"]["rrhh_periodo_tipo"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anio: number
          created_at?: string
          estado?: Database["public"]["Enums"]["rrhh_periodo_estado"]
          fecha_desde: string
          fecha_hasta: string
          horas_normales?: number
          id?: string
          mes: number
          observaciones?: string | null
          tipo: Database["public"]["Enums"]["rrhh_periodo_tipo"]
          updated_at?: string
        }
        Update: {
          anio?: number
          created_at?: string
          estado?: Database["public"]["Enums"]["rrhh_periodo_estado"]
          fecha_desde?: string
          fecha_hasta?: string
          horas_normales?: number
          id?: string
          mes?: number
          observaciones?: string | null
          tipo?: Database["public"]["Enums"]["rrhh_periodo_tipo"]
          updated_at?: string
        }
        Relationships: []
      }
      rrhh_sueldos_historial: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          modalidad: string
          observacion: string | null
          personal_id: string
          sueldo_acordado: number
          sueldo_registrado: number
          updated_at: string
          vigencia_desde: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          modalidad?: string
          observacion?: string | null
          personal_id: string
          sueldo_acordado?: number
          sueldo_registrado?: number
          updated_at?: string
          vigencia_desde: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          modalidad?: string
          observacion?: string | null
          personal_id?: string
          sueldo_acordado?: number
          sueldo_registrado?: number
          updated_at?: string
          vigencia_desde?: string
        }
        Relationships: [
          {
            foreignKeyName: "rrhh_sueldos_historial_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rrhh_sueldos_historial_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rrhh_sueldos_historial_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_items: {
        Row: {
          activo: boolean
          categoria: Database["public"]["Enums"]["categoria_stock"]
          codigo: string
          created_at: string
          id: string
          nombre: string
          precio_unitario: number
          stock_actual: number
          stock_maximo: number | null
          stock_minimo: number
          ubicacion: string
          unidad: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          categoria: Database["public"]["Enums"]["categoria_stock"]
          codigo: string
          created_at?: string
          id?: string
          nombre: string
          precio_unitario: number
          stock_actual?: number
          stock_maximo?: number | null
          stock_minimo: number
          ubicacion: string
          unidad: string
          updated_at?: string
        }
        Update: {
          activo?: boolean
          categoria?: Database["public"]["Enums"]["categoria_stock"]
          codigo?: string
          created_at?: string
          id?: string
          nombre?: string
          precio_unitario?: number
          stock_actual?: number
          stock_maximo?: number | null
          stock_minimo?: number
          ubicacion?: string
          unidad?: string
          updated_at?: string
        }
        Relationships: []
      }
      sueldos: {
        Row: {
          apellido: string | null
          created_at: string
          id: string
          legajo: string
          modalidad_pago: string
          nombre: string | null
          periodo: string
          personal_id: string | null
          puesto: string | null
          sueldo_blanco: number
          sueldo_negro: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apellido?: string | null
          created_at?: string
          id?: string
          legajo: string
          modalidad_pago?: string
          nombre?: string | null
          periodo: string
          personal_id?: string | null
          puesto?: string | null
          sueldo_blanco?: number
          sueldo_negro?: number
          updated_at?: string
        }
        Update: {
          apellido?: string | null
          created_at?: string
          id?: string
          legajo?: string
          modalidad_pago?: string
          nombre?: string | null
          periodo?: string
          personal_id?: string | null
          puesto?: string | null
          sueldo_blanco?: number
          sueldo_negro?: number
          updated_at?: string
        }
        Relationships: []
      }
      tablero_sesiones: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          mes: string
          metrica: string
          nombre: string
          obra_activa: string | null
          obra_ids: string[]
          refresh_token: number
          rotacion_activa: boolean
          rotacion_segundos: number
          tv_ping_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          mes?: string
          metrica?: string
          nombre?: string
          obra_activa?: string | null
          obra_ids?: string[]
          refresh_token?: number
          rotacion_activa?: boolean
          rotacion_segundos?: number
          tv_ping_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          mes?: string
          metrica?: string
          nombre?: string
          obra_activa?: string | null
          obra_ids?: string[]
          refresh_token?: number
          rotacion_activa?: boolean
          rotacion_segundos?: number
          tv_ping_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vacaciones: {
        Row: {
          anio_correspondiente: number | null
          aprobado_por: string | null
          created_at: string
          dias_totales: number
          fecha_aprobacion: string | null
          fecha_fin: string
          fecha_inicio: string
          id: string
          motivo: string
          observaciones: string | null
          pagada: boolean
          personal_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anio_correspondiente?: number | null
          aprobado_por?: string | null
          created_at?: string
          dias_totales: number
          fecha_aprobacion?: string | null
          fecha_fin: string
          fecha_inicio: string
          id?: string
          motivo?: string
          observaciones?: string | null
          pagada?: boolean
          personal_id: string
          updated_at?: string
        }
        Update: {
          anio_correspondiente?: number | null
          aprobado_por?: string | null
          created_at?: string
          dias_totales?: number
          fecha_aprobacion?: string | null
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          motivo?: string
          observaciones?: string | null
          pagada?: boolean
          personal_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vacaciones_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacaciones_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacaciones_personal_id_fkey"
            columns: ["personal_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      viajes: {
        Row: {
          camion_id: string
          chofer_id: string
          created_at: string
          destino: string
          estado: Database["public"]["Enums"]["estado_viaje"]
          fecha: string
          hora_fin: string | null
          hora_inicio: string | null
          id: string
          km_recorridos: number | null
          material: string
          obra_id: string
          observaciones: string | null
          origen: string
          updated_at: string
          volumen: number
        }
        ComputedFields: never
        Insert: {
          camion_id: string
          chofer_id: string
          created_at?: string
          destino: string
          estado?: Database["public"]["Enums"]["estado_viaje"]
          fecha: string
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          km_recorridos?: number | null
          material: string
          obra_id: string
          observaciones?: string | null
          origen: string
          updated_at?: string
          volumen: number
        }
        Update: {
          camion_id?: string
          chofer_id?: string
          created_at?: string
          destino?: string
          estado?: Database["public"]["Enums"]["estado_viaje"]
          fecha?: string
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          km_recorridos?: number | null
          material?: string
          obra_id?: string
          observaciones?: string | null
          origen?: string
          updated_at?: string
          volumen?: number
        }
        Relationships: [
          {
            foreignKeyName: "viajes_camion_id_fkey"
            columns: ["camion_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viajes_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viajes_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viajes_chofer_id_fkey"
            columns: ["chofer_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viajes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      contab_analitica_efecto: {
        Row: {
          asiento_estado: string | null
          asiento_id: string | null
          comprobante_id: string | null
          efecto: number | null
          fecha: string | null
          id: string | null
          importe: number | null
          linea_id: string | null
          maquinaria_id: string | null
          naturaleza: string | null
          obra_id: string | null
          origen_fuente: string | null
          reversa_de: string | null
          subcentro_id: string | null
          tipo_movimiento: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contab_asiento_lineas_asiento_id_fkey"
            columns: ["asiento_id"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["asiento_id"]
          },
          {
            foreignKeyName: "contab_asiento_lineas_asiento_id_fkey"
            columns: ["asiento_id"]
            isOneToOne: false
            referencedRelation: "contab_asientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_comprobante_id_fkey"
            columns: ["comprobante_id"]
            isOneToOne: false
            referencedRelation: "contab_comprobantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_asientos_reversa_de_fkey"
            columns: ["reversa_de"]
            isOneToOne: false
            referencedRelation: "contab_analitica_neta"
            referencedColumns: ["asiento_id"]
          },
          {
            foreignKeyName: "contab_asientos_reversa_de_fkey"
            columns: ["reversa_de"]
            isOneToOne: false
            referencedRelation: "contab_asientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_linea_id_fkey"
            columns: ["linea_id"]
            isOneToOne: false
            referencedRelation: "contab_asiento_lineas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_subcentro_id_fkey"
            columns: ["subcentro_id"]
            isOneToOne: false
            referencedRelation: "contab_subcentros_costo"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_analitica_neta: {
        Row: {
          asiento_estado: string | null
          asiento_id: string | null
          centro_codigo: string | null
          centro_id: string | null
          centro_nombre: string | null
          fecha: string | null
          id: string | null
          importe_neto: number | null
          maquinaria_id: string | null
          naturaleza: string | null
          obra_atribucion: string | null
          obra_id: string | null
          subcentro_codigo: string | null
          subcentro_id: string | null
          subcentro_nombre: string | null
          tipo_movimiento: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contab_imputaciones_analiticas_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contab_imputaciones_analiticas_subcentro_id_fkey"
            columns: ["subcentro_id"]
            isOneToOne: false
            referencedRelation: "contab_subcentros_costo"
            referencedColumns: ["id"]
          },
        ]
      }
      contab_terceros_estado: {
        Row: {
          activo: boolean | null
          condicion_iva: Database["public"]["Enums"]["contab_cond_iva"] | null
          cuit_maestro: string | null
          direccion: string | null
          doc_numero: string | null
          doc_tipo: string | null
          email: string | null
          localidad: string | null
          maestro_id: string | null
          nombre: string | null
          razon_social: string | null
          rol: string | null
          sugerencia_tercero_id: string | null
          telefono: string | null
          tercero_id: string | null
          tipo: Database["public"]["Enums"]["contab_tercero_tipo"] | null
        }
        ComputedFields: never
        Relationships: []
      }
      contab_vinculos_saldos: {
        Row: {
          doc_id: string | null
          doc_tipo: string | null
          facturado: number | null
          importe_referencia: number | null
          saldo_pendiente: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mantenimientos_list_view: {
        Row: {
          adjunto_url: string | null
          alerta_campo: string | null
          checklist_cambio: Json | null
          checklist_chequeo: Json | null
          costo_mano_obra: number | null
          costo_repuestos: number | null
          costo_total: number | null
          created_at: string | null
          descripcion: string | null
          estado: Database["public"]["Enums"]["estado_mantenimiento"] | null
          fecha: string | null
          horas_maquina: number | null
          id: string | null
          informe_tecnico: string | null
          kilometros: number | null
          maquinaria_codigo: string | null
          maquinaria_horas_acumuladas: number | null
          maquinaria_id: string | null
          maquinaria_nombre: string | null
          observacion_reporte_id: string | null
          observaciones: string | null
          proximo_mantenimiento: string | null
          proximo_service_hr: number | null
          proximo_service_km: number | null
          repuestos: string | null
          tecnico: string | null
          tecnico_apellido: string | null
          tecnico_id: string | null
          tecnico_nombre: string | null
          tipo: Database["public"]["Enums"]["tipo_mantenimiento"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "mantenimientos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_observacion_reporte_id_fkey"
            columns: ["observacion_reporte_id"]
            isOneToOne: false
            referencedRelation: "observaciones_maquina_estado"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal_legajo_lookup"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mantenimientos_tecnico_id_fkey"
            columns: ["tecnico_id"]
            isOneToOne: false
            referencedRelation: "personal_selector"
            referencedColumns: ["id"]
          },
        ]
      }
      personal_legajo_lookup: {
        Row: {
          id: string | null
          legajo: string | null
          rol: Database["public"]["Enums"]["rol_personal"] | null
          ya_vinculado: boolean | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          legajo?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"] | null
          ya_vinculado?: never
        }
        Update: {
          id?: string | null
          legajo?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"] | null
          ya_vinculado?: never
        }
        Relationships: []
      }
      personal_selector: {
        Row: {
          activo: boolean | null
          apellido: string | null
          id: string | null
          legajo: string | null
          nombre: string | null
          rol: Database["public"]["Enums"]["rol_personal"] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean | null
          apellido?: string | null
          id?: string | null
          legajo?: string | null
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"] | null
          user_id?: string | null
        }
        Update: {
          activo?: boolean | null
          apellido?: string | null
          id?: string | null
          legajo?: string | null
          nombre?: string | null
          rol?: Database["public"]["Enums"]["rol_personal"] | null
          user_id?: string | null
        }
        Relationships: []
      }
      remitos_list_view: {
        Row: {
          cantidad: number | null
          cantidad_uni: number | null
          cantidad_viajes: number | null
          cliente: string | null
          cliente_cantera: string | null
          cliente_destino: string | null
          created_at: string | null
          created_by: string | null
          desde: string | null
          evidencia_url: string | null
          fecha: string | null
          firmado: boolean | null
          forma_pago: string | null
          hasta: string | null
          id: string | null
          liquidado: boolean | null
          liquidado_at: string | null
          maquinaria_codigo: string | null
          maquinaria_id: string | null
          maquinaria_patente: string | null
          material: string | null
          numero: string | null
          obra_id: string | null
          obra_nombre: string | null
          observaciones: string | null
          patente_tercero: string | null
          precio_calc_mode: string | null
          precio_total: number | null
          precio_unitario: number | null
          proveedor: string | null
          recibido_por: string | null
          remito_local: string | null
          remito_tercero: string | null
          row_color: string | null
          sector_obra: string | null
          tipo_material: string | null
          tipo_transporte: string | null
          unidad: string | null
          updated_at: string | null
          viaje_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "remitos_maquinaria_id_fkey"
            columns: ["maquinaria_id"]
            isOneToOne: false
            referencedRelation: "maquinarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remitos_viaje_id_fkey"
            columns: ["viaje_id"]
            isOneToOne: false
            referencedRelation: "viajes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_get_user_emails: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          user_id: string
        }[]
      }
      can_view_mantenimientos: { Args: { _user_id: string }; Returns: boolean }
      can_view_remitos: { Args: { _user_id: string }; Returns: boolean }
      contab_anular_comprobante: {
        Args: { _cbte_id: string; _motivo: string }
        Returns: undefined
      }
      contab_cbte_lineas_esperadas: {
        Args: { _cbte_id: string }
        Returns: {
          cuenta_id: string
          debe: number
          descripcion: string
          haber: number
          item_id: string
          maquinaria_id: string
          obra_id: string
          orden: number
          regla_cuenta: string
        }[]
      }
      contab_cerrar_periodo: {
        Args: { _periodo_id: string }
        Returns: undefined
      }
      contab_confirmar_asiento: {
        Args: { _asiento_id: string }
        Returns: number
      }
      contab_crear_asiento_manual: {
        Args: {
          _descripcion: string
          _fecha: string
          _lineas: Json
          _tipo?: string
        }
        Returns: string
      }
      contab_crear_ejercicio: {
        Args: { _desde: string; _hasta: string; _nombre: string }
        Returns: string
      }
      contab_cuit_valido: { Args: { _n: string }; Returns: boolean }
      contab_descartar_asiento: {
        Args: { _asiento_id: string }
        Returns: undefined
      }
      contab_doc_referencia: {
        Args: { _id: string; _tipo: string }
        Returns: Record<string, unknown>
      }
      contab_doc_valido: {
        Args: { _n: string; _tipo: string }
        Returns: boolean
      }
      contab_es_usuario_directo: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      contab_ficha_desde_maestro: {
        Args: {
          _cliente_id: string
          _condicion_iva: Database["public"]["Enums"]["contab_cond_iva"]
          _doc_numero: string
          _doc_tipo: string
          _proveedor_id: string
          _razon_social: string
        }
        Returns: string
      }
      contab_generar_asiento_cbte: {
        Args: { _cbte_id: string }
        Returns: string
      }
      contab_generar_asiento_pago: {
        Args: { _pago_id: string }
        Returns: string
      }
      contab_guardar_cobro_valores: {
        Args: { p_cabecera: Json; p_valores: Json }
        Returns: string
      }
      contab_guardar_compra_oc: {
        Args: { p_cabecera: Json; p_items: Json }
        Returns: string
      }
      contab_guardar_orden_pago: {
        Args: { p_aplicaciones: Json; p_cabecera: Json; p_valores: Json }
        Returns: string
      }
      contab_normalizar_repartos: {
        Args: { _item_id: string }
        Returns: undefined
      }
      contab_oc_decidir: {
        Args: { _accion: string; _cbte_id: string; _motivo: string }
        Returns: undefined
      }
      contab_oc_revision: { Args: { _cbte_id: string }; Returns: Json }
      contab_oc_saldos: {
        Args: { _excluir?: string; _oc_id: string }
        Returns: Json
      }
      contab_op_pendientes: {
        Args: { _tercero_id: string }
        Returns: {
          fecha: string
          id: string
          letra: string
          numero: number
          punto_venta: number
          saldo: number
          tipo: string
          total: number
        }[]
      }
      contab_puede: { Args: { _accion: string }; Returns: boolean }
      contab_puede_centros: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      contab_reabrir_periodo: {
        Args: { _motivo: string; _periodo_id: string }
        Returns: undefined
      }
      contab_revertir_asiento: {
        Args: { _asiento_id: string; _fecha?: string; _motivo: string }
        Returns: string
      }
      contab_saldo_comprobante: { Args: { _cbte_id: string }; Returns: number }
      contab_subcentros_sugeridos: {
        Args: Record<PropertyKey, never>
        Returns: {
          estado: string
          nombre: string
          origen: string
          ref_id: string
        }[]
      }
      contab_vincular_ficha: {
        Args: {
          _cliente_id: string
          _proveedor_id: string
          _tercero_id: string
        }
        Returns: undefined
      }
      execute_readonly_query: { Args: { query_sql: string }; Returns: Json }
      get_documento_signed_url: {
        Args: { _documento_id: string }
        Returns: string
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      guardar_remito_maquinas: {
        Args: { p_cabecera: Json; p_id?: string; p_items: Json }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      invoke_edge_function: {
        Args: { _function_name: string; _payload: Json }
        Returns: number
      }
      is_owner_of_personal: {
        Args: { _personal_id: string; _user_id: string }
        Returns: boolean
      }
      is_personal_capataz: { Args: { _user_id: string }; Returns: boolean }
      is_personal_mecanico: { Args: { _user_id: string }; Returns: boolean }
      link_personal_to_user: {
        Args: { p_legajo: string; p_user_id: string }
        Returns: {
          error_message: string
          personal_id: string
          rol: Database["public"]["Enums"]["rol_personal"]
          success: boolean
        }[]
      }
      map_personal_rol_to_app_role: {
        Args: { _rol: Database["public"]["Enums"]["rol_personal"] }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      marcar_remitos_liquidados: {
        Args: { _ids: string[]; _tipo: string; _valor: boolean }
        Returns: number
      }
      normalizar_material: { Args: { _t: string }; Returns: string }
      recalcular_horas_maquinas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      unificar_materiales: {
        Args: { _destino: string; _origen: string }
        Returns: undefined
      }
    }
    Enums: {
      adelanto_estado: "pendiente" | "aplicado" | "cancelado"
      app_role:
        | "admin"
        | "capataz"
        | "maquinista"
        | "ayudante"
        | "remitero"
        | "contador"
        | "tesorero"
        | "aprobador_pagos"
      categoria_stock: "material" | "repuesto" | "herramienta" | "consumible"
      contab_cbte_estado:
        | "borrador"
        | "confirmado"
        | "anulado"
        | "pagado"
        | "parcial"
      contab_cbte_tipo:
        | "FA_A"
        | "FA_B"
        | "FA_C"
        | "NC_A"
        | "NC_B"
        | "NC_C"
        | "ND_A"
        | "ND_B"
        | "ND_C"
        | "RECIBO"
        | "TICKET"
        | "FA_CPA_A"
        | "FA_CPA_B"
        | "FA_CPA_C"
        | "NC_CPA"
        | "ND_CPA"
        | "OTRO"
        | "FA_X"
        | "NC_X"
      contab_cond_iva: "RI" | "MT" | "EX" | "CF" | "NR"
      contab_cuenta_tipo:
        | "activo"
        | "pasivo"
        | "patrimonio"
        | "ingreso"
        | "egreso"
        | "resultado"
      contab_pago_medio:
        | "efectivo"
        | "transferencia"
        | "cheque"
        | "tarjeta"
        | "deposito"
        | "otro"
        | "echeck"
      contab_tercero_tipo: "cliente" | "proveedor" | "ambos"
      cuota_estado: "pendiente" | "aplicada"
      estado_certificado: "borrador" | "emitido" | "cobrado"
      estado_cotizacion:
        | "borrador"
        | "enviada"
        | "aprobada"
        | "rechazada"
        | "vencida"
      estado_mantenimiento:
        | "programado"
        | "en_proceso"
        | "completado"
        | "pendiente"
      estado_maquinaria: "operativa" | "mantenimiento" | "inactiva" | "en_uso"
      estado_obra: "activa" | "pendiente" | "finalizada" | "pausada"
      estado_presentismo:
        | "presente"
        | "ausente"
        | "licencia"
        | "vacaciones"
        | "enfermedad"
      estado_viaje: "programado" | "en_curso" | "completado" | "cancelado"
      liquidacion_estado: "borrador" | "cerrada" | "pagada"
      liquidacion_modalidad: "mensual" | "quincenal" | "ambas"
      liquidacion_periodo: "quincena_1" | "quincena_2" | "mes"
      prestamo_estado: "activo" | "saldado" | "cancelado"
      rol_personal:
        | "capataz"
        | "maquinista"
        | "chofer"
        | "administrativo"
        | "ayudante"
        | "sereno"
        | "mecanico"
        | "topografo"
        | "repartidor_calecita"
      rrhh_novedad_tipo:
        | "inasistencia"
        | "enfermedad"
        | "art"
        | "vacaciones"
        | "licencia"
        | "horas_extras"
        | "feriado_trabajado"
        | "premio"
        | "adelanto"
        | "alta"
        | "baja"
        | "cambio_sueldo"
        | "otro"
      rrhh_periodo_estado: "abierto" | "revision" | "cerrado"
      rrhh_periodo_tipo: "quincena_1" | "quincena_2" | "mes"
      tipo_documento_empleado: "estudio_medico" | "recibo_sueldo"
      tipo_mantenimiento: "preventivo" | "correctivo" | "emergencia"
      tipo_maquinaria:
        | "cargadora"
        | "compactador"
        | "retroexcavadora"
        | "minicargadora"
        | "motoniveladora"
        | "topador"
        | "pala_retro"
        | "batea"
        | "acoplado"
        | "camion"
        | "carreton"
        | "cisterna"
        | "tanque_cisterna"
        | "tanque_regador_tractor"
        | "soplador"
        | "zanjeadora"
        | "rastra"
        | "tractor"
        | "rastra_grosspal"
        | "auto"
        | "camioneta"
        | "grupo_electrogeno"
      tipo_movimiento_stock: "entrada" | "salida" | "ajuste"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      adelanto_estado: ["pendiente", "aplicado", "cancelado"],
      app_role: [
        "admin",
        "capataz",
        "maquinista",
        "ayudante",
        "remitero",
        "contador",
        "tesorero",
        "aprobador_pagos",
      ],
      categoria_stock: ["material", "repuesto", "herramienta", "consumible"],
      contab_cbte_estado: [
        "borrador",
        "confirmado",
        "anulado",
        "pagado",
        "parcial",
      ],
      contab_cbte_tipo: [
        "FA_A",
        "FA_B",
        "FA_C",
        "NC_A",
        "NC_B",
        "NC_C",
        "ND_A",
        "ND_B",
        "ND_C",
        "RECIBO",
        "TICKET",
        "FA_CPA_A",
        "FA_CPA_B",
        "FA_CPA_C",
        "NC_CPA",
        "ND_CPA",
        "OTRO",
        "FA_X",
        "NC_X",
      ],
      contab_cond_iva: ["RI", "MT", "EX", "CF", "NR"],
      contab_cuenta_tipo: [
        "activo",
        "pasivo",
        "patrimonio",
        "ingreso",
        "egreso",
        "resultado",
      ],
      contab_pago_medio: [
        "efectivo",
        "transferencia",
        "cheque",
        "tarjeta",
        "deposito",
        "otro",
        "echeck",
      ],
      contab_tercero_tipo: ["cliente", "proveedor", "ambos"],
      cuota_estado: ["pendiente", "aplicada"],
      estado_certificado: ["borrador", "emitido", "cobrado"],
      estado_cotizacion: [
        "borrador",
        "enviada",
        "aprobada",
        "rechazada",
        "vencida",
      ],
      estado_mantenimiento: [
        "programado",
        "en_proceso",
        "completado",
        "pendiente",
      ],
      estado_maquinaria: ["operativa", "mantenimiento", "inactiva", "en_uso"],
      estado_obra: ["activa", "pendiente", "finalizada", "pausada"],
      estado_presentismo: [
        "presente",
        "ausente",
        "licencia",
        "vacaciones",
        "enfermedad",
      ],
      estado_viaje: ["programado", "en_curso", "completado", "cancelado"],
      liquidacion_estado: ["borrador", "cerrada", "pagada"],
      liquidacion_modalidad: ["mensual", "quincenal", "ambas"],
      liquidacion_periodo: ["quincena_1", "quincena_2", "mes"],
      prestamo_estado: ["activo", "saldado", "cancelado"],
      rol_personal: [
        "capataz",
        "maquinista",
        "chofer",
        "administrativo",
        "ayudante",
        "sereno",
        "mecanico",
        "topografo",
        "repartidor_calecita",
      ],
      rrhh_novedad_tipo: [
        "inasistencia",
        "enfermedad",
        "art",
        "vacaciones",
        "licencia",
        "horas_extras",
        "feriado_trabajado",
        "premio",
        "adelanto",
        "alta",
        "baja",
        "cambio_sueldo",
        "otro",
      ],
      rrhh_periodo_estado: ["abierto", "revision", "cerrado"],
      rrhh_periodo_tipo: ["quincena_1", "quincena_2", "mes"],
      tipo_documento_empleado: ["estudio_medico", "recibo_sueldo"],
      tipo_mantenimiento: ["preventivo", "correctivo", "emergencia"],
      tipo_maquinaria: [
        "cargadora",
        "compactador",
        "retroexcavadora",
        "minicargadora",
        "motoniveladora",
        "topador",
        "pala_retro",
        "batea",
        "acoplado",
        "camion",
        "carreton",
        "cisterna",
        "tanque_cisterna",
        "tanque_regador_tractor",
        "soplador",
        "zanjeadora",
        "rastra",
        "tractor",
        "rastra_grosspal",
        "auto",
        "camioneta",
        "grupo_electrogeno",
      ],
      tipo_movimiento_stock: ["entrada", "salida", "ajuste"],
    },
  },
} as const
