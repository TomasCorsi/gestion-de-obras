ALTER TABLE public.contab_pagos
  ADD COLUMN IF NOT EXISTS numero_op integer,
  ADD COLUMN IF NOT EXISTS tipo_op text NOT NULL DEFAULT 'proveedor',
  ADD COLUMN IF NOT EXISTS cuenta_debe_id uuid REFERENCES public.contab_plan_cuentas(id),
  ADD COLUMN IF NOT EXISTS ret_iibb numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ret_ganancias numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ret_iva numeric NOT NULL DEFAULT 0;
ALTER TABLE public.contab_pagos ADD CONSTRAINT contab_pagos_tipo_op_chk CHECK (tipo_op IN ('proveedor','comun'));
CREATE SEQUENCE IF NOT EXISTS public.contab_op_numero_seq;
GRANT USAGE ON SEQUENCE public.contab_op_numero_seq TO authenticated, service_role;
CREATE UNIQUE INDEX IF NOT EXISTS contab_pagos_numero_op_uq ON public.contab_pagos(numero_op) WHERE numero_op IS NOT NULL;

ALTER TABLE public.contab_pago_valores
  ADD COLUMN IF NOT EXISTS cheque_origen text,
  ADD COLUMN IF NOT EXISTS cheque_tercero_id uuid REFERENCES public.contab_pago_valores(id);
ALTER TABLE public.contab_pago_valores ADD CONSTRAINT contab_pago_valores_origen_chk CHECK (cheque_origen IS NULL OR cheque_origen IN ('propio','tercero'));

CREATE TABLE public.contab_pago_aplicaciones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pago_id uuid NOT NULL REFERENCES public.contab_pagos(id) ON DELETE CASCADE,
  comprobante_id uuid NOT NULL REFERENCES public.contab_comprobantes(id),
  importe numeric NOT NULL CHECK (importe > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pago_id, comprobante_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contab_pago_aplicaciones TO authenticated;
GRANT ALL ON public.contab_pago_aplicaciones TO service_role;
ALTER TABLE public.contab_pago_aplicaciones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contab aplicaciones admin/contador" ON public.contab_pago_aplicaciones FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador'));

INSERT INTO public.contab_cuentas_config (clave, cuenta_id, descripcion)
SELECT k, c.id, c.nombre FROM (VALUES ('ret_iibb','211432'),('ret_ganancias','211421'),('ret_iva','211435'),('valores_cartera','111120')) v(k,cod)
JOIN public.contab_plan_cuentas c ON c.codigo = v.cod
ON CONFLICT (clave) DO NOTHING;

CREATE OR REPLACE FUNCTION public.contab_saldo_comprobante(_cbte_id uuid)
RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT round(c.total
    - COALESCE((SELECT SUM(a.importe) FROM public.contab_pago_aplicaciones a WHERE a.comprobante_id = c.id),0)
    - COALESCE((SELECT SUM(p.monto) FROM public.contab_pagos p WHERE p.comprobante_id = c.id AND NOT p.es_cobro
        AND NOT EXISTS (SELECT 1 FROM public.contab_pago_aplicaciones a2 WHERE a2.pago_id = p.id)),0), 2)
  FROM public.contab_comprobantes c WHERE c.id = _cbte_id
$$;
REVOKE EXECUTE ON FUNCTION public.contab_saldo_comprobante(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.contab_saldo_comprobante(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.contab_op_pendientes(_tercero_id uuid)
RETURNS TABLE(id uuid, tipo text, letra text, punto_venta integer, numero bigint, fecha date, total numeric, saldo numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.tipo::text, c.letra::text, c.punto_venta::integer, c.numero::bigint, c.fecha, c.total, public.contab_saldo_comprobante(c.id)
  FROM public.contab_comprobantes c
  WHERE (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador'))
    AND c.tercero_id = _tercero_id AND NOT c.es_venta AND c.estado IN ('confirmado','parcial')
    AND public.contab_saldo_comprobante(c.id) > 0.009
  ORDER BY c.fecha, c.numero
$$;
REVOKE EXECUTE ON FUNCTION public.contab_op_pendientes(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.contab_op_pendientes(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.contab_guardar_orden_pago(p_cabecera jsonb, p_aplicaciones jsonb, p_valores jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id uuid; v_asiento uuid; v_tipo text := COALESCE(NULLIF(p_cabecera->>'tipo_op',''),'proveedor');
  v_tercero uuid := NULLIF(p_cabecera->>'tercero_id','')::uuid;
  v_total numeric := 0; v_ret_iibb numeric := round(COALESCE(NULLIF(p_cabecera->>'ret_iibb','')::numeric,0),2);
  v_ret_gan numeric := round(COALESCE(NULLIF(p_cabecera->>'ret_ganancias','')::numeric,0),2);
  v_ret_iva numeric := round(COALESCE(NULLIF(p_cabecera->>'ret_iva','')::numeric,0),2);
  v_neto numeric; v_valores numeric := 0; a jsonb; v jsonb; i int := 0; v_imp numeric; v_cot numeric; v_mon text;
  v_saldo numeric; v_src public.contab_pago_valores%ROWTYPE; v_cta uuid; v_debe uuid; v_desc text; v_razon text;
  v_cfg_caja uuid; v_cfg_banco uuid; v_cfg_cartera uuid; v_num int; v_origen text;
BEGIN
  IF NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'contador')) THEN RAISE EXCEPTION 'No autorizado'; END IF;
  IF v_ret_iibb < 0 OR v_ret_gan < 0 OR v_ret_iva < 0 THEN RAISE EXCEPTION 'Las retenciones no pueden ser negativas'; END IF;
  IF v_tipo = 'proveedor' THEN
    IF v_tercero IS NULL THEN RAISE EXCEPTION 'Elegí el proveedor'; END IF;
    IF jsonb_array_length(COALESCE(p_aplicaciones,'[]'::jsonb)) = 0 THEN RAISE EXCEPTION 'Elegí al menos una factura a cancelar'; END IF;
    FOR a IN SELECT * FROM jsonb_array_elements(p_aplicaciones) LOOP
      v_imp := round((a->>'importe')::numeric,2);
      IF v_imp IS NULL OR v_imp <= 0 THEN RAISE EXCEPTION 'Importe a cancelar inválido'; END IF;
      IF NOT EXISTS (SELECT 1 FROM public.contab_comprobantes c WHERE c.id=(a->>'comprobante_id')::uuid AND c.tercero_id=v_tercero AND NOT c.es_venta AND c.estado IN ('confirmado','parcial')) THEN
        RAISE EXCEPTION 'Una factura elegida no está pendiente para este proveedor'; END IF;
      v_saldo := public.contab_saldo_comprobante((a->>'comprobante_id')::uuid);
      IF v_imp > v_saldo + 0.009 THEN RAISE EXCEPTION 'El importe a cancelar supera el saldo de la factura (saldo %)', v_saldo; END IF;
      v_total := v_total + v_imp;
    END LOOP;
    SELECT cuenta_id INTO v_debe FROM public.contab_cuentas_config WHERE clave='proveedores';
  ELSE
    v_debe := NULLIF(p_cabecera->>'cuenta_debe_id','')::uuid;
    IF v_debe IS NULL THEN RAISE EXCEPTION 'Elegí la cuenta del gasto'; END IF;
    v_total := round(COALESCE(NULLIF(p_cabecera->>'importe','')::numeric,0),2);
    IF v_total <= 0 THEN RAISE EXCEPTION 'Cargá el importe'; END IF;
  END IF;
  v_neto := v_total - v_ret_iibb - v_ret_gan - v_ret_iva;
  IF v_neto < 0 THEN RAISE EXCEPTION 'Las retenciones superan el total'; END IF;
  FOR v IN SELECT * FROM jsonb_array_elements(COALESCE(p_valores,'[]'::jsonb)) LOOP
    v_mon := COALESCE(v->>'moneda','ARS');
    v_cot := CASE WHEN v_mon='ARS' THEN 1 ELSE (v->>'cotizacion')::numeric END;
    IF v_cot IS NULL OR v_cot <= 0 THEN RAISE EXCEPTION 'Falta la cotización del dólar'; END IF;
    v_valores := v_valores + round((v->>'importe_moneda')::numeric * v_cot, 2);
  END LOOP;
  IF abs(v_valores - v_neto) > 0.01 THEN RAISE EXCEPTION 'Los valores (%) no coinciden con el neto a pagar (%)', v_valores, v_neto; END IF;

  SELECT cuenta_id INTO v_cfg_caja FROM public.contab_cuentas_config WHERE clave='caja';
  SELECT cuenta_id INTO v_cfg_banco FROM public.contab_cuentas_config WHERE clave='banco';
  SELECT cuenta_id INTO v_cfg_cartera FROM public.contab_cuentas_config WHERE clave='valores_cartera';
  v_num := nextval('public.contab_op_numero_seq');

  INSERT INTO public.contab_pagos (es_cobro, fecha, tercero_id, medio, monto, observaciones, obra_id, maquinaria_id, created_by,
    numero_op, tipo_op, cuenta_debe_id, ret_iibb, ret_ganancias, ret_iva, concepto, referencia)
  VALUES (false, (p_cabecera->>'fecha')::date, v_tercero,
    (CASE WHEN jsonb_array_length(COALESCE(p_valores,'[]'::jsonb))=1 THEN p_valores->0->>'medio' ELSE 'otro' END)::public.contab_pago_medio,
    v_total, NULLIF(p_cabecera->>'observaciones',''), NULLIF(p_cabecera->>'obra_id','')::uuid, NULLIF(p_cabecera->>'maquinaria_id','')::uuid, auth.uid(),
    v_num, v_tipo, CASE WHEN v_tipo='comun' THEN v_debe END, v_ret_iibb, v_ret_gan, v_ret_iva, NULLIF(p_cabecera->>'concepto',''), 'O.P. ' || v_num)
  RETURNING id INTO v_id;

  IF v_tipo = 'proveedor' THEN
    INSERT INTO public.contab_pago_aplicaciones (pago_id, comprobante_id, importe)
    SELECT v_id, (x->>'comprobante_id')::uuid, round((x->>'importe')::numeric,2) FROM jsonb_array_elements(p_aplicaciones) x;
  END IF;

  SELECT razon_social INTO v_razon FROM public.contab_terceros WHERE id = v_tercero;
  v_desc := 'O.P. ' || v_num || ' ' || COALESCE(v_razon, COALESCE(p_cabecera->>'concepto','Pago común'));
  INSERT INTO public.contab_asientos (fecha, descripcion, origen, pago_id, total_debe, total_haber, created_by)
  VALUES ((p_cabecera->>'fecha')::date, v_desc, 'PAGO', v_id, v_total, v_total, auth.uid()) RETURNING id INTO v_asiento;
  INSERT INTO public.contab_asiento_lineas (asiento_id, orden, cuenta_id, descripcion, debe, obra_id, maquinaria_id)
  VALUES (v_asiento, 1, v_debe, CASE WHEN v_tipo='proveedor' THEN 'Cancelación facturas' ELSE COALESCE(NULLIF(p_cabecera->>'concepto',''),'Pago') END, v_total,
    NULLIF(p_cabecera->>'obra_id','')::uuid, NULLIF(p_cabecera->>'maquinaria_id','')::uuid);
  i := 1;
  FOR v IN SELECT * FROM jsonb_array_elements(COALESCE(p_valores,'[]'::jsonb)) LOOP
    i := i + 1;
    v_mon := COALESCE(v->>'moneda','ARS');
    v_cot := CASE WHEN v_mon='ARS' THEN 1 ELSE (v->>'cotizacion')::numeric END;
    v_imp := round((v->>'importe_moneda')::numeric * v_cot, 2);
    v_origen := NULLIF(v->>'cheque_origen','');
    v_src := NULL;
    IF v_origen = 'tercero' THEN
      SELECT * INTO v_src FROM public.contab_pago_valores WHERE id = NULLIF(v->>'cheque_tercero_id','')::uuid FOR UPDATE;
      IF v_src.id IS NULL OR v_src.cheque_estado <> 'en_cartera' THEN RAISE EXCEPTION 'El cheque de terceros elegido ya no está en cartera'; END IF;
      IF abs(v_src.importe - v_imp) > 0.01 THEN RAISE EXCEPTION 'El cheque de terceros se entrega por su importe completo'; END IF;
      UPDATE public.contab_pago_valores SET cheque_estado = 'entregado', updated_at = now() WHERE id = v_src.id;
      v_cta := COALESCE(v_cfg_cartera, v_cfg_banco);
    ELSE
      v_cta := COALESCE(NULLIF(v->>'cuenta_id','')::uuid, CASE WHEN (v->>'medio')='efectivo' THEN v_cfg_caja ELSE v_cfg_banco END);
    END IF;
    INSERT INTO public.contab_pago_valores (pago_id, orden, medio, moneda, importe_moneda, cotizacion, importe, cuenta_id, referencia,
      cheque_banco, cheque_numero, cheque_fecha_pago, cheque_librador, cheque_cuit, cheque_estado, cheque_origen, cheque_tercero_id)
    VALUES (v_id, i-1, (v->>'medio')::public.contab_pago_medio, v_mon, (v->>'importe_moneda')::numeric, v_cot, v_imp, v_cta, NULLIF(v->>'referencia',''),
      COALESCE(v_src.cheque_banco, NULLIF(v->>'cheque_banco','')), COALESCE(v_src.cheque_numero, NULLIF(v->>'cheque_numero','')),
      COALESCE(v_src.cheque_fecha_pago, NULLIF(v->>'cheque_fecha_pago','')::date), v_src.cheque_librador, v_src.cheque_cuit,
      CASE WHEN v_origen IS NULL THEN 'en_cartera' ELSE 'entregado' END, v_origen, v_src.id);
    INSERT INTO public.contab_asiento_lineas (asiento_id, orden, cuenta_id, descripcion, haber)
    VALUES (v_asiento, i, v_cta,
      (v->>'medio') || CASE WHEN v_origen='tercero' THEN ' de terceros' WHEN v_origen='propio' THEN ' propio' ELSE '' END
        || CASE WHEN v_mon='USD' THEN ' US$ ' || (v->>'importe_moneda') || ' x ' || v_cot ELSE '' END
        || COALESCE(' Nº ' || COALESCE(v_src.cheque_numero, NULLIF(v->>'cheque_numero','')),''), v_imp);
  END LOOP;
  IF v_ret_iibb > 0 THEN i := i + 1; INSERT INTO public.contab_asiento_lineas (asiento_id, orden, cuenta_id, descripcion, haber)
    VALUES (v_asiento, i, (SELECT cuenta_id FROM public.contab_cuentas_config WHERE clave='ret_iibb'), 'Retención IIBB', v_ret_iibb); END IF;
  IF v_ret_gan > 0 THEN i := i + 1; INSERT INTO public.contab_asiento_lineas (asiento_id, orden, cuenta_id, descripcion, haber)
    VALUES (v_asiento, i, (SELECT cuenta_id FROM public.contab_cuentas_config WHERE clave='ret_ganancias'), 'Retención Ganancias', v_ret_gan); END IF;
  IF v_ret_iva > 0 THEN i := i + 1; INSERT INTO public.contab_asiento_lineas (asiento_id, orden, cuenta_id, descripcion, haber)
    VALUES (v_asiento, i, (SELECT cuenta_id FROM public.contab_cuentas_config WHERE clave='ret_iva'), 'Retención IVA', v_ret_iva); END IF;
  UPDATE public.contab_pagos SET asiento_id = v_asiento WHERE id = v_id;

  UPDATE public.contab_comprobantes c SET estado = CASE WHEN public.contab_saldo_comprobante(c.id) <= 0.009 THEN 'pagado'::public.contab_cbte_estado ELSE 'parcial'::public.contab_cbte_estado END
  WHERE c.id IN (SELECT comprobante_id FROM public.contab_pago_aplicaciones WHERE pago_id = v_id);
  RETURN v_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.contab_guardar_orden_pago(jsonb,jsonb,jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.contab_guardar_orden_pago(jsonb,jsonb,jsonb) TO authenticated;