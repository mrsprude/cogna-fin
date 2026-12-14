# Diagrama de containers (C4 nível 2)

"Container" aqui é cada parte que roda separada (não é Docker): o site, a função Python e o banco.

```mermaid
flowchart TB
  user["👤 Usuário<br/>(navegador ou app instalado)"]

  subgraph vercel["Vercel (produção) / sua máquina (local)"]
    next["Next.js + TypeScript<br/>src/app — telas e rotas<br/>src/middleware.ts — exige login<br/>manifesto + sw.js — app instalável"]
    py["Função Python<br/>api/summary.py<br/>resumo mês/semestre/ano"]
  end

  subgraph supa["Supabase"]
    auth["Auth<br/>login por email e senha"]
    rest["API REST automática<br/>(PostgREST)"]
    db[("Postgres<br/>tabelas + RLS<br/>funções SQL")]
  end

  user -->|"HTTPS"| next
  next -->|"login, sessão em cookies"| auth
  next -->|"select/insert/update e rpc()<br/>direto do navegador"| rest
  next -->|"GET /api/summary<br/>Authorization: Bearer token"| py
  py -->|"lê monthly_cashflow e categories<br/>com o token do usuário"| rest
  rest --> db
  auth --> db
```

## Detalhes

- **Local:** `npm run dev` serve o Next.js em `localhost:3000`; `python3 dev_api.py` serve a função
  Python em `127.0.0.1:8000`. O `next.config.mjs` redireciona `/api/summary` para o Python só em
  desenvolvimento.
- **Produção:** a Vercel serve `api/summary.py` diretamente (levando junto a pasta `backend/`,
  validado num deploy Preview); o `dev_api.py` não é usado.
- **Segurança:** o Next.js e o Python usam só a *Publishable key*. Quem decide o que cada pessoa vê
  é a RLS (regras do banco que filtram linhas por usuário), usando o token de quem está logado.
- **App instalável (PWA):** `manifest.webmanifest`, ícones em `public/` e `public/sw.js`, que não
  guarda dados no aparelho (ver ADR 0004).
- **Funções SQL chamadas via `rpc()`:** `create_household`, `accept_invite`, `renegotiate_debt`.

## Planejado

- Novas funções Python só se houver cálculo que valha a pena tirar do front.
