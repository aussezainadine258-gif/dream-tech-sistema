-- =====================================================================
-- Dream Tech — Migração 0004: permissões do service_role
--
-- Corrige os erros "permission denied for table ..." nas server actions
-- que usam a chave service_role (candidaturas, cursos, turmas, documentos,
-- mensagens, notificações, etc.).
--
-- Executar depois de 0001_schema.sql, 0002_rls.sql e 0003_storage.sql.
-- =====================================================================

grant usage on schema public to service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Garante que as tabelas/sequências/funções criadas por migrações futuras
-- (executadas como postgres) ficam automaticamente acessíveis ao service_role.
alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
alter default privileges in schema public
  grant execute on functions to service_role;
