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
  lib["src/lib/useHousehold.ts<br/>src/infrastructure/supabase (clientes)<br/>src/presentation/format.ts"]
  sql[("Funções SQL<br/>renegotiate_debt, create_household,<br/>accept_invite")]
  py["api/summary.py<br/>handler HTTP fino"]
  uc["backend/application/gerar_resumo.py<br/>caso de uso"]
  dom["backend/domain/<br/>resumo.py (cálculo em centavos)<br/>repositorios.py (interface)"]
  repo["backend/infrastructure/supabase_repo.py<br/>lê o Supabase com o token do usuário"]

  pages --> lib
  pages --> sql
  py --> uc
  uc --> dom
  repo -->|"implementa"| dom
  py -.->|"cria e injeta"| repo
```

- **Python:** camadas prontas (fases A1 a A3), validadas também na Vercel.
- **TypeScript:** fase B em andamento. `src/domain/` já tem as entidades (dívida, categoria,
  lançamento, espaço), as regras puras e as interfaces de repositório; `src/presentation/format.ts`.
  `src/infrastructure/` tem os clientes Supabase, a conversão banco ↔ domínio e os 4 repositórios.
  `src/application/` tem 9 casos de uso (um por arquivo), cada um com seu esquema Zod e um
  `Resultado` (ok ou mensagem de erro). Fase B5: Dívidas e Painel já usam as camadas
  (`src/presentation/dividas/`, `src/presentation/painel/`); Convite e Onboarding ainda acessam o Supabase direto. A refatoração segue a etapa 3 do `docs/plano.md`,
  aos poucos e sem mudar o comportamento do app.
