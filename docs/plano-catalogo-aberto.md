# Catálogo aberto — vídeo primeiro: escolher o melhor modelo e o mais barato

> **Status:** 📝 **PLANO ESCRITO em 13/12/2026 — esperando a conferência do dono.** Nenhuma fase executa antes
> (regra 9 do [`CLAUDE.md`](../CLAUDE.md)). O que ele já decidiu está no §2; as **seis perguntas** que faltam, cada
> uma com a recomendação, estão no §8.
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

**⚠️ Fica aberta e não commitada até o primeiro clique da A2.** A A1 mexe no portão e no pedido que o motorista
despacha — é «onde há dinheiro» (regra 8). Foi o desenho da C2, provada pelo clique da F3: **o primeiro clipe pago da
A2 prova as duas.**

### A2 · Os três primeiros modelos de vídeo — ⚠️ um clipe pago por modelo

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

## 8. Perguntas para o dono

**8.1 · Os três primeiros modelos de vídeo.** Você nomeou Kling, Veo e Wan. **Recomendo exatamente os três, um por
faixa:** Wan (o barato), um Kling novo (o intermediário) e o Veo 3.1 (o topo). A versão exata de cada um sai da A0,
com o preço lido.

**8.2 · Veo e Sora: pela fal ou direto no Google e na OpenAI?** A regra da casa (Decisão 2 da arquitetura) diz
*direto na fonte quando a conta de desenvolvedor é viável* — e as duas são. **Recomendo pela fal, registrando a
exceção:** todo o caminho de vídeo que foi provado com dinheiro (fila, retorno assinado, reconciliação, o teto do
saldo pré-pago) é o da fal, e direto cada fornecedor pediria o seu próprio caminho. A troca depois é barata: mexe só
na camada de adapters, modelo a modelo. **Se a resposta for «direto»:** o Veo sai da primeira leva e vira fase
própria — pelo que se sabe da API do Google (*a confirmar na documentação*), o vídeo lá é uma operação que se
consulta, sem retorno assinado: outro caminho assíncrono, a desenhar —, e o topo da primeira leva passa a ser um
Kling de topo.

**8.3 · O som.** **Recomendo os modelos entrarem mudos nesta frente** — o som desligado no pedido —, e a fala vir
pela frente de Voz, com ElevenLabs e sincronia labial, para a voz ser **da personagem**. É também mais barato: o som
encarece o segundo.

**8.4 · O preço em Sparks.** **Recomendo a regra de sempre:** custo real lido da página × 1,35, arredondado ao
múltiplo de 5, com o câmbio fixo do código.

**8.5 · A imagem.** **Recomendo o GPT Image 2 primeiro**, direto na OpenAI (a chave existe), e depois os geradores
da fal que aceitam referência. Dois pedidos para você: **quais geradores da fal interessam** (FLUX, Seedream,
Ideogram, Recraft, Qwen) e **se você cria a chave da xAI** para o Grok Imagine.

**8.6 · A ordem.** **Recomendo:** A0 → A1 → A2 (três modelos funcionando) → **a frente 2, Estilos de vídeo** → e só
então A3, A4 e A5, intercaladas com **Voz e sincronia labial** e **Motion Control**, que você pediu para não ficarem
de lado. Três modelos bem escolhidos já atendem o dia a dia; o que muda o resultado em seguida é o estilo chegar ao
vídeo.

---

## 9. Status das fases

| fase | o que entrega | status |
|---|---|---|
| A0 | a tabela «candidatos lidos», com o preço de cada um | ⏳ espera o plano aprovado |
| A1 | duração e resolução à escolha; o modelo de vídeo na Máquina | ⏳ |
| A2 | os três primeiros modelos de vídeo | ⏳ |
| A3 | a prateleira de vídeo cresce | ⏳ |
| A4 | imagem — GPT Image 2 e os geradores da fal | ⏳ |
| A5 | o painel de modelos | ⏳ |
