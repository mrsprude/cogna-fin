# 0002 — Cálculos em funções Python na Vercel

- **Status:** aceita
- **Data:** 2026-12-11 (registrada depois da decisão)

## Contexto

O resumo mensal, semestral e anual junta lançamentos e parcelas de dívida e compara gastos com o teto
de cada categoria. O frontend e o backend ficam em um único repositório, hospedado na Vercel.

## Decisão

Os cálculos ficam em funções Python na pasta `api/` (Vercel Functions), só com a biblioteca padrão.
A função recebe o token do usuário (`Authorization: Bearer ...`) e o repassa ao Supabase, para a RLS valer.
No ambiente local, `dev_api.py` serve a mesma função em `127.0.0.1:8000`, e o `next.config.mjs`
encaminha `/api/summary` para ela.

## Consequências

- Valores em dinheiro tratados com `Decimal`, sem erro de arredondamento de `float` no cálculo.
- Local exige dois terminais (`npm run dev` e `python3 dev_api.py`); `vercel dev` não é usado.
- Sem dependências Python, o deploy fica simples (`requirements.txt` vazio).
