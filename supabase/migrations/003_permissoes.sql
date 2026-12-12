-- Rodar DEPOIS do 002_renegociar_divida.sql.
-- Corrige o problema nº 1 (não passava do onboarding).
--
-- O projeto do Supabase foi criado sem expor automaticamente as tabelas
-- criadas por SQL, então o usuário logado (papel "authenticated") não tinha
-- GRANT nas tabelas: toda consulta do app dava "permission denied".
--
-- GRANT = permissão básica do Postgres para usar uma tabela.
-- A RLS continua decidindo QUAIS LINHAS cada pessoa vê (só as do seu espaço).
-- Nada é liberado para quem não está logado (papel "anon").

grant usage on schema public to authenticated;

-- Tabelas e a view monthly_cashflow.
-- Em households e household_members só existe política de leitura, então
-- gravar direto nelas continua bloqueado pela RLS (só via create_household
-- e accept_invite).
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Funções chamadas pelo app (rpc) e pelas políticas.
grant execute on function public.is_member(uuid) to authenticated;
grant execute on function public.create_household(text, text) to authenticated;
grant execute on function public.accept_invite(uuid, text) to authenticated;
grant execute on function public.renegotiate_debt(uuid, text, numeric, int, date, text) to authenticated;

-- Tabelas e funções criadas no futuro (migrations 004 em diante) já nascem
-- com a mesma permissão. Cada tabela nova continua precisando de RLS.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant execute on functions to authenticated;
