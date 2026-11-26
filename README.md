# Dream Tech — Sistema de Gestão Académica e Financeira

Plataforma web da **Associação Dream Tech** (Maputo, Moçambique) para candidaturas
online, gestão académica e comunicação com os estudantes.

Esta entrega corresponde à **Fase 1**: autenticação e perfis, candidatura pública
com upload de documentos, validação pela secretaria, cursos/módulos, turmas e
aulas, portal do aluno, documentos úteis, mensagens, notificações e contactos.

> **Idioma e formatos:** interface integralmente em português (Moçambique),
> valores em **MZN**, datas em **dd/mm/aaaa** e horas no fuso **Africa/Maputo**.
> Identidade visual azul/branco (`#1D4ED8`, `#1E3A8A`, `#DBEAFE`).

---

## 1. Stack técnica

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Actions) |
| Linguagem | TypeScript (strict) |
| Estilo | Tailwind CSS 3.4 + `lucide-react` |
| Base de dados / Auth / Storage | Supabase (PostgreSQL, Auth, Storage) |
| Validação | Zod |
| Cliente SSR | `@supabase/ssr` |

Requisitos: **Node.js 18.18+** (recomendado 20 LTS) e npm.

---

## 2. Estrutura de pastas

```text
.
├─ .env.example                 # Variáveis de ambiente necessárias
├─ next.config.ts               # Limite de 20 MB para Server Actions
├─ tailwind.config.ts           # Paleta azul e sombras da marca
├─ tsconfig.json
├─ package.json
├─ supabase/
│  ├─ migrations/
│  │  ├─ 0001_schema.sql        # Tabelas, enums, funções e triggers
│  │  ├─ 0002_rls.sql           # Row Level Security (políticas por perfil)
│  │  └─ 0003_storage.sql       # Buckets privados e políticas de Storage
│  └─ seed.sql                  # Cursos/turmas de demonstração (opcional)
└─ src/
   ├─ middleware.ts             # Renovação de sessão + protecção de rotas
   ├─ app/
   │  ├─ layout.tsx             # Layout raiz (pt-MZ)
   │  ├─ page.tsx               # Landing page pública
   │  ├─ globals.css
   │  ├─ candidatura/           # Candidatura pública + formulário
   │  ├─ login/                 # Autenticação
   │  ├─ acesso-restrito/       # Página para perfis sem área (ex.: formador)
   │  ├─ portal/                # Área do aluno
   │  │  ├─ layout.tsx          # Guard de sessão + AppShell
   │  │  ├─ page.tsx            # Painel (matrícula, aulas, avisos)
   │  │  ├─ documentos/         # Documentos pessoais + documentos úteis
   │  │  ├─ mensagens/          # Lista e detalhe de conversas
   │  │  ├─ notificacoes/       # Notificações
   │  │  └─ contacto/           # Formulário de contacto
   │  ├─ admin/                 # Área administrativa
   │  │  ├─ layout.tsx
   │  │  ├─ page.tsx            # Painel com indicadores e fila de revisão
   │  │  ├─ candidaturas/       # Fila, revisão de docs e aprovação de matrícula
   │  │  ├─ cursos/             # Lista, criação e gestão de módulos
   │  │  ├─ turmas/             # Lista, criação, formador e aulas
   │  │  ├─ estudantes/         # Consulta e pesquisa de estudantes
   │  │  ├─ documentos/         # Publicação de documentos úteis
   │  │  ├─ mensagens/          # Resposta e encerramento de conversas
   │  │  └─ contactos/          # Pedidos de contacto
   │  └─ actions/               # Server Actions
   │     ├─ auth.ts
   │     ├─ candidatura.ts
   │     ├─ estudante.ts
   │     └─ admin/              # candidaturas, cursos, turmas, documentos,
   │                            # mensagens, contactos
   ├─ components/
   │  ├─ app-shell.tsx          # Sidebar desktop, drawer e bottom nav mobile
   │  ├─ brand.tsx
   │  ├─ forms/                 # Formulários cliente (useActionState)
   │  └─ ui/                    # button, card, badge, alert, input, etc.
   ├─ lib/
   │  ├─ auth.ts                # Sessão e guards (admin/aluno)
   │  ├─ env.ts                 # Leitura lazy das variáveis do Supabase
   │  ├─ supabase/server.ts     # Cliente com cookies
   │  ├─ supabase/admin.ts      # Cliente service_role (apenas servidor)
   │  ├─ storage.ts             # URLs assinadas e remoção de ficheiros
   │  ├─ uploads.ts             # Validação de ficheiros e caminhos
   │  ├─ validations.ts         # Esquemas Zod
   │  ├─ notificacoes.ts        # Notificações internas
   │  ├─ format.ts              # Datas, MZN, iniciais
   │  ├─ constants.ts           # Marca, províncias, categorias, estados
   │  └─ action-utils.ts        # Estado de ações e erros de formulário
   └─ types/db.ts               # Tipos das entidades da base de dados
```

---

## 3. Esquema da base de dados (resumo)

As migrações em `supabase/migrations` criam todo o esquema. Executar **por esta
ordem**: `0001_schema.sql` → `0002_rls.sql` → `0003_storage.sql`.

### Enumerações

- `perfil_usuario`: `aluno`, `admin`, `formador`
- `tipo_documento`: `BI`, `FOTO`, `CERTIFICADO`
- `estado_documento`: `pendente`, `aprovado`, `rejeitado`
- `estado_matricula`: `pendente`, `ativa`, `concluida`, `bloqueada`
- `estado_turma`: `aberta`, `em_curso`, `concluida`, `cancelada`
- `estado_conversa`: `aberta`, `em_andamento`, `fechada`
- `estado_pedido`: `novo`, `em_analise`, `respondido`, `fechado`
- `tipo_fatura`, `estado_fatura`, `metodo_pagamento` (estrutura para a Fase 2)

### Tabelas

| Tabela | Descrição |
| --- | --- |
| `utilizadores` | Perfil espelho de `auth.users` (`nome`, `email`, `perfil`, `ativo`). A palavra-passe é gerida pelo Supabase Auth. |
| `estudantes` | Dados académicos do aluno (`numero_estudante`, BI, telefone, morada). |
| `documentos_estudante` | 1 registo por tipo (`BI`/`FOTO`/`CERTIFICADO`); guarda **apenas o caminho** no bucket `documentos` e o estado de validação. |
| `cursos` | Cursos de curta duração com carga horária, nota/frequência mínimas e pré-requisitos. |
| `disciplinas` | Módulos de cada curso, ordenados. |
| `turmas` | Edições por curso (código, datas, horário, vagas, formador, estado). |
| `aulas` | Sessões agendadas por turma (data/hora, duração, tema, local). |
| `matriculas` | Ligação estudante ↔ curso/turma, com estado e bolsa. |
| `faturas` / `pagamentos` | Estrutura financeira criada na Fase 1; **interface na Fase 2**. |
| `conversas` / `mensagens` | Mensagens entre estudante e secretaria. |
| `notificacoes` | Avisos internos por utilizador (lidas/não lidas). |
| `documentos_uteis` | Regulamentos, calendários, horários e manuais publicados pela secretaria. |
| `pedidos_contacto` | Pedidos do formulário “Contacte-nos”. |
| `notas` / `certificados` | Estrutura preparada para pautas e certificados (fase seguinte). |

### Funções e triggers relevantes

- `set_actualizado_em()` — atualiza `actualizado_em` em alterações.
- `handle_new_user()` + trigger `on_auth_user_created` — cria automaticamente o
  perfil em `public.utilizadores` quando um utilizador é criado em `auth.users`.
- `gerar_numero_estudante()` — gera o número sequencial `DT-AAAA-0001` na
  aprovação da matrícula.
- `actualizar_ultima_mensagem()` — atualiza a data da última mensagem da conversa.
- `proteger_utilizador()`, `proteger_estudante()`, `proteger_documento()`,
  `proteger_notificacao()` — impedem que um aluno altere campos sensíveis
  (perfil, estado de validação, número de estudante, etc.).
- `current_perfil()`, `is_admin()`, `is_formador()` — auxiliares para RLS.

### Storage

- Bucket **`documentos`** (privado, 6 MB): documentos dos candidatos/estudantes.
  Cada aluno só acede à sua pasta (`<uid>/...`); a secretaria acede a todos.
- Bucket **`documentos-uteis`** (privado, 20 MB): documentos publicados pela
  secretaria; leitura para utilizadores autenticados.
- A base de dados guarda **apenas o caminho**; os links de download são URLs
  assinados gerados no servidor após validação de permissões.

---

## 4. Segurança (RLS)

Todas as tabelas têm **Row Level Security** ativada. Resumo:

- **Aluno:** vê apenas o seu perfil, estudante, documentos, matrículas,
  conversas, mensagens e notificações.
- **Admin:** acesso total à gestão académica, documental e de comunicação.
- **Formador:** leitura de estudantes/matrículas/documentos das suas turmas e
  escrita de notas (estrutura preparada; interface numa fase seguinte).
- **Público (anon):** apenas cursos/disciplinas ativos e inserção de pedidos de
  contacto.
- O cliente **service_role** é usado exclusivamente em Server Actions
  (candidatura pública, uploads e notificações) e nunca é exposto ao browser.

As rotas `/portal` e `/admin` são protegidas no `middleware` e novamente
validadas no servidor (`requireAluno`, `requireAdmin`), incluindo o estado
`ativo` do utilizador.

---

## 5. Instalação

### 5.1. Instalar dependências

```bash
npm install
```

### 5.2. Configurar variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha com os dados do projeto
Supabase (**Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://o-seu-projecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

> `SUPABASE_SERVICE_ROLE_KEY` é secreta. Nunca a coloque em código cliente nem
> a versione no Git.

### 5.3. Criar o projeto Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, execute pela ordem:
   1. `supabase/migrations/0001_schema.sql`
   2. `supabase/migrations/0002_rls.sql`
   3. `supabase/migrations/0003_storage.sql`
3. (Opcional) Execute `supabase/seed.sql` para carregar cursos, módulos e uma
   turma de demonstração.
4. Em **Authentication → Providers → Email**, mantenha o e-mail ativado.
5. Recomenda-se **desativar “Allow new users to sign up”**: os candidatos são
   criados pelo fluxo de candidatura (service role), evitando registos fora do
   processo.
6. Em **Authentication → URL Configuration**, defina o **Site URL** (por exemplo
   `http://localhost:3000` em desenvolvimento) e adicione o domínio de produção.

### 5.4. Criar o primeiro administrador

1. Em **Authentication → Users → Add user**, crie um utilizador com e-mail e
   palavra-passe (com “Auto Confirm User”).
2. No **SQL Editor**, promova-o a administrador:

```sql
update public.utilizadores
   set perfil = 'admin',
       ativo = true
 where email = 'admin@dreamtech.co.mz';
```

3. Inicie sessão em `/login`; será encaminhado para `/admin`.

Para criar um **formador** (a área dedicada será disponibilizada numa fase
seguinte), repita o processo e execute:

```sql
update public.utilizadores
   set perfil = 'formador',
       ativo = true
 where email = 'formador@dreamtech.co.mz';
```

### 5.5. Executar

```bash
npm run dev      # desenvolvimento (http://localhost:3000)
npm run build    # build de produção
npm start        # servir o build
```

---

## 6. Rotas principais

| Rota | Acesso | Descrição |
| --- | --- | --- |
| `/` | Público | Landing page com oferta formativa e contactos |
| `/candidatura` | Público | Candidatura online com upload de 3 documentos |
| `/login` | Público | Início de sessão |
| `/portal` | Aluno | Painel com matrícula, próximas aulas e avisos |
| `/portal/documentos` | Aluno | Documentos pessoais e documentos úteis |
| `/portal/mensagens` | Aluno | Conversas com a secretaria |
| `/portal/notificacoes` | Aluno | Notificações |
| `/portal/contacto` | Aluno | Pedido de contacto |
| `/admin` | Admin | Painel com indicadores e fila de candidaturas |
| `/admin/candidaturas` | Admin | Fila de revisão e aprovação |
| `/admin/candidaturas/[id]` | Admin | Validação de documentos e matrícula |
| `/admin/cursos` | Admin | Cursos e módulos |
| `/admin/turmas` | Admin | Turmas, formadores e aulas |
| `/admin/estudantes` | Admin | Pesquisa de estudantes |
| `/admin/documentos` | Admin | Publicação de documentos úteis |
| `/admin/mensagens` | Admin | Resposta a estudantes |
| `/admin/contactos` | Admin | Pedidos de contacto |
| `/acesso-restrito` | Autenticado | Explica indisponibilidade de área (ex.: formador) |

---

## 7. Fluxos implementados na Fase 1

1. **Candidatura pública**
   - Validação dos dados com Zod.
   - Criação da conta em `auth.users` (e-mail já confirmado) via service role.
   - Upload dos documentos `BI`, `FOTO` e `CERTIFICADO` para o bucket privado.
   - Criação do estudante e da matrícula em estado `pendente`.
   - Notificação de receção; em caso de falha, remove ficheiros e conta criados.

2. **Validação pela secretaria**
   - Revisão de cada documento com aprovação/rejeição e observação obrigatória
     em caso de rejeição.
   - A matrícula só pode ser ativada quando os três documentos estão aprovados.
   - Atribuição opcional de turma do mesmo curso.
   - Geração automática do número de estudante (`DT-AAAA-0001`) e notificação.

3. **Portal do aluno**
   - Estado da matrícula, turma, horário e progresso.
   - Próximas aulas da turma.
   - Reenvio de documentos rejeitados (substituição com novo estado pendente).
   - Download de documentos úteis por URL assinado.
   - Mensagens, notificações e pedidos de contacto.

4. **Gestão académica**
   - Cursos com carga horária, critérios de aprovação e pré-requisitos.
   - Módulos ordenados por curso.
   - Turmas com datas, horário, vagas, formador e estado.
   - Agendamento e remoção de aulas.

5. **Comunicação**
   - Conversas com histórico, resposta da secretaria e encerramento/reabertura.
   - Notificações internas (documentos, matrícula, mensagens, contactos).

---

## 8. O que fica para as fases seguintes

**Fase 2 — Módulo financeiro**
- Emissão de faturas (taxa de matrícula, propinas, multas).
- Registo e conciliação de pagamentos (M-Pesa, e-Mola, referência, numerário).
- Comprovativos, estados de conta e alertas de vencimento.
- Interface de notas/pautas e emissão de certificados.

**Fase 3 — Integrações**
- Integração com Moodle/Google Classroom.
- Pagamentos automáticos e conciliação bancária/mobile money.
- Controlo de acesso físico e notificações por SMS/e-mail.

> As tabelas `faturas`, `pagamentos`, `notas` e `certificados` já existem para
> suportar estas fases, mas **não têm interface nesta entrega**.

---

## 9. Notas e limitações

- O build funciona sem variáveis de ambiente; as páginas que dependem do Supabase
  mostram estados de indisponibilidade até a configuração estar concluída.
- `senha_hash` existe no modelo por compatibilidade, mas **não é utilizado**: a
  autenticação é delegada ao Supabase Auth.
- A área de **formador** está prevista no modelo e nas políticas RLS, mas a
  interface será entregue numa fase posterior; por agora, `/acesso-restrito`
  explica a situação.
- Os documentos são privados. Os links de download expiram ao fim de 1 hora.
- Recomenda-se configurar SMTP próprio no Supabase para e-mails de recuperação de
  palavra-passe em produção.

---

© Associação Dream Tech · Maputo, Moçambique · Valores em MZN
