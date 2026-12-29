# cogna-fin — instruções para o Claude

App de finanças compartilhado por um casal. Cada casal tem um "espaço" (`household`);
o segundo usuário entra por convite, com o mesmo email convidado. Idioma do app: português do Brasil.

## Stack (decidida, não mudar)

- Frontend: Next.js 15 + React 19 + TypeScript (`strict: true`)
- Backend: funções Python em `api/` (Vercel Functions), só biblioteca padrão
- Banco e login: Supabase (Postgres, login por email e senha, RLS)
- Hospedagem: Vercel, ligada ao GitHub `mrsprude/cogna-fin`; site oficial: https://cogna-fin.vercel.app
  (na Vercel só existem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
  (push no `main` = Production; push em outro branch = Preview)

## Como rodar local (dois terminais, no WSL, em `/home/melli/cogna-fin`)

```bash
npm run dev          # terminal 1: Next.js em http://localhost:3000
python3 dev_api.py   # terminal 2: função Python em http://127.0.0.1:8000
```

Não usar `vercel dev` (não repassa as variáveis ao Next.js).
Variáveis em `.env.local` (modelo em `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_ANON_KEY` (a *Publishable key* `sb_publishable_...`).

## Testes e checagens

- TypeScript: `npm run lint` (roda `tsc --noEmit`)
- Python: `python3 -m unittest discover tests` (na raiz do projeto)
- TypeScript: `npm test` (Vitest; arquivos `*.test.ts` ao lado do código)
- Validação de entrada com Zod: um esquema por caso de uso em `src/application/`

## Segurança (obrigatório)

- **Nunca** pedir, ler ou usar a Secret key do Supabase (`sb_secret_...`) nem chave de administrador.
- Nunca colocar chaves no código, em commits ou em logs. Não abrir `.env` / `.env.local`.
- A função Python chama o Supabase com o token do usuário logado, para a RLS continuar valendo.

## Regras de arquitetura

- Clean Architecture, refatoração gradual. Dependências apontam para dentro:
  `app/` e `presentation/` → `application/` → `domain/` ← `infrastructure/`.
  O domínio não importa Supabase, Next.js nem framework.
- Frontend alvo: `src/domain`, `src/application` (um caso de uso por arquivo),
  `src/infrastructure`, `src/presentation`, `src/app` (rotas finas).
- Backend alvo: `api/` (handlers finos), `backend/domain`, `backend/application`,
  `backend/infrastructure`, `tests/`. O caso de uso recebe o repositório por parâmetro.
- SOLID com bom senso: nada de abstração que não resolve um problema real.
- Sem `any`. Type hints em todo o Python.
- Estilo: CSS próprio em `globals.css` (sem Tailwind), tokens de cor em `:root`, fonte Inter
  (`next/font`), só tema escuro, ícones SVG em `src/presentation/Icone.tsx` (ver ADR 0006).
- Gráficos: componentes próprios em SVG (`src/presentation/graficos/`), sem biblioteca; cores em `--serie-N`
  no `globals.css` (paleta validada para daltonismo).
- App instalável (PWA): `src/app/manifest.ts`, `public/sw.js` (não guarda dados) e ícones gerados por
  `scripts/gerar_icones.py`.
- Dinheiro em **centavos (inteiro)** no código; formatar em R$ só na tela.
  (Hoje o banco usa `numeric(12,2)` e o front usa `Number`: migrar aos poucos.)
- Banco: toda mudança vira nova migration numerada em `supabase/migrations/` (`003_...`).
  Nunca editar migrations já rodadas. Toda tabela nova nasce com RLS por `household`.

## Regras de trabalho (a usuária está começando na programação)

1. Antes de mexer em arquivos: plano objetivo (até 15 linhas) e esperar "pode seguir".
2. Passos pequenos. Ao fim de cada passo: 2–3 frases sobre o que mudou e como testar.
3. Explicar cada termo técnico em uma frase na primeira vez que aparecer.
4. Tarefas fora do código (Supabase, Vercel): passo a passo numerado com o nome exato dos menus.
5. Não apagar nem reescrever o que não precisa. Avisar o motivo antes de instalar dependência.
6. Trabalhar sempre no WSL, com caminhos Linux.

## Documentação viva

- `docs/plano.md`: status das etapas. Atualizar ao concluir cada etapa.
- `docs/arquitetura/` (Mermaid), `docs/bpmn/` (BPMN 2.0 + Mermaid), `docs/adr/`.
- Atualizar diagramas no mesmo passo em que o código mudar. Marcar o que não existe como "planejado".
