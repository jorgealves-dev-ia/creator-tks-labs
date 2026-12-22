# ESTADO — onde o projeto está

> **Leia isto primeiro.** Uma página, reescrita **em toda pausa** (regra 9 do
> [`CLAUDE.md`](../CLAUDE.md)). Não é histórico: é o **checklist do projeto agora**.
> O *porquê* está em [`decisoes.md`](decisoes.md); o *o quê e em que ponto* de cada
> frente está no `plano-*.md` dela; o *como está hoje* está no código — e **o lugar de
> tudo isso no mapa inteiro está em [`ROADMAP.md`](ROADMAP.md).**

### 22/12/2026 · Cinco modelos novos para copiar movimento (M1), e o fio do Resultado de vídeo

**Publicado em 22/12.** O Gerar Vídeo não tinha ponto de saída desde que «Continuar» virou o botão da borda: os fios estavam salvos e o React Flow não os desenhava. Ponto de saída posto atrás do botão; o fio aparece na página de teste com o bloco real. **Falta o canvas do dono.**

**M1 publicada em 22/12 com o ok do dono, 0 ⚡** ([plano](plano-modelos-movimento.md)): Kling 2.6 Pro, Kling 3.0 Standard e Pro, DreamActor 2 e Wan Motion, na mesma barra do Gerar Vídeo comum, com o preço do trecho no botão. **Provado:** migration no banco de ensaio 34/34 (29 → 34 modelos, 688 → 823 preços, nada antigo mudou, cobra uma vez, falha de graça); pedido das 6 rotas campo a campo, 11/11; provador 56/56; bloco real em página isolada, com a rede interceptada.

**Aberto.** A migration `20261222165758` **não foi aplicada**: só depois do código no ar, senão o site de hoje lista os cinco no Gerar Vídeo comum. Qualidade de cada modelo e valor cobrado pela fal: só o uso diz. **Próximo gesto:** com o deploy no ar, aplicar a migration (autorizada pelo dono); depois o clique dele, no site (sugestão: Kling 3.0 Pro, 8 s, pior caso 1.000 ⚡). Em seguida, a M2.

### 22/12/2026 · Comparar e recortar conferido no Canvas autenticado, 0 ⚡

**Provado** em `localhost:5599`, no fluxo da Soraia (20 nodes, 14 fios, 0 por medir): geração anterior e movimento original abrem e andam juntos (720 × 1280, 8 s, 240 quadros); quadro a quadro, velocidade, marcação de trecho e Restaurar respondem; cópia de 2 s com Corte de selfie saiu em MP4 720 × 1280. **Corrigido:** `MotionPreview` e `MotionDetails` tinham a mesma chave no Input de Movimento; o aviso do React sumiu.

**Aberto.** O efeito do olhar numa geração futura, pelo dono. O build local não rodou (o dono pediu o servidor de pé): quem confere é o build da Vercel. **Próximo gesto.** Publicação autorizada pelo dono em 22/12; ler o build da Vercel e, quando ele quiser, o próximo vídeo pago pelo preço do botão.

### 19/12/2026 · Comparação e recorte no Resultado de vídeo

Comparador no card de vídeo, corte temporal, zoom, cópia local e orientação opcional de olhar no Motion Control. Ver [plano E6](plano-motion-control.md). Chrome isolado com os arquivos reais do teste Cereja validou a troca de fonte, avanço por quadro e exportação de 1 s e 8 s. Testes locais E6 e P6 passaram. Falta o efeito do olhar em uma geração futura pelo dono.

Antes da integração E6 em produção, conferidos por leitura restrita ao projeto em 19/12 pelo pooler do repositório (MCP indisponível). 28 modelos, 661 preços de vídeo e 50 migrations até 20261219041445, nenhum Motion Control. Ativação autorizada pelo dono.




### 19/12/2026 · Saldo insuficiente no Gerar Vídeo

O cabeçalho identifica saldo insuficiente mesmo antes da confirmação do movimento. O aviso exibe saldo disponível, custo, diferença e link para o extrato em outra aba. Carteira de teste conciliada manualmente pelo critério de preços de vídeo. A estimativa não acompanha alterações futuras de saldo na fal.

### E6 · Correção do 422 · 19/12/2026

A fila aceitou a submissão e o resultado detalhado da fal informou Video URL is invalid. Falha sem débito. O servidor agora envia em video_url uma URL HTTPS assinada por uma hora de uma cópia privada por geração, fora do prefixo editável. A conclusão tenta remover a cópia em sucesso ou falha. Resíduos ficam sujeitos à varredura geral. A referência da biblioteca permanece. Teste sintético via Range retornou 206 video/mp4, amostra removida. O dono confirmou a entrega em testes pagos.

### 19/12/2026 · Prévia de vídeo incompatível

Quando o navegador só reconhece o áudio, o card tenta converter o vídeo localmente em MP4 H.264 com FFmpeg WebAssembly em worker (limite de entrada para a conversão de 256 MB). O arquivo original permanece no navegador. O botão de confirmação só aparece com duração válida. Chrome com vídeo sintético de 8,4 s passou de 0 × 0 para 360 × 640 e manteve a duração. Sem chamada à fal.

**19/12/2026 · [E6 em implementação local](plano-motion-control.md)**

- Card e biblioteca privada no Arsenal, 11 categorias, ficha manual e porta Movimento em Gerar Vídeo. Migration 20261219191541 aplicada em produção. Após a aplicação, 29 modelos, 688 preços e 51 migrations. Modelo e fornecedor ativos, 27 preços de 4 a 30 s, 8 s por 420 ⚡.
- 51 migrations no banco de ensaio, com 27 preços. Recortes sintéticos de 4 e 30 s conferidos no Chrome. Fila e biblioteca simuladas. Sem gasto.
- Próximo passo é verificar o Canvas autenticado, conferir o retorno da fal antes da geração. Prova paga só pelo dono. Análise automática de estrutura e coleção da plataforma continuam pendentes.

**19/12/2026 · [P6.5 Direção de movimento](plano-video-p65.md) com interface conferida pelo dono.** P6 até P6.4 no origin/master em 0a77ea6. Reconexão da frente original validada pelo dono.

**Provado.** Ações em Ajustes, prévia, exigência da segunda vista e montagem do pedido. 55/55 testes sem rede, typecheck, lint dos arquivos alterados e mapa verdes.

**Aberto.** Validação visual do movimento em teste pago adiado. E6 continua separada para vídeo de referência. Pendentes a primeira imagem do Muse e o vídeo com proporção trocada.

**Próximo gesto.** P6.5 enviada a origin/master em ea8e013. Só o dono testa vídeo pago quando desejar, uma submissão pelo preço do botão.

**19/12/2026, madrugada — ✅ o GPT Image 2 pela fal, alta e média, 1K/2K/4K, e ✅ a P5 fecha.** De 00:43 a 00:58 os dois
Nano Banana recusaram **12 de 12** pedidos do provador com o baby doll — com a P5 fazendo a parte dela: uma foto só da
Soraia, o corpo do visual Cereja, sem pedir o rosto. **Decisão do dono:** o GPT Image 2 pela fal, alta (165 / 175 / 310
⚡) e média (50 / 55 / 90 ⚡), e o motor pronto para o caminho direto. **Catálogo** pela migration
`20261219041445_gpt_image_fal` (só insere; 26 → 28 modelos, 7 → 13 preços, 49 → 50 migrations, a linha da OpenAI
intacta). **Código:** `gpt-image.ts` (pixels e qualidade, para os dois caminhos), as formas no `fal-image.ts`, limites,
custo real, e o relógio da rota do canvas e da página de 60 para **300 s**. Provas: adaptador **21 de 21** com a rede
falsa, mutantes 4 de 5 vermelhos, banco de ensaio **24 de 24**, Muse 31 de 31, a mira do lote verde. **O clique do dono,
01:24–01:39, alta 1K 9:16:** 9 cliques, **5 gerados** (5 × −165, 5 arquivos; carteira 1.436 = soma do extrato) e 4
recusados a 0 ⚡ — dois dos gerados são a P5 pura (`@soraiajully`, visual Cereja, foto de corpo como imagem 1, versão
congelada). **A fal cobrou ≈ US$ 0,12–0,13 por imagem** (pelo saldo que o dono leu), contra os US$ 0,219 que o custo real
grava — o preço fica até medir 2K e 4K. **O que o dono achou:** *«o produto pelas costas»* recusado, *«o vestido de
costas»* aceito — a medir antes de virar regra. **A recusa** era gravada como *«declined to animate this»*; agora
*«declined this request»*. Planos: [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §11 e
[`plano-provador-virtual.md`](plano-provador-virtual.md) §8.10.

**Pendências da P5:** o dono segue testando no site; o que medir — o 2K e o 4K do GPT (custo de verdade na fal), as
palavras que o moderador da OpenAI recusa, o reflexo do espelho com o celular. **O caminho direto na OpenAI** espera o ok
do dono para reescrever a linha `gpt-image-2` da OpenAI (família, preço por tamanho) e um clique pago.

**19/12/2026, madrugada — ✅ «Excluir personagem» apaga de verdade, 0 ⚡.** O dono excluiu a @soraiajully para
recomeçar e o @ continuava «em uso»: excluir só arquivava, e o arquivamento prende o nome. **Decisão dele:** excluir é
excluir, mesmo personagem já usada. A migration `20261219030459_excluir_personagem` (e a `…030924`, que fecha o
gatilho novo) criou `delete_character`: apaga a personagem, a ficha, as versões e os vínculos, e o @ fica livre; as
gerações e as leituras pagas ficam, soltas, e **o extrato não muda uma linha**; os arquivos ficam na galeria. Ensaio 17
de 17, três mutantes reprovados; **em produção, as cinco travas verdes (71 de 71)** e os números de antes iguais aos de
depois (126 lançamentos, carteira 2.261 = soma do extrato). **As 3 personagens arquivadas antes foram apagadas, com o ok
do dono** — Natany, Teste Vinculo D2 e Soraia Jully, nenhuma com versão ou geração —, e **o @soraiajully está livre**
para a criação nova. A confirmação na tela conferida (na ficha da Luna, aberta e cancelada).

**18/12/2026, à noite — o provador virtual: o diagnóstico, duas correções e o trabalho do Codex, 0 ⚡.** A Soraia
não vestia o baby doll no TKS, e o ChatGPT vestia. **O banco separou a causa:** das 10 tentativas no Nano Banana no
dia, as **6 que pediam «match the face» foram recusadas e as 4 que não pediam passaram** — de 612 a 2.683 caracteres,
então **o tamanho do pedido não é a causa**; o Muse recusa a peça até sem pessoa. **P1, em produção (`ed4719e`, só
texto):** a frase de adulta não some mais com a personagem ligada, e o card de Character Sheet não pede o rosto quando o
estilo o esconde — 3.960 pedidos contra o HEAD, 0 diferenças sem explicação, 4 mutantes vermelhos. **P2 e P3, do
Codex, no disco e sem commit:** a personagem por foto (agora o padrão do assistente) e o **Modo de criação** no Ajustes
(Provador virtual comercial, a selfie com o celular cobrindo o rosto; Catálogo sem modelo), com a prévia do pedido para
a dona e o motivo da recusa — provados fora do navegador **e na tela** (no fluxo da Soraia: Produto 1 · Personagem 2, a prévia a 0 ⚡). **✅ O clique do
dono, 22:28: gerou SEM NENHUMA PALAVRA** — só o Produto e a foto da Soraia, Nano Banana 2, 2K; *«até melhor que o
primeiro… o corpo inteiro dela, inclusive até os pés»*; um lançamento de −75, conferido no banco. O Muse recusou a 0 ⚡ e
fica no catálogo para outras imagens. **P2 e P3 em produção.** **Próximo, ✅ plano aprovado: a P5** (§8 do plano) — a
personagem guarda **rosto, corpo de frente e costas** e os **visuais** dela (Cereja, Cobre, Rosado, Cabelo preso — *«têm
que entrar já»*, ajuste do dono), e o sistema manda **uma** imagem por plano. Fases **P5a ✅** (os visuais na ficha e a
migration da trava, em produção em 19/12) · P5b (a escolha) · P5c (as telas) · P5d (o clique do dono, pior caso 75 ⚡). Tudo em [`plano-provador-virtual.md`](plano-provador-virtual.md).

**18/12/2026, fim do dia — a folha vai uma vez, 0 ⚡:** com `@luna` e um card de Character Sheet da mesma folha, a
imagem ia duas vezes no pedido (achado no banco, numa recusa do Nano Banana Pro). O compilador manda uma e registra a
cópia. Prova fora do navegador 17 de 17, mutante vermelho; sem repetição, o pedido é o mesmo de antes byte a byte.
**A recusa do baby doll, medida:** sem a Luna o Nano Banana passa (50 e 100 ⚡); com a `@luna` recusa, mesmo sem o
Provador e em 1K — o peso está na personagem (a folha de biquíni e o corpo descrito). O Muse recusa a peça sozinha e
aceita a Luna com o macaquinho. O dono vai gerar uma folha nova da Luna com roupa neutra. **Troca de modelo na recusa:
nunca automática** (decisão do dono).

**18/12/2026, por último — ✅ onde o card nasce, o «Reorganizar» e o Arsenal, 0 ⚡:** o input clicado nasce à esquerda do
Gerar Imagem, na ordem das portas, sem encavalar; «Reorganizar» na bússola; o Arsenal com os Blocos logo depois das
personagens, ícones na cor da porta e descrições inteiras. Prova fora do navegador 20 de 20; conferido na tela, publicado.

**18/12/2026, depois — ✅ a bússola do canvas e o fio que corre, 0 ⚡:** zoom, ver tudo, o minimapa e os atalhos atrás
de um botão só, no canto de baixo à direita, abrindo em fileira para a esquerda; o minimapa só aparece ligado; a
assinatura do React Flow fora. O fio ligado é um degradê com um pulso que caminha do card ao bloco (o anel de chegada
saiu a pedido do dono), e as bolinhas de entrada ficaram um pouco transparentes. Conferido na tela, publicado.

**18/12/2026 — ✅ T1j publicada, 0 ⚡:** o Gerar Imagem sem as etiquetas de estilo e personagem
(o Resultado já diz); a chave «Input "Referências"» na barra do motor, antes de Ajustes, e a faixa só com a chave ligada;
a caixa das portas no desenho da de «Continuar», com o bloco vindo para a frente; e o «Ler a foto» com a janela de
modelos do Gerar Imagem — **o desenho padrão para escolher modelo** (`model-picker.tsx`). Provado fora do navegador, 11 de
11, um mutante vermelho; **na tela, em `localhost`:** a barra igual nos 4 blocos de imagem, 0 etiquetas, a faixa com 3
miniaturas ligada e só a folha desligada, a caixa da porta por cima do card vizinho, a janela de leitura com os 7 preços
de antes, o fluxo «Salvo» (`scratchpad/evidencias/t1j-enxuto/`). A etiqueta do estilo saiu também do Gerar Vídeo, a pedido do
dono (só tipos e lint; não vista na tela). Detalhe no `plano-tiktok-shop.md`, T1j.

**T1i, no mesmo dia, publicada por ordem do dono (0 ⚡, não vista na tela):** o Gerar Imagem sem «Dizer algo a mais» —
a cena entra por card de Prompt; a caixa só fica para a ficha que rege ou para texto já escrito; as etiquetas de estilo e
personagem na linha do Ajustes.

**T1h, no mesmo dia, pronta a 0 ⚡:** o canvas abre e recarrega mostrando o fluxo inteiro, com teto de 60% (e piso de
35%: fluxo grande abre onde a pessoa estava); o enquadrar tem o mesmo teto; as portas cresceram e mostram o nome só no
ponteiro; o card de Produto foi a 320 px; o Gerar Imagem ganhou a barra de botões do vídeo, o Ajustes em janela e o preço
só no botão; a chave «Input» tem o desenho da chave «Som». Regra do zoom 12 de 12; na tela, o fluxo salvo em 145%
reabriu em 36% com os 6 blocos (`scratchpad/evidencias/t1h-zoom/`). Não vistos na tela: o bloco nascendo em fluxo vazio
e a chave redesenhada. Detalhe no `plano-tiktok-shop.md`, T1h.

**T1g: o Gerar Vídeo refinado, provado a 0 ⚡.** Pedido do dono depois de usar o bloco. O tempo e o custo do último vídeo foram para o cabeçalho (o custo, no raio); o «Baixar» ficou em dois
lugares; «Continuar» virou a saída da borda direita; o texto entra só por card; o motor é uma barra de botões com menus
(modelo numa janela com os 12; proporção, qualidade e duração com o preço de cada opção; som e Ajustes na mesma linha);
Ajustes abre numa janela; sob o botão, só a estimativa de tempo. **A proporção ficou livre em todo modelo:** a do modelo
viaja no pedido, as outras recortam a imagem de partida no servidor (`lib/video/framing.ts`, `reframe.ts`).
**Provado:** 21 de 21 fora do navegador («Da imagem» igual a antes nos 12 modelos, byte a byte; 41 de 41 recortes no
tamanho certo, mesmo preço, uma submissão), 4 mutantes vermelhos; na tela, tudo aberto e fechado, o fluxo com o mesmo
`md5`, 0 lançamentos (`scratchpad/evidencias/t1g-video/`). **Aberto, do dono (regra 8):** o primeiro vídeo de verdade
com a proporção trocada — **pior caso: o preço do botão, uma submissão**. Sem migration. Detalhe no
`plano-tiktok-shop.md`, T1g, e em `nodes-geracao.md` §3.4.

**Também em 17/12/2026 — 🟡 T2: o Muse de imagem, ABERTA (encosta em dinheiro).** O dono pôs o Muse em
dúvida (o crédito de graça é do aplicativo da Meta, não da API) e decidiu testar. Pronto e provado por dentro, 0 ⚡: o
adaptador de imagem da fal (`src/lib/providers/fal-image.ts`, a chamada direta com `sync_mode`, só texto → `text-to-image`,
com referência → `edit`), 31 provas com a rede falsa e 4 mutantes vermelhos; a migration `20261217124033_muse_imagem`
(**só insere**: uma linha, ligada, e um preço — 2K = 10 ⚡), 20 de 20 no banco de ensaio (evidência em
`scratchpad/evidencias/t2-muse/`). **Números de antes, lidos da produção pelo MCP:** 25 modelos (23 ligados), 6 preços de
imagem, 119 lançamentos, 722 gerações, 45 migrations (a última, `20261215162523`); hash dos modelos `54dff58d…`, dos
preços `ee7588df…`. **Publicado em 17/12 junto com a T1g, por ordem do dono; próximo gesto:** a primeira imagem dele, no site — **pior
caso 10 ⚡ (US$ 0,01) por imagem; 40 ⚡ com a quantidade em 4**.

**No mesmo dia, na T0:** o TikTok Shop **aprovou o questionário de segurança e privacidade** (e-mail de 17/12, 16:44).
Os compromissos dele (aviso em 72 h, tokens revogados na hora, dados apagados em 30 dias, nada de dado de loja para IA)
passam a valer para a T4. **As permissões, lidas no painel no mesmo dia:** 36 escopos, todos inativos (nada foi ligado); publicar vídeo e foto
com produto (`creator.video.write`) e pedidos de afiliado (`creator.affiliate_collaboration.read`) aparecem; **«mais
vendidos» não neste app, mas existe** (pacote *Bestsellers*, 100 primeiros por GMV): a categoria do nosso app não muda; pede
um **segundo app** (no Brasil: ERP, *TikTok Shop Seller* ou *Agency*, segundo o assistente do portal) e uma **loja do
Brasil** autorizando. Brasil coberto, segundo o mesmo assistente. **A loja e o segundo app ficam para a T5** (decisão do dono, 17/12). Detalhe no `plano-tiktok-shop.md`, T0.

**Antes, em 16/12/2026** — **✅ T1f: atalhos e downloads. A T1 inteira está fechada (T1a a T1f).** No rodapé
do canvas, uma barra com os gestos que existem — e, para ela poder dizê-los, nasceram dois: **Ctrl Z / Ctrl Shift Z**
(desfazer e refazer o canvas: cards, posições, fios, textos dos cards; um gesto é um passo; trocar de fluxo zera; nunca
gasta) e o **botão direito no fundo** («Adicionar aqui», com os 6 Inputs e os 4 blocos, no ponto do clique). O **«?»**
abre a lista inteira. **«Baixar»** na moldura, nas Recentes, nos vídeos, no Resultado e nas fotos dos Inputs, com o nome
curto e a extensão do que o arquivo é — o «Baixar» antigo chamava tudo de `.png`, vídeo inclusive. Provado: 28 provas
fora do navegador contra o store de verdade, com quatro mutantes vermelhos; e em `localhost`, 0 ⚡ (evidência em
`scratchpad/evidencias/t1f-atalhos/`). **«Espaço + arrastar» não se confirmou e ficou fora da lista.** **A porta acesa
durante o arrasto (T1e) foi conferida pelo dono.** **Aberto:** o «Baixar» de vídeo e o dos Inputs de Imagem, Pose,
Cenário e Character Sheet foram provados por dentro, não na tela (o fluxo da prova não tem esses cards); a numeração das
referências pela porta segue para fase própria. **Próximo gesto:** a T2 (Muse de imagem) — a primeira que encosta em
catálogo; ligar o modelo é o último passo.

**Antes, no mesmo dia** — **✅ T1e: as portas com nome.** O Gerar Imagem tem 7 portas na borda esquerda
(Personagem, Cena, Produto, Cenário, Pose, Referência, Texto) e o Gerar Vídeo, 3 (Imagem de partida, De costas, Texto),
cada uma na cor do que recebe, com o nome à vista enquanto vazia e um «+» que cria o card certo, já ligado. O card na
porta errada não vira fio, e o bloco diz onde ele entra. **A porta é desenho: o fio guardado e o pedido são os de
antes** — o mesmo canvas, ligado pelos dois caminhos, deixa o store igual byte a byte (26 provas, com um mutante
vermelho). Provado em `localhost`, 0 ⚡ (evidência em `scratchpad/evidencias/t1e-portas/`). **O mapa do plano mudou
ao ser conferido:** o vídeo tem 3 portas, não 6 (produto, cenário e movimento não têm lugar no pedido de vídeo hoje), e o
card da personagem não tem porta (ela entra pelo `@`). **A porta acesa durante o arrasto** foi conferida pelo dono, na
tela. **Próximo gesto:** a T1f (atalhos e downloads), 0 ⚡.

**Antes, no mesmo dia** — **✅ T1d: o card de Produto enxuto.** À vista ficam o nome (digitável), as fotos Frente,
Costas e Lado, a fileira das outras fotos e uma linha discreta «Ler a foto · 4 ⚡ · Gemini 3.7 Flash ▾», com o saldo embaixo.
A descrição foi para trás de um **«?»**: passar o mouse mostra o texto, o clique abre o campo dentro do card; o aviso de
público virou um **ponto amarelo** no «?», e as fichas para tirar a palavra estão no campo aberto. O card caiu de 256 × 672
para 256 × 315 (o com aviso, de 846 para 315). **O portão, o preço e a cobrança da leitura não mudaram** — só onde as
coisas ficam. **Achado e consertado na prova:** o enquadrar ao abrir (o mesmo dos Ajustes da T1c) deixava o alto do card
embaixo da barra de abas, que flutua sobre o canvas; agora ele mede a barra. Provado em `localhost`, 0 ⚡: os 7 preços do
seletor iguais ao catálogo, o ponto só no card com «Feminino», nenhum fluxo regravado, 0 lançamentos e 0 leituras (evidência
em `scratchpad/evidencias/t1d-produto/`). **Próximo gesto:** a T1e (portas com nome), 0 ⚡.

**Antes, no mesmo dia** — **✅ T1c: os blocos de geração numa coluna só.** Gerar Imagem e Gerar Vídeo têm 400 px
(eram 672), com o resultado no alto (moldura de 374 px), as recentes em fileira de 5 («Ver as 16» abre a grade), o prompt de
4 linhas com Colar, Copiar e Ampliar, uma linha amarela só para os avisos, o motor, as etiquetas, o botão com o preço e os
Ajustes, que nascem fechados e abrem dentro do bloco. **A invariante 12 mudou no mesmo commit.** Provado: o código que monta o
pedido sem nenhuma linha tirada ou mudada; a tela em `localhost` com as medidas de antes e depois (evidência em
`scratchpad/evidencias/t1c-coluna/`), sem clicar em Gerar. **Aberto:** a barra do motor do vídeo, ainda alta (312 px); os
cartões de resultado criados antes da T1c continuam onde estavam (a coluna agora nasce a 400 + 72 do bloco). **Próximo
gesto:** a T1d (o card de Produto), 0 ⚡.

**Antes, no mesmo dia** — **✅ T1b no ar: o gerando à vista.** A moldura anima no formato pedido, com a etapa
e o tempo que falta pela mediana medida; o bloco acende e o fio que entra nele corre; a imagem pronta entra suave, e as
outras do clique viram «+N gerando». Provado: 39 provas fora do navegador e a tela em `localhost` com um slot falso
(evidência em `scratchpad/evidencias/t1b-gerando/`). **Aberto:** o «faltam cerca de» ao vivo (nenhuma imagem da conta tem
tempo gravado ainda) e o vídeo gerando ao vivo — os dois na próxima geração de verdade. **Próximo gesto:** a T1c (uma
coluna só, ~400 px — muda o invariante 12, a anatomia do bloco), 0 ⚡.

**Antes, no mesmo dia** — **✅ T1a no ar: o resultado vem para a frente.** Toda imagem ou vídeo pronto vira
cartão sozinho numa **coluna ao lado do bloco** (`lib/canvas/result-column.ts`), que se arruma sozinha, segue o bloco
e respeita o cartão arrastado; a tela vai até o cartão quando ele nasce fora da vista. Provado: 14 + 13 provas fora do
navegador e a tela em `localhost` (evidência em `scratchpad/evidencias/t1a-coluna/`). **Aberto:** ver o cartão nascer
de uma geração de verdade — no primeiro uso do dono. **Próximo gesto:** a T1b (a animação de gerando), 0 ⚡.

**Antes, no mesmo dia** — **🧭 Pesquisa e proposta: do produto à venda. 0 ⚡, nenhum código**
([`plano-tiktok-shop.md`](plano-tiktok-shop.md)). O dono viu um sistema de mercado que acha o produto, cria o vídeo,
publica e avisa a venda, e pediu o caminho oficial para trazer isso, com blocos mais enxutos, o Muse e uma tela amigável.
**O que se achou:** publicar, agendar, música e selo de IA têm API oficial do TikTok; a de mais vendidos e a de post com
produto também existem, **mas o Brasil nelas não está confirmado**; a fonte paga de produtos **proíbe mostrar os dados a
clientes sem autorização por escrito**; o Muse de **imagem** já está na fal (≈ 10 ⚡), e o de **vídeo** a Meta ainda não
abriu. **A proposta:** fases T0 a T7 — os cadastros no TikTok começam já, e os blocos enxutos são a primeira obra.
**✅ Ordem adotada pelo dono no mesmo dia** («Adotar essa ordem»): T0 a T7 passam na frente da fila
([`ROADMAP.md`](ROADMAP.md) §4); a Publicação sobe e o Modo Rápido volta como Estúdio. **O dono respondeu o desenho da T1**
no mesmo dia: o resultado sai do bloco e vai para o canvas, em coluna arrumada sozinha; os ajustes abrem no próprio
bloco, com a tela indo até ele; «Ler a foto» fica, discreto, com o modelo à escolha. **Depois, 7 capturas do sistema de mercado:** conectores com nome,
cor e lugar (a altura diz a ordem em que o motor lê), «+» na porta vazia, aviso da consequência, animação de gerando, prompt
pequeno com copiar e colar, recentes com baixar — o mapa das portas está no plano (T1), e o desenho v02 no `scratchpad`.
**A marca oficial entrou no mesmo dia** — o logotipo do dono (ícone e versão com o nome) no site, na entrada, nos
cabeçalhos do sistema e na aba do navegador; os originais ficam fora do repositório, os recortes em `public/brand/`.
**T0 andou no mesmo dia:** domínio `creatortkslabs.shop` comprado pelo dono e ligado (Vercel + DNS na
Hostinger), o site público **no ar** em `https://creatortkslabs.shop` (`b9fa44c`) e **o domínio verificado no
TikTok**. O formulário de Produção do app não salva sem o vídeo de demonstração; os testes do dono vão pelo **Sandbox**,
que se cria junto com o código da T4 (o endereço de retorno do login). Os Termos e a Privacidade já dizem quem opera o TKS (o MEI do
dono, com CNPJ e e-mail de contato). **Partner Center:** o app *Creator TKS Labs* criado como serviço personalizado (Brasil, API ligada); registro de
parceiro **APROVADO em 16/12** (*Shoppable Content — Brazil*) (a recusa era o documento: pedem o cartão CNPJ da Receita, não o CCMEI); questionário de
segurança **enviado, em análise**. O site ganhou `/sobre`, `robots.txt` e a razão social no topo. A política pública
de segurança está em `/seguranca`, com dois compromissos que a T4 cumpre (aviso em 72 h; apagar em 30 dias). **Achado da T0:** o site estava atrás do
login da Vercel e sem domínio próprio, e o TikTok pede um site público com Termos e Privacidade. **Próximo gesto:** dele,
o domínio e os dados da empresa; do Claude, as três páginas públicas e a construção da T1.

*Antes, 15/12, à noite —* **👗 E5c: frente e costas no mesmo vídeo, publicada, 0 ⚡** ([`plano-estilos-video.md`](plano-estilos-video.md), E5c). **O que muda:** o Resultado do Provador ganha «Preparar a
imagem de costas», que monta o bloco já ligado e não gera nada; o Gerar Vídeo ganha um segundo lugar, opcional, «De
costas»; e o Kling 3.0 recebe as duas imagens e o gesto de virar. Nos outros modelos, o bloco avisa que não a usa.
**Provado sem rede:** 68 de 68, telas 15 de 15, 12 de 12 estragos de propósito acusados; **sem a segunda imagem, 11.630
pedidos idênticos aos do código publicado**; preço, cobrança e número de submissões não mudam; lint, tipos, build e mapa
verdes; **tela conferida no Chrome**, sem clicar em Gerar, com o banco igual antes e depois
(`scratchpad\evidencias\estilos-e5c\`). **O que isso não prova:** se o Kling obedece, e se a imagem de costas sai
com a mesma pessoa. **Próximo gesto, do dono, quando quiser gastar:** o primeiro uso para valer, **465 ⚡** no pior caso
(75 + 75 + 315; três cliques, uma submissão por clique, sem som), olhando as duas imagens antes de pagar o vídeo.
**Aberto, da E5:** conferir o primeiro vídeo por id no painel da fal e publicá-lo como primeiro exemplo da biblioteca.
**O dono não quer gastar Sparks agora.**

*Antes, no mesmo dia —* **E5b publicada** (`66d20fd`): lados do Produto, espelho com costas de verdade, Enquadramento,
Input de Cenário, Input de Prompt e tempos gravados.

*Antes, no mesmo dia —* **🖼️ As imagens do canvas demoravam a aparecer: causa achada e
conserto publicado, 0 ⚡** ([`plano-egress.md`](plano-egress.md) §6). Pedido do dono, antes da E5. **A causa, no log de
uma carga dele:** o lote com a maioria das imagens era o último de uma fila de ~20 perguntas (20:01:03 → 20:01:26), e
cada consulta custava ~440 ms porque o site rodava em Washington e o banco está no Brasil (daqui, ~30 ms). **O
conserto:** as imagens e as listas dos blocos vêm com a página, fora da fila; e o `vercel.json` põe o site em São
Paulo. **Provado sem rede:** 13 de 13, 6 de 6 estragos acusados; tipos, lint e build verdes. **Na tela:** 18 das 24
imagens começam a vir em 1,8 s, 0 quebradas, 0 erros (as 6 da Máquina seguem na fila). **Medido em
produção, na entrada seguinte do dono: de 30 s para 4 s.**

*Antes, no mesmo dia —* **os estilos, E0 a E4, publicados** (`568a51d`, `6f15ee2`, `9f10243`): os 11 estilos nos dois
blocos, o Diretor, que escreve o movimento a partir do produto (o clique espera ~15 s a mais), e a biblioteca com «Usar»,
«Salvar como estilo» e «Publicar para todos». O que cada fase fez e provou está no
[`plano-estilos-video.md`](plano-estilos-video.md) §9. **A Voz segue parada na V0.**

*Antes, na mesma noite —* **🎬 O catálogo de vídeo completo e a barra de configuração do Gerar Vídeo**
([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §10). Pedido direto do dono: **a sincronia labial é a do
Kling, e o motor é que se ajusta para 720 px ou mais**; **tudo se configura antes de gerar**; **todas as linhas, com a
versão escolhível**; **só os modelos mais recentes**. **Feito:** 12 modelos em três linhas — Kling (4.5 Preview, 4.0,
4.0 Flash, 3.0 Pro, 3.0 Standard, 2.1), Veo (3.1, 3.1 Fast, 3.1 Lite) e Seedance (2.5, 2.5 Flash, 2.0) —, 661 preços
por duração × qualidade × som; a migration `20261214182206` **em produção** (17 → 25 modelos, 26 → 661 preços de
vídeo; gerações 720, lançamentos 116 e ledger = carteiras = 3.095, iguais antes e depois); **os 12 ligados** (Kling e
Veo primeiro; o Seedance depois de o código novo estar no site — commit `cafc4c8`, deploy da Vercel concluído); no bloco Gerar Vídeo, **linha → versão, qualidade,
duração, proporção e som do modelo**, com o preço no botão e o resumo embaixo. **Provado sem rede, 0 ⚡:** banco 38
de 38, servidor 37 de 37, barra 20 de 20 (`scratchpad\evidencias\catalogo-a3\`). **E conferido no Chrome** (perfil «Jorge Alves - DevIA», porta 5599,
sem clicar em Gerar): 12 combinações de modelo, qualidade, duração e som — o preço no botão igual ao do catálogo nas
12 —, 0 erros no console; o bloco de teste saiu do canvas no fim. **A Máquina não mudou** — modelo
padrão (Kling 2.1), 720p, muda —, e o Roteiro passou a ler as durações só dele. **⚠️ ABERTO, mas não é mais o próximo gesto (ver o topo): o primeiro
clipe pago de um modelo novo, com som** — proposta: Veo 3.1 Lite · 4 s · 720p · com som = **150 ⚡**, pior caso um
clique, uma submissão, 150 ⚡ —, e medir que o clipe volta com 720 px ou mais. **Também abertos:** trocar o padrão (o Kling 2.1 está descontinuado na fal) e a
barra na Máquina (A1).

*Antes, no mesmo dia —* **🗺️ Frente nova, com prioridade sobre as outras: o Mapa do sistema**
([`plano-mapa-sistema.md`](plano-mapa-sistema.md)). Pedido do dono no fim do dia: um mapa de *o que se liga a quê*,
do que falta e do que vem, sincronizado com os docs — para ele e para os agentes —, no espírito do mapa da Central de
Grupos. **Plano aprovado** («Sim, aprovo»): um arquivo-fonte (`docs/mapa/mapa.json`), o texto gerado dele
(`docs/MAPA.md`), a trava `npm run mapa:conferir` no ritual da regra 8 e a tela `/mapa`, só para a conta do dono,
em cinco camadas. **✅ M0 e M1 fechadas e commitadas em 14/12.** A M0: `docs/mapa/mapa.json` (63 peças, 94
ligações), `docs/MAPA.md` gerado e a trava `npm run mapa:conferir`, vermelho→verde 16 de 16 — **e a trava já está
no ritual da regra 8.** A M1: a tela `/mapa`, só para a conta dona (tabela nova `platform_owners`, migration
`20261214140009` em produção: 21 → 22 tabelas, 1 dona, ledger 116 igual), **validada no Chrome do perfil «Jorge
Alves - DevIA», porta 5599: as cinco camadas batem com o arquivo — cartões, ligações, zonas e «O que falta» —, 0
cartões por medir, 0 erros no console**, o link direto, o «Fechar» e um caminho conferidos
(`scratchpad\evidencias\mapa-m1\numeros-tela-m1.md`). *(O chat anterior não conseguia abrir o navegador porque a
extensão do Chrome estava desconectada — não era a porta; o dono reconectou e foi na primeira.)* **Segunda passada
na tela, 14/12 à tarde, três consertos (0 ⚡):** a câmera vai à peça escolhida (zoom 0,27 → 0,81 no clique e no
link `?peca=`), o caminho guiado virou fila com um cartão por passo, e a ligação dentro da mesma coluna chega pelo
lado do cartão (`scratchpad\evidencias\mapa-m1\tela-validada.md`). **Abertas, sem
pressa:** M2 (o ponto «ligado agora») e M3 (o «O que falta» ligado à fila). 0 ⚡ em todas as fases.

**🗣️ E o plano de Voz e sincronia labial foi escrito e APROVADO no mesmo dia** ([`plano-voz.md`](plano-voz.md)) —
«aprovo as 6», **com quatro ajustes do dono:** **a voz se escolhe no próprio bloco Gerar Vídeo** — qualquer voz da lista
**e** um acordeão com a voz da personagem (que continua gravada na ficha); **a ElevenLabs pela fal primeiro**, a API
direta depois (V6); **clonagem de voz é funcionalidade** (V5), para o cliente que quiser a própria voz; e **nenhuma
regra nova de restrição**. Fases V0 a V6; **V0 a V4 ~225 ⚡ no pior caso, todas as provas pagas sobre clipes que já
existem.** **Achado da leitura:** a montagem **recusa** juntar clipe com som e clipe sem som — a V4 resolve.
**✅ A V0 fechou no mesmo dia** (0 ⚡, §5 do plano): **a ElevenLabs pela fal só fala** — a Eleven v4 a US$ 0,08 por
mil caracteres, ~10 ⚡ por fala —, **não clona nem cria voz** (clonar é direto, ou a MiniMax pela fal); **a sincronia
do Kling recusa os nossos clipes verticais** (716 px, ela pede 720) **e cobraria 5,04 s como 10 s** (105 ⚡) — **a VEED
foi a recomendação, e o dono a recusou: a sincronia é a do Kling e o motor se ajusta** (resposta 8.7, acima); e **os nossos clipes não têm faixa de áudio.** **Próximo da Voz: a V1** — a fala vira áudio, com a lista de vozes e a função que cobra a fala.

*Antes, no mesmo dia —* **o dono aprovou o plano da frente 1** ([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md))
— «sim para as seis» —, **com três mudanças:** **nenhum clipe mudo pago — os testes pagos esperam o áudio pronto**;
**a fal primeiro**, para vídeo e imagem, e o «direto na fonte» depois, sempre como opção; **a chave da xAI por
último.** A ordem nova: **A0** (ler as páginas, inclusive ElevenLabs e sincronia labial) → os três modelos
**cadastrados desligados** → **Voz e sincronia labial** → A1 → **os testes pagos, já com voz**. **E ele aprovou a
proposta 8.7** — *um modelo, dois caminhos*: pela fal ou direto na fonte, escolhidos na tela. 0 ⚡, nenhum código.
**E a A0 fechou no mesmo dia** (§5 do plano, «O que a A0 leu»): a página de cada candidato lida, com o preço em
Sparks. **Achado principal: o Wan não é o barato a 720p (375 ⚡ por 5 s); o barato é o Veo 3.1 Lite (90 ⚡ por 4 s).**
**O dono escolheu os três:** Veo 3.1 Lite, Kling 3.0 Standard e Veo 3.1 — o Wan para a leva seguinte. **E a migration que
os cadastra desligados está em produção** (`20261214132021`): a coluna da família (8.7), os três modelos com
`enabled = false` e 25 preços mudos, de 90 a 1.190 ⚡. Ensaio 23 de 23; produção conferida — 14 → 17 modelos, 12
ligados antes e depois, 1 → 26 preços, ledger (116) e carteira (3.095 c) iguais. **Nada pode gastar com eles:** o
banco recusa (`VD003`) e a tela não os mostra. **Depois do mapa: o plano de Voz e sincronia labial**
(`docs/plano-voz.md`, regra 9) — escrito e levado ao dono antes de qualquer código.

*Antes, 13/12 —* **o plano foi escrito e o catálogo completo registrado** no [`ROADMAP.md`](ROADMAP.md) §2.1 (os
modelos, os 9 formatos e 4 estilos, e os 📌 que «não podem ficar de lado»: sincronia labial com a ElevenLabs, Motion
Control, carrossel e MCP), com os dois princípios no §3 — *à mão e por MCP*; *padrões ligados à personagem, sem
obrigar*.

*Antes, no mesmo dia —* **a fila mudou de régua, por decisão do dono:** o foco é a geração no dia a dia — vídeo
primeiro, com escolha de modelo (hoje a fal tem **um** modelo cadastrado aqui) — e os estilos de vídeo; **a
Publicação fica por último**, com sistema próprio do TKS; **o Modo Rápido fica estacionado.** O inventário relido
está no [`ROADMAP.md`](ROADMAP.md) §1.4, a fila nova no §4, e o porquê em [`decisoes.md`](decisoes.md), 13/12.

*Antes, no mesmo dia —* **a C3 fechou, e com ela o plano Clientes e fluxos inteiro.** O «+» da barra
pergunta como começar: em branco ou Storyboard (Roteiro + Máquina, já conectados). 0 ⚡, sem migration, provada na
tela.

*Antes, 11/12 —* **a C2 e a F3 fecharam no mesmo clique, e com a F3 fechou A FRENTE 1.**
O dono pediu a leitura da foto da blusa (4 ⚡) e gerou uma imagem num **segundo fluxo** (75 ⚡): o banco mostra a
geração no Fluxo 2, **um** lançamento de −75, saldo **3.095** = a soma do ledger, a bolinha do fluxo novo acesa — e
o texto da blusa no pedido. Veredito dele: *«tá bem próximo do resultado real»*. **Fica aberta uma pergunta, sem
clique marcado:** a blusa **vestida** pela personagem (o caso de 07/09). **Depois veio a C3** (13/12, acima).

*Antes, 10/12 —* **uma frente nova, só no papel: Clientes e fluxos.** O dono voltou depois de 16
dias parado, conferimos tudo (nada mudou desde 24/11: o local e o GitHub em `e7c8ec9`; o banco com **3.174 ⚡** =
a soma do ledger, 719 gerações, 124 arquivos, 40 migrations) e ele apontou que **dentro de um projeto a barra de
cima mostra os outros 7.** Decisão dele: **na tela, o nível de cima é o Cliente** (o perfil pessoal também é
cliente) **e as abas são os Fluxos dele.** O plano está em [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md),
**aprovado no mesmo dia** («sim para as quatro»). **E a C1 fechou no mesmo dia:** a barra do canvas mostra só o
cliente aberto, as telas dizem «Cliente», e o cartão tem capa de imagem, imagens e vídeos contados separados e a
bolinha. Provada na tela, 0 ⚡, sem migration.

*O que vem abaixo, de 24/11, continua valendo: a F1 está fechada e commitada. **A F2 fechou em 10/12** — o texto do
card de Produto vira palavra no prompt —, e a próxima é a **C2**.*

## 1 · Retoma daqui — leia antes de qualquer comando

### Onde estamos

| | o que é | estado |
|---|---|---|
| **Catálogo aberto — vídeo primeiro** *(nova, 13/12)* | a **frente 1** da fila reordenada: mais modelos de vídeo da fal no bloco Gerar Vídeo **e na Máquina** — o melhor e o mais barato —, com duração, resolução e som; depois, imagem e texto de outros fornecedores e o painel de modelos. **Logo atrás, a frente 2 — estilos de vídeo:** formato × estilo como receita (UGC, POV, unboxing, provador) | ✅ **plano aprovado em 14/12, com mudanças:** [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §8 — os testes pagos só com áudio pronto; fal primeiro; xAI por último. **A proposta 8.7 (fal ou direto) aprovada no mesmo dia; a A0 é a próxima.** O catálogo completo que ele mandou registrar está no [`ROADMAP.md`](ROADMAP.md) §2.1 |
| **Clientes e fluxos** *(nova, 10/12)* | o nível de cima vira **Cliente**; as abas viram os **Fluxos** daquele cliente (vários canvas por cliente). **C1** — um cliente por vez na barra, a palavra «Cliente», a capa quebrada do cartão (era vídeo numa tag de imagem), dívidas de documentação — 0 ⚡ · **C2** — vários fluxos; **toca `record_generation` e `submit_video_generation`**, metade do dono · **C3** — fluxo a partir de um modelo | ✅ **plano aprovado em 10/12** — as 4 perguntas do §8 respondidas. A ordem: **C1 → F2 → C2 → F3 como a metade das duas**. **✅ C1 fechada em 10/12** (evidência em `scratchpad\evidencias\clientes-fluxos-c1\`). **✅ F2 fechada em 10/12.** **✅ C2 fechada em 11/12** — provada com o clique da F3 (`scratchpad\evidencias\clientes-fluxos-c2\` e `produto-diz-f3\`). **✅ C3 fechada em 13/12 — o plano inteiro fechado** (`clientes-fluxos-c3\`) |
| **item 0** | Pose, Character Sheet e Produto com a foto inteira e a prévia local pelo seletor | ✅ **em produção desde 21/11** — `8e4b456`, deploy `READY` |
| **F1** | a leitura de produto: o card (Nome · Fotos · Descrição · seletor · «Ler a foto · N ⚡» · o aviso de público, lista v5), a ação, o adaptador do Google, a migration e `record_product_reading` | ✅ **fechada em 23/11** — provada sem rede, na tela (21/11) e com dinheiro (23/11). **Commitada em 24/11** — `feat(produto): F1 — o card de Produto lê a foto («Ler a foto · N ⚡»)` |
| **o trabalho de 21/11 que não é F1** | `scripts/db-push.mts` e a linha `db:push` do `package.json`; as regras novas no `CLAUDE.md`, `AGENTS.md` e `README.md`; o `.mcp.json` com escrita; as quatro entradas de 21/11 no diário; a linha 8 do ROADMAP | ✅ **commitado em 24/11**, em commit próprio, logo antes do da F1 — `chore(db): o comando db:push, o MCP com escrita e as regras de 21/11`. *(Ficou no disco desde 21/11: o dono tinha dito «ainda não» antes de o comando falar com o banco.)* |
| **F2** | o texto do card vira palavra no prompt: *«Product in reference image 2: …»*; o inglês da leitura só com o português idêntico e o aviso sem nada | ✅ **fechada em 10/12** — 23 de 23 sem rede, a tela lida no DOM, 0 ⚡ (`scratchpad\evidencias\produto-diz-f2\`) |
| **C2** | vários fluxos por cliente: a barra com os fluxos, «+ Novo fluxo», renomear, excluir (menos o último), a bolinha por fluxo; `p_workflow_id` conferido nas duas funções que gravam geração | ✅ **fechada em 11/12** — migration aplicada (antes = depois); 33 de 33 no ensaio; escritores do ledger 12 de 12 na produção; R2 7 de 7 e 15 de 15; tela 10 de 10; **a metade do dono:** a imagem da F3 no Fluxo 2, 1 lançamento de −75, a bolinha do fluxo acesa |
| **F3** | a prova viva: o card da blusa, lido, gera uma imagem — num segundo fluxo | ✅ **fechada em 11/12 — e com ela a FRENTE 1.** Leitura 4 ⚡ + imagem 75 ⚡; o texto no pedido; a blusa apareceu (veredito do dono). **Limite:** foto de produto sozinho — a blusa **vestida** segue sem prova |

### C2 · os números de antes — produção, 10/12/2026, lidos pelo MCP (só leitura)

Lidos **antes** de aplicar `20261211024919_varios_fluxos.sql` (ritual do `db:push`, passo 2):

| o quê | antes |
|---|---|
| clientes (`projects`) | **8** — `idle` 5, `generated` 3 |
| fluxos (`workflows`) | **8** — um por cliente; nenhum cliente sem fluxo |
| a trava do um-para-um (`workflows_project_id_key`) | **existe** |
| gerações | **719** — de **3** clientes |
| lançamentos no ledger | **114** |
| saldo somado das carteiras | **3.174** |
| corpos de `record_generation` · `submit_video_generation` · `create_default_workflow` · `refresh_project_status` · `project_status_now` | **idênticos** (md5) aos das migrations de onde a C2 os copia |

O ensaio da migration: **33 de 33 verdes** no banco de ensaio (`scratchpad\evidencias\clientes-fluxos-c2\banco-c2-r3.md`). O `db:push` em ensaio lista **só** `20261211024919`.

### A metade do dono — 23/11, conferida pelo banco

O dono clicou no navegador dele (perfil «Jorge Alves - DevIA», `localhost:5599`, servidor com as chaves). **R1:**
4 ⚡ por clique, previsto 16, teto 40 — **saíram 16**.

| o quê | antes | depois |
|---|---|---|
| saldo da carteira = a soma do ledger | **3.190 ⚡** | **3.174 ⚡** |
| linhas de `ledger_transactions` | 110 | **114** |
| linhas de `extractions` | 8 | **12** — 4 de produto, todas `succeeded` |
| linhas de `generations` · `assets` | 719 · 121 | 719 · 124 |

- **3 leituras pelo Gemini 3.7 Flash** («2 preenchidos» cada) e **1 releitura pelo Haiku** com a Descrição apagada
  («1 preenchido · 1 preservado»); **um lançamento de −4 por leitura**, cada um com `extraction_id`; 0 falhas,
  0 leituras sem débito, 0 débitos sem leitura; 4 chamadas no log do servidor, nenhuma linha de erro.
- **O rótulo não vazou:** «baby doll», «evangélico» e «ouro 18K» estavam nos nomes dos arquivos e em leitura
  nenhuma.
- **O aviso de público acendeu em 1 das 4** — «Feminino» no Nome e «feminino» na Descrição do pijama — e em
  nenhuma das outras. **O dono não clicou no ×:** o card segue com a palavra.
- **Não exercitado ao vivo** (provado sem rede): a exceção «Baby Doll», o clique no ×, e as recusas.

**Evidência:** `scratchpad\evidencias\produto-diz-f1\metade-do-dono-2311.md`. **Projeto da prova:** «Projeto sem
título 2», criado pelo dono.

### Conferido no fechamento — 24/11, tudo 0 ⚡

| o quê | resultado |
|---|---|
| `typecheck` · `lint` · `build` | 0 · 0 · 0 *(o build compilou em 89 s, com o servidor parado)* |
| `git grep "SAI ANTES DO COMMIT" -- src/ supabase/` | vazio |
| a leitura de ponta a ponta, sem rede (`2311-fechamento`) | **87 de 87** · 0 pedidos saíram da máquina |
| o aviso v5 (`2311-fechamento`) | **7 provas, 0 falhas** · F0 5 de 5 |
| a produção | migration `20261002121933` aplicada (40 no banco); travas de 21/11: ledger **12 de 12**, F1 **23 de 23** |
| o servidor com chaves | **parado**; porta 5599 livre |

### A árvore — limpa

**Depois do commit da proposta do produto à venda (16/12, só documentos) não há trabalho que só exista em disco.** Se o
`git status` mostrar arquivo modificado ao retomar, é trabalho novo: descobrir de quem é antes de mexer. *(Naquele dia
a migration `20261214182206` e os 8 modelos ligados ficaram algumas horas em produção antes do código; de 11/12 ao
commit da C2 foi parecido — o retrato `1112-c2-pronta-antes-da-f3` guarda aquela árvore.)*

**Como conferir que o remoto recebeu:** o topo de `git log origin/master` tem de ser
`docs(tiktok): a proposta do produto à venda` — ou um commit mais novo por cima dele — e, logo abaixo,
`feat(estilos): frente e costas no mesmo vídeo (E5c)` (`f764930`). Se não for, o push falhou.

**O que cada commit levou:** o de 21/11, 9 arquivos — `scripts/db-push.mts`, a linha `db:push` do `package.json`, o
`.mcp.json`, as regras no `CLAUDE.md`, `AGENTS.md` e `README.md`, as quatro entradas de 21/11 no diário, a linha 8
do ROADMAP e as notas do `arquitetura.md` sobre quem aplica migration. O da F1, 29 — o código (19), a migration
`20261002121933_product_readings.sql` (md5 `9fc5df36f8146f382a05570b01258e9a`, a que está no banco) e a trava
`supabase/travas/f1-leitura-de-produto.sql`, e as especificações do fechamento (8).

**Os retratos continuam** em `D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\commits\`, como cópia:
`2311-0-antes-do-fechamento-f1` (a árvore de 23/11) e `2311-1-infra-de-2111-pronta` (a fronteira do commit de
21/11 — os documentos misturados entraram nele por este retrato, sem a F1).

### Próximos passos, nesta ordem

*(Até o item 5, a ordem é do dono, 10/12 — resposta 8.2 do [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md).
Do 6 em diante, é a fila que ele reordenou em 13/12 — [`ROADMAP.md`](ROADMAP.md) §4.)*

1. ~~**C1 — um cliente por vez.**~~ ✅ **fechada em 10/12** — provada na tela, 0 ⚡.
2. ~~**F2 — o compilador cola a descrição.**~~ ✅ **fechada em 10/12** — 0 ⚡, 23 de 23 e a tela.
3. ~~**C2 — vários fluxos.**~~ ✅ **fechada em 11/12** — provada com o clique do passo 4.
4. ~~**F3 — a prova viva.**~~ ✅ **fechada em 11/12** — 4 ⚡ de leitura + 75 ⚡ de imagem, no Fluxo 2. **A Frente 1 fecha.**
5. ~~**C3 — fluxo a partir de um modelo.**~~ ✅ **fechada em 13/12** — o «+» pergunta: em branco ou Storyboard. 0 ⚡.
   ~~**Mapa do sistema — M0 e M1.**~~ ✅ **fechadas em 14/12** — pedido do dono com prioridade, fora da fila. 0 ⚡.
6. **Frente 1 — Catálogo aberto, vídeo primeiro.** ✅ **Plano aprovado em 14/12** —
   [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §8. **A ordem:** A0 (ler as páginas dos vídeos, da
   ElevenLabs na fal, da sincronia labial e do avatar — 0 ⚡) → os três modelos (Wan, um Kling novo, Veo 3.1)
   **cadastrados desligados** — 0 ⚡ → **Voz e sincronia labial** (plano próprio) → A1 → **os testes pagos, um por
   modelo, já com voz** — ⚠️ pior caso escrito antes de cada clique. **Nenhum clipe mudo pago** (decisão do dono).
   **A proposta 8.7 — *um modelo, dois caminhos* — aprovada em 14/12. ✅ A A0 fechou em 14/12, e o dono escolheu
   os três: Veo 3.1 Lite, Kling 3.0 Standard e Veo 3.1** (o Wan sai mais caro a 720p e vai para a leva seguinte).
   **✅ Em 14/12, à noite: o catálogo completo — 12 modelos, todos ligados — e a barra de configuração do Gerar Vídeo**
   (§10 do plano). **O próximo gesto desta frente é do dono: um clipe pago com som** (Veo 3.1 Lite, 4 s, 720p,
   150 ⚡), com o túnel do webhook no comando. Depois: medir os 720 px, trocar o padrão, e a V1 da Voz.

7. **Frente 2 — Estilos de vídeo, puxada à frente pelo dono em 14/12.** ✅ E0 a E4 (15/12), no ar.
   **A ordem:** ⚠️ **E5, o primeiro vídeo para valer, do dono** → E6 (o Input de
   Movimento, com dinheiro) → E7 (Roteiro e Máquina) → E8 (o padrão na personagem). O **Provador** é onde se mede a
   blusa vestida (aberto 1).
8. **📌 Não podem ficar de lado** *(dono, 13/12)*: **voz e sincronia labial** (ElevenLabs) · **Motion Control** (e
   Modo Take) · **carrossel** · **MCP**. *Sem ordem rediscutida:* formatos IG e legenda · passe de UI/UX. **Desde
   16/12:** Publicação e Modo Rápido (como Estúdio) saíram do fim da fila — são T3, T4 e T6 do
   [`plano-tiktok-shop.md`](plano-tiktok-shop.md).
0. **Na frente de tudo, desde 16/12: do produto à venda** ([`plano-tiktok-shop.md`](plano-tiktok-shop.md)) — T0 (do
   dono) e T1 (o desenho dos blocos enxutos) primeiro.

### Pendente do Jorge

- **T0 do produto à venda** ([`plano-tiktok-shop.md`](plano-tiktok-shop.md)): abrir os dois cadastros no TikTok e olhar
  quais permissões aparecem para o Brasil; as perguntas 2, 4, 5 e 7 do §6 ficam para a fase em que pesam;
- **quando a frente de Voz abrir:** criar a chave da ElevenLabs direta (é dele: regra 9 de Segurança);
- **antes dos testes pagos com voz:** conferir o saldo pré-pago da fal (R3);
- **a chave da xAI (Grok Imagine): por último** — decisão dele, 14/12;
- **o aviso de público:** a frase do quadro diz o bastante? **gênero** continua na lista? — ele viu o quadro em
  23/11 e não lembrava para que servia ([`decisoes.md`](decisoes.md), 23/11);
- **«tamanho único»** e **«one size»** — seguem na lista até ele decidir;
- **no painel do Google:** as 3 leituras de 23/11 (23:46, 23:48 e 23:49) têm de aparecer como **3 pedidos**; e a
  comparação das requisições de imagem dos últimos 30 dias com as linhas de `generations`;
- **sair do TKS no perfil «Soraia Jully» do Chrome** — em 21/11 ele estava logado lá, em produção; a regra
  «Navegador» (f) pede o TKS logado só no perfil «Jorge Alves - DevIA»;
- **os restos de teste** — «Projeto sem título 1» (do Claude, 21/11, com 3 fotos de teste) e «Projeto sem título 2»
  (dele, 23/11): ficam onde estão até existir o botão de apagar (aberto 4, abaixo); nada de apagar por SQL.

### Pendente de prova ao vivo

- **O vídeo num segundo fluxo** *(decisão do dono, 10/12)*: quando a C2 existir, a função que põe o vídeo na fila
  passa a receber o fluxo. A prova sem rede cobre; **a prova ao vivo fica para o primeiro vídeo real feito num
  segundo fluxo** — não se paga 210 ⚡ só para isso.
- **O conserto do Google (`19dc765`):** o painel do Google tem de mostrar **1 pedido por imagem** na primeira
  imagem paga da F3.

### O que mudou em 21/11 — regras da casa *(no `CLAUDE.md`; commitadas em 24/11)*

- **Quem aplica migration é o Code**, por uma porta só: `npm run db:push` (o ensaio, depois só as versões
  nomeadas). O que apaga ou reescreve dado existente espera o ok do dono.
- **O MCP do Supabase escreve dado** — dizendo antes o quê e por quê; **schema, nunca**. Estorno continua da R4.
- **Um projeto, uma conexão:** o Supabase entra só pelo `.mcp.json` desta pasta, nunca por conector da conta.
- **Nenhum fornecedor é regra da casa:** o dono quer um painel para escolher o modelo de cada tarefa
  ([`ROADMAP.md`](ROADMAP.md) §4, linha 8).

### Regra do bastão

**Sem autorização do Jorge, navegador não é usado.** Autorização é por tarefa, dizendo perfil e porta. *Em 23/11 o
dono ofereceu o navegador para a conferência; não foi preciso — o banco e o log bastaram.*

> 💬 **Desde 21/11 o dono trabalha direto no Claude Code desktop** — o planejamento não chega mais colado do Claude
> chat. **O que segura o dinheiro continua escrito no `CLAUDE.md`** (pior caso declarado, clique pago do dono) — **e
> o plano continua vindo antes do código** em toda fase com dinheiro (regra 9).

> ⚠️ **Abrir a sessão na pasta `creatortkslabs`, não na pasta-mãe** — a pasta-mãe não é repositório e não carrega o
> `CLAUDE.md` nem os MCPs. **E o banco demora a responder depois de semanas parado:** timeout na primeira leitura
> não é projeto pausado — tentar de novo.

> 📁 **Evidência:** `D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\evidencias\` — as desta frente em
> `produto-diz-f0\`, `produto-diz-item0\`, `produto-diz-f1\` e `item0-f1-tela-2111\`. No disco D:, fora do
> repositório.

### Abertas — perguntas e intenções

| | o quê | estado |
|---|---|---|
| a | **«Colar com um card de Produto selecionado, para a foto entrar nele»** | não feito: seria funcionalidade, e mudaria a regra da F1a (colar cria um Input de Imagem) |
| b | **Vários navegadores com a extensão conectados à conta**, com nomes que não dizem o perfil | o dono escolhe a cada sessão, pelo pedido de conexão dentro do Chrome — regra «Navegador» (a) |
| c | **O navegador embutido do aplicativo desktop** | a trava só vigia as ferramentas da extensão do Chrome; o painel do desktop **não passa por ela**. Até o dono decidir, vale a regra do bastão para os dois, por frase |
| d | **A junção dos três sistemas** — TKS, Máquina de Conteúdo e Máquina de Edição num produto só, à venda, com modo por chat e modo canvas | **intenção declarada em 21/11; em 13/12 o dono fala em DOIS sistemas** — o TKS com Publicação própria, que pode nascer copiando a da Máquina de Conteúdo, *«não importa se vai ter 2 motores parecidos»*. A junção deixa de pesar na ordem das frentes *(leitura do Claude)*. → [`decisoes.md`](decisoes.md), 21/11 e 13/12/2026 |
| e | **O painel de modelos** — escolher numa tela o fornecedor e o modelo de cada tarefa, OpenAI inclusive | **pedido do dono, 21/11 — promovido em 13/12: é a fase A5 do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md), escrito em 13/12.** Hoje a escolha mora no catálogo (o padrão é uma marca numa linha) e muda por migration; fornecedor novo precisa de adaptador (`gpt-5`, `gpt-5-mini` e `grok-4` estão no catálogo sem adaptador); a tarifa real do texto está no código (`src/lib/ai/pricing.ts`) |
| f | **Dívidas de documentação** — *as do `arquitetura.md` (21 tabelas) e do ROADMAP (item 9) pagas na C1, 10/12* | o `.env.example` lista `GOOGLE_AI_API_KEY` e `FAL_WEBHOOK_SECRET` (o código lê `GEMINI_API_KEY`, e o segredo não existe) e não lista `XAI_API_KEY` nem `FAL_WEBHOOK_URL` *(e falta conferir se traz o `SUPABASE_DB_URL`, que o `db:push` lê)*; o `arquitetura.md` §4 fala em 15 e 16 tabelas (são **21**), descreve 29 das 40 migrations e a árvore de pastas do §5 ainda traz `config/models.json`; o inventário do `ROADMAP.md` é de 16/09 — **o §1.4 (catálogo) e os números do §1.2 e do §1.7 foram relidos em 13/12**; o §1.3 (presets) e as referências de linha fora do §1.5 seguem de 16/09 |
| g | **Os dois princípios de 13/12** — *à mão e por MCP*; *padrões ligados à personagem, sem obrigar* | **decisão do dono, registrada** ([`ROADMAP.md`](ROADMAP.md) §3). Valem como regra de construção desde já: catálogo como dado, ação de servidor com contrato, preço dito antes. O MCP em si continua frente própria |
| h | **A palavra «estilo» tem dois donos** — a âncora de estilo da ficha (`fotorrealista`…, invariante 10) e o estilo do Roteiro (UGC, editorial…) | *observação de 13/12, sem decisão:* o plano da frente 2 nomeia os dois eixos sem confundir |

## 2 · O gasto real — 11/12

**79 ⚡ da carteira**, no clique da F3: a leitura da blusa (**4 ⚡**, `c7c43a9d`) e a imagem no Fluxo 2 (**75 ⚡**,
`3c4f76f8`; custo real 56 centavos). Saldo **3.174 → 3.095** = a soma do ledger (116 lançamentos). Igual ao pior caso
declarado antes (4 + 75). *Antes, 23/11: 16 ⚡ em 4 leituras de produto.*

> 🔑 **Chaves e contas** (sonda de 23/11): Anthropic, Google, fal e OpenAI aceitas; xAI sem chave. **GitHub:** secret
> scanning e push protection ligados. O repositório é **público**.

---

## O que está PROVADO

**A fundação.** Canvas de nodes, projetos, character sheet com versões congeladas, motor
de extração, compilador determinístico, geração de imagem canônica, ledger append-only
com as travas no banco. RLS em todas as **21** tabelas.

**Frente Storyboard · Ciclos 1 a 3 e o vídeo final.** O elo (⚠️ *veredito humano NÃO MEDIDO, com
gatilho*); o Roteiro; **a Máquina, encerrada** — 3 cenas, 870 ⚡, zero reconciliação à mão; **um filme**
montado em JavaScript puro, sem `ffmpeg`, a 0 ⚡.

**Frente A′ — ✅ FECHADA em 07/09. A FOTO CHEGA AO PROVEDOR.** A fidelidade não estava provada — saiu um
vestido onde a foto é uma blusa, porque a palavra «blusa» nunca chegou ao modelo: **é a Frente 1.**

**Frente 1 · F0 e F1a — ✅ FECHADAS em 27/09, e a dívida da F1a paga em 01/10.** O compilador reproduz o texto de
07/09 byte a byte; o contrato v2 está no plano byte a byte; o padrão é o 3.7 Flash; **o acervo diz a verdade sobre
os tipos**; e **o envio não deixa resto** — recusado quer dizer nada gravado.

**Frente 1 · item 0 — ✅ em produção (21/11).** Os quatro cards de Input mostram a foto inteira e a recebem na
hora, pelo mesmo código.

**Frente 1 · F1 — ✅ FECHADA em 23/11.** **O card de Produto lê a foto.** Provado nos três níveis: **sem rede** —
um clique faz no máximo uma chamada e um débito; recusa e falha não cobram; o preço é o do catálogo; o pedido que
sai é o que a F0 mediu —; **no banco de produção** — a migration aplicada, as travas 23 de 23, a lista fechada do
ledger 12 de 12 —; e **com dinheiro**, pelos cliques do dono: 4 leituras, 4 débitos de 4 ⚡, saldo igual ao ledger.
**A leitura lê — e, desde a F2 (10/12), fala:** o texto do card vira palavra no prompt.

**Estilos · E0, E1 e E2 — 15/12, sem rede.** O catálogo, o compositor e o estilo nos dois blocos e no fio. Sem
estilo, nada mudou; com estilo, só o texto do pedido muda. **A qualidade do que sai não foi medida.**

**Dois fatos provados ao vivo, de graça:** **recusa de provedor não debita** (`a10f13c0`); e **o filtro que
barrou é do Google, verbatim** (`google.ts:258`).

**Dinheiro, depois do incidente de 29/08.** As quatro travas do motorista, cada uma com simulação
vermelha→verde reexecutável; a fechadura ED25519 do webhook; a trava de vida do endereço de retorno. **E o
invariante do ledger com lista fechada** (03/10): quatro funções escrevem nele, conferidas por script.

**Instrumentos.** `scratchpad\harness\medir-canvas.js` recusa número de canvas não pintado; o dev sobe sempre
na **5599**; **`npm run probe:keys`** confere as chaves **e a regra 7**; **`npm run sweep:orphans`** confere o
Storage contra o banco **e o próprio invariante**; **a trava de navegador entre projetos**; **o banco de ensaio**
(`scratchpad\harness\banco-de-ensaio.ts`) — um Postgres de verdade, em memória, com as migrations aplicadas como o
CLI as aplica; **`npm run db:push`** — o ensaio e a aplicação de migration em lista fechada, sem nunca imprimir a
senha; e **`scratchpad\harness\rodar-trava-producao.mjs`** — manda um arquivo de trava inteiro à produção, com
evidência que não se sobrescreve.

---

## O que está ABERTO

| # | o que falta | quem fecha |
|---|---|---|
| 1 | **A blusa vestida** — a Frente 1 fechou em 11/12 com a blusa num cabide; a peça **no corpo da personagem** (o caso de 07/09, em que virou vestido) segue sem prova. Sem clique marcado: **a medida passa a ser o estilo Provador**, na frente 2 da fila de 13/12 *(a frente 2 de antes, o Modo Rápido, foi estacionada)*. Se virar outra peça ali, valem as condicionais da F3 no [`plano-produto-diz.md`](plano-produto-diz.md) | a frente 2 (Provador) |
| 2 | **Um vizinho do conserto do Google:** um 403 da API de Interactions é lido como erro genérico (`provider`), não como chave recusada (`not_configured`) — só muda a frase na tela. A retentativa em si está consertada (`19dc765`); falta a prova ao vivo (ver o topo) | dono |
| 3 | **Três achados sobre o tipo dos arquivos, fora da F1a:** a **extração de personagem** manda à Anthropic o tipo do navegador (WebP chamado `.jpg` → 400, antes de cobrar — caminho que cobra, decisão do dono); o **envio da imagem canônica** grava o tipo do navegador; os **metadados dos 6 objetos antigos no Storage** dizem `image/jpeg` | dono |
| 4 | **Apagar asset da galeria, com auditoria de referências** — o botão não existe. **0 ⚡.** → §9 do [`plano-video-final.md`](plano-video-final.md). **Primeiro caso:** os 13 envios de teste e o projeto «Teste F1a — colar e soltar», mais os dois projetos de teste e as 3 fotos de 21/11 — decisão do dono (02/10): ficam onde estão, e nada de apagar por SQL | Claude |
| 5 | **Achados da prova de 23/11, nenhum bloqueia:** **o Flash leva de 16 a 20 s por leitura** (o Haiku, 4 s) — o botão fica em «Lendo a foto…» todo esse tempo; **o extrato nomeia o que a leitura escreveu, não o Nome do card** (na releitura os dois diferem); **o Haiku afirmou material e se contradisse entre português e inglês** na mesma leitura; **a regra 2 do contrato segue «reduz, não elimina»** (gênero em 1 de 3 leituras do Flash) | dono, sem pressa |
| 6 | **Coladas seguidas no mesmo ponto se sobrepõem** — a posição livre da casa desce só 64 px, e os cards têm mais de 300. Visual, 0 ⚡. | plano |
| 7 | **O selo «bloqueada pelo filtro do Google» nunca foi visto em tela** — a F3 passou sem recusa; a próxima recusa real é a oportunidade, a 0 ⚡ extra. | oportunidade |
| 8 | **Egress §4.5** — o egress na fatura, esperando o gráfico de Usage. | o relógio |
| 9 | **Perguntas com gatilho:** a **0.3** (a aba escondida trava o elo?); **recusa × concorrência** (n ≥ 30); **a trava de dono da linhagem, provada de um lado só** — o gatilho é a segunda conta. | medição |
| 10 | **Duas perguntas para a frente de Publicação (a última da fila desde 13/12), antes de ela abrir:** publicar **não gasta e não tem volta**; **tokens da Meta por conta não cabem em variável de ambiente**. → [`ROADMAP.md`](ROADMAP.md) §3 e §4 | dono, quando a frente abrir |
| 12 | **O enquadramento do template Storyboard** — **o enquadramento do par Roteiro + Máquina** deixa o topo do Roteiro sob o cabeçalho numa janela de 675 px (zoom 0,82, topo em 31 px, cabeçalho de 56) — **anterior à C3**: o botão «Fluxo de Storyboard» do menu lateral, em produção, faz igual; as alturas declaradas batem com o desenho, o desvio está no zoom do `addStoryboardFlow` (`node-sidebar.tsx`). Visual, 0 ⚡. → [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md), *O que a C3 fez* | plano |
| 13 | **Dois restos da M1 do Mapa do sistema (14/12):** **a conta logada que não é dona** deveria receber 404 em `/mapa` — provado só pelo código (`page.tsx` → `notFound()`; `owner.ts` lê qualquer erro como «não»), porque não há segunda conta para entrar; o gatilho é o mesmo do item 9. **E a lista «O que falta» aberta continua por cima quando se acende um caminho**, cobrindo os dois primeiros cartões dele. Visual, 0 ⚡ | a segunda conta · plano |
| 14 | **O catálogo de vídeo de 14/12, sem clipe pago:** os modelos novos foram provados **sem rede** (banco, servidor, barra) — nenhum gerou um clipe de verdade. Falta: **o primeiro clipe pago com som** (150 ⚡, Veo 3.1 Lite), **medir os 720 px e a faixa de áudio** do que volta, **trocar o padrão** (Kling 2.1 descontinuado na fal) e **a barra na Máquina** (A1, mexe no motorista). → [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §10.5 | o dono (o clique) · plano |
| 15 | **Os estilos, sem nenhuma geração de verdade** (15/12): as receitas foram lidas, não vistas — **e os gestos do Diretor também**: bons no texto, ainda não num vídeo. **A observar na E5:** a frase fixa *«shot on a professional camera»* (regra 11) ao lado do acabamento UGC, que pede celular; e a duração dos gestos no Kling | a E5, do dono |
| 17 | **O Diretor espera o modelo, e às vezes o modelo não chega** (15/12): 10 a 21 s por ida, e com o teto de 30 s **2 de 12** idas reais passaram do tempo (a linha da casa foi, como devia). **O corte do SDK do Google não dispara com 20 s ou mais** (com 5 e 15 s, sim; causa não achada) — a garantia é a corrida contra o relógio no Diretor; vale para qualquer chamada longa do adaptador de texto. A pensar, sem pressa: um aviso na tela durante a espera; ler o Diretor em paralelo com a tradução. **0 ⚡.** | plano |
| 18 | **A biblioteca de estilos (15/12), dois restos:** a varredura de órfãos **não varre o balde `style-library`** (as colunas estão declaradas; uma remoção que falhe ao apagar um estilo deixa o arquivo lá); e **o Resultado ligando-se sozinho ao vídeo do fluxo pronto** foi provado no store, não visto na tela — depende de uma imagem gerada, e a primeira vez é na E5. **0 ⚡.** | plano / E5 |
| 19 | **P5 · a imagem certa para cada plano, com os visuais:** ✅ P5a em produção (19/12). **🟡 P5b e P5c prontas no disco, não commitadas** (§8.9 do [`plano-provador-virtual.md`](plano-provador-virtual.md)) — a escolha da imagem (5.928 casos, 0 falhas, 5 mutantes reprovados), o passo da foto com Rosto/Corpo/Costas e os visuais, a seção Visuais na ficha e «Visual da personagem» no Gerar Imagem. Mexem na imagem que vai ao fornecedor pago: **ficam fora do git até o clique do dono (P5d, pior caso 75 ⚡)**. **Tela conferida a 0 ⚡ (19/12).** **Próximo gesto: o clique do dono** — a @soraiajully (rascunho, sem imagem) recebe as imagens e os visuais pela ficha completa, salva a v1, e um Gerar Imagem no Provador virtual comercial com o visual Cereja; pior caso 75 ⚡. | Jorge |
| 11 | **Backlog nomeado:** cards **Pose, Character Sheet e Produto com a foto inteira** — ✅ confirmado ao vivo em 21/11; **«transporte do envio com progresso real»** — *gatilho: quando envios acima de 5 MB virarem rotina (vídeo, Take Mode)*; **detecção de formato** (1:1, 4:5, 9:16) — na frente de formatos IG; **a resposta perdida de uma leitura não sobrevive a recarregar a página** (a leitura fica gravada e cobrada; o card não a recebe); **o custo real do Roteiro pode estar subcontado** — o adaptador de texto grava só os tokens de resposta, e o Google reporta o pensamento à parte; é só o registro do custo, não o Spark; **investigar se a trava de navegador consegue ler o perfil realmente conectado**; o envio que **nunca responde no registro** deixa 2 objetos — de propósito; saem pela varredura depois de 24 h; arquivar/ocultar na galeria; filtros e busca; o glifo ⇥ com contraste fraco; três arestas órfãs; o «Reanimar» é tudo-ou-nada; **montar duas vezes o mesmo roteiro faz DOIS filmes idênticos**; **uma leitura de carteira que falha vira «você tem 0 ⚡»** — **mente sobre dinheiro** *(a leitura de produto já não faz isso; os outros caminhos, sim)*; **os outros `<dialog>`** com o buraco do `nowheel`; re-semear o canvas quando o HMR cria um store vazio; `edited_at` × `updated_at` em relógios diferentes; **`nanoid` < 3.3.18** (1 alta do `npm audit`, transitiva do Next 16.3.0); **a sonda de chaves na TELA**; o cadastro com confirmação por e-mail no dev local precisaria da 5599 nos redirecionamentos do Supabase; o card antigo do «Projeto teste Foto da Blusa» guarda como Nome o rótulo do arquivo, gravado antes da F1. | plano |

---

> **Projeto de prova da frente:** «Projeto teste Foto da Blusa» — o percurso da A′, com a foto
> `06778db7` (WebP — agora registrada como WebP) e a geração `0cf3f069`. **O controle da F3 estava
> intacto na última conferência** (o fluxo salvo dele não mudou ao ser aberto em 21/11) — a F3 confere de novo
> antes do clique. **A prova de 23/11 não aconteceu nele**, e sim no «Projeto sem título 2».

> **O dev sobe na 5599** (`npm run dev`). **Para o ambiente de vídeo** *(a Frente 1 não precisa)*: o túnel
> aponta para `http://localhost:5599` e vive **no comando** —
> `FAL_WEBHOOK_URL="https://<tunel-de-hoje>.trycloudflare.com/api/webhooks/fal" npm run dev`.
