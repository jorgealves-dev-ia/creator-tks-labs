# Produto — Creator TKS Labs

> **Quando consultar este arquivo:** antes de decidir o que construir, para quem, ou como uma funcionalidade deve se comportar do ponto de vista do usuário. Para *como* construir, ver [`arquitetura.md`](./arquitetura.md).

---

## 1. O que é o Creator TKS Labs

Creator TKS Labs é um **estúdio de criação de conteúdo com IA baseado em canvas infinito de nodes** (referências visuais: Weavy, Freepik Spaces, Higgsfield), para gerar imagens, vídeos e influencers de IA com consistência de personagem.

O usuário monta um fluxo visual: arrasta blocos de entrada (produto, cenário, roupa, pose…), conecta a um bloco de geração e recebe o resultado em outro bloco. O canvas é a interface — não há formulário longo nem painel de configurações escondido.

---

## 2. Público-alvo

**Fase atual:** uso interno pelo fundador, para produção de conteúdo dos seus próprios projetos de social commerce.

**Visão futura:** criadores de conteúdo e vendedores de social commerce (TikTok Shop, Shopee, Instagram, YouTube) que precisam de produção profissional de imagens, vídeos e influencers de IA sem conhecimento técnico — com monetização por uso quando o produto abrir a terceiros.

### Plataformas de destino

O conteúdo produzido é criativo para:

- **Instagram**
- **TikTok / TikTok Shop**
- **Shopee**
- **YouTube**
- **Anúncios** (criativos estáticos e UGC)

As proporções e resoluções de cada canal são dados de configuração, não código — ver Decisão 6 em [`arquitetura.md`](./arquitetura.md).

---

## 3. O princípio de UX inegociável

> **Poder de profissional, simplicidade de leigo.**

O usuário **nunca vê complexidade técnica**. Nada de sampler, VAE, latent, CFG scale, seed exposta como campo obrigatório, nome de checkpoint. Essas coisas ou têm um padrão bom escolhido pelo sistema, ou não existem na interface.

Isso não significa tirar poder do usuário — significa que o poder aparece em forma de intenção, não de parâmetro.

### A regra dos nomes de node

**Nodes têm nomes de intenção, nunca de implementação técnica.**

| ✅ Nome de intenção | ❌ Nome de implementação |
|---|---|
| Input de Produto | Image Loader |
| Motion Control | ControlNet / OpenPose |
| Gerar Imagem | SDXL Sampler |

A pergunta que decide o nome é: *"o que o usuário quer fazer aqui?"* — e não *"que tecnologia roda aqui dentro?"*. A mesma regra vale para rótulos de campo, mensagens de erro e textos de ajuda. Todos os textos de UI ficam centralizados em `lib/i18n/pt-BR.ts`.

### A tela é o manual

> **Toda funcionalidade nasce com tooltips, avisos e mensagens de erro explicativas. Se um recurso precisa de manual externo para ser usado, o defeito é do recurso.**

Princípio permanente, decidido em 08/08/2026, com o mesmo status do princípio de UX acima. Não é sobre encher a tela de texto: é sobre a explicação estar **onde a dúvida nasce**, no momento em que ela nasce, na linguagem de quem está usando.

Os exemplos fundadores vieram da tela do character sheet:

- **Os selos de estado.** Cada campo mostra se entra ou não na geração, com um tooltip que diz o porquê — "a extração deduziu sem certeza; não entra nas gerações até você confirmar". O usuário nunca precisa perguntar a ninguém o que o amarelo significa.
- **O botão que diz o motivo.** "Salvar como nova versão" desabilitado não fica mudo: a dica explica *"nada mudou desde a v1"*. Um controle desabilitado sem motivo visível é um enigma, não uma interface.
- **Os códigos `CT001`–`CT003`.** Até as recusas do banco têm mensagem própria por situação — rascunho igual à versão ativa, personagem arquivada, personagem inexistente — para a tela poder explicar cada caso em vez de dizer "erro".

Consequência prática para quem implementa: um controle novo sem tooltip, um estado novo sem explicação e um erro novo sem mensagem própria são trabalho **incompleto**, não trabalho a polir depois.

---

## 4. Funcionalidades-chave

- **Abas de projetos independentes** no topo do canvas (header flutuante translúcido), cada uma com seu workflow salvo e um indicador de status pulsante (gerando / gerado / erro)
- **Sidebar lateral recolhível** (expande ao aproximar o mouse) com o arsenal de nodes, em grupos pelo que a pessoa quer fazer; no celular, o botão «Arsenal» abre um painel de baixo *(28/12/2026)*
- **Nodes conectáveis**: inputs tipados (produto, cenário, roupa, acessório, pose, imagem/vídeo de referência) → nodes de geração → nodes de resultado
- **Entidades mencionáveis por `@`** (ex.: `@julia`): character sheets de influencers de IA, produtos, cenários. Digitou `@` num campo de prompt, abre um modal com as entidades do fluxo atual
- **Produtos no Arsenal**: nome, até 5 fotos (frente, verso, detalhe, etiqueta) e uma instrução padrão, criados uma vez e reusados sempre. Viram card no canvas; o fio para um bloco de geração anexa **todas as fotos como uma unidade**, e a tela diz quantas vagas de referência isso ocupa **antes** do clique
- **Prompt duplo**: o usuário escreve em PT-BR; o sistema compila para JSON estruturado em inglês antes de gerar; o JSON final fica visível e editável no node de resultado — é a "receita" reproduzível daquela imagem
- **Carteira de créditos (Sparks ⚡)** com ledger de custo real vs. custo cobrado
- **Vídeo**: image-to-video, Motion Control (clonagem de movimento a partir de um vídeo de referência), lipsync/voz e continuação de narrativa a partir do último frame do vídeo anterior

---

## 5. Consistência de personagem

O diferencial do produto é o influencer de IA que **continua sendo a mesma pessoa** entre uma geração e outra. Isso não sai de "escrever um prompt bem escrito": sai de uma ficha estruturada com listas fechadas de opções, cada opção com uma tradução fixa em inglês, mais imagens canônicas que acompanham toda geração.

### Identidade por foto, visual ou folha completa

A criação por foto permite começar com uma imagem. Os visuais congelados oferecem referências de rosto, corpo e costas conforme o plano. Consulte o [guia de geração](guia-de-geracao.md). O processo abaixo trata da criação de vistas canônicas pela ficha completa.

O texto descreve; a imagem prova. Por isso a personagem tem uma imagem acima de todas as outras: a **folha completa** — uma grade única com frente, ¾, perfil, costas, close de rosto e estudos de expressão, tudo na mesma imagem e portanto tudo obrigatoriamente da mesma pessoa.

Ela nasce **só do DNA compilado**, sem foto de referência: a folha errada é campo errado, visível e corrigível. E é a partir dela que tudo o mais se gera — cada vista separada é gerada **com a folha anexada como referência**. Âncora primeiro, o resto referencia a âncora.

Duas consequências práticas: o fluxo natural vira *gerar a folha → conferir → salvar como v1* (a folha congela junto com a versão), e uma personagem sem folha ainda não tem de onde tirar suas vistas — a interface diz isso em vez de oferecer um botão que só poderia falhar.

A especificação completa — estrutura JSON, listas fechadas campo a campo e as regras de compilação do prompt — está em [`character-sheet.md`](./character-sheet.md); a geração canônica, em [`geracao-canonica.md`](./geracao-canonica.md).

---

## 6. Sparks ⚡ — a carteira de créditos

**Spark é a unidade de crédito exibida ao usuário.** Ele vê "⚡ 1.250" no header, não "R$ 12,50".

Por dentro, toda a contabilidade é feita em **centavos inteiros de BRL** — Spark é apenas a etiqueta de exibição. A taxa atual é **1 Spark = 1 centavo de BRL** (`CENTS_PER_SPARK = 1`, em `lib/sparks/`). O preço de negócio — a margem sobre o custo real das APIs — será definido na fase de monetização, quando o produto abrir a terceiros.

Cada geração registra dois valores separados:

- **`cost_real_cents`** — o que o provedor de IA cobrou
- **`cost_charged_cents`** — o que foi debitado do usuário

Hoje são iguais. A diferença entre os dois é onde a margem vai morar no futuro, sem precisar mudar nada na estrutura.

O histórico financeiro é **append-only**: nada é apagado nem editado. Uma correção é sempre uma nova transação de estorno. Ver Decisão 5 em [`arquitetura.md`](./arquitetura.md).

---

## 7. Roadmap de fases

**Atualização de 24/12/2026.** Os ciclos abaixo registram a evolução do produto. O [mapa](MAPA.md) mostra o que está implementado. A geração inclui leitura do produto, direção comercial, estilos, provador, catálogo de vídeo e cópia de movimento. A validação real dos cinco modelos novos está reservada ao dono.

### Fase 0 — Fundação ✅ concluída

Autenticação, projetos/abas, canvas React Flow com salvar e carregar workflow, carteira e ledger de Sparks. O schema completo foi aplicado e verificado de ponta a ponta.

O que ficou entregue e verificado no navegador:

- Cadastro cria perfil e carteira automaticamente (por trigger no banco)
- Criar projeto cria seu workflow automaticamente (1 projeto = 1 workflow, por trigger)
- Canvas salva sozinho 1,2s depois de parar de editar, com flush ao trocar de aba
- Cada aba guarda seu próprio viewport (posição e zoom do canvas)
- Renomear, excluir (com cascata) e sair funcionam
- Sem sessão, as 9 tabelas respondem `42501 permission denied`

O débito de Sparks está construído mas ainda não é exercitado — ele só entra em uso quando existir geração (Fase 1).

### Fase 1 — Geração de imagem ✅ concluída (09/08/2026)

Node de geração, sistema de `@`, ingestão de assets, débito de Sparks e prompt duplo PT → EN/JSON — todos entregues e exercitados com gerações reais. Dois modelos de imagem validados contra a API: **Nano Banana 2** (padrão desde 10/08/2026) e **Nano Banana Pro**.

Duas diferenças em relação ao que esta fase previa no papel, ambas registradas em [`decisoes.md`](./decisoes.md):

- **Nodes de input tipados não existem, e não fazem falta.** A decisão N1 substituiu-os por conectores no próprio bloco de geração: referência é propriedade da geração, não passo do fluxo, e como node separado cada imagem custaria um retângulo e um fio.
- **O segundo modelo não veio por agregador.** `fal` continua previsto para vídeo (Kling, Seedance); para imagem, os dois modelos vêm direto da fonte, que é o critério da Decisão 2.

### Fase 2 — Entidades 🔨 começou antes da hora, de propósito

A tela do character sheet foi construída em 08/08/2026, **antes** da geração de imagem. O motivo: consistência de personagem é o diferencial do produto, e o sheet é a fundação dela — construir a geração primeiro significaria construí-la duas vezes, uma sem entidades e outra com.

Entregue e verificado no navegador:

- Cartão da personagem no canvas, com selo da versão ativa e indicador de rascunho com alterações não salvas
- Editor em overlay com as três camadas em abas, autosave do rascunho e selos de estado por campo
- Revisão dos campos inferidos um a um, com contador e navegação de um clique
- Versões: salvar (atômico no banco), ver versão congelada em somente-leitura, ativar versão antiga e carregar uma versão no rascunho
- Wizard de criação pelo caminho manual
- Imagens canônicas por upload manual
- **Motor de extração** (08/08/2026): foto de referência **ou** texto colado de outra plataforma preenchem o DNA visual, com selo verde no que foi visto e amarelo no que foi deduzido — este último com o motivo da dúvida. É a primeira integração de IA do produto e a primeira cobrança real de Sparks. A extração só preenche campos em branco: nada que o usuário decidiu é desfeito por uma máquina.

- **Compilador de prompt e geração canônica** (09/08/2026): o sheet vira prompt de identidade em inglês por uma função pura e determinística, com prévia ao vivo no editor e o placar do que ficou de fora. E a personagem ganha rosto: folha completa gerada só do DNA, vistas geradas com a folha como referência, com moldura de reference sheet e fallback automático de traje. Estreia da capability `image_gen` no catálogo e do adaptador do Google.

- **Nodes de geração no canvas** (09/08/2026): o estúdio deixa de ser fábrica de personagens e vira **linha de produção**. O bloco **Gerar Imagem** aceita a cena em português com menções `@`, referências anexadas com tipo e instrução, formato por canal e estilo; cada geração vira um node **Resultado**, que se liga na entrada de outro bloco e vira referência dele. Especificação: [`nodes-geracao.md`](./nodes-geracao.md).

  É aqui que o `@` deixa de ser promessa: mencionar uma personagem anexa o DNA compilado da **versão congelada** mais a folha completa como referência de imagem — a consistência que em ferramenta profissional é trabalho manual, feita por uma menção.

- **Produtos como cidadãos do Arsenal** (10/08/2026): o produto sai de "imagem solta na galeria" e vira **entidade**, ao lado das personagens — nome, até 5 fotos e uma instrução padrão. No canvas é um card com conector; o fio anexa todas as fotos ao bloco de geração **como uma unidade**, e o compilador as descreve como **um objeto fotografado de vários ângulos**, não como vários produtos. O card diz quantas vagas de referência ele ocupa antes de o fio ser puxado, e uma conexão que não cabe é recusada com o motivo na tela. No mesmo ciclo, todos os nodes ganharam o **mesmo cabeçalho** — ícone, nome, Duplicar e Remover.

- **O gerador refinado e os inputs como nodes** (10/08/2026): o bloco Gerar Imagem ganha **anatomia normativa em duas colunas** — a pergunta à esquerda, a resposta à direita —, com o custo no futuro do indicativo embaixo do botão que o gasta. Ganha **qualidade 1K/2K/4K** com preço por resolução vindo do catálogo, e **quantidade 1–4**, que são quatro requisições independentes com quatro cobranças e quatro jeitos de falhar (paralelismo medido: 1,3 s entre dois débitos).

  E o Arsenal deixa de ser prateleira de coisas para ser **prateleira de tipos**: a seção **Inputs** oferece Imagem, Produto, Pose/Ângulo e Character Sheet, e toda a configuração mora no card do canvas. A seção Produtos saiu — produto é rotativo, e cadastrar antes de usar cobrava um preço que a lista não pagava de volta. **Toda referência passa a ter node, sem exceção**, com a faixa do bloco virando espelho e nunca porta de entrada, e uma **chave** que silencia os inputs sem desmontar o fluxo.

**Este é o estado atual da Fase 2: a linha de produção existe de ponta a ponta.** Personagem → folha → menção → cena dirigida → imagem → a imagem vira insumo da próxima. Fecha também o que faltava da Fase 1 (o consumo do `@`), que dependia justamente destes nodes.

O que a linha ainda não faz, de propósito: mais de uma personagem por geração e vídeo — os dois chegam com o assíncrono, na Fase 2.5. *Mais de uma imagem por clique saiu desta lista em 10/08/2026: quatro imagens são quatro requisições, e nenhuma delas segura mais de uma geração dentro de um request, que era a razão inteira de esperar.*

Especificações: [`character-sheet.md`](./character-sheet.md), [`versionamento-entidades.md`](./versionamento-entidades.md), [`tela-character-sheet.md`](./tela-character-sheet.md), [`motor-extracao.md`](./motor-extracao.md) e [`geracao-canonica.md`](./geracao-canonica.md).

- **Estilo de renderização** (09/08/2026): lista fechada na Camada 2 com default fotorrealista, resolvendo o achado da primeira geração real — uma folha ilustrada com vistas fotográficas não é a mesma personagem. Virou a regra de compilação nº 11.

**Pendências de refinamento registradas** (a avaliar com mais gerações reais): fidelidade da posição de tatuagens no prompt; variedade das células de expressão da folha; e o fatiamento automático da grade da folha em slots individuais.

### O vestíbulo — dashboard, galeria e conta ✅ concluído (12/08/2026)

Até aqui, entrar no produto era cair direto num canvas infinito. Para quem já sabe o que está fazendo, é o atalho ideal; para quem chega, é uma tela sem nada para ler cuja primeira pergunta é "arraste um bloco" — o oposto do princípio de "simplicidade de leigo". O canvas foi para `/studio?p=`, e `/` passou a ser a porta da frente:

- **Projetos em cartões**, com a capa sendo a geração bem-sucedida mais recente — uma imagem reconhece um projeto que um nome digitado às pressas não reconhece. Contagens discretas, data da última atividade, e as ações de renomear e excluir no próprio cartão. A confirmação de exclusão diz **o que se perde e o que fica**, porque "excluir" faz qualquer pessoa supor que as imagens vão junto — e elas não vão.
- **Galeria geral**: tudo que o usuário já gerou, de todos os projetos, com selo de origem. É onde as **folhas canônicas** finalmente aparecem — elas não têm projeto, e por isso nenhuma galeria de projeto as mostrava.
- **Conta**: saldo em Sparks e o extrato do ledger, só leitura. Sem recarga nem pagamento, e a ausência é a verdade do produto — não existe billing ainda, e uma tela que oferecesse "comprar mais" sem ter para onde levar o clique seria pior do que uma que informa e cala.

**Nenhuma migration, nenhum conceito novo no banco:** o vestíbulo só apresenta o que a Fase 2 já produzia.

### A fila de gerações ✅ concluída (13/08/2026)

O bloco Gerar Imagem parou de travar no botão. Um clique **enfileira e volta**: dá para reconfigurar e disparar de novo enquanto o anterior corre, com teto de 4 imagens simultâneas e profundidade de 16 — que é o tamanho da grade de resultados.

- **A caixinha virou o visual da fila.** A coluna de resultados é uma moldura única no topo e 16 caixinhas abaixo, e a mesma caixinha percorre vazia → na fila → gerando → pronta → recusada. O painel de 4 slots se aposentou: o estado por imagem não sumiu, mudou de lugar.
- **A geração deixou de nascer como cartão no canvas.** O canvas é o desenho do fluxo, não o arquivo das tentativas; o cartão virou ato deliberado ("Usar no fluxo"), idempotente por imagem. Efeito colateral que vale mais do que parece: **gerar deixou de alterar o documento**.
- **Fila é intenção, ledger é fato** — virou emenda da invariante 5. O débito acontece quando a imagem **entra em execução**, nunca no enfileirar, e o saldo é conferido de novo na vez de cada trabalho.
- **O banco passou a avisar a tela** (Realtime), o que fecha o reload no meio de uma fila.

**Nenhuma migration.** E o que este ciclo constrói de verdade para a frente de vídeo é a **maquinaria da tela**, que é agnóstica de transporte — não uma fila-com-worker, que o vídeo não vai usar. O porquê está em [`decisoes.md`](./decisoes.md).

### Frente Vídeo — Ciclo 1 ✅ concluído (14/08/2026)

**A invariante 1 deixou de ser promessa.** Fila → webhook → Realtime existe, roda em produção e foi exercitado com dinheiro real: um clipe dirigido pelo dono, do clique ao vídeo na tela em 72 segundos, com o node e a bolinha da aba andando **sozinhos**, sem F5.

Na estreia, um modelo na configuração mais barata: Kling 2.1 image-to-video, 5s, 720p, 210 ⚡.

- **O bloco Gerar Vídeo** no canvas, com modelo, duração e preço vindos do catálogo (`ai_model_video_prices`), still espelhado do card conectado e prompt de movimento. `@` no prompt é recusado com a frase certa — o Kling recebe **uma** imagem, e ela já é a personagem.
- **A cobrança se parte em duas:** nada é cobrado no enfileirar; o débito acontece quando o vídeo existe, na mesma transação que o conclui. Auditado: lançamento único, com `created_at` idêntico ao `completed_at` da geração, e o asset no Storage **antes** da cobrança.
- **A fechadura do webhook é assinatura ED25519** conferida contra o JWKS da fal sobre o corpo bruto. Provada pela recusa, com causa nomeada no log.
- **A bolinha da aba** virou projeção mantida por trigger, e passou a andar ao vivo.
- **Dois defeitos encontrados a caminho, e consertados:** os canais do Realtime nasciam mudos (assinavam antes de o token do usuário chegar, e o servidor nunca registrava a assinatura), e o saldo na tela não escutava a carteira. O segundo foi achado pelo dono, na tela, depois da geração paga.

**Placar de custo do ciclo:** 2 vídeos, **420 ⚡** da carteira, **US$ 0,56** de fatura na fal. Margem **1,36×** confirmada contra fatura — a caixa de pricing venceu o readme. → [`decisoes.md`](./decisoes.md)

### Frente Storyboard — Ciclo 1: O Elo ✅ concluído (15/08/2026)

**O produto passou a contar histórias em capítulos.** Dado um vídeo pronto, o botão **"Continuar deste vídeo"** lê o último quadro do clipe e põe no canvas o capítulo seguinte inteiro — um Input de Imagem com o quadro e um Gerar Vídeo já ligado a ele, com o modelo herdado e o prompt vazio, esperando a direção.

- **Extrair não é gerar.** Nenhuma chamada a provedor, nenhuma linha em `generations`, nenhum lançamento no ledger, **zero Spark**. O quadro é lido no navegador — pelo `<video>`, que já é um decodificador — e a rota servidor foi medida e descartada: custaria 68 MB de bundle na Vercel para um trabalho de meio segundo.
- **Linhagem no banco.** `assets.derived_from_asset_id` e `derived_from_ms` dizem de onde vieram os pixels e em que instante. `source` continua respondendo outra pergunta — quem pôs o arquivo aqui —, e é o **dado**, nunca o rótulo, que identifica um derivado na galeria.
- **A leitura é gesto de quem está olhando.** Medido: o navegador **não decodifica vídeo em aba escondida**. Por isso não existe extração em segundo plano, e a recusa desse caso tem frase própria com o conserto dentro dela.
- **A prova do elo, com dinheiro real:** o capítulo 2 da @luna, gerado a partir do quadro extraído do capítulo 1, do clique ao vídeo em **66 segundos**. Rosto, cenário e traje **sobreviveram à emenda** — mesma tatuagem no pulso, mesma TV, mesma regata —, e o capítulo 2 recomeça praticamente no quadro em que o 1 parou.

**Placar de custo do ciclo:** 1 vídeo, **210 ⚡**, **US$ 0,28** de fatura. Uma migration, quatro commits. → [`decisoes.md`](./decisoes.md)

### Frente Storyboard — Ciclo 2: O Roteiro ✅ concluído (18/08/2026, selado pelo dono em 26/08/2026)

**O produto passou a escrever a história antes de desenhá-la.** Uma ideia em uma linha vira até dez **fichas de cena** estruturadas — ação com tempo, cenário próprio, enquadramento, transição, CTA do canal —, e cada ficha vira, num clique, o bloco Gerar Imagem que a desenha.

- **Ficha é dado, nunca prosa.** É a decisão que atravessa o ciclo: um roteiro em parágrafos obrigaria três motores — o compilador de imagem, o prompt de vídeo, a voz futura — a reinterpretar o mesmo texto cada um do seu jeito. Com `acao`, `cenario`, `enquadramento` e `transicao`, os três leem igual.
- **O modelo foi escolhido por medição, não por memória:** 47 chamadas reais, dois candidatos, R$ 1,34 do nosso bolso e zero Spark. O candidato 5× mais barato perdeu — *o roteiro é a coisa mais barata do pipeline e dirige a mais cara*.
- **A conta ganha da frase.** O modelo declarou "condensei de 6 para 6 cenas" sobre um roteiro intacto, e a correção não foi confiar melhor na prosa: foi gravar `cenas_no_original` e deixar a **conta** decidir se houve condensação. A tela lê o número; a frase entra só como ilustração.
- **A ponte, e o gesto que a define.** O ▸ na linha da ficha cria o bloco de imagem já preenchido e ligado por um **fio vivo**: editar a ficha reescreve o prompt do bloco. Cortar o fio é **assumir** o prompt — dali em diante ele é de quem cortou. Religar devolve o comando, e confirma antes quando há texto escrito à mão a perder.
- **A régua que ela move:** da ficha pronta até a imagem, o caminho caiu de **treze gestos para dois** — e cinco dos treze eram cópia manual entre duas telas, que é onde o cenário lembrado errado virava imagem paga errada.
- **E a ponte entregou geração, não tela.** O fechamento do dono foi uma **imagem paga de 75 ⚡** nascida da ficha pelo ▸, com a versão congelada da `@luna` resolvida no servidor e o `enquadramento` da ficha virando enquadramento da foto. Veredito: *a imagem é a cena.*

**Placar do ciclo:** 4 migrations, 8 commits, e **30 ⚡** gastos em roteiro (as duas gerações do fechamento da Fase 3) sobre custo real de 6 centavos, mais a **imagem de fechamento (75 ⚡ sobre 56 centavos)**. → [`plano-storyboard-c2.md`](./plano-storyboard-c2.md) · [`decisoes.md`](./decisoes.md)

**O que fica para o Ciclo 3 (A Máquina), agora prioridade absoluta:** reger as dez fichas de uma vez. Ela não existe para acrescentar capacidade — existe para **comprimir o fluxo a "uma ideia e alguns cliques"**, que passou a ser o critério de sucesso do produto em 17/08/2026.

### Frente Storyboard — Ciclo 3: A Máquina ✅ concluído (02/09/2026)

**O node maestro.** A Máquina lê as fichas que já estão no banco e conduz os motores existentes **em lote**: gera a imagem de cada cena, deixa o dono aprovar ou repetir cena a cena, e anima só as aprovadas — com a continuação encadeada pelo elo do Ciclo 1.

- **Ela não acrescenta capacidade.** Cada cena continua sendo uma geração normal, pelo mesmo Route Handler, com o preço do mesmo catálogo e a mesma linha de extrato. O que ela acrescenta é **caminho curto**.
- **A régua: 50 gestos → 9.** O lote de imagens tirou 6, o lote de vídeo tirou 35, e o template «Fluxo de Storyboard» — Roteiro + Máquina conectados e enquadrados num clique — tirou 3 da montagem em todo projeto novo.
- **Dois portões, e o custo fala a verdade multiplicada antes do clique.** Vídeo só de cena aprovada; saldo insuficiente recusa antes de gastar, dizendo quanto falta.
- **O incidente que redesenhou o motorista.** Um clique de 210 ⚡ virou **626 submissões** em 29/08. As quatro travas que saíram dali — uma submissão por cena por clique, limite do lote = tamanho do lote, nunca resubmissão automática, e o lote é uma lista fechada — têm cada uma a sua simulação vermelha→verde reexecutável. **Placar de 31/08: 630 ⚡, 3 clipes, 0 submissões acidentais.**

**O fechamento, e ele não fechou tudo.** O dono percorreu a régua do zero — 3 cenas, 870 ⚡ — e deu o veredito:

> **O fluxo ficou curto, mas para antes do fim — três "vídeo pronto" e nenhum vídeo.**

→ [`plano-storyboard-c3.md`](./plano-storyboard-c3.md) · [`nodes-geracao.md`](./nodes-geracao.md) §3.2

---

### Frente 1 — O produto diz o que é ✅ concluída (11/12/2026)

**O card de Produto passou a falar.** Ele tem Nome, Descrição e **«Ler a foto · N ⚡»** — a IA lê a primeira foto e escreve os dois, só no campo vazio, com o preço no botão —, e o que está escrito no card **vira palavra no pedido da imagem**.

- **O aviso de público** é a rede depois da leitura: destaca, sem apagar, palavras de público, gênero ou tamanho, com um clique para tirar.
- **A prova:** uma blusa lida (4 ⚡) apareceu numa imagem gerada (75 ⚡), com o veredito do dono. A peça **vestida** na personagem veio com o Provador, em 18 e 19/12.

→ [`plano-produto-diz.md`](./plano-produto-diz.md)

### Clientes e fluxos ✅ concluído (13/12/2026)

**Um cliente por vez, e vários fluxos dentro dele.** Na tela, o nível de cima é o **Cliente** — o perfil pessoal também é cliente — e as abas são os **Fluxos** dele: criar, renomear, excluir (menos o último), cada um com a sua bolinha de estado. Um toque no «+» cria um fluxo em branco e o abre; o Storyboard pronto está no Arsenal, em «Fluxo de Storyboard». No banco continua `projects` e `workflows`.

→ [`plano-clientes-fluxos.md`](./plano-clientes-fluxos.md)

---

## 7.1 A ordem daqui em diante — **mora no [`ROADMAP.md`](./ROADMAP.md) §4**

**Desde 16/12/2026 vale a ordem do produto à venda**, T0 a T7 ([`plano-tiktok-shop.md`](plano-tiktok-shop.md)): a publicação voltou para a frente. O que segue conta o caminho até ela.

**Reordenada pelo dono em 13/12/2026.** De 16/09 até ali ela era medida até **o primeiro post publicado
pelo sistema**; agora a régua é **o sistema pronto para o dia a dia de geração — vídeo primeiro, com
escolha de modelo** —, com os estilos de vídeo logo atrás, a Publicação por último e o Modo Rápido
estacionado. A fila vive num lugar só — o §4 do ROADMAP, que toda frente atualiza ao fechar —, e esta
seção aponta para ela em vez de copiá-la: duas listas da mesma fila são duas chances de divergir, e
foi exatamente o que aconteceu aqui entre 16/09 e 26/09, com esta seção mostrando a ordem velha.

**Em curso:** o **catálogo aberto, vídeo primeiro**, com o plano aprovado em 14/12 — os testes pagos esperam o áudio pronto
([`plano-catalogo-aberto.md`](plano-catalogo-aberto.md)) — mais modelos de
vídeo da fal, à escolha —, e começa pelo plano em `docs/`, conferido pelo dono (regra 9 do
[`CLAUDE.md`](../CLAUDE.md)).

**O que a ordem de 02/09 virou** — ela ia de A a F:

- **A · O vídeo final** — ✅ **fechado em 06/09/2026**: a Máquina termina em **um vídeo montado**, sem
  Spark. → [`plano-video-final.md`](./plano-video-final.md)
- **A′ · `fix:` o produto da ficha** — ✅ **fechada em 07/09/2026**: a foto do produto chega ao
  provedor, provada pelo banco a 90 ⚡. A fidelidade não chegou junto — a palavra «blusa» nunca entrou
  no texto — e virou a frente 1. → [`plano-fix-produto.md`](./plano-fix-produto.md)
- **B a E · Catálogo aberto, Modo Take, Voz e áudio, passe de UI/UX** — continuam na fila,
  **depois** do primeiro post. O Catálogo, que era o primeiro, passou para depois do post em 16/09:
  nenhum post precisa de um segundo fornecedor de imagem.
- **F · Publicação** — em 16/09, de último para o **fim do caminho**: é ela que publica o post, e o
  caminho passou a ser medido até ele.
- **13/12/2026 — a ordem mudou de novo:** o Catálogo aberto voltou para o começo (vídeo primeiro), os
  **estilos de vídeo** (UGC, POV, unboxing, provador) entraram logo atrás, a Publicação foi para o fim —
  com sistema próprio do TKS — e o Modo Rápido, que em 16/09 era a frente 2, ficou **estacionado**.

**A visão registrada, sem data:** **Smart Edit** — uma campanha, N produtos: trocar o produto no vídeo sem regenerar —, edição por trecho, e modelo 3D como referência de movimento.

### Fase 2.5 — Storyboard + Vídeos 📌 conversa dedicada

Registrada a pedido do Jorge, **depois dos nodes de geração**: storyboard cena a cena e geração de vídeo, que chegam junto com a estreia do **padrão assíncrono** (fila → webhook → Realtime). A geração canônica pôde ser síncrona porque uma imagem 2K leva de 20 a 40 segundos e cabe no tempo de função; vídeo não cabe, e é ali que o assíncrono deixa de ser opcional.

> **A metade do vídeo está entregue desde 14/08/2026**, e a **continuação a partir do último frame desde 15/08/2026** (Frente Storyboard, Ciclo 1). O que resta desta conversa é o **node de Roteiro** — ideia → fichas de cena estruturadas — e a **Máquina de Storyboard**, o node maestro que rege os motores existentes em lote. Depois, a voz. O mapa dos três nodes de vídeo (Gerar Vídeo · Motion Control · Máquina de Influencers) e a visão da frente inteira estão registrados em [`decisoes.md`](./decisoes.md).

### Fase 3 — Vídeo e voz

Entregues geração a partir de imagem, continuação pelo último quadro, storyboard e [Motion Control](plano-modelos-movimento.md) com seis rotas. [Voz e sincronia labial](plano-voz.md) permanecem planejadas.

### Fase 4 — Canais e monetização

Presets por canal, criativos de anúncio (estáticos e UGC) e preparação multiusuário: margem sobre custo e cobrança.

---

## 8. Fora de escopo, por decisão

- **Face swap de pessoas reais.** Os personagens são 100% sintéticos. Ver Decisão 7 em [`arquitetura.md`](./arquitetura.md).
