# Camadas (Clean Architecture)

**Regra de dependência:** as setas apontam sempre para dentro. O domínio (regras de negócio puras)
não conhece Supabase, Next.js nem nenhum framework. Assim dá para testar as regras sem banco.

- **domain:** entidades e regras puras (ex.: dividir uma dívida em parcelas).
- **application:** casos de uso — uma ação do usuário, do começo ao fim (ex.: "renegociar dívida").
- **infrastructure:** fala com o mundo de fora (Supabase); implementa os repositórios.
- **repository:** uma interface do tipo "salvar/buscar dívidas", que esconde de onde os dados vêm.
- **presentation / app:** telas e rotas; só chamam casos de uso.

## Alvo (planejado)

```mermaid
flowchart TB
  subgraph front["Frontend (TypeScript)"]
    app["src/app<br/>rotas finas"]
    pres["src/presentation<br/>componentes, formulários, hooks"]
    appl["src/application<br/>casos de uso"]
    dom["src/domain<br/>entidades, regras,<br/>interfaces de repositório"]
    infra["src/infrastructure<br/>repositórios Supabase,<br/>mapeamento banco ↔ domínio"]
  end

  app --> pres
  app --> appl
  pres --> appl
  appl --> dom
  infra -->|"implementa as interfaces"| dom

  subgraph back["Backend (Python)"]
    handler["api/<br/>handlers HTTP finos"]
    bappl["backend/application<br/>casos de uso"]
    bdom["backend/domain<br/>cálculo do resumo"]
    binfra["backend/infrastructure<br/>repositório Supabase"]
  end

  handler --> bappl
  bappl --> bdom
  binfra -->|"implementa"| bdom
  handler -.->|"injeta o repositório"| binfra
```

## Hoje (estado atual)

```mermaid
flowchart TB
  pages["src/app/**/page.tsx<br/>tela + regra + acesso ao banco<br/>tudo no mesmo arquivo"]
  lib["src/lib<br/>supabase/, format.ts, useHousehold.ts"]
  sql[("Funções SQL<br/>renegotiate_debt, create_household,<br/>accept_invite")]
  py["api/summary.py<br/>HTTP + acesso ao banco"]
  dom["backend/domain/resumo.py<br/>cálculo do resumo em centavos<br/>(testado em tests/)"]

  pages --> lib
  pages --> sql
  py --> dom
```

Fase A1 concluída: o cálculo do resumo já está no domínio Python. Ainda faltam o repositório
e o caso de uso (A2) e deixar o handler fino (A3).

As camadas ainda não existem. A refatoração é a etapa 3 do `docs/plano.md` e será feita aos poucos,
sem mudar o comportamento do app.
