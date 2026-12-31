# Catálogo aberto — vídeo primeiro: escolher o melhor modelo e o mais barato

> **Posição em 24/12/2026.** Vídeo comum com 12 modelos (§10), Muse e GPT Image 2 pela fal (§11 e plano TikTok Shop). A [E6](plano-motion-control.md) e a [M1](plano-modelos-movimento.md) acrescentaram seis rotas de movimento. A pesquisa original registra o cenário anterior. [Guia atual](guia-de-geracao.md).

> **Status:** ✅ **PLANO APROVADO em 14/12/2026 — «sim para as seis», com três mudanças do dono** (§8): **nenhum
> clipe mudo pago — os testes pagos esperam o áudio pronto**; **a fal primeiro**, para vídeo e imagem, e o «direto na
> fonte» depois, sempre como opção; **a chave da xAI por último**. A ordem das fases mudou por isso (§8 e §9).
> **E a proposta 8.7 — um modelo, dois caminhos, pela fal ou direto na fonte — foi aprovada por ele no mesmo dia**
> («Sim, aprovo»). **✅ A0 fechada.** **E em 14/12, à noite, por pedido direto do dono: o catálogo de vídeo completo —
> 12 modelos em três linhas (Kling, Veo, Seedance), só os mais recentes — e a barra de configuração do Gerar Vídeo,
> com tudo escolhido antes do clique (§10). Migration em produção, os 12 modelos ligados, código provado sem rede e conferido na tela.
> O primeiro clipe pago com som saiu em 26/12 (§10.5).**
>

> **É a frente 1 da fila de 13/12** — [`ROADMAP.md`](ROADMAP.md) §4. O porquê da fila nova e o registro do catálogo
> completo estão em [`decisoes.md`](decisoes.md), 13/12/2026 (duas entradas).

---

## 1. O pedido, nas palavras do dono

> «Eu quero focar em ter o sistema funcionando perfeitamente, principalmente na parte de geração de vídeo. Então, até
> onde eu sei, a gente não tem todo o ecossistema do FAL disponível para poder utilizar ali. […] O foco tem que ser
> em deixar tudo funcionando, tudo perfeitamente funcionando, atendendo ali a gente no dia a dia, na geração de
> vídeo, de imagem, de tudo. Utilizando ali, podendo selecionar os modelos, os melhores modelos, também os modelos
> mais baratos.»

> «Deixa registrado todas essas opções aí, ó, o Kling, o Veo, o Wan, também os geradores de imagem.»

---

## 2. As decisões do dono — 13/12/2026

| # | decisão | o que ela faz neste plano |
|---|---|---|
| 1 | **O foco é a geração, vídeo primeiro, com escolha de modelo** — o melhor e o mais barato | é o plano inteiro |
| 2 | **Os nomes que ele quer na prateleira:** Kling, Veo, Wan — e os geradores de imagem | os três primeiros modelos de vídeo saem daqui (§8.1); a imagem é a fase A4 |
| 3 | **Sincronia labial e Motion Control «não podem ficar de lado»**; a voz vem pela **ElevenLabs** | ficam **fora deste plano e com lugar marcado** (§7) — e é por elas que a recomendação do §8.3 é os modelos de vídeo entrarem **mudos** aqui |
| 4 | **Tudo se escolhe e configura à mão — e também pode ser guiado por uma IA de fora, via MCP** | modelo, duração, resolução e preço moram **no catálogo, como dado**: a tela lê hoje, o MCP lê amanhã. Toda ação nova nasce como ação de servidor com contrato |
| 5 | **Ligado à personagem, sem obrigar; o objetivo é ter padrões** — consistência de visual, estilo e voz | o vídeo continua nascendo de uma imagem, que é onde a personagem mora; o **padrão de modelo por tarefa** é a fase A5 |

---

## 3. Como está hoje — medido em 13/12, no código e no banco de produção

### 3.1 O que já existe — e é mais do que parece

| peça | estado | onde |
|---|---|---|
| **Seletor de modelo nos blocos** | ✅ em Gerar Imagem, Gerar Vídeo, Roteiro, leitura de produto e na Máquina (para a imagem) | `generator-node.tsx:701` · `video-generator-node.tsx:351` · `storyboard-node.tsx:418` · `input-product-node.tsx:403` · `machine-node.tsx:868` |
| **O adapter da fal é do fornecedor, não do modelo** | ✅ fila, assinatura do webhook, download e reconciliação não sabem o que é Kling; um modelo com o mesmo pedido é uma linha no catálogo mais, no máximo, uma entrada em `ENDPOINT_OVERRIDES` (hoje vazio) | `src/lib/providers/fal.ts`, `fal-queue.ts` |
| **Preço por modelo × duração × resolução, lido pelo banco** | ✅ `submit_video_generation` e `complete_video_generation` já recebem duração e resolução e recusam o que não tem preço (`VD004`) | `ai_model_video_prices` |
| **A regra do preço em Sparks** | ✅ custo real em centavos (câmbio fixo, `BRL_CENTS_PER_USD = 550`, `src/lib/ai/pricing.ts:21`) × **1,35**, arredondado ao múltiplo de 5. Kling 2.1: US$ 0,28 → 154 c → 210 ⚡ | `20260813170000_fal_video_catalog.sql:216` |
| **O Roteiro só escreve duração que o catálogo vende** | ✅ a ficha de cena é conferida contra as durações do catálogo | `src/lib/storyboard/contract.ts:376` |
| **O caminho assíncrono provado com dinheiro** | ✅ fila → webhook assinado → ingestão → Realtime; a trava de vida do túnel; a reconciliação | invariante 1 |
| **As travas de dinheiro** | ✅ R1 a R4, e as duas simulações R2 reexecutáveis (o teto e a mira) | `scratchpad\storyboard-c3\motorista-teto.ts` · `mira-do-lote.ts` |

**A leitura que organiza o plano: os seletores já existem — a prateleira é que está vazia.**

### 3.2 O que falta

| o quê | hoje | onde |
|---|---|---|
| modelos de vídeo | **1** — Kling 2.1 *standard*, image-to-video | `ai_models` |
| preços de vídeo | **1 linha** — 5 s · 720p = 210 ⚡ | `ai_model_video_prices` |
| o pedido ao provedor | prompt + **uma** imagem + duração. **A resolução não vai**: quem a escolhe é o catálogo (a primeira linha daquela duração), porque no Kling 2.1 ela é do endpoint | `VideoGenerationInput`, `types.ts` · `video-generate.ts:144` |
| o bloco Gerar Vídeo | vende **só a duração mais curta** do modelo | `video-generator-node.tsx:142` |
| a Máquina | usa o modelo de vídeo **padrão**, sem seletor — *«um seletor de uma opção só é um gesto cobrado por nada»* | `machine-node.tsx:461` |
| a duração das cenas | o Roteiro escreve durações tiradas da **união** de todos os modelos de vídeo habilitados. Com um modelo só, isso é o que a Máquina vende; **com dois, deixa de ser** (ver a fase A1) | `carregarDuracoesAnimaveis`, `src/lib/storyboard/generate.ts:679` |
| o som | não é dimensão de preço; nenhum modelo cadastrado tem som | `ai_model_video_prices` |
| imagem | GPT Image 2 e Grok Imagine cadastrados **sem adapter e sem preço por tamanho**; nenhum gerador da fal. A OpenAI tem chave; a xAI, não | [`ROADMAP.md`](ROADMAP.md) §1.4 |
| quantas referências um modelo de imagem aceita | está **no código**, por nome de modelo; modelo desconhecido vale 1 | `src/lib/generation/presets.ts:107` |
| o modelo padrão de cada tarefa | uma marca no catálogo, mudada por migration — não há tela | `ai_models.is_default` |
| a tarifa real do texto | no código | `src/lib/ai/pricing.ts` |

---

## 4. Como fica

- **No bloco Gerar Vídeo:** escolher o **modelo**, a **duração** e a **resolução** que aquele modelo vende, com o
  preço exato antes do clique. Onde o modelo vende uma opção só, ela continua sendo texto, não seletor.
- **Na Máquina:** escolher o **modelo de vídeo do lote**. O portão multiplica o preço daquele modelo pelas cenas, e
  recusa **antes do clique** a cena cuja duração o modelo escolhido não vende.
- **Na prateleira de vídeo:** primeiro três modelos, um de cada faixa — **barato, intermediário e topo** —, e depois
  os demais, em lotes que o dono escolhe.
- **Na prateleira de imagem:** o GPT Image 2, e os geradores da fal que aceitarem imagem de referência — sem
  referência, um modelo não segura a personagem.
- **Um painel:** o dono escolhe o modelo padrão de cada tarefa numa tela, sem migration.
- **Tudo como dado.** Modelo, duração, resolução, preço e o que cada modelo aceita ficam no catálogo. É o que a tela
  lê para montar os seletores — e é o que o MCP vai ler para oferecer as mesmas escolhas a uma IA de fora.

**O que não muda:** o vídeo continua assíncrono (invariante 1); nenhum código de produto chama a fal direto
(invariante 2); o preço é do catálogo, nunca de quem chama (invariantes 5 e 6); o débito acontece quando existe
vídeo; e as travas R1 a R4 valem para cada modelo novo como valeram para o primeiro.

---

## 5. As fases

### A0 · Ler a fonte — 0 ⚡, sem código

**O que é.** Antes de cadastrar qualquer coisa, ler **a página de cada modelo candidato** na fal — nunca um guia,
nunca a memória. A regra é da casa desde 29/08: *quando existe um painel, o painel é a fonte*; o erro de 8× daquele
dia nasceu de inferir custo. E as páginas da própria fal **divergem entre si** (medido em 13/12).

**O que se lê de cada modelo:** a rota (que vira o `slug`), os campos do pedido (como se escreve a duração, se há
resolução, proporção, som, quadro final), o formato da resposta, as durações e resoluções vendidas, o preço por
segundo — com e sem som —, e os limites da imagem de entrada.

**O que entrega:** a tabela **«candidatos lidos»**, escrita neste arquivo, com endereço e data de cada leitura, e ao
lado de cada linha o preço em Sparks pela regra do §3.1. É dela que saem a escolha dos três primeiros (§8.1) e o
pior caso de cada clique da A2.

**Prova:** a própria tabela — cada número com a página de onde veio.

#### O que a A0 leu — 14/12/2026 ✅

**Fonte:** a versão em texto da página de cada modelo, `https://fal.ai/models/<rota>/llms.txt`, lida em 14/12/2026 —
cópias em `scratchpad\a0-fonte\paginas\`. Sparks pela regra do §3.1, calculados por `scratchpad\a0-fonte\sparks.mjs`
— **a regra reproduz os 210 ⚡ do Kling 2.1 de hoje** (US$ 0,28 → 154 c → 210 ⚡), conferida.

**Vídeo — imagem para vídeo, o clipe mais curto, mudo:**

| modelo — rota | durações | resoluções | som nativo | quadro final | US$ por s — mudo · com som | clipe mais curto |
|---|---|---|---|---|---|---|
| **Veo 3.1 Lite** — `fal-ai/veo3.1/lite/image-to-video` | 4 · 6 · 8 s | 720p · 1080p | sim | — | 0,03 · 0,05 *(720p)* | **4 s · 720p = 90 ⚡** |
| Kling 2.1 Standard *(o de hoje)* — `fal-ai/kling-video/v2.1/standard/image-to-video` | 5 · 10 s | do endpoint | não | — | 0,056 | 5 s = 210 ⚡ |
| Kling 2.6 Pro — `fal-ai/kling-video/v2.6/pro/image-to-video` | 5 · 10 s | do endpoint | sim, e voz da Kling (`voice_ids`) | sim | 0,07 · 0,14 | 5 s = 265 ⚡ |
| **Kling 3.0 Standard** — `fal-ai/kling-video/v3/standard/image-to-video` | 3 a 15 s | do endpoint | sim | sim, e «elementos» | 0,084 · 0,126 | **3 s = 190 ⚡** |
| Kling 3.0 Pro — `fal-ai/kling-video/v3/pro/image-to-video` | 3 a 15 s | do endpoint | sim | sim, e «elementos» | 0,112 · 0,168 | 3 s = 250 ⚡ |
| Wan 2.2 A14B — `fal-ai/wan/v2.2-a14b/image-to-video` | por quadros (16 por s) | 480p · 580p · 720p | não | sim | 0,04 *(480p)* · 0,08 *(720p)* | 5 s · 720p = 300 ⚡ |
| Wan 2.5 — `fal-ai/wan-25-preview/image-to-video` | 5 · 10 s | 480p · 720p · 1080p | música de fundo (`audio_url`) | — | 0,05 *(480p)* · 0,10 *(720p)* | 5 s · 720p = 375 ⚡ |
| Wan 2.6 — `wan/v2.6/image-to-video` | 5 · 10 · 15 s | 720p · 1080p | música de fundo (`audio_url`) | — | 0,10 *(720p)* | 5 s · 720p = 375 ⚡ |
| Veo 3.1 Fast — `fal-ai/veo3.1/fast/image-to-video` | 4 · 6 · 8 s | 720p · 1080p · 4k | sim | — | 0,10 · 0,15 | 4 s = 300 ⚡ |
| **Veo 3.1** — `fal-ai/veo3.1/image-to-video` | 4 · 6 · 8 s | 720p · 1080p · 4k | sim | — | 0,20 · 0,40 | **4 s = 595 ⚡** |

**Voz, sincronia labial, avatar e Motion Control:**

| modelo — rota | preço | em Sparks | o que a página diz que importa |
|---|---|---|---|
| ElevenLabs v3 — `fal-ai/elevenlabs/tts/eleven-v3` | US$ 0,10 por mil caracteres | uma fala de 150 caracteres ≈ 15 ⚡ | a voz vai **pelo nome** (`voice`, padrão «Rachel») |
| ElevenLabs Multilingual v2 · Turbo v2.5 · diálogo v3 | 0,10 · 0,05 · 0,10 por mil caracteres | — | — |
| **Kling LipSync** — `fal-ai/kling-video/lipsync/audio-to-video` | US$ 0,014 por s de vídeo, cobrado em blocos de 5 s | **até 5 s = 55 ⚡** | vídeo de 2 a 10 s, 720p ou 1080p, lado de 720 a 1920 px; áudio de 2 a 60 s, até 5 MB |
| LatentSync — `fal-ai/latentsync` | US$ 0,20 até 40 s | 150 ⚡ | — |
| Sync Lipsync 2 · 2 Pro · VEED | US$ 3 · 5 · 0,40 por minuto | — | — |
| Kling AI Avatar v2 Standard · Pro | US$ 0,0562 · 0,115 por s | 5 s (Standard) = 210 ⚡ | **imagem + áudio → a pessoa falando**, sem vídeo antes |
| OmniHuman v2 · v1.5 | US$ 0,105 · 0,16 por s | — | idem |
| Kling Motion Control 2.6 Standard · Pro | US$ 0,07 · 0,112 por s | 5 s (Standard) = 265 ⚡ | — |

**Não achadas pelas rotas tentadas:** Kling O3 e 4.0, ElevenLabs v4. Rota adivinhada que dá 404 não prova que o
modelo não exista — fica para quando alguém pedir.

**O que a leitura muda — cinco achados:**

1. **O Wan não é o barato na resolução que usamos.** A 720p, 5 s custam 375 ⚡ — mais que qualquer Kling. Ele só é
   barato a 480p, e a sincronia labial da Kling não aceita 480p. **O barato é o Veo 3.1 Lite:** 4 s a 720p por 90 ⚡.
2. **O `audio_url` do Wan é música de fundo**, não fala: não mexe a boca.
3. **A ElevenLabs pela fal escolhe a voz pelo nome** — as vozes da biblioteca. A voz **própria** da personagem
   (desenhada ou clonada numa conta) tende a só existir pelo caminho direto — *a confirmar no plano de Voz*. Reforça a
   regra 3 do §8.7.
4. **Kling 2.6 e 3.0 têm voz própria** (`voice_ids`, criadas no `create-voice` da Kling): um terceiro caminho de voz,
   preso à Kling.
5. **O teste com voz custa o vídeo, a fala e a sincronia:** ~15 ⚡ + 55 ⚡ a mais por clipe, pelo Kling LipSync. E o
   **avatar** (imagem + áudio → a pessoa falando) é um caminho alternativo, sem vídeo antes.

**✅ Os três primeiros — escolha do dono, 14/12 («Sim, esses três»), a recomendação abaixo:** **Veo 3.1 Lite** (o barato), **Kling 3.0 Standard** (o intermediário: 3 a 15 s, quadro final, elementos) e
**Veo 3.1** (o topo). O Wan vai para a leva seguinte (A3).

**Pior caso dos três testes com voz**, cada um o clipe mais curto a 720p + uma fala + a sincronia: Veo 3.1 Lite 90 +
70 = **160 ⚡** · Kling 3.0 Standard 190 + 70 = **260 ⚡** · Veo 3.1 595 + 70 = **665 ⚡** — **1.085 ⚡ no total**
(com o Veo 3.1 Fast no topo, 300 + 70 = 370 ⚡, e o total cai para 790 ⚡).

### A1 · O pedido aprende resolução e duração; a Máquina escolhe o modelo — 0 ⚡, sem migration, sem modelo novo

**O que muda.**

- **O pedido** (`VideoGenerationInput`) passa a carregar a **resolução** e o **som** como campo escrito — desligado, se
  a resposta 8.3 for a recomendada. O Kling 2.1 ignora as duas coisas; quem as usa é o modelo novo, pela entrada
  dele em `ENDPOINT_OVERRIDES`.
- **A rota** `generations/video` aceita a resolução nomeada pelo navegador. Sem nome, cai na primeira linha daquela
  duração, como hoje — o navegador de antes do deploy continua funcionando.
- **O catálogo que a tela lê** passa a trazer todas as combinações duração × resolução de cada modelo, não só as
  durações.
- **O bloco Gerar Vídeo** ganha os seletores de duração e resolução, e a linha de custo mostra a combinação
  escolhida.
- **A Máquina** ganha o seletor do modelo de vídeo, e o portão passa a ler o preço **do modelo escolhido**.
- **O Roteiro passa a escrever para UM modelo de vídeo** — o padrão —, e a Máquina **acusa antes do clique** as cenas
  cuja duração o modelo escolhido não vende, dizendo o que fazer: trocar o modelo ou reescrever a cena.

**⚠️ Por que este último ponto é da A1, e não da A2 — achado de 13/12.** Hoje o Roteiro escreve durações tiradas da
**união** de todos os modelos de vídeo habilitados (`carregarDuracoesAnimaveis`). Com um modelo só, a união é o que a
Máquina vende. **No instante em que a migration da A2 cadastrar um modelo com outras durações, o Roteiro passa a
poder escrever cena que o modelo padrão não anima** — a «ficha morta» que a decisão de 28/08 proibiu. A A1 fecha
essa porta **antes** de o segundo modelo existir.

**O que não muda:** as duas funções do banco — já recebem duração e resolução. Nenhuma migration.

**Prova, 0 ⚡:**

1. **sem rede**, com um catálogo de ensaio de 2 modelos × 2 durações × 2 resoluções: o pedido leva o que foi
   escolhido; o portão multiplica certo; combinação sem preço é recusada **antes** de qualquer Spark; o Roteiro só
   escreve as durações do modelo para o qual escreve, e trocar o modelo na Máquina acusa as cenas de fora — **0
   submissões**;
2. **as duas simulações R2 verdes** — o teto e a mira, as mesmas contagens de hoje —, mais um caso novo: trocar o
   modelo no meio de um lote não muda **quantas** submissões saem nem **quais**;
3. **na tela**, em `localhost:5599`, com o único modelo de hoje: nada muda de lugar, e o custo continua 210 ⚡.

**⚠️ Fica aberta e não commitada até o primeiro clique pago — que, desde 14/12, só acontece com o áudio pronto. Por
isso a A1 é construída por último na preparação, perto dos testes com voz (§8), e não espera semanas no disco.** A A1 mexe no portão e no pedido que o motorista
despacha — é «onde há dinheiro» (regra 8). Foi o desenho da C2, provada pelo clique da F3: **o primeiro clipe pago da
A2 prova as duas.**

### A2 · Os três primeiros modelos de vídeo — cadastrados desligados; o clipe pago espera o áudio (14/12)

> **Mudou em 14/12 (resposta 8.3):** a migration cadastra os três modelos **desligados** (`enabled = false`). Modelo
> desligado não aparece em seletor nenhum (`src/lib/ai/catalog.ts` lê só os ligados), o banco recusa vídeo nele
> (`VD003`) e o Roteiro não escreve as durações dele (`carregarDuracoesAnimaveis` também lê só os ligados) — **nada
> pode gastar com ele.** O clique pago de cada um acontece **com voz**, e é a mesma migration pequena que o liga.
>
> **✅ A migration está em produção desde 14/12/2026** — `20261214132021_tres_videos_desligados.sql`: a coluna
> `ai_models.model_family` (a 8.7, com CHECK de formato e um caminho por fornecedor dentro da família), os três
> modelos **desligados** e **25 linhas de preço mudo** (Veo 3.1 Lite 6 · Kling 3.0 Standard 13 · Veo 3.1 6, de
> 90 a 1.190 ⚡). Banco de ensaio **23 de 23**, com `submit_video_generation` recusando os três (`VD003`) sem
> lançamento e o controle no Kling 2.1 passando; produção conferida por leitura — 17 modelos, 12 ligados, 26 preços,
> ledger e carteira iguais. **Falta da A2, ainda 0 ⚡:** a entrada de pedido de cada um (o Veo manda a duração como
> `"4s"`, o Kling 3.0 recebe a foto em `start_image_url`, os dois com `generate_audio: false` até a voz) e a prova
> sem rede do corpo — vai junto com a A1, perto dos testes com voz. **O 720p do Kling 3.0 é a confirmar no clipe:**
> a página não tem campo de resolução.

**O que muda.**

- **Uma migration** com as linhas dos três modelos em `ai_models` e as linhas de preço de cada um em
  `ai_model_video_prices` — duração × resolução, Sparks pela regra, custo real em centavos —, tudo saído da A0. O
  padrão continua sendo o Kling 2.1 até o dono dizer outro.
- **Uma entrada em `ENDPOINT_OVERRIDES`** para cada modelo cujo pedido for diferente do padrão.
- **O ritual do `db:push`** inteiro: ensaio no banco de ensaio, os números de antes, o ensaio do push, a aplicação
  e a conferência depois. Nenhuma função nova — a lista dos escritores do ledger não muda, e a trava confere.

**Prova sem rede, 0 ⚡:** para cada modelo, o corpo que sairia para a fal confere com o esquema da página dele (a
duração no formato dele, o som desligado), e o exemplo de resposta da página vira um endereço de vídeo no nosso
leitor.

**A metade do dono — um clique por modelo.** A menor duração, na menor resolução. Antes de cada clique, o pior caso
por escrito: *uma submissão, um débito de N ⚡* — o preço daquela linha. **Se o portão mostrar outro número, o clique
não acontece** (R1). Depois de cada um: 1 geração e 1 lançamento no banco, e 1 pedido no painel da fal, **por id**
([`runbook-conta-fal.md`](runbook-conta-fal.md)).

**O ambiente do clique** é o de todo vídeo: o túnel no comando, nunca no arquivo, e a trava de vida conferindo por
clique.

### A3 · A prateleira cresce — ⚠️ um clipe pago por modelo

Os demais modelos de vídeo **que cabem no mesmo pedido** — outras versões do Kling, LTX, Vidu, Seedance, Sora —, em
lotes que o dono escolhe olhando a tabela da A0. Cada um é o que a A2 foi: linha no catálogo, entrada de pedido se
precisar, prova sem rede e **um** clipe pago.

**A regra da fronteira:** modelo que pede **mais do que o pedido carrega** — várias referências com papel, vídeo de
entrada, áudio de entrada — **não entra por aqui**. É Modo Take, Motion Control ou Voz, cada um com o seu plano (§7).

### A4 · Imagem — ⚠️ uma imagem paga por modelo

> **Mudou em 14/12 (resposta 8.5):** primeiro os geradores **da fal**; o GPT Image 2 direto na OpenAI entra depois,
> como caminho «direto na fonte» (§8.7). **A chave da xAI fica por último.**

- **GPT Image 2, direto na OpenAI** — a chave existe. Um adapter novo (`openai.ts`) pela mesma interface do Google, e
  a migration com o **preço por tamanho**, que hoje falta (`record_generation` recusa tamanho sem preço).
- **Os geradores da fal** — FLUX, Seedream, Ideogram, Recraft, Qwen… —, por um adapter de imagem da fal, começando
  pelos que **aceitam imagem de referência**.
- **Quantas referências cada modelo aceita vira dado do catálogo.** Hoje está no código, por nome de modelo. Com um
  segundo fornecedor, isso decide se a folha da personagem cabe — e é o que a tela e o MCP precisam ler.
- **Grok Imagine** espera a chave da xAI, que é do dono.

Esta fase tem a sua própria «leitura da fonte» antes do código: tamanhos, referências e preço de cada modelo.

### A5 · O painel de modelos — 0 ⚡

- **Uma tela** onde o dono escolhe o modelo padrão de **cada tarefa**: leitura de personagem, leitura de produto,
  Roteiro, imagem e vídeo. É o pedido dele de 21/11.
- **A escolha é do usuário** e mora numa tabela própria, com RLS. O catálogo continua **sem política de escrita**
  (invariante 11): o que o painel grava é preferência, nunca preço.
- **Os adaptadores de texto que faltam** — a OpenAI para a leitura e o Roteiro —, cada um com uma prova paga pequena.
- **A tarifa real do texto sai do código** e vai para o catálogo.

---

## 6. O dinheiro — R1, R2 e R3

| fase | gasta? | pior caso |
|---|---|---|
| A0 | não | 0 ⚡ |
| A1 | não | 0 ⚡ — mas fecha junto com o primeiro clique da A2 |
| A2 | ⚠️ sim | **três cliques, um por modelo; em cada um, uma submissão e um débito.** O número de cada clique sai da A0 e é escrito antes dele |
| A3 | ⚠️ sim | um clique por modelo novo, mesma regra |
| A4 | ⚠️ sim | uma imagem por modelo novo, no tamanho mais barato |
| A5 | só os adaptadores de texto | uma leitura ou um roteiro por modelo novo |

**Ordem de grandeza da A2, para o dono saber o tamanho antes de decidir — hipótese, com os preços citados em
13/12, que a A0 substitui por números lidos:**

| candidato | conta | Sparks pela regra |
|---|---|---|
| Wan (o barato) | 5 s × ~US$ 0,05 = US$ 0,25 → 138 c | ~185 ⚡ |
| Kling novo (o intermediário) | 5 s × ~US$ 0,07 = US$ 0,35 → 193 c | ~260 ⚡ |
| Veo 3.1 *fast*, sem som | 8 s × ~US$ 0,10 = US$ 0,80 → 440 c *(se o clipe mais curto dele for de 8 s; se vender 4 s, a metade)* | ~595 ⚡ |

Somados, **cerca de 1.040 ⚡ da carteira** (saldo de hoje: 3.095 ⚡) e **cerca de US$ 1,40 na fal**. O Veo pesa mais
porque é o mais caro por segundo e, pelo que foi lido até aqui, o clipe mais curto dele é o mais longo — as duas
coisas a A0 confirma.

**R2 — o motorista.** A A1 mexe no que a Máquina despacha. As duas simulações rodam antes de qualquer commit que
toque nela.

**R3 — a fal.** O saldo pré-pago continua sendo o teto de estrago: recarga automática nunca, compras pequenas. Antes
da A2, o dono confere o saldo da fal — os três cliques precisam caber nele, e é só isso que precisa caber.

---

## 7. O que fica de fora — e onde cada coisa mora

Nada aqui foi esquecido: cada linha tem o seu lugar na fila do [`ROADMAP.md`](ROADMAP.md) §4.

| o quê | por que não entra aqui | onde mora |
|---|---|---|
| **Fala e sincronia labial** 📌 | *voz é identidade*: a voz é da personagem, mora na ficha, e a regra do `voice_id` vem antes do primeiro clipe falado. O caminho que dá voz **igual em todo clipe** é o da ElevenLabs mais a sincronia labial | frente de Voz — [`notas-voz.md`](notas-voz.md) |
| **Som nativo dos modelos de vídeo** | daria à personagem uma voz por clipe. Entra desligado (§8.3); o som ambiente pode voltar como fase própria | frente de Voz |
| **Motion Control** 📌 | pede um **vídeo** de entrada — outro pedido, outro bloco | frente própria — item 5 do esboço |
| **Várias referências com papel; quadro final** | é o desenho do Modo Take | [`notas-modo-take.md`](notas-modo-take.md) |
| **Texto para vídeo, sem imagem** | hoje o vídeo nasce de uma imagem, e é a imagem que carrega a personagem | sem data |
| **Estilos de vídeo** — os 9 formatos e os 4 estilos | é a frente 2 | [`ROADMAP.md`](ROADMAP.md) §2.1 e §4 |
| **Carrossel** 📌 · **MCP** 📌 · **Publicação** | frentes próprias | [`ROADMAP.md`](ROADMAP.md) §4 |
| **Padrão por cliente ou por personagem** — modelo, estilo, voz | aqui o padrão é por usuário (A5); o de personagem nasce com os Estilos e com a Voz | frentes 2 e Voz |

---

## 8. As respostas do dono — 14/12/2026: «sim para as seis», com três mudanças

> «Pode ser sim para as 6. No entanto, não faz sentido a gente testar com um modelo para gerar um vídeo, ter custo
> para gerar um vídeo mudo. […] A gente pode fazer toda a instalação, preparar todo o sistema e todas as
> configurações necessárias, mas a gente só vai fazer teste quando tiver o áudio pronto para poder usar.»

> «Sobre a chave […] da xAI, nós não vamos criar ela agora não […]. Nós vamos deixar ela por último.»

> «Vamos utilizar, inicialmente, fazer toda a configuração para utilizar os modelos disponíveis na FAL e depois a
> gente vê quais outros modelos a gente vai trazer de fora, diretamente da fonte.»

> «[…] Os modelos direto da fonte que tiverem instalado, a gente sempre vai ter a opção de usar deles, ou usar
> diretamente no FAL. Então eu preciso de ideia e sugestão da gente implementar isso da melhor forma possível.»

| # | a pergunta de 13/12 | a resposta |
|---|---|---|
| 8.1 | os três primeiros modelos | ✅ **Wan** (o barato), **um Kling novo** (o intermediário), **Veo 3.1** (o topo) — as versões saem da A0 |
| 8.2 | Veo e Sora pela fal ou direto | ✅ **pela fal** — e ele generalizou: **a fal primeiro para tudo**; o «direto na fonte» vem depois, **sempre como opção** (8.7) |
| 8.3 | o som | ✅ entram **mudos no pedido** — **mas nenhum clipe mudo é pago para teste.** Tudo se instala e configura; **os testes pagos esperam o áudio pronto** |
| 8.4 | o preço em Sparks | ✅ custo real × 1,35, arredondado ao múltiplo de 5 |
| 8.5 | a imagem | **mudou:** primeiro os geradores **da fal** (quais, ele escolhe pela tabela de preços da A0); o GPT Image 2 direto na OpenAI depois; **a chave da xAI por último** |
| 8.6 | a ordem | ✅ — reescrita abaixo, por causa da 8.3 |

### A ordem nova — a preparação vai até o fim; o primeiro gasto, só com voz

| passo | o que entrega | gasta? |
|---|---|---|
| 1 · **A0** | ler as páginas dos vídeos **e também** da ElevenLabs na fal, da sincronia labial e do avatar — o áudio passou a vir antes do primeiro teste | 0 ⚡ |
| 2 · **A2 preparada** | os três modelos **cadastrados desligados**, com preço e pedido; e o campo que agrupa os caminhos do mesmo modelo (8.7) | 0 ⚡ — desligado não gasta |
| 3 · **Voz e sincronia labial** 📌 | plano próprio ([`notas-voz.md`](notas-voz.md)), com a ElevenLabs pelos dois caminhos | os primeiros testes de voz podem sair dos **créditos grátis do mês** da ElevenLabs, direto |
| 4 · **A1** | duração, resolução e o modelo de vídeo na Máquina — construída perto do teste, para não esperar semanas sem commit | 0 ⚡, fica aberta até o passo 5 |
| 5 · **Os testes pagos** | cada modelo de vídeo testado **uma vez, já com voz** — o clique que liga o modelo e fecha a A1 e a A2 | ⚠️ sim — pior caso escrito antes de cada clique |
| 6 · depois | Estilos de vídeo (frente 2) · A3 · A4 (fal primeiro) · A5, com a escolha do caminho | — |

### 8.7 · Um modelo, dois caminhos — ✅ aprovada pelo dono em 14/12 («Sim, aprovo»)

**O pedido:** o mesmo modelo (Veo 3.1, Eleven v3, Nano Banana 2…) pode chegar por dois caminhos — **pela fal** ou
**direto na fonte** —, e ele quer sempre poder escolher.

**A proposta, em uma frase:** *cada caminho é uma linha do catálogo, e um campo novo diz «estas linhas são o mesmo
modelo»; a tela mostra um modelo só, com a escolha do caminho ao lado.*

- **Por que cada caminho é uma linha.** Já é assim hoje: cada linha de `ai_models` tem fornecedor, endereço, chave e
  preço próprios — e os dois caminhos do mesmo modelo têm endereço, chave e preço diferentes. Separar «modelo» de
  «caminho» em tabelas novas obrigaria a reescrever as quatro funções que cobram; **agrupar não muda nenhuma.**
- **O que muda:** uma coluna de família em `ai_models` (por exemplo, `veo-3.1`), por migration, sem tocar no
  dinheiro; e a tela agrupa — *«Veo 3.1 · pela fal 595 ⚡ · direto no Google —»*.
- **O caminho padrão de cada modelo** se escolhe no painel (A5). **Caminho sem chave configurada aparece apagado**, com
  o motivo — é o booleano «configurado» que já existe (invariante 11).
- **O histórico fica exato:** a geração grava a linha usada, então sempre se sabe por qual caminho saiu e quanto
  custou.

**Três regras que a proposta traz** — as duas primeiras vêm das travas de dinheiro:

1. **Trocar de caminho é escolha antes do clique**, com o preço daquele caminho na tela (R1). Nunca automática.
2. **Se um caminho falhar, o sistema não tenta sozinho pelo outro** — seria resubmissão automática, o que a R2
   proíbe. Ele mostra o erro e oferece o outro caminho, com o preço.
3. **A voz tem dono de conta.** Uma voz criada direto na ElevenLabs mora naquela conta e pode não existir pela fal; e
   um clone de voz feito pela fal **some depois de 7 dias sem uso** *(citado num guia da fal, a confirmar na A0)*.
   Como *voz é identidade*, **a voz da personagem guarda por qual caminho ela fala**. As vozes prontas da biblioteca
   da ElevenLabs talvez funcionem pelos dois — a A0 confirma.

**O que fica para depois, por quê:** vídeo direto na fonte (o Veo no Google) não tem o retorno assinado da fal — pede
outro jeito de esperar o vídeo ficar pronto. Por isso a fal vem primeiro, como ele decidiu, e o caminho direto de
vídeo é fase própria quando chegar a vez.

**A chave da ElevenLabs direta é do dono** (regra 9 de Segurança): ele cria na conta dele e põe no `.env.local` e na
Vercel quando a frente de Voz abrir.

---

## 9. Status das fases

| fase | o que entrega | status |
|---|---|---|
| A0 | a tabela «candidatos lidos» — vídeo, ElevenLabs, sincronia labial e avatar —, com o preço de cada um | ✅ **14/12** — 10 modelos de vídeo e 12 de voz, sincronia, avatar e Motion Control lidos; **os três escolhidos pelo dono: Veo 3.1 Lite, Kling 3.0 Standard, Veo 3.1** |
| A1 | duração e resolução à escolha; o modelo de vídeo na Máquina | 🟡 **o bloco Gerar Vídeo já escolhe tudo** (§10, 14/12): linha → versão, qualidade, duração, proporção e som. **Falta a Máquina** — hoje ela fica no modelo padrão, em 720p, muda (`src/lib/video/machine-model.ts`); levar a escolha até ela mexe no motorista (R2). **Desenho pronto em 29/12, em espera a pedido do dono** |
| A2 | os três primeiros modelos de vídeo; ligados no teste com voz | 🟡 **ligados em 14/12, com os outros cinco de Kling e Veo** (decisão do dono), e a entrada de pedido de cada um escrita e provada sem rede (§10). **O primeiro clique pago com som foi o Veo 3.1 Fast, em 26/12** (§10.5); os outros esperam cada um o seu |
| A3 | a prateleira de vídeo cresce | 🟡 **12 modelos cadastrados em 14/12** (§10) — Kling 6, Veo 3, Seedance 3, **todos ligados** (o Seedance por último, depois de o código novo estar no site). Leva seguinte: Wan e outros, quando o dono pedir |
| A4 | imagem — **os geradores da fal primeiro**; GPT Image 2 direto depois; xAI por último | 🟡 **o GPT Image 2 pela fal, alta e média** (§11, 19/12) — no ar, com o clique do dono no mesmo dia. Faltam os outros geradores da fal, o caminho direto e a xAI |

| A5 | o painel de modelos — com a escolha do caminho, fal ou direto (8.7) | ⏳ |

---

## 10. O catálogo de vídeo completo e a barra de configuração — 14/12/2026, à noite

> «Tudo precisa ser possível configurar na parte de configuração do vídeo. Antes de enviar para geração, a gente
> precisa ter como configurar a questão da qualidade, a proporção, o tamanho do vídeo, que é o tempo ali dele, a
> duração. […] Eu quero todos os modelos implementados. Os Kling, Seedance, todos os modelos do Seedance lá, os do
> Veo. E dentro da parte de cada modelo, eu quero ter a possibilidade também de escolher qual o modelo.»
>
> «Só que, para não ficar aquela montoeira de modelos, a gente traz só os modelos mais recentes, os melhores e mais
> recentes.»

### 10.1 O que o dono decidiu

1. **A sincronia labial é a do Kling** (resposta 8.7 do [`plano-voz.md`](plano-voz.md)). Ela exige lado de 720 px ou
   mais, e os clipes do Kling 2.1 saem com 716: **quem se ajusta é o motor**, não a escolha do fornecedor.
2. **Tudo se configura antes do clique**, no próprio bloco: modelo, qualidade, duração, proporção e som.
3. **Linha → versão.** Escolhe-se a linha (Kling, Veo, Seedance) e, dentro dela, a versão.
4. **Só os mais recentes e melhores** de cada linha. Das 22 páginas lidas, **12 entraram**; as outras 10 ficaram
   marcadas «para depois» em `scratchpad\a3-fonte\tarifas.json` (Kling 3.0 4K, Turbo e O3, Kling 2.6 e 2.5,
   Seedance 2.0 Fast e Mini).
5. **Referência: Higgsfield e Magnific** — o que se levou de lá: o preço no botão de gerar, o resumo da escolha numa
   linha, a proporção «da imagem» como padrão, e avisar o que muda o preço antes do clique.

### 10.2 Os 12 modelos — lidos do banco de produção em 14/12

| modelo | duração | qualidade | som do modelo | proporção | a partir de (720p ou mais) | no site |
|---|---|---|---|---|---|---|
| **Kling 4.5 Preview** | 3 a 45 s | 480p · 1080p | não | da imagem | 445 ⚡; 550 ⚡ desde 28/12 | ligado |
| **Kling 4.0** | 3 a 30 s | 720p · 1080p · 4K | não | da imagem | 355 ⚡ | ligado |
| **Kling 4.0 Flash** | 3 a 20 s | 720p | não | da imagem | 215 ⚡ | ligado |
| **Kling 3.0 Pro** | 3 a 15 s | 1080p | sim | da imagem | 250 ⚡ · com som 380 ⚡ | ligado |
| **Kling 3.0 Standard** | 3 a 15 s | 720p | sim | da imagem | 190 ⚡ · com som 285 ⚡ | ligado |
| **Kling 2.1** *(o padrão; descontinuado na fal)* | 5 s | 720p | não | da imagem | 210 ⚡ | ligado |
| **Veo 3.1** | 4 · 6 · 8 s | 720p · 1080p · 4K | sim | da imagem · 16:9 · 9:16 | 595 ⚡ · com som 1.190 ⚡ | ligado |
| **Veo 3.1 Fast** | 4 · 6 · 8 s | 720p · 1080p · 4K | sim | da imagem · 16:9 · 9:16 | 300 ⚡ · com som 450 ⚡ | ligado |
| **Veo 3.1 Lite** | 4 · 6 · 8 s | 720p · 1080p | sim | da imagem · 16:9 · 9:16 | 90 ⚡ · com som 150 ⚡ | ligado |
| **Seedance 2.5** | 4 a 30 s | 480p a 4K | sim, no mesmo preço | da imagem | 1.410 ⚡ | ligado |
| **Seedance 2.5 Flash** | 4 a 30 s | 480p · 720p | sim, no mesmo preço | da imagem | 900 ⚡ | ligado |
| **Seedance 2.0** | 4 a 15 s | 720p · 1080p | sim, no mesmo preço | seis, de 21:9 a 9:16 | 905 ⚡ | ligado |

**661 linhas de preço** (236 com som), todas na régua da casa — centavos = teto(US$ × 550); Sparks =
teto(centavos × 1,35 ÷ 5) × 5. **O teto entre os ligados é 12.230 ⚡** (Kling 4.0, 30 s em 4K); o do catálogo inteiro,
40.990 ⚡ (Seedance 2.5, 30 s em 4K). O preço de cada escolha aparece no botão antes do clique.

**28/12/2026 · a fal subiu o Kling 4.5 Preview**, de US$ 0,049 para 0,066 por segundo em 480p e de 0,197 para 0,246 em 1080p. A migration
`20261228121032` trocou as 86 linhas dele; em 5 s, 185 → 250 ⚡ e 735 → 915 ⚡. Os outros 17 modelos com preço foram relidos no
mesmo dia, sem mudança.

### 10.3 O que foi construído

- **Banco** — `supabase/migrations/20261214182206_catalogo_video_completo.sql`, **em produção**: `ai_models.model_line`
  e `ai_models.aspect_ratios`; `ai_model_video_prices.with_audio` — **o som do modelo é dimensão de preço**, e a
  chave única passa a ser (modelo, duração, resolução, som); `submit_video_generation` ganha `p_with_audio` (grava em
  `params`) e `complete_video_generation` relê o preço com ele. **Nenhuma função nova escreve no ledger.**
- **O pedido de cada modelo** — `src/lib/providers/fal.ts`: uma forma por família de rota (Kling 4.x manda a duração
  como número e a foto em `start_image_url`; Kling 3.0, duração em texto e `start_image_url`; Veo, `"4s"`; Seedance,
  `image_url`). **`generate_audio` vai sempre por extenso** — os três provedores ligam o som sozinhos quando o campo
  falta, e com som custa mais.
- **Servidor** — `src/lib/generation/video-generate.ts`: o pedido traz qualidade, som e proporção; o preço é a
  **linha exata** do catálogo (duração × qualidade × som) ou recusa, antes de qualquer ida ao provedor.
- **As escolhas, num arquivo só** — `src/lib/video/video-options.ts`, puro, usado pela tela e pelo servidor: o que o
  modelo vende, o padrão (**mudo e nunca abaixo de 720p** — o piso da sincronia do Kling), e o reencaixe quando se
  troca de modelo com uma escolha guardada.
- **A barra** — `src/components/nodes/video-config.tsx`, dentro do bloco Gerar Vídeo: linha → versão, qualidade,
  duração (botões até seis opções, régua acima disso), proporção («Da imagem» + as do modelo) e a chave «Som do
  modelo» com o acréscimo dito (`+155 ⚡`). O botão diz o preço e, embaixo, o resumo:
  *«Veo 3.1 Lite · 720p · 4s · 9:16 · com som»*.
- **A Máquina não mudou.** Ela e o Roteiro leem o modelo **padrão** (`src/lib/video/machine-model.ts`), em 720p, mudo.
  Antes, o Roteiro lia as durações de **todo** modelo ligado — com nove ligados, escreveria cenas que a Máquina não
  anima; o conserto está neste mesmo pacote.

### 10.4 As provas — 0 ⚡, sem rede (`scratchpad\evidencias\catalogo-a3\`)

| prova | resultado | arquivo |
|---|---|---|
| a migration no banco de ensaio — o que existia não muda, a régua, as recusas, um lançamento por clipe, os escritores do ledger | **38 de 38** | `banco-a3-r2-enxuto.md` |
| a ação de servidor inteira, com o SDK da fal de verdade e a rede falsa — o corpo do pedido de cada modelo, o preço, as 8 recusas sem pedido | **37 de 37** | `servidor-a3-r2.md` |
| a barra desenhada a partir do catálogo — cada modelo mostra só o que vende | **20 de 20** | `tela-a3-r2.md` |
| **a barra no Chrome** (perfil «Jorge Alves - DevIA», porta 5599, sem imagem ligada e sem clicar em Gerar): o preço no botão contra o catálogo, o resumo, a régua, a chave de som | **12 combinações, 12 iguais** · 0 erros no console | `tela-chrome-a3.md` |

**Produção, antes → depois da migration** (MCP, só leitura): modelos 17 → 25; de vídeo 4 → 12; preços de vídeo
26 → 661; gerações 720 → 720; lançamentos 116 → 116; ledger = carteiras = 3.095 nos dois; migrations 43 → 44.

### 10.5 O que está aberto

- ✅ **O primeiro clipe pago com som saiu em 26/12/2026:** Veo 3.1 Fast, 720p, 9:16, 6 s, 670 ⚡. Outro, de 8 s, em 29/12, 895 ⚡. Antes, sem som: Kling 3.0
  Standard em 15/12 (315 ⚡) e Veo 3.1 Lite em 19/12 (90 ⚡). A proposta de 14/12 — Veo 3.1 Lite, 4 s, com som, 150 ⚡ — virou o primeiro teste do bloco
  «Criar um vídeo» ([plano](plano-modulos.md)).
- ✅ **O clipe que volta, medido** nos dois com som: 720 × 1280, H.264, com áudio AAC estéreo de 48 kHz.
- ⚠️ **A montagem do filme ainda não junta esses dois:** 4 de 4 combinações falham, porque o áudio do Veo começa um instante antes do zero. O conserto juntou 4 de 4 numa
  cópia (29/12) e espera a Máquina.
- ~~**Ligar o Seedance**~~ ✅ **ligado em 14/12**, depois do commit `cafc4c8` no site (o código antigo o pediria em 720p
  com som cobrando o preço de 480p — por isso esperou). A barra com as três linhas: 12 de 12, sem rede
  (`tela-a3-seedance-r2.md`). **Nenhum clipe do Seedance foi gerado; os preços dele são os mais altos do catálogo.**
- **Trocar o padrão**: o Kling 2.1 está descontinuado na fal. Só depois de um modelo novo provado com clipe.
- **A mesma barra na Máquina** (A1) — mexe no motorista: simulações da R2 antes de qualquer commit.
- **A escolha guardada acompanha a troca de modelo** — visto na tela: com «4K · 8s · som» guardados, clicar na linha
  Veo abre o Veo 3.1 em 4K, 8 s, com som (3.565 ⚡). O preço está no botão antes do clique; **se trocar de linha deve
  voltar ao padrão é pergunta para o dono.**

---

## 11. GPT Image 2 pela fal — alta e média, 1K, 2K e 4K — 19/12/2026

**Por que agora.** Na madrugada de 19/12 os dois Nano Banana e o Muse recusaram **12 de 12** pedidos do provador
virtual com o baby doll e a Soraia, de todos os jeitos (com ficha, com foto, com e sem a foto de costas da peça, no
Modo de criação e no padrão), todos a 0 ⚡. O mesmo pedido, feito pelo dono no ChatGPT, saiu. **Decisão do dono, no
mesmo dia:** pôr o GPT Image 2 para funcionar, pela fal, **em alta e em média, nos três tamanhos** — e deixar o motor
pronto para o caminho direto na OpenAI, como opção (§8.7).

**O que se leu na fal (19/12):** `openai/gpt-image-2` (só texto) e `openai/gpt-image-2/edit` (até 16 referências,
«image URLs or base64 data URIs»); tamanho livre — lados múltiplos de 16, lado maior até 3.840, proporção até 3:1,
entre 655.360 e 8.294.400 pixels; qualidade `low`/`medium`/`high`; `sync_mode` devolve a imagem na resposta; filtro de
segurança ligado por padrão (**fica ligado** — desligar é só para quem a fal autoriza). O preço publicado é por
qualidade e tamanho, «incluindo uma imagem de entrada»; referência a mais custa tokens de imagem (US$ 8 / 1M) que a
resposta **não informa**. **A página não diz quanto tempo uma imagem leva.**

**Como entra — sem tocar em nenhuma função que cobra:**

- **Duas linhas do catálogo, no fornecedor `fal`:** `openai/gpt-image-2` (**alta**) e `openai/gpt-image-2-medium`
  (**média**). A qualidade é parte do que se vende, como uma versão: cada linha tem o seu preço por tamanho em
  `ai_model_image_prices`, e `record_generation` lê como lê o do Nano Banana. Uma coluna de qualidade mexeria nas
  quatro funções do ledger; duas linhas não mexem em nenhuma.
- **As famílias (8.7):** `gpt-image-2` e `gpt-image-2-medium` — quando o caminho direto entrar, as linhas da OpenAI
  entram nas mesmas famílias, uma por fornecedor, e a tela agrupa.
- **O preço, pela régua da casa** (centavos = teto(US$ × 550); Sparks = teto(centavos × 1,35 ÷ 5) × 5), sobre a
  linha da tabela da fal que cobre o tamanho mais pesado de cada faixa:

  | | 1K (até 1024×1024) | 2K (até 2560×1440 em pixels) | 4K (até 3840×2160) |
  |---|---|---|---|
  | alta | US$ 0,219 → **165 ⚡** | US$ 0,234 → **175 ⚡** | US$ 0,413 → **310 ⚡** |
  | média | US$ 0,061 → **50 ⚡** | US$ 0,068 → **55 ⚡** | US$ 0,113 → **90 ⚡** |

  *(A tabela mandada ao dono dizia 45 e 95 na média; a conta pela régua dá 50 e 90 — vale a régua.)*
- **O tamanho em pixels** sai da proporção: lado maior 1.024 / 2.048 / 3.840, arredondado a 16, com o teto de
  pixels de cada faixa (1K ≤ 1.048.576; 2K ≤ 3.686.400; 4K ≤ 8.294.400) e o piso de 655.360. Assim nenhuma imagem
  sai maior que a linha de preço que a cobre.
- **O motor é um só, para os dois caminhos:** `src/lib/providers/gpt-image.ts` — função pura que dá a qualidade e o
  tamanho em pixels. O adaptador da fal usa hoje; o adaptador direto da OpenAI vai usar a mesma, sem copiar regra.
- **O tempo.** O GPT Image 2 em alta pode passar de um minuto. A rota do canvas sobe o `maxDuration` de 60 para
  **300** (o teto da Vercel com fluid compute), e o adaptador espera até **240 s** pelo GPT. Continua sendo imagem
  dentro do pedido (invariante 1); só o relógio cresce. **Se a fal estourar o tempo, ela cobra a gente e a imagem se
  perde** — o pior caso do nosso lado é uma imagem paga à fal, nunca uma cobrança na carteira de quem usa.
- **O custo real** (`lib/ai/pricing.ts`) grava o preço da tabela por tamanho. As referências a mais não entram, porque
  a fal não as informa: **o primeiro clique é conferido no painel da fal, por id** (runbook), e o preço se ajusta se
  a régua não fechar.

**O caminho direto na OpenAI — preparado, não ligado.** A linha `gpt-image-2` da OpenAI continua «em breve». Para
ligar falta: o adaptador `openai-image.ts` (pequeno, sobre o mesmo `gpt-image.ts`), a linha de qualidade média, os
preços por tamanho e a família nas linhas que já existem — **isto reescreve uma linha do catálogo, e espera o ok do
dono** — e um clique pago por caminho.

**A prova:** a 0 ⚡, o pedido montado sem rede para as 2 qualidades × 3 tamanhos × 10 proporções (pixels dentro dos
limites da fal e da faixa de preço); a migration no banco de ensaio, com o preço lido por `record_generation`;
modelo sem tabela recusado antes de qualquer chamada. **A metade do dono:** um clique no GPT Image 2 alta, 2K,
quantidade 1 — **pior caso 175 ⚡** na carteira e **uma** imagem na fal.

| passo | status |
|---|---|
| plano escrito | ✅ 19/12 |
| catálogo, adaptador e prova a 0 ⚡ | ✅ 19/12 — migration em produção (28 modelos, 13 preços, extrato igual); adaptador 21/21, banco de ensaio 24/24, mutantes 4 de 5 vermelhos (o do tamanho sobrevive porque a regra de pixels também recusa o 512); código no disco |
| o clique do dono | ✅ 19/12 — 9 cliques em alta 1K: 5 gerados (−165 cada, 5 lançamentos, 5 arquivos), 4 recusados a 0 ⚡; a fal, pelo saldo que o dono leu, ≈ US$ 0,12–0,13 por imagem gerada (§11.1) |

### 11.1 · O primeiro uso, 19/12/2026 — o que a conta mostrou

- **No banco:** 9 gerações no GPT Image 2 · alta, 1K, 9:16 — **5 geradas, cada uma com um lançamento de −165 e um
  arquivo; 4 recusadas, sem lançamento.** Carteira 2.261 → 1.436, igual à soma do extrato.
- **Na fal, pelo saldo que o dono leu no painel:** 3,95 → 3,82 → 3,70 → 3,58 — **US$ 0,12 a 0,13 por imagem
  gerada**, com 2 ou 3 referências. O nosso custo real gravou **121 centavos** por imagem (US$ 0,219, a linha 1024×1024
  da tabela); o de verdade é perto de **70**. O 9:16 em 1K sai com 608×1088 pixels, bem abaixo do teto da faixa, e a
  tabela da fal é cobrada pelo tamanho que sai. **O preço de 165 ⚡ fica como está** até haver medida no 2K e no 4K;
  baixar é decisão do dono, com os números na mão.
- **A conferência por id** (`runbook-conta-fal.md`) continua sendo do dono, no painel; o saldo bate com 3 das 5
  imagens que ele acompanhou.
- **As recusas** voltam da fal como 422, *«The content could not be processed»*, sobre o prompt — o moderador da
  OpenAI, antes de desenhar. Ficavam gravadas como *«declined to animate this»*, o texto da porta de vídeo; desde
  19/12 a porta diz *«declined this request»* para vídeo e imagem.
