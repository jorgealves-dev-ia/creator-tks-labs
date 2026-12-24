# P6.1 — Identidade do produto

> Implementada em `0a77ea6` com P6 a P6.4. Veja a [sequência de uso](guia-de-geracao.md).

Aprovada em 19/12/2026. Continuação da [P6](plano-provador-p6.md). Prioridade do provador para o GPT Image 2 via fal. Sem troca automática de modelo, leitura automática, nova tarifa ou alteração de banco. Testes pagos exclusivamente pelo dono.

## Evidência anterior à mudança

Jorge usou @soraiajully, duas fotos e GPT Image 2 alta 1K. Relatou uma recusa sem texto de produto, uma geração com o nome manual e outra após a leitura, com nome e descrição no card. Na última, a P6 ainda priorizava a descrição. A tela mostrou 1 preenchido e 1 preservado. Não dá para atribuir a aprovação ao nome nem concluir que duas leituras independentes geraram texto igual. A frente mostra os dois pés apoiados, o reflexo levanta um calcanhar. Tratar geometria depois, em trabalho separado.

## Etapas em ordem

1. **P6.1a · Identificação.** Separar Nome comercial e Descrição visual, com os lados das fotos como dados explícitos. Reusar campos do card sem exigir preenchimento. Distinguir vazio, nome, descrição e ambos.
2. **P6.1b · Leitura.** Conferir quais fotos chegam ao leitor. Pedir tipo de peça, cor, corte, material aparente, acabamento e detalhes visíveis. Evitar inferências sobre público, tamanho, uso ou vistas ocultas. Explicitar o alcance da leitura e preservar os campos preenchidos.
3. **P6.1c · Compilação.** No provador combinar nome e descrição complementares uma vez por grupo. Aproveitar a leitura em inglês quando válida. Reutilizar o tradutor existente, sem misturar textos de produtos distintos. Manter catálogo, vídeo e demais estilos.
4. **P6.1d · Interface.** Mostrar um resumo compacto e revisão opcional com termos e campos. Nenhuma remoção automática. Distinguir a sugestão editorial da recusa do provedor.
5. **P6.1e · Provas.** Testes locais de combinação, campos preservados, prévia, grupos, avisos e regressão P6. Depois, Jorge confere a prévia e decide se gera uma imagem no GPT Image 2. Conferir o preço no botão antes de cada clique. Referência atual de até 165 ⚡ em alta 1K e 4 ⚡ para uma leitura opcional, até 169 ⚡ no conjunto. Avaliar peça, identidade e reflexo separadamente.

## Situação · 19/12/2026

P6.1a–d implementadas localmente. P6.1e com primeiro teste real do dono. Card limpo, dois campos preenchidos na leitura v3 e geração entregue por GPT Image 2. A divergência de pés e celular no reflexo motivou a [P6.2](plano-provador-p62.md).

- O card distingue quatro estados e informa a vista da primeira foto quando há várias e algum campo vazio. O leitor recebe somente a primeira foto na ordem de inclusão. Os lados marcados seguem para o gerador. O contrato v3 orienta novas leituras de todos os cards de produto, com as mesmas três chaves da v2. Não reprocessa o que já está preenchido.
- Exclusivamente no provador, o nome complementar entra no lote de tradução como `name.N` e acompanha a descrição do líder de cada grupo. O reaproveitamento de inglês da leitura continua sujeito às verificações anteriores. Se antes só havia inglês em cache, um nome adicional pode exigir tradução na geração. Não há nova leitura automática. O preço do botão não mudou.
- Evitar repetição literal por palavras, ignorando caixa, pontuação e espaços, em PT e EN. Sinônimos e conflitos semânticos ainda exigem revisão humana. A prévia sem cobrança pode exibir trechos pendentes em PT. O inspetor mostra o nome complementar e a descrição.
- `node scripts/teste-provador-p6.mjs` passou em 35/35, incluindo 10 casos da P6.1. Typecheck, lint e mapa passaram. Sem validação visual autenticada da nova interface nem chamadas pagas. Para testar a combinação, aproveitar o card atual. Para avaliar a leitura v3 separadamente, usar um novo card com os campos vazios e conferir a primeira foto. Não apagar a referência anterior.
