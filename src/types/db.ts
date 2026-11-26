export type Perfil = 'aluno' | 'admin' | 'formador';
export type EstadoDocumento = 'pendente' | 'aprovado' | 'rejeitado';
export type TipoDocumento = 'BI' | 'FOTO' | 'CERTIFICADO';
export type EstadoMatricula = 'pendente' | 'ativa' | 'concluida' | 'bloqueada';
export type EstadoTurma = 'aberta' | 'em_curso' | 'concluida' | 'cancelada';
export type EstadoConversa = 'aberta' | 'em_andamento' | 'fechada';
export type EstadoFatura = 'paga' | 'pendente' | 'vencida';
export type EstadoPedido = 'novo' | 'em_analise' | 'respondido' | 'fechado';

export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  senha_hash: string | null;
  perfil: Perfil;
  ativo: boolean;
  criado_em: string;
  actualizado_em: string;
}

export interface Estudante {
  id: string;
  utilizador_id: string;
  numero_estudante: string | null;
  data_nascimento: string | null;
  bi_numero: string | null;
  telefone: string | null;
  endereco: string | null;
  provincia: string | null;
  criado_em: string;
  actualizado_em: string;
}

export interface DocumentoEstudante {
  id: string;
  estudante_id: string;
  tipo: TipoDocumento;
  url_ficheiro: string;
  nome_ficheiro: string;
  tamanho_bytes: number | null;
  mime_type: string | null;
  estado_validacao: EstadoDocumento;
  observacao: string | null;
  validado_por: string | null;
  validado_em: string | null;
  criado_em: string;
}

export interface Curso {
  id: string;
  nome: string;
  descricao: string | null;
  carga_horaria: number;
  nota_minima_aprovacao: number;
  frequencia_minima: number;
  prerequisitos_texto: string | null;
  ativo: boolean;
  criado_em: string;
  actualizado_em: string;
}

export interface Disciplina {
  id: string;
  curso_id: string;
  nome: string;
  carga_horaria: number;
  ordem: number;
  criado_em: string;
}

export interface Turma {
  id: string;
  curso_id: string;
  codigo: string;
  nome: string | null;
  data_inicio: string;
  data_fim: string | null;
  horario: string | null;
  vagas: number | null;
  formador_id: string | null;
  estado: EstadoTurma;
  criado_em: string;
  actualizado_em: string;
}

export interface Aula {
  id: string;
  turma_id: string;
  disciplina_id: string | null;
  data_hora: string;
  duracao_minutos: number;
  tema: string | null;
  local: string | null;
  criado_em: string;
}

export interface Matricula {
  id: string;
  estudante_id: string;
  curso_id: string;
  turma_id: string | null;
  data_matricula: string;
  estado: EstadoMatricula;
  bolsa_percentual: number;
  criado_em: string;
  actualizado_em: string;
}

export interface Fatura {
  id: string;
  matricula_id: string;
  tipo: 'taxa_matricula' | 'propina' | 'multa';
  descricao: string | null;
  valor_base: number;
  valor_multa: number;
  data_vencimento: string;
  estado: EstadoFatura;
  referencia_pagamento: string | null;
  criado_em: string;
  actualizado_em: string;
}

export interface Pagamento {
  id: string;
  fatura_id: string;
  metodo: 'mpesa' | 'emola' | 'referencia' | 'numerario';
  valor: number;
  transacao_externa_id: string | null;
  comprovativo_url: string | null;
  data_pagamento: string;
  conciliado: boolean;
  conciliado_por: string | null;
  criado_em: string;
}

export interface Conversa {
  id: string;
  estudante_id: string;
  assunto: string;
  estado: EstadoConversa;
  ultima_mensagem_em: string;
  criado_em: string;
  actualizado_em: string;
}

export interface Mensagem {
  id: string;
  conversa_id: string;
  autor_id: string;
  conteudo: string;
  criado_em: string;
}

export interface Notificacao {
  id: string;
  utilizador_id: string;
  titulo: string;
  mensagem: string;
  tipo: string;
  lida: boolean;
  enviada_email: boolean;
  enviada_sms: boolean;
  criado_em: string;
}

export interface DocumentoUtil {
  id: string;
  titulo: string;
  descricao: string | null;
  categoria: string | null;
  url_ficheiro: string;
  nome_ficheiro: string;
  curso_id: string | null;
  publico: boolean;
  criado_por: string | null;
  criado_em: string;
}

export interface PedidoContacto {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  assunto: string;
  mensagem: string;
  estado: EstadoPedido;
  respondido_por: string | null;
  respondido_em: string | null;
  criado_em: string;
}

export interface Nota {
  id: string;
  matricula_id: string;
  disciplina_id: string;
  nota_final: number | null;
  frequencia: number | null;
  aprovado: boolean | null;
  lancado_por: string | null;
  criado_em: string;
}

export interface Certificado {
  id: string;
  matricula_id: string;
  numero_certificado: string;
  url_ficheiro: string | null;
  emitido_em: string;
  emitido_por: string | null;
}
