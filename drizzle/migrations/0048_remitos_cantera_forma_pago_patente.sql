ALTER TABLE public.remitos_cantera ADD COLUMN IF NOT EXISTS forma_pago text, ADD COLUMN IF NOT EXISTS patente_tercero text;
UPDATE public.remitos_cantera c SET
  forma_pago = nullif(b.forma_pago,''),
  patente_tercero = nullif(b.patente_tercero,''),
  transporte_tercero = CASE WHEN c.transporte = 'propio' THEN NULL ELSE nullif(nullif(trim(b.tipo_transporte),'-'),'') END
FROM public.remitos_backup_cantera_2026_12 b WHERE b.id = c.migrado_de_remito_id;