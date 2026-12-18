-- Rodar DEPOIS do 003_permissoes.sql.
-- Renegociação com entrada: a entrada vira a parcela de número 0, com valor e
-- data próprios, e só o restante é dividido nas parcelas 1..n.
-- Nenhuma tabela muda e as dívidas já cadastradas ficam como estão.

begin;

-- A função ganha 2 parâmetros. Apagamos a versão antiga para não ficarem duas
-- com o mesmo nome. Isto apaga só a função, nenhum dado.
drop function if exists public.renegotiate_debt(uuid, text, numeric, int, date, text);

create function public.renegotiate_debt(
  p_debt_id   uuid,
  p_mode      text,                 -- 'lump_sum' | 'installments'
  p_total     numeric,              -- valor final acordado, COM a entrada
  p_count     int,                  -- nº de parcelas, SEM contar a entrada
  p_first_due date,                 -- vencimento da 1ª parcela (ou do pagamento à vista)
  p_notes     text default null,
  p_down      numeric default 0,    -- valor da entrada (0 = sem entrada)
  p_down_due  date default null     -- data da entrada
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  d     debts%rowtype;
  nid   uuid;
  n     int;
  down  numeric := coalesce(p_down, 0);
  resto numeric;
  base  numeric;
  i     int;
begin
  select * into d from debts where id = p_debt_id;
  if not found then raise exception 'Dívida não encontrada'; end if;

  if exists (select 1 from debt_negotiations where debt_id = p_debt_id) then
    raise exception 'Esta dívida já foi renegociada';
  end if;
  if p_mode is null or p_mode not in ('lump_sum', 'installments') then
    raise exception 'Modo inválido';
  end if;
  if p_total is null or p_total < 0 then
    raise exception 'Valor inválido';
  end if;
  if down < 0 then raise exception 'Entrada inválida'; end if;
  if down > 0 then
    if p_mode <> 'installments' then
      raise exception 'Só há entrada em renegociação parcelada';
    end if;
    if down >= p_total then
      raise exception 'A entrada precisa ser menor que o valor total';
    end if;
    if p_down_due is null then raise exception 'Informe a data da entrada'; end if;
  end if;

  n := case when p_mode = 'lump_sum' then 1 else greatest(coalesce(p_count, 1), 1) end;

  insert into debt_negotiations
    (household_id, debt_id, mode, total_amount, installments_count, first_due_date, notes)
  values
    (d.household_id, p_debt_id, p_mode, p_total, n, p_first_due, p_notes)
  returning id into nid;

  -- Entrada = parcela número 0
  if down > 0 then
    insert into debt_installments (household_id, negotiation_id, number, due_date, amount)
    values (d.household_id, nid, 0, p_down_due, down);
  end if;

  -- O restante é dividido; a última parcela absorve o centavo que sobra
  resto := p_total - down;
  base := trunc(resto / n, 2);
  for i in 1..n loop
    insert into debt_installments (household_id, negotiation_id, number, due_date, amount)
    values (
      d.household_id, nid, i,
      (p_first_due + make_interval(months => i - 1))::date,
      case when i = n then resto - base * (n - 1) else base end
    );
  end loop;

  update debts set status = 'renegotiated' where id = p_debt_id;
  return nid;
end;
$$;

-- Permissão para o usuário logado chamar a função nova.
grant execute on function
  public.renegotiate_debt(uuid, text, numeric, int, date, text, numeric, date)
  to authenticated;

commit;
