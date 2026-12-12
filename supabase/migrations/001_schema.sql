-- =====================================================================
-- App de finanças do casal — schema para Supabase (Postgres)
-- Rodar no SQL Editor do Supabase, de uma vez.
-- Valores em BRL: numeric(12,2). Tudo pertence a um "household" (o espaço
-- compartilhado do casal) e é protegido por Row Level Security.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Espaço compartilhado ----------
create table households (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_by  uuid not null references auth.users(id),
  created_at  timestamptz not null default now()
);

create table household_members (
  household_id uuid not null references households(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  display_name text,
  role         text not null default 'member' check (role in ('owner','member')),
  joined_at    timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table household_invites (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  email        text not null,
  token        uuid not null default gen_random_uuid(),
  status       text not null default 'pending' check (status in ('pending','accepted','revoked')),
  created_at   timestamptz not null default now()
);

-- Função usada por todas as políticas: "o usuário logado faz parte deste espaço?"
create or replace function is_member(hid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from household_members
    where household_id = hid and user_id = auth.uid()
  );
$$;

-- Cria o espaço e já coloca quem criou como dono
create or replace function create_household(p_name text, p_display_name text default null)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare hid uuid;
begin
  insert into households (name, created_by) values (p_name, auth.uid()) returning id into hid;
  insert into household_members (household_id, user_id, display_name, role)
  values (hid, auth.uid(), p_display_name, 'owner');
  return hid;
end;
$$;

-- Aceita um convite (o email do login precisa ser o mesmo do convite)
create or replace function accept_invite(p_token uuid, p_display_name text default null)
returns uuid
language plpgsql security definer set search_path = public
as $$
declare inv household_invites%rowtype;
begin
  select * into inv from household_invites
  where token = p_token and status = 'pending'
    and lower(email) = lower(auth.jwt() ->> 'email');
  if not found then raise exception 'Convite inválido'; end if;

  insert into household_members (household_id, user_id, display_name)
  values (inv.household_id, auth.uid(), p_display_name)
  on conflict do nothing;

  update household_invites set status = 'accepted' where id = inv.id;
  return inv.household_id;
end;
$$;

-- ---------- Categorias ----------
create table categories (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name         text not null,
  kind         text not null default 'expense' check (kind in ('expense','income')),
  color        text,
  monthly_budget numeric(12,2),            -- teto mensal opcional
  unique (household_id, name, kind)
);

-- ---------- Mesadas ----------
create table allowances (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references households(id) on delete cascade,
  person_name    text not null,            -- ex.: "Mellissa", "Marido"
  monthly_amount numeric(12,2) not null check (monthly_amount >= 0),
  active         boolean not null default true
);

-- ---------- Dívidas ----------
create table debts (
  id              uuid primary key default gen_random_uuid(),
  household_id    uuid not null references households(id) on delete cascade,
  creditor        text not null,
  description     text,
  original_amount numeric(12,2) not null check (original_amount >= 0),
  status          text not null default 'open'
                  check (status in ('open','renegotiated','paid')),
  notes           text,
  created_at      timestamptz not null default now()
);

-- Como foi renegociada: à vista ou parcelada
create table debt_negotiations (
  id                uuid primary key default gen_random_uuid(),
  household_id      uuid not null references households(id) on delete cascade,
  debt_id           uuid not null references debts(id) on delete cascade,
  negotiated_on     date not null default current_date,
  mode              text not null check (mode in ('lump_sum','installments')),
  total_amount      numeric(12,2) not null check (total_amount >= 0),  -- valor final acordado
  installments_count int not null default 1 check (installments_count >= 1),
  first_due_date    date not null,
  notes             text
);

-- Cada parcela (ou o pagamento à vista = 1 parcela) vira despesa do mês do vencimento
create table debt_installments (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references households(id) on delete cascade,
  negotiation_id uuid not null references debt_negotiations(id) on delete cascade,
  number         int not null,
  due_date       date not null,
  amount         numeric(12,2) not null check (amount >= 0),
  paid_at        date,
  unique (negotiation_id, number)
);

-- ---------- Lançamentos (receitas e despesas avulsas) ----------
create table transactions (
  id            uuid primary key default gen_random_uuid(),
  household_id  uuid not null references households(id) on delete cascade,
  occurred_on   date not null,
  type          text not null check (type in ('income','expense')),
  amount        numeric(12,2) not null check (amount > 0),
  category_id   uuid references categories(id) on delete set null,
  allowance_id  uuid references allowances(id) on delete set null,  -- gasto saiu da mesada de quem?
  paid_by       uuid references auth.users(id),
  description   text,
  created_at    timestamptz not null default now()
);
create index on transactions (household_id, occurred_on);

-- ---------- Metas do ano ----------
create table goals (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references households(id) on delete cascade,
  year           int not null,
  title          text not null,
  kind           text not null default 'savings'
                 check (kind in ('savings','debt_payoff','spending_limit','investment','other')),
  target_amount  numeric(12,2),
  current_amount numeric(12,2) not null default 0,
  due_date       date,
  status         text not null default 'active' check (status in ('active','done','dropped')),
  notes          text
);

-- ---------- Investimentos ----------
create table investments (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name         text not null,              -- ex.: "Tesouro Selic 2029", "CDB Banco X"
  asset_type   text not null default 'fixed_income'
               check (asset_type in ('fixed_income','stocks','fii','crypto','funds','other')),
  institution  text,
  goal_id      uuid references goals(id) on delete set null
);

-- aporte, resgate ou saldo atual (para o gráfico de evolução)
create table investment_entries (
  id            uuid primary key default gen_random_uuid(),
  household_id  uuid not null references households(id) on delete cascade,
  investment_id uuid not null references investments(id) on delete cascade,
  entry_date    date not null,
  kind          text not null check (kind in ('deposit','withdrawal','balance')),
  amount        numeric(12,2) not null check (amount >= 0)
);
create index on investment_entries (investment_id, entry_date);

-- ---------- Visão mensal unificada ----------
-- Junta lançamentos e parcelas de dívida. Anual e semestral = agrupar esta view.
create or replace view monthly_cashflow
with (security_invoker = true) as
  select household_id,
         date_trunc('month', occurred_on)::date as month,
         type,
         category_id,
         null::uuid as debt_installment_id,
         amount
  from transactions
union all
  select i.household_id,
         date_trunc('month', i.due_date)::date,
         'expense',
         null::uuid,
         i.id,
         i.amount
  from debt_installments i;

-- ---------- Segurança (RLS) ----------
alter table households          enable row level security;
alter table household_members   enable row level security;
alter table household_invites   enable row level security;

create policy "ver meu espaço" on households
  for select using (is_member(id));
create policy "ver membros do meu espaço" on household_members
  for select using (is_member(household_id));
create policy "gerir convites do meu espaço" on household_invites
  for all using (is_member(household_id)) with check (is_member(household_id));

do $$
declare t text;
begin
  foreach t in array array[
    'categories','allowances','debts','debt_negotiations','debt_installments',
    'transactions','goals','investments','investment_entries'
  ]
  loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "membros do espaço" on %I for all
         using (is_member(household_id)) with check (is_member(household_id))', t);
  end loop;
end $$;
