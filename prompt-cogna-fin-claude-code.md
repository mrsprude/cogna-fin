# Prompt: continuar o cogna-fin no Claude Code / Cowork

> Cole tudo abaixo (a partir de "Contexto") na primeira mensagem. Abra o Claude dentro da pasta do projeto cogna-fin.

---

## Contexto

Você vai me ajudar a continuar o **cogna-fin**, um app de finanças compartilhado entre mim e meu marido.

**Importante: estou começando na programação.** Por isso:

1. **Antes de mexer em qualquer arquivo, me mostre um plano completo, mas objetivo** (máximo 15 linhas): o que vai mudar, em quais arquivos e por quê. Espere eu dizer "pode seguir".
2. Trabalhe em **passos pequenos**. Ao fim de cada passo, me diga em 2 ou 3 frases simples o que mudou e como eu testo.
3. Explique termos técnicos na primeira vez que usá-los (RLS, use case, repository etc.), em uma frase.
4. Quando eu precisar fazer algo fora do código (painel do Supabase, Vercel), dê o passo a passo numerado, com o nome exato dos menus.
5. Não apague nem reescreva arquivos que não precisa mexer. Não instale dependências novas sem me avisar o motivo.
6. Nunca peça nem use a **Secret key** do Supabase (`sb_secret_...`). Nunca coloque chaves no código nem em commits.

## Onde está o projeto

O repositório **já existe** e fica no WSL, em `/home/melli/cogna-fin`. Trabalhe sempre dentro dele, usando caminhos do Linux (nunca caminhos do Windows). Rode `pwd` e `git status` no começo para confirmar onde está. Comandos de `npm`, `python3` e `git` rodam no WSL.

## Documentação viva dentro do repositório (fazer primeiro)

Antes de qualquer correção de código, crie esta estrutura **dentro do repositório** (ela vai para o GitHub junto com o app) e me mostre o plano antes de criar:

```
CLAUDE.md                      na raiz: instruções permanentes para o Claude neste projeto
docs/
  plano.md                     plano atual, com status de cada etapa (atualizar a cada etapa concluída)
  arquitetura/
    contexto.md                diagrama de contexto: pessoas, app, Supabase, Vercel
    containers.md              diagrama de containers: Next.js, funções Python, Supabase
    camadas.md                 diagrama das camadas (domain, application, infrastructure, presentation) e a regra de dependência
    modelo-de-dados.md         diagrama entidade-relacionamento do banco
  bpmn/
    onboarding-e-convite.bpmn
    renegociacao-de-divida.bpmn
    lancamento-e-resumo-mensal.bpmn
    mesada.bpmn
  adr/                         decisões de arquitetura, um arquivo curto por decisão (0001-supabase.md etc.)
```

Regras:

- **CLAUDE.md** (curto, até uns 80 linhas) deve conter: o que é o projeto, a stack, como rodar local (dois terminais), as regras de arquitetura deste prompt, as regras de trabalho com iniciante (plano antes, passos pequenos, explicar termos), os comandos de teste e a proibição da Secret key. Atualize quando algo importante mudar.
- **Diagramas de arquitetura:** em **Mermaid** dentro de arquivos `.md`, porque o GitHub renderiza sozinho. Estilo C4 simplificado (contexto, containers) mais um diagrama de camadas e um ER do banco.
- **BPMN:** arquivos `.bpmn` (BPMN 2.0, XML) que abrem no bpmn.io ou no VS Code com extensão de BPMN. Um processo por arquivo, com raias para os atores (usuária, app, Supabase) e os principais desvios (erro, convite inválido, renegociação à vista ou parcelada). Se achar mais prático, gere também uma versão em Mermaid do mesmo fluxo no `docs/bpmn/README.md`, para ver direto no GitHub.
- Os diagramas descrevem o **estado atual e o alvo** da arquitetura. Marque o que ainda não existe como "planejado". Atualize os diagramas no mesmo passo em que o código mudar.
- Faça essa documentação a partir do que está **de fato no código e nas migrations**, lendo os arquivos. Não invente telas ou tabelas.

## Stack (já decidida, não mudar)

- **Frontend:** Next.js + TypeScript
- **Backend:** funções Python na pasta `api/` (Vercel Functions)
- **Banco e login:** Supabase (Postgres, login por email, RLS)
- **Hospedagem:** Vercel (um único repositório)
- **Idioma do app:** português do Brasil

## O que o app faz

- Login por email; o casal compartilha um "espaço do casal" (`household`). O segundo usuário entra por convite, com o mesmo email convidado
- Metas do ano
- Visão mensal, semestral e anual
- Dívidas, com registro da renegociação (à vista ou parcelada) e inclusão das parcelas nas despesas do mês
- Categorias de gastos, com teto mensal opcional
- Mesadas por pessoa
- Painel de investimentos

## Estado atual

**Banco** (`supabase/migrations/001_schema.sql` e `002_renegociar_divida.sql`, já rodados no Supabase):
`households`, `household_members`, `household_invites`, `categories`, `allowances`, `debts`, `debt_negotiations`, `debt_installments`, `transactions`, `goals`, `investments`, `investment_entries`, view `monthly_cashflow`, função `renegotiate_debt()`. RLS em todas as tabelas: só membros do próprio espaço acessam.

**Telas já criadas:** login, onboarding, painel (resumo mês/semestre/ano calculado em Python, gastos por categoria, novo lançamento, criar categoria), metas, dívidas, mesadas, convidar (gera link; ainda não envia email).

**Estrutura atual:**

```
api/summary.py            resumo mês/semestre/ano (Python, só biblioteca padrão)
dev_api.py                servidor local da função Python (só desenvolvimento)
src/app/login
src/app/onboarding
src/app/(app)/painel | metas | dividas | mesadas | convite
src/lib/supabase          clientes do Supabase
supabase/migrations
```

**Como rodo local** (dois terminais): `npm run dev` e `python3 dev_api.py`; acesso em `http://localhost:3000`. Não uso `vercel dev` porque ele não repassou as variáveis de ambiente ao Next.js.

**Variáveis (`.env.local`):** só dois valores, em quatro variáveis: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_ANON_KEY` (esta última recebe a *Publishable key* `sb_publishable_...`). Sem espaços ao redor do `=`, sem aspas.

## Problema nº 1 (bloqueia tudo): não passo do onboarding

Criei a conta pelo email e fui redirecionada para o onboarding, mas **não consigo chegar ao Painel**. Já rodei os dois SQLs e o app roda local.

Hipóteses, em ordem de probabilidade. Confirme qual é antes de corrigir:

1. **RLS bloqueando a criação do espaço.** O código faz `insert` em `households` seguido de `.select()` (ou insere em `household_members` depois), mas a política de leitura exige ser membro, e eu ainda não sou. Solução provável: criar uma função SQL `create_household(nome)` com `security definer` que cria o espaço e já me insere como membro, chamada via `supabase.rpc`. Entregar como nova migration `003_...sql`.
2. **Loop de redirecionamento.** O layout de `(app)` não encontra meu vínculo em `household_members` e me manda de volta ao onboarding. Verificar a consulta e o middleware.
3. **Configuração do Supabase:** confirmação de email ligada, ou *Site URL*/*Redirect URLs* sem `http://localhost:3000` e `http://localhost:3000/**`.

Como investigar: ler `src/app/onboarding/` e o layout de `src/app/(app)/`, ver o que a tela devolve de erro (console do navegador, aba Network, terminal do `npm run dev`) e conferir no Table Editor do Supabase se `households` e `household_members` ganharam linhas. **Critério de pronto:** criar conta, criar o espaço e cair no Painel, sem erro.

## Problemas e funcionalidades pendentes (depois do nº 1)

2. **Teto mensal por categoria:** tela para definir e editar o teto de cada categoria (o campo já existe no banco).
3. **Painel de investimentos:** cadastrar ativos, registrar aportes, resgates e saldos. **Primeira versão: tudo manual.** Cotação automática de ações e FIIs fica como fase 2, só se eu pedir. Antes de começar, me confirme esse escopo.
4. **Convite:** testar o fluxo completo com um segundo usuário (mesmo email do convite). O envio de email fica para depois; por enquanto, link copiado e enviado por WhatsApp.
5. **Refatoração para Clean Architecture** (ver abaixo), feita **de forma gradual**, sem quebrar o que já funciona.
6. **Publicar na Vercel** (só depois de tudo funcionar local): GitHub, importar na Vercel, cadastrar as variáveis em Settings > Environment Variables, deploy, e acrescentar a URL da Vercel em *Site URL* e *Redirect URLs* no Supabase.

## Regras de arquitetura

### Princípios

- **SOLID**, aplicado com bom senso. Para este tamanho de app, evite abstração que não resolve um problema real e explique cada padrão em uma frase.
- **Clean Architecture**: dependências sempre apontam para dentro (infraestrutura e UI dependem do domínio, nunca o contrário). O domínio não importa Supabase, Next.js nem nada de framework.

### Frontend (TypeScript)

```
src/
  domain/          entidades e regras puras (Debt, Installment, Goal, Category...), tipos e interfaces de repositório
  application/     casos de uso (RenegotiateDebt, CreateTransaction, CreateHousehold...), um por arquivo
  infrastructure/  implementações dos repositórios com Supabase, clientes e mapeamento banco <-> domínio
  presentation/    componentes React, formulários, hooks
  app/             rotas do Next.js, finas: só ligam a tela ao caso de uso
```

- `strict: true` no TypeScript; nada de `any`.
- Dinheiro sempre em **centavos (inteiro)** dentro do código, formatado em R$ só na tela.
- Validação de entrada com um esquema único por caso de uso (por exemplo Zod, se eu aprovar a dependência).

### Backend (Python)

```
api/                 handlers finos da Vercel (só HTTP: ler requisição, chamar caso de uso, devolver JSON)
backend/
  domain/            entidades e regras (cálculo de resumo mensal/semestral/anual)
  application/       casos de uso
  infrastructure/    acesso ao Supabase (repositórios)
tests/
```

- Handler não tem regra de negócio; o caso de uso recebe o repositório por parâmetro (inversão de dependência), o que facilita testar sem banco.
- Só biblioteca padrão onde der. Type hints em tudo.
- A função Python deve chamar o Supabase **com o token do usuário logado**, para a RLS continuar valendo. Nunca usar chave de administrador.
- `dev_api.py` continua existindo para o ambiente local e deve reaproveitar os mesmos casos de uso.

### Banco

- Toda mudança de banco vira uma **nova migration numerada** (`003_...`, `004_...`) em `supabase/migrations/`. Não editar as já rodadas.
- Toda tabela nova nasce com RLS ativada e políticas por `household`.

### Testes

- Testes unitários para os casos de uso que mexem em dinheiro: `renegotiate_debt` (a última parcela absorve o centavo de arredondamento), resumo mensal/semestral/anual (parcelas de dívida entram no mês de vencimento) e mesada (o gasto da mesada entra nas despesas, a mesada em si não, para não duplicar).
- Python com `unittest` ou `pytest`; TypeScript com Vitest, se eu aprovar.

## Ordem de trabalho

0. Confirmar que está em `/home/melli/cogna-fin`, ler o projeto e criar `CLAUDE.md` e a pasta `docs/` (diagramas de arquitetura e BPMN do que já existe), depois de eu aprovar o plano. Fazer um commit separado só para a documentação.
1. Me devolver um **diagnóstico do problema nº 1** com a causa confirmada e o plano de correção.
2. Corrigir o nº 1 e eu validar no navegador.
3. Plano da refatoração para Clean Architecture (arquivo por arquivo, sem mudar comportamento). Eu aprovo, você executa em etapas pequenas.
4. Teto por categoria.
5. Painel de investimentos (versão manual).
6. Teste do convite com o segundo usuário.
7. Deploy na Vercel.

A cada etapa: **plano curto, minha aprovação, execução, como testar**.

## Definição de pronto do projeto

- Criar conta, criar espaço, chegar ao Painel
- Convidar o marido e ele entrar no mesmo espaço
- Todas as telas funcionando com dados reais, cada pessoa vendo só o que é do seu espaço
- Testes dos cálculos financeiros passando
- App publicado na Vercel, funcionando com login
- `CLAUDE.md`, diagramas de arquitetura e BPMN no repositório, atualizados com o que foi construído
