import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageSquareText, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ContactoForm } from '@/components/forms/contacto-form';
import { requireAluno } from '@/lib/auth';
import { SITE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contacte-nos',
};

export default async function ContactoPage() {
  const sessao = await requireAluno();
  const mapaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    SITE.endereco,
  )}`;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Contacte-nos"
        descricao="Estamos disponíveis para esclarecer dúvidas sobre candidaturas, matrículas, pagamentos e documentação."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Endereço</p>
                  <p className="mt-0.5 text-sm text-slate-500">{SITE.endereco}</p>
                  <a
                    href={mapaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-azul-principal hover:text-azul-escuro"
                  >
                    Ver no mapa
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Telefone</p>
                  <p className="mt-0.5 text-sm text-slate-500">{SITE.telefone}</p>
                  <p className="text-sm text-slate-500">{SITE.telefoneAlt}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">E-mail</p>
                  <p className="mt-0.5 break-all text-sm text-slate-500">
                    {SITE.email}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-azul-principal" />
                <p className="text-sm font-semibold text-slate-800">
                  Horário de atendimento
                </p>
              </div>
              <div className="space-y-1 text-sm text-slate-500">
                <p>{SITE.horario}</p>
                <p>{SITE.horarioSabado}</p>
              </div>
              <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                Os pedidos submetidos pelo formulário são encaminhados para a
                secretaria e respondidos por e-mail ou telefone.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle>Enviar uma mensagem</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Preencha o formulário e a secretaria entrará em contacto.
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                <MessageSquareText className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              <ContactoForm
                nomeInicial={sessao.utilizador.nome}
                emailInicial={sessao.utilizador.email}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
