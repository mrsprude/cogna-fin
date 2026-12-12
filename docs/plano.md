# Plano do cogna-fin

Legenda: ✅ concluído · 🔄 em andamento · ⏳ pendente

| # | Etapa | Status | Observações |
|---|-------|--------|-------------|
| 0 | Documentação viva (`CLAUDE.md`, `docs/`) | ✅ | Diagramas, BPMN e ADRs criados a partir do código e das migrations |
| 1 | Diagnóstico do problema nº 1 (não passa do onboarding) | ✅ | Causa: usuário logado sem GRANT nas tabelas; o layout tratava o erro como "não é membro" e voltava ao onboarding |
| 2 | Corrigir o nº 1 e validar no navegador | 🔄 | Migration `003_permissoes.sql` + layout mostra o erro. Falta rodar a 003 no Supabase e validar. Pronto = criar conta, criar espaço e cair no Painel sem erro |
| 3 | Plano da refatoração para Clean Architecture | ⏳ | Arquivo por arquivo, sem mudar comportamento |
| 4 | Teto mensal por categoria (tela) | ⏳ | Campo `categories.monthly_budget` já existe |
| 5 | Painel de investimentos, versão manual | ⏳ | Confirmar escopo antes; cotação automática só na fase 2 |
| 6 | Teste do convite com o segundo usuário | ⏳ | Link copiado e enviado por WhatsApp |
| 7 | Deploy na Vercel | 🔄 | GitHub já conectado ao projeto `cogna-fin` na Vercel; faltam as variáveis de ambiente e as URLs no Supabase |

## Telas

| Tela | Rota | Situação |
|------|------|----------|
| Login / criar conta | `/login` | existe |
| Onboarding (criar espaço ou aceitar convite) | `/onboarding` | existe (com o problema nº 1) |
| Painel (resumo, lançamentos, categorias) | `/painel` | existe |
| Dívidas e renegociação | `/dividas` | existe |
| Convidar | `/convite` | existe |
| Metas do ano | `/metas` | planejado (tabela `goals` já existe) |
| Mesadas | `/mesadas` | planejado (tabela `allowances` já existe) |
| Investimentos | `/investimentos` | planejado (tabelas `investments` e `investment_entries` já existem) |
| Teto por categoria | (a definir) | planejado |

## Pendências técnicas anotadas

- Dinheiro ainda trafega como `Number` em reais no front; o alvo é centavos inteiros.
- `npx tsc --noEmit` acusa `any` implícito em `src/lib/supabase/middleware.ts` e `server.ts` (`@supabase/ssr` 0.5.2 desatualizado); deve quebrar o build da Vercel. Atualizar só com aprovação.
- Não há testes automatizados ainda (`tests/` planejado).
- Convite não envia email (decisão: por enquanto, link por WhatsApp).
