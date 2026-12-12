# 0003 — Clean Architecture, adotada aos poucos

- **Status:** aceita (refatoração ainda não iniciada)
- **Data:** 2026-12-11

## Contexto

Hoje cada tela (`src/app/**/page.tsx`) mistura interface, regra de negócio e acesso ao banco, e
`api/summary.py` mistura HTTP, cálculo e consulta. Isso dificulta testar as contas com dinheiro.

## Decisão

Separar em camadas (`domain`, `application`, `infrastructure`, `presentation`/`app` no front;
`backend/domain`, `backend/application`, `backend/infrastructure` e `api/` no Python), com dependências
sempre apontando para o domínio. A refatoração é gradual, arquivo por arquivo, sem mudar o comportamento.
Dinheiro passa a ser representado em centavos (inteiro) dentro do código.

## Consequências

- Regras de dinheiro testáveis sem banco (casos de uso recebem o repositório por parâmetro).
- Mais arquivos; por isso só criar abstração quando resolver um problema real.
- Detalhes em `docs/arquitetura/camadas.md`; execução na etapa 3 do `docs/plano.md`.
