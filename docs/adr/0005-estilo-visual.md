# 0005 — Estilo visual "papel quente", inspirado no Sereno

- **Status:** substituída pela 0006
- **Data:** 2026-12-16

## Contexto

A usuária quis um visual mais fluido, parecido com o do outro app dela, o Sereno
(`mrsprude/sereno-my-planner`). Os dois apps continuam separados: nenhum código foi copiado nem
compartilhado; o estilo foi lido no GitHub e reescrito aqui em CSS simples.

## Decisão

- **Paleta quente** (fundo creme `#faf5ef`, cards `#fffdfa`, bordas bege, texto marrom-escuro) com o
  **verde do cogna-fin** (`#2f6f62`) como cor principal, para manter a identidade própria. Versão
  escura combinando. Tokens em `:root` no `globals.css` (`--soft`, `--accent-soft`, `--hero`...).
- **Fontes** Inter (texto) e Fraunces (títulos e números grandes), via `next/font/google` (o Next.js
  baixa no build; nenhuma dependência nova).
- Cards de 16 px de raio com sombra suave, botão principal em pílula, campos com anel de foco,
  rótulo pequeno em maiúsculas (`.eyebrow`) e faixa de destaque (`.destaque`) no Painel.
- Ícones do menu desenhados em SVG (`src/presentation/Icone.tsx`), sem biblioteca.
- Movimento leve (páginas entram com um deslize curto); desligado para quem pede menos movimento.
- Sem Tailwind: o cogna-fin continua com CSS próprio.

## Consequências

- As cores dos gráficos foram revalidadas nos fundos novos (sem falhas de daltonismo; nas cores com
  contraste abaixo de 3:1 no claro, a legenda com nome e valor escritos é obrigatória e já existe).
- Textos secundários com contraste de pelo menos 4,8:1.
