# 0001 — Supabase para banco e login

- **Status:** aceita
- **Data:** 2026-12-11 (registrada depois da decisão)

## Contexto

O app precisa de login por email, de um banco relacional e de garantir que cada casal veja só os seus dados.
O projeto é pequeno e mantido por uma pessoa que está começando na programação.

## Decisão

Usar o Supabase: Postgres, Auth (email e senha) e a API REST automática.
O isolamento entre casais é feito com **RLS** (Row Level Security: regras no próprio banco que filtram
as linhas por usuário). Todas as tabelas usam a função `is_member(household_id)`.
O app usa só a *Publishable key*; a Secret key nunca é usada.

## Consequências

- Menos código de backend: o navegador lê e grava direto, e a RLS protege.
- Operações que precisam passar por cima da RLS (criar espaço, aceitar convite) viram funções SQL
  `security definer`, com regras de checagem dentro delas.
- Mudanças no banco só por migrations numeradas em `supabase/migrations/`.
