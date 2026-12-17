-- Seguimiento del estado de cada oferta.
-- Migración aditiva y repetible: NO modifica ni borra nada de public.ofertas.
-- Una oferta sin fila en esta tabla está «PENDIENTE», así n8n no necesita cambios.
CREATE TABLE IF NOT EXISTS public.ofertas_seguimiento (
  oferta_id      INTEGER PRIMARY KEY REFERENCES public.ofertas (id) ON DELETE CASCADE,
  estado         VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE'
                 CHECK (estado IN ('PENDIENTE', 'APLICADA', 'ENTREVISTA', 'DESCARTADA', 'ACEPTADA')),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
