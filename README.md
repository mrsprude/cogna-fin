# cogna-fin

App compartilhado de finanças: Next.js (TypeScript) + funções Python na Vercel + Supabase (banco e login).

## O que já está pronto

- Login por email e senha, com espaço compartilhado do casal e convite por link
- Painel com visão mensal, semestral e anual (cálculo em Python, `api/summary.py`)
- Lançamentos de receitas e despesas, com categorias e teto mensal por categoria (o teto ainda não tem tela; veja "Próximos passos")
- Dívidas: cadastro, renegociação (à vista ou parcelada) e marcação de parcelas pagas. As parcelas entram nas despesas do mês de vencimento.

Faltam as telas de **metas do ano**, **mesadas** e **investimentos**. As tabelas delas já existem no banco.

## 1. Supabase

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, rode, nesta ordem:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_renegociar_divida.sql`
   - `supabase/migrations/003_permissoes.sql`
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

1. Suba o projeto para o GitHub e importe o repositório na Vercel.
2. Em **Settings > Environment Variables**, cadastre as 4 variáveis do `.env.example`.
3. Faça o deploy.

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

1. Tela de metas do ano (tabela `goals`)
2. Tela de mesadas (tabela `allowances`) e saldo por pessoa
3. Painel de investimentos (tabelas `investments` e `investment_entries`)
4. Tela para definir o teto mensal de cada categoria
