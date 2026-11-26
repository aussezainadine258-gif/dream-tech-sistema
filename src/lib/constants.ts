export const SITE = {
  nome: 'Dream Tech',
  nomeCompleto: 'Associação Dream Tech',
  descricao:
    'Formação prática de curta duração para jovens e profissionais que querem crescer.',
  email: 'geral@dreamtech.co.mz',
  telefone: '+258 84 000 0000',
  telefoneAlt: '+258 21 000 000',
  endereco: 'Av. Julius Nyerere, nº 1234, Maputo',
  horario: 'Segunda a sexta, 08h00–17h00',
  horarioSabado: 'Sábado, 08h00–12h00',
} as const;

export const ESTADO_LABELS: Record<string, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  rejeitado: 'Rejeitado',
  ativa: 'Activa',
  concluida: 'Concluída',
  bloqueada: 'Bloqueada',
  aberta: 'Aberta',
  em_curso: 'Em curso',
  cancelada: 'Cancelada',
  em_andamento: 'Em andamento',
  fechada: 'Fechada',
  paga: 'Paga',
  vencida: 'Vencida',
  novo: 'Novo',
  em_analise: 'Em análise',
  respondido: 'Respondido',
  fechado: 'Fechado',
  taxa_matricula: 'Taxa de matrícula',
  propina: 'Propina',
  multa: 'Multa',
};

export const NOMES_DOCUMENTOS: Record<string, string> = {
  BI: 'Cópia do B.I.',
  FOTO: 'Fotografia tipo passe',
  CERTIFICADO: 'Certificado de Habilitações Literárias',
};

export const DESCRICAO_DOCUMENTOS: Record<string, string> = {
  BI: 'Documento de identificação (frente e verso), em PDF ou imagem legível.',
  FOTO: 'Uma fotografia tipo passe recente ou um ficheiro digital de alta resolução.',
  CERTIFICADO: 'Certificado da 10.ª ou 12.ª classe, conforme o pré-requisito do curso.',
};

export const PROVINCIAS = [
  'Maputo Cidade',
  'Maputo Província',
  'Gaza',
  'Inhambane',
  'Sofala',
  'Manica',
  'Tete',
  'Zambézia',
  'Nampula',
  'Niassa',
  'Cabo Delgado',
] as const;

export const CATEGORIAS_DOCUMENTOS = [
  'Regulamento',
  'Calendário académico',
  'Horários',
  'Manual',
  'Recibo',
  'Declaração',
  'Certificado',
  'Outro',
] as const;

export const ITENS_POR_PAGINA = 20;
