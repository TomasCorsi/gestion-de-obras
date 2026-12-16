ALTER TABLE public.vacaciones
  ADD COLUMN IF NOT EXISTS anio_correspondiente integer;

COMMENT ON COLUMN public.vacaciones.anio_correspondiente IS 'Año al que corresponden las vacaciones, independiente de las fechas de goce';

UPDATE public.vacaciones
SET anio_correspondiente = CASE
  WHEN motivo = 'vacaciones' AND pagada THEN 2025
  ELSE EXTRACT(YEAR FROM fecha_inicio)::integer
END
WHERE anio_correspondiente IS NULL;

ALTER TABLE public.vacaciones
  ADD CONSTRAINT vacaciones_anio_correspondiente_requerido
  CHECK (motivo <> 'vacaciones' OR anio_correspondiente IS NOT NULL) NOT VALID;

ALTER TABLE public.vacaciones
  VALIDATE CONSTRAINT vacaciones_anio_correspondiente_requerido;