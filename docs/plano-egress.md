# Plano — Mini-ciclo: Faxina de Egress

> **Status:** **plano aprovado pelo Jorge em 27/08/2026.** As duas decisões que
> ele esperava estão respondidas — `sharp` declarado (§1.1) e `Map` em memória
> (§3.2). **Fase 0 autorizada.**
> **Aberto em:** 27/08/2026, antes do Ciclo 3 (a Máquina).
> **Regra 9:** este arquivo existe **antes** do primeiro commit de código deste
> plano. O commit e o diário guardam o *porquê*; este arquivo guarda **onde
> estamos e o que falta**.

---

## O problema em duas linhas

O egress bateu **170% da cota free por dois ciclos seguidos**, e a galeria leva
**~5 s por imagem** para pintar. A causa provável — e as medições abaixo já
confirmam a maior parte dela — é que **o produto nunca teve miniatura**: um
quadro de 175 px na tela recebe o arquivo original de 1,8 MB, e recebe **de novo
a cada visita**, porque a URL assinada muda a cada assinatura e por isso nenhum
cache — nem do navegador, nem do CDN — jamais acerta.

---

## O que já está medido (fatos, não diagnóstico)

Tudo abaixo foi lido do banco e do código em 27/08/2026, antes de escrever o
plano. É o que sustenta as fases.

### O acervo

| | n | total | média | maior |
|---|---|---|---|---|
| imagens geradas | 40 | **72 MB** | **1,84 MB** | **7,57 MB** |
| imagens enviadas | 14 | 1,5 MB | 111 KB | 237 KB |
| vídeos | 3 | 12 MB | 3,98 MB | 4,41 MB |
| **total** | **57** | **85 MB** | | |

Toda imagem gerada é JPEG. **51 dos 52 JPEGs têm `width` e `height` nulos** — o
caminho de geração nunca gravou dimensão. Isso não quebra nada hoje, mas
significa que **o gerador de miniatura não pode perguntar ao banco qual é o
tamanho**: ele lê dos bytes, que é o que o `sharp` faz de graça.

> ⚠️ **Corrigido pela Fase 0.** Esta seção chegou a dizer que a maior dimensão
> era 960×960, lido de `assets.width/height` — mas com 51 linhas nulas **o banco
> não sabia**, e um `max()` sobre quase-tudo-nulo não é uma medição. Medidas no
> navegador, as imagens são de classe 2K: **1856×2304** e **2752×1536**. O
> diagnóstico preliminar estava **certo sobre as dimensões**; só o peso em bytes
> estava superestimado. Fica registrado porque é o mesmo erro que o plano acusa
> no diagnóstico inicial — **afirmar sobre um campo que ninguém preencheu.**

### A conta que fecha o diagnóstico

A galeria pagina de **24 em 24** (`GALLERY_PAGE_SIZE`), num grid de 6 colunas
dentro de `max-w-6xl` — **~175 px de lado** por quadro. Cada visita à galeria,
portanto:

```
24 imagens × 1,84 MB  ≈  44 MB por visita
```

Cota free: 5 GB/mês. A 170% são ~8,5 GB, ou seja **~193 visitas de galeria** no
período. Com Fast Refresh recarregando a página a cada edição, esse número é
plausível sem nenhuma outra explicação. **O diagnóstico fecha na aritmética.**

Com miniatura de ~50 KB: `24 × 50 KB ≈ 1,2 MB` — **corte de 97%**. Com URL
estável e cache imutável, a **segunda** visita custa **zero**.

### As três causas, no código

| # | Causa | Onde | Evidência |
|---|---|---|---|
| 1 | **Não existe miniatura.** O original vai para um quadro de 175 px. | `src/components/ui/image-grid.tsx` e os 14 arquivos com `<img>` | Zero uso de `next/image` no projeto inteiro — todo `<img>` cru apontando para o original |
| 2 | **A URL muda a cada assinatura.** O token é um JWT com o relógio do servidor dentro; duas assinaturas do mesmo caminho dão duas URLs. URL diferente = chave de cache diferente = **miss garantido** no navegador e no CDN. | `SIGNED_URL_TTL_SECONDS = 3600` em `lib/assets/actions.ts`, `lib/generation/history.ts`, `lib/entities/image-actions.ts`, `lib/projects/queries.ts` | É isto que explica **cached egress em 5%** |
| 3 | **`cacheControl` é o default.** Nenhum dos 6 pontos de upload passa a opção. | `max-age=3600` em **100%** dos objetos do bucket, lido de `storage.objects` | Nenhum `upload()` do repositório passa `cacheControl` |

### O achado que muda a forma do plano

**Os itens 2 e 3 do briefing são um item só.** `cacheControl: immutable` sem URL
estável **não faz absolutamente nada**: tanto o cache do navegador quanto o
Cloudflare na frente do Storage indexam pela URL inteira, query incluída. Token
novo → chave nova → o `max-age` de um ano nunca é consultado. Eles têm que
chegar **juntos**, ou o header é peso morto. Por isso os dois viraram a **Fase
3**, e não duas fases.

### O que já está disponível e não custa nada

- **`sharp` 0.35.3 já está em `node_modules`** — é `optionalDependency` do
  `next@16.3.0`, e está no lockfile marcado `"optional": true`. Declará-lo em
  `package.json` **não baixa um byte novo** nem acrescenta uma árvore
  transitiva: é promover o que já está instalado. Ainda assim é "dependência
  nova" pela divisão de autonomia — **autorizado pelo Jorge em 27/08/2026.**
- **`createSignedUrls` devolve erro por caminho**, com `signedUrl: null` quando
  o objeto não existe (conferido em `@supabase/storage-js/dist/index.cjs`,
  linhas 1111-1124). Ou seja: **dá para perguntar "existe miniatura?" na mesma
  viagem que já assina** — sem requisição extra e sem 404 no navegador.
- **As políticas do bucket já cobrem a miniatura.** As quatro políticas de
  `storage.objects` casam por `storage.foldername(name)[1]`, o primeiro nível de
  pasta, que é o UUID do dono. Um arquivo em
  `<user>/canvas/<projeto>/<uuid>.jpg.thumb.webp` está coberto por SELECT,
  INSERT, UPDATE e DELETE **sem tocar em política nenhuma**.

### O que **não** foi possível confirmar, e por quê

O briefing pede confirmar no Logs Explorer quais objetos dominam o egress real.
**Não dá.** A janela de consulta de logs do Supabase é de **24 horas**, e nas
últimas 24 h o app esteve parado: os 6 registros de `edge_logs` são `auth/token`
e o websocket do Realtime, **nenhuma requisição de Storage**.

Isso é um achado, não uma desculpa: **registro que expira em 24 h não serve de
baseline retroativo.** A confirmação vira trabalho da Fase 0 — produzir a visita
e ler o log dela, no mesmo dia.

---

## Missão e régua

Cortar o egress de navegação em ~99% e a galeria pintar quase instantânea, **sem
tocar na qualidade dos originais**.

A régua desta faxina é a mesma do produto — [critério do fluxo
curto](produto.md): **nenhuma fase pode acrescentar um passo ao fluxo do
usuário.** Uma faxina que cobra um clique a mais não é faxina, é troca.

---

## Os cinco requisitos inegociáveis

Herdados do briefing, e valem em todas as fases:

1. **Qualidade inviolável.** O original fica intacto, byte a byte. A miniatura é
   um derivado **a mais**, nunca uma substituição. Download entrega o original.
2. **Caminho determinístico, não coluna nova.** A miniatura de `p` é
   `p + ".thumb.webp"` — função pura do caminho, sem parsing, sem migration.
3. **Miniatura que falha não bloqueia geração paga.** Falha de derivado é clima:
   cai para o original e a geração segue. Nada de exceção subindo por causa de um
   arquivo de 50 KB.
4. **A prova tem número dos dois lados** — antes e depois, medidos, nunca
   sentidos.
5. **Zero Spark em toda a validação.** Nada encosta em `generations` nem no
   ledger.

---

## Fora do escopo (dito para não voltar como pergunta)

Armazenamento local custom (IndexedDB/blobs), service worker, modo offline, o
"cadeadinho" de fixar geração (backlog), transcodificação de vídeo, qualquer
mudança nos originais, e qualquer coisa que acrescente passo ao fluxo.

---

## As cinco fases

| Fase | Entrega | Status |
|---|---|---|
| **0** | A régua: medir antes de mexer, e responder as três perguntas em aberto | ✅ **fechada — 27/08/2026** (§0.5) |
| **1** | A miniatura nasce — e o acervo ganha as suas | ✅ **fechada — 27/08/2026** (§1.7) |
| **2** | A tela lê a miniatura — o corte de 97% aparece | ✅ **fechada — 27/08/2026** (§2.3) |
| **3** | A URL estável e o cache imutável, que só funcionam juntos | ✅ **fechada — 27/08/2026** (§3.3) |
| **4** | A prova consolidada e o fechamento | ✅ **§4.4 fechada — 27/08/2026**; 🟡 **§4.5 aberta** — aguarda o gráfico de Usage |
| **5** | **A assinatura em lote no canvas** — 66 chamadas em fila, 13,17 s | ✅ **fechada — 27/08/2026** (§5.4) |
| **6** | **A abertura do canvas** — as imagens chegam com a página, e o site passa a rodar em São Paulo | 🟡 **15/12/2026** — publicada, provada sem rede, na tela e **em produção: de 30 s para 4 s** (§6.3) |

---

## Fase 0 · a régua — medir antes de mexer

**Zero código.** Produz os números do "antes" e responde o que decide a forma das
fases seguintes. Sem esta fase, a Fase 4 não tem com o que comparar — e "ficou
mais rápido" sem número é exatamente o que este projeto não aceita.

### 0.1 A pergunta que decide se a Fase 3 existe

**Duas assinaturas do mesmo caminho dão a mesma URL?**

O raciocínio diz que não (o token carrega o relógio do servidor), e o "cached
egress em 5%" concorda. Mas **raciocínio não é medição**, e esta custa dez
segundos: chamar `signAssetUrls` duas vezes para o mesmo asset, com alguns
segundos de intervalo, e comparar as strings.

- **Diferentes** → a Fase 3 existe como escrita.
- **Iguais** → a Fase 3 encolhe para só o `cacheControl`, e o plano é corrigido
  aqui antes de qualquer código.

### 0.2 O baseline da galeria

`/galeria` com o cache do navegador **limpo**, DevTools → Network:

- total transferido na visita (o número que vira "antes");
- tempo até a última imagem pintar;
- **por imagem**: TTFB e tempo de transferência, separados.

### 0.3 O baseline do canvas — e a decomposição dos 5 s

Mesma medição no `/studio` com um projeto que tenha vários resultados.

Aqui há **duas hipóteses concorrentes** para os "~5 s por imagem", e a medição
tem que separá-las — o plano não pode pré-julgar:

| Hipótese | Como se reconhece |
|---|---|
| **Banda.** 44 MB dividido em 6 conexões paralelas: cada imagem leva segundos porque disputa a mesma banda. | TTFB baixo, **tempo de transferência alto** |
| **Assinatura serializada.** Cada node chama `signAssetUrls([um id])` por conta própria — N nodes, N idas ao servidor, e Server Actions do Next entram numa fila. O último espera a soma de todos. | **TTFB alto e crescente** por node, transferência curta |

As duas têm conserto diferente: a primeira é a miniatura (Fases 1-2), a segunda é
uma assinatura em lote no canvas. **Se a segunda aparecer, ela entra no plano
como fase nova** — e é por isso que a medição vem antes.

### 0.4 A confirmação no log

Logo após a visita da 0.2, ler `edge_logs` da **mesma janela** e confirmar quais
objetos dominaram o tráfego. Confirma o diagnóstico no fato, não no palpite — que
é o item (a) do briefing, pago no único momento em que a janela de 24 h permite
pagá-lo.

### Prova da Fase 0

`scratchpad/evidencias/egress-fase0/`

| # | Arquivo | O que prova |
|---|---|---|
| 1 | `01-duas-assinaturas-mesmo-caminho.png` | As duas URLs lado a lado — iguais ou diferentes |
| 2 | `02-baseline-galeria-total-transferido.png` | O total em MB de uma visita à galeria, cache limpo |
| 3 | `03-baseline-galeria-por-imagem.png` | TTFB e transferência separados, por imagem |
| 4 | `04-baseline-canvas.png` | O mesmo no studio — e qual das duas hipóteses o TTFB acusa |
| 5 | `05-edge-logs-da-visita.txt` | Os objetos que dominaram, lidos do log da mesma janela |
| 6 | `numeros-antes.md` | Os números transcritos, que a Fase 4 vai comparar |

### 0.5 O que a Fase 0 achou — fechada em 27/08/2026 ✅

Números completos em
`scratchpad/evidencias/egress-fase0/numeros-antes.md`. **Zero Spark, zero linha
em `generations`, zero lançamento no ledger.**

**0.1 — as URLs mudam, todas.** 24 caminhos comparados entre duas visitas, **24
tokens diferentes, nenhum igual**. O payload decodificado é
`{url, scope, iat, exp}` com `exp − iat = 3600`: o `iat` é o relógio do servidor
no instante da assinatura, e é por isso que a URL nunca se repete. **A Fase 3
existe como escrita.**

**0.2 — a galeria é BANDA.** 22 MB por visita (21 imagens), **20 de 20
requisições sobrepostas**, janela de 1,74 s, **mediana de 1.164 ms por imagem**.
Hoje deu 1,74 s porque a conexão da medição está a ~100 Mbps; **os bytes são a
invariante, a banda não é** — em 20 Mbps os mesmos 22 MB levam ~9 s e cada imagem
aparenta ~5 s. A medição não contradiz o relato do Jorge: explica-o.

**0.3 — o canvas é FILA, e é outra doença.** A segunda hipótese apareceu:

| | |
|---|---|
| Server Actions numa carga | **66** |
| folga mediana entre uma e a seguinte | **1 ms** (60 de 65 abaixo de 5 ms) |
| soma das durações ÷ janela real | 13,03 s ÷ 13,17 s = **razão 1,01** |
| TTFB de cada chamada | 111 ms — **cada uma é rápida** |
| última imagem do canvas | **16,50 s** |

Razão 1,01 é fila perfeita: paralelas, a janela seria ≈ a maior chamada
(~300 ms). **Nenhuma miniatura conserta isto** — o gargalo não são os bytes, é o
número de idas ao servidor. Por isso virou a **fase proposta 5**, e não entrou de
carona: o plano dizia que se essa hipótese aparecesse, ela voltaria para o Jorge.

**0.4 — a proporção, que é o defeito.** Caixa de **173 px**, DPR **1**, imagens
de **1856×2304** e **2752×1536**: **56× de desperdício em área na média**, 143×
no pior caso.

#### As duas armadilhas de instrumento, registradas porque quase viraram achado

**O `transferSize` mente por omissão.** A primeira leitura devolveu
`transferSize: 0` nos 34 recursos, e a conclusão natural — *"34 de 34 servidos do
cache"* — teria sido **exatamente o contrário da verdade** num plano cujo tema é
cache. Denunciou-se pela inconsistência interna: `total_ms 1535` com
`baixando_ms 7465`. Causa: cross-origin **sem `Timing-Allow-Origin`** zera
`transferSize`, `encodedBodySize` e `responseStart`. Só `startTime`, `duration` e
`responseEnd` sobrevivem.

Consequência que fica para as fases seguintes: **do lado do navegador não existe
instrumento que confirme o "cached egress"** — quem tem esse número é o painel do
Supabase. A prova da Fase 3 tem que ser feita com o que é legível: a **URL
idêntica** entre duas visitas e a ausência de requisição.

**O 503 que não era erro.** O log de rede mostrou **16 requisições 503** para 3
vídeos. Antes de virar achado, foi conferido: `fetch` direto nos mesmos URLs
devolveu **206 em todos**, concorrente e sequencial. É como o log marca
requisição de mídia **abortada** — `preload="metadata"` pede, recebe o `moov` e
cancela. Não é erro de servidor.

*(De quebra: o `moov` destes MP4 está no início e tem ~5,6 kB, então
`preload="metadata"` puxa muito pouco. **O pôster de vídeo move ainda menos o
ponteiro do que a §1.5 estimava** — continua barato pela regra única, mas a
ressalva de "menor metade" fica mais forte, não mais fraca.)*

---

## Fase 1 · a miniatura nasce — e o acervo ganha as suas

Nada muda na tela nesta fase. O que ela entrega é **o derivado existindo e estando
correto** — provável olhando os arquivos, sem depender de nenhuma mudança de
interface. Se a miniatura estiver errada, quero descobrir isso aqui, e não junto
com um bug de layout.

### 1.1 A dependência — o ok do Jorge

`sharp` entra em `package.json` como dependência declarada. Como está escrito
acima, isso **não baixa nada**: a versão 0.35.3 já está instalada como
`optionalDependency` do Next. Mas depender de um pacote que só existe por ser
opcional de outro é frágil — `npm i --no-optional` derrubaria a geração de
miniatura sem aviso. **Declarar é honestidade, não custo.**

> ✅ **Autorizado pelo Jorge em 27/08/2026:** *"já está no disco, declarar é
> formalizar."*

### 1.1b O oportunista de uma linha — `width`/`height`

O `sharp` **já vai decodificar** cada imagem para produzir a miniatura, e nesse
ponto as dimensões estão na mão. Foi a ausência delas (51 de 52 nulas) que
produziu o "960×960" errado do plano.

**A regra que decide, dita antes de olhar o código: se gravar custar uma linha,
grava; se custar mais que uma linha, vira backlog.** Fase enxuta continua valendo
— um derivado oportunista não pode virar sub-projeto, e "seria bom ter" não é
critério.

### 1.2 A regra do caminho

```
thumbPath(p) = p + ".thumb.webp"
```

Função pura, total, sem parsing. **Acrescenta, nunca substitui a extensão** —
trocar `.jpg` por `.webp` colidiria se dois assets diferissem só na extensão. E
uma guarda barata no upload de original: **um caminho de original nunca pode
terminar em `.thumb.webp`**.

Sem coluna, sem migration, sem política nova — pelos motivos já medidos acima.

### 1.3 O formato

| | |
|---|---|
| formato | **WebP** |
| lado maior | **512 px** |
| qualidade | ~72 |
| alvo | **~50 KB** |

512 px porque o maior consumidor é o grid — **medido na Fase 0 em 173 px de
largura, em tela de DPR 1**. 512 cobre com folga, serve os cards maiores do
canvas e aguenta uma tela DPR 2 sem reamostrar para cima. *(O plano assumia DPR 2
e 175 px; a Fase 0 mediu 1 e 173. A escolha não muda — mas agora é medida.)*

### 1.4 Os dois produtores — e por que são dois

Cada produtor faz a miniatura **onde os bytes já estão**, e por isso nenhum dos
dois gasta um byte de egress a mais:

| Produtor | Para quê | Onde |
|---|---|---|
| **servidor, com `sharp`** | imagem **gerada** — o servidor já tem os bytes na mão para subir o original | `lib/generation/canvas-generate.ts`, `lib/generation/actions.ts` |
| **navegador, com canvas** | imagem **enviada** — o arquivo vai do navegador direto ao bucket, sem passar pelo servidor | `reference-picker.tsx`, `canonical-images-column.tsx`, `extraction-panel.tsx` |

Um produtor só custaria um download: fazer a miniatura da gerada no navegador
exigiria baixar 1,8 MB que o servidor já tinha; fazer a da enviada no servidor
exigiria baixar do bucket o que o navegador já tinha. **Dois produtores é o
desenho que gasta menos, não o que se repete.**

O tempo do `sharp` (redimensionar um JPEG de 2,5 MB para 512 px WebP) fica na casa
de 100 ms, dentro de um `maxDuration = 60` que já abriga a geração inteira. **A
Fase 1 mede esse tempo e registra** — é o item (b) do briefing.

### 1.5 O pôster de vídeo, pela mesma regra

O pôster de um vídeo é **a miniatura do caminho do vídeo** — `<path>.thumb.webp`,
exatamente a mesma função. Assim o consumidor da Fase 2 não ganha um ramo: ele
pede a miniatura do caminho e desenha um `<img>`, sem saber se por trás havia um
JPEG ou um MP4.

Quem produz é o navegador, com a máquina já provada em `lib/assets/last-frame.ts`
— o mesmo `<video>` + canvas, buscando `t=0` em vez de `duration`. E herda a
restrição já documentada lá: **aba escondida não decodifica**. Por isso o pôster é
**oportunista**: sai quando alguém está olhando, e quando não sai a grade continua
exatamente como hoje, com `<video preload="metadata">`.

> **Meia verdade dita em voz alta:** vídeo é a **menor** metade do ganho — 12 MB
> em 3 arquivos, contra 72 MB em 40 imagens. Está no plano porque o briefing pede
> e porque sai quase de graça pela regra única, não porque move o ponteiro.

### 1.6 O backfill dos 54 arquivos existentes

Uma ação idempotente que, para cada asset de imagem sem miniatura: baixa o
original, gera a miniatura, sobe, e **pula se já existe**.

- **Onde roda:** Server Action chamada de uma tela, **com a sessão do próprio
  Jorge**. Sem `SERVICE_ROLE_KEY`, sem script fora do Next, sem manuseio de
  segredo — o RLS já escopa tudo ao dono.
- **Custo, dito antes:** ~73 MB de egress **uma vez**. É o preço do conserto, e é
  menos de duas visitas à galeria de hoje.
- **Ela fica.** Idempotente, é a ferramenta de reparo para o requisito 3: quando
  uma miniatura falhar em nascer, rodar de novo é o guarda-chuva.
- **Só acrescenta.** Nunca escreve num caminho que não termine em `.thumb.webp`.
  O requisito 1 é garantido pela forma da função, não pela lembrança de quem a
  chama.

### Prova da Fase 1

`scratchpad/evidencias/egress-fase1/` — entre outros: a listagem do bucket
mostrando original e `.thumb.webp` lado a lado com os dois tamanhos; o original
baixado **antes e depois** com o mesmo SHA-256 (o requisito 1 provado, não
afirmado); o tempo do `sharp` medido; o backfill com 54/54 e a segunda execução
pulando todas.

### 1.7 O que a Fase 1 entregou — fechada em 27/08/2026 ✅

Números completos em `scratchpad/evidencias/egress-fase1/numeros-fase1.md`.
**Zero Spark, zero linha em `generations`, zero lançamento no ledger.**

| | originais | miniaturas |
|---|---|---|
| arquivos | 58 | **55** |
| peso total | **85 MB** | **1.069 kB** |
| média | 1.530 kB | **20 kB** |
| `cacheControl` | `max-age=3600` | **`max-age=31536000`** |

**20 kB de média contra os ~50 kB projetados** — o alvo caiu com folga.

**Requisito 1, provado e não afirmado:** **0 de 57 originais** modificados nas
duas horas do backfill; o mais recente é do dia anterior. Só acrescentou.

**Backfill:** 54 de 54, **zero falhas**, **73,5 MB** baixados uma vez — a
previsão do plano era ~73 MB. A quarta execução pulou todas as 54 e baixou
**zero byte** em 0,2 s: a idempotência que faz dela também a ferramenta de
reparo.

#### O bug de orientação, barrado antes de embarcar

`metadata()` do sharp **ignora a orientação EXIF mesmo com `autoOrient: true`**:
num JPEG de 2000×1200 com `orientation: 6`, responde 2000×1200 enquanto a imagem
é vista 1200×2000. O correto é `metadata().autoOrient`.

**E a armadilha é que a miniatura já saía certa** — a rotação é aplicada no
pipeline. Nada na tela denunciaria: só a coluna `width` ficaria com largura e
altura trocadas, em silêncio, para sempre. Uma foto de celular em pé gravada
como paisagem. Achado porque a afirmação foi **medida em vez de lida**, com uma
imagem de teste construída para falhar.

#### O oportunista do `width`/`height` veio partido em dois

A regra era *uma linha entra, mais que isso vira backlog*. A resposta se partiu,
e o motivo é uma propriedade do banco: **`assets` não tem política de UPDATE** —
só SELECT, INSERT e DELETE. Com RLS default-deny, o `update` que eu havia escrito
no backfill afetou **zero linhas e não reclamou**. Descoberto porque a coluna foi
conferida depois de rodar, em vez de confiar no "best-effort" que eu mesmo
escrevi.

| | custo | resultado |
|---|---|---|
| **imagens novas** (INSERT) | uma linha, sem política | ✅ **entrou** — provado por upload real: 1600×2400 gravados |
| **52 linhas antigas** (UPDATE) | migration criando política | ⬜ **backlog** |

E o backlog não é só por custo: **uma linha de `assets` é o registro de um
arquivo que existe, e é escrita uma vez.** A política trocaria uma imutabilidade
deliberada por um dado cosmético. O `update` morto foi removido.

#### O pôster de vídeo — ❌ **cortado pela medição, não por escopo**

A §1.5 já o chamava de "menor metade". A Fase 0 mediu o `moov` destes MP4 em
**~5,6 kB, no início do arquivo** — o `preload="metadata"` que a grade já usa
puxa quase nada. O pôster custaria um caminho de upload oportunista com
tratamento de aba escondida, para economizar quilobytes.

> ❌ **Cortado pelo Jorge em 27/08/2026**, e a forma importa: o item era do
> **briefing dele**, e foi a **Fase 0 que o desautorizou**. Ninguém decidiu que
> era muito trabalho — a medição mostrou que o ganho não existia.
> **O briefing propõe, a medição dispõe.**

---

## Fase 2 · a tela lê a miniatura

Onde o corte de 97% aparece.

### 2.1 A regra do consumidor

**Grade, faixa, cards do canvas e recentes → miniatura.
Clique, zoom e download → original, sempre.**

O `signAssetUrls` passa a assinar **os dois caminhos** por asset numa viagem só —
o que é possível de graça porque `createSignedUrls` já responde por caminho e diz
`null` para o que não existe. Sem miniatura, a resposta traz o original e a tela
não sabe a diferença: **é o fallback do requisito 3, e ele mora na forma da
resposta, não num `try`.**

### 2.2 Os consumidores

`ImageGrid` (galeria e seletor de referências, os dois únicos usos), e os cards:
`input-image-node`, `input-pose-node`, `input-product-node`, `input-sheet-node`,
`result-node`, `result-grid`, `result-frame`, `reference-strip`, `project-card`,
`canonical-images-column`, `identity`, `video-generator-node`.

O `Lightbox` e o `signAssetDownload` **não mudam** — eles são o lado do original,
e o requisito 1 é justamente que eles continuem sendo.

### 2.3 O que a Fase 2 entregou — fechada em 27/08/2026 ✅

Números completos em `scratchpad/evidencias/egress-fase2/numeros-fase2.md`.
**Zero Spark, zero linha em `generations`, zero lançamento no ledger.**

**Os mesmos 21 arquivos que a Fase 0 mediu:**

| | bytes | |
|---|---|---|
| antes (originais) | 23.101.806 | **22,03 MB** |
| depois (miniaturas) | 479.392 | **468 kB** |
| | | **corte de 97,92%** — 48× menos |

O plano prometia ~97%. Entregou **97,92%**.

**O que a tela de fato pediu:** galeria 21 miniaturas e **zero** `.jpg`
original; canvas 24 miniaturas e **zero** `.jpg` original; **zero imagens
quebradas** nas duas. As não-miniaturas são todas `.mp4` — os 3 vídeos, que não
têm miniatura.

**Tempo, como ilustração e não como régua** (o método do diário: bytes são a
invariante, a banda não é): janela de download 1,74 s → **0,76 s**; mediana por
imagem 1.164 ms → **170 ms**.

**Requisito 1, as duas metades numa tela só:** com o Lightbox aberto sobre a
grade, o zoom pede **o original `.jpg` em 2752×1536** e a grade atrás pede
miniatura em 412×512.

**A varredura que importava** — nenhuma URL de exibição vazou para caminho de
geração paga:

| caminho | lê | |
|---|---|---|
| referências que vão ao provedor (`asset-payloads.ts`) | `download(storage_path)` no servidor | ✅ intocado |
| download do usuário (`signAssetDownload`) | `createSignedUrl(storage_path)` | ✅ intocado |
| extração do último quadro | `.full`, explícito | ✅ matéria-prima, não miniatura |

**O que ela não consertou, e já se sabia:** o canvas continua em **15,24 s** com
as **66 Server Actions em fila**. Miniatura corta bytes; o gargalo do canvas é
contagem de idas. É a Fase 5.

---

## Fase 3 · a URL estável e o cache imutável

Só funcionam juntos, pelo motivo já explicado: cache indexa por URL.

**Depende do resultado da Fase 0.1.** Se as URLs vierem iguais, esta fase encolhe.

### 3.1 O par

| | hoje | depois |
|---|---|---|
| TTL da assinatura | 1 h | **7 dias** |
| `cacheControl` no upload | `max-age=3600` (default) | **`max-age=31536000, immutable`** |
| a URL entre duas visitas | muda | **a mesma, enquanto valer** |

`immutable` é literalmente verdade aqui: um asset nosso **nunca** muda de conteúdo
— o caminho carrega um UUID e uma segunda geração é um arquivo novo. É o caso de
livro para esse header.

### 3.2 Onde a URL fica guardada — a decisão que é do Jorge

Para reusar a URL é preciso guardá-la. Três caminhos, e eu recomendo o primeiro:

| | Como | A favor | Contra |
|---|---|---|---|
| **A — `Map` no módulo do servidor** ✅ *recomendado* | cache em memória por `storage_path`, reusado até 80% da validade | zero migration, zero risco: quando erra, entrega uma URL nova — que é o comportamento de hoje | acerto depende da instância estar quente; em **localhost o acerto é 100%**, e isso pode fazer a medição parecer melhor do que a produção |
| **B — tabela `asset_signed_urls`** | `(storage_path, signed_url, expires_at)` | acerto ~100%, independente de instância | migration, e uma tabela nova para um dado descartável |
| **C — bucket público só de miniaturas** | sem assinatura nenhuma, URL eterna, CDN perfeito | de longe o mais simples e o mais rápido | **a miniatura deixa de ser privada.** URL não adivinhável é obscuridade, não controle de acesso |

**Minha recomendação: A, medido.** Se o acerto medido em produção decepcionar, B
entra depois — e aí é uma migration pequena que o Jorge aplica pelo ritual.

**Sobre C, sou explícito em recomendar contra**: o produto inteiro existe para
gerar o rosto de uma influencer que é da pessoa. Uma miniatura vazada é uma imagem
vazada, e "ninguém vai adivinhar o UUID" não é uma política de segurança. Está na
tabela porque o Jorge tem que saber que a opção existe — não porque eu ache que
devemos.

> ✅ **Decidido pelo Jorge em 27/08/2026: A — `Map` em memória.** E a advertência
> da linha "contra" continua valendo: **a medição de localhost vai mentir a
> favor.** A prova desta fase tem que ser lida com isso na mão.
>
> **C foi visto e recusado**, com a razão registrada em
> [`decisoes.md`](decisoes.md): *"ninguém adivinha o UUID" não é política de
> segurança para o rosto de uma influencer que é da pessoa.* Fica escrito para
> quem reencontrar a ideia daqui a seis meses saber que ela não foi esquecida —
> foi recusada.

### 3.3 O que a Fase 3 entregou — fechada em 27/08/2026 ✅

Números completos em `scratchpad/evidencias/egress-fase3/numeros-fase3.md`.
**Zero Spark, zero linha em `generations`, zero lançamento no ledger.**

**O instrumento, escolhido antes de medir.** `transferSize` não serve (a Fase 0
já sabia). A prova é **a URL idêntica e a requisição que não acontece** — e a
segunda metade foi lida no **log do Supabase**, o único lugar que responde *"os
bytes saíram do servidor?"*. Duas leituras do lado do navegador foram
descartadas por não decidirem nada: a entrada de Resource Timing existe mesmo
quando o cache acerta, e o log da extensão registra a requisição que o cache
serve.

**Metade 1 — a URL é a mesma:** 24 caminhos comparados, **24 idênticas
caractere a caractere, 0 diferentes**. Na Fase 0 o mesmo teste deu 24
diferentes. Validade do token: **7,0 dias**.

**Metade 2 — a requisição que não acontece**, contando o que chegou ao Supabase:

| minuto | miniaturas que chegaram |
|---|---|
| 23:59 — 1ª visita | **21** |
| 00:00 — 2ª visita | **0** |
| 00:02 — 3ª visita | **0** |

E a galeria pinta **completa** nas três. **Da segunda visita em diante, navegar
até a galeria custa zero byte de egress.** Corroboração do navegador, que
concorda: `duration: 0 ms` nas 21, contra 170 ms de mediana na primeira.

**Um buraco fechado no caminho:** a URL devolvida logo após gerar era a do
original **e é exibida** — a coluna de canônicas a desenha assim que chega. Era
~2,5 MB na primeira visualização de cada geração, justamente a que sempre
acontece. Passou a devolver miniatura.

**Limitação medida e dita:** os 57 originais existentes ficaram com
`max-age=3600` — o header é gravado no upload, e mudá-lo exigiria reenviar
85 MB. Não vale: grade, faixa e cards leem miniatura, e o original só é buscado
pelo zoom e pelo download, cuja URL já é estável. **Arquivo novo já nasce com o
ano.**

> ⚠️ **`localhost` mede quente** — um processo Node só, sempre vivo, dá acerto
> de 100%. A confirmação real é da Fase 4, em produção.

**A metade do dono — o caminho de geração, provado em 27/08/2026.** A Fase 3
mexeu em `canvas-generate.ts` e `generateCanonicalImage`, que só rodam numa
geração paga. Por regra 8 isso é prova do Jorge, e ela chegou:

| leitura | resultado |
|---|---|
| `src` do `<img>` do card recém-gerado | **`.thumb.webp`** |
| `src` do zoom / Lightbox | **`.jpg`** original, por desenho |
| `iat` dos dois tokens | **o mesmo — 1787876661** |

O `iat` compartilhado é a leitura que fecha: o par `{full, thumb}` foi assinado
**numa viagem só**, e não por dois `createSignedUrl` que deram certo por acaso.
*(Um alarme falso pelo caminho: a primeira URL inspecionada era a do Lightbox,
que abre o original **por desenho** — o requisito 1. Numa tela que serve dois
endereços de propósito, "achei o original" é metade de uma pergunta.)*

**A conferência de ledger, pedida pelo dono antes do commit** — *"memória não
decide, ledger decide"* —, e o ledger corrigiu **os dois números citados**, os
dois a favor do produto: a geração foi às **21:24 BRT** (não ~20:44) e custou
**75 Sparks** (não 15), que é o **preço de catálogo do 2K**. *O −15 não era
lembrança do dono: era o preço do **roteiro** do Ciclo 2, carregado para o
produto errado — e um preço válido do produto errado passa por conferido.* Uma geração, um
débito, `wallets.balance_cents` = `sum(ledger)` = 6.550, **diferença zero**, e
os dois carimbos idênticos ao microssegundo — `record_generation` numa transação
só, invariante 5 visível de fora.

**E o Storage confirma por um terceiro caminho:** o original recém-gerado tem
**2.788.806 bytes** e a miniatura dele **15.700** — **177,6× menor** —, e o
original **nasceu com `max-age=31536000`**, provando que o header novo roda no
caminho de geração.

Números em `egress-fase3/03-conferencia-ledger-da-geracao-do-jorge.md`.
Esta geração vale como **primeira metade da Fase 4**, por decisão do dono.

---

## Fase 4 · a prova consolidada e o fechamento — aberta em 27/08/2026

**Prova em número, prints zero** — salvo o inerentemente visual, pela regra do
fundador de 27/08/2026 registrada no CLAUDE.md.

### 4.1 A tabela final — o que já está medido

Herda a Fase 0 como "antes" e as Fases 1-3 e 5 como "depois". As três primeiras
linhas já têm os dois lados; a quarta é a que a produção precisa fechar.

| Métrica | Antes (Fase 0) | Depois | Corte |
|---|---|---|---|
| bytes por visita à galeria, cache limpo | **23.101.806** (22,03 MB) | **479.392** (468 kB) | **−97,92%**, 48× |
| miniaturas que chegam ao Supabase, 2ª visita | **21** | **0** | **−100%** |
| URLs idênticas entre duas visitas | **0 / 24** | **24 / 24** | — |
| chamadas `signAssetUrls` numa carga de canvas | **53** | **1** | **53×** |
| Server Actions numa carga de canvas | 72 | 20 | −72% |
| até a última imagem no canvas | 7.199 ms | 4.736 ms | −2,46 s |
| **egress real por visita, em produção** | *a medir* | *a medir* | **critério de fechamento** |

### 4.2 A conferência em produção — e por que ela é obrigatória

Todas as medições das Fases 1-5 são de `localhost`. **A advertência está escrita
desde a Fase 3, e é hora de honrá-la:** um processo Node só, sempre quente, dá
acerto de cache de 100% por construção. **A medição de desenvolvimento mente a
favor.**

Em produção o `Map` do `signing.ts` vive numa função serverless que **esfria e
multiplica**. O que a produção decide, e o desenvolvimento não pode:

| pergunta | só a produção responde porque |
|---|---|
| o cache de URL acerta quanto? | instância fria devolve URL nova, e localhost nunca esfria |
| o `cacheControl` de um ano pega no CDN? | localhost não tem CDN na frente |
| o egress por visita caiu de fato? | só a fatura e o `edge_logs` de produção sabem |

**E o pior caso continua sendo o comportamento de hoje** — instância fria assina
de novo, que é exatamente o que acontecia antes da Fase 3. Um acerto decepcionante
não é regressão: é o gatilho da opção **B** (tabela `asset_signed_urls`), que ficou
registrada em §3.2 justamente para este momento.

### 4.3 O critério de fechamento do mini-ciclo, em dado

O mini-ciclo **não fecha** com o deploy verde. Fecha com dois números de
produção:

1. **`edge_logs` de produção**: uma visita à galeria e uma ao studio, contando os
   objetos que **chegaram ao Storage** — o mesmo instrumento e o mesmo `group by`
   da Fase 3, agora do outro lado. A segunda visita tem que repetir o **zero**.
2. **O gráfico de Usage do Supabase, nos dias seguintes.** É o único lugar onde
   a promessa do mini-ciclo se confirma ou se desmente: **egress diário antes
   contra depois.** Precisa de dias, não de minutos — e por isso o fechamento tem
   uma parte que **só pode ser escrita depois**.

> ⚠️ **O mini-ciclo tem, portanto, um fechamento em duas datas.** A §4.4 fecha
> a consolidação e o deploy; a §4.5 fica **aberta até o gráfico de Usage ter dias
> suficientes**. Uma etapa esperando dado e uma etapa fechada não podem ter a
> mesma aparência — é a regra de 26/08, aplicada a um dado que o relógio ainda
> não produziu.

### Prova da Fase 4

`scratchpad/evidencias/egress-fase4/` — **em dado, prints zero.**

| # | Arquivo | O que prova |
|---|---|---|
| 1 | `numeros-consolidados.md` | A tabela da §4.1 completa, com a fonte de cada linha |
| 2 | `edge-logs-producao.txt` | Duas visitas em produção, contadas no log do Supabase |
| 3 | `usage-egress-dias.md` | O egress diário antes/depois — **escrito na §4.5, dias depois** |

**Quem valida o quê:** o deploy e a leitura de `edge_logs` são do Claude (zero
Spark, só leitura). O gráfico de **Usage** é do painel do Supabase e **volta para
o Jorge**, como qualquer dado de custo.

Mais: `docs/decisoes.md` com a entrada datada, este arquivo com os status
fechados, e o commit + push com a saída de `git log origin/master -1` colada no
resumo.

### 4.4 A conferência em produção — fechada em 27/08/2026 ✅

Números em `scratchpad/evidencias/egress-fase4/`. **Prova em dado, prints zero.**

Visitas do Jorge em produção, sequência **galeria → studio → galeria → studio**,
entre 22:43 e 22:44 BRT — **01:43 e 01:44 UTC de 28/08**. *(A conversão vai
escrita porque foi ela que errou uma data neste mini-ciclo.)*

| minuto UTC | passada | miniaturas | total storage |
|---|---|---|---|
| 01:43 | **1ª** | **6** | 13 |
| 01:44 | **2ª** | **0** | **1** |

**Três coisas que este log decide:**

**1. O cache pegou em produção.** A advertência da Fase 3 — *"localhost mede
quente, a medição de desenvolvimento mente a favor"* — está honrada: aqui a
instância esfria, há CDN na frente e rede real no meio, e **o zero apareceu do
mesmo jeito**.

**2. Zero originais `.jpg` nas duas passadas.** É a prova de produção da Fase 2:
o caminho de exibição nunca toca no original. A varredura que era o risco real
daquela fase não deixou vazamento.

**3. A opção A não decepcionou.** Assinaturas em lote: **5** na primeira passada
(as duas páginas pedindo o que faltava no `Map`) contra **1** na segunda. O `Map`
em memória foi escolhido em §3.2 com a ressalva explícita de que poderia
decepcionar em produção — **não decepcionou**, e a opção B (tabela
`asset_signed_urls`) continua registrada e continua desnecessária.

**Ressalva de comparabilidade, dita antes que alguém compare errado:** os 6 desta
primeira passada **não** se comparam com os 21 de localhost — canvas e viewport
diferentes, e o navegador do Jorge já tinha estado ali. **O que se compara é a
forma:** 1ª passada > 0, 2ª passada = 0. Apareceu igual dos dois lados.

**O veredito do dono, registrado como ele o deu:** *"está carregando visivelmente
mais rápido que antes"*, com a ressalva honesta de que *"talvez haja ajuste fino
futuro"* — e o alívio no egress sendo o que tranquiliza. A §5.2 já tem o próximo
passo natural registrado (**prefetch no servidor**), recusado nesta fase para não
misturar duas mudanças na mesma prova.

### 4.5 O egress na fatura — 🟡 ABERTA, aguardando o relógio

**O mini-ciclo não está fechado.** Falta o único número que fala da **fatura**:
o gráfico de **Usage** do Supabase, egress diário antes contra depois, com dias
suficientes para formar série.

**Nenhum número de uma sessão substitui uma série temporal** — e este é um dado
que o relógio ainda não produziu, não um trabalho que falta fazer. O Jorge traz
o número quando houver; a §4.5 e o mini-ciclo fecham juntos, nesse dia.

---

## Fase 5 · a assinatura em lote no canvas  ✅ aprovada

**Não estava no plano.** Nasceu da Fase 0.3, e está aqui em vez de ter entrado de
carona porque o plano dizia, antes de medir, que se esta hipótese aparecesse ela
**voltaria para o Jorge** como fase proposta.

> ✅ **Aprovada em 27/08/2026.** Os três motivos do dono: **(a)** o portão estava
> pré-registrado, então isto é *o plano se honrando, não escopo crescendo* —
> escopo que cresce é o que ninguém previu, e este tinha a condição de disparo
> por escrito; **(b)** 13-16,5 s por abertura de canvas é o território do sinal do
> fundador, e **o Ciclo 3 vai abrir e povoar canvas o tempo todo — construir a
> Máquina sobre fila serializada é multiplicar a espera já reclamada**;
> **(c)** o conserto usa máquina que já existe.

**O fato:** 66 Server Actions numa carga de canvas, em fila perfeita (razão
1,01), somando **13,17 s** antes de a última imagem começar a aparecer — e cada
chamada individual custando só 111 ms. Não é lentidão do servidor: é **contagem
de idas**.

**A causa:** cada card assina por conta própria, `signAssetUrls([um id])` — em
`result-node`, `input-image-node`, `input-pose-node`, `input-product-node`,
`input-sheet-node`, `reference-strip`, `video-generator-node` e `use-portraits`.
A galeria já faz certo: uma assinatura em lote, no servidor, para a página
inteira.

**Por que é fase separada, e não um remendo dentro da Fase 2:** ela não corta
byte nenhum. É a **outra** doença — a galeria sofre de bytes, o canvas sofre de
viagens —, e misturar as duas faria a prova da Fase 2 medir duas coisas ao mesmo
tempo, sem poder atribuir o ganho a nenhuma delas.

**O desenho provável** (a detalhar na abertura da fase): um coletor no store do
canvas que junta os ids pedidos no mesmo tick e faz **uma** chamada, com os cards
lendo do mapa em vez de pedirem sozinhos. O `MAX_IDS = 60` que já existe em
`signAssetUrls` foi escrito para exatamente isto.

---

### 5.1 O que muda, e onde — aberta em 27/08/2026

**Um coletor no cliente, e nove chamadas que trocam de nome.** Nenhum componente
aprende o que é lote: ele continua pedindo os ids que precisa, e passa a pedir
para um coletor em vez de pedir para o servidor.

```
hoje    9 componentes → signAssetUrls([id])  →  66 Server Actions em fila
depois  9 componentes → signAssets([id])     →  coletor  →  2 Server Actions
```

O coletor junta tudo que foi pedido **no mesmo tick**, deduplica, quebra em
pedaços de 60 (o `MAX_IDS` que já existe, escrito para isto) e resolve a promessa
de cada chamador a partir do resultado compartilhado.

**Por que o tick basta:** o React monta os nodes de um canvas num commit só, então
os `useEffect` de todos os cards disparam antes de o microtask rodar. Não é
preciso janela de tempo, `setTimeout` nem debounce — e não ter janela significa
**zero atraso acrescentado**: o lote sai no mesmo instante em que a primeira
chamada sairia hoje.

| arquivo | ids que pede |
|---|---|
| `result-node.tsx` | 1 |
| `input-image-node.tsx` | 1 |
| `input-pose-node.tsx` | 1 |
| `input-sheet-node.tsx` | 1 |
| `input-product-node.tsx` | até 5 |
| `reference-strip.tsx` | âncora + referências |
| `video-generator-node.tsx` | 1 na montagem, 1 no clique |
| `use-portraits.ts` | vários |
| `lightbox.tsx` | 1 — **fica de fora** |

**O Lightbox fica de fora de propósito.** Ele abre por clique, sozinho, muito
depois da carga. Um lote de um é só uma indireção a mais, e ele é o único
chamador que quer o `full` — mantê-lo direto deixa óbvio no código que ali o
original é pedido de propósito, que foi exatamente o alarme falso da Fase 3.

### 5.2 O que o coletor precisa acertar, e o que ele não vai tentar

**Precisa acertar:**

- **Falha não pendura ninguém.** Se a chamada compartilhada quebrar, todos os
  esperando recebem vazio — que é o que cada um já sabe tratar hoje. Um lote que
  falha em silêncio deixaria nove cards girando para sempre.
- **Deduplicação.** A folha da personagem aparece na faixa **e** no card de
  sheet; hoje são duas viagens pelo mesmo id.
- **Pedaços de 60.** Canvas grande não vira uma chamada inválida — o `MAX_IDS`
  é do schema Zod, então estourar não degrada: rejeita.
- **Cancelamento continua do chamador.** O `cancelled` de cada `useEffect` fica
  onde está. O coletor não cancela nada: quem desmontou simplesmente ignora a
  resposta, como já faz.

**Não vai tentar — e vale dizer para não voltar como ideia:**

- **Cache de URL no cliente.** O cache já existe, e está no lugar certo: no
  servidor, na Fase 3. Um segundo cache no navegador guardaria a mesma string
  sem saber quando o arquivo sumiu, e o `forgetSignedUrls` — que é o que impede
  moldura quebrada — não alcança o navegador de ninguém. **Dois caches para um
  dado, e só um deles sabe esquecer.**
- **Prefetch no servidor.** Assinar tudo do canvas na renderização da página
  seria mais rápido ainda, mas muda de onde o dado vem e mistura duas mudanças
  na mesma prova. Se depois do lote ainda houver espera, isso vira fase própria.

### 5.3 Por que ela não corta byte nenhum, e está certa assim

A galeria sofria de **bytes** (Fases 1–3). O canvas sofre de **viagens**. São
duas doenças, e a Fase 2 provou isso sem querer: cortou 97,92% dos bytes e o
canvas continuou em 15,24 s.

Então a prova desta fase **não é MB**. É contagem de idas e tempo até a última
imagem. Medir bytes aqui daria zero de melhora e estaria certo — e por isso o
instrumento tem que ser escolhido antes, de novo.

### Prova da Fase 5

Mesmo canvas da Fase 0.3, mesma leitura, os dois lados:

| Métrica | Antes (0.3) | Depois | Como se lê |
|---|---|---|---|
| Server Actions numa carga de canvas | **66** | esperado **2** | DevTools → Network, filtro de POST |
| soma da fila até a última imagem | **13,17 s** | | o último POST menos o primeiro |
| custo de uma chamada isolada | 111 ms | — | não deve mudar: não é lentidão de servidor |
| razão de serialização | 1,01 (fila perfeita) | | se cair, deixou de ser fila |

| # | Arquivo | O que prova |
|---|---|---|
| 1 | `01-canvas-antes-66-acoes.png` | O retrato da fila, reaproveitado da Fase 0 |
| 2 | `02-canvas-depois-2-acoes.png` | A mesma carga, com a contagem nova |
| 3 | `03-canvas-pintado-zero-quebradas.png` | Todos os cards com imagem — o lote não perdeu ninguém |
| 4 | `numeros-fase5.md` | Os números transcritos |

**Quem valida:** carregar canvas não gera nada e não toca em ledger — **prova
inteira do Claude**, com print por item. O commit espera o ok do Jorge dado
sobre os prints.

### 5.4 O que a Fase 5 entregou — fechada em 27/08/2026 ✅

Números completos em `scratchpad/evidencias/egress-fase5/numeros-fase5.md`.
**Zero Spark, zero linha em `generations`, zero lançamento no ledger** — só `F5`
e leitura de log.

**O instrumento foi trocado antes de medir, e a troca melhora a medição.** O
plano dizia DevTools → Network; a aba Network só consegue dizer *"houve 72 POSTs
para `/studio`"*, porque **toda Server Action é o mesmo POST para a mesma URL**.
O log do `next dev` **nomeia a função e imprime os argumentos** — e a pergunta
desta fase é quantas vezes o canvas pediu **assinatura**, não quantos POSTs
houve. A lição da Fase 3 outra vez: **a pergunta é sobre o servidor, então o
instrumento é o servidor.** O Resource Timing entra como segundo instrumento,
para o tempo.

**O A/B foi controlado, com os três guarda-corpos pedidos pelo dono:** janela
visível e em primeiro plano nos dois lados, viewport intocado entre as recargas,
e disciplina de `stash` fotografada (`00-disciplina-de-stash.txt` — o `pop`
devolveu a lista idêntica e a pilha ficou vazia).

**As três provas de que os dois lados são comparáveis** — sem elas o A/B mediria
dois canvas diferentes, que era o defeito do antes/depois acidental que ele veio
substituir:

| | antes | depois |
|---|---|---|
| `visibilityState` | `visible` | `visible` |
| viewport | 1440 × 675 | 1440 × 675 |
| nodes renderizados | **24** | **24** |
| `<img>` em nodes | **43** | **43** |

**O resultado:**

| Métrica | Antes | Depois | |
|---|---|---|---|
| **chamadas `signAssetUrls`** | **53** | **1** | **53×** |
| Server Actions na carga | 72 | 20 | −72% |
| janela da fila | 6.230 ms | 2.786 ms | −55% |
| **até a última imagem** | **7.199 ms** | **4.736 ms** | **−2,46 s** |
| razão de serialização | **0,99** — fila perfeita | 0,93 | |
| imagens quebradas | 0 | 0 | |

A razão de **0,99** é a assinatura da doença: a soma das durações é 99% da
janela, ou seja **as chamadas não se sobrepõem** — esperam umas pelas outras. É
o mesmo 1,01 da Fase 0.3, reencontrado por outro caminho.

**E nenhum card foi perdido — a pergunta que 53 → 1 obriga a fazer.** O lado
"antes" pediu **57 ids com repetição**, que são **15 distintos**; o lote pediu
exatamente esses **15**. Um id foi ao servidor **11 vezes** para trazer onze
cópias da mesma string. **A deduplicação não é otimização de margem: é mais da
metade do ganho** — e só apareceu porque a contagem de ids distintos foi feita,
em vez de confiar em que "1 chamada" já bastava como prova.

`lint`, `typecheck` e `build` — **exit 0** nos três, com a porta 3000 livre.

---

## Fase 6 · a abertura do canvas — 15/12/2026

O dono, na tela: *«toda vez que eu entro no nosso sistema, elas demoram um pouco para carregar»* — também no F5.
É o «prefetch no servidor» que a §5.2 registrou e deixou para uma fase própria.

### 6.1 O que a medida achou — no log do Supabase, numa carga dele em produção

Canvas «Primeiros Testes · Fluxo 1», 29 nodes, 15/12, horário UTC:

| instante | o que saiu |
|---|---|
| 20:00:56 → 20:00:59 | a página lê o banco, em quatro idas uma atrás da outra |
| 20:01:03 | a primeira pergunta dos blocos (o catálogo) |
| 20:01:05 | a primeira assinatura |
| **20:01:26** | **o lote com a maioria das imagens — a última da fila** |

**Duas causas, e elas se multiplicam:**

1. **A fila.** O lote da Fase 5 é uma chamada só, mas é uma Server Action, e o navegador manda uma por vez. Ela
   esperava atrás das leituras de cada Gerar Imagem, Gerar Vídeo, Roteiro e Máquina.
2. **A distância.** O site rodava em Washington e o banco está no Brasil. **A mesma consulta: 440 ms de lá, 26 a
   30 ms daqui** (mediana de `/rest/v1/generations` no dia: 33 idas de IAD; 96 de GRU e CNF, do `localhost`).
   Cada pergunta da fila são duas a quatro consultas.

### 6.2 O que muda

- **`lib/canvas/open-canvas.ts`** — a página, que já lê o grafo, dispara junto as assinaturas das imagens dele, dos
  rostos das personagens e as listas de cada Gerar Imagem e Gerar Vídeo. **Todas ao mesmo tempo, e sem esperar:** vão
  como promessas na mesma resposta, e o canvas é desenhado antes.
- **`lib/canvas/opening.ts`** — no navegador, os cartões olham primeiro o que veio com a página.
- **`vercel.json`** — `regions: ["gru1"]`: o site passa a rodar em São Paulo, ao lado do banco. Vale para as rotas
  de geração também; as idas aos provedores, que levam de segundos a minutos, ganham ~0,1 s.

**Não é o segundo cache que a §5.2 recusou.** É a primeira resposta, vinda do servidor, válida por 30 s contados da
primeira vez que foi vista. Faltou, falhou, venceu ou demorou mais de 4 s: o cartão pergunta como sempre perguntou —
**o pior caso é o comportamento de ontem.** O Roteiro e a Máquina ficaram como estavam: a leitura da Máquina alimenta
o motorista de lote.

### 6.3 Provado sem rede, 0 ⚡

`scratchpad/evidencias/abertura-canvas/` — **13 de 13**, e **6 de 6** estragos de propósito acusados. Num canvas do
formato do dele (12 Resultados, 5 Inputs, 4 Gerar Imagem, 4 Gerar Vídeo): **idas do navegador para as imagens e as
listas, de 9 para 0.**

**E na tela** (`localhost:5599`, mesmo canvas, F5): 18 das 24 imagens começam a vir em 1,8 s, logo que o canvas monta;
a fila de 15 perguntas segue até 4,1 s sem segurá-las. **As 6 últimas, em 3,8 s, são as miniaturas da Máquina**, que
continua no caminho antigo. 50 imagens, 0 quebradas, 0 erros no console; trocar de fluxo e Voltar, certos.

**✅ Medido em produção**, na entrada do dono de 15/12 (22:32 UTC, o mesmo canvas, pelo mesmo log): da página às
últimas imagens, **de 30 s (20:00:56 → 20:01:26) para 4 s (22:32:52 → 22:32:56)**; as idas do servidor saem de GRU.

---

## Quem valida o quê

Pela emenda de 11/08/2026 da regra 8: este mini-ciclo é **inteiramente sem
geração** — zero Spark, nada tocando `generations` nem o ledger (requisito 5).
Portanto **o Claude valida no navegador**, com um print por item do roteiro de cada
fase, e o commit espera o ok do Jorge dado sobre os prints.

Duas ressalvas ditas antes:

- O **backfill escreve no Storage remoto**. Só acrescenta arquivos `.thumb.webp`
  e nunca toca em original, mas é escrita em recurso remoto — **peço o ok antes
  de rodar**, não depois.
- Se a Fase 0.3 revelar que a lentidão do canvas é **assinatura serializada** e
  não banda, isso é escopo novo. Ele **volta para o Jorge** como fase proposta, em
  vez de entrar de carona.

---

## O que este mini-ciclo **não** faz

Não toca em nenhum original. Não muda formato, resolução ou compressão do que já
existe. Não acrescenta passo ao fluxo. Não mexe em geração, preço, ledger ou
catálogo. Não implementa o "cadeadinho". E não abre o Ciclo 3 — a Máquina
continua sem plano em disco, e escrevê-lo é a primeira tarefa de quando ele
começar.
