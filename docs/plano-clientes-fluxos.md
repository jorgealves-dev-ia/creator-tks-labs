# Clientes e fluxos — cada cliente, os fluxos dele

> **Status:** ✅ **PLANO APROVADO em 10/12/2026** — escrito e aprovado no mesmo dia. As decisões do dono estão no
> §2, e as quatro perguntas do §8 foram respondidas por ele: **«sim para as quatro»**, todas com a recomendação.
>
> **✅ C1 FECHADA em 10/12/2026** — a barra só com o cliente aberto, a palavra «Cliente», a capa e a contagem do
> cartão, a bolinha no cartão, as dívidas de documentação. Provada na tela (8 de 8 cartões iguais ao banco, 8 de 8
> barras com 1 item, 3 de 3 endereços inválidos de volta à tela inicial) — *O que a C1 fez*, no fim da seção C1.
> **✅ A F2 da Frente 1 fechou no mesmo dia** ([`plano-produto-diz.md`](plano-produto-diz.md)).
>
> **✅ C2 FECHADA em 11/12/2026** — vários fluxos por cliente. A migration aplicada em produção com o ok do dono;
> 33 de 33 no banco de ensaio, 12 de 12 na trava dos escritores do ledger, as duas simulações R2 verdes, a tela
> medida — e **a metade do dono, no clique da F3**: a imagem gravada no **segundo fluxo**, 75 ⚡, **um** lançamento,
> a bolinha do fluxo novo acesa. *O que a C2 fez*, no fim da seção C2.
>
> **✅ C3 FECHADA em 13/12/2026 — e com ela o PLANO INTEIRO.** O «+» perguntava como começar: **em branco** ou
> **Storyboard** (Roteiro + Máquina, já conectados). Provada na tela, 0 ⚡ — *O que a C3 fez*, no fim da seção C3.
>
> **27/12/2026: a pergunta da C3 saiu.** O dono achou que ela não fazia sentido: um toque no «+» cria o fluxo em branco, e o
> Storyboard pronto fica no Arsenal. É a fase 1 do [`plano-modulos.md`](plano-modulos.md).
>
> **Gasto real:** 79 ⚡ no dia da C2 — a leitura da blusa (4) e a imagem do clique (75), as duas da Frente 1.
>
> **25/12/2026: a decisão D1 mudou.** Na tela, «Cliente» passou a **«Projeto»**, porque o TKS vai abrir a outras pessoas. Onde este
> plano diz «cliente», leia «projeto»: o texto fica como foi escrito, porque é o histórico. O nome automático voltou a ser «Projeto sem
> título N». O resto continua valendo. A fase é a P1 do [`plano-tiktok-contas.md`](plano-tiktok-contas.md) §13.
>
> **Custo:** 0 ⚡ nas fases C1 e C3. **A C2 toca duas funções do banco que gravam geração e cobrança**, então tem
> metade do dono: **pior caso R1 de uma imagem, 75 ⚡** (§6), que pode ser o mesmo clique da F3 da Frente 1.
>
> **Onde fica no mapa:** frente nova, fora da fila do [`ROADMAP.md`](ROADMAP.md) §4, pedida pelo dono em
> 10/12. Ela não leva ao post publicado; ela arruma a casa em que os posts vão morar, e é o primeiro passo
> concreto da junção dos três sistemas ([`decisoes.md`](decisoes.md), 21/11/2026).

---

## 1. O pedido, nas palavras do dono

> «Quando eu entro em um projeto específico, todos os outros projetos também aparecem lá na fileira, naquela
> parte superior. […] Cada projeto desse seria um projeto de um cliente. Se eu criar um novo projeto, cliente X,
> quando eu entrar nele, só posso ver o conteúdo relacionado ao projeto X deste cliente. […] O que faria sentido
> eu ter ali, naquelas abas, seria abas de projeto interno deste cliente: fluxo de vídeos para reels, fluxo de
> stories, sequência de stories.»

**A leitura:** a barra de cima mistura os clientes, e ninguém trabalhando no cliente X deveria ver o cliente Y
ali. As abas passam a ser os **fluxos** de um cliente: vários canvas dentro de uma caixa fechada.

## 2. As decisões do dono — 10/12/2026

| | decisão | porquê |
|---|---|---|
| **D1** | **O nível de cima se chama «Cliente»** na tela | a Máquina de Conteúdo e o dashboard de ads já organizam tudo por cliente, e os três sistemas vão falar a mesma língua. **O perfil pessoal também é cliente:** «eu também sou um cliente do próprio sistema» — o mapa das pastas já trata cliente e perfil do mesmo jeito |
| **D2** | **As abas de cima são «Fluxos»** — um canvas cada | é a palavra que ele usou: «fluxo de reels», «fluxo de stories» |
| **D3** | **Dois níveis, não três.** O cliente *é* a caixa; não existe «projeto que guarda um cliente» | uma camada a mais só para segurar um cliente seria peso sem uso. Se um dia ele precisar separar campanhas dentro do cliente («Black Friday», «Lançamento»), isso entra depois, sem desfazer nada |

**E uma decisão técnica, minha, registrada para não virar dúvida depois:** **o banco continua chamando
`projects` e `workflows`.** A convenção da casa é identificador em inglês e texto de tela em português
([`CLAUDE.md`](../CLAUDE.md), «Convenções de código»), e é o mesmo caso do Spark: a tela diz ⚡ e o banco guarda
centavos. Renomear tabela mexeria em 40 migrations de histórico, nas travas, no `database.types.ts` e em cada
função de cobrança, para nenhum ganho de quem usa. **Na tela é Cliente e Fluxo; no banco, `projects` e
`workflows`.**

## 3. Como está hoje — medido em 10/12, no código e no banco de produção

**Um projeto, um canvas, e o banco obriga.** `workflows.project_id` é `unique` (trava
`workflows_project_id_key`), e um gatilho cria o canvas junto com o projeto
(`supabase/migrations/20260807140100_projects_and_workflows.sql`). No banco: **8 projetos, 8 canvas, nenhum
projeto sem canvas.**

**A barra de cima lista todos os projetos do usuário.** `src/app/studio/page.tsx` lê todos e
`src/components/canvas/studio-header.tsx` desenha uma aba para cada. Era o item 14 do esboço original («canvas
infinito com abas de projeto», como as abas de um navegador). **A tela de projetos (`/`) nasceu em 12/08**, e as
abas ficaram — desde então a mesma lista aparece em dois lugares.

**O que já é do projeto — a boa notícia.** O projeto já funciona como caixa fechada:

| o quê | como | no banco hoje |
|---|---|---|
| imagens e vídeos gerados | `generations.project_id` | 719 gerações, 3 sem projeto |
| a galeria do projeto | `assets.project_id` | 124 arquivos, 38 sem projeto (folhas de personagem e envios antigos) |
| roteiros | `storyboards.project_id` | 5 roteiros em 3 projetos |
| personagens que trabalham ali | `project_entities` (o vínculo; a personagem é do usuário — decisão de 08/08) | 4 vínculos, 7 personagens |
| leituras de produto | `extractions.project_id` | — |

**O que depende de «um projeto = um canvas» — o mapa de toque:**

| onde | o que assume | o que muda |
|---|---|---|
| `record_generation` (**grava a geração e cobra**) | acha o canvas pelo projeto: `select w.id into v_workflow_id … where project_id` | passa a receber o fluxo — §5, C2 |
| `submit_video_generation` (**cria o vídeo na fila**; quem cobra é `complete_video_generation`) | o mesmo | o mesmo |
| `src/lib/canvas/actions.ts` — o salvamento | grava em `workflows` **pelo `project_id`**, com a versão como trava de concorrência | grava pelo id do fluxo |
| `src/app/studio/page.tsx` | lê o canvas **pelo projeto** (`?p=`) | lê pelo fluxo (`?p=…&f=…`) |
| `src/components/canvas/studio-header.tsx` · `project-tab.tsx` | uma aba por **projeto** | uma aba por **fluxo do cliente aberto** |
| a bolinha da aba | projeção por **projeto**, mantida por gatilho em `generations` (`20260813230000_project_status_projection.sql`) | pergunta 8.1 |
| ~40 arquivos que passam `projectId` adiante (nodes, Máquina, Roteiro, leitura de produto) | o projeto basta para tudo | **continuam passando o projeto**; só quem grava geração passa também o fluxo |

**Duas coisas que NÃO quebram, conferidas:**

- **O id de cada bloco é um UUID aleatório** (`crypto.randomUUID()`, `src/lib/canvas/store.ts`). O histórico de
  um bloco é lido por `(project_id, node_id)` e o roteiro é único por `(project_id, node_id)`
  (`storyboards_one_per_node`) — com ids aleatórios, dois fluxos do mesmo cliente nunca colidem. **O que
  quebraria isso é «duplicar fluxo» copiando ids — e por isso duplicar fica fora (§7).**
- **Excluir um fluxo não toca no dinheiro.** `generations.workflow_id` é `on delete set null`: a geração fica, e o
  lançamento do extrato continua apontando para ela.

## 4. Como fica

**Na tela inicial (`/`):** «Seus clientes», com um cartão por cliente e o botão «Novo cliente». O cartão mostra a
capa, quantas imagens e vídeos, quantos fluxos e a última atividade.

**Dentro de um cliente (`/studio`):**

```
[⚡]  Cliente X  │  Reels de produto  ·  Sequência de stories  ·  +     Salvo   ⚡ 3.174   Sair
 └─ volta para «Seus clientes»       └─ só os fluxos DESTE cliente
```

- **Nenhum outro cliente aparece na barra.** Trocar de cliente é voltar pelo ⚡ e abrir outro cartão.
- **«+» cria um fluxo** neste cliente, com nome «Fluxo N»; renomear e excluir pela própria aba, como hoje.
- **O que é do cliente continua do cliente**, valendo para todos os fluxos dele: as personagens vinculadas, a
  galeria, os roteiros. Um card de produto, um bloco e um resultado são do **fluxo** em que estão.
- **Os 8 projetos de hoje viram 8 clientes com um fluxo cada**, chamado «Fluxo 1». Nada se apaga, nada se move.

## 5. As fases

### C1 · Um cliente por vez — 0 ⚡, sem migration

O que resolve **já** a queixa do dono, sem tocar no banco nem no dinheiro.

1. **A barra de cima mostra só o cliente aberto:** o nome dele ao lado do ⚡ e a aba do único fluxo que ele tem.
   O «+» da barra sai até a C2 (hoje ele cria um *projeto*, e na barra nova isso seria criar um cliente fora do
   lugar). Os outros clientes ficam só na tela inicial.
2. **A palavra «Cliente» em todas as telas** — «Seus clientes», «Novo cliente», «Cliente sem título», «Galeria do
   cliente», «Tirar deste cliente», «Excluir cliente»… São **~50 textos** em `src/lib/i18n/pt-BR.ts`; cada um
   relido, porque alguns dizem «projeto» querendo dizer o canvas e esses viram «fluxo» só na C2.
3. **A capa quebrada do cartão.** Medido: a capa é a última geração do projeto, **seja imagem ou vídeo**
   (`src/lib/projects/queries.ts`), e no «Primeiros Testes» e no «Projeto novo teste maquina storyboard» a última
   é um vídeo (`video/mp4`) posto numa tag de imagem — por isso o quadro branco. **A capa passa a ser a última
   imagem**, e a contagem separa imagens de vídeos (o «73 imagens» de hoje conta os dois).
4. **A bolinha no cartão do cliente** (resposta 8.1): o mesmo estado da aba de hoje — gerando, gerado, erro —,
   lido da projeção por projeto que já existe, sem migration.
5. **As dívidas de documentação conhecidas:** o `arquitetura.md` fala em 15 e 16 tabelas (são 21); o ROADMAP §2,
   item 9, ainda diz que a leitura da foto do produto não existe (existe desde a F1). *O `.env.example` também
   está desatualizado, mas a leitura de `.env*` é bloqueada para o Claude por desenho: essa fica com o Jorge, ou
   com uma liberação dele só para o `.example`.*

**Prova:** `typecheck` · `lint` · `build`; a tela em `localhost:5599` (navegador só com o bastão do dono) — a
barra com **1 aba** dentro de cada um dos 8 clientes, lida do DOM em número; as duas capas que quebravam agora
com imagem; o texto «projeto» varrido do `pt-BR.ts` com a lista do que sobrou e por quê. **Vai para produção no
mesmo dia.**

#### O que a C1 fez — 10/12/2026

**Três escolhas de implementação, além do que o plano listava:**

- **Endereço sem cliente válido volta para a tela inicial.** Antes, `/studio` sem `?p=`, com `?p=` malformado ou
  com um cliente que não existe abria **o primeiro projeto**. Com o cliente como caixa fechada, isso seria abrir o
  cliente errado sem ninguém pedir. Agora a página carrega **só** o cliente pedido (`src/app/studio/page.tsx`).
- **Excluir cliente mora só no cartão da tela inicial.** O «x» da aba excluía o projeto inteiro com um clique e um
  «Sim?»; com a aba sendo o cliente, era pouco para um gesto que apaga todos os fluxos. O cartão já tinha a
  confirmação que diz o que se perde e o que fica. `deleteProject` perdeu o redirecionamento que só a aba usava.
- **A bolinha virou peça de duas telas:** `src/components/projects/status-dot.tsx` — o ponto e o
  `ProjectStatusListener`, que abre o canal de `projects` na tela inicial (um Server Component).

**O que mudou de texto:** 40 trocas no `pt-BR.ts` — «Seus clientes», «Novo cliente», «Galeria do cliente», «Tirar
deste cliente»…; onde o texto falava do canvas, virou «fluxo» («Falha ao salvar o fluxo»). Os dois «Projeto sem
título N» que existem ficam com o nome; os novos nascem «Cliente sem título N». A pasta `sem-projeto` do Storage
é caminho, não texto, e não mudou.

**A prova** — `scratchpad\evidencias\clientes-fluxos-c1\`: `numeros-esperados.md` (do banco, antes da tela) e
`tela-c1-medida.md` (o DOM): **8 de 8 cartões** com os números do banco — o «Primeiros Testes» com **41 imagens ·
32 vídeos** (dizia 73 imagens) e as duas capas que quebravam agora com foto; **8 de 8 barras** com 1 item e 0
botões; **3 de 3 endereços inválidos** de volta a `/`; o «Primeiros Testes» aberto e pintado — **27 nodes · 20
arestas · 0 por medir**. typecheck · lint · build: 0 · 0 · 0.

### C2 · Vários fluxos — ⚠️ toca a cobrança, metade do dono

1. **Migration:**
   - tira a trava `workflows_project_id_key` (um cliente passa a ter vários fluxos);
   - dá ao fluxo `name` (1 a 80 caracteres, como o do projeto) e `sort_order`; os 8 que existem recebem
     «Fluxo 1» — **é dado novo numa coluna nova, nada que existe é reescrito**;
   - o gatilho que cria o canvas junto com o projeto **fica**: cliente novo nasce com «Fluxo 1»;
   - **um cliente nunca fica sem fluxo:** o banco recusa excluir o último (gatilho, como as outras travas da casa).
2. **As duas funções que gravam geração passam a receber o fluxo** (`p_workflow_id`):
   - **conferem** que o fluxo é do mesmo cliente **e** do mesmo dono — fluxo de outro cliente é recusado, com
     código próprio, antes de qualquer débito;
   - **sem o fluxo** (uma chamada antiga, no meio do deploy), caem no primeiro fluxo do cliente — o que acontece
     hoje;
   - **o preço não muda de lugar:** continua lido do catálogo; nenhuma função passa a receber preço (invariante
     5). A lista fechada de quem escreve no ledger não muda — mesmos nomes —, e
     `supabase/travas/escritores-do-ledger.sql` tem de continuar verde.
3. **O salvamento grava pelo id do fluxo**, com a mesma trava de versão: duas abas no mesmo fluxo continuam sem
   se sobrescrever; dois fluxos diferentes nunca disputam a mesma linha.
4. **A rota passa a ser `/studio?p=<cliente>&f=<fluxo>`.** `f` desconhecido ou ausente cai no primeiro fluxo do
   cliente — a mesma regra que o `?p=` já tem.
5. **A barra ganha os fluxos:** uma aba por fluxo do cliente, «+ Novo fluxo», renomear, excluir (com a frase do
   que fica: as imagens geradas e o extrato).
6. **Quem gera passa o fluxo adiante:** o bloco Gerar Imagem, o Gerar Vídeo, o Roteiro e **a Máquina**. ⚠️ **A
   Máquina é o motorista de lote: a simulação vermelho→verde da R2 roda antes do commit** (regra R2 do
   `CLAUDE.md`).

**Prova sem rede:** o banco de ensaio (`scratchpad\harness\banco-de-ensaio.ts`) com a migration aplicada — dois
fluxos num cliente, a geração cai no fluxo certo, fluxo de outro cliente recusado **sem lançamento**, chamada sem
fluxo cai no primeiro, preço igual ao de antes, o último fluxo não se apaga, excluir um fluxo não apaga geração
nem lançamento; a trava do ledger e a dos escritores verdes; a simulação R2 verde.

**Prova de tela:** criar, renomear e excluir fluxo; trocar de fluxo sem perder o que estava sendo editado;
recarregar e voltar ao mesmo fluxo.

**Metade do dono:** **uma imagem gerada num segundo fluxo**, e o banco mostrando a geração com o `workflow_id`
daquele fluxo e um único lançamento. **Fica aberta e não commitada até ela chegar** (regra 8).

#### O que a C2 fez — 11/12/2026 ✅

**A migration** `20261211024919_varios_fluxos.sql` — **aplicada em produção em 11/12**, pelo `db:push`, com o ok do
dono (ela tira a trava do um-para-um). Os números de antes e de depois são **os mesmos**: 8 clientes, 8 fluxos (todos
«Fluxo 1»), 719 gerações, 114 lançamentos, 3.174 de saldo.

- **`workflows`** perde `workflows_project_id_key`, ganha `name` e `sort_order` (os 8 que existiam leem «Fluxo 1» pelo
  DEFAULT da coluna — nenhum UPDATE neles) e o índice `(project_id, sort_order)`.
- **Quem nasce:** `create_default_workflow` sem o `on conflict` (que dependia da trava); o gatilho
  **`number_new_workflow`** dá ao fluxo novo **o próximo número e o nome «Fluxo N»** — a posição pedida por quem insere
  é ignorada.
- **As políticas** de inserir e alterar fluxo conferem também que **o cliente é de quem pede** (até aqui só o
  `user_id`).
- **Duas travas:** **WF001** — o último fluxo de um cliente não se exclui (exceto na cascata de excluir o cliente ou a
  conta — LGPD); **WF002** — um fluxo não muda de cliente.
- **A bolinha por fluxo** (resposta 8.1) mora em **`projects.flow_status`**, um mapa fluxo → estado mantido pelo
  **mesmo** gatilho da bolinha do cliente (`refresh_project_status`, com `workflow_status_now` e `flow_status_now`).
  **Por que na linha do cliente:** `projects` já está no Realtime e só muda quando uma geração muda; pôr o estado em
  `workflows` faria cada salvamento automático do canvas — o grafo inteiro — viajar pelo Realtime. **Só os fluxos com
  o que mostrar entram no mapa**; ausente lê como `idle`. O passado foi preenchido para os 3 clientes que já geraram.
- **`record_generation` e `submit_video_generation`** ganham `p_workflow_id` (copiadas da última definição, idêntica à
  da produção por md5; o resto do corpo não muda). O fluxo é **conferido**: do mesmo cliente, do mesmo dono. De outro
  cliente: **GN009 / VD009**, antes de qualquer débito. Sem fluxo (o código de antes do deploy): o primeiro do
  cliente. Fluxo sem cliente: GN009. **O preço continua no catálogo; a lista fechada do ledger, com os mesmos nomes.**

**O código.** O store sabe o fluxo (`workflowId`); o canvas remonta **por fluxo** (dois fluxos do mesmo cliente têm o
mesmo `projectId`, e a régua pelo cliente deixaria o salvamento de um cair no outro — também no autosave e no colar
imagem); `saveWorkflow` grava por `id` **e** `project_id`; o endereço é `/studio?p=<cliente>&f=<fluxo>` (`f` malformado,
inexistente ou de outro cliente abre o primeiro fluxo **deste** cliente); a barra mostra o cliente, «/» e os fluxos
(`flow-tabs.tsx`: link, dois cliques renomeiam, «×» com a confirmação do que fica, «+ Novo fluxo»); as ações em
`src/lib/workflows/actions.ts`; o bloco Gerar Imagem, o Gerar Vídeo, o Roteiro (os três jobs) e **a Máquina** (imagem
e vídeo) mandam `workflowId`, e as três rotas o validam (`.nullable().default(null)` — o navegador de ontem cai no
primeiro fluxo) e o passam ao banco. O cartão da tela inicial lê a última gravação de **qualquer** fluxo. Os tipos
do banco foram regerados (`supabase gen types`), com três normalizações de **formato** para o arquivo continuar no
formato de antes — a diferença para o anterior é **só a C2**.

**As provas, todas 0 ⚡** (`scratchpad\evidencias\clientes-fluxos-c2\`):

| prova | resultado |
|---|---|
| banco de ensaio, as 40 migrations de produção + a nova (`banco-c2-r3.md`) | **33 de 33** — inclusive o dinheiro: a imagem no 2º fluxo grava o fluxo dele, **75 ⚡ do catálogo, 1 lançamento**; fluxo de outro cliente GN009 com carteira e extrato intactos; vídeo `queued` no fluxo certo e **0 lançamentos**; VD009 |
| `escritores-do-ledger.sql` na **produção**, depois da migration | **12 de 12** |
| simulação R2 — o teto (`r2-motorista-teto.md`) e a mira (`r2-mira-do-lote.md`) | **7 de 7** e **15 de 15** |
| typecheck · lint · build | 0 · limpo · passou |
| a tela, em `localhost:5599` (`tela-c2-medida.md`) | 10 de 10 gestos; **um defeito achado e consertado**: a confirmação de excluir saía **cortada** (a faixa dos fluxos rola de lado e recortava o painel) — agora mora fora dela (`confirmacao-excluir-inteira.png`) |

**O que a prova não cobre, e quem cobre:** a simulação R2 prova que o teto e a mira da Máquina não mudaram — o campo
novo no pedido ela não exercita; quem exercita é o banco de ensaio e, ao vivo, **o clique da F3**. A bolinha por fluxo
mudando ao vivo e a geração num 2º fluxo também são do clique da F3. O vídeo num 2º fluxo: no primeiro vídeo real
(resposta 8.3).

**Pior caso R1 do clique da F3:** **75 ⚡** — uma imagem 2K, um pedido, uma cobrança (o portão tem de dizer 75).

**A metade do dono — 11/12/2026, o clique da F3, lido do banco:**

| | valor |
|---|---|
| geração | `3c4f76f8` · `generated` · Nano Banana 2 · 2K |
| fluxo | `workflow_id` = o **«Fluxo 2»** do cliente |
| cobrança | **75 ⚡**, **1** lançamento de −75; 1 geração nas 2 h em volta |
| saldo | 3.170 → **3.095** = a soma do ledger (116 lançamentos) |
| a bolinha por fluxo | `flow_status`: Fluxo 1 `generated` · **Fluxo 2 `generated`** |
| o texto | *«Product in reference image 1: A navy blue knit blouse with a straight fit. …»*, depois da cena; `descricao_origem: leitura` |

O portão dizia *«Custará 75 ⚡»*. Antes, a leitura da foto da blusa (4 ⚡, pedida pelo dono) — o dia inteiro custou
**79 ⚡**, o pior caso declarado. **O vídeo num segundo fluxo continua com a prova ao vivo marcada para o primeiro
vídeo real** (resposta 8.3). Evidência: `scratchpad\evidencias\produto-diz-f3\clique-do-dono-banco.md`.

### C3 · Fluxo a partir de um modelo — 0 ⚡

*Histórico: a pergunta do «+» e o `modelo` no endereço saíram em 27/12/2026.*

«+ Novo fluxo» pergunta como começar: **em branco** ou **Storyboard** (o «Fluxo de Storyboard» de hoje — Roteiro +
Máquina já ligados, `addStoryboardMachine`). Post, Carrossel e Stories entram aqui quando o Modo Rápido existir —
e a junção vai dizer se eles nascem aqui ou vêm da Máquina de Conteúdo.

**Prova:** estrutural + tela; produção no mesmo dia.

#### O que a C3 fez — 13/12/2026 ✅

- **O «+» virou uma pergunta** (`flow-tabs.tsx`, `NewFlowMenu`): *«Como começar o fluxo»* — **Em branco** (*um
  canvas vazio*) ou **Storyboard** (*Roteiro + Máquina, já conectados*). Fecha com Esc ou clique fora; enquanto o
  pedido viaja, as opções travam (um clique duplo não cria dois fluxos). Mora fora da faixa que rola, pelo mesmo
  motivo da confirmação de excluir.
- **O modelo viaja no endereço, não no banco.** `createWorkflow` lê `template` (`blank` | `storyboard`, qualquer
  outra coisa lê como `blank`) e abre o fluxo com `&modelo=storyboard`. O canvas (`node-sidebar.tsx`) monta o par
  **pelo mesmo `addStoryboardFlow` do menu lateral** — uma vez, só se o fluxo do store for o do endereço, o canvas
  estiver **vazio** e o painel tiver tamanho — e tira o `modelo` do endereço pelo `history.replaceState` (um
  `router.replace` buscaria o grafo do banco antes de o autosave gravar). **Sem migration, sem dinheiro.**
- **Post, Carrossel e Stories** entram nesta pergunta quando o Modo Rápido existir.

**A prova, 0 ⚡** (`scratchpad\evidencias\clientes-fluxos-c3\tela-c3-medida.md`): tipos, lint e build limpos; na
tela, 6 de 6 gestos — o menu inteiro dentro da janela, Esc fecha, «Em branco» dá **0 nodes**, «Storyboard» dá **2
nodes e 1 aresta** salvos, **reabrir com `&modelo=storyboard` no endereço não duplica o par**, e os dois fluxos do
teste excluídos pela tela. O banco depois: o cliente de teste igual ao antes (1 fluxo, versão 11, 3 nodes).

**Um achado, anterior à C3, deixado no backlog do ESTADO:** **o enquadramento do par Roteiro + Máquina** deixa o topo do Roteiro sob o cabeçalho numa janela de 675 px (zoom 0,82, topo em 31 px, cabeçalho de 56) — **anterior à C3**: o botão «Fluxo de Storyboard» do menu lateral, em produção, faz igual; as alturas declaradas batem com o desenho, o desvio está no zoom do `addStoryboardFlow` (`node-sidebar.tsx`). Visual, 0 ⚡.

## 6. O dinheiro — R1

| fase | gasta? | pior caso |
|---|---|---|
| C1 | não | 0 ⚡ |
| C2 | **a metade do dono** | **uma imagem, quantidade 1: 75 ⚡ a 2K** (50 ⚡ a 1K) — o portão tem de mostrar o mesmo número antes do clique, ou o clique não acontece |
| C3 | não | 0 ⚡ |

**A prova da C2 pode ser o clique da F3** da Frente 1 (também 75 ⚡, também uma imagem): feito num segundo fluxo,
um clique prova as duas coisas. Para isso a ordem fica **C1 → F2 → C2 → F3 como a metade das duas** (pergunta
8.2).

## 7. O que fica de fora — e por quê

- **Duplicar fluxo.** Copiaria os ids dos blocos, e é o id que separa o histórico e o roteiro de um bloco (§3).
  Precisa de ids novos e de decidir o que acontece com os resultados — é outra conversa.
- **Mover um fluxo para outro cliente.** As gerações e os roteiros estão presos ao cliente pelo banco.
- **A ficha do cliente** (público, tom de voz, cores, o que vende) — a mesma ideia do `cliente.md` da Máquina de
  Conteúdo. **É a ponte da junção e merece plano próprio**, depois de decidido como os dois sistemas se encontram.
- **A personagem do cliente.** Hoje a personagem é do usuário e o cliente só a vincula (decisão de 08/08: duplicar
  personagem destrói consistência). Para vender a agências, a pergunta é se a influencer do cliente X aparece na
  lista de personagens do cliente Y. **Não muda nesta frente.**
- **Contas de rede social por cliente** — é a frente 5 (Publicação), e a Máquina de Conteúdo já tem.

## 8. Perguntas para o dono — ✅ respondidas em 10/12: «sim para as quatro»

*As quatro ficam como foram feitas, com a recomendação de cada uma. A resposta do dono aceitou as quatro
recomendações; cada uma é, daqui em diante, decisão dele.*

1. **A bolinha que pisca (gerando · gerado · erro):** em cada **aba de fluxo**, ou no **cartão do cliente** na
   tela inicial, ou nos dois? *Recomendação: nos dois — no fluxo, para saber qual está gerando; no cartão, para
   ver de fora. No fluxo, ela depende de a geração saber o fluxo, que só existe depois da C2.*
   **✅ Decidido: nos dois.** O cartão do cliente ganha a bolinha na C1 (a projeção por projeto já existe); a aba
   de fluxo, na C2.
2. **A ordem:** **C1 → F2 → C2 → F3 como a metade das duas**? *Recomendação: sim — a C1 resolve a queixa já, a F2
   é pequena e sem dinheiro, e um clique de 75 ⚡ prova as duas frentes em vez de dois cliques.*
   **✅ Decidido: C1 → F2 → C2 → F3 como a metade das duas.**
3. **O vídeo num segundo fluxo:** a C2 muda também a função que cria o vídeo na fila. A prova sem rede cobre; a
   prova ao vivo custaria **210 ⚡**. *Recomendação: fica aberta, declarada, e se prova no primeiro vídeo de
   verdade feito num segundo fluxo.*
   **✅ Decidido: aberta e declarada** — no ESTADO, até o primeiro vídeo real num segundo fluxo.
4. **Excluir fluxo:** pode excluir com confirmação (as imagens e o extrato ficam), e o último fluxo de um cliente
   nunca se exclui? *Recomendação: sim.*
   **✅ Decidido: sim.**

## 9. Status das fases

| fase | o quê | estado |
|---|---|---|
| C0 | este plano | ✅ escrito e aprovado em 10/12 |
| C1 | um cliente por vez · a palavra «Cliente» · a capa · a bolinha no cartão · dívidas de documentação | ✅ **fechada em 10/12** — provada na tela |
| C2 | vários fluxos · as duas funções recebem o fluxo · metade do dono | ⏳ |
| C3 | fluxo a partir de um modelo | ✅ 13/12 |
