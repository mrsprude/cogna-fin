-- Rodar DEPOIS do 004_entrada_na_renegociacao.sql. Rodar uma vez só.
-- Situação de cada despesa: a pagar, agendada ou paga.
-- Os totais do Painel não mudam: a view monthly_cashflow continua somando tudo.

begin;

-- Coluna nova. O que já existe (e toda receita) fica como 'paid'.
alter table public.transactions
  add column payment_status text not null default 'paid'
  constraint transactions_payment_status_valido
    check (payment_status in ('pending', 'scheduled', 'paid'));  -- a pagar | agendada | paga

-- Só despesa pode estar em aberto.
alter table public.transactions
  add constraint transactions_receita_sempre_paga
    check (type = 'expense' or payment_status = 'paid');

-- Despesas já lançadas com data futura (no horário de Brasília) ficam "a pagar".
update public.transactions
   set payment_status = 'pending'
 where type = 'expense'
   and occurred_on > (now() at time zone 'America/Sao_Paulo')::date;

-- Pede para a API do Supabase reconhecer a coluna nova.
notify pgrst, 'reload schema';

commit;
