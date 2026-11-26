import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, Users } from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData, iniciais } from '@/lib/format';
import type { Matricula, Utilizador } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Estudantes',
};

interface EstudanteLinha {
  id: string;
  numero_estudante: string | null;
  bi_numero: string | null;
  telefone: string | null;
  criado_em: string;
  utilizadores: Utilizador | Utilizador[];
  matriculas:
    | (Matricula & {
        cursos: { nome: string } | { nome: string }[] | null;
        turmas: { codigo: string } | { codigo: string }[] | null;
      })[]
    | null;
}

function unico<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

export default async function AdminEstudantesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const termo = (q ?? '').trim().toLowerCase();

  const supabase = await createClient();
  const { data } = await supabase
    .from('estudantes')
    .select(
      'id, numero_estudante, bi_numero, telefone, criado_em, utilizadores!inner (*), matriculas (*, cursos (nome), turmas (codigo))',
    )
    .order('criado_em', { ascending: false });

  const estudantes = ((data as EstudanteLinha[]) ?? []).filter((estudante) => {
    if (!termo) return true;
    const utilizador = unico(estudante.utilizadores);
    return [
      utilizador?.nome,
      utilizador?.email,
      estudante.numero_estudante,
      estudante.bi_numero,
      estudante.telefone,
    ]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(termo));
  });

  const activos = estudantes.filter((estudante) =>
    estudante.matriculas?.some((matricula) => matricula.estado === 'ativa'),
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Estudantes"
        descricao="Consulte os estudantes registados, o número atribuído e o estado das matrículas."
        acoes={
          <Badge tone="azul">
            {estudantes.length} registados · {activos} activos
          </Badge>
        }
      />

      <form
        action="/admin/estudantes"
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            name="q"
            defaultValue={q ?? ''}
            placeholder="Pesquisar por nome, e-mail, número de estudante, B.I. ou telefone…"
            className="pl-9"
            aria-label="Pesquisar estudantes"
          />
        </div>
        <button type="submit" className={buttonClasses({ variant: 'secondary' })}>
          Pesquisar
        </button>
        {termo ? (
          <Link
            href="/admin/estudantes"
            className={buttonClasses({ variant: 'ghost', size: 'sm' })}
          >
            Limpar
          </Link>
        ) : null}
      </form>

      {estudantes.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              titulo={termo ? 'Nenhum resultado' : 'Ainda não existem estudantes'}
              descricao={
                termo
                  ? 'Não encontrámos estudantes com os termos indicados. Tente outra pesquisa.'
                  : 'Os estudantes aparecem aqui depois de aprovada a primeira candidatura.'
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {estudantes.map((estudante) => {
            const utilizador = unico(estudante.utilizadores);
            const matriculas = (estudante.matriculas ?? [])
              .slice()
              .sort((a, b) => b.criado_em.localeCompare(a.criado_em));
            const matricula = matriculas[0];
            const curso = unico(matricula?.cursos);
            const turma = unico(matricula?.turmas);

            return (
              <Card key={estudante.id}>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-azul-claro text-sm font-bold text-azul-escuro">
                      {iniciais(utilizador?.nome)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {utilizador?.nome ?? 'Estudante'}
                        </p>
                        {estudante.numero_estudante ? (
                          <Badge tone="azul">{estudante.numero_estudante}</Badge>
                        ) : (
                          <Badge tone="cinza">Sem número</Badge>
                        )}
                        {matricula ? (
                          <EstadoBadge estado={matricula.estado} />
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {utilizador?.email}
                        {estudante.telefone ? ` · ${estudante.telefone}` : ''}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {curso?.nome ?? 'Sem curso associado'}
                        {turma?.codigo ? ` · Turma ${turma.codigo}` : ''}
                        {' · '}Registo de {formatarData(estudante.criado_em)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/admin/candidaturas/${estudante.id}`}
                    className={buttonClasses({
                      variant: 'secondary',
                      size: 'sm',
                      className: 'shrink-0',
                    })}
                  >
                    Ver ficha
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
