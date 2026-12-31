# A equipe de agentes no Maestri

> **Status: ✅ aprovado pelo dono em 24/12/2026 («Aprovo tudo»). ✅ O0 escrita. ✅ O1 montada e provada (§7.2).
> A primeira fatia de verdade, a T4a, terminou em 29/12/2026; se a O1 e a O2 fecham com ela, o dono diz.
> 🟡 O2 aberta no mesmo dia, por pedido do dono: o time completo de pé — oito cadeiras —, a revisão em dupla e o
> portão de blindagem (§4). A primeira fatia de verdade é a T4a do [plano do TikTok](plano-tiktok-shop.md): ligar a
> conta e publicar no ambiente de teste.** Pedido dele: desenvolver o TKS com vários agentes no canvas
> do Maestri — o ecossistema Claude na engenharia, o Codex na inteligência visual e audiovisual, um Maestro
> regendo —, com o chat do aplicativo do Claude coordenando por fora e fazendo a verificação no navegador.

Tudo aqui custa **0 ⚡**. Nenhum agente do canvas submete nada a provedor pago: o pior caso de dinheiro desta
frente é zero, e o que ela consome é limite de assinatura do Claude e do Codex.

## 1. O que o estudo achou (24/12/2026)

| Achado | O que muda |
|---|---|
| O comando `maestri` só responde de dentro de um terminal do Maestri (`MAESTRI_PIPE`) | O chat do aplicativo não monta o canvas por comando. A montagem é um roteiro que um terminal de lá executa: [`maestri/montagem.md`](maestri/montagem.md) |
| Não havia espaço de trabalho do TKS no Maestri (havia dois, de outros projetos) | Nasce do zero, apontando para a pasta deste repositório |
| Os presets de fábrica são «Claude Code» (`claude`) e «Codex» (`codex --no-daemon`), sem modelo fixado e sem modo Maestro | A montagem cria quatro presets próprios (§2) |
| O Codex da máquina usa `gpt-6.3-astra` | O esforço de cada terminal vem do preset (§2) |
| A máquina já tem 28 papéis de outros projetos, entre eles um Maestro e o Curador do cofre | Os papéis do TKS são novos e só deste espaço de trabalho; o Curador é o que já existe |
| O cofre do Obsidian é `D:\OBS-JAFA-SEGUNDO-CEREBRO`, e só o Curador escreve nele | O segundo cérebro entra pelo Curador, nunca por outro agente |
| O `CLAUDE.md` tem 68 KB | Cada terminal Claude paga isso ao nascer: é o maior custo fixo da equipe (§8) |
| `.maestri/` não estava no `.gitignore` | Entrou nesta fase, antes do primeiro agente |

## 2. As oito cadeiras

Eram sete no plano aprovado, com duas que só acordariam quando chamadas. **Em 24/12 o dono pediu o time inteiro de
pé e mais uma cadeira**: um revisor Claude, para que toda fatia seja lida por um Codex e por um Claude que debatem
entre si (§4). O nome é o do terminal no canvas; o papel é o texto em [`maestri/papeis/`](maestri/papeis/), que a
montagem registra no Maestri.

| Nome | Cadeira | Onde roda | Preset | Papel | Faz |
|---|---|---|---|---|---|
| **Maestro** | Regência | Claude Code | `TKS Maestro` | [`maestro.md`](maestri/papeis/maestro.md) | Lê o pedido, escreve o contrato, distribui, acompanha, fecha. Não escreve código |
| **Alicerce** | Arquitetura e Backend | Claude Code | `TKS Opus` | [`backend.md`](maestri/papeis/backend.md) | Banco, migrations, cobrança, provedores, segurança. A única mão no git, no `db:push` e nos docs de fechamento |
| **Vitrine** | Frontend | Claude Code | `TKS Sonnet` | [`frontend.md`](maestri/papeis/frontend.md) | Telas, blocos do canvas, textos da interface |
| **Iris** | Direção Visual | Codex | `TKS Codex` | [`visual.md`](maestri/papeis/visual.md) | Imagem: pedidos, receitas, consistência de personagem e de produto, avaliação do que foi gerado |
| **Claquete** | Direção Audiovisual | Codex | `TKS Codex` | [`audiovisual.md`](maestri/papeis/audiovisual.md) | Vídeo, movimento, voz, leitura das fichas dos modelos |
| **Lupa** | Revisão · Codex | Codex | `TKS Codex` | [`auditor.md`](maestri/papeis/auditor.md) | Metade da dupla de revisão. Só lê e aponta |
| **Prumo** | Revisão · Claude | Claude Code | `TKS Opus` | [`revisor.md`](maestri/papeis/revisor.md) | A outra metade da dupla; supervisiona a validação visual do Codex. Só lê e aponta |
| **Curador** | Segundo cérebro | Claude Code | `TKS Sonnet` | o papel global «Curador», que já existe | Leva ao cofre o que vale guardar, no fim de cada fase |

Terminal parado não gasta: Lupa, Prumo e o Curador ficam de pé e só consomem quando recebem trabalho.

**Os presets** (o comando que cada terminal roda):

| Preset | Comando | Modo Maestro |
|---|---|---|
| `TKS Maestro` | `claude --model opus --effort high` | ligado |
| `TKS Opus` | `claude --model opus --effort high` | desligado |
| `TKS Sonnet` | `claude --model sonnet --effort high` | desligado |
| `TKS Codex` | `codex --no-daemon -m gpt-6.3-astra -c model_reasoning_effort=medium` *(alto até 28/12/2026; médio por decisão do dono)* | desligado |

O Maestro fica em esforço alto, não no máximo: o trabalho dele é ler e distribuir. **Modelo e esforço são escolha
do dono a cada momento** — a tabela é o ponto de partida, e ele troca quando quiser. Nenhum preset pula as
permissões: os agentes rodam com as regras de `.claude/settings.json`.

## 3. Como a equipe se fala

- **Pergunta vai direto; tarefa só pelo contrato.** Qualquer agente pode consultar outro (`maestri ask`). O que
  vira trabalho — escrever arquivo, rodar coisa demorada — entra pela nota `contrato`, do Maestro. É o que impede
  dois agentes de fazerem a mesma coisa.
- **Quem recebe tarefa avisa quando termina** (`maestri ask "Maestro" "<resultado>"`). Ninguém fica conferindo
  ninguém.
- **Divergência técnica tem uma rodada.** Se continuar, vai para a nota `para-o-jorge` com as duas posições e o
  custo de cada uma, e o dono decide.

**As notas do canvas** — rascunho de trabalho, nunca a verdade (§6):

| Nota | O que guarda | Quem escreve |
|---|---|---|
| `brief` | O que o dono pediu, nas palavras dele | Maestro |
| `contrato` | Cada fatia: dono, arquivos de posse exclusiva, critério de pronto, dependências | Maestro |
| `workboard` | O andamento de cada fatia, e quem segura o servidor da porta 5599 | cada dono, na sua linha |
| `achados` | O que os revisores apontaram, com evidência e gravidade | quem revisou |
| `para-o-jorge` | Decisões que só ele toma, com recomendação | Maestro |
| `ponte` | O texto para levar ao chat do aplicativo | Maestro |

**A ponte com o chat do aplicativo.** A nota `ponte` é para copiar e colar. O espelho dela em arquivo dispensa o
copiar: `D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\ponte\do-maestro.md` (o Maestro grava, o chat lê)
e `do-app.md` (o chat grava, o Maestro lê). Fica fora do repositório, então nunca entra em commit.

## 4. Revisão: a dupla, o visual, a blindagem e o teste

**A diretriz da casa** *(dono, 24/12/2026)*: **o melhor resultado, da forma mais avançada, com o menor código
possível.** Ela entra no critério de pronto de toda fatia, e é o que a dupla confere.

| Portão | Quem | Como |
|---|---|---|
| **A dupla** — toda fatia implementada, e todo plano antes de ir ao dono | **Lupa** (Codex) e **Prumo** (Claude) | Cada um lê o diff e escreve o seu parecer **sozinho**; depois os dois **debatem entre si**, direto, em uma ou duas rodadas; sai **um veredito da dupla** em `achados`. Três perguntas: está certo? é a melhor forma? é o menor código? Nunca editam |
| **O visual** — tela, imagem, vídeo | **Iris** ou **Claquete** (Codex), com a supervisão de **Prumo** (Claude) | O Codex diz se está bom de ver; Prumo confere contra as invariantes e o `produto.md`. As capturas vêm do chat do aplicativo |
| **A blindagem** — o que toca dinheiro, identidade, segredo, integração externa ou superfície pública | **o chat do aplicativo** | Com o checklist de blindagem do cofre (`Conhecimento/Segurança/blindagem.md`), no nível **N3 + N-IA**: o TKS tem login, carteira, vários clientes, integrações e IA. O Maestro manda pela ponte o que mudou; o parecer volta em `do-app.md`. Nada de segredo, token ou regra de negócio no navegador. Sem o parecer a fatia não fecha |
| **O teste na tela** — o que dá para simular | **o chat do aplicativo**, em `localhost:5599` | Com a regra do bastão; prova em número |
| **O teste real** — o que gasta, o que publica, o que pede a conta do dono | **o dono**, à mão | Com o pior caso escrito antes (R1). A regra 8 não muda: o que toca dinheiro fica aberto e sem commit até a metade dele |

Achado crítico ou alto volta ao dono do arquivo antes do commit. Divergência que a dupla não resolve vai para
`para-o-jorge`, com as duas posições e o custo de cada uma. Silêncio não é aprovação.

**O que a blindagem cobra, em uma linha cada** (o detalhe e a evidência de cada item moram no cofre): nenhum
segredo no código, no pacote do navegador, em log ou em nota; toda tabela com RLS e política; toda rota e ação
conferindo quem é e o que pode, no servidor; toda entrada validada; token de terceiro cifrado em repouso, nunca
em coluna comum; webhook com assinatura; erro sem detalhe interno; o que a IA lê é dado, o que ela devolve é
entrada não confiável.

## 5. Uma mão só

O que não se divide tem um dono, e só um:

| Coisa | Dono |
|---|---|
| `git add`, `commit`, `push` no térreo | Alicerce — depois do ok do dono (regra 8) |
| Junção de um andar no `master` | Só com ok do dono; `master` é produção |
| `npm run db:push` e SQL de escrita pelo MCP | Alicerce, com o ritual do `CLAUDE.md` |
| `docs/ESTADO.md`, `docs/decisoes.md`, `docs/mapa/mapa.json`, `CLAUDE.md`, `AGENTS.md` | Alicerce, no fechamento, com o que o Maestro ditar |
| `src/lib/i18n/pt-BR.ts`, `src/lib/supabase/database.types.ts` | O dono que o contrato nomear naquela fase — um por fase |
| O servidor em `localhost:5599` | Um por vez, anotado no `workboard`. Por padrão é do chat do aplicativo |
| O navegador | Só o chat do aplicativo, com o bastão. Nenhum agente do canvas abre o TKS logado, nem em portal do Maestri: o TKS só fica logado no perfil «Jorge Alves - DevIA» |
| Clique que gasta, estorno, `.env.local`, chaves | O dono |
| O cofre do Obsidian | O Curador; o chat do aplicativo, quando o dono pedir a ele |

**Código em paralelo só em andares.** No térreo há um escritor por vez. Duas fatias de código ao mesmo tempo vão
cada uma para um andar do Maestri, que é uma cópia do projeto no seu próprio ramo; o agente do andar commita só
no ramo dele e nunca dá push.

### 5.1 As travas dos terminais

Decisão do dono em 24/12/2026: **só Alicerce escreve no banco**, e por trava, não só por regra escrita. O
[`scripts/maestri-travas.mjs`](../scripts/maestri-travas.mjs) grava, na pasta de cada papel:

- **o Supabase desligado e o `npm run db:push` proibido** em todos, menos no «TKS Backend»;
- **as proibições do `.claude/settings.json` do repositório** (forçar push, apagar repositório, resetar o banco,
  ler segredo). Elas **não valiam** nos terminais do Maestri: o Claude Code não lê o arquivo do repositório a partir
  de `.maestri/roles/<id>`. O mesmo comando foi negado na raiz e passou na pasta de Alicerce.

**Provado em 24/12/2026.** Em terminal novo, o Supabase tem 29 ferramentas em Alicerce e **0** nos outros quatro Claude.
Nos já abertos, a trava valeu sem reiniciar: Vitrine, Prumo e o Curador perderam o Supabase no meio da sessão, e o
comando proibido foi negado aos três e a Alicerce. O Maestro só a pega ao reiniciar. Efeito colateral: a ferramenta
PowerShell sai desses terminais; o Bash fica.

**O limite:** a trava é das ferramentas do Claude Code. Os três terminais Codex não a leem; não têm o servidor do
Supabase, e neles o `db:push` continua proibido só pelo papel.

### 5.2 Pausar e retomar

O limite de cada assinatura vale para a conta inteira: cinco terminais Claude **e o chat do aplicativo** dividem o
mesmo. O dono vigia e diz **«PAUSAR»** ao Maestro; ele para todos num ponto seguro, anota onde cada um ficou no
`workboard` e em `do-maestro.md`, e **«RETOMAR»** segue dali (o passo a passo está no papel do Maestro).

- **A ordem tem de chegar antes do fim do limite do Claude**: sem ele, o Maestro não responde. Acabando só o do
  Codex, o Maestro ainda pausa os outros.
- **Se acabar de surpresa**, perde-se no máximo o passo em curso: cada agente atualiza a sua linha do `workboard`
  ao fim de cada passo, e o arquivo salvo continua no disco.

## 6. O que não muda

- **O `CLAUDE.md` manda.** Os papéis apontam para ele e para os docs; nenhum papel copia regra. Onde um papel e o
  `CLAUDE.md` divergirem, vale o `CLAUDE.md`, e o defeito é do papel.
- **A verdade mora nos docs.** As notas do canvas são rascunho: no fechamento, o que importa vai para `docs/`, e a
  sessão seguinte começa pelo [`ESTADO.md`](ESTADO.md), não pelo canvas.
- **Dinheiro, segredos e navegador** seguem as mesmas seções do `CLAUDE.md`, para todos os agentes, sem exceção.
- **O ritual de fechamento** (regra 8) é o mesmo: quem o executa é Alicerce, e o ok continua sendo do dono.

## 7. Fases

| Fase | Entrega | Prova | Status |
|---|---|---|---|
| **O0 · Preparo** | Este plano, os seis papéis, o roteiro de montagem, `.maestri/` no `.gitignore`, a peça no mapa | `npm run mapa:conferir` verde; a lista de arquivos | ✅ escrita em 24/12 |
| **O1 · Piloto de três** | Espaço de trabalho, presets, papéis registrados; Maestro, Alicerce e Iris no canvas; as seis notas; a ponte | Os números do §7.1 | 🟡 montado e provado em 24/12 (§7.2); a fatia de verdade saiu (T4a, 29/12) |
| **O2 · Time completo** | Vitrine, Claquete, Lupa, Prumo e o Curador; a dupla de revisão; o portão de blindagem; a primeira fatia de verdade (T4a do TikTok); o primeiro andar em paralelo | `maestri list` com 8 agentes; Prumo e Lupa se falando sem o Maestro; um veredito da dupla em `achados` com desfecho; um parecer de blindagem em `do-app.md` | 🟡 aberta em 24/12. Feitos: a dupla, a blindagem e a T4a inteira (24 a 29/12). Falta o andar em paralelo |
| **O3 · Partitura e cofre** | O desenho salvo como partitura «Creator TKS Labs»; o Curador leva o primeiro resumo de fase ao cofre | `maestri partitura list` mostra a partitura; a nota existe no cofre | 🟡 o Curador já leva os resumos, conferido no cofre em 30/12/2026. Falta a partitura, que só se cria a pedido do dono |

### 7.1 O que prova o piloto (O1)

Cada linha é um número ou um sim/não, colado no resumo:

1. `maestri list`, no terminal do Maestro: **3 agentes e 6 notas**.
2. **Ida e volta com o Claude:** o Maestro pergunta a Alicerce qual é o último commit do `master`, e a resposta
   chega por `maestri ask`, inteira.
3. **Ida e volta com o Codex:** o Maestro pede a Iris o primeiro título do `AGENTS.md`. Registrar se a mensagem
   chegou sozinha ou se ficou colada e precisou de `--raw "\r"`.
4. **A ponte:** o Maestro grava `do-maestro.md`, e o chat do aplicativo lê o mesmo texto.
5. **Uma fatia de verdade, sem dinheiro,** do contrato ao fechamento: escolhida pelo dono no primeiro pedido.
6. `git status` **sem nada de `.maestri/`**.
7. **Onde cai a cópia do `.env.local`** quando um andar é criado — conferido pelo caminho, sem abrir o arquivo.
   Fica para a primeira vez que um andar existir (O2), e nenhum andar é criado antes de isso estar respondido.

### 7.2 O que o piloto mediu (24/12/2026)

Montado pelo chat do aplicativo na tela do Maestri (o espaço de trabalho e o terminal Maestro) e pelo próprio
Maestro, executando o roteiro. Relatório dele em `scratchpad\ponte\do-maestro.md`.

| # | Prova | Resultado |
|---|---|---|
| 1 | `maestri list` | **3 agentes** (Maestro, Alicerce, Iris) e **6 notas** |
| 2 | Ida e volta com o Claude | Alicerce devolveu `12378cf`, igual ao git |
| 3 | Ida e volta com o Codex | Iris devolveu o primeiro título do `AGENTS.md`. A mensagem foi sozinha, sem o enter extra — **era curta; mensagem longa não foi testada** |
| 4 | A ponte | O Maestro gravou 34 linhas; o chat do aplicativo leu as mesmas 34 e respondeu em `do-app.md` |
| 5 | Fatia de verdade | **aberta** — o dono escolhe |
| 6 | `git status` | **0 linhas** de `.maestri/` |
| 7 | Cópia do `.env.local` num andar | **aberta** — nenhum andar foi criado |

Criados: 4 presets, 6 papéis só deste espaço de trabalho (texto idêntico aos arquivos, conferido um a um) e 6 notas.

**O que diferiu do roteiro, e fica para o dono olhar:**

- **Alicerce abriu em modo automático** (uma checagem automática avalia cada ação, em vez de perguntar). O preset
  não pede isso; a origem não foi investigada.
- **Alicerce nasceu parada perguntando se ligava os servidores Supabase e Vercel do projeto, e o Maestro aceitou**,
  depois de conferir que o `.mcp.json` é o do repositório, sem alteração. Não foi conferido se os dois têm login
  feito naquele terminal.
- **O Codex avisa que `-c model_reasoning_effort` está em desuso.** Hoje ainda vale (a tela mostra «high»). Quando
  parar, o esforço passa para um perfil do Codex.
- **O papel do Maestro só vale sozinho depois de reiniciar o terminal dele**; até lá ele trabalha pelo arquivo.

### 7.3 O que a O2 mediu até aqui (24/12/2026)

O Maestro executou a Parte C do roteiro. Relatório dele em `scratchpad\ponte\do-maestro.md`.

| Prova | Resultado |
|---|---|
| `maestri list` | **8 agentes** (Maestro, Alicerce, Iris, Vitrine, Claquete, Lupa, Prumo, Curador) e **6 notas** |
| Papéis | «TKS Revisor» criado e quatro regravados; os 7 comparados com os arquivos: **0 linhas diferentes** |
| A dupla se fala | Prumo perguntou a Lupa e ela respondeu direto a ele, sem passar pelo Maestro |
| Ida e volta | Vitrine, Claquete e o Curador devolveram o próprio papel, os três certos; Alicerce releu o papel dela |
| `git status` | **0 linhas** de `.maestri/` |

**Ainda sem prova:** um veredito da dupla sobre trabalho de verdade e um parecer de blindagem — os dois nascem com
o plano da T4a. **Para o dono olhar:**

- **Os quatro terminais Claude abrem em modo automático** porque esse é o modo padrão das configurações do dono
  nesta máquina, para todo Claude Code. Não vem dos presets.
- **O Supabase, que escreve, vinha ligado nos quatro.** Decidido pelo dono no mesmo dia: só Alicerce (§5.1).
- Alicerce não tem fio direto com Lupa nem com Prumo: a conversa com a autora passa por `achados` ou pelo Maestro.
- Não conferido: o login do Supabase e da Vercel nos terminais novos; mensagem longa para o Codex; se uma conta
  aguenta os oito trabalhando juntos.

O checklist de blindagem do cofre ganhou, a pedido do dono, o bloco que faltava: «Login em serviço de terceiros», 12
itens, N3-30 a N3-41 (v1.2). A blindagem da T4a usa esse bloco.

## 8. Perguntas abertas

- **O Codex gera imagem pela assinatura dele?** Iris declarou que sim (ferramenta `image_gen__imagegen`). **Nada
  foi gerado**: não se sabe se funciona nem quanto consome da assinatura. Gerar dentro do produto continua custando
  crédito e continua do dono.
- **Uma conta ou várias?** Oito terminais — cinco Claude e três Codex — dividem o limite de cada assinatura. O Maestri aceita uma conta
  por terminal (`--account`); decidir quando o limite apertar.
- **O peso do `CLAUDE.md`.** 68 KB por terminal Claude, a cada nascimento. Emagrecê-lo (o detalhe já mora em
  `docs/`) é uma frente à parte, que só o dono abre.
