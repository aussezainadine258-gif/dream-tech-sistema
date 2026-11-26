import { z } from 'zod';

const regexData = /^\d{4}-\d{2}-\d{2}$/;

const dataISO = z
  .string()
  .regex(regexData, 'Introduza uma data válida (dd/mm/aaaa).')
  .refine((valor) => !Number.isNaN(Date.parse(`${valor}T00:00:00`)), {
    message: 'Introduza uma data válida.',
  });

const textoOpcional = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres.`).optional().default('');

const numeroOpcional = z.preprocess(
  (valor) => (valor === '' || valor === null || valor === undefined ? undefined : Number(valor)),
  z.number().int().min(1, 'Deve ser maior que zero.').max(1000).optional(),
);

const idOpcional = z.preprocess(
  (valor) => (valor === '' || valor === null || valor === undefined ? null : valor),
  z.string().uuid('Seleccione uma opção válida.').nullable().optional(),
);

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Introduza um endereço de e-mail válido.'),
  password: z.string().min(1, 'Introduza a palavra-passe.'),
});

export const candidaturaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Indique o nome completo.')
    .max(120, 'Máximo de 120 caracteres.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Introduza um endereço de e-mail válido.'),
  password: z
    .string()
    .min(8, 'A palavra-passe deve ter pelo menos 8 caracteres.')
    .max(72, 'A palavra-passe é demasiado longa.'),
  data_nascimento: dataISO.refine(
    (valor) => new Date(`${valor}T00:00:00`) < new Date(),
    { message: 'A data de nascimento deve estar no passado.' },
  ),
  bi_numero: z
    .string()
    .trim()
    .min(5, 'Indique o número do B.I.')
    .max(30, 'Máximo de 30 caracteres.'),
  telefone: z
    .string()
    .trim()
    .min(9, 'Indique um número de telefone válido.')
    .max(20, 'Máximo de 20 caracteres.')
    .regex(/^[0-9+\s()-]+$/, 'O telefone contém caracteres inválidos.'),
  endereco: textoOpcional(200),
  provincia: textoOpcional(60),
  curso_id: z.string().uuid('Seleccione o curso pretendido.'),
});

export const cursoSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Indique o nome do curso.')
    .max(120, 'Máximo de 120 caracteres.'),
  descricao: textoOpcional(2000),
  carga_horaria: z.coerce
    .number({ invalid_type_error: 'Indique a carga horária.' })
    .int('A carga horária deve ser um número inteiro.')
    .min(1, 'A carga horária deve ser maior que zero.')
    .max(2000, 'Valor demasiado elevado.'),
  nota_minima_aprovacao: z.coerce
    .number({ invalid_type_error: 'Indique a nota mínima.' })
    .min(0, 'A nota mínima não pode ser negativa.')
    .max(20, 'A nota máxima é 20.'),
  frequencia_minima: z.coerce
    .number({ invalid_type_error: 'Indique a frequência mínima.' })
    .min(0, 'A frequência não pode ser negativa.')
    .max(100, 'A frequência máxima é 100%.'),
  prerequisitos_texto: textoOpcional(2000),
  ativo: z.boolean().default(true),
});

export const disciplinaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'Indique o nome do módulo.')
    .max(120, 'Máximo de 120 caracteres.'),
  carga_horaria: z.coerce
    .number({ invalid_type_error: 'Indique a carga horária.' })
    .int('A carga horária deve ser um número inteiro.')
    .min(0, 'A carga horária não pode ser negativa.')
    .max(1000, 'Valor demasiado elevado.'),
  ordem: z.coerce
    .number({ invalid_type_error: 'Indique a ordem.' })
    .int()
    .min(1, 'A ordem mínima é 1.')
    .max(100, 'Valor demasiado elevado.'),
});

export const turmaSchema = z
  .object({
    curso_id: z.string().uuid('Seleccione o curso.'),
    codigo: z
      .string()
      .trim()
      .min(3, 'Indique o código da turma.')
      .max(40, 'Máximo de 40 caracteres.'),
    nome: textoOpcional(120),
    data_inicio: dataISO,
    data_fim: z.union([z.literal(''), dataISO]).optional(),
    horario: textoOpcional(120),
    vagas: numeroOpcional,
    formador_id: idOpcional,
    estado: z.enum(['aberta', 'em_curso', 'concluida', 'cancelada']),
  })
  .refine(
    (dados) =>
      !dados.data_fim || dados.data_fim === '' || dados.data_fim >= dados.data_inicio,
    { message: 'A data de fim deve ser posterior à data de início.', path: ['data_fim'] },
  );

export const aulaSchema = z.object({
  turma_id: z.string().uuid(),
  disciplina_id: idOpcional,
  data: dataISO,
  hora: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Indique uma hora válida (HH:MM).'),
  duracao_minutos: z.coerce
    .number()
    .int()
    .min(15, 'A duração mínima é 15 minutos.')
    .max(480, 'A duração máxima é 8 horas.'),
  tema: textoOpcional(160),
  local: textoOpcional(120),
});

export const conversaSchema = z.object({
  assunto: z
    .string()
    .trim()
    .min(3, 'Indique o assunto.')
    .max(140, 'Máximo de 140 caracteres.'),
  conteudo: z
    .string()
    .trim()
    .min(5, 'Escreva uma mensagem com pelo menos 5 caracteres.')
    .max(4000, 'Máximo de 4000 caracteres.'),
});

export const mensagemSchema = z.object({
  conteudo: z
    .string()
    .trim()
    .min(1, 'Escreva uma mensagem.')
    .max(4000, 'Máximo de 4000 caracteres.'),
});

export const contactoPublicoSchema = z.object({
  nome: z.string().trim().min(3, 'Indique o seu nome.').max(120),
  email: z.string().trim().toLowerCase().email('Introduza um e-mail válido.'),
  telefone: z
    .string()
    .trim()
    .max(20, 'Máximo de 20 caracteres.')
    .optional()
    .default(''),
  assunto: z.string().trim().min(3, 'Indique o assunto.').max(140),
  mensagem: z
    .string()
    .trim()
    .min(10, 'Descreva o pedido com pelo menos 10 caracteres.')
    .max(2000, 'Máximo de 2000 caracteres.'),
});

export const validarDocumentoSchema = z
  .object({
    documento_id: z.string().uuid(),
    decisao: z.enum(['aprovado', 'rejeitado']),
    observacao: z.string().trim().max(500, 'Máximo de 500 caracteres.').optional().default(''),
  })
  .refine((dados) => dados.decisao !== 'rejeitado' || dados.observacao.length >= 3, {
    message: 'Indique o motivo da rejeição (mínimo 3 caracteres).',
    path: ['observacao'],
  });

export const aprovarMatriculaSchema = z.object({
  matricula_id: z.string().uuid(),
  turma_id: idOpcional,
});

export const documentoUtilSchema = z.object({
  titulo: z.string().trim().min(3, 'Indique o título.').max(160),
  descricao: textoOpcional(500),
  categoria: z.string().trim().max(60).optional().default('Outro'),
  curso_id: idOpcional,
  publico: z.boolean().default(true),
});

export type CandidaturaInput = z.infer<typeof candidaturaSchema>;
export type CursoInput = z.infer<typeof cursoSchema>;
export type TurmaInput = z.infer<typeof turmaSchema>;
