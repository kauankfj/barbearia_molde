-- Execute no Editor SQL do Supabase apenas se ainda não tiver políticas equivalentes.
-- A tabela clientes já existe no projeto, então este script não a recria.
ALTER TABLE public.clientes
  ADD COLUMN IF NOT EXISTS usuario_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.clientes
  ALTER COLUMN criado_em SET DEFAULT now();

ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;

-- Evita duplicar políticas caso já tenham sido criadas anteriormente.
DROP POLICY IF EXISTS "Cliente pode visualizar seus dados" ON public.clientes;
DROP POLICY IF EXISTS "Cliente pode cadastrar seus dados" ON public.clientes;
DROP POLICY IF EXISTS "Cliente pode atualizar seus dados" ON public.clientes;

CREATE POLICY "Cliente pode visualizar seus dados"
ON public.clientes FOR SELECT TO authenticated
USING (auth.uid() = usuario_id);

CREATE POLICY "Cliente pode cadastrar seus dados"
ON public.clientes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = usuario_id);

CREATE POLICY "Cliente pode atualizar seus dados"
ON public.clientes FOR UPDATE TO authenticated
USING (auth.uid() = usuario_id)
WITH CHECK (auth.uid() = usuario_id);
