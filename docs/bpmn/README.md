# Processos (BPMN)

Os arquivos `.bpmn` seguem o padrão BPMN 2.0. Para ver e editar o desenho:

1. Acesse **demo.bpmn.io**, clique em **Open** (ícone de pasta) e escolha o arquivo; ou
2. No VS Code, instale a extensão **BPMN Editor** e abra o arquivo.

Cada processo tem raias (faixas horizontais) para quem executa cada passo: a pessoa, o app e o Supabase.
Abaixo, os mesmos fluxos em Mermaid, que o GitHub desenha sozinho.

| Arquivo | Situação |
|---------|----------|
| `onboarding-e-convite.bpmn` | existe (validado, inclusive o convite com email errado) |
| `renegociacao-de-divida.bpmn` | existe |
| `lancamento-e-resumo-mensal.bpmn` | existe |
| `mesada.bpmn` | **planejado** (tabela existe, tela não) |

## Onboarding e convite

```mermaid
flowchart TD
  subgraph convidar["Convidar o marido"]
    c1([Usuária abre Convidar]) --> c2[Digita o email dele]
    c2 --> c3[(insert household_invites<br/>status pending)]
    c3 --> c4{Gravou?}
    c4 -- não --> c5[Mostra erro]
    c4 -- sim --> c6[Copia o link /onboarding?token=...<br/>e envia pelo WhatsApp]
  end

  subgraph entrar["Entrar no app"]
    e1([Abre o app ou o link]) --> e2{"Logada(o)?<br/>middleware"}
    e2 -- não --> e3[Cria conta ou entra<br/>email e senha]
    e3 --> e4{Confirmação de email<br/>ligada?}
    e4 -- sim --> e5[Abre o link do email<br/>/auth/callback]
    e4 -- não --> e6
    e5 --> e6
    e2 -- sim --> e6[Layout procura household_members]
    e6 --> e7{É membro?}
    e7 -- sim --> painel([Painel])
    e7 -- não --> e8{Tem token<br/>de convite?}
    e8 -- não --> e9[(rpc create_household)]
    e8 -- sim --> e10[(rpc accept_invite<br/>token pendente + mesmo email)]
    e9 --> e11{Criou?}
    e10 --> e12{Convite válido?}
    e11 -- sim --> painel
    e12 -- sim --> painel
    e11 -- não --> erro[Mostra erro<br/>continua no Onboarding]
    e12 -- não --> erro
  end

  c6 -. link pelo WhatsApp .-> e1
```

## Renegociação de dívida

```mermaid
flowchart TD
  r1([Dívida em aberto]) --> r2[Registrar renegociação]
  r2 --> r3{À vista, parcelada ou<br/>entrada + parcelas?}
  r3 -- à vista --> r4[Valor final + data<br/>1 parcela]
  r3 -- parcelada --> r5[Valor final + nº de parcelas<br/>+ 1º vencimento]
  r3 -- entrada + parcelas --> r5e[Valor final + valor e data da entrada<br/>+ nº de parcelas + 1º vencimento]
  r5e --> r6
  r4 --> r6[(rpc renegotiate_debt)]
  r5 --> r6
  r6 --> r7{Válido?<br/>existe, não renegociada,<br/>modo, valor e entrada ok}
  r7 -- não --> r8[Mostra erro]
  r7 -- sim --> r9[Cria negociação e parcelas<br/>entrada = parcela 0<br/>última absorve o centavo]
  r9 --> r10[Dívida = renegotiated]
  r10 --> r11[Parcelas entram nas despesas<br/>do mês de vencimento]
  r11 --> r12[Marcar parcela como paga]
  r12 --> r13{Restam parcelas<br/>abertas?}
  r13 -- sim --> r14([Aguarda próximas])
  r13 -- não --> r15([Dívida = paid])
```

### Corrigir enganos numa dívida

Só existe na versão Mermaid por enquanto: o arquivo `.bpmn` da renegociação ainda não tem esta parte.

```mermaid
flowchart TD
  c1([Algo foi registrado errado]) --> c2{O que corrigir?}
  c2 -- credor, descrição ou valor --> c3[Editar no card<br/>parcelas não mudam]
  c3 --> c4[(update debts)]
  c2 -- parcela marcada como paga por engano --> c5[Desmarcar e confirmar]
  c5 --> c6[(paid_at = null)]
  c6 --> c7{Dívida estava quitada?}
  c7 -- sim --> c8[(status = renegotiated)]
  c7 -- não --> c12
  c2 -- renegociação errada --> c9[Desfazer renegociação e confirmar<br/>avisa se havia parcelas pagas]
  c9 --> c10[(delete debt_negotiations<br/>parcelas vão junto, status = open)]
  c10 --> c11[Registrar a renegociação de novo]
  c2 -- dívida não existe --> c13[Remover e confirmar<br/>avisa se havia parcelas pagas]
  c13 --> c14[(delete debts<br/>negociações e parcelas vão junto)]
  c4 --> c12([Painel e totais se atualizam])
  c8 --> c12
  c11 --> c12
  c14 --> c12
```

## Lançamento e resumo mensal

```mermaid
flowchart TD
  l1([Quer lançar receita/despesa]) --> l2{Categoria existe?}
  l2 -- não --> l3[(Cria categoria)]
  l3 --> l4
  l2 -- sim --> l4[Preenche tipo, valor, data,<br/>categoria, descrição e situação<br/>(data futura sugere a pagar)]
  l4 --> l5[(insert transactions<br/>RLS confere membro)]
  l5 --> l6{Gravou?}
  l6 -- não --> l7[Mostra erro]
  l6 -- sim --> l8[GET /api/summary<br/>com o token]
  l8 --> l9[Python lê monthly_cashflow<br/>e categories]
  l9 --> l10[Soma receitas, despesas, parcelas<br/>por mês e por categoria<br/>teto x nº de meses]
  l10 --> l11([Painel mostra o resumo])
```

### Quadro "Hoje" e próximas contas (Painel)

Só existe na versão Mermaid por enquanto.

```mermaid
flowchart TD
  p1([Abre o Painel]) --> p2[(select transactions em aberto,<br/>transactions de hoje e debts com parcelas)]
  p2 --> p3{Vence até hoje?}
  p3 -- "não, é despesa futura" --> p4([Quadro Próximas contas:<br/>7 dias e mais para frente])
  p3 -- sim --> p5[Quadro Hoje: contas e parcelas<br/>de hoje e atrasadas]
  p5 --> p6{Marca a caixinha}
  p6 -- conta --> p7[(payment_status = paid)]
  p6 -- parcela --> p8[(paid_at = hoje<br/>última parcela quita a dívida)]
  p7 --> p9([Fica riscada, com desfazer,<br/>até sair do Painel])
  p8 --> p9
  p1 --> g1[Gastei hoje: com o quê,<br/>valor e categoria opcional]
  g1 --> g2[(insert transactions<br/>despesa paga, data de hoje)]
  g2 --> g3([Soma no total de hoje<br/>e no gráfico])
```

### Editar ou remover um lançamento (lista do Painel)

Só existe na versão Mermaid por enquanto: o arquivo `.bpmn` deste fluxo ainda não tem esta parte.

```mermaid
flowchart TD
  e1([Lançou algo errado]) --> e2[Abre o card do período<br/>e acha a linha na lista]
  e2 --> e3{Editar ou remover?}
  e3 -- editar --> e4[Corrige tipo, valor, data,<br/>categoria ou descrição]
  e4 --> e5{Valor e data válidos?}
  e5 -- não --> e6[Mostra o erro na linha<br/>formulário continua aberto]
  e5 -- sim --> e7[(update transactions<br/>RLS confere membro)]
  e3 -- remover --> e8{Confirma a pergunta<br/>Remover...?}
  e8 -- não --> e2
  e8 -- sim --> e9[(delete transactions<br/>RLS confere membro)]
  e7 --> e10([Recarrega cards, gráfico e lista])
  e9 --> e10
```

### Definir teto mensal (tela Categorias)

```mermaid
flowchart TD
  t1([Quer limitar os gastos<br/>de uma categoria]) --> t2[Abre Categorias e digita o teto<br/>vazio = sem teto]
  t2 --> t3{Valor válido e<br/>categoria de despesa?}
  t3 -- não --> t4[Mostra erro]
  t3 -- sim --> t5[(update categories.monthly_budget)]
  t5 --> t6(["Teto salvo. O Painel compara<br/>gasto x teto x nº de meses"])
```

## Metas do ano (tela Metas)

Só existe na versão Mermaid por enquanto (sem arquivo `.bpmn`).

```mermaid
flowchart TD
  m1([Quer acompanhar um objetivo do ano]) --> m2[Escolhe o ano e preenche: nome, tipo,<br/>valor alvo e prazo opcionais, observações]
  m2 --> m3{Dados válidos?}
  m3 -- não --> m4[Mostra o erro no formulário]
  m3 -- sim --> m5[(insert goals<br/>RLS confere membro)]
  m5 --> m6[Card da meta com anel de progresso]
  m6 --> m7[De tempos em tempos informa<br/>quanto já juntou]
  m7 --> m8[(update goals.current_amount)]
  m8 --> m9{Chegou ao alvo?}
  m9 -- não --> m6
  m9 -- sim --> m10[Sugere concluir]
  m10 --> m11[(update goals.status = done)]
  m6 -. desistir .-> m12[(status = dropped<br/>sai do placar)]
  m11 --> m13([Placar do ano: concluídas / total])
  m12 --> m13
```

## Mesada (tela Mesadas)

A sobra de um mês não passa para o próximo. Pausar a mesada tira ela do campo "Saiu da mesada de".

```mermaid
flowchart TD
  m1([Define as mesadas]) --> m2[(allowances:<br/>valor mensal por pessoa)]
  m2 --> m3[Lança gasto marcando<br/>de quem é a mesada]
  m3 --> m4[(transactions com allowance_id)]
  m4 --> m5[Saldo = mesada − gastos do mês]
  m5 --> m6{Negativo?}
  m6 -- não --> m7([Mostra saldo restante])
  m6 -- sim --> m8([Alerta: mesada estourada])
```

Regra: o **gasto** feito com a mesada entra nas despesas do mês; a **mesada em si** não entra,
para o dinheiro não ser contado duas vezes.
