# Plano — Voz e sincronia labial: o vídeo fala, com a boca certa

> **Status: ✅ APROVADO pelo dono em 14/12/2026 — «aprovo as 6», com quatro ajustes** (§8): **a voz se escolhe no
> próprio bloco de vídeo**, com qualquer voz da lista **e** um acordeão para a voz da personagem; **a ElevenLabs pela fal
> primeiro**, a API direta depois; **clonagem de voz é funcionalidade do produto** — um cliente pode querer a própria voz;
> e **nenhuma regra nova de restrição**. **✅ A V0 fechou no mesmo dia** (§5) — e trouxe uma pergunta nova, a 8.7: qual
> sincronia. **Respondida pelo dono no mesmo dia: a do Kling — e é o motor que se ajusta para entregar clipes de
> 720 px ou mais** ([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §10). **A V1 é a próxima.**
>
> **De onde vem.** É o passo 3 da ordem nova do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) (§8): **nenhum
> clipe mudo pago — os testes pagos dos três modelos de vídeo esperam o áudio pronto.** Então a voz vem antes deles. A
> matéria-prima é a [`notas-voz.md`](notas-voz.md) (02/09: *voz é identidade*) e a leitura das páginas da fal na A0
> (14/12). No [`ROADMAP.md`](ROADMAP.md) §4 é a linha 📌 «Voz e sincronia labial — não pode ficar de lado».
>
> **28/12/2026 · o dono pediu o lugar da voz já preparado no bloco novo** ([plano dos módulos](plano-modulos.md) §3), com dois caminhos:
> **a narração que o próprio modelo cria**, e **uma voz à parte com sincronia labial**. Isto abre o que o §4.1 fechava: o som do modelo passa
> a ser uma opção de fala, e não só ruído de cena. **Aprovado no mesmo
> dia:** a voz do modelo entra já no bloco novo, com um campo para a fala. A voz à parte vem depois, com ok próprio. A equipe tinha
> proposto começar por «Dar voz» num vídeo pronto; a nota seguinte trocou a ordem. O clique único, com as três contas somadas, espera o saldo reservado da B3. Preços da fala e da sincronia
> relidos na fal em 28/12, sem mudança desde 14/12.
>
> **28/12, mais tarde · a voz escolhida pode ir no mesmo pedido do vídeo.** O dono perguntou, e as páginas da fal confirmam para quatro
> modelos, todos pela rota `reference-to-video`: o **Kling 4.0** recebe até três vozes (`voice_ids`, criadas de um áudio de 5 a 30 s por
> US$ 0,007 cada), e os **Seedance 2.5, 2.5 Flash e 2.0** recebem um áudio de referência (`audio_urls`), sem dizer se copiam a voz. O Kling 4.0
> Flash não aceita vozes, e as páginas do Veo e do Kling 4.5 não têm esse campo. **O dono pediu o desenho no mesmo dia, sem código:** nesses modelos a voz vai
> junto, num envio e num preço só; nos outros, fala e sincronia depois do vídeo; e «Dar voz» serve para trocar a voz de um vídeo pronto.
> O código espera o ok dele no desenho. A página do
> Kling 4.0 na fal lista o português entre as línguas da fala; para os outros não achamos confirmação. Só um clipe de verdade prova.
>
> **28/12 · de onde vêm as vozes do Kling 4.0.** A política de uso da ElevenLabs (09/10/2026, seção 12) proíbe usar o que ela gera para
> desenvolver, treinar ou melhorar outro modelo de IA: então **o áudio dela não serve de amostra** para criar uma voz no Kling. Ela continua
> valendo como áudio final, no narrador e na sincronia. Para a amostra, a proposta é a voz criada por descrição
> (`fal-ai/qwen-3-tts/voice-design/1.7b`, modelo aberto, US$ 0,09 por mil caracteres), com as três vozes prontas em português do Kokoro como
> alternativa. A qualidade só se sabe ouvindo. Quando o sistema abrir para clientes, a ElevenLabs pede termos próprios para embutir as vozes.
>
> **28/12, à tarde · o desenho da voz escolhida está pausado.** O dono viu a equipe discutindo narrador contra personagem e corrigiu o rumo: primeiro, a folha
> de storyboard com fala e trilha num pedido só, com a voz do modelo ([plano dos módulos](plano-modulos.md), §3b). A voz da ElevenLabs com sincronia
> labial fica como opção para depois. O desenho está guardado em `scratchpad/trabalho/voz/desenho/voz-escolhida.html`.

---

## 1. O pedido

**O vídeo sai falando: a fala da cena, com a voz escolhida, e a boca acompanha.** A voz vem da **ElevenLabs** — pela
fal primeiro, direto depois.

**A voz se escolhe na hora de gerar o vídeo**, nas palavras do dono: *«vamos supor que eu estou gerando um vídeo para um
cliente que não tem avatar. A gente vai gerar com uma voz aleatória.»* Então o bloco de vídeo oferece **qualquer voz da
lista**; e, quando há personagem, **um acordeão mostra a voz configurada nela**. **A voz da personagem continua gravada
na ficha** — é o padrão dela, não uma obrigação.

E vale o princípio de 13/12: tudo se faz **à mão** no canvas e também pode ser guiado **por MCP** — a voz nasce como
ação de servidor com contrato, e a Máquina usa a mesma ação que o bloco usa.

---

## 2. O que já existe — medido em 14/12, no código e no banco

**A voz tem lugar reservado em quatro pontos, e nenhum deles tem consumidor.**

| peça | estado | onde |
|---|---|---|
| **A voz na ficha da personagem** | ✅ o campo existe desde a v1 — `narrativa.voz` com `provider`, `voice_id`, `idioma` (`pt-BR`) e `descricao`. Mora na **Camada 3 (Narrativa)**, que nunca entra em prompt de imagem, e é **versionada** com o resto da ficha | [`character-sheet.md`](character-sheet.md), bloco da Camada 3 |
| **A fala da cena** | ✅ `storyboard_scenes.fala` — o Roteiro já escreve (ou decide que não há fala, com `null`), e a ficha de cena edita. **Dormente:** *«sem consumidor nenhum até a voz existir»*, diz o próprio banco | `20260816185603_storyboards.sql` · `src/lib/storyboard/contract.ts` |
| **Arquivo de áudio** | ✅ o tipo `audio` já existe em `assets` — o Storage aceita | `asset_kind` |
| **A troca de um clipe por outro** | ✅ a **D7**: o ↻ que troca o clipe de uma cena, com o «desatualizado» acendendo por comparação. É por ela que o clipe falado substitui o mudo — *nada de mecanismo novo* | [`plano-storyboard-c3.md`](plano-storyboard-c3.md) |
| **O caminho assíncrono da fal** | ✅ fila → webhook assinado → ingestão → Realtime, provado com dinheiro. A sincronia labial é um trabalho de vídeo como os outros | `src/lib/providers/fal.ts`, `fal-queue.ts` |

**E o que falta:**

| o quê | hoje |
|---|---|
| gerar áudio | nenhum modelo de voz cadastrado; a geração só conhece `image`, `video` e `text` (`generations.media_kind`) |
| a lista de vozes | não existe — nem as da biblioteca, nem as clonadas |
| cobrar áudio | nenhuma das 4 funções da lista fechada sabe cobrar por caractere |
| a sincronia labial | não cadastrada; o pedido de vídeo de hoje leva **uma imagem**, e a sincronia pede **um vídeo e um áudio** |
| **a montagem com som** | ⚠️ **achado de 14/12:** a montagem **recusa** juntar clipe com som e clipe sem som (`montagem.ts`, `mesmaAssinatura`: *«tem áudio, e o primeiro não tem»*). Ela copia os clipes sem recodificar — então um filme com uma cena falada e uma muda **não monta**. A V4 resolve. **E em 29/12:** nem dois clipes do Veo, os dois com som, montam; o conserto está pronto numa cópia ([catálogo](plano-catalogo-aberto.md), §10.5) |

---

## 3. Como fica — para quem usa

1. **No bloco Gerar Vídeo, na configuração: «Voz e fala».** A pessoa escreve a fala e escolhe a voz:
   - **qualquer voz da lista** — as vozes da biblioteca e as clonadas —, cada uma com nome, uma linha de descrição e
     **o botão de ouvir**;
   - **um acordeão «Voz da personagem»** (a setinha): abre e mostra as personagens que têm voz configurada, com a voz de
     cada uma. Escolher uma usa **a voz da versão congelada** daquela personagem.

   Sem fala, o vídeo sai mudo, como hoje. Com fala, **o preço antes do clique soma as três coisas**: o clipe, a fala e a
   sincronia.
2. **No Resultado de vídeo, «Dar voz»** — o mesmo seletor, para pôr fala num clipe **que já existe**, sem pagar o vídeo
   de novo. *É por ele que as provas pagas deste plano acontecem sobre clipes da galeria.*
3. **Na ficha da personagem, a seção «Voz»:** escolher a voz dela na mesma lista, ouvir, salvar. Salvar é **versão nova**
   da personagem, como trocar o rosto.
4. **Clonar uma voz:** subir uma gravação (por exemplo, a do cliente), dar um nome, e ela entra na lista — pronta para o
   bloco de vídeo e para a ficha.
5. **Na Máquina, uma etapa entre Animar e Montar:**

   ```
   Gerar imagens  →  Aprovar  →  Animar  →  [ Dar voz ]  →  Montar
   ```

   O mesmo seletor na configuração da Máquina — **de saída, a voz da personagem do roteiro**, trocável por qualquer
   outra. Só as cenas **com fala** passam pela etapa; o clipe falado substitui o mudo pela D7, e as cenas sem fala
   entram no filme **com silêncio**.

**O que não muda:** o vídeo continua assíncrono; nenhum código de produto chama a fal ou a ElevenLabs direto
(invariante 2); o preço vem do catálogo, nunca de quem chama (invariantes 5 e 6); o débito acontece quando existe
áudio ou vídeo; e as travas R1 a R4 valem para cada clique.

---

## 4. As decisões de desenho

### 4.1 · Uma voz por personagem; qualquer voz no vídeo

A voz **da personagem** é identidade (02/09): mora na ficha, é versionada, e o acordeão a resolve **pela versão
congelada**, como a menção `@` resolve o rosto (invariante 9). **Mas o vídeo não exige personagem** — o seletor aceita
qualquer voz da lista, e a geração grava **qual voz falou**, para o vídeo continuar explicável.

**Por isso o som nativo dos modelos de vídeo fica desligado:** o Veo e o Kling 3.0 inventam **uma voz por clipe**, que
não se escolhe nem se repete. O caminho que dá **a voz escolhida, igual em todo clipe e com qualquer modelo de vídeo**,
é: **a fala vira áudio na ElevenLabs → a sincronia labial põe a boca no clipe.**

### 4.2 · A lista de vozes é dado

Cada voz é uma linha — nome, descrição, idioma, **por qual caminho ela fala** (fal ou direto) e o identificador no
fornecedor. A tela lê a lista para montar o seletor; o MCP vai ler a mesma lista. Uma voz clonada é **do usuário que a
clonou** (com RLS), as da biblioteca são de todos.

**A amostra de cada voz é gerada uma vez e guardada** — ouvir de novo não custa nada.

### 4.3 · A voz guarda por qual caminho ela fala *(regra 3 da 8.7, aprovada em 14/12)*

Uma voz **clonada** mora **na conta onde foi criada**, e pode não existir pelo outro caminho. Por isso cada voz guarda
o seu caminho — e a fala sai sempre por ele. Se o caminho falhar, o sistema **não tenta sozinho pelo outro** (R2):
mostra o erro e oferece o outro, com o preço.

---

## 5. As fases

### V0 · Ler a fonte — 0 ⚡, sem código

A regra da casa desde 29/08: **a página é a fonte, nunca a memória.** O que se lê:

- **A ElevenLabs pela fal:** a lista de vozes que o campo `voice` aceita e **quais falam bem português do Brasil**; se
  ele aceita um identificador de voz clonada; se há amostra de cada voz; **as rotas de clonagem e de voz desenhada** —
  as cópias da A0 vieram vazias; e **quanto tempo uma voz clonada pela fal dura** (um guia citava 7 dias sem uso — a
  conferir, porque decide se a clonagem vai pela fal ou espera a API direta).
- **A sincronia do Kling:** o que acontece quando o áudio é **mais longo** que o clipe; o formato e a resolução do
  vídeo devolvido.
- **Os nossos clipes, lidos do arquivo, 0 ⚡:** os do Kling 2.1 têm faixa de áudio? Qual codec e resolução? É o que
  decide como a montagem junta cena muda com cena falada.

**Entrega:** a tabela «lido na fonte», neste arquivo, com endereço e data de cada número — como a A0.

#### O que a V0 leu — 14/12/2026 ✅

**Fonte:** a busca de modelos da fal (`https://api.fal.ai/v1/models?q=…`) e a versão em texto de cada página
(`https://fal.ai/models/<rota>/llms.txt`), lidas em 14/12 — cópias em `scratchpad\v0-voz\paginas\`. Os clipes,
lidos do arquivo com `ffprobe` — `scratchpad\evidencias\voz-v0\clipes-lidos.md`. Sparks pela regra da casa (custo
real × 1,35, para cima ao múltiplo de 5; US$ 1 = 550 c).

**1 · A ElevenLabs pela fal só fala — não clona nem cria voz.** A fal tem 17 rotas da ElevenLabs: fala (v4, v4 Turbo,
v3, Multilingual v2, Turbo v2.5), diálogo, música, efeitos, dublagem, transcrição. **Nenhuma de clonagem ou de voz
desenhada.** A **Eleven v4** (`elevenlabs/tts/eleven-v4`, sem o `fal-ai/` na frente — por isso a A0 não a achou)
custa **US$ 0,08 por mil caracteres**, menos que a v3 (0,10).

| fala | US$ por mil caracteres | uma frase de 60 caracteres | uma fala de 150 |
|---|---|---|---|
| **Eleven v4** — `elevenlabs/tts/eleven-v4` | 0,08 | **5 ⚡** | **10 ⚡** |
| Eleven v3 — `fal-ai/elevenlabs/tts/eleven-v3` | 0,10 | 5 ⚡ | 15 ⚡ |

**A voz vai pelo nome** (`voice`, padrão «Rachel»). A página da v3 lista 20 nomes (Aria, Roger, Sarah, Laura…) — as
vozes prontas da ElevenLabs, de origem inglesa; **falar português elas falam** (`language_code`), **o sotaque só se
sabe ouvindo**. A página **não diz** se o campo aceita o identificador de uma voz da biblioteca pública — a conferir na
primeira fala paga (V1), que custa centavos.

**2 · A clonagem pela fal é de outros fabricantes.** **MiniMax** (`fal-ai/minimax/voice-clone`: **US$ 1,50 por clone ≈
1.115 ⚡**, amostra de pelo menos 10 s; e a voz clonada **é apagada se não for usada numa fala em até 7 dias** — depois do
primeiro uso, fica), Qwen3, HeyGen Voice, Zonos2. *O «some em 7 dias» que o plano citava é da MiniMax, não da ElevenLabs.*
**Consequência para a V5:** clonar **com a ElevenLabs** é pelo caminho direto (V6); pela fal, a clonagem seria uma voz
**MiniMax**, que fala pela fala da MiniMax.

**3 · ⚠️ A sincronia do Kling não serve para os nossos clipes verticais.** Os clipes do Kling 2.1 têm **716 × 1284
pixels**, e a página exige lado **de 720 a 1920** — **recusados por 4 pixels**. E «5 s» do Kling 2.1 são **5,04 s**
(121 quadros a 24 por segundo): a sincronia cobra **em blocos de 5 s, para cima** — **um clipe nosso pagaria 10 s, 105 ⚡**,
não os 55 ⚡ que a A0 calculou.

| sincronia — rota | preço da página | um clipe nosso (5,04 s) | limites que a página diz |
|---|---|---|---|
| **VEED Lipsync** — `veed/lipsync` | US$ 0,40 por minuto | **25 ⚡** proporcional · **300 ⚡ se cobrar o minuto cheio** | nenhum |
| Sync Lipsync 1.9 — `fal-ai/sync-lipsync` | US$ 0,70 por minuto | 45 ⚡ | `sync_mode` para fala e vídeo de durações diferentes |
| Kling LipSync — `fal-ai/kling-video/lipsync/audio-to-video` | US$ 0,014 por s, blocos de 5 s | **105 ⚡ — e recusa os verticais** | 2 a 10 s · lado de 720 a 1920 px · áudio de 2 a 60 s |
| LatentSync — `fal-ai/latentsync` | US$ 0,20 até 40 s | 150 ⚡ | — |
| VEED Lipsync v2 — `veed/lipsync/v2` | US$ 0,07 por s | 265 ⚡ | — |

**✅ Decisão do dono (8.7, 14/12): a sincronia é a do Kling.** A recomendação da V0 era a VEED, por ser a mais
barata e sem limite de tamanho; ele recusou trocar de fornecedor por causa de 4 pixels — *«a gente ajusta então para
ter 720, é só ajustar o motor»*. **O ajuste está feito:** o catálogo de vídeo completo de 14/12
([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §10) tem a qualidade escolhida antes do clique, e **o padrão
de todo modelo nunca fica abaixo de 720p**. **Confirmado no Veo 3.1 Fast (26 e 29/12), por `ffprobe`:** 720 × 1280.
Os outros modelos se conferem no primeiro clipe de cada um — o Kling 2.1 dizia «720p» e entregava 716. **E o preço:** blocos de 5 s,
para cima — **55 ⚡ para um clipe de até 5 s, 105 ⚡ para um de até 10 s**; os clipes antigos (716 px) seguem recusados.

**4 · Os nossos clipes não têm faixa de áudio.** Todos são H.264, 24 quadros por segundo, **sem áudio** — 716 × 1284 os
verticais, 960 × 960 o quadrado. Então o filme com uma cena falada **precisa dar silêncio às mudas** (V4): é a regra da
montagem, medida em 14/12.

### V1 · A fala vira áudio — ⚠️ a primeira fala paga

- **Uma migration:** o tipo `audio` em `generations.media_kind`; **a lista de vozes** (a tabela do §4.2), com as vozes da
  biblioteca que a V0 aprovar; o modelo de fala da ElevenLabs pela fal no catálogo, **desligado**, com o preço **por
  caractere**; e **uma função nova que cobra a fala** — ela lê o texto, conta os caracteres e o preço do catálogo, com a
  carteira travada. **Ela entra na lista fechada do invariante 5 no mesmo commit** (4 → 5 funções), e a trava
  `escritores-do-ledger.sql` confere. Ritual do `db:push` inteiro.
- **O adaptador da ElevenLabs pela fal**, pela interface de sempre (`lib/providers/`).
- **A fala cabe no pedido** — como a imagem (resposta 8.5): uma fala curta volta em segundos. O tempo é **medido** aqui,
  e só então vira a segunda exceção da invariante 1, registrada como a imagem foi (decisão N5).
- **Ouvir uma voz:** a amostra é gerada uma vez e guardada.

**Prova sem rede:** o pedido que sairia confere com a página; a função recusa sem saldo, sem modelo ligado e com texto
vazio, sem lançamento. **A metade do dono:** **uma** amostra paga — pior caso escrito antes (§6).

### V2 · A voz na ficha — 0 ⚡

- **A seção «Voz» no editor da personagem:** escolher a voz na lista, ouvir a amostra (já guardada), salvar — versão
  nova. Os campos já existem em `narrativa.voz`.
- **A especificação** ([`character-sheet.md`](character-sheet.md) e [`tela-character-sheet.md`](tela-character-sheet.md))
  atualizada no mesmo commit.

**Prova:** estrutural + tela em `localhost:5599` — a voz salva vira versão nova e a versão congelada guarda a voz.

### V3 · O bloco de vídeo fala — ⚠️ uma sincronia paga

- **A sincronia no catálogo** — **a do Kling** (resposta 8.7 do dono), sobre clipes de 720 px ou mais —, como
  modelo de vídeo: o preço é por segundo **do clipe** e cabe na tabela de preços de vídeo que já existe. Cobrada pela
  `complete_video_generation`, que já está na lista: **nenhuma função nova.**
- **O pedido aprende a levar vídeo e áudio** no lugar da imagem.
- **«Voz e fala» na configuração do Gerar Vídeo** — a lista e o acordeão da personagem (§3) —, e o encadeamento: o clipe
  fica pronto → a fala → a sincronia. **O preço antes do clique soma os três.**
- **«Dar voz» no Resultado de vídeo**, com o mesmo seletor, para um clipe que já existe.
- **As recusas de graça, antes do clique:** clipe fora de 2 a 10 s, fala **mais longa que o clipe** (medida no áudio
  gerado, antes de pagar a sincronia), resolução que a sincronia não aceita.

**Prova:** sem rede, o corpo do pedido e as recusas; **a metade do dono:** uma fala + uma sincronia **pelo «Dar voz»,
sobre um clipe que já existe** — nenhum vídeo novo pago para testar a voz.

### V4 · A Máquina dá voz — ⚠️ duas cenas pagas

- **A etapa «Dar voz»** na Máquina, para as cenas com fala; o seletor de voz na configuração dela, com a voz da
  personagem como padrão; o clipe falado substitui o mudo pela D7.
- **O motorista** (R2): **uma fala e uma sincronia por cena por clique**, nunca mais; o lote é a lista fechada das cenas
  com fala que aquele clique autorizou (R2.4). **As duas simulações R2 rodam antes do commit**, com um caso novo para a
  etapa de dois passos.
- **A montagem com som:** a cena sem fala ganha **silêncio** do mesmo formato, para o filme montar. *Como* — na montagem
  ou no clipe — sai da leitura dos arquivos da V0.
- **O Roteiro escreve fala que cabe na cena** — o tamanho limitado pela duração, com a velocidade da fala medida na V1.

**Prova:** as simulações R2 verdes; **a metade do dono:** duas cenas com fala sobre clipes que já existem, e o filme
montado com som.

### V5 · Clonar uma voz — ⚠️ um clone pago

- **Subir uma gravação, dar um nome, clonar** — a voz entra na lista, do usuário que a clonou, pronta para o bloco de
  vídeo, a Máquina e a ficha.
- **A V0 mostrou: a ElevenLabs não clona pela fal.** Os dois caminhos são **a ElevenLabs direto** (com a V6) ou **a
  MiniMax pela fal** (US$ 1,50 por clone ≈ 1.115 ⚡; a voz fica se for usada numa fala em até 7 dias — o clone já sai
  com uma fala de amostra, que conta). Qual primeiro, o dono escolhe quando a V5 chegar.

**A metade do dono:** um clone com uma gravação dele, e uma fala com a voz clonada.

### V6 · A ElevenLabs direto — o segundo caminho *(8.7)*

- **O adaptador direto** da ElevenLabs, com a chave do dono (regra 9 de Segurança: ele cria e põe no `.env.local` e na
  Vercel).
- **As vozes da conta dele** — as que ele criar ou clonar lá — entram na lista, com o caminho «direto».
- **A escolha do caminho** onde a mesma voz existir pelos dois, com o preço de cada um (8.7).
- **Antes do código, a leitura da fonte** da API direta: o pedido de fala com `voice_id`, a clonagem, a voz desenhada, os
  planos e o preço por caractere em cada um.

### Depois · os testes dos três modelos de vídeo, já com voz

É o passo 5 do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §8 — a A1 construída perto dele, e um clique
por modelo (Veo 3.1 Lite, Kling 3.0 Standard e Veo 3.1), **cada um já falando**. O pior caso está lá: **1.085 ⚡**.
*Pode vir logo depois da V4 — a V5 e a V6 não são pré-requisito.*

---

## 6. O dinheiro — R1, R2 e R3

Sparks pela regra da casa (custo real × 1,35, múltiplo de 5), com os preços da A0. **Hipótese até a V0 confirmar.**

| fase | gasta? | pior caso escrito antes |
|---|---|---|
| V0 | não | 0 ⚡ |
| V1 | ⚠️ sim | **uma amostra: um lançamento de ~5 a 15 ⚡** (US$ 0,10 por mil caracteres; uma frase de ~60 caracteres) |
| V2 | não | 0 ⚡ — a amostra já está guardada |
| V3 | ⚠️ sim | **uma fala (10 ⚡) + uma sincronia do Kling** sobre um clipe de 720 px ou mais — 55 ⚡ se o clipe tiver até 5 s, 105 ⚡ se passar — **pior caso escrito: 10 + 105 = 115 ⚡** |
| V4 | ⚠️ sim | **duas cenas × (10 ⚡ de fala + até 105 ⚡ de sincronia) = até 230 ⚡** |
| V5 | ⚠️ sim | **um clone + uma fala** — MiniMax pela fal: 1.115 ⚡; ElevenLabs direto: o plano dela |
| V6 | ⚠️ sim | **uma fala pelo caminho direto** — o custo real é o do plano da ElevenLabs |
| **V0 a V4** | | **~200 ⚡ esperados** (5 + 65 + 130), **com pior caso de ~360 ⚡** (15 + 115 + 230) — calculado dos preços das páginas; o clipe de 720 px ou mais vem do primeiro teste pago de um modelo novo, que é do catálogo aberto |

**R1:** antes de cada clique, o número por escrito; se o portão mostrar outro, o clique não acontece. **R2:** a etapa
da Máquina tem dois passos por cena — o teto vale para os dois. **R3:** o saldo pré-pago da fal continua sendo o teto
de estrago; e quando a V6 chegar, **o plano da ElevenLabs vira um segundo teto** — sem recarga automática, pela mesma
razão.

---

## 7. O que fica de fora — e onde mora

| o quê | por quê | onde |
|---|---|---|
| **Som nativo dos modelos de vídeo** | uma voz por clipe, que não se escolhe | desligado; **som ambiente** pode voltar como fase própria |
| **A voz própria do Kling** (`voice_ids`) | prende a fala a um fabricante | fora até o dono decidir: reaberta em 28/12, no cabeçalho |
| **Avatar falante** (imagem + áudio → a pessoa falando, sem vídeo antes; Kling AI Avatar, 5 s ≈ 210 ⚡) | é um **formato** — selfie, review | frente 2, Estilos de vídeo (resposta 8.4) |
| **Take com voz nativa** (Seedance, `[Audio1]`) | é o desenho do Modo Take | [`notas-modo-take.md`](notas-modo-take.md) |
| **Diálogo entre duas personagens** | uma voz por vez primeiro | depois da V4 |
| **Música de fundo e legenda** | outra camada do filme | frente de formatos IG e legenda |

---

## 8. As respostas do dono — 14/12/2026: «aprovo as 6», com quatro ajustes

> «A voz de personagem, ela deve ficar gravada sim, na ficha do personagem. No entanto, eu preciso de ter como
> selecionar qualquer tipo de voz na própria geração de vídeo. […] Vamos supor que eu estou gerando um vídeo para um
> cliente que não tem avatar. A gente vai gerar com uma voz aleatória.»

> «Na hora de selecionar a voz, lá no Canvas, […] no módulo lá de geração de vídeo, de configuração do vídeo, lá terá a
> opção de eu selecionar vozes aleatórias, e também tem que ter um acordeon lá, uma flechinha, algo assim, para
> selecionar a voz de personagem.»

> «Pode começar fazendo com a Eleven Labs pelo fal primeiro. Depois a gente implementa a API direto.»

> «A 11 Labs permite que a gente faça clonagem de voz. […] Eu posso estar fazendo um serviço para um cliente e ele quer
> que clone a própria voz dele. Então, a gente vai clonar sim, a gente vai ter essa funcionalidade. Para de ficar
> criando regras aí, é para deixar o projeto bem completo e bem funcional.»

| # | a pergunta | a resposta |
|---|---|---|
| 8.1 | por onde a voz fala | **mudou:** **a ElevenLabs pela fal primeiro**; a API direta depois (V6) |
| 8.2 | uma regra de voz e a v1 sem clonagem | **mudou:** **nenhuma regra nova** — e **a clonagem é funcionalidade** (V5) |
| 8.3 | as cenas sem fala | ✅ **silêncio**; som ambiente é outra fase |
| 8.4 | o avatar falante | ✅ **nos Estilos de vídeo** (frente 2) |
| 8.5 | a fala cabe no pedido, como a imagem | ✅ **sim** — a segunda exceção da invariante 1, **só depois de medida na V1** |
| 8.6 | a ordem | ✅ — reescrita no §5 por causa dos ajustes: V0 → V1 (a fala) → V2 (a ficha) → V3 (o bloco de vídeo fala) → V4 (a Máquina) → V5 (clonar) → V6 (direto) |
| novo | onde se escolhe a voz | **no bloco Gerar Vídeo**: qualquer voz da lista **e** um acordeão com a voz da personagem; **a voz da personagem continua na ficha** (§3) |
| 8.7 | **nova, da V0:** qual sincronia | ✅ **a do Kling** (14/12) — a VEED era a recomendação e foi recusada; **o motor se ajusta para 720 px ou mais**, e a qualidade se escolhe antes de gerar |

*«Vozes aleatórias», lido aqui como **qualquer voz da lista, escolhida à mão** — a que combina com o vídeo daquele
cliente. Se o dono quiser também um «sortear», é um botão a mais no mesmo seletor.*

---

## 9. Status

| fase | o que entrega | status |
|---|---|---|
| plano | este arquivo | ✅ **aprovado em 14/12**, com os ajustes do §8 |
| V0 | ler a fonte: as vozes e a clonagem pela fal, a sincronia e os nossos clipes | ✅ **14/12** — a ElevenLabs pela fal só fala (v4 a US$ 0,08/mil); clonar é direto ou MiniMax; **a sincronia do Kling recusa os nossos verticais (716 px) e cobra 5,04 s como 10 s** → a VEED recomendada (8.7); os clipes não têm áudio **Depois, no mesmo dia: o dono escolheu o Kling e mandou ajustar o motor (8.7).** |
| V1 | a fala vira áudio — migration, a lista de vozes, a função que cobra a fala, o adaptador, ouvir uma voz | ⏳ |
| V2 | a seção «Voz» da ficha | ⏳ |
| V3 | o bloco de vídeo fala — «Voz e fala» no Gerar Vídeo, «Dar voz» no Resultado, a sincronia | ⏳ |
| V4 | a Máquina dá voz, e o filme monta com som | ⏳ |
| V5 | clonar uma voz | ⏳ |
| V6 | a ElevenLabs direto | ⏳ |
