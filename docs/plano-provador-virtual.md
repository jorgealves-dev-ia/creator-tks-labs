# Plano · Provador virtual e personagem por imagem

> Pedido do dono em 18/12/2026, depois de a Soraia não conseguir vestir um baby doll no TKS — e de o ChatGPT
> conseguir, com o mesmo produto. A primeira versão deste plano e do código é do **Codex** (OpenAI), no mesmo dia, a
> pedido do dono; a cota dele acabou no meio. O **Claude Code** reescreveu o plano com o diagnóstico medido no banco,
> corrigiu dois defeitos do caminho de sempre e separou a entrega pelo que pode e pelo que não pode gastar.

## 0. Status

| parte | o quê | estado |
|---|---|---|
| **P1** | as duas correções do pedido de sempre: a frase de adulta não some mais com a personagem ligada; o card de Character Sheet não pede o rosto quando o estilo o esconde | ✅ provada a 0 ⚡ (§4). Só texto do pedido: **em produção desde `ed4719e`** |
| **P2** | criar personagem **por foto** (nome, @, gênero e uma imagem) como o caminho padrão do assistente; a ficha completa a um clique | 🟡 escrita (Codex), provada fora do navegador e **na tela em 18/12** (o passo 1 de 2, com «Usar foto · 0 ⚡» marcado); o passo da foto não foi aberto, porque «Continuar» já cria a personagem na conta. **✅ Em produção com a P3** |
| **P3** | o **Modo de criação** no Ajustes do Gerar Imagem — «Provador virtual comercial» e «Catálogo sem modelo» —, a prévia do pedido para a conta dona e o motivo técnico da recusa | 🟡 escrita (Codex), provada fora do navegador e **na tela em 18/12**, no fluxo da Soraia: Produto 1 · Personagem 2, a prévia a 0 ⚡ sem nenhum «face» pedido, e a volta ao Padrão restaurando o estilo. **Mexe na rota que manda a imagem ao provedor pago** (`canvas-generate.ts`): pela regra 8, só fecha com a tela **e o clique pago do dono** (§5). **✅ Fechada em 18/12: o clique gerou, sem texto, a 75 ⚡ conferidos no banco** |
| **P4** | as fases da personagem — cabelo, gravidez, idade — como versões | ⬜ desenho (§6), sem código |
| **P5** | a imagem certa para cada plano (a de corpo no sem rosto, a de rosto no close) | ⬜ desenho (§6), sem código |
| **P6** | elenco: mais de uma personagem na mesma imagem | ⬜ desenho (§6), sem código |

## 1. O pedido, nas palavras do dono

- «A jornada de criação de nova personagem que nós temos atualmente está pedindo muita coisa […] seria basicamente o
  nome, o arroba, o sexo, o gênero […] No mais é trabalhar com a imagem, a folha de personagem do character sheet com
  várias versões.»
- «Poucos comandos simples, configurações básicas […] É como se a gente estivesse utilizando o próprio modelo
  diretamente.» E: **«Não é para inventar.»**
- O alvo de longo prazo: uma identidade fixa que aceita mudança — cor do cabelo, gravidez, envelhecer — sem perder o
  rosto e as expressões; e storyboard ou novela com uma ou várias personagens, com poucas palavras, guiados pelas
  imagens da ficha.

## 2. O diagnóstico — medido no banco, 18/12/2026

As 22 gerações de imagem do dia, das 11h às 18h, estão em
`scratchpad\evidencias\provador-virtual\geracoes-18-12-banco.md`. O resumo:

| | pedia «match the face» | não pedia |
|---|---|---|
| **Nano Banana (Pro e 2)** | **6 de 6 recusadas** | **4 de 4 geradas** |
| tamanho do pedido | 853 a 3.547 caracteres | 612 a 2.683 caracteres |

1. **O tamanho do pedido não é a causa.** O Codex apontou os 2.857 caracteres; o pedido de 853 também foi recusado, e
   o de 2.683 passou. O que separa passar de recusar, nos dois Nano Banana, é **pedir ao modelo que copie com precisão
   o rosto de uma pessoa realista** numa foto com esta peça.
2. **O Muse recusa esta peça em qualquer forma** — até sem pessoa e sem pedir rosto. É do fornecedor; trocar de modelo
   é escolha da pessoa, nunca automática (decisão do dono, 18/12).
3. **Três contradições do nosso lado**, achadas pelo Codex e conferidas no código:
   - **a frase de adulta sumia** quando uma personagem era ligada: ela morava dentro da frase do corpo, e com a ficha
     ligada o estilo não descreve o corpo (14:23 → 14:24: o mesmo pedido, mais a ficha; saiu «The person is an
     adult», entrou «match the face») — **corrigida na P1**;
   - **o card de Character Sheet pedia o rosto** até em estilo que esconde o rosto; a menção `@` já não pedia
     (`hiddenFaceAnchor`, 15/12) — **corrigida na P1**;
   - **o Provador de hoje é foto de terceiro com um espelho atrás**, não a selfie no espelho com o celular que o dono
     quer — **o Modo de criação traz a selfie (P3)**, e o Provador fica como está.
4. **O que funcionou (16:52, 75 ⚡):** o produto em «Outras fotos», a Soraia como **Input de Imagem** (sem card de
   ficha, logo sem «match the face»), o texto do dono e o estilo Comercial. O Modo de criação empacota esse caminho.
5. **O que não fazemos:** nenhuma palavra para enganar o filtro do fornecedor (decisão do dono, 18/12). «Adulta» é
   verdade; o celular cobrindo o rosto é um formato de conteúdo que já existe no mercado e na casa (os estilos sem
   rosto); copiar só a peça, e nunca a modelo do vendedor, é o certo de qualquer jeito.
   «Personagem virtual» só é verdade porque a casa só aceita personagem sintética (invariante 7) — o assistente pede
   «uma só personagem virtual», e essa é a trava.

## 3. O que o Codex fez, e o que mudou depois

**Do Codex (aprovado pelo dono: «Maravilha… inclusive a opção de provador virtual comercial e tudo mais»):**

- `lib/styles/commercial-mode.ts` — o planejador de papéis: no provador, o produto é o produto e a imagem solta é a
  identidade; recusa antes da tradução o que não fecha (sem produto, sem identidade, catálogo com pessoa, conflito).
- `lib/styles/compose-commercial.ts` — a receita `commercial-1`, curta: *uma modelo virtual adulta numa selfie de
  provador, de frente; um celular cobre o rosto inteiro; a peça inteira*; a identidade só para *corpo, proporções,
  pele e cabelo*; *copie só o produto, nunca a modelo nem o layout do vendedor*; *uma foto só*.
- O **Modo de criação** em Ajustes (Padrão do canvas · Provador virtual comercial · Catálogo sem modelo): com um modo
  ligado, o estilo e os ajustes ficam em pausa, o botão espera o que falta, e a **prévia do pedido** aparece — o texto
  inteiro só para a conta dona, sem tradução e sem gasto (`app/studio/preview-commercial-prompt.ts`).
- `lib/generation/image-failure-reason.ts` — o motivo técnico da falha (recusa, bloqueio, sem imagem, tempo esgotado,
  falha do fornecedor), dito na tela.
- A personagem **por foto** no assistente (`photo-identity-step.tsx`, `upload-character-image.ts`): uma imagem vira a
  folha, a idade é opcional, o traje padrão vira a compressão esportiva opaca (nunca o biquíni), e «Salvar v1» fecha.
- «Copiar» a menção fixada `@soraia@v2` no seletor de versões.

**Do Claude Code, em 18/12:**

- **P1** (as duas correções, §4) — o caminho de sempre, que o Codex tinha achado e deixado de lado.
- Na receita do provador comercial, **«presented in a neutral, professional way»** — as palavras do próprio pedido do
  dono que passou («apresentação neutra e profissional da roupa»). O pedido de um produto e uma foto foi de 723 para
  765 caracteres.
- **O caminho por foto virou o padrão do assistente**, e o primeiro botão («Usar foto · 0 ⚡», depois «Ficha
  completa»). O Codex o tinha deixado atrás da ficha completa; o dono pediu o contrário.
- Os quatro testes do Codex saíram do repositório para o `scratchpad` (regra da casa), e o lint deixou de ler a pasta
  `.tmp/` — a pasta de rascunho da máquina.

## 4. As provas — tudo a 0 ⚡, sem rede

**P1, o retrato dos pedidos** (`scratchpad\harness\provador-virtual\digest-provador.ts` e `comparar-digest.mjs`):
`buildCanvasPrompt` puro, rodado com o HEAD `ef35933` e com o código novo — 3 personagens × 12 conjuntos de
referência × 55 estilos × 2 textos = **3.960 pedidos**.

| resultado | pedidos |
|---|---|
| idênticos byte a byte | 996 |
| só a frase de adulta voltou | 2.676 |
| só o card da ficha sem rosto | 64 |
| os dois | 224 |
| **sem explicação** | **0** |
| I1 · todo estilo com corpo em cena diz «The person is an adult» | 3.600 de 3.600 |
| I2 · o card da ficha pede o rosto só com o rosto em cena | 880 de 880 |

O mesmo resultado na **primeira entrega sozinha** (o HEAD mais só os cinco arquivos da P1, montado numa cópia
separada do git) — typecheck e lint verdes nela. **Quatro mutantes, os quatro vermelhos:** o card sem rosto sempre
(I2 288/880), a frase de adulta no lugar errado (I1 700/3.600), sem a frase (I1 700/3.600), sem o rosto escondido
(I2 592/880). Evidência: `scratchpad\evidencias\provador-virtual\`.

**P2 e P3, os testes do Codex** (`scratchpad\harness\provador-virtual\codex\`, rodados da raiz do repositório):
falhas de imagem 20 de 20; o pedido comercial com 14 montagens inválidas paradas antes do provedor, 8 entregas
simuladas com o preço do catálogo e uma chamada cada, 24 pedidos antigos iguais, 765 caracteres para um produto e uma
foto; a personagem por foto 21 de 21; o bloco, 5 de 5 (os pedidos de sempre iguais ao HEAD, a prévia só para a dona,
nada sai sozinho). **Falta, das duas: a tela.**

## 5. O clique do dono — P3 (R1)

- **Onde:** `localhost:5599`, antes do commit (regra 8: a rota do provedor mudou), logado como o dono.
- **O quê:** um Gerar Imagem no modo **Provador virtual comercial** — o Produto com as fotos do baby doll, a Soraia
  num **Input de Imagem** (a foto de corpo inteiro de roupa neutra), Nano Banana 2, 2K, quantidade 1. Texto opcional.
- **Pior caso: 75 ⚡** — o preço do botão, uma submissão, nenhuma retentativa automática; a recusa sai a 0 ⚡ (medido
  em 18/12). **Se o botão mostrar outro número, o clique não acontece.** (No Nano Banana Pro, 2K, seriam 100 ⚡.)
- **Depois:** conferir no banco a geração (`params.commercial = 'provador_virtual'`, `receita.versao =
  'commercial-1'`), o débito de 75 ⚡ e a imagem no Storage. Gerou: a P3 fecha e vai para produção. Recusou: o motivo
  aparece na tela, e voltamos ao §2 com uma linha a mais.

**O clique, 18/12/2026, 22:28 — ✅ gerou, sem nenhuma palavra.** O dono desligou o fio do Input de Prompt: só o
Produto e a foto da Soraia, Nano Banana 2, 2K. Veredito dele: *«saiu com resultado satisfatório… até melhor que o
primeiro… mostrou mais ali o corpo inteiro dela, inclusive até os pés»*. No banco: `params.commercial =
'provador_virtual'`, `receita.versao = 'commercial-1'`, pedido de **765 caracteres**, **um** lançamento de **−75**
ligado à geração (custo real 57 centavos), imagem de 1856 × 2304 no Storage. Logo depois, o mesmo pedido no **Muse**:
recusado pelo fornecedor, **0 ⚡, nenhum lançamento** — o Muse fica no catálogo para outras imagens (palavra do dono).

## 6. O longo prazo — a máquina simples (desenho, sem código)

**O princípio, dito pelo dono e confirmado pelos números:** a identidade é a **imagem**; a versão é a **fase**; o
texto é curto e diz o **papel** de cada imagem; o modelo faz o resto.

1. **A personagem é a imagem (P2).** A ficha completa continua para quem quiser, mas não é a porta de entrada.
2. **As fases são versões (P4).** Mudar o cabelo, engravidar, envelhecer = uma versão nova a partir da anterior, com
   a imagem nova; a antiga fica congelada — as versões já são append-only, e a menção `@soraia@v2` já fixa uma. O
   Storyboard cita a versão de cada cena. O que falta é o gesto «nova fase a partir desta» na tela.
3. **A imagem certa para cada plano (P5).** Hoje vai sempre a folha completa. Uma versão com três imagens — rosto,
   corpo de roupa neutra, provador —, como o Codex sugeriu, e o plano escolhe: sem rosto leva a de corpo; close leva a
   de rosto. É o mesmo achado do §2 visto do outro lado: pedir o rosto só quando ele aparece.
4. **Elenco (P6).** Hoje uma personagem por geração. Mais de uma exige dizer qual imagem é de quem e caber no teto
   de referências de cada modelo — desenhar antes de abrir.
5. **O pedido curto.** O modo comercial é o primeiro pedido curto por desenho (765 caracteres); os estilos seguem com
   receitas de 2 a 3 mil. **Encurtar os outros só com medição** — o §2 mostra que o tamanho não é a causa, então
   cortar texto não é a primeira alavanca; tirar contradição é.

## 7. Perguntas ao dono

1. ~~A P1 vai para produção agora?~~ Foi, em 18/12 (`ed4719e`).
2. ~~O navegador para a tela da P2 e da P3.~~ Feito em 18/12 — `scratchpad\evidencias\provador-virtual\tela-p2-p3-localhost.md`.
3. ~~O clique da P3 (§5).~~ Gerou, em 18/12, sem nenhuma palavra (§5).
4. Mais adiante: **um provador só?** Hoje há o estilo Provador (foto de terceiro) e o modo Provador virtual
   comercial (a selfie). Unificar ou manter os dois é decisão dele, depois de usar os dois.
