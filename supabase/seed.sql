-- =====================================================================
-- Dados de demonstração (opcional)
-- Executar depois das migrações 0001, 0002 e 0003.
-- =====================================================================

insert into public.cursos (nome, descricao, carga_horaria, nota_minima_aprovacao, frequencia_minima, prerequisitos_texto, ativo)
values
  (
    'Informática Básica',
    'Introdução ao Windows, Word, Excel, Internet e ferramentas digitais essenciais para o mercado de trabalho.',
    60,
    10,
    75,
    'Certificado da 10.ª classe e conhecimentos básicos de leitura e escrita.',
    true
  ),
  (
    'Gestão Financeira para Pequenos Negócios',
    'Contabilidade básica, fluxo de caixa, orçamentação e gestão de custos para empreendedores.',
    40,
    10,
    75,
    'Certificado da 12.ª classe ou experiência profissional comprovada.',
    true
  ),
  (
    'Inglês de Negócios',
    'Comunicação oral e escrita em inglês aplicada a reuniões, e-mails e atendimento ao cliente.',
    80,
    10,
    75,
    'Certificado da 12.ª classe.',
    true
  )
on conflict (nome) do nothing;

insert into public.disciplinas (curso_id, nome, carga_horaria, ordem)
select c.id, d.nome, d.carga_horaria, d.ordem
from public.cursos c
join (
  values
    ('Informática Básica', 'Sistema Operativo e Ficheiros', 12, 1),
    ('Informática Básica', 'Processamento de Texto', 16, 2),
    ('Informática Básica', 'Folha de Cálculo', 20, 3),
    ('Informática Básica', 'Internet e Segurança Digital', 12, 4),
    ('Gestão Financeira para Pequenos Negócios', 'Contabilidade Básica', 10, 1),
    ('Gestão Financeira para Pequenos Negócios', 'Fluxo de Caixa', 10, 2),
    ('Gestão Financeira para Pequenos Negócios', 'Orçamentação e Custos', 12, 3),
    ('Gestão Financeira para Pequenos Negócios', 'Plano Financeiro', 8, 4),
    ('Inglês de Negócios', 'Business Vocabulary', 20, 1),
    ('Inglês de Negócios', 'Business Writing', 20, 2),
    ('Inglês de Negócios', 'Meetings and Presentations', 20, 3),
    ('Inglês de Negócios', 'Customer Service', 20, 4)
) as d(curso, nome, carga_horaria, ordem) on d.curso = c.nome
where not exists (
  select 1 from public.disciplinas x
  where x.curso_id = c.id and x.ordem = d.ordem
);

insert into public.turmas (curso_id, codigo, nome, data_inicio, data_fim, horario, vagas, estado)
select
  id,
  'DT-INFO-2026-01',
  'Informática Básica — Turma 1',
  current_date + 14,
  current_date + 90,
  'Segunda e Quarta, 17h00–19h00',
  25,
  'aberta'
from public.cursos
where nome = 'Informática Básica'
on conflict (codigo) do nothing;
