ALTER TYPE public.contab_cbte_tipo ADD VALUE IF NOT EXISTS 'FA_X';
ALTER TYPE public.contab_cbte_tipo ADD VALUE IF NOT EXISTS 'NC_X';

ALTER TABLE public.contab_comprobantes
  ADD COLUMN IF NOT EXISTS cae text,
  ADD COLUMN IF NOT EXISTS cae_vto date,
  ADD COLUMN IF NOT EXISTS condicion_venta text,
  ADD COLUMN IF NOT EXISTS plazo_dias integer,
  ADD COLUMN IF NOT EXISTS referencia_cliente text;

ALTER TABLE public.contab_comprobantes
  ADD CONSTRAINT contab_cbte_condicion_venta_chk CHECK (condicion_venta IS NULL OR condicion_venta IN ('contado','plazo')),
  ADD CONSTRAINT contab_cbte_plazo_chk CHECK (plazo_dias IS NULL OR plazo_dias BETWEEN 0 AND 365),
  ADD CONSTRAINT contab_cbte_x_sin_iva_chk CHECK (
    tipo::text NOT LIKE '%\_X' OR (
      cae IS NULL AND COALESCE(iva_21,0)=0 AND COALESCE(iva_105,0)=0 AND COALESCE(iva_27,0)=0
      AND COALESCE(perc_iva,0)=0 AND COALESCE(perc_iibb,0)=0 AND COALESCE(perc_otras,0)=0));

CREATE TABLE public.contab_cbte_remitos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comprobante_id uuid NOT NULL REFERENCES public.contab_comprobantes(id) ON DELETE CASCADE,
  remito_tipo text NOT NULL CHECK (remito_tipo IN ('viaje','material','maquina')),
  remito_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (remito_tipo, remito_id)
);
CREATE INDEX contab_cbte_remitos_cbte_idx ON public.contab_cbte_remitos(comprobante_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contab_cbte_remitos TO authenticated;
GRANT ALL ON public.contab_cbte_remitos TO service_role;
ALTER TABLE public.contab_cbte_remitos ENABLE ROW LEVEL SECURITY;

CREATE POLICY contab_cbte_remitos_modify ON public.contab_cbte_remitos FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador'));
CREATE POLICY contab_cbte_remitos_select ON public.contab_cbte_remitos FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador') OR public.can_view_remitos(auth.uid()));

CREATE OR REPLACE FUNCTION public.contab_trg_cbte_remitos_guarda() RETURNS trigger
LANGUAGE plpgsql SET search_path TO 'public','pg_temp' AS $$
DECLARE v record;
BEGIN
  SELECT es_venta, estado INTO v FROM public.contab_comprobantes WHERE id = NEW.comprobante_id;
  IF NOT v.es_venta THEN RAISE EXCEPTION 'Solo se asocian remitos a comprobantes de venta'; END IF;
  IF v.estado = 'anulado' THEN RAISE EXCEPTION 'El comprobante está anulado'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER contab_cbte_remitos_guarda BEFORE INSERT OR UPDATE ON public.contab_cbte_remitos
  FOR EACH ROW EXECUTE FUNCTION public.contab_trg_cbte_remitos_guarda();

CREATE OR REPLACE FUNCTION public.contab_trg_cbte_anulado_libera() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
  IF NEW.estado = 'anulado' AND OLD.estado IS DISTINCT FROM 'anulado' THEN
    DELETE FROM public.contab_cbte_remitos WHERE comprobante_id = NEW.id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER contab_cbte_anulado_libera AFTER UPDATE OF estado ON public.contab_comprobantes
  FOR EACH ROW EXECUTE FUNCTION public.contab_trg_cbte_anulado_libera();