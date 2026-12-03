CREATE TABLE public.remitos_backup_cantera_2026_12 AS SELECT * FROM public.remitos WHERE desde = 'Cantera San Vicente' AND remito_cantera_id IS NULL;
GRANT ALL ON public.remitos_backup_cantera_2026_12 TO service_role;
ALTER TABLE public.remitos_backup_cantera_2026_12 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remitos_cantera ADD COLUMN IF NOT EXISTS migrado_de_remito_id uuid;
COMMENT ON COLUMN public.remitos_cantera.migrado_de_remito_id IS 'Remito de viajes original (migración dic 2026)';