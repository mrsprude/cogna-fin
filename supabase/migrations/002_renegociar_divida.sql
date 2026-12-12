-- Rodar DEPOIS do 001_schema.sql.
-- Renegocia uma dívida de forma atômica: cria a negociação, gera as parcelas
-- (à vista = 1 parcela) e marca a dívida como renegociada.
-- security invoker: as regras de RLS continuam valendo para quem chama.

create or replace function renegotiate_debt(
  p_debt_id   uuid,
  p_mode      text,            -- 'lump_sum' | 'installments'
  p_total     numeric,         -- valor final acordado
  p_count     int,             -- nº de parcelas (ignorado à vista)
  p_first_due date,            -- vencimento da 1ª parcela (ou do pagamento à vista)
  p_notes     text default null
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  d    debts%rowtype;
  nid  uuid;
  n    int;
  base numeric;
  i    int;
begin
  select * into d from debts where id = p_debt_id;
  if not found then raise exception 'Dívida não encontrada'; end if;

  if exists (select 1 from debt_negotiations where debt_id = p_debt_id) then
    raise exception 'Esta dívida já foi renegociada';
  end if;
  if p_mode not in ('lump_sum', 'installments') then
    raise exception 'Modo inválido';
  end if;
  if p_total is null or p_total < 0 then
    raise exception 'Valor inválido';
  end if;

  n := case when p_mode = 'lump_sum' then 1 else greatest(coalesce(p_count, 1), 1) end;

  insert into debt_negotiations
    (household_id, debt_id, mode, total_amount, installments_count, first_due_date, notes)
  values
    (d.household_id, p_debt_id, p_mode, p_total, n, p_first_due, p_notes)
  returning id into nid;

  base := trunc(p_total / n, 2);
  for i in 1..n loop
    insert into debt_installments (household_id, negotiation_id, number, due_date, amount)
    values (
      d.household_id, nid, i,
      (p_first_due + make_interval(months => i - 1))::date,
      case when i = n then p_total - base * (n - 1) else base end  -- última absorve o centavo
    );
  end loop;

  update debts set status = 'renegotiated' where id = p_debt_id;
  return nid;
end;
$$;
