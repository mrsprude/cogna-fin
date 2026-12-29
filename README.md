# cogna-fin

App compartilhado de finanças: Next.js (TypeScript) + funções Python na Vercel + Supabase (banco e login).

## O que já está pronto

- Login por email e senha, com espaço compartilhado do casal e convite por link
- Painel com visão mensal, semestral e anual (cálculo em Python, `api/summary.py`)
- Lançamentos de receitas e despesas, com categorias e teto mensal por categoria (tela Categorias)
- Quadro "Hoje" no Painel: marcar contas e parcelas que vencem no dia (ou atrasadas) e registrar gastos rápidos, como um café
- Contas a pagar: cada despesa é "a pagar", "agendada" ou "paga"; o Painel avisa das vencidas e das próximas
- Dívidas: cadastro, renegociação (à vista, parcelada ou entrada + parcelas) e marcação de parcelas pagas. As parcelas entram nas despesas do mês de vencimento.

- Investimentos (versão manual): ativos, aportes, resgates, saldos e rendimento estimado
- Metas do ano: valor alvo e prazo opcionais, progresso informado à mão, concluir ou desistir
- Mesadas: valor mensal por pessoa; o gasto é marcado no lançamento ("Saiu da mesada de") e a tela mostra o saldo do mês

## 1. Supabase

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, rode, nesta ordem:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_renegociar_divida.sql`
   - `supabase/migrations/003_permissoes.sql`
   - `supabase/migrations/004_entrada_na_renegociacao.sql`
   - `supabase/migrations/005_situacao_do_lancamento.sql`
3. Em **Project Settings > API**, copie a URL e a chave `anon`.
4. Em **Authentication > URL Configuration**, coloque a URL do app (a da Vercel, e `http://localhost:3000` para testes) em *Site URL* e em *Redirect URLs*.
5. Opcional: para testar sem confirmar email, desligue **Confirm email** em Authentication > Providers > Email.

## 2. Rodar na sua máquina

Você só precisa de **duas** informações do Supabase: a URL do projeto e a Publishable key.

```bash
cp .env.example .env.local      # preencha as 4 linhas (URL e chave, cada uma duas vezes)
npm install
```

Abra **dois terminais** na pasta do projeto:

```bash
# terminal 1: o app (Next.js)
npm run dev

# terminal 2: a função Python do Painel
python3 dev_api.py
```

Acesse http://localhost:3000. Ao iniciar, o `npm run dev` mostra a linha `Environments: .env.local`; se ela não aparecer, o arquivo está na pasta errada ou com o nome errado.
Em produção (Vercel) o `dev_api.py` não é usado: a Vercel serve a pasta `api/` sozinha.

## 3. Publicar na Vercel

O site oficial é **https://cogna-fin.vercel.app**. Cada merge no branch `main` publica uma nova versão;
pushes em outros branches geram versões de teste (Preview, protegidas por login da Vercel).

1. Na Vercel, em **Settings > Environment Variables**, cadastre só `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Production e Preview). A função Python usa essas duas.
2. Junte o trabalho no `main` por um Pull Request no GitHub.
3. No Supabase, em **Authentication > URL Configuration**, mantenha `https://cogna-fin.vercel.app` em
   *Site URL* e `https://cogna-fin.vercel.app/**` e `http://localhost:3000/**` em *Redirect URLs*.

## 4. Primeiro uso

1. Crie a sua conta e o espaço do casal.
2. Em **Convidar**, digite o email do seu marido e copie o link gerado.
3. Ele abre o link, cria a conta com **o mesmo email** e entra no espaço.

## Estrutura

```
api/summary.py            resumo mês/semestre/ano (Python, só biblioteca padrão)
dev_api.py                servidor local da função Python (só desenvolvimento)
src/app/login             entrar / criar conta
src/app/onboarding        criar espaço ou aceitar convite
src/app/(app)/painel      resumo + novo lançamento + categorias
src/app/(app)/dividas     dívidas e renegociações
src/app/(app)/convite     membros e convites
src/domain                entidades e regras puras (dinheiro em centavos, dívidas...)
src/application           casos de uso (um por arquivo), com validação Zod
src/infrastructure        clientes do Supabase e repositórios (banco <-> domínio)
src/presentation          formatação para a tela
backend/                  domínio, caso de uso e repositório da função Python
tests/                    testes Python (npm test roda os testes TypeScript)
supabase/migrations       SQL do banco
```

## Próximos passos

1. Ligar as metas aos investimentos e às dívidas (progresso automático)
2. Enviar o convite por email
3. Cotação automática dos investimentos
