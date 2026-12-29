# 0006 — Tema escuro azul-marinho

- **Status:** aceita (substitui o visual da 0005)
- **Data:** 2026-12-29

## Contexto

A usuária quis um visual novo, com uma imagem de app de finanças como referência de estilo (sem copiar
marcas, logos ou textos). Regra do pedido: mudar só o visual, sem criar funções nem dados novos.

## Decisão

- **Só tema escuro:** fundo `#171a30`, cartões `#1f2240`, botões `#2f6bd0`, fonte Inter em tudo.
- **Duas cores mais claras que as pedidas**, por contraste: links em `#7fb0ff` e início do gradiente em
  `#8062c2` (o `#64489f` tinha 2,2:1 no cartão).
- **Celular primeiro:** barra inferior com 4 telas e "Mais"; menu lateral a partir de 900 px; Painel em
  duas colunas a partir de 1100 px.
- **Rosca principal:** gasto x disponível (parte das receitas). Os gastos por categoria continuam em outra
  rosca, com a paleta validada para daltonismo no fundo novo.
- **Ficam como estavam:** mês, semestre e ano (o app não calcula semana). Forma de pagamento e horário não
  são guardados, então os lançamentos mostram categoria e situação.

## Consequências

- O Painel mostra um período por vez; antes, os três cartões apareciam juntos.
- O formulário de lançamento abre pelo botão "+".
