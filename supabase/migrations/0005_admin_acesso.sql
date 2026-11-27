-- =====================================================================
-- Dream Tech — Migração 0005: acesso do perfil admin (correcção RLS)
--
-- Sintoma corrigido:
--   O painel mostrava 0 candidaturas / 0 documentos, embora os registos
--   existissem. As políticas RLS chamam public.is_admin(); essa função
--   consultava public.utilizadores — a MESMA tabela protegida por RLS.
--   Quando a função não consegue ler essa tabela (recursão de políticas ou
--   falta de privilégio do dono da função), a política falha e a consulta
--   devolve 0 linhas (o erro era ignorado pela aplicação).
--
-- Solução:
--   Uma tabela auxiliar public.perfis_activos, SEM RLS e SEM acesso pelos
--   clientes, mantida automaticamente por um trigger. As funções
--   is_admin()/is_formador()/current_perfil() passam a ler apenas essa
--   tabela, pelo que nunca dependem de RLS.
--
-- Executar depois de 0001, 0002, 0003 e 0004.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Privilégios gerais (idempotente)
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
alter default privileges in schema public
  grant execute on functions to service_role;

-- ---------------------------------------------------------------------
-- 2. Tabela auxiliar de perfis activos
--    RLS desactivada de propósito (evita recursão) e sem grants para os
--    clientes: só as funções security definer a conseguem ler.
-- ---------------------------------------------------------------------
create table if not exists public.perfis_activos (
  utilizador_id uuid primary key
    references public.utilizadores (id) on delete cascade,
  perfil public.perfil_usuario not null,
  actualizado_em timestamptz not null default now()
);

alter table public.perfis_activos disable row level security;

revoke all on public.perfis_activos from public;
revoke all on public.perfis_activos from anon;
revoke all on public.perfis_activos from authenticated;
grant select on public.perfis_activos to service_role;

-- ---------------------------------------------------------------------
-- 3. Sincronização automática com public.utilizadores
-- ---------------------------------------------------------------------
create or replace function public.sincronizar_perfil_activo()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.perfis_activos where utilizador_id = old.id;
    return old;
  end if;

  if new.ativo then
    insert into public.perfis_activos (utilizador_id, perfil, actualizado_em)
    values (new.id, new.perfil, now())
    on conflict (utilizador_id) do update
      set perfil = excluded.perfil,
          actualizado_em = now();
  else
    delete from public.perfis_activos where utilizador_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_sincronizar_perfil_activo on public.utilizadores;
create trigger trg_sincronizar_perfil_activo
after insert or update or delete on public.utilizadores
for each row execute function public.sincronizar_perfil_activo();

-- ---------------------------------------------------------------------
-- 4. Preenchimento inicial (inclui o admin promovido por UPDATE)
-- ---------------------------------------------------------------------
insert into public.perfis_activos (utilizador_id, perfil)
select id, perfil
  from public.utilizadores
 where ativo = true
on conflict (utilizador_id) do update
  set perfil = excluded.perfil,
      actualizado_em = now();

delete from public.perfis_activos p
 where not exists (
   select 1
     from public.utilizadores u
    where u.id = p.utilizador_id
      and u.ativo = true
 );

-- ---------------------------------------------------------------------
-- 5. Funções auxiliares (sem acesso a tabelas protegidas por RLS)
-- ---------------------------------------------------------------------
create or replace function public.current_perfil()
returns public.perfil_usuario
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select perfil
    from public.perfis_activos
   where utilizador_id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from public.perfis_activos
     where utilizador_id = auth.uid()
       and perfil = 'admin'
  );
$$;

create or replace function public.is_formador()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
      from public.perfis_activos
     where utilizador_id = auth.uid()
       and perfil = 'formador'
  );
$$;

revoke all on function public.current_perfil() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.is_formador() from public;

grant execute on function public.current_perfil() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_formador() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 6. Segurança: impedir auto-promoção a admin no registo
--    O trigger handle_new_user lia o perfil dos metadados enviados pelo
--    cliente, permitindo que qualquer pessoa se registasse como admin.
--    Passa a criar sempre 'aluno'; a promoção é feita por SQL/admin.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_nome text;
begin
  v_nome := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
    split_part(coalesce(new.email, 'utilizador'), '@', 1)
  );

  insert into public.utilizadores (id, nome, email, perfil, ativo)
  values (new.id, v_nome, coalesce(new.email, new.id::text), 'aluno', true)
  on conflict (id) do nothing;

  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 7. Verificação rápida (executar depois, no SQL Editor)
-- ---------------------------------------------------------------------
-- select u.email, u.perfil, u.ativo, p.perfil as perfil_sincronizado
--   from public.utilizadores u
--   left join public.perfis_activos p on p.utilizador_id = u.id
--  order by u.criado_em desc;
