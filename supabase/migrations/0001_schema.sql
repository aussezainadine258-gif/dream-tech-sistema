-- =====================================================================
-- Dream Tech — Sistema de Gestão Académica e Financeira
-- Migração 0001: esquema base (Fase 1)
-- Executar no SQL Editor do Supabase, por esta ordem.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------
do $$ begin
  create type public.perfil_usuario as enum ('aluno', 'admin', 'formador');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tipo_documento as enum ('BI', 'FOTO', 'CERTIFICADO');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_documento as enum ('pendente', 'aprovado', 'rejeitado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_matricula as enum ('pendente', 'ativa', 'concluida', 'bloqueada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_turma as enum ('aberta', 'em_curso', 'concluida', 'cancelada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tipo_fatura as enum ('taxa_matricula', 'propina', 'multa');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_fatura as enum ('paga', 'pendente', 'vencida');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.metodo_pagamento as enum ('mpesa', 'emola', 'referencia', 'numerario');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_conversa as enum ('aberta', 'em_andamento', 'fechada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_pedido as enum ('novo', 'em_analise', 'respondido', 'fechado');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Função genérica de actualização de timestamps
-- ---------------------------------------------------------------------
create or replace function public.set_actualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.actualizado_em = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Utilizadores (perfil espelha auth.users)
-- A palavra-passe é gerida pelo Supabase Auth. senha_hash fica previsto
-- no modelo, mas não é utilizado (mantém-se nulo).
-- ---------------------------------------------------------------------
create table if not exists public.utilizadores (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  email text not null unique,
  senha_hash text,
  perfil public.perfil_usuario not null default 'aluno',
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

create index if not exists idx_utilizadores_perfil on public.utilizadores (perfil);
create index if not exists idx_utilizadores_email on public.utilizadores (lower(email));

drop trigger if exists trg_utilizadores_actualizado_em on public.utilizadores;
create trigger trg_utilizadores_actualizado_em
before update on public.utilizadores
for each row execute function public.set_actualizado_em();

-- ---------------------------------------------------------------------
-- Estudantes
-- ---------------------------------------------------------------------
create table if not exists public.estudantes (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null unique references public.utilizadores (id) on delete cascade,
  numero_estudante text unique,
  data_nascimento date,
  bi_numero text,
  telefone text,
  endereco text,
  provincia text,
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

create index if not exists idx_estudantes_utilizador on public.estudantes (utilizador_id);
create index if not exists idx_estudantes_numero on public.estudantes (numero_estudante);

drop trigger if exists trg_estudantes_actualizado_em on public.estudantes;
create trigger trg_estudantes_actualizado_em
before update on public.estudantes
for each row execute function public.set_actualizado_em();

-- ---------------------------------------------------------------------
-- Documentos do estudante
-- url_ficheiro guarda APENAS o caminho no bucket "documentos".
-- ---------------------------------------------------------------------
create table if not exists public.documentos_estudante (
  id uuid primary key default gen_random_uuid(),
  estudante_id uuid not null references public.estudantes (id) on delete cascade,
  tipo public.tipo_documento not null,
  url_ficheiro text not null,
  nome_ficheiro text not null,
  tamanho_bytes bigint,
  mime_type text,
  estado_validacao public.estado_documento not null default 'pendente',
  observacao text,
  validado_por uuid references public.utilizadores (id) on delete set null,
  validado_em timestamptz,
  criado_em timestamptz not null default now(),
  unique (estudante_id, tipo)
);

create index if not exists idx_documentos_estudante on public.documentos_estudante (estudante_id);
create index if not exists idx_documentos_estado on public.documentos_estudante (estado_validacao);

-- ---------------------------------------------------------------------
-- Cursos, disciplinas, turmas e aulas
-- ---------------------------------------------------------------------
create table if not exists public.cursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  descricao text,
  carga_horaria integer not null check (carga_horaria > 0),
  nota_minima_aprovacao numeric(4, 2) not null default 10 check (nota_minima_aprovacao between 0 and 20),
  frequencia_minima numeric(5, 2) not null default 75 check (frequencia_minima between 0 and 100),
  prerequisitos_texto text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

drop trigger if exists trg_cursos_actualizado_em on public.cursos;
create trigger trg_cursos_actualizado_em
before update on public.cursos
for each row execute function public.set_actualizado_em();

create table if not exists public.disciplinas (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos (id) on delete cascade,
  nome text not null,
  carga_horaria integer not null default 0 check (carga_horaria >= 0),
  ordem integer not null default 1,
  criado_em timestamptz not null default now(),
  unique (curso_id, ordem)
);

create index if not exists idx_disciplinas_curso on public.disciplinas (curso_id);

create table if not exists public.turmas (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid not null references public.cursos (id) on delete restrict,
  codigo text not null unique,
  nome text,
  data_inicio date not null,
  data_fim date,
  horario text,
  vagas integer check (vagas is null or vagas > 0),
  formador_id uuid references public.utilizadores (id) on delete set null,
  estado public.estado_turma not null default 'aberta',
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now(),
  check (data_fim is null or data_fim >= data_inicio)
);

create index if not exists idx_turmas_curso on public.turmas (curso_id);
create index if not exists idx_turmas_formador on public.turmas (formador_id);

drop trigger if exists trg_turmas_actualizado_em on public.turmas;
create trigger trg_turmas_actualizado_em
before update on public.turmas
for each row execute function public.set_actualizado_em();

create table if not exists public.aulas (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id) on delete cascade,
  disciplina_id uuid references public.disciplinas (id) on delete set null,
  data_hora timestamptz not null,
  duracao_minutos integer not null default 120 check (duracao_minutos > 0),
  tema text,
  local text,
  criado_em timestamptz not null default now()
);

create index if not exists idx_aulas_turma on public.aulas (turma_id);
create index if not exists idx_aulas_data on public.aulas (data_hora);

-- ---------------------------------------------------------------------
-- Matrículas
-- ---------------------------------------------------------------------
create table if not exists public.matriculas (
  id uuid primary key default gen_random_uuid(),
  estudante_id uuid not null references public.estudantes (id) on delete cascade,
  curso_id uuid not null references public.cursos (id) on delete restrict,
  turma_id uuid references public.turmas (id) on delete set null,
  data_matricula date not null default current_date,
  estado public.estado_matricula not null default 'pendente',
  bolsa_percentual numeric(5, 2) not null default 0 check (bolsa_percentual between 0 and 100),
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

create index if not exists idx_matriculas_estudante on public.matriculas (estudante_id);
create index if not exists idx_matriculas_curso on public.matriculas (curso_id);
create index if not exists idx_matriculas_turma on public.matriculas (turma_id);
create index if not exists idx_matriculas_estado on public.matriculas (estado);

drop trigger if exists trg_matriculas_actualizado_em on public.matriculas;
create trigger trg_matriculas_actualizado_em
before update on public.matriculas
for each row execute function public.set_actualizado_em();

-- ---------------------------------------------------------------------
-- Financeiro (estrutura criada na Fase 1; interface na Fase 2)
-- ---------------------------------------------------------------------
create table if not exists public.faturas (
  id uuid primary key default gen_random_uuid(),
  matricula_id uuid not null references public.matriculas (id) on delete cascade,
  tipo public.tipo_fatura not null,
  descricao text,
  valor_base numeric(12, 2) not null check (valor_base >= 0),
  valor_multa numeric(12, 2) not null default 0 check (valor_multa >= 0),
  data_vencimento date not null,
  estado public.estado_fatura not null default 'pendente',
  referencia_pagamento text unique,
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

create index if not exists idx_faturas_matricula on public.faturas (matricula_id);
create index if not exists idx_faturas_estado on public.faturas (estado);
create index if not exists idx_faturas_vencimento on public.faturas (data_vencimento);

drop trigger if exists trg_faturas_actualizado_em on public.faturas;
create trigger trg_faturas_actualizado_em
before update on public.faturas
for each row execute function public.set_actualizado_em();

create table if not exists public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  fatura_id uuid not null references public.faturas (id) on delete cascade,
  metodo public.metodo_pagamento not null,
  valor numeric(12, 2) not null check (valor > 0),
  transacao_externa_id text,
  comprovativo_url text,
  data_pagamento timestamptz not null default now(),
  conciliado boolean not null default false,
  conciliado_por uuid references public.utilizadores (id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists idx_pagamentos_fatura on public.pagamentos (fatura_id);
create index if not exists idx_pagamentos_transacao on public.pagamentos (transacao_externa_id);

-- ---------------------------------------------------------------------
-- Comunicação: conversas, mensagens e notificações
-- ---------------------------------------------------------------------
create table if not exists public.conversas (
  id uuid primary key default gen_random_uuid(),
  estudante_id uuid not null references public.estudantes (id) on delete cascade,
  assunto text not null,
  estado public.estado_conversa not null default 'aberta',
  ultima_mensagem_em timestamptz not null default now(),
  criado_em timestamptz not null default now(),
  actualizado_em timestamptz not null default now()
);

create index if not exists idx_conversas_estudante on public.conversas (estudante_id);
create index if not exists idx_conversas_estado on public.conversas (estado);

drop trigger if exists trg_conversas_actualizado_em on public.conversas;
create trigger trg_conversas_actualizado_em
before update on public.conversas
for each row execute function public.set_actualizado_em();

create table if not exists public.mensagens (
  id uuid primary key default gen_random_uuid(),
  conversa_id uuid not null references public.conversas (id) on delete cascade,
  autor_id uuid not null references public.utilizadores (id) on delete cascade,
  conteudo text not null check (length(trim(conteudo)) > 0),
  criado_em timestamptz not null default now()
);

create index if not exists idx_mensagens_conversa on public.mensagens (conversa_id, criado_em);

create table if not exists public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  utilizador_id uuid not null references public.utilizadores (id) on delete cascade,
  titulo text not null,
  mensagem text not null,
  tipo text not null default 'info',
  lida boolean not null default false,
  enviada_email boolean not null default false,
  enviada_sms boolean not null default false,
  criado_em timestamptz not null default now()
);

create index if not exists idx_notificacoes_utilizador on public.notificacoes (utilizador_id, lida);
create index if not exists idx_notificacoes_data on public.notificacoes (criado_em desc);

-- ---------------------------------------------------------------------
-- Documentos úteis e pedidos de contacto
-- ---------------------------------------------------------------------
create table if not exists public.documentos_uteis (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  categoria text,
  url_ficheiro text not null,
  nome_ficheiro text not null,
  curso_id uuid references public.cursos (id) on delete set null,
  publico boolean not null default true,
  criado_por uuid references public.utilizadores (id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists idx_documentos_uteis_curso on public.documentos_uteis (curso_id);

create table if not exists public.pedidos_contacto (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  email text not null,
  telefone text,
  assunto text not null,
  mensagem text not null,
  estado public.estado_pedido not null default 'novo',
  respondido_por uuid references public.utilizadores (id) on delete set null,
  respondido_em timestamptz,
  criado_em timestamptz not null default now()
);

create index if not exists idx_pedidos_contacto_estado on public.pedidos_contacto (estado);

-- ---------------------------------------------------------------------
-- Notas e certificados (estrutura preparada para a fase de pautas)
-- ---------------------------------------------------------------------
create table if not exists public.notas (
  id uuid primary key default gen_random_uuid(),
  matricula_id uuid not null references public.matriculas (id) on delete cascade,
  disciplina_id uuid not null references public.disciplinas (id) on delete cascade,
  nota_final numeric(4, 2) check (nota_final between 0 and 20),
  frequencia numeric(5, 2) check (frequencia between 0 and 100),
  aprovado boolean,
  lancado_por uuid references public.utilizadores (id) on delete set null,
  criado_em timestamptz not null default now(),
  unique (matricula_id, disciplina_id)
);

create index if not exists idx_notas_matricula on public.notas (matricula_id);

create table if not exists public.certificados (
  id uuid primary key default gen_random_uuid(),
  matricula_id uuid not null unique references public.matriculas (id) on delete cascade,
  numero_certificado text not null unique,
  url_ficheiro text,
  emitido_em timestamptz not null default now(),
  emitido_por uuid references public.utilizadores (id) on delete set null
);

-- ---------------------------------------------------------------------
-- Numeração sequencial de estudantes
-- ---------------------------------------------------------------------
create sequence if not exists public.numero_estudante_seq start with 1 increment by 1;

create or replace function public.gerar_numero_estudante()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq bigint;
begin
  v_seq := nextval('public.numero_estudante_seq');
  return 'DT-' || to_char(now(), 'YYYY') || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

-- ---------------------------------------------------------------------
-- Criação automática do perfil ao registar em auth.users
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil public.perfil_usuario;
  v_nome text;
begin
  v_perfil := case
    when new.raw_user_meta_data ->> 'perfil' in ('aluno', 'admin', 'formador')
      then (new.raw_user_meta_data ->> 'perfil')::public.perfil_usuario
    else 'aluno'
  end;

  v_nome := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
    split_part(coalesce(new.email, 'utilizador'), '@', 1)
  );

  insert into public.utilizadores (id, nome, email, perfil)
  values (new.id, v_nome, coalesce(new.email, new.id::text), v_perfil)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Protecções de colunas (evitam escalada de privilégios via API)
-- ---------------------------------------------------------------------
create or replace function public.proteger_utilizador()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.perfil is distinct from old.perfil
       or new.ativo is distinct from old.ativo
       or new.email is distinct from old.email then
      raise exception 'Não tem permissão para alterar estes campos do perfil.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_proteger_utilizador on public.utilizadores;
create trigger trg_proteger_utilizador
before update on public.utilizadores
for each row execute function public.proteger_utilizador();

create or replace function public.proteger_estudante()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.numero_estudante is distinct from old.numero_estudante
       or new.utilizador_id is distinct from old.utilizador_id then
      raise exception 'Não tem permissão para alterar estes campos do estudante.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_proteger_estudante on public.estudantes;
create trigger trg_proteger_estudante
before update on public.estudantes
for each row execute function public.proteger_estudante();

create or replace function public.proteger_documento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.estado_validacao := 'pendente';
    new.observacao := null;
    new.validado_por := null;
    new.validado_em := null;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_proteger_documento on public.documentos_estudante;
create trigger trg_proteger_documento
before insert or update on public.documentos_estudante
for each row execute function public.proteger_documento();

create or replace function public.proteger_notificacao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.titulo := old.titulo;
    new.mensagem := old.mensagem;
    new.tipo := old.tipo;
    new.utilizador_id := old.utilizador_id;
    new.enviada_email := old.enviada_email;
    new.enviada_sms := old.enviada_sms;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_proteger_notificacao on public.notificacoes;
create trigger trg_proteger_notificacao
before update on public.notificacoes
for each row execute function public.proteger_notificacao();

-- ---------------------------------------------------------------------
-- Actualiza a data da última mensagem da conversa
-- ---------------------------------------------------------------------
create or replace function public.actualizar_ultima_mensagem()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversas
     set ultima_mensagem_em = new.criado_em,
         estado = case when estado = 'fechada' then 'aberta'::public.estado_conversa else estado end
   where id = new.conversa_id;
  return new;
end;
$$;

drop trigger if exists trg_actualizar_ultima_mensagem on public.mensagens;
create trigger trg_actualizar_ultima_mensagem
after insert on public.mensagens
for each row execute function public.actualizar_ultima_mensagem();

-- ---------------------------------------------------------------------
-- Funções auxiliares para RLS (security definer para evitar recursão)
-- ---------------------------------------------------------------------
create or replace function public.current_perfil()
returns public.perfil_usuario
language sql
stable
security definer
set search_path = public
as $$
  select perfil
    from public.utilizadores
   where id = auth.uid()
     and ativo = true;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.utilizadores
     where id = auth.uid()
       and perfil = 'admin'
       and ativo = true
  );
$$;

create or replace function public.is_formador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.utilizadores
     where id = auth.uid()
       and perfil = 'formador'
       and ativo = true
  );
$$;

grant execute on function public.current_perfil() to authenticated, anon;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.is_formador() to authenticated, anon;
grant execute on function public.gerar_numero_estudante() to authenticated, service_role;
