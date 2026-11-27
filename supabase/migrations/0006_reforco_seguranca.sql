-- =====================================================================
-- Dream Tech — Migração 0006: reforço de segurança
--
-- Corrige riscos residuais identificados na auditoria:
--   1. Bucket "documentos-uteis" deixa de ser legível directamente por
--      qualquer autenticado. A entrega ao aluno continua a ser feita por
--      URLs assinadas geradas no servidor (service_role), apenas para
--      registos com publico = true.
--   2. Remove o INSERT directo de "anon" em pedidos_contacto. A aplicação
--      já insere através do service_role, com validação Zod.
--   3. Cria a infra-estrutura de rate limiting por IP/acção usada pelas
--      Server Actions (candidatura, contacto e login).
--   4. Restringe a leitura de turmas/aulas a administradores, ao formador
--      da turma e a estudantes com matrícula nessa turma.
--
-- Executar depois de 0001, 0002, 0003, 0004 e 0005.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Bucket "documentos-uteis": leitura apenas para administradores
--    O aluno recebe links assinados gerados no servidor (service_role),
--    depois de a aplicação confirmar publico = true.
-- ---------------------------------------------------------------------
drop policy if exists "documentos_uteis_storage_select" on storage.objects;
create policy "documentos_uteis_storage_select"
on storage.objects for select to authenticated
using (
  bucket_id = 'documentos-uteis'
  and public.is_admin()
);

-- ---------------------------------------------------------------------
-- 2. pedidos_contacto: fechar a inserção directa por anon
--    A Server Action enviarContacto usa service_role; não é necessária
--    política de INSERT para clientes.
-- ---------------------------------------------------------------------
drop policy if exists "pedidos_contacto_insert" on public.pedidos_contacto;

revoke insert, delete on public.pedidos_contacto from anon;
revoke insert, delete on public.pedidos_contacto from authenticated;

-- ---------------------------------------------------------------------
-- 3. Rate limiting por IP/acção
--    Tabela sem RLS e sem grants para clientes; apenas o service_role
--    (usado no servidor) pode invocar a função.
-- ---------------------------------------------------------------------
create table if not exists public.tentativas_acesso (
  id bigserial primary key,
  chave text not null,
  acao text not null,
  criado_em timestamptz not null default now()
);

create index if not exists idx_tentativas_acesso_lookup
  on public.tentativas_acesso (acao, chave, criado_em desc);

create index if not exists idx_tentativas_acesso_limpeza
  on public.tentativas_acesso (criado_em);

alter table public.tentativas_acesso disable row level security;

revoke all on public.tentativas_acesso from public;
revoke all on public.tentativas_acesso from anon;
revoke all on public.tentativas_acesso from authenticated;
grant select, insert, delete on public.tentativas_acesso to service_role;
grant usage, select on sequence public.tentativas_acesso_id_seq to service_role;

create or replace function public.consumir_rate_limit(
  p_chave text,
  p_acao text,
  p_limite integer,
  p_janela_segundos integer
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_total integer;
begin
  if p_chave is null or length(trim(p_chave)) = 0
     or p_acao is null or length(trim(p_acao)) = 0
     or p_limite is null or p_limite < 1
     or p_janela_segundos is null or p_janela_segundos < 1 then
    return false;
  end if;

  -- Serializa pedidos concorrentes da mesma chave/acção, evitando que
  -- duas tentativas simultâneas passem ambas antes do INSERT.
  perform pg_advisory_xact_lock(hashtext(p_acao || ':' || p_chave));

  -- Limpeza oportunista (mantém a tabela pequena).
  delete from public.tentativas_acesso
   where criado_em < now() - interval '1 day';

  select count(*) into v_total
    from public.tentativas_acesso
   where acao = p_acao
     and chave = p_chave
     and criado_em > now() - make_interval(secs => p_janela_segundos);

  if v_total >= p_limite then
    return false;
  end if;

  insert into public.tentativas_acesso (chave, acao)
  values (p_chave, p_acao);

  return true;
end;
$$;

revoke all on function public.consumir_rate_limit(text, text, integer, integer)
  from public;
revoke all on function public.consumir_rate_limit(text, text, integer, integer)
  from anon;
revoke all on function public.consumir_rate_limit(text, text, integer, integer)
  from authenticated;
grant execute on function public.consumir_rate_limit(text, text, integer, integer)
  to service_role;

-- ---------------------------------------------------------------------
-- 4. turmas/aulas: leitura restrita
--    A função é security definer para evitar recursão entre as políticas
--    de turmas e de matrículas (que se referenciam mutuamente).
-- ---------------------------------------------------------------------
create or replace function public.pode_ver_turma(p_turma_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select
    p_turma_id is not null
    and (
      public.is_admin()
      or exists (
        select 1
          from public.turmas t
         where t.id = p_turma_id
           and t.formador_id = auth.uid()
      )
      or exists (
        select 1
          from public.matriculas m
          join public.estudantes e on e.id = m.estudante_id
         where m.turma_id = p_turma_id
           and e.utilizador_id = auth.uid()
      )
    );
$$;

revoke all on function public.pode_ver_turma(uuid) from public;
revoke all on function public.pode_ver_turma(uuid) from anon;
grant execute on function public.pode_ver_turma(uuid)
  to authenticated, service_role;

drop policy if exists "turmas_select" on public.turmas;
create policy "turmas_select"
on public.turmas for select to authenticated
using (public.pode_ver_turma(id));

drop policy if exists "aulas_select" on public.aulas;
create policy "aulas_select"
on public.aulas for select to authenticated
using (public.pode_ver_turma(turma_id));

-- ---------------------------------------------------------------------
-- 4.1. Quebrar a recursão mútua entre as políticas de estudantes e
--      matrículas (origem do erro "infinite recursion detected" no painel).
--      As funções são security definer e lêem com row_security = off, pelo
--      que não voltam a accionar as políticas das tabelas que consultam.
-- ---------------------------------------------------------------------
create or replace function public.estudante_do_utilizador(p_estudante_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1
      from public.estudantes e
     where e.id = p_estudante_id
       and e.utilizador_id = auth.uid()
  );
$$;

create or replace function public.formador_do_estudante(p_estudante_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
set row_security = off
as $$
  select exists (
    select 1
      from public.matriculas m
      join public.turmas t on t.id = m.turma_id
     where m.estudante_id = p_estudante_id
       and t.formador_id = auth.uid()
  );
$$;

revoke all on function public.estudante_do_utilizador(uuid) from public;
revoke all on function public.estudante_do_utilizador(uuid) from anon;
revoke all on function public.formador_do_estudante(uuid) from public;
revoke all on function public.formador_do_estudante(uuid) from anon;
grant execute on function public.estudante_do_utilizador(uuid)
  to authenticated, service_role;
grant execute on function public.formador_do_estudante(uuid)
  to authenticated, service_role;

drop policy if exists "estudantes_select" on public.estudantes;
create policy "estudantes_select"
on public.estudantes for select to authenticated
using (
  utilizador_id = auth.uid()
  or public.is_admin()
  or public.formador_do_estudante(id)
);

drop policy if exists "matriculas_select" on public.matriculas;
create policy "matriculas_select"
on public.matriculas for select to authenticated
using (
  public.is_admin()
  or public.estudante_do_utilizador(estudante_id)
  or exists (
    select 1
      from public.turmas t
     where t.id = public.matriculas.turma_id
       and t.formador_id = auth.uid()
  )
);

-- ---------------------------------------------------------------------
-- 5. Verificação rápida (executar depois, no SQL Editor)
-- ---------------------------------------------------------------------
-- select policyname, cmd from pg_policies
--  where schemaname = 'storage' and tablename = 'objects'
--    and policyname like 'documentos_uteis%';
--
-- select policyname from pg_policies
--  where schemaname = 'public' and tablename = 'pedidos_contacto';
--
-- select public.consumir_rate_limit('teste', 'teste', 2, 60) as primeira,
--        public.consumir_rate_limit('teste', 'teste', 2, 60) as segunda,
--        public.consumir_rate_limit('teste', 'teste', 2, 60) as terceira;
--
-- select public.pode_ver_turma(null) as turma_nula;
