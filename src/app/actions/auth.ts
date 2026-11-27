'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { consumirRateLimit } from '@/lib/rate-limit';
import { verificarTurnstile } from '@/lib/turnstile';
import { loginSchema } from '@/lib/validations';
import {
  errosDeZod,
  falha,
  texto,
  type ActionState,
} from '@/lib/action-utils';

export async function entrar(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limiteIp = await consumirRateLimit({
    acao: 'login_ip',
    limite: 10,
    janelaSegundos: 60,
  });

  if (!limiteIp.permitido) {
    return falha(
      'Demasiadas tentativas de início de sessão. Aguarde um minuto e tente novamente.',
    );
  }

  const captcha = await verificarTurnstile(
    texto(formData, 'cf-turnstile-response'),
    limiteIp.ip,
  );

  if (!captcha.ok) {
    return falha(
      'A verificação de segurança falhou. Recarregue a página e tente novamente.',
    );
  }

  const validacao = loginSchema.safeParse({
    email: texto(formData, 'email'),
    password: texto(formData, 'password'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const limiteEmail = await consumirRateLimit({
    acao: 'login_email',
    limite: 5,
    janelaSegundos: 5 * 60,
    chave: validacao.data.email,
  });

  if (!limiteEmail.permitido) {
    return falha(
      'Demasiadas tentativas para esta conta. Aguarde alguns minutos e tente novamente.',
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: validacao.data.email,
    password: validacao.data.password,
  });

  if (error || !data.user) {
    return falha(
      'E-mail ou palavra-passe incorrectos. Verifique os dados e tente novamente.',
    );
  }

  const { data: utilizador } = await supabase
    .from('utilizadores')
    .select('perfil, ativo')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!utilizador || utilizador.ativo !== true) {
    await supabase.auth.signOut();
    return falha(
      'A sua conta está inactiva. Contacte a secretaria para mais informações.',
    );
  }

  const destino =
    utilizador.perfil === 'admin'
      ? '/admin'
      : utilizador.perfil === 'aluno'
        ? '/portal'
        : '/acesso-restrito';

  redirect(destino);
}

export async function sair(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
