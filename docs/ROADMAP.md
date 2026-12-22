# ROADMAP — o mapa vivo

**Interface conferida · 19/12** — [P6.5 Direção de movimento](plano-video-p65.md). [E6 · Motion Control e biblioteca do Arsenal](plano-motion-control.md) em implementação local. Trechos de 4 a 30 s e biblioteca privada. Catálogo ativo em produção. Verificação paga pendente.

> **O checklist que nunca existiu.** Quanto do esboço original existe, e em que ordem
> falta o resto. **A régua da ordem mudou em 13/12/2026:** deixou de ser o caminho até um
> post publicado e passou a ser **o sistema pronto para o dia a dia de geração — vídeo
> primeiro, com escolha de modelo** (§4).
>
> Lido do código e do banco em **16/09/2026** — **o §1.4 (catálogo) e os números do §1.2 e
> do §1.7 relidos em 13/12/2026** —, não da memória. Onde este arquivo e o
> código discordarem, **o código vence** — e o arquivo se corrige no mesmo dia.
>
> Não substitui ninguém: [`ESTADO.md`](ESTADO.md) diz o que está provado e o próximo
> gesto; cada `plano-*.md` diz o detalhe da frente em curso; [`decisoes.md`](decisoes.md)
> diz o porquê. **Este responde o que nenhum dos três responde sozinho: onde estamos no
> mapa inteiro.**

---

## 0 · O número, primeiro

| | |
|---|---|
| **Esboço inicial — 15 itens** | **6 FEITOS · 7 PARCIAIS · 2 NÃO** (§2) |
| **A fila, reordenada pelo dono em 13/12/2026** | **agora: 2 frentes** — o catálogo aberto (vídeo primeiro) e os estilos de vídeo (§4) |

**Fechadas:** *o produto diz o que é* (11/12) e *Clientes e fluxos* (13/12). **Agora:** o
**catálogo aberto, vídeo primeiro** — poder escolher o melhor modelo e o mais barato — e os
**estilos de vídeo** (UGC, POV, unboxing, provador…). **Por último:** o módulo Publicação, com
sistema próprio do TKS. **Estacionado:** o Modo Rápido, até o dono ver necessidade.

**📌 Não podem ficar de lado** *(dono, 13/12)*: a **sincronia labial**, com a voz da ElevenLabs; o **Motion
Control**; o **carrossel**; e o **MCP** — §2.1. **O plano da frente 1 foi aprovado em 14/12 — os testes pagos só com o áudio pronto; a fal primeiro:**
[`plano-catalogo-aberto.md`](plano-catalogo-aberto.md).

*De 16/09 a 13/12 a régua era o caminho até o primeiro post publicado — produto → Modo Rápido
→ formatos IG + legenda → carrossel → Publicação.*

---

## 1 · Inventário do que existe

Cada linha diz onde vive. Código lido por `git grep`/`find`; banco lido pelo MCP Supabase,
somente leitura, no mesmo dia.

### 1.1 Nodes do canvas — 11 tipos

Registrados em `src/components/canvas/flow-canvas.tsx:50-62`.

| `type` | arquivo | o que é |
|---|---|---|
| `character` | `src/components/nodes/character-node.tsx` | o cartão do character sheet |
| `generator` | `src/components/nodes/generator-node.tsx` | **Gerar Imagem** — a anatomia normativa (invariante 12) |
| `video-generator` | `src/components/nodes/video-generator-node.tsx` | **Gerar Vídeo** — fal → Kling |
| `storyboard` | `src/components/nodes/storyboard-node.tsx` | o **Roteiro** (Ciclo 2) |
| `machine` | `src/components/nodes/machine-node.tsx` | a **Máquina** (Ciclo 3) |
| `result` | `src/components/nodes/result-node.tsx` | **Resultado** |
| `input-image` | `src/components/nodes/input-image-node.tsx` | Input · Imagem |
| `input-product` | `src/components/nodes/input-product-node.tsx` | Input · Produto — Nome, até 5 fotos, Descrição e **«Ler a foto · N ⚡»** (F1, 23/11); o texto do card vira palavra no prompt (F2, 10/12) |
| `input-pose` | `src/components/nodes/input-pose-node.tsx` | Input · Pose/Ângulo |
| `input-sheet` | `src/components/nodes/input-sheet-node.tsx` | Input · Character Sheet |
| `product` | `src/components/nodes/legacy-product-node.tsx` | **lápide** do cartão Produto do Arsenal: não lê nada, só existe para um grafo salvo antes de 10/08 não perder o cartão em silêncio |

Os quatro `input-*` são a prateleira de tipos da v1 ([`nodes-geracao.md`](nodes-geracao.md) §3.1).

### 1.2 Tipos de trabalho

| o quê | valores | onde vive |
|---|---|---|
| `job_kind` — o trabalho de **texto** | `roteiro` · `estruturar` · `cena` | `src/lib/storyboard/contract.ts:85`; preço em `ai_model_text_prices` |
| `media_kind` — o tipo da **geração** | `image` · `video` · `text` | enum do banco, coluna `generations.media_kind` |

Gerações `succeeded` no banco em 13/12: **49 imagens · 35 vídeos · 5 textos** — 89 de 720 linhas
(574 `failed` · 57 `canceled`). *Em 16/09 eram 48 · 35 · 5.*

### 1.3 Presets de formato — a proporção existe, o pixel do canal não

`src/config/format-presets.json` — **6 presets**, e **nenhum nomeia pixel**. O preset diz a
proporção; o modelo decide o tamanho (`resolveFormat` em `src/lib/generation/presets.ts:163`,
e o vocabulário `IMAGE_SIZES = 1K · 2K · 4K` em `:211`).

| preset | proporção | pixel que o esboço pede | pixel que **sai**, segundo o banco |
|---|---|---|---|
| `instagram_feed_retrato` *(padrão)* | 4:5 | 1080 × 1350 | **1856 × 2304** — Nano Banana 2, 2K (n = 1). Razão 0,806, não 0,800 |
| `quadrado` | 1:1 | 1080 × 1080 | não medido |
| `stories_reels_tiktok` | 9:16 | 1080 × 1920 | **1536 × 2752** — Nano Banana 2, 2K (n = 8). Razão 0,558, não 0,5625 |
| `youtube_thumbnail` | 16:9 | 1280 × 720 | não medido |
| `retrato_classico` | 3:4 | 1080 × 1440 (IG vertical) | não medido |
| `paisagem_classica` | 4:3 | — (não está no esboço) | não medido |

📌 **Dois achados, os dois medidos:**

1. **Nenhum arquivo sai no pixel do canal.** O 4:5 de 2K tem quase o dobro do lado do
   1080 × 1350 — e **nem é 4:5 exato**. Hoje nada redimensiona nem recorta para o canal.
   *A ferramenta já está em casa:* `sharp` é dependência declarada (`package.json:22`), usada
   pelas miniaturas em `src/lib/assets/thumbnail.ts`.
2. **O banco não sabe o pixel de quase nada:** `assets.width`/`height` estão preenchidos em
   **9 de 48** imagens e em **0 de 35** vídeos. *"não medido"* acima quer dizer isso — o dado
   não existe, não que ninguém olhou.

Fora do alcance de qualquer preset hoje: TikTok Shop, Pinterest, capa de perfil, banner de
canal, e os formatos de anúncio do YouTube e da Rede de Display que o esboço lista nas
páginas 7 a 10.

### 1.4 Catálogo de modelos — o que está no banco × o que tem adapter

*Relido do banco (MCP, só leitura), do código e da sonda de chaves em **13/12/2026**.*

**5 fornecedores** em `ai_providers`, **14 modelos** em `ai_models` — 12 ligados, 2 desligados.
**Linha no catálogo não é modelo usável** (invariante 2): quem decide é
`src/lib/providers/registry.ts`, por fornecedor — e só **três** têm adapter. **Chaves**
(`npm run probe:keys`, 13/12): Anthropic ✓ · Google ✓ · fal ✓ · OpenAI ✓ · **xAI sem chave**.

| capability | fornecedor | modelo | preço | adapter |
|---|---|---|---|---|
| `extraction` | Anthropic | Claude Sonnet (`claude-sonnet-5`) — padrão da leitura de personagem | 20 ⚡ | ✅ `anthropic.ts` |
| `extraction` | Anthropic | Claude Opus (`claude-opus-5`) | 30 ⚡ | ✅ |
| `extraction` · `translation` | Anthropic | Claude Haiku (`claude-haiku-4-5`) | 4 ⚡ · a tradução é trabalho interno, sem cobrança | ✅ |
| `text_gen` · `extraction` | Google | Gemini 3.7 Flash — padrão do Roteiro **e da leitura de produto** | roteiro 15 ⚡ · estruturar 15 ⚡ · cena 5 ⚡ · leitura 4 ⚡ | ✅ `google.ts` — escreve o Roteiro e lê **produto**; **não lê personagem** (mapa próprio no `registry.ts`) |
| `extraction` | Google | Gemini 2.5 Flash · Gemini 2.5 Pro | 4 ⚡ · 10 ⚡ | **desligados** (`enabled = false`) |
| `extraction` | OpenAI | GPT-5 mini · GPT-5 | 4 ⚡ · 10 ⚡ | ❌ não existe `openai.ts` — **a chave existe** |
| `extraction` | xAI | Grok 4 | 10 ⚡ | ❌ não existe `xai.ts`, **nem a chave** |
| `image_gen` | Google | Nano Banana 2 (`gemini-3.1-flash-image`) — padrão | 1K 50 ⚡ · 2K 75 ⚡ · 4K 110 ⚡ | ✅ |
| `image_gen` | Google | Nano Banana Pro (`gemini-3-pro-image`) | 1K 100 ⚡ · 2K 100 ⚡ · 4K 180 ⚡ | ✅ |
| `image_gen` | OpenAI | GPT Image 2 | 125 ⚡ de base, **sem preço por tamanho** | ❌ «(em breve)» — o caminho direto; **pela fal, ✅ desde 19/12/2026** (linha abaixo) |
| `image_gen` | fal.ai | GPT Image 2 · alta e · média (`openai/gpt-image-2`, `…-medium`) | alta 1K 165 · 2K 175 · 4K 310 ⚡ · média 50 · 55 · 90 ⚡ | ✅ `fal-image.ts` + `gpt-image.ts` ([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §11) |
| `image_gen` | xAI | Grok Imagine | 55 ⚡ de base, **sem preço por tamanho** | ❌ «(em breve)» — e sem chave |
| `video_gen` | fal.ai | Kling 2.1 *standard*, image-to-video — padrão (**o único até 14/12**; desde então são 12 — [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §10) | 5 s · 720p = 210 ⚡ (custo real R$ 1,54) — a única linha de `ai_model_video_prices` | ✅ `fal.ts` |

**O que isso quer dizer:**

- Dos **nove nomes** que o esboço queria poder escolher — Nano Banana, Grok, GPT, Sora, Claude,
  Kling, Seedance 2.0, Dreamina, Gemini —, **três produzem algo de fato**: Nano Banana desenha,
  Gemini escreve o roteiro (e lê o produto), Kling anima. Claude lê a foto e traduz a ficha, mas
  não desenha nem anima. Grok e GPT estão só no catálogo. **Sora, Seedance e Dreamina nem estão
  cadastrados.**
- ⚠️ **GPT Image 2 e Grok Imagine não são "só o adapter".** O bloco Gerar Imagem **sempre
  nomeia um tamanho** (`DEFAULT_IMAGE_SIZE = "2K"`, `presets.ts:224`), e `record_generation`
  **recusa** tamanho sem linha de preço (`GN005`,
  `supabase/migrations/20260816185559_text_generation_catalog.sql:486`). Os dois **não têm**
  linha em `ai_model_image_prices` — então cada um precisa de **adapter + migration** com o
  preço por tamanho. **A OpenAI já tem chave; a xAI, não.**
- **Quem lê foto:** a Anthropic (personagem e produto) e, **desde 23/11, o Gemini 3.7 Flash —
  só produto** (resposta 9.3 do [`plano-produto-diz.md`](plano-produto-diz.md)). OpenAI e xAI
  têm modelos de extração cadastrados e nenhum adapter.

#### O vídeo, medido em 13/12 — um modelo, um preço, um pedido estreito

| o quê | hoje | onde vive |
|---|---|---|
| modelos de vídeo | **12 cadastrados e ligados desde 14/12** — Kling (4.5 Preview, 4.0, 4.0 Flash, 3.0 Pro, 3.0 Standard, 2.1), Veo (3.1, 3.1 Fast, 3.1 Lite) e Seedance (2.5, 2.5 Flash, 2.0); em 13/12 era **1**, o Kling 2.1 | `ai_models` |
| preços | **1 linha** — 5 s · 720p = 210 ⚡ | `ai_model_video_prices` — a tabela já tem duração × resolução, **e não tem áudio** |
| o que o pedido carrega | **prompt + UMA imagem + duração.** Não há resolução, proporção, áudio, quadro final, imagens de referência, nem áudio ou vídeo de entrada | `VideoGenerationInput`, `src/lib/providers/types.ts` |
| o bloco Gerar Vídeo | **tem seletor de modelo**; vende **só a duração mais curta** do modelo (`durations[0]`), sem escolha | `video-generator-node.tsx` |
| a Máquina | usa **o modelo padrão**, sem seletor | `machine-node.tsx:461` |
| o adapter | é **do fornecedor, não do modelo**: fila, assinatura do webhook, download e reconciliação não sabem o que é Kling. Um modelo novo da fal **com o mesmo pedido** é uma linha no catálogo — mais, no máximo, uma entrada em `ENDPOINT_OVERRIDES`, hoje vazio | `fal.ts`, `fal-queue.ts` |
| som | **nenhum clipe com som ainda** — o Kling 2.1 é mudo, e o acervo tem zero áudios; desde 14/12 o som nativo é uma chave no Gerar Vídeo (Kling 3.0, Veo, Seedance), à espera do primeiro clipe pago | §1.8 |

**O que a fal oferece hoje e nós não usamos** — lido das páginas públicas dela em 13/12/2026.
**Nome, rota e preço são hipótese até a página de cada modelo ser lida na hora do cadastro**
(regra da casa desde 29/08: *quando existe um painel, o painel é a fonte*):

| família | o que é | o que pede do nosso lado, além da linha no catálogo |
|---|---|---|
| **Kling 2.6 · 3.0 · O3 · 4.0** | as gerações novas do motor que já usamos: quadro inicial **e final**, «elementos» de referência (personagem, objeto), **áudio nativo**, até 4K | resolução, áudio e quadro final no pedido; áudio como dimensão de preço |
| **Veo 3.1** (Google) — *standard*, *fast*, *lite* | vídeo com fala e som | idem |
| **Seedance 2.0 · 2.5** (ByteDance) | áudio nativo e muitas referências (imagem, vídeo, áudio); clipes de 4 a 30 s | referências com papel — é o desenho do Modo Take ([`notas-modo-take.md`](notas-modo-take.md)) |
| **Sora 2 · Sora 2 Pro** (OpenAI) | vídeo com som; o topo da faixa de preço | idem ao Kling novo |
| **Wan · LTX · Vidu** | **os baratos** | provavelmente só a linha no catálogo — a confirmar na página de cada um |
| **Lipsync** — Kling LipSync, Sync, VEED, LatentSync | vídeo + áudio → a boca acompanha | entrada de áudio e de vídeo — frente de Voz ([`notas-voz.md`](notas-voz.md)) |
| **Avatar** — Kling AI Avatar v2, OmniHuman | uma imagem + um áudio → a pessoa falando | idem |
| **Kling Motion Control** | o movimento de um vídeo de referência aplicado a uma personagem | entrada de vídeo — o item 5 do esboço (§2) |
| **Provador virtual** — FASHN, Kling Kolors | foto da pessoa + foto da roupa → a pessoa vestida | é **imagem**, com duas entradas de papel fixo — candidato ao estilo Provador (§4, frente 2) |

Preço **citado, não verificado**, só pela ordem de grandeza: de **~US$ 0,04 por segundo** (LTX
2.3 *fast*) a **~US$ 0,70 por segundo** (Sora 2 Pro em 1080p); o Kling 2.1 de hoje foi citado a
~US$ 0,056 por segundo ([`notas-modo-take.md`](notas-modo-take.md) §3). Onde o modelo tem
som, ele **encarece** o segundo — em alguns, o dobro. As páginas da própria fal **divergem entre si** — mais um
motivo para o cadastro ler a página do modelo, e não um guia.

**E a imagem e a voz, na mesma leitura** — o dono pediu em 13/12 que ficassem registrados *«também os geradores de
imagem»*, e a voz da ElevenLabs. **Hipótese até a página de cada um ser lida, como acima:**

| família | o que foi lido | observação |
|---|---|---|
| **GPT Image 2 · 2.5** (OpenAI) | preço por qualidade e por tamanho; anunciado pela fal como o primeiro do ranking em junho/2026, com texto quase perfeito dentro da imagem | o GPT Image 2 **já está cadastrado aqui, sem adapter**, e a OpenAI tem chave: pela Decisão 2 da arquitetura, entra **direto na fonte** |
| **Nano Banana 2 · Pro** (Google) | os dois que usamos | **já funcionam, direto no Google** — a fal é só outra porta para os mesmos |
| **FLUX 3 · FLUX 3 Klein · FLUX.2** (Black Forest Labs) | do mais barato (Klein) ao topo (*max*); o preço sobe com o tamanho | candidato a «o barato» da imagem |
| **Seedream 5.0** (ByteDance) · **Ideogram V3 · 4.6** · **Recraft V4** · **Krea 2** · **Qwen Image 2** | geradores e editores de imagem | só entram os que **aceitam imagem de referência** — sem ela não há personagem |
| **Grok Imagine** (xAI) | — | cadastrado aqui sem adapter; **a xAI não tem chave** |
| **ElevenLabs** — Eleven v4 · v3 · Turbo · Multilingual · diálogo · clone de voz · dublagem | fala a partir de texto, cobrada por mil caracteres | a Decisão 2 já previa a ElevenLabs **direto na fonte**. Pela fal, foi citado que **um clone de voz some depois de 7 dias sem uso** — e *voz é identidade*: `voice_id` que evapora não serve. Decisão do plano de Voz ([`notas-voz.md`](notas-voz.md)) |

Preço **citado, não verificado**: imagem de **~US$ 0,01** (FLUX 3 Klein, 1K) a **~US$ 0,15** (Nano Banana Pro, 1K,
pela fal); fala de **~US$ 0,08 a 0,10 por mil caracteres**; sincronia labial a **~US$ 0,014 por 5 s** (Kling
LipSync). As páginas divergem aqui também — o Nano Banana 2 aparece a US$ 0,06 numa e a US$ 0,08 noutra.

#### Os estilos de vídeo — receita nos blocos desde 15/12, rótulo ainda no Roteiro

> *15/12/2026:* o Gerar Imagem e o Gerar Vídeo têm 11 estilos com receita ([`plano-estilos-video.md`](plano-estilos-video.md)
> §9). A tabela abaixo continua valendo para o **Roteiro e a Máquina**, que só mudam na E7.

| | hoje |
|---|---|
| **formato** — 8 chaves | `pov` · `selfie` · `review` · `comercial` · `demonstracao` · `provador` · `react` · `rotina_grwm` — `FORMATO_KEYS`, `src/lib/storyboard/contract.ts:60` |
| **estilo** — 4 chaves | `ugc` · `editorial` · `cinematografico` · `publicitario` — `ESTILO_KEYS`, `contract.ts:72`. *UGC é estilo, nunca formato* ([`decisoes.md`](decisoes.md), 13/08/2026) |
| quem escolhe | **o modelo que escreve o Roteiro.** A pessoa informa ideia, canal, número de cenas, personagem e produto — **não há onde escolher formato nem estilo** |
| para que servem | aparecem no cabeçalho do Roteiro e da ficha de cena, e voltam ao modelo quando ele reescreve uma cena. **Não mudam o pedido da imagem nem o do clipe** — nenhuma receita por formato existe |
| o que falta na lista | **unboxing**, que o dono nomeou em 13/12, não está entre os 8 |

A decisão de 13/08/2026 (item 2) já dizia como eles devem existir: **«modos são receitas de
prompt, como dado de catálogo — não código»**, em dois eixos, formato × estilo.

### 1.5 Templates de fluxo — um

| template | onde | o que faz |
|---|---|---|
| **«Fluxo de Storyboard»** | `addStoryboardMachine`, `src/lib/canvas/store.ts:1064` | Roteiro + Máquina, ligados e enquadrados, num clique — pelo menu lateral e, **desde a C3 (13/12)**, pelo «+» da barra de fluxos (*Como começar o fluxo* → Storyboard) |
| *a metade de trás dele* | `attachStoryboardToMachine`, `store.ts:1091` | a Máquina vazia cria o Roteiro que falta, já ligado |

**Não é tipo de node novo:** são os blocos de sempre, montados como qualquer um montaria à mão.
**Não existe outro template** — nada de post, carrossel ou reel.

Os demais atalhos de montagem **não são templates**: criam a peça seguinte a partir de onde a
pessoa está — `addInputNode` (o «+» que cria um Input conectado, `store.ts:981`),
`addContinuation` («Continuar deste vídeo»: Input com o último quadro + Gerar Vídeo ligado,
`:1015`), `addSceneBlock` (a cena do Roteiro vira bloco, `:1043`) e `addChainedGenerator`
(«Usar como referência», `:1129`).

### 1.6 Superfícies — 5 páginas, e só uma cria

| rota | arquivo | o que é |
|---|---|---|
| `/login` | `src/app/login/page.tsx` | entrada |
| `/` | `src/app/(dashboard)/page.tsx` | o vestíbulo — escolher o **cliente** (a palavra na tela desde 10/12; no banco, `projects`). Existe desde 12/08; antes, `/` era o canvas |
| `/galeria` | `src/app/(dashboard)/galeria/page.tsx` | o acervo |
| `/conta` | `src/app/(dashboard)/conta/page.tsx` | saldo e extrato |
| `/studio` | `src/app/studio/page.tsx` | **o canvas — a única superfície que cria** |

8 rotas de API (`src/app/api/**/route.ts`): `assets/thumbnails/backfill`,
`generations/canvas`, `generations/video`, `generations/video/reconcile`,
`generations/video/webhook-alive`, `storyboards/generate`, `storyboards/montar` e
`webhooks/fal`.

### 1.7 Banco e armazenamento

**23 tabelas, todas com RLS:** `profiles`, `wallets`, `projects`, `workflows`, `assets`,
`entities`, `entity_images`, `entity_versions`, `project_entities`, `generations`,
`ledger_transactions`, `extractions`, `ai_providers`, `ai_models`, `ai_model_image_prices`,
`ai_model_video_prices`, `ai_model_text_prices`, `storyboards`, `storyboard_scenes`,
`cta_library`, `asset_montage_parts`, `platform_owners` *(14/12/2026 — o dono da plataforma, para o Mapa do sistema)*,
`saved_styles` *(15/12/2026 — a biblioteca de estilos)*.

📌 **`cta_library`** (17 linhas) é um catálogo curado de chamadas para ação por canal, já usado
pela ficha de cena do Roteiro (`storyboard_scenes.cta_id`). **Peça pronta para a legenda da
frente 3.**

**Armazenamento:** dois buckets privados — o `style-library` *(15/12/2026)*, com as cópias dos exemplos da
biblioteca de estilos, e o da galeria, `assets`, **privado** (`public = false`, 50 MB por arquivo). A
tela recebe **URL assinada de 7 dias** (`TTL_SECONDS`, `src/lib/assets/signing.ts:77`). Acervo
em 13/12: **53 imagens geradas · 35 imagens enviadas · 37 vídeos** *(em 16/09: 52 · 15 · 37)*. *É o dado de partida do
ponto de arquitetura da Publicação (§3).*

### 1.8 O que não existe — e o que existe só como nome

**Zero código**, confirmado por busca vazia em `src/` e no `package.json`:

- **MCP server** — nenhuma rota, nenhuma dependência.
- **Módulo Publicação** — nenhuma tabela, nenhum código de conta social, Meta Graph API ou
  calendário. *(As duas ocorrências de «publicação» em `src/lib` são a publicação do Realtime.)*
- **Motion Control** — [plano E6](plano-motion-control.md), [mais modelos](plano-modelos-movimento.md) (✅ aprovado em 22/12; 🟡 M1 construída, falta publicar e o clique do dono) e análise em [`notas-modo-take.md`](notas-modo-take.md).

**Existe só como nome**, sem nada que o use:

- **Voz** — `narrativa.voz` (`provider`, `voice_id`, `idioma`, `descricao`) e `estilo_de_fala`
  em `src/lib/character-sheet/schema.ts:318-344`, com o comentário *"configured in Phase 3"*.
  Nenhum fornecedor, adapter ou geração de fala. O enum `asset_kind` tem `audio`, e o acervo
  tem **zero** áudios.
- **Cena, roupa e acessório como entidade** — o enum `entity_kind` tem `scene`, `outfit` e
  `accessory` desde a fundação. `entities` só tem `character` (9) e `product` (1, arquivada), e
  nenhuma linha de `src/` cita os outros três.

---

## 2 · O escopo do Esboço inicial, item a item

Fonte: *Esboço inicial do projeto - Creator TKS Labs.pdf*, na pasta do projeto, **fora do
repositório**. Os 15 itens são os que o pedido de 16/09 enumerou.

| # | item | status | prova | o que falta |
|---|---|---|---|---|
| 1 | Imagens por canal e formato | **PARCIAL** | §1.3 · `generator` (§1.1) | o **pixel do canal** — nada sai em 1080 × 1350 —, e os formatos que o esboço lista e nenhum preset cobre: TikTok Shop, Pinterest, capas, banners, anúncios do YouTube e da Rede de Display |
| 2 | Escolha de modelo por tarefa | **PARCIAL** | §1.4 | 3 dos 9 nomes produzem; GPT Image 2 e Grok Imagine precisam de adapter **e** de preço por tamanho; Sora, Seedance 2.0 e Dreamina nem estão cadastrados. **→ é a frente 1 da fila de 13/12** (§4) |
| 3 | Saldo e uma unidade com nome próprio | **FEITO** | Spark ⚡ — `wallets` + `ledger_transactions` (append-only, com trava no banco); `CENTS_PER_SPARK` em `src/lib/sparks/index.ts:6` | — |
| 4 | Vídeos lifestyle | **PARCIAL** | `video-generator` (§1.1) · Kling 2.1 (§1.4) | a geração de vídeo é genérica — 1 modelo, 5 s, 720p. Nada de receita ou preset *lifestyle*, nem o "react, comparação, ranking" que o esboço dá como objetivo. **→ frente 2 da fila de 13/12** (estilos de vídeo, §4) |
| 5 | Motion Control 📌 | **NÃO** | §1.8 | tudo. **📌 «Não pode ficar de lado»** — dono, 13/12 (§2.1) |
| 6 | Lipsync (sincronia labial) 📌 — e a voz que ele pressupõe | **NÃO** | §1.8 | tudo: fornecedor de voz, identidade de voz na ficha, fala, sincronia labial. *A configuração de voz que o esboço pede no setup da influencer conta aqui, e não no item 7* |
| 7 | Influencer de IA com character sheet | **FEITO** | [`character-sheet.md`](character-sheet.md); as três camadas em `schema.ts` — DNA visual, padrões variáveis, narrativa (com relações, objetivos, medos, personalidade); extração por foto ou texto; versões congeladas em `entity_versions`; os **8 slots canônicos com receita** em `src/lib/prompt/canonical.ts:86-145` — folha completa (×2), turnaround (×4), expressões, paleta de cores | — *(a voz está no item 6)* |
| 8 | Storyboard cena a cena, com roteiro e narrativa | **FEITO** | Ciclo 2 — `storyboard` (§1.1), `storyboards` + `storyboard_scenes`; Ciclo 3 — a Máquina | — |
| 9 | Inputs de cena, produto, roupa e acessório | **PARCIAL** | §1.1 — Imagem, Produto, Pose/Ângulo, Character Sheet | os inputs que o esboço nomeia um a um: **Cena**, **roupa** (provador), **colar**, **anel** e **produto na mão**. Hoje tudo isso cai em «Produto» ou «Imagem» genéricos, e `scene`/`outfit`/`accessory` existem só como enum (§1.8). *(A **leitura da descrição do produto a partir da foto** existe desde 23/11/2026 — «Ler a foto · N ⚡» — e a descrição **vira palavra no prompt** desde a F2, 10/12; a Frente 1 fechou em 11/12.)* |
| 10 | `@` nos prompts | **PARCIAL** | invariantes 9 e 13 · `src/components/nodes/prompt-field.tsx` | o `@` resolve **personagem** com versão congelada. O esboço pedia mais: o `@` abrindo *"o que foi inserido no upload de referências e inputs antes, no mesmo fluxo"* — imagem, cenário, objeto, roupa. Isso não existe |
| 11 | Criativos de anúncio | **PARCIAL** | a imagem estática sai do `generator` | UGC ultra-realista e UGC + Motion Control não têm caminho próprio; nenhum formato de anúncio (item 1). **→ o estilo UGC entra pela frente 2 da fila de 13/12** (§4) |
| 12 | Comerciais de produto e de empresa | **PARCIAL** | Roteiro → Máquina → clipes → **um filme montado** (Ciclo 3 + mini-ciclo «O vídeo final») | não há um caminho próprio de "comercial": é montar Roteiro + Máquina à mão — e o produto ainda não diz o que é (frente 1) |
| 13 | Continuar o vídeo pelo último quadro | **FEITO** | Ciclo 1 da Frente Storyboard — `addContinuation` (§1.5), `src/lib/assets/last-frame.ts` | ⚠️ o **veredito humano do elo** segue não medido, com gatilho (ESTADO, «O que está PROVADO») |
| 14 | Canvas infinito com abas de projeto | **FEITO** — e **revisto em 10/12/2026** | `studio.tsx` + `project-tab.tsx` — a bolinha pisca nos 4 estados de `project_status` (`idle` · `generating` · `generated` · `error`) | decisão do dono: o nível de cima vira **Cliente** e as abas, os **Fluxos** dele — [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md). A C1 tira os outros clientes da barra (10/12); **a C2 traz vários fluxos — ✅ 11/12**; **a C3, o «+» que pergunta (em branco ou Storyboard) — ✅ 13/12**. O plano fechou |
| 15 | Sidebar recolhível com o arsenal | **FEITO** | `src/components/canvas/node-sidebar.tsx` — trilho recolhido que alarga com o ponteiro (`hover:w-64`) | — |

**6 FEITOS · 7 PARCIAIS · 2 NÃO.**

### 2.1 O catálogo a estabelecer — pedido do dono, 13/12/2026

> «A gente precisa ter todo esse catálogo lá estabelecido.»

> «Temos que deixar isso bem frisado para não esquecer, não pode ficar de lado, não pode ficar esquecido.»

**📌 marca o que ele mandou não deixar de lado.** Toda reescrita deste arquivo e do [`ESTADO.md`](ESTADO.md) mantém
essas linhas à vista. A marca **não muda a ordem** da fila (§4) — impede o esquecimento.

**O que se escolhe.** Na fala dele, tudo isto é «template» — coisa que se seleciona. No desenho são famílias
diferentes *(leitura registrada em [`decisoes.md`](decisoes.md), 13/12 — a conferir no plano da frente 2)*:

| família | itens | hoje | onde entra |
|---|---|---|---|
| **Formato** — 9 | POV · Selfie · Review · Comercial · Demonstração · Provador · React · Rotina · **Unboxing** | 8 são rótulo no Roteiro (§1.4); **o Unboxing não existe** | frente 2 — receita de prompt, como dado |
| **Estilo** — 4 | UGC · Editorial · Cinematográfico · Publicitário | rótulo no Roteiro; **desde 15/12, o ajuste «Acabamento» nos blocos Gerar Imagem e Gerar Vídeo** | frente 2 (E7, o Roteiro) |
| **Capacidade** 📌 | **Sincronia labial** — com a voz da **ElevenLabs**, que ele vai usar bastante · **Motion Control** | não existem (§1.8) | frentes próprias (§4) |
| **Tipo de peça** 📌 | **Carrossel** | não existe | frente própria (§4) |
| **Porta** 📌 | **MCP** — tudo o que está acima, guiado por uma IA de fora | não existe | frente própria; **o princípio já vale** (§3) |

**Os modelos.** Os nomes que ele disse: **Kling, Veo e Wan** — *«também os geradores de imagem»*. O que a fal
anuncia e o que pede do nosso lado está no §1.4; a escolha dos primeiros é do plano
([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §8).

| | funcionando | cadastrado sem adapter | anunciado, a cadastrar |
|---|---|---|---|
| **vídeo** | Kling 2.1 | — | **Kling** 2.6 · 3.0 · O3 · 4.0 · **Veo** 3.1 · **Wan** 2.2 · 2.5 · Seedance · Sora 2 · LTX · Vidu |
| **imagem** | Nano Banana 2 · Nano Banana Pro | GPT Image 2 · Grok Imagine | GPT Image 2.5 · FLUX · Seedream · Ideogram · Recraft · Krea · Qwen Image |
| **sincronia labial e avatar** 📌 | — | — | Kling LipSync · Sync · VEED · LatentSync · Kling AI Avatar · OmniHuman |
| **Motion Control** 📌 | — | — | Kling Motion Control |
| **provador** | — | — | FASHN · Kling Kolors |
| **voz** 📌 | — | — | **ElevenLabs** |
| **texto** | Gemini 3.7 Flash · Claude Sonnet, Opus e Haiku | GPT-5 · GPT-5 mini · Grok 4 | — |

### 2.2 Mapeado para depois — o que um sistema de mercado tem, lido em 14/12/2026

O dono mandou 30 capturas de um sistema de prompts vendido por assinatura (em `scratchpad\referencias-estilos\`,
fora do repositório). O que ele tem de **estilo e movimento** entrou no
[`plano-estilos-video.md`](plano-estilos-video.md) (§1.2). O resto são «agentes» de venda — textos que a pessoa
copia para um chat de IA. **Ficam mapeados aqui, sem fila e sem promessa:** «por enquanto a gente não implementa,
mas já pode deixar mapeado» (dono, 14/12). No nosso caso cada um seria uma peça **embutida no fluxo**, nunca um
texto para copiar.

| ideia | o que faz lá | o que já temos | onde encaixaria |
|---|---|---|---|
| **Estratégia de venda** | lê o produto e devolve público, ângulo vencedor, três textos de venda e uma nota | «Ler a foto» descreve a peça — e deixa o público de fora **de propósito** (regra 2 do contrato de leitura) | uma segunda leitura no card de Produto, separada da descrição |
| **Ganchos e títulos** | dez títulos para TikTok, Reels e anúncio, com os gatilhos usados | nada | junto do Roteiro e da Publicação |
| **Roteiro de venda por método** | a pessoa escolhe a abertura (correria na loja, disputa, entrega…), o estilo, a voz e a chamada; recebe cinco falas para aprovar | o Roteiro escreve cenas, sem fala | Roteiro + Voz |
| **Storyboard de nove fotos** | o produto em uso, nove quadros numa grade | Roteiro e Máquina fazem cena a cena | um modelo de fluxo a mais |
| **Troca de imagem** | a personagem na mesma pose, roupa, cenário e luz de outra foto | o Input de Pose/Ângulo cobre a pose | um papel a mais no Input de Imagem |
| **Carrossel de produtos** 📌 | cinco produtos ou looks, um por vez | nada (item do §2.1) | a frente do carrossel |
| **Conferente antes de publicar** | compara o anúncio original com a peça e aponta o que pode violar regra da loja | nada | junto da Publicação |
| **Um vídeo por cor** | várias fotos do mesmo produto, uma por cor | o card de Produto guarda até 5 fotos | lote no Gerar Vídeo, com a conta no portão |

---

## 3 · A nova arquitetura — decisão do dono, 16/09/2026

**Um núcleo, três superfícies, um módulo.** Registrada, não implementada.

| peça | existe? | o que reaproveita do núcleo |
|---|---|---|
| **Núcleo** — adapters (`src/lib/providers/`), catálogo e preços, ledger de Sparks, compilador de prompt (`src/lib/prompt/`), character sheet, Roteiro e Máquina | ✅ | *é* o núcleo. Hoje ele tem uma porta só: o canvas |
| **Estúdio** — o canvas de nodes, `/studio` | ✅ | tudo |
| **Modo Rápido** — templates de post, carrossel e reel, rodando o mesmo motor **sem mostrar nós** | ❌ | adapters, catálogo, presets, ledger e compilador, **sem cópia**. O mecanismo é o do «Fluxo de Storyboard» (§1.5): o template monta o que uma pessoa montaria à mão — só que atrás de um formulário, e não num canvas. **🅿️ Estacionado pelo dono em 13/12/2026** — *«deixa ele anotado lá como pendente; se em algum momento eu ver necessidade, a gente retoma»* |
| **MCP server** — o agente | ❌ | as mesmas ações de servidor que a tela chama; falta a autenticação de agente. ⚠️ **Um agente é um motorista novo:** as travas R1 e R2 do `CLAUDE.md` valem para ele desde o primeiro commit — o incidente de 29/08 foi um motorista repetindo sozinho |
| **Módulo Publicação** — contas sociais por projeto, fila do aprovado, calendário, Meta Graph API | ❌ | **só os assets.** Tabelas e RLS próprias, e **nunca escreve em `generations`** — `generations` é *"uma execução de modelo"* (o comentário da própria tabela) e só recebe escrita por `record_generation`, na mesma transação da cobrança. Publicar não executa modelo e não cobra. **13/12/2026 — decisão do dono: fica para as últimas fases, e o TKS terá o sistema próprio dele**, que pode nascer copiando o da Máquina de Conteúdo (*«de fato vai ser 2 sistemas»*) |

### Os dois princípios de 13/12/2026 — valem para toda frente daqui em diante

**Princípio 1 · À mão e por MCP.** *«[…] além de poder utilizar nativamente, diretamente no nosso próprio sistema,
a gente também vai ter essa opção dele ser guiado por uma inteligência artificial de fora, via MCP.»* Tudo o que a
pessoa escolhe e configura na tela — modelo, duração, resolução, formato, estilo, personagem, produto —, uma IA de
fora (o próprio Claude, por exemplo) tem de poder escolher e configurar também. O MCP continua sendo uma frente
própria (§4); o que muda **já** é como as frentes de antes dele são construídas *(regras derivadas do princípio —
[`decisoes.md`](decisoes.md), 13/12)*:

| regra de construção | por quê |
|---|---|
| **Todo catálogo é dado** — modelos, preços, durações, resoluções, formatos, estilos, receitas | a tela monta os seletores lendo o catálogo, e o MCP oferece as mesmas escolhas lendo o mesmo lugar. Lista escrita dentro de componente é lista que o agente não enxerga. *É a invariante 6, com um segundo motivo* |
| **Toda ação é ação de servidor com contrato** | é a porta que o MCP vai chamar — a mesma da tela, sem caminho paralelo |
| **O preço é dito antes de executar** | a R1 vale para o agente: ele declara o pior caso com o número que a tela mostraria |
| **As travas do motorista valem para o agente** | um agente é um motorista novo (R2) |

**Princípio 2 · Padrões ligados à personagem — sem obrigar.** *«Tudo isso vai estar vinculado a um personagem, ou
não também, não precisa obrigatoriamente estar ligado a um personagem […]. Mas o objetivo é sempre ter padrões, para
a gente conseguir ter consistência, tanto de visual, estilo, voz e tudo mais.»*

| padrão | onde mora hoje | o que falta |
|---|---|---|
| **visual** | a ficha da personagem — DNA visual, folha completa, versão congelada | nada: é o que já funciona |
| **estilo** — formato × estilo | só rótulo no Roteiro (§1.4) | a receita (frente 2) e onde a personagem guarda o dela |
| **voz** | `narrativa.voz` na ficha, **só o nome** (§1.8) | a frente de Voz — com a regra do `voice_id` antes do primeiro |
| **modelo** | o padrão do catálogo, mudado por migration | o painel — fase A5 do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) |

**Sem obrigar:** toda receita roda com personagem ou sem — um unboxing só de mãos, uma demonstração só do produto.
No gerador de imagem já é assim: a menção `@` é opcional.

### O ponto de arquitetura das URLs públicas

Pelo que se sabe da Graph API — **a confirmar na documentação oficial quando a frente abrir** —,
a Meta **busca** a mídia por uma URL pública no momento da publicação; ela não recebe o arquivo.
O nosso bucket é **privado**, e a URL que existe é **assinada por 7 dias** (§1.7). Com
calendário, o instante da busca pode cair **dias depois** da aprovação — e, passados 7, uma URL
assinada no agendamento chega morta.

**A decisão a tomar quando a frente abrir:** *onde* essa URL nasce — assinada no instante de
publicar, e não no de agendar? — e *quanto tempo* ela vive.

### O segredo novo

**Contas sociais por projeto são N tokens, e N tokens não cabem em variável de ambiente.** A
regra 1 de Segurança do `CLAUDE.md` põe segredo em `.env.local` e na Vercel; a invariante 11
proíbe chave em coluna. Um token da Meta por conta conectada vai precisar morar no banco,
cifrado — o Vault do Supabase é o candidato natural, *a confirmar*. **É uma exceção às regras
de Segurança, e exceção se registra antes do primeiro token**, não se descobre na
implementação.

---

## 4 · A fila — o sistema pronto para o dia a dia

> **16/12/2026 — o dono adotou uma ordem nova: do produto à venda** ([`plano-tiktok-shop.md`](plano-tiktok-shop.md)).
> As fases **T0 a T7** passam na frente do que está abaixo: os cadastros no TikTok (T0, do dono, correndo junto), os
> **blocos enxutos** (T1, a primeira obra, começando por um desenho para ele aprovar), o Muse de imagem (T2), o
> **Estúdio** — o Modo Rápido saindo do estacionamento (T3) —, contas e **publicação** (T4), produtos em alta (T5), produto
> no post e vendas (T6) e volume (T7). **A Voz ocupa a espera da aprovação do TikTok.** O resto da tabela abaixo mantém a
> ordem relativa; a Publicação e o Modo Rápido deixam de ser «por último» e «estacionado». → [`decisoes.md`](decisoes.md),
> 16/12/2026.

**Reordenada pelo dono em 13/12/2026. Substitui a ordem de 16/09**, que media o caminho mais
curto até um post publicado — produto → Modo Rápido → formatos IG + legenda → carrossel →
Publicação; depois MCP, Voz, Catálogo aberto, Modo Take e UI/UX. *(E a de 16/09 já substituía a
de 02/09 — A vídeo final → B Catálogo aberto → C Modo Take → D Voz → E UI/UX → F Publicação;
o [`produto.md`](produto.md) §7.1 conta o que cada letra virou.)*

**A régua nova, nas palavras dele:** *«o foco tem que ser em deixar tudo funcionando, tudo
perfeitamente funcionando, atendendo ali a gente no dia a dia, na geração de vídeo, de imagem,
de tudo. Utilizando ali, podendo selecionar os modelos, os melhores modelos, também os modelos
mais baratos.»* → [`decisoes.md`](decisoes.md), 13/12/2026.

**O que ele decidiu — e só isto:**

1. **o foco é a geração, vídeo primeiro, com escolha de modelo** — hoje a fal tem **um** modelo
   cadastrado aqui (§1.4);
2. **os estilos de vídeo** — UGC, POV, unboxing, provador «e outros mais» — fazem parte do foco,
   **interligados com a geração de imagem e com o Roteiro**;
3. **a Publicação fica para as últimas fases**, e o TKS terá **o sistema próprio dele** — pode
   nascer copiando o da Máquina de Conteúdo;
4. **o Modo Rápido fica estacionado**, até ele ver necessidade.

**A ordem das frentes do meio não foi rediscutida.** Elas aparecem abaixo na ordem relativa que
tinham em 16/09, sem número: a posição de cada uma se decide quando chegar a vez.

A marca ⚠️ quer dizer **dinheiro de provedor**: ali a metade do dono é obrigatória, e o pior
caso (R1) é escrito antes do clique — regra 8 do [`CLAUDE.md`](../CLAUDE.md). Sem a marca, a
frente fecha com prova estrutural + validação de tela.

| # | frente | tamanho | dinheiro de provedor? |
|---|---|---|---|
| ✅ | **Este ROADMAP** | 16/09 | não — 0 ⚡ |
| ✅ | **O produto diz o que é** — o nome e a descrição do Input de Produto viram palavra no prompt. **FECHADA em 11/12/2026** ([`plano-produto-diz.md`](plano-produto-diz.md)): **F0 · F1a · item 0 · F1 (23/11)** — o card lê a foto — · **F2 (10/12)** — o texto chega ao prompt — · **F3 (11/12)** — a blusa apareceu, num segundo fluxo. **Aberto:** a blusa **vestida** pela personagem, sem prova — a medida passa a ser o estilo **Provador** da frente 2 | previsto «um dia» em 16/09; **virou um ciclo** — a F0 mostrou que a leitura pedia contrato medido, migration própria e o aviso de público | ⚠️ sim — **gasto da frente inteira: 95 ⚡ da carteira** (16 da F1 + 4 da leitura da blusa + 75 da F3); a F0 mediu 5 leituras pelo harness, fora da carteira |
| ✅ | **Clientes e fluxos** — pedido do dono em 10/12, fora da fila de 16/09: na tela, o nível de cima é o **Cliente** e as abas são os **Fluxos** dele. **FECHADA em 13/12/2026** ([`plano-clientes-fluxos.md`](plano-clientes-fluxos.md)): C1 (10/12) · C2 (11/12) · C3 (13/12) | três fases, quatro dias | a C2 tocou as duas funções que gravam geração e foi provada com o clique da F3 — os 75 ⚡ já contados na linha de cima |
| 🟡 | **Mapa do sistema** — pedido do dono em 14/12, com prioridade, fora da fila: o mapa de *o que se liga a quê*, do que falta e do que vem, para ele e para os agentes ([`plano-mapa-sistema.md`](plano-mapa-sistema.md), texto em [`MAPA.md`](MAPA.md)). **M0 e M1 fechadas em 14/12** — o `docs/mapa/mapa.json`, a trava `npm run mapa:conferir` (no fechamento da regra 8) e a tela `/mapa`, só do dono. Abertas: M2 (o «ligado agora») e M3 (a fila no «O que falta») | um dia para M0 + M1 | não — 0 ⚡ |
| **1** | **Catálogo aberto — vídeo primeiro** *(era a 8)*. Mais modelos de vídeo da fal, escolhidos no bloco Gerar Vídeo **e na Máquina** — o melhor e o mais barato —, com duração, resolução e, onde o modelo tiver, som. Depois, os modelos de imagem e de texto dos outros fornecedores e **o painel de modelos** — pedido do dono de 21/11: uma tela onde ele escolhe o fornecedor e o modelo de **cada tarefa** (Roteiro, leitura de produto, imagem…), OpenAI inclusive; **nenhum fornecedor é regra da casa** ([`decisoes.md`](decisoes.md), 21/11/2026). O que existe e o que falta: §1.4, «O vídeo, medido em 13/12». ✅ **Plano aprovado em 14/12, com mudanças do dono:** [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) — **nenhum clipe mudo pago: os testes esperam o áudio**; a fal primeiro, o «direto na fonte» depois, sempre como opção; a xAI por último | um ciclo — talvez dois, se imagem e painel ficarem para um segundo | ⚠️ sim — *"modelo novo = linha no catálogo + adaptador"* ([`produto.md`](produto.md) §7.1), e **cada modelo só se prova gerando nele**: um clipe pago por modelo novo, com o pior caso (R1) escrito antes do clique e o preço lido da página do modelo |
| **2** | **Estilos de vídeo — formato × estilo como receita.** UGC, POV, unboxing, provador… A base existe e é só rótulo (§1.4, «Os estilos de vídeo»): o Roteiro grava `formato` e `estilo`, mas quem escolhe é o modelo que escreve, e nenhum dos dois muda o pedido da imagem nem o do clipe. A decisão de 13/08 já dizia como: **receita de prompt, como dado de catálogo — não código**. Cobre os itens 4 e 11 do esboço (§2), e o **Provador** é onde a pergunta da blusa vestida se mede. **O catálogo que o dono mandou estabelecer está no §2.1** — 9 formatos × 4 estilos. **Puxada pelo dono em 14/12, à frente da Voz** — com o **provador** e a **biblioteca de estilos com vídeo de exemplo**. **Plano reescrito em 14/12, à noite, depois dos ajustes do dono e de 30 capturas de um sistema de mercado — ✅ aprovado em 15/12:** [`plano-estilos-video.md`](plano-estilos-video.md), fases E0 a E8. **✅ E0, E1, E2 e E3 prontas em 15/12 — o Estilo já se escolhe no Gerar Imagem e no Gerar Vídeo, muda o pedido dos dois e viaja no fio; e o Diretor escreve o movimento a partir do produto (medido com o modelo de verdade: 9 de 12 passaram, ~15 s, ~1 ¢). ✅ E4 pronta no mesmo dia — a biblioteca, com «Usar», «Salvar como estilo» e «Publicar para todos». 🟡 E5 em 15/12: o primeiro vídeo do dono saiu e ele aprovou; falta publicá-lo como exemplo. ✅ E5b (o que a E5 pediu: frente e costas do produto, espelho, enquadramento, Input de Cenário, Input de Prompt, tempos) publicada em 15/12. 🟡 E5c (frente e costas no mesmo vídeo, pelo Kling 3.0) publicada em 15/12, provada por dentro e na tela; falta o primeiro uso, do dono, 465 ⚡ no pior caso.** **O desenho mudou: um «Estilo» que se escolhe (11 na estreia, com *sem rosto* e *sem rosto, de cima*), poucos ajustes de marcar com «o motor escolhe», nenhum pedido à vista, um Diretor que escreve o movimento a partir do produto, o estilo viajando no fio da imagem ao vídeo, e o Input de Movimento — o Motion Control 📌 entra por aqui (E6)** | um ciclo | **0 ⚡ por prova interna** (decisão do dono, 14/12), menos duas: ⚠️ a E5 é o primeiro vídeo para valer, dele; ⚠️ a E6 (cópia de movimento) cobra por segundo — até 530 ⚡ por clique com o teto de 10 s |
| 📌 | **Voz e sincronia labial** *(era a 7)* — **«não pode ficar de lado»** (dono, 13/12); a voz vem pela **ElevenLabs**, que ele vai usar bastante. [`notas-voz.md`](notas-voz.md). **✅ Plano aprovado em 14/12, com ajustes do dono:** [`plano-voz.md`](plano-voz.md) — a voz se escolhe no bloco de vídeo (qualquer voz ou a da personagem), ElevenLabs pela fal primeiro, **clonagem como funcionalidade**; V0 a V6, ~225 ⚡ até a V4, as provas pagas sobre clipes que já existem. ⚠️ **Encosta na frente 1:** vários modelos de vídeo da fal já **falam**, e *voz é identidade* — a regra do `voice_id` vem antes do primeiro clipe falado | um ciclo | ⚠️ sim — capacidade nova; o esboço e a Fase 3 do [`produto.md`](produto.md) citam a ElevenLabs |
| 📌 | **Motion Control e Modo Take** *(era a 9)* — **«não pode ficar de lado»** (dono, 13/12). [`notas-modo-take.md`](notas-modo-take.md) | um ciclo | ⚠️ sim — é vídeo |
| — | **Formatos IG 4:5 e 1:1 + node de legenda e hashtags** *(era a 3)*. **As proporções já existem** (§1.3); o que falta é o **pixel do canal** — `sharp` já está em casa — e o banco saber o pixel. A `cta_library` está pronta (§1.7) | um ciclo | ⚠️ sim, se a legenda sair do Gemini (§1.4) |
| 📌 | **Carrossel** *(era a 4)* — nomeado pelo dono em 13/12 entre o que tem de existir. O texto por **template HTML, nunca pelo modelo** | um ciclo | ⚠️ sim nas imagens dos slides; o texto desenhado custa 0 ⚡ |
| 📌 | **MCP** *(era a 6)* — **o princípio de 13/12:** tudo o que se faz à mão na tela pode ser guiado por uma IA de fora (§3). O que as frentes de antes já entregam para ele: catálogo como dado e ação de servidor com contrato | um ciclo | ⚠️ sim — o agente dispara geração |
| — | **Passe de UI/UX** *(era a 10)* | um ciclo | não |
| **T4 · T6** | **Módulo Publicação — sistema próprio do TKS** *(era a 5; «por último» até 16/12/2026 — agora T4 e T6 do [`plano-tiktok-shop.md`](plano-tiktok-shop.md), começando pelo TikTok)*, com o ponto das URLs públicas e o segredo novo (§3). Pode nascer copiando o da Máquina de Conteúdo, que já publica no Instagram e no Facebook com agenda e aprovação | um ciclo, o maior | **não gasta Spark** — mas publicar é **público e irreversível**. ❓ A régua da regra 8 pergunta *"isto pode gastar?"*, e esta é a primeira frente em que a resposta é **não** e o gesto **ainda assim não tem volta**. **Pergunta para o dono quando a frente abrir:** a primeira publicação real é metade dele? *(E a confirmar: se a Meta exige revisão do app para publicar — um prazo que não é nosso.)* |
| **T3** | **Modo Rápido → Estúdio** *(era a 2)* — estacionado pelo dono em 13/12/2026; **de volta em 16/12/2026**, como a tela amigável do [`plano-tiktok-shop.md`](plano-tiktok-shop.md) (T3), pensada primeiro para o celular. *O que é:* a porta amigável do mesmo motor — um formulário (ou uma conversa) no lugar do canvas, que monta por baixo o que a pessoa montaria à mão (§3). O primeiro template previsto era o post estático com produto | — | — |

**As frentes 1 e 2 são o agora.** O plano da frente 1 foi **aprovado em 14/12**
([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §8), e a decisão do dono puxou **Voz e sincronia labial**
para dentro dela: **os testes pagos dos modelos de vídeo só acontecem com o áudio pronto.** O plano da frente 2 é
escrito quando os três primeiros modelos estiverem funcionando. *(Em 14/12, à noite, o dono inverteu: **a Voz
espera, e a frente 2 anda agora** — «gastar crédito só para testar vídeo sem som não faz sentido»; os testes são
internos e o primeiro clique pago já é um vídeo para valer. O plano está em
[`plano-estilos-video.md`](plano-estilos-video.md).)*

**📌 marca o que o dono mandou não deixar de lado** (13/12 — §2.1). As quatro linhas ficam à vista em toda
reescrita desta fila; a **posição** de cada uma continua sendo dele.

---

## 5 · Notas de leitura

- **A lacuna mais barata do esboço virou a frente 1.** Em 16/09 ela ficava na posição 8, e isso
  era coerente com a régua de então — *nenhum post precisa de um segundo fornecedor de imagem*.
  A frase continua verdadeira; o que mudou em 13/12 foi a pergunta: a régua passou a ser o dia a
  dia de geração, e **poder escolher o modelo** é exatamente o que falta.
- **No vídeo, a distância é maior do que «cadastrar mais linhas».** O adapter da fal foi
  desenhado para modelo novo ser linha de catálogo, e para um modelo com o mesmo pedido do
  Kling 2.1 é isso mesmo. Mas o que os modelos novos **vendem** — resolução, som, quadro final,
  referências — não cabe no pedido de hoje, e a tabela de preços não tem a dimensão do áudio
  (§1.4, «O vídeo, medido em 13/12»).
- **Os estilos não começam do zero.** As duas listas, o campo no banco e a decisão de 13/08
  existem. Falta a pessoa poder **escolher**, e a escolha **chegar** ao pedido da imagem e do
  clipe.
- **O Modo Rápido não é um sistema novo** — é o núcleo com outra porta. O precedente está no
  código (§1.5); falta tirá-lo de dentro do canvas. **Estacionado em 13/12.**
- **A frente de formatos IG é maior do que o nome dela.** "Formatos 4:5 e 1:1" soa como duas
  linhas no JSON, e as duas linhas já estão lá. O trabalho é o que o §1.3 mediu: o arquivo sair
  no pixel do canal, e o banco saber que pixel é esse.

---

## 6 · Como este arquivo se mantém

**É o mapa vivo.** Toda frente que fecha atualiza, **no mesmo commit do fechamento**, a linha
dela no §4, o status dos itens do §2 que ela mexeu e o número do §0. O ESTADO aponta para cá; o
plano da frente guarda o detalhe; este guarda o lugar no mapa.

**E ele se corrige quando erra.** A primeira versão, aprovada em 16/09, tinha afirmações erradas
que foram corrigidas antes do commit — a lista está em [`decisoes.md`](decisoes.md), 16/09/2026.
