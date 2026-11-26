-- =====================================================================
-- Migração 0002: Row Level Security (RLS)
-- =====================================================================

alter table public.utilizadores enable row level security;
alter table public.estudantes enable row level security;
alter table public.documentos_estudante enable row level security;
alter table public.cursos enable row level security;
alter table public.disciplinas enable row level security;
alter table public.turmas enable row level security;
alter table public.aulas enable row level security;
alter table public.matriculas enable row level security;
alter table public.faturas enable row level security;
alter table public.pagamentos enable row level security;
alter table public.conversas enable row level security;
alter table public.mensagens enable row level security;
alter table public.notificacoes enable row level security;
alter table public.documentos_uteis enable row level security;
alter table public.pedidos_contacto enable row level security;
alter table public.notas enable row level security;
alter table public.certificados enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.cursos, public.disciplinas to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------
-- Utilizadores
-- ---------------------------------------------------------------------
drop policy if exists "utilizadores_select_proprio_ou_admin" on public.utilizadores;
create policy "utilizadores_select_proprio_ou_admin"
on public.utilizadores for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "utilizadores_update_proprio" on public.utilizadores;
create policy "utilizadores_update_proprio"
on public.utilizadores for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "utilizadores_update_admin" on public.utilizadores;
create policy "utilizadores_update_admin"
on public.utilizadores for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "utilizadores_delete_admin" on public.utilizadores;
create policy "utilizadores_delete_admin"
on public.utilizadores for delete to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------
-- Estudantes
-- ---------------------------------------------------------------------
drop policy if exists "estudantes_select" on public.estudantes;
create policy "estudantes_select"
on public.estudantes for select to authenticated
using (
  utilizador_id = auth.uid()
  or public.is_admin()
  or exists (
    select 1
      from public.matriculas m
      join public.turmas t on t.id = m.turma_id
     where m.estudante_id = public.estudantes.id
       and t.formador_id = auth.uid()
  )
);

drop policy if exists "estudantes_insert_admin" on public.estudantes;
create policy "estudantes_insert_admin"
on public.estudantes for insert to authenticated
with check (public.is_admin());

drop policy if exists "estudantes_update" on public.estudantes;
create policy "estudantes_update"
on public.estudantes for update to authenticated
using (utilizador_id = auth.uid() or public.is_admin())
with check (utilizador_id = auth.uid() or public.is_admin());

drop policy if exists "estudantes_delete_admin" on public.estudantes;
create policy "estudantes_delete_admin"
on public.estudantes for delete to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------
-- Documentos do estudante
-- ---------------------------------------------------------------------
drop policy if exists "documentos_select" on public.documentos_estudante;
create policy "documentos_select"
on public.documentos_estudante for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = public.documentos_estudante.estudante_id
       and e.utilizador_id = auth.uid()
  )
  or exists (
    select 1
      from public.estudantes e
      join public.matriculas m on m.estudante_id = e.id
      join public.turmas t on t.id = m.turma_id
     where e.id = public.documentos_estudante.estudante_id
       and t.formador_id = auth.uid()
  )
);

drop policy if exists "documentos_insert" on public.documentos_estudante;
create policy "documentos_insert"
on public.documentos_estudante for insert to authenticated
with check (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = estudante_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "documentos_update" on public.documentos_estudante;
create policy "documentos_update"
on public.documentos_estudante for update to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = public.documentos_estudante.estudante_id
       and e.utilizador_id = auth.uid()
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = estudante_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "documentos_delete_admin" on public.documentos_estudante;
create policy "documentos_delete_admin"
on public.documentos_estudante for delete to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------
-- Cursos e disciplinas (leitura pública para o formulário de candidatura)
-- ---------------------------------------------------------------------
drop policy if exists "cursos_select" on public.cursos;
create policy "cursos_select"
on public.cursos for select to anon, authenticated
using (ativo = true or public.is_admin());

drop policy if exists "cursos_admin_write" on public.cursos;
create policy "cursos_admin_write"
on public.cursos for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "disciplinas_select" on public.disciplinas;
create policy "disciplinas_select"
on public.disciplinas for select to anon, authenticated
using (true);

drop policy if exists "disciplinas_admin_write" on public.disciplinas;
create policy "disciplinas_admin_write"
on public.disciplinas for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Turmas e aulas
-- ---------------------------------------------------------------------
drop policy if exists "turmas_select" on public.turmas;
create policy "turmas_select"
on public.turmas for select to authenticated
using (true);

drop policy if exists "turmas_admin_write" on public.turmas;
create policy "turmas_admin_write"
on public.turmas for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "aulas_select" on public.aulas;
create policy "aulas_select"
on public.aulas for select to authenticated
using (true);

drop policy if exists "aulas_admin_write" on public.aulas;
create policy "aulas_admin_write"
on public.aulas for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Matrículas
-- ---------------------------------------------------------------------
drop policy if exists "matriculas_select" on public.matriculas;
create policy "matriculas_select"
on public.matriculas for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = public.matriculas.estudante_id
       and e.utilizador_id = auth.uid()
  )
  or exists (
    select 1 from public.turmas t
     where t.id = public.matriculas.turma_id
       and t.formador_id = auth.uid()
  )
);

drop policy if exists "matriculas_admin_write" on public.matriculas;
create policy "matriculas_admin_write"
on public.matriculas for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Financeiro
-- ---------------------------------------------------------------------
drop policy if exists "faturas_select" on public.faturas;
create policy "faturas_select"
on public.faturas for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
      from public.matriculas m
      join public.estudantes e on e.id = m.estudante_id
     where m.id = public.faturas.matricula_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "faturas_admin_write" on public.faturas;
create policy "faturas_admin_write"
on public.faturas for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "pagamentos_select" on public.pagamentos;
create policy "pagamentos_select"
on public.pagamentos for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
      from public.faturas f
      join public.matriculas m on m.id = f.matricula_id
      join public.estudantes e on e.id = m.estudante_id
     where f.id = public.pagamentos.fatura_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "pagamentos_admin_write" on public.pagamentos;
create policy "pagamentos_admin_write"
on public.pagamentos for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Conversas e mensagens
-- ---------------------------------------------------------------------
drop policy if exists "conversas_select" on public.conversas;
create policy "conversas_select"
on public.conversas for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = public.conversas.estudante_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "conversas_insert" on public.conversas;
create policy "conversas_insert"
on public.conversas for insert to authenticated
with check (
  public.is_admin()
  or exists (
    select 1 from public.estudantes e
     where e.id = estudante_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "conversas_update_admin" on public.conversas;
create policy "conversas_update_admin"
on public.conversas for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "conversas_delete_admin" on public.conversas;
create policy "conversas_delete_admin"
on public.conversas for delete to authenticated
using (public.is_admin());

drop policy if exists "mensagens_select" on public.mensagens;
create policy "mensagens_select"
on public.mensagens for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
      from public.conversas c
      join public.estudantes e on e.id = c.estudante_id
     where c.id = public.mensagens.conversa_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "mensagens_insert" on public.mensagens;
create policy "mensagens_insert"
on public.mensagens for insert to authenticated
with check (
  (public.is_admin() or autor_id = auth.uid())
  and (
    public.is_admin()
    or exists (
      select 1
        from public.conversas c
        join public.estudantes e on e.id = c.estudante_id
       where c.id = conversa_id
         and e.utilizador_id = auth.uid()
    )
  )
);

-- ---------------------------------------------------------------------
-- Notificações
-- ---------------------------------------------------------------------
drop policy if exists "notificacoes_select" on public.notificacoes;
create policy "notificacoes_select"
on public.notificacoes for select to authenticated
using (utilizador_id = auth.uid() or public.is_admin());

drop policy if exists "notificacoes_update" on public.notificacoes;
create policy "notificacoes_update"
on public.notificacoes for update to authenticated
using (utilizador_id = auth.uid() or public.is_admin())
with check (utilizador_id = auth.uid() or public.is_admin());

drop policy if exists "notificacoes_admin_insert" on public.notificacoes;
create policy "notificacoes_admin_insert"
on public.notificacoes for insert to authenticated
with check (public.is_admin());

drop policy if exists "notificacoes_admin_delete" on public.notificacoes;
create policy "notificacoes_admin_delete"
on public.notificacoes for delete to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------
-- Documentos úteis
-- ---------------------------------------------------------------------
drop policy if exists "documentos_uteis_select" on public.documentos_uteis;
create policy "documentos_uteis_select"
on public.documentos_uteis for select to authenticated
using (publico = true or public.is_admin());

drop policy if exists "documentos_uteis_admin_write" on public.documentos_uteis;
create policy "documentos_uteis_admin_write"
on public.documentos_uteis for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Pedidos de contacto
-- ---------------------------------------------------------------------
drop policy if exists "pedidos_contacto_insert" on public.pedidos_contacto;
create policy "pedidos_contacto_insert"
on public.pedidos_contacto for insert to anon, authenticated
with check (true);

drop policy if exists "pedidos_contacto_admin_select" on public.pedidos_contacto;
create policy "pedidos_contacto_admin_select"
on public.pedidos_contacto for select to authenticated
using (public.is_admin());

drop policy if exists "pedidos_contacto_admin_update" on public.pedidos_contacto;
create policy "pedidos_contacto_admin_update"
on public.pedidos_contacto for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Notas e certificados
-- ---------------------------------------------------------------------
drop policy if exists "notas_select" on public.notas;
create policy "notas_select"
on public.notas for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
      from public.matriculas m
      join public.estudantes e on e.id = m.estudante_id
     where m.id = public.notas.matricula_id
       and e.utilizador_id = auth.uid()
  )
  or exists (
    select 1
      from public.matriculas m
      join public.turmas t on t.id = m.turma_id
     where m.id = public.notas.matricula_id
       and t.formador_id = auth.uid()
  )
);

drop policy if exists "notas_staff_write" on public.notas;
create policy "notas_staff_write"
on public.notas for all to authenticated
using (
  public.is_admin()
  or (
    public.is_formador()
    and exists (
      select 1
        from public.matriculas m
        join public.turmas t on t.id = m.turma_id
       where m.id = public.notas.matricula_id
         and t.formador_id = auth.uid()
    )
  )
)
with check (
  public.is_admin()
  or (
    public.is_formador()
    and exists (
      select 1
        from public.matriculas m
        join public.turmas t on t.id = m.turma_id
       where m.id = public.notas.matricula_id
         and t.formador_id = auth.uid()
    )
  )
);

drop policy if exists "certificados_select" on public.certificados;
create policy "certificados_select"
on public.certificados for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1
      from public.matriculas m
      join public.estudantes e on e.id = m.estudante_id
     where m.id = public.certificados.matricula_id
       and e.utilizador_id = auth.uid()
  )
);

drop policy if exists "certificados_admin_write" on public.certificados;
create policy "certificados_admin_write"
on public.certificados for all to authenticated
using (public.is_admin())
with check (public.is_admin());
