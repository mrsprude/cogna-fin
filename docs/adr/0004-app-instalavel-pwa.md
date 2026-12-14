# 0004 — App instalável (PWA) sem guardar dados no aparelho

- **Status:** aceita
- **Data:** 2026-12-14

## Contexto

O casal quer abrir o cogna-fin como um aplicativo, com ícone próprio, no computador e no celular
(Android e iPhone), sem publicar em loja de aplicativos.

## Decisão

Transformar o site num PWA (*Progressive Web App*):

- `src/app/manifest.ts` (servido em `/manifest.webmanifest`): nome, cores e ícones; abre em `/painel`
  numa janela própria (`display: standalone`).
- Ícones PNG em `public/`, gerados por `scripts/gerar_icones.py` (só biblioteca padrão do Python).
- `public/sw.js`: service worker mínimo. Ele **não guarda nenhum dado** (nem financeiro, nem de
  login); sem internet, só mostra "Sem conexão". Assim não há risco de dados velhos ou de outra
  pessoa ficarem no aparelho.
- `src/middleware.ts` deixa `manifest.webmanifest` e `sw.js` abrirem sem login (o navegador
  precisa deles antes de qualquer login).
- Botão "Instalar app" no menu (Chrome/Edge). No iPhone a instalação é manual pelo Safari.

## Consequências

- Nenhuma biblioteca nova; nenhum custo.
- O app instalado precisa de internet para funcionar (decisão consciente: os dados são do casal e
  mudam pelos dois aparelhos).
- Trocar o ícone: editar `scripts/gerar_icones.py` e rodar `python3 scripts/gerar_icones.py`.
