'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { consumirRateLimit } from '@/lib/rate-limit';
import { verificarTurnstile } from '@/lib/turnstile';
import { candidaturaSchema } from '@/lib/validations';
import {
  criarCaminhoDocumento,
  validarConteudoDocumento,
  validarFicheiroDocumento,
} from '@/lib/uploads';
import {
  errosDeZod,
  falha,
  ficheiro,
  mensagemDeErro,
  sucesso,
  texto,
  textoOuNulo,
  type ActionState,
} from '@/lib/action-utils';
import type { TipoDocumento } from '@/types/db';

const TIPOS: TipoDocumento[] = ['BI', 'FOTO', 'CERTIFICADO'];

export async function submeterCandidatura(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limite = await consumirRateLimit({
    acao: 'candidatura',
    limite: 5,
    janelaSegundos: 10 * 60,
  });

  if (!limite.permitido) {
    return falha(
      'Recebemos demasiados pedidos deste endereço. Aguarde alguns minutos e tente novamente.',
    );
  }

  const captcha = await verificarTurnstile(
    texto(formData, 'cf-turnstile-response'),
    limite.ip,
  );

  if (!captcha.ok) {
    return falha(
      'A verificação de segurança falhou. Recarregue a página e tente novamente.',
    );
  }

  const validacao = candidaturaSchema.safeParse({
    nome: texto(formData, 'nome'),
    email: texto(formData, 'email'),
    password: texto(formData, 'password'),
    data_nascimento: texto(formData, 'data_nascimento'),
    bi_numero: texto(formData, 'bi_numero'),
    telefone: texto(formData, 'telefone'),
    endereco: texto(formData, 'endereco'),
    provincia: texto(formData, 'provincia'),
    curso_id: texto(formData, 'curso_id'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const dados = validacao.data;

  const ficheiros: Record<TipoDocumento, File | null> = {
    BI: ficheiro(formData, 'doc_bi'),
    FOTO: ficheiro(formData, 'doc_foto'),
    CERTIFICADO: ficheiro(formData, 'doc_certificado'),
  };

  const errosFicheiros: Record<string, string[]> = {};
  for (const tipo of TIPOS) {
    const erro = validarFicheiroDocumento(ficheiros[tipo], tipo);
    if (erro) {
      errosFicheiros[`doc_${tipo.toLowerCase()}`] = [erro];
      continue;
    }

    const erroConteudo = await validarConteudoDocumento(ficheiros[tipo], tipo);
    if (erroConteudo) {
      errosFicheiros[`doc_${tipo.toLowerCase()}`] = [erroConteudo];
    }
  }

  if (Object.keys(errosFicheiros).length > 0) {
    return falha(
      'Anexe os três documentos obrigatórios antes de submeter.',
      errosFicheiros,
    );
  }

  const admin = createAdminClient();
  let utilizadorId: string | null = null;
  const caminhos: string[] = [];

  try {
    const { data: curso } = await admin
      .from('cursos')
      .select('id, nome, ativo')
      .eq('id', dados.curso_id)
      .maybeSingle();

    if (!curso || curso.ativo !== true) {
      return falha('O curso seleccionado já não está disponível.', {
        curso_id: ['Seleccione outro curso.'],
      });
    }

    const { data: conta, error: erroConta } = await admin.auth.admin.createUser({
      email: dados.email,
      password: dados.password,
      email_confirm: true,
      user_metadata: {
        nome: dados.nome,
        perfil: 'aluno',
      },
    });

    if (erroConta || !conta.user) {
      const mensagem = erroConta?.message?.toLowerCase() ?? '';
      if (
        mensagem.includes('already') ||
        mensagem.includes('registered') ||
        mensagem.includes('exists')
      ) {
        return falha(
          'Já existe uma conta com este e-mail. Inicie sessão ou utilize outro endereço.',
        );
      }
      return falha(
        'Não foi possível criar a conta. Verifique os dados e tente novamente.',
      );
    }

    utilizadorId = conta.user.id;

    // O trigger on_auth_user_created cria o perfil; o upsert garante
    // consistência caso o trigger não esteja instalado.
    const { error: erroPerfil } = await admin.from('utilizadores').upsert(
      {
        id: utilizadorId,
        nome: dados.nome,
        email: dados.email,
        perfil: 'aluno',
        ativo: true,
      },
      { onConflict: 'id' },
    );

    if (erroPerfil) {
      throw new Error('Não foi possível criar o perfil do estudante.');
    }

    const { data: estudante, error: erroEstudante } = await admin
      .from('estudantes')
      .insert({
        utilizador_id: utilizadorId,
        data_nascimento: dados.data_nascimento,
        bi_numero: dados.bi_numero,
        telefone: dados.telefone,
        endereco: dados.endereco || null,
        provincia: dados.provincia || null,
      })
      .select('id')
      .single();

    if (erroEstudante || !estudante) {
      throw new Error('Não foi possível registar os dados do estudante.');
    }

    for (const tipo of TIPOS) {
      const ficheiroDoc = ficheiros[tipo];
      if (!ficheiroDoc) continue;

      const caminho = criarCaminhoDocumento(
        utilizadorId,
        tipo,
        ficheiroDoc.name,
      );

      const { error: erroUpload } = await admin.storage
        .from('documentos')
        .upload(caminho, ficheiroDoc, {
          contentType: ficheiroDoc.type || undefined,
          upsert: false,
        });

      if (erroUpload) {
        throw new Error(
          'Não foi possível enviar os documentos. Verifique o tamanho e o formato dos ficheiros.',
        );
      }

      caminhos.push(caminho);

      const { error: erroDocumento } = await admin
        .from('documentos_estudante')
        .insert({
          estudante_id: estudante.id,
          tipo,
          url_ficheiro: caminho,
          nome_ficheiro: ficheiroDoc.name,
          tamanho_bytes: ficheiroDoc.size,
          mime_type: ficheiroDoc.type || null,
        });

      if (erroDocumento) {
        throw new Error('Não foi possível registar os documentos enviados.');
      }
    }

    const { error: erroMatricula } = await admin.from('matriculas').insert({
      estudante_id: estudante.id,
      curso_id: dados.curso_id,
      estado: 'pendente',
    });

    if (erroMatricula) {
      throw new Error('Não foi possível registar a pré-inscrição.');
    }

    await admin.from('notificacoes').insert({
      utilizador_id: utilizadorId,
      titulo: 'Candidatura recebida',
      mensagem: `Recebemos a sua candidatura ao curso "${curso.nome}". A secretaria vai validar os documentos e comunicará a decisão por esta plataforma.`,
      tipo: 'info',
    });

    return sucesso(
      `Candidatura submetida com sucesso. Inicie sessão com o e-mail ${dados.email} para acompanhar o estado.`,
    );
  } catch (erro) {
    if (caminhos.length > 0) {
      await admin.storage.from('documentos').remove(caminhos);
    }
    if (utilizadorId) {
      await admin.auth.admin.deleteUser(utilizadorId);
    }
    return falha(mensagemDeErro(erro));
  }
}
