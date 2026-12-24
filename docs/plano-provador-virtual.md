# Plano · Provador virtual e personagem por imagem

> Pedido do dono em 18/12/2026, depois de a Soraia não conseguir vestir um baby doll no TKS — e de o ChatGPT
> conseguir, com o mesmo produto. A primeira versão deste plano e do código é do **Codex** (OpenAI), no mesmo dia, a
> pedido do dono; a cota dele acabou no meio. O **Claude Code** reescreveu o plano com o diagnóstico medido no banco,
> corrigiu dois defeitos do caminho de sempre e separou a entrega pelo que pode e pelo que não pode gastar.

## 0. Status

A [P6 implementada](plano-provador-p6.md) é a direção comercial, seguida por P6.1 a P6.5. O rótulo P6 para elenco na proposta original identifica outra ideia, ainda sem código. [Fluxo atual](guia-de-geracao.md).

| parte | o quê | estado |
|---|---|---|
| **P1** | as duas correções do pedido de sempre: a frase de adulta não some mais com a personagem ligada; o card de Character Sheet não pede o rosto quando o estilo o esconde | ✅ provada a 0 ⚡ (§4). Só texto do pedido: **em produção desde `ed4719e`** |
| **P2** | criar personagem **por foto** (nome, @, gênero e uma imagem) como o caminho padrão do assistente; a ficha completa a um clique | ✅ em produção, escrita (Codex), provada fora do navegador e **na tela em 18/12** (o passo 1 de 2, com «Usar foto · 0 ⚡» marcado); o passo da foto não foi aberto, porque «Continuar» já cria a personagem na conta. **✅ Em produção com a P3** |
| **P3** | o **Modo de criação** no Ajustes do Gerar Imagem — «Provador virtual comercial» e «Catálogo sem modelo» —, a prévia do pedido para a conta dona e o motivo técnico da recusa | 🟡 escrita (Codex), provada fora do navegador e **na tela em 18/12**, no fluxo da Soraia: Produto 1 · Personagem 2, a prévia a 0 ⚡ sem nenhum «face» pedido, e a volta ao Padrão restaurando o estilo. **Mexe na rota que manda a imagem ao provedor pago** (`canvas-generate.ts`): pela regra 8, só fecha com a tela **e o clique pago do dono** (§5). **✅ Fechada em 18/12: o clique gerou, sem texto, a 75 ⚡ conferidos no banco** |
| **P4** | as fases da personagem — cabelo, gravidez, idade — como versões | ⬜ desenho (§6), sem código |
| **P5** | a imagem certa para cada plano: a personagem guarda rosto, corpo e costas, e o sistema escolhe qual mandar | ✅ **plano aprovado em 18/12 (§8), com os visuais dentro** — **✅ P5 FECHADA em 19/12** — P5a (os visuais na ficha e a trava) · P5b (a escolha) · P5c (as telas) · P5d (o clique do dono, no GPT Image 2: a foto de corpo da Cereja foi, a imagem saiu, −165 ⚡) |
| **P6 original, proposta** | elenco: mais de uma personagem na mesma imagem | ⬜ desenho (§6), sem código |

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

## 8. P5 — a imagem certa para cada plano, com os visuais *(✅ aprovado em 18/12/2026)*

**O pedido do dono:** a Soraia tem 12 folhas e 22 fotos individuais (rosto em três ângulos, corpo de frente, de
lado e de costas, visuais de maquiagem e cabelo — `ID Visual\Character Sheets\03-folhas-de-referencia\lote-base_v01`),
e o caminho por foto só aceita uma. *«Não sei se seria viável a gente fazer o upload dessas fichas todas, para a
gente poder ter mais opções de trabalhar ali a questão da consistência dela.»*

**A aprovação, nas palavras dele:** *«Aprovo o plano, só que com um ajuste no item 3. Os visuais lá, cereja, cobre,
rosado, cabelo preso ou solto, eles têm que entrar já.»* As outras três recomendações foram aprovadas como estavam
(§8.7).

**A ideia em uma frase:** guardar mais imagens, sim; mandar todas em toda geração, não. O guia que veio com as folhas
diz *comece por uma foto individual*, para o modelo não copiar a grade nem pôr várias pessoas na cena, e o §2 mostrou
que a recusa veio de **pedir o rosto quando ele não aparece**. A personagem guarda poucas imagens com papel — e os
visuais dela —, e o sistema manda **uma** por plano.

### 8.1 O que o código faz hoje (lido em 18/12)

- **A ficha já tem as vagas da base.** `imagens_canonicas` guarda 8: folha completa (vertical e horizontal),
  **Frente**, 3/4, Perfil, **Costas**, Expressões e Paleta (`src/lib/character-sheet/dictionary.ts`). Pela receita da
  geração canônica, **Frente** e **Costas** já são *«a single full-body view of one person»*, com os pés à vista
  (`src/lib/prompt/canonical.ts`). Para a base, nenhuma vaga nova.
- **Para os visuais, não há lugar.** São um bloco novo na ficha (§8.2).
- **Só a folha completa chega à geração.** Um ponto no servidor — `folhaAssetId: sheet.imagens_canonicas.folha_completa`
  em `resolveCharacter` (`src/lib/generation/canvas-generate.ts`) — e o espelho dele na tela (`anchorFolha` em
  `generator-node.tsx`, `use-commercial-anchor.ts`). As outras vagas nunca saem da ficha.
- **A trava das imagens congeladas só olha `imagens_canonicas`.** `reject_canonical_entity_image_delete`
  (`supabase/migrations/20260807170000_entity_versions.sql`) impede apagar imagem citada por versão salva, lendo
  esse objeto como `papel → id`. Uma imagem de visual, num bloco à parte, **ficaria sem proteção** — por isso a P5a
  tem migration.
- **O que já sabe dizer se o rosto aparece:** o Modo de criação (provador e catálogo), o estilo com `showsFace`
  falso, e a foto de costas (`seenFromBehind`) — a mesma conta do `hidesFace` da P1.
- **No banco hoje:** das 10 versões de personagem, só a `@marina` v2 tem uma vaga de vista preenchida (Frente, sem
  folha). A Soraia ainda não é personagem do TKS.
- **Nome que já existe:** em Ajustes, «Visual» é o tipo de imagem (Fotorrealista…). O novo se chama **«Visual da
  personagem»**, para não confundir.

### 8.2 Os visuais na ficha

- **Um bloco novo, `visuais`**, na ficha de cada versão: uma lista curta, cada item com **nome** (o dono escreve:
  «Cereja», «Cobre com pérolas», «Rosado», «Cabelo preso»…), uma **chave** derivada do nome e congelada, a imagem de
  **Rosto** (obrigatória) e a de **Corpo** (opcional). No JSON da versão, sem coluna nova; o schema da ficha ganha o
  bloco com padrão vazio, e toda ficha antiga lê como «sem visuais».
- **Congelado com a versão** (invariante 9): o visual mora na versão; um visual novo é uma versão nova. A `@` resolve
  sempre a versão congelada, e o visual dela junto.
- **Protegido como as vagas:** a migration da P5a estende `reject_canonical_entity_image_delete` para ler também
  `sheet -> 'visuais'`, com uma trava em `supabase/travas/` (apagar imagem de visual de uma versão salva → recusado;
  do rascunho → permitido).
- **Nunca entra texto do visual no pedido:** o visual é imagem. O nome é para a tela; o modelo recebe a foto.

**Para a Soraia** (os arquivos de `vistas-individuais`):

| visual | Rosto | Corpo |
|---|---|---|
| Cereja | `solto-cereja_v01.png` | `solto-corpo_v01.png` |
| Cobre com pérolas | `cobre-em-fala_v01.png` | — |
| Rosado | `solto-diurno_v01.png` | — |
| Cabelo preso | `preso-cereja_v01.png` | — |

### 8.3 A regra — uma imagem por plano, nunca uma pilha

Uma função pura, `identityImageFor(ficha, plano, visual)`, usada **pelo servidor e pela tela**, para a faixa do
bloco e o pedido nunca discordarem:

| o plano | sem visual (a base) | com um visual escolhido |
|---|---|---|
| **o rosto aparece** | a **folha completa** *(é o de hoje: nada muda)* | o **Rosto do visual** |
| **sem rosto** (provador, catálogo, estilo sem rosto) | **Frente**; vazia, a folha com a frase sem rosto da P1 | o **Corpo do visual**; sem ele, a **Frente da base** — e a tela avisa: *«Este visual não tem foto de corpo: vai o corpo da base.»* |
| **de costas** | **Costas**; depois Frente; depois a folha | as **Costas da base** (o visual não tem costas) |

- **Uma só, de propósito** (§8.7-1).
- **O papel vai dito no pedido, curto:** a de corpo e a de costas levam a frase da P1 — *cabelo, proporções e pele, para
  as partes em quadro* —, nunca «o rosto, com precisão».
- ~~**De costas com a vaga Costas preenchida**, a trava que hoje recusa «de costas sem foto das costas» encontra a foto
  na ficha.~~ **Corrigido na P5b (19/12):** essa trava pede as costas **do produto** (`outfitOf(...).backs`), e a
  foto de costas da personagem, de roupa neutra, não diz como a peça é atrás. A trava fica como está; a vaga Costas
  serve à imagem 1, não a ela.
- **O card de Character Sheet não muda** (§8.7-4): ele manda a imagem escolhida nele.
- **O navegador manda a chave do visual, nunca a imagem** (como o Estilo): o servidor lê o visual na versão congelada,
  e chave desconhecida é recusada **antes do saldo**, sem gravar nada.
- **Auditoria:** a geração grava `structure.identidade_imagem` (`folha_completa` · `turnaround_frente` ·
  `turnaround_costas` · `visual.rosto` · `visual.corpo`) e `structure.visual` (a chave), ao lado da versão.

### 8.4 Onde a pessoa põe e escolhe

- **No passo da foto (P5c):** **Rosto** (obrigatório → folha completa) · **Corpo de frente** (opcional → Frente) ·
  **Costas** (opcional → Costas), e abaixo **«+ Visual»** — nome, Rosto, Corpo (opcional) —, quantos quiser. Os mesmos
  0 ⚡ e o mesmo «Salvar como v1». Uma frase só: *«O rosto vai quando ele aparece; o corpo, quando não.»*
- **Na ficha completa (P5c):** a coluna de imagens canônicas ganha a seção **Visuais** — ver, juntar, trocar; salvar
  é uma versão nova, como tudo.
- **No Gerar Imagem (P5c):** com uma `@` que tem visuais, Ajustes mostra **«Visual da personagem»**: *Base* ·
  *Cereja* · *Cobre com pérolas* · … — vale também no Provador virtual comercial. A faixa do bloco mostra a imagem que
  vai, com o nome do visual.

### 8.5 As fases

| fase | entrega | dinheiro | prova |
|---|---|---|---|
| **P5a ✅ 19/12** | o bloco `visuais` no schema da ficha; a **migration** que estende a trava das imagens congeladas | não | banco de ensaio verde → ritual do `db:push` → a trava nova em `supabase/travas/` (recusa e exceção do rascunho) |
| **P5b ✅ 19/12** | `identityImageFor`; o servidor e a tela usando ela; a chave do visual no pedido; a auditoria | não cobra diferente — o preço é o do catálogo —, **mas muda a imagem que vai ao fornecedor pago** | a régua de pedidos da P1 (`digest-provador.ts`) com personagens de 1 a 3 vagas e de 0 a 2 visuais: **sem visual e rosto em quadro = idêntico ao HEAD**; o resto muda só a imagem e a frase; mutantes vermelhos |
| **P5c ✅ 19/12** | o passo da foto, a seção Visuais na ficha e o «Visual da personagem» no Gerar Imagem | não | teste do Codex (`check-photo-identity`) estendido; tela em `localhost:5599` |
| **P5d ✅ 19/12** | **o clique do dono** — fecha a P5b, que mexe na rota do provedor (regra 8, como a P3) | sim | §8.10 |

**O clique (R1):** a Soraia criada pelo passo da foto com a base e os quatro visuais; um Gerar Imagem no **Provador
virtual comercial** com o Produto do baby doll, **`@soraiajully`** e o visual **Cereja** — sem Input de Imagem, sem
texto —, Nano Banana 2, 2K, quantidade 1. **Pior caso: 75 ⚡**, uma submissão, sem retentativa automática; recusa a
0 ⚡. Depois: `structure.identidade_imagem = 'visual.corpo'`, `structure.visual = 'cereja'`, um lançamento de −75, a
imagem no Storage. **Se o botão mostrar outro número, o clique não acontece.**

### 8.6 O que fica de fora, de propósito

- **O vídeo** — o Gerar Vídeo recebe imagem pronta; a P5 é do Gerar Imagem.
- **O Roteiro e a Máquina escolhendo o visual por cena** — depois, quando o visual estiver provado no bloco.
- **Mais de uma personagem** — é a P6.
- **Close de rosto** — não há hoje um enquadramento «close» no Gerar Imagem para ler; o rosto em quadro leva a folha (ou
  o Rosto do visual), como sempre.

### 8.7 As respostas do dono (18/12/2026)

1. **Com o rosto em quadro, uma imagem.** A folha (ou o Rosto do visual), como hoje. Juntar rosto e corpo entra só
   depois, medido. *(recomendação aprovada)*
2. **Os nomes na tela:** Rosto · Corpo de frente · Costas, nas vagas que já existem. *(aprovada)*
3. **Os visuais entram já** — *ajuste do dono*; o desenho está nos §8.2 a §8.4.
4. **O card de Character Sheet continua mandando o que se escolheu nele.** *(aprovada)*

### 8.8 P5a — fechada em 19/12/2026, 0 ⚡

- **O schema:** `visuais` em `src/lib/character-sheet/schema.ts` — `{ chave, nome, rosto, corpo }`, até 12, chave
  única. **A leitura perdoa** como o resto da ficha: item ilegível, chave repetida ou além do teto fica de fora, em vez
  de a ficha inteira falhar (o `parseSheet` devolveria uma ficha **vazia**). 8 de 8 casos
  (`scratchpad\harness\provador-virtual\p5a-schema.ts`).
- **A migration** `20261219015150_visuais_congelados` troca só o corpo de `reject_canonical_entity_image_delete`,
  depois de conferir que o gatilho está lá. **Banco de ensaio:** 47 migrations, 0 falhas; a trava 5 de 5; sem a
  migration, o arquivo se recusa a testar; o mutante (a função de antes) reprova 3 de 5
  (`scratchpad\evidencias\provador-virtual\ensaio-p5a.md`).
- **Produção, pelo ritual:** antes — 10 versões, 6 vínculos, a função com o md5 da do repositório
  (`37597491…`, ninguém a mexeu à mão); o ensaio do `db:push` listou só esta; aplicada; depois — os mesmos 10 e
  6, a função lê visuais, 47 migrations. **A trava em produção: 5 de 5**
  (`scratchpad\evidencias\provador-virtual\trava-p5a-producao.log`), e nenhuma linha de teste ficou.
- **Próximo: a P5b** — `identityImageFor` e o servidor e a tela usando ela.

### 8.9 P5b e P5c — prontas no disco em 19/12/2026, esperando o clique do dono (P5d)

- **P5b, a escolha:** `identityImageFor` e `identityShot` em `src/lib/generation/identity-image.ts`; o servidor
  escolhe uma vez, em `requestCharacter`, para a geração e a prévia; a tela usa a mesma função na faixa, na vaga
  reservada (`sheetAnchorSlots`) e no fio (`flow-canvas`); `visual` no pedido, recusado antes do saldo se a versão
  não o tem. **O compilador não mudou** (`git diff src/lib/prompt src/lib/styles` vazio).
- **A régua** (`scratchpad\harness\provador-virtual\prova-p5b.ts`): 24 fichas (0 a 3 vagas × 0 a 2 visuais) × todos os
  estilos × 4 conjuntos de fotos × o provador = **5.928 casos, 0 falhas**: sem visual e rosto em quadro, o pedido é o
  de antes byte a byte; a imagem 1 é a da tabela, por um oráculo escrito à parte; nunca mais de uma imagem dela; sem
  rosto, nenhuma frase pede o rosto; com imagem antes e depois, muda a imagem e nenhuma palavra; a tela concorda. **5
  de 5 mutantes reprovados** (`evidencias\provador-virtual\prova-p5b.md`; as duas rodadas vermelhas guardadas ao lado).
- **P5c, as telas:** o passo da foto com Rosto, Corpo de frente, Costas e os visuais; a seção Visuais na ficha
  completa; «Visual da personagem» em Ajustes. Os testes do Codex estendidos: o passo da foto **32 de 32**; o bloco,
  com os visuais (corpo da base, corpo e rosto do visual, chave velha que nunca chega ao servidor, a folha de sempre).
- **Tela conferida em 19/12, a 0 ⚡** (`evidencias\provador-virtual\tela-p5c-localhost.md`): Ajustes abre, sem
  «Visual da personagem» quando não há visual; a seção Visuais na ficha completa, com o formulário e o Cancelar; banco
  sem nenhuma linha nova. **A @soraiajully já existe como rascunho** (18/12, 22:36), sem imagem: o clique da P5d
  usa ela, pela ficha completa, em vez de criar outra.
- ~~Falta: o clique do dono~~ — **feito, §8.10.**

### 8.10 P5d — o clique do dono, 19/12/2026 · ✅ a P5 fecha

**No Nano Banana, 00:43–00:58:** com a P5 no lugar, o pedido saiu como o plano manda — **uma** imagem da Soraia, a foto
de corpo do visual Cereja (`identidade_imagem = visual.corpo`), nenhuma frase pedindo o rosto — e os dois Nano Banana
recusaram **12 de 12**, a 0 ⚡. A escolha funcionou; o Google é que não desenha esta peça com uma pessoa.

**No GPT Image 2 pela fal, alta, 1K, 9:16, 01:24–01:39** (`docs/plano-catalogo-aberto.md` §11): **9 cliques, 5
gerados e 4 recusados**. Dois dos gerados são da P5 pura — `@soraiajully` com o visual Cereja, a foto de corpo como
imagem 1, versão congelada (`sheet_source = version`) — às 01:35:55 e 01:39:56. **5 lançamentos de −165, um por
geração, 5 arquivos; carteira 1.436 = soma do extrato.** As 4 recusas não cobraram.

**O que o dono achou, testando:** com o mesmo pedido, *«o produto pelas costas»* foi recusado duas vezes e *«o vestido
de costas»* passou. O moderador da OpenAI lê as palavras do texto: chamar a peça pelo nome dela ajuda. **Ainda não
virou regra** — dois casos não provam nada, e é a próxima coisa a medir. No resultado, o reflexo no espelho saiu com os
dois braços para baixo, sem o celular: defeito do desenho, não do pedido.

