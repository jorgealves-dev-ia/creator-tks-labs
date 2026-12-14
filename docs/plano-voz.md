# Plano — Voz e sincronia labial: o vídeo fala, com a boca certa

> **Status: ✅ APROVADO pelo dono em 14/12/2026 — «aprovo as 6», com quatro ajustes** (§8): **a voz se escolhe no
> próprio bloco de vídeo**, com qualquer voz da lista **e** um acordeão para a voz da personagem; **a ElevenLabs pela fal
> primeiro**, a API direta depois; **clonagem de voz é funcionalidade do produto** — um cliente pode querer a própria voz;
> e **nenhuma regra nova de restrição**. **A V0 é a próxima.**
>
> **De onde vem.** É o passo 3 da ordem nova do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) (§8): **nenhum
> clipe mudo pago — os testes pagos dos três modelos de vídeo esperam o áudio pronto.** Então a voz vem antes deles. A
> matéria-prima é a [`notas-voz.md`](notas-voz.md) (02/09: *voz é identidade*) e a leitura das páginas da fal na A0
> (14/12). No [`ROADMAP.md`](ROADMAP.md) §4 é a linha 📌 «Voz e sincronia labial — não pode ficar de lado».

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
| **a montagem com som** | ⚠️ **achado de 14/12:** a montagem **recusa** juntar clipe com som e clipe sem som (`montagem.ts`, `mesmaAssinatura`: *«tem áudio, e o primeiro não tem»*). Ela copia os clipes sem recodificar — então um filme com uma cena falada e uma muda **não monta**. A V4 resolve |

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

- **A sincronia do Kling no catálogo** (`fal-ai/kling-video/lipsync/audio-to-video`), como modelo de vídeo — o preço é
  por segundo **do clipe**, em blocos de 5 s, e cabe na tabela de preços de vídeo que já existe. Cobrada pela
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
- **Pela fal, se a V0 mostrar que a voz clonada fica**; se ela some depois de dias sem uso, a clonagem vai junto com a
  **V6**, pelo caminho direto — uma voz de cliente que evapora não serve.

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
| V3 | ⚠️ sim | **uma fala (~15 ⚡) + uma sincronia até 5 s (55 ⚡) = ~70 ⚡**, sobre um clipe que já existe |
| V4 | ⚠️ sim | **duas cenas × ~70 ⚡ = ~140 ⚡**, sobre clipes que já existem |
| V5 | ⚠️ sim | **um clone + uma fala** — o preço do clone sai da V0 |
| V6 | ⚠️ sim | **uma fala pelo caminho direto** — o custo real é o do plano da ElevenLabs |
| **V0 a V4** | | **~225 ⚡ da carteira** (saldo de hoje: 3.095 ⚡) e **cerca de US$ 0,30 na fal** |

**R1:** antes de cada clique, o número por escrito; se o portão mostrar outro, o clique não acontece. **R2:** a etapa
da Máquina tem dois passos por cena — o teto vale para os dois. **R3:** o saldo pré-pago da fal continua sendo o teto
de estrago; e quando a V6 chegar, **o plano da ElevenLabs vira um segundo teto** — sem recarga automática, pela mesma
razão.

---

## 7. O que fica de fora — e onde mora

| o quê | por quê | onde |
|---|---|---|
| **Som nativo dos modelos de vídeo** | uma voz por clipe, que não se escolhe | desligado; **som ambiente** pode voltar como fase própria |
| **A voz própria do Kling** (`voice_ids`) | prende a fala a um fabricante | fora |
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

*«Vozes aleatórias», lido aqui como **qualquer voz da lista, escolhida à mão** — a que combina com o vídeo daquele
cliente. Se o dono quiser também um «sortear», é um botão a mais no mesmo seletor.*

---

## 9. Status

| fase | o que entrega | status |
|---|---|---|
| plano | este arquivo | ✅ **aprovado em 14/12**, com os ajustes do §8 |
| V0 | ler a fonte: as vozes e a clonagem pela fal, a sincronia e os nossos clipes | ⏳ **a próxima** |
| V1 | a fala vira áudio — migration, a lista de vozes, a função que cobra a fala, o adaptador, ouvir uma voz | ⏳ |
| V2 | a seção «Voz» da ficha | ⏳ |
| V3 | o bloco de vídeo fala — «Voz e fala» no Gerar Vídeo, «Dar voz» no Resultado, a sincronia | ⏳ |
| V4 | a Máquina dá voz, e o filme monta com som | ⏳ |
| V5 | clonar uma voz | ⏳ |
| V6 | a ElevenLabs direto | ⏳ |
