# Plano do cogna-fin

Legenda: ✅ concluído · 🔄 em andamento · ⏳ pendente

| # | Etapa | Status | Observações |
|---|-------|--------|-------------|
| 0 | Documentação viva (`CLAUDE.md`, `docs/`) | ✅ | Diagramas, BPMN e ADRs criados a partir do código e das migrations |
| 1 | Diagnóstico do problema nº 1 (não passa do onboarding) | ✅ | Causa: usuário logado sem GRANT nas tabelas; o layout tratava o erro como "não é membro" e voltava ao onboarding |
| 2 | Corrigir o nº 1 e validar no navegador | ✅ | Migration `003_permissoes.sql` rodada no Supabase + layout mostra o erro. Validado em 2026-12-11: espaço criado e Painel aberto |
| 3 | Refatoração para Clean Architecture | ✅ | Plano aprovado (fases A1–A3 Python, B1–B5 TypeScript). ✅ A1: cálculo do resumo em `backend/domain/resumo.py`. ✅ A2: repositório Supabase + caso de uso `gerar_resumo`; 17 testes. ✅ A3: handler fino, `backend/` validado num deploy Preview. ✅ B1: `src/domain/dinheiro.ts` (centavos) + Vitest, `format.ts` em `src/presentation/`. ✅ B2: entidades, regras de dívida (parcelas, saldo) e interfaces de repositório em `src/domain/`; 38 testes TS. ✅ B3: clientes em `src/infrastructure/supabase/`, conversão banco ↔ domínio e 4 repositórios; 42 testes TS. ✅ B4: 9 casos de uso em `src/application/` com Zod; 57 testes TS. ✅ B5: todas as telas (Dívidas, Painel, Convite, Onboarding e layout) usam as camadas; 61 testes TS + 17 Python |
| 4 | Teto mensal por categoria (tela) | ✅ | Tela `/categorias` + caso de uso `definirTetoCategoria` (66 testes TS). Validado em 2026-12-11 |
| 5 | Painel de investimentos, versão manual | ✅ | Escopo confirmado: ativos, aportes, resgates, saldos, rendimento estimado; sem cotação automática, gráfico nem metas. Aportes não entram nas despesas. Tela `/investimentos` (80 testes TS). Validado em 2026-12-11 |
| 6 | Teste do convite com o segundo usuário | ✅ | Validado em 2026-12-11: segundo usuário entrou pelo link com o mesmo email e vê os mesmos dados; email diferente recebe "Convite inválido" |
| 7 | Deploy na Vercel | ✅ | No ar em https://cogna-fin.vercel.app (2026-12-12). Merge do PR #1 no `main`. Erro 502 no resumo corrigido removendo `SUPABASE_URL`/`SUPABASE_ANON_KEY` da Vercel (valor errado); a função Python usa as `NEXT_PUBLIC_` |
| 8 | Novo layout | ✅ | Menu lateral (barra no topo no celular); Painel com cards de mês, semestre e ano, cada um com um anel de quanto das receitas já foi gasto (clicar abre os detalhes); gráficos circulares em SVG próprio, sem biblioteca: rosca de gastos por categoria (Painel) e da carteira por tipo (Investimentos), anel de quanto já foi pago (Dívidas) e de tetos usados no mês (Categorias). Convidar fica sem gráfico. 92 testes TS. Validado em 2026-12-12 |
| 9 | Editar e remover lançamentos | ✅ | Lista "Lançamentos" do período aberto no Painel, com Editar (mesmas validações do criar; quem pagou e a mesada não mudam) e Remover (pede confirmação). Casos de uso `editarLancamento` e `removerLancamento`; sem migration (a RLS e o GRANT da 003 já permitiam). Parcelas de dívida ficam na tela Dívidas. 102 testes TS. Validado em 2026-12-12 |
| 10 | Tela Metas | ✅ | Metas por ano: criar, editar, atualizar o valor já juntado (manual), concluir, desistir, reativar e remover. Anel de progresso por meta (em "Limite de gastos", passar do alvo fica vermelho) e placar do ano (desistidas não contam). Sem migration (tabela `goals`, RLS e GRANT já existiam). 5 casos de uso; 118 testes TS. Ligação automática com Investimentos/Dívidas: planejado. Validado em 2026-12-12 |
| 11 | Tela Mesadas | ✅ | Mesada por pessoa (valor mensal): criar, editar, pausar, reativar e remover. Por mês: anel do quanto já foi gasto, saldo e alerta de estouro, com a lista de gastos. Campo "Saiu da mesada de" ao lançar e editar despesas no Painel. O gasto continua nas despesas do Painel; a sobra não passa de mês. Sem migration. 127 testes TS. Validado em 2026-12-12 |
| 12 | Editar e remover dívidas | ✅ | No card de cada dívida: Editar (credor, descrição, valor original; parcelas não mudam), Remover (apaga renegociações e parcelas; avisa se havia parcelas pagas, que saem das despesas do Painel), Desfazer renegociação (dívida volta a "em aberto") e desmarcar parcela paga (quitada volta a renegociada). Sem migration. 4 casos de uso; 135 testes TS. Validado em 2026-12-12 |
| 13 | Filtro na lista de lançamentos | ✅ | No Painel, filtro por categoria (ou sem categoria) e por tipo na lista do período aberto, com o total filtrado e o teto do período. Cards e gráfico não mudam. 140 testes TS. Validado em 2026-12-14 |
| 14 | App instalável (PWA) | ✅ | Manifesto, ícones (`scripts/gerar_icones.py`), service worker que não guarda dados, botão "Instalar app" no menu; `middleware.ts` libera `manifest.webmanifest` e `sw.js`. ADR 0004. Instalação validada no computador e no celular (site oficial) em 2026-12-14 |
| 15 | Novo estilo visual (inspirado no Sereno) | ✅ | Paleta quente cor de papel com o verde do cogna-fin, fontes Inter e Fraunces, cards e botões arredondados, campos com foco suave, menu com logo e ícones SVG, Painel com rótulo e faixa de destaque, movimento leve. Sem dependências novas. ADR 0005. Validado no navegador em 2026-12-16 |
| 16 | Entrada na renegociação de dívida | ✅ | Opção "Entrada + parcelas": a entrada tem valor e data próprios (parcela de número 0) e só o restante é dividido. Migration `004_entrada_na_renegociacao.sql`, testada num Postgres temporário. Rodada no Supabase e validada no navegador em 2026-12-18 |
| 17 | Situação das despesas e contas a pagar | ✅ | Cada despesa é "A pagar", "Agendada" ou "Paga" (data futura sugere "A pagar"); etiqueta, filtro e "Marcar como paga" na lista; quadro "Contas a pagar" no topo do Painel com vencidas, a conferir e próximos 7 dias, de qualquer mês. Os totais continuam somando tudo. Parcelas de dívida ficam na tela Dívidas. Migration `005_situacao_do_lancamento.sql`, testada num Postgres temporário. Rodada no Supabase e validada no navegador em 2026-12-18 |
| 18 | Redesenho escuro | ✅ | Só visual, em todas as telas: tema azul-marinho, barra inferior no celular e menu lateral no computador, Painel novo, cartões de resumo, cadastros pelo botão +, avisos de carregando/vazio/erro, login e ícone. Sem migration. Validado no navegador, publicado e marcado como release v2.0.0 (texto em `docs/releases/v2.0.0.md`) em 2026-12-29. ADR 0006 |
| 19 | Quadro "Hoje" no Painel | ✅ | Lista para marcar contas e parcelas de dívida que vencem no dia ou estão atrasadas (com desfazer) e "Gastei hoje", registro rápido que vira despesa paga com a data de hoje. O quadro "Contas a pagar" virou "Próximas contas" (de amanhã em diante). Regra em `src/domain/hoje.ts`. Sem migration. Validado no navegador em 2026-12-29 |

## Telas

| Tela | Rota | Situação |
|------|------|----------|
| Login / criar conta | `/login` | existe |
| Onboarding (criar espaço ou aceitar convite) | `/onboarding` | existe (criar espaço e aceitar convite validados) |
| Painel (cards de mês, semestre e ano, gráfico, lançamentos com editar e remover) | `/painel` | existe |
| Dívidas e renegociação | `/dividas` | existe (com editar, remover e desfazer enganos) |
| Convidar | `/convite` | existe |
| Metas do ano | `/metas` | existe (progresso manual) |
| Mesadas | `/mesadas` | existe |
| Investimentos | `/investimentos` | existe (versão manual) |
| Categorias (teto mensal) | `/categorias` | existe |

## Pendências técnicas anotadas

- Dinheiro em centavos em todo o código; só o banco (numeric) e o JSON da função Python usam reais.
- `npm audit` aponta alerta alto no `postcss` (dependência interna do Next.js); não usar `--force` sem avaliar.
- `@supabase/ssr` está na 0.5.2 (atual: 0.12.x). Os erros de tipo foram corrigidos tipando os cookies; atualizar a biblioteca só com aprovação.
- Deploys Preview ficam protegidos por login da Vercel (Vercel Authentication).
- Testes: Python em `tests/` (resumo); TypeScript com Vitest (dinheiro). Renegociação testada em `src/domain/divida.test.ts`. Falta o da mesada (quando a tela existir).
- Convite não envia email (decisão: por enquanto, link por WhatsApp).
