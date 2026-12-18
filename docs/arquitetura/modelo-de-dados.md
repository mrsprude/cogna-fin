# Modelo de dados (ER)

Fonte: `supabase/migrations/001_schema.sql`, `002_renegociar_divida.sql`, `003_permissoes.sql`,
`004_entrada_na_renegociacao.sql` e `005_situacao_do_lancamento.sql`.
Valores em dinheiro: `numeric(12,2)` (reais com centavos). Toda tabela tem RLS: só membros do
espaço (`is_member(household_id)`) leem e escrevem.

Permissões (`003`): o papel `authenticated` (usuário logado) tem GRANT de leitura e escrita em
todas as tabelas e de execução nas funções; o papel `anon` (sem login) não tem nada.
Duas camadas de proteção: o GRANT diz se o usuário pode usar a tabela; a RLS diz quais linhas.

```mermaid
erDiagram
  AUTH_USERS ||--o{ HOUSEHOLD_MEMBERS : "participa"
  HOUSEHOLDS ||--o{ HOUSEHOLD_MEMBERS : "tem"
  HOUSEHOLDS ||--o{ HOUSEHOLD_INVITES : "convida"
  HOUSEHOLDS ||--o{ CATEGORIES : ""
  HOUSEHOLDS ||--o{ ALLOWANCES : ""
  HOUSEHOLDS ||--o{ DEBTS : ""
  HOUSEHOLDS ||--o{ TRANSACTIONS : ""
  HOUSEHOLDS ||--o{ GOALS : ""
  HOUSEHOLDS ||--o{ INVESTMENTS : ""
  DEBTS ||--o{ DEBT_NEGOTIATIONS : "renegociada em"
  DEBT_NEGOTIATIONS ||--|{ DEBT_INSTALLMENTS : "gera"
  CATEGORIES |o--o{ TRANSACTIONS : "classifica"
  ALLOWANCES |o--o{ TRANSACTIONS : "gasto saiu da mesada"
  GOALS |o--o{ INVESTMENTS : "vinculado a"
  INVESTMENTS ||--o{ INVESTMENT_ENTRIES : "aportes, resgates, saldos"

  HOUSEHOLDS {
    uuid id PK
    text name
    uuid created_by FK
    timestamptz created_at
  }
  HOUSEHOLD_MEMBERS {
    uuid household_id PK,FK
    uuid user_id PK,FK
    text display_name
    text role "owner | member"
    timestamptz joined_at
  }
  HOUSEHOLD_INVITES {
    uuid id PK
    uuid household_id FK
    text email
    uuid token
    text status "pending | accepted | revoked"
  }
  CATEGORIES {
    uuid id PK
    uuid household_id FK
    text name
    text kind "expense | income"
    text color
    numeric monthly_budget "teto mensal opcional"
  }
  ALLOWANCES {
    uuid id PK
    uuid household_id FK
    text person_name
    numeric monthly_amount
    boolean active
  }
  DEBTS {
    uuid id PK
    uuid household_id FK
    text creditor
    text description
    numeric original_amount
    text status "open | renegotiated | paid"
  }
  DEBT_NEGOTIATIONS {
    uuid id PK
    uuid debt_id FK
    date negotiated_on
    text mode "lump_sum | installments"
    numeric total_amount
    int installments_count
    date first_due_date
  }
  DEBT_INSTALLMENTS {
    uuid id PK
    uuid negotiation_id FK
    int number
    date due_date
    numeric amount
    date paid_at
  }
  TRANSACTIONS {
    uuid id PK
    uuid household_id FK
    date occurred_on
    text type "income | expense"
    numeric amount
    uuid category_id FK
    uuid allowance_id FK
    uuid paid_by FK
    text description
    text payment_status "pending | scheduled | paid"
  }
  GOALS {
    uuid id PK
    uuid household_id FK
    int year
    text title
    text kind "savings | debt_payoff | spending_limit | investment | other"
    numeric target_amount
    numeric current_amount
    date due_date
    text status "active | done | dropped"
    text notes
  }
  INVESTMENTS {
    uuid id PK
    uuid household_id FK
    text name
    text asset_type "fixed_income | stocks | fii | crypto | funds | other"
    text institution
    uuid goal_id FK
  }
  INVESTMENT_ENTRIES {
    uuid id PK
    uuid investment_id FK
    date entry_date
    text kind "deposit | withdrawal | balance"
    numeric amount
  }
```

`AUTH_USERS` é a tabela de usuários do próprio Supabase (`auth.users`).

## View e funções

| Nome | Tipo | O que faz |
|------|------|-----------|
| `monthly_cashflow` | view (`security_invoker`) | Junta `transactions` e `debt_installments` por mês; cada parcela entra como despesa no mês do vencimento. A mesada em si não entra, só os gastos lançados. Despesas ainda não pagas (`payment_status`) também contam. |
| `is_member(hid)` | função (`security definer`) | Usada pelas políticas de RLS: "o usuário logado é membro deste espaço?" |
| `create_household(nome, apelido)` | função (`security definer`) | Cria o espaço e insere quem criou como `owner`. |
| `accept_invite(token, apelido)` | função (`security definer`) | Confere token pendente + mesmo email do login, insere como `member` e marca o convite como aceito. |
| `renegotiate_debt(...)` | função (`security invoker`) | Cria a negociação e as parcelas. Com entrada (`004`), ela é a parcela de número 0, com valor e data próprios, e só o restante é dividido; `installments_count` não conta a entrada e `total_amount` inclui. A última parcela absorve o centavo de arredondamento. |

`security definer` = a função roda com permissão de quem a criou (passa por cima da RLS);
`security invoker` = roda com a permissão de quem chama (a RLS vale).

## Uso pelas telas

| Tabela | Usada hoje por |
|--------|----------------|
| `households`, `household_members`, `household_invites` | onboarding, layout, convite |
| `categories`, `transactions` | painel; `categories` também em categorias (teto mensal) |
| `debts`, `debt_negotiations`, `debt_installments` | dívidas |
| `investments`, `investment_entries` | investimentos (versão manual; `goal_id` ainda não usado) |
| `goals` | tela Metas (`/metas`): progresso manual em `current_amount`; ligação automática com investimentos/dívidas planejada |
| `allowances`, `transactions.allowance_id` | tela Mesadas (`/mesadas`) e campo "Saiu da mesada de" no Painel |
