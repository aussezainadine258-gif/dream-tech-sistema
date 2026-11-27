-- =====================================================================
-- Dream Tech — Diagnóstico da fila de candidaturas
-- Executar no SQL Editor do Supabase e enviar o resultado.
-- Não altera dados (excepto o bloco final de limpeza, opcional).
-- =====================================================================

-- 1. Quem é admin e está sincronizado?
select
  u.id,
  u.nome,
  u.email,
  u.perfil,
  u.ativo,
  p.perfil as perfil_sincronizado,
  (p.perfil = 'admin') as reconhecido_como_admin
from public.utilizadores u
left join public.perfis_activos p on p.utilizador_id = u.id
where u.perfil = 'admin'
order by u.criado_em desc;

-- 2. A candidatura existe? (uma linha por matrícula)
select
  u.nome,
  u.email,
  e.id as estudante_id,
  m.id as matricula_id,
  m.estado,
  m.curso_id,
  c.nome as curso,
  m.turma_id,
  m.criado_em as matricula_criada_em,
  (select count(*) from public.documentos_estudante d
    where d.estudante_id = e.id) as total_documentos,
  (select count(*) from public.documentos_estudante d
    where d.estudante_id = e.id
      and d.estado_validacao = 'pendente') as documentos_pendentes
from public.matriculas m
join public.estudantes e on e.id = m.estudante_id
join public.utilizadores u on u.id = e.utilizador_id
left join public.cursos c on c.id = m.curso_id
order by m.criado_em desc;

-- 3. O que os contadores do painel deviam devolver
select
  (select count(*) from public.matriculas where estado = 'pendente')
    as candidaturas_pendentes,
  (select count(*) from public.documentos_estudante
    where estado_validacao = 'pendente') as documentos_pendentes;

-- 4. RLS activa nas tabelas em causa?
select
  c.relname as tabela,
  c.relrowsecurity as rls_activa,
  c.relforcerowsecurity as rls_forcada
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in (
    'utilizadores', 'estudantes', 'matriculas',
    'documentos_estudante', 'cursos', 'turmas'
  )
order by c.relname;

-- 5. Políticas que referem is_admin()
select
  schemaname,
  tablename,
  policyname,
  cmd
from pg_policies
where schemaname in ('public', 'storage')
  and (qual like '%is_admin%' or with_check like '%is_admin%')
order by schemaname, tablename, policyname;

-- 6. (Opcional) Limpeza do utilizador de teste criado durante a investigação.
--    Descomente e execute apenas se quiser remover o registo de diagnóstico.
-- delete from auth.users where email like 'diag-%@dreamtech.co.mz';
