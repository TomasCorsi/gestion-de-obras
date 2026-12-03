CREATE TABLE public.remitos_cantera (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  numero_remito text,
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  obra_destino_id uuid REFERENCES public.obras(id) ON DELETE SET NULL,
  hasta text,
  material_id uuid REFERENCES public.materiales_catalogo(id) ON DELETE SET NULL,
  sector_obra text,
  cantidad numeric NOT NULL DEFAULT 0,
  precio_material numeric NOT NULL DEFAULT 0,
  precio_flete numeric NOT NULL DEFAULT 0,
  transporte text NOT NULL DEFAULT 'cliente' CHECK (transporte IN ('propio','cliente','tercero')),
  transporte_tercero text,
  camion_id uuid REFERENCES public.maquinarias(id) ON DELETE SET NULL,
  chofer_id uuid REFERENCES public.personal(id) ON DELETE SET NULL,
  cantidad_viajes integer,
  observaciones text,
  foto_url text,
  liquidado boolean NOT NULL DEFAULT false,
  liquidado_at timestamptz,
  liquidado_by uuid,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX remitos_cantera_fecha_idx ON public.remitos_cantera (fecha DESC);
CREATE INDEX remitos_cantera_cliente_idx ON public.remitos_cantera (cliente_id);
CREATE INDEX remitos_cantera_obra_idx ON public.remitos_cantera (obra_destino_id);
CREATE INDEX remitos_cantera_material_idx ON public.remitos_cantera (material_id);
CREATE INDEX remitos_cantera_camion_idx ON public.remitos_cantera (camion_id);
CREATE INDEX remitos_cantera_chofer_idx ON public.remitos_cantera (chofer_id);
CREATE INDEX remitos_cantera_created_by_idx ON public.remitos_cantera (created_by);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.remitos_cantera TO authenticated;
GRANT ALL ON public.remitos_cantera TO service_role;
ALTER TABLE public.remitos_cantera ENABLE ROW LEVEL SECURITY;
CREATE POLICY rc_select ON public.remitos_cantera FOR SELECT TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin') OR public.has_role((SELECT auth.uid()), 'capataz') OR created_by = (SELECT auth.uid()));
CREATE POLICY rc_insert ON public.remitos_cantera FOR INSERT TO authenticated
  WITH CHECK (public.can_view_remitos((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));
CREATE POLICY rc_update ON public.remitos_cantera FOR UPDATE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin') OR public.has_role((SELECT auth.uid()), 'capataz') OR created_by = (SELECT auth.uid()))
  WITH CHECK (public.has_role((SELECT auth.uid()), 'admin') OR public.has_role((SELECT auth.uid()), 'capataz') OR created_by = (SELECT auth.uid()));
CREATE POLICY rc_delete ON public.remitos_cantera FOR DELETE TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin') OR public.has_role((SELECT auth.uid()), 'capataz') OR created_by = (SELECT auth.uid()));
CREATE TRIGGER remitos_cantera_updated_at BEFORE UPDATE ON public.remitos_cantera
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.remitos ADD COLUMN remito_cantera_id uuid REFERENCES public.remitos_cantera(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX remitos_remito_cantera_id_key ON public.remitos (remito_cantera_id) WHERE remito_cantera_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.marcar_remitos_liquidados(_tipo text, _ids uuid[], _valor boolean)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.can_view_remitos(auth.uid()) THEN RAISE EXCEPTION 'Sin permiso para remitos'; END IF;
  IF NOT _valor AND NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Solo un administrador puede desmarcar remitos liquidados'; END IF;
  IF _tipo = 'viajes' THEN
    UPDATE public.remitos SET liquidado=_valor, liquidado_at=CASE WHEN _valor THEN now() END, liquidado_by=CASE WHEN _valor THEN auth.uid() END WHERE id = ANY(_ids);
  ELSIF _tipo = 'materiales' THEN
    UPDATE public.remitos_materiales SET liquidado=_valor, liquidado_at=CASE WHEN _valor THEN now() END, liquidado_by=CASE WHEN _valor THEN auth.uid() END WHERE id = ANY(_ids);
  ELSIF _tipo = 'maquinas' THEN
    UPDATE public.remitos_maquinas SET liquidado=_valor, liquidado_at=CASE WHEN _valor THEN now() END, liquidado_by=CASE WHEN _valor THEN auth.uid() END WHERE id = ANY(_ids);
  ELSIF _tipo = 'cantera' THEN
    UPDATE public.remitos_cantera SET liquidado=_valor, liquidado_at=CASE WHEN _valor THEN now() END, liquidado_by=CASE WHEN _valor THEN auth.uid() END WHERE id = ANY(_ids);
  ELSE RAISE EXCEPTION 'Tipo inválido'; END IF;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $function$;