# Diagrama de contexto (C4 nível 1)

Quem usa o sistema e com quais serviços externos ele conversa.

```mermaid
flowchart LR
  ela["👩 Usuária<br/>(dona do espaço)"]
  ele["👨 Marido<br/>(membro convidado)"]

  subgraph sistema["cogna-fin"]
    app["App web cogna-fin<br/>metas, dívidas, despesas,<br/>mesadas e investimentos"]
  end

  supa[("Supabase<br/>login + banco Postgres + RLS")]
  vercel["Vercel<br/>hospedagem do app<br/>e das funções Python"]
  gh["GitHub<br/>mrsprude/cogna-fin"]
  zap["WhatsApp<br/>(fora do app)"]

  ela -->|"usa pelo navegador"| app
  ele -->|"usa pelo navegador"| app
  app -->|"login e dados<br/>(com o token do usuário)"| supa
  vercel -->|"publica"| app
  gh -->|"cada push gera um deploy"| vercel
  ela -.->|"envia o link do convite"| zap
  zap -.-> ele
```

## Situação

| Elemento | Situação |
|----------|----------|
| App rodando local | existe |
| Supabase (migrations 001 a 003 rodadas) | existe |
| GitHub conectado à Vercel | existe |
| App publicado na Vercel funcionando | existe: https://cogna-fin.vercel.app (desde 2026-12-12) |
| Envio do convite por email | planejado (hoje: link pelo WhatsApp) |
