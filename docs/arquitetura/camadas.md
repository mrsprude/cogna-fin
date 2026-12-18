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

A refatoração da etapa 3 terminou (2026-12-11): o código segue o diagrama "Alvo" acima.

| Camada | TypeScript | Python |
|--------|-----------|--------|
| Rotas finas | `src/app/**/page.tsx`, `src/app/(app)/layout.tsx` (montam repositórios e componentes) | `api/summary.py` |
| Apresentação | `src/presentation/` — hooks (`useEspaco`, `useDividas`, `usePainel`, `useConvites`, `useCategorias`, `useGastoDoMes`, `useInvestimentos`, `useMetas`, `useMesadas`), formulários e cartões por tela, `MenuLateral`, gráficos em `graficos/` (`Rosca`, `Anel`, contas em `fatias.ts`), `format.ts` | — |
| Casos de uso | `src/application/` — 29 casos de uso com esquema Zod e `Resultado` | `backend/application/gerar_resumo.py` |
| Domínio | `src/domain/` — dinheiro em centavos, dívida (parcelas, saldo), categoria, lançamento, espaço, resumo, investimento (posição e rendimento), interfaces de repositório | `backend/domain/` — cálculo do resumo, interface do repositório |
| Infraestrutura | `src/infrastructure/` — clientes Supabase, conversão banco ↔ domínio, 5 repositórios Supabase e o `ResumoRepository` que chama a função Python | `backend/infrastructure/supabase_repo.py` |

- **Composição:** cada página cria os repositórios (com o cliente Supabase) e os passa aos hooks;
  os casos de uso recebem os repositórios por parâmetro. Por isso os testes usam repositórios falsos.
- **Exceções conhecidas:** `src/app/login` e `src/app/auth/*` ainda chamam o Supabase Auth direto
  (login, cadastro, callback e sair); são só autenticação, sem regra de negócio.
- **Testes:** `npm test` (Vitest, domínio/casos de uso/conversões) e `python3 -m unittest discover tests`.
