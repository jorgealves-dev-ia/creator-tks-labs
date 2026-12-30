# Nodes de Geração no Canvas — Especificação v1

> **Creator TKS Labs** · Decisões N1–N5 aprovadas pelo Jorge.
> Destino: `docs/nodes-geracao.md`, referenciado pelo índice do `CLAUDE.md`.
> Complementa: `docs/geracao-canonica.md` (compilador, moldura, estilo), `docs/versionamento-entidades.md` (resolução do `@`), `docs/motor-extracao.md` (catálogo, seletor de modelo). Insumo: a inspeção do fluxo profissional do Magnific — cuja consistência é manual; a nossa é o `@`.

---

## 1. O que este documento define

O estúdio deixa de ser fábrica de personagens e vira **linha de produção de conteúdo**: o node **Gerar Imagem** no canvas (prompt em português com menções `@`, referências anexadas com instrução, formatos por canal), o node **Resultado** (imagens geradas viram peças conectáveis do fluxo) e a compilação de canvas — o momento em que o `@` é finalmente consumido.

## 2. As decisões

**N1 — Conectores no node, não node de referência.** Nada de peça separada para referências: o node de geração exibe **conectores visíveis na borda**; o clique já abre a ação certa (imagem → seletor com galeria/upload; a área de prompt vive dentro do node). Referências anexadas aparecem numa faixa de miniaturas com **"+"** para adicionar mais. *(Decisão do Jorge, inspirada na inspeção do Magnific e melhor que a proposta original de node separado.)*

> **T1e e E6 — os conectores ganharam nome (T1e de [`plano-tiktok-shop.md`](plano-tiktok-shop.md)).** O Gerar Imagem
> tem sete portas na borda esquerda, de cima para baixo — Personagem, Cena, Produto, Cenário, Pose, Referência, Texto —, e
> desde a E6 o Gerar Vídeo tem quatro — Imagem de partida, De costas, Movimento, Texto —, cada uma na cor do que recebe, com o nome à vista
> enquanto vazia e um «+» que cria o card daquele tipo já ligado. **O clique no buraquinho deixou de abrir o seletor:**
> quem faz isso agora é o «+» da porta Referência (e o «+» da faixa, que continua). **A porta é desenho:** o fio guardado
> é o de antes, e a numeração das referências continua sendo a ordem dos fios.

**Movimento.** A porta recebe um único `input-motion`. O fio alterna a lista de modelos e preserva a escolha comum. O servidor confere trecho, preço e compatibilidade. A saída para Resultado fica atrás de Continuar. Consulte o [guia de geração](guia-de-geracao.md) e as [portas](../src/lib/canvas/ports.ts).

**N2 — `@` só resolve personagem congelada.** Digitar `@` no prompt abre o seletor de personagens com versão salva; `@luna` = versão ativa, `@luna@v2` = específica; rascunho nunca (regra herdada do versionamento). Mencionar anexa automaticamente: identidade e restrições conforme o plano e o visual. A [seleção de referência](../src/lib/generation/identity-image.ts) pode usar foto específica em vez da folha completa. **Uma personagem por geração na v1** (multi-personagem = registrado para depois; consistência dupla é problema próprio).

**N3 — Formatos por canal.** Presets nomeados por intenção ("Stories · 9:16"), mapeados às proporções reais que a API do modelo aceita (conferidas na documentação na implementação; alvo sem suporte exato mapeia para a proporção suportada mais próxima, com o número real visível — nunca mentir a proporção).

**N4 — Produto anexado direto; descrição como reforço opcional futuro.** O modelo vê a foto real do produto (fidelidade máxima). O botão "extrair descrição do produto" fica como pendência registrada — constrói quando a consistência pedir.

> **N4, a pendência cumprida — 23/11/2026.** A consistência pediu: em 07/09 saiu um vestido onde a foto era uma blusa. O botão existe e se chama **«Ler a foto · N ⚡»**, no Input de Produto (§3.1) — a foto continua indo ao modelo, e agora o card também **diz o que o produto é**.

**N5 — Uma imagem por clique, síncrono.** O padrão provado da canônica. Quantidade x3/x5, listas e lote chegam com o assíncrono (conversa Storyboard + Vídeos). Este ciclo também **quita a dívida do `prompt_compiled`**: o estilo entra na estrutura, não só no texto.

> **N5 revisada em parte, 10/08/2026.** A **quantidade 1–4 chega antes do assíncrono**, porque não precisava dele: quatro imagens são **quatro requisições independentes**, cada uma com a sua linha, o seu débito e o seu jeito de falhar — tecnicamente idênticas a quatro cliques. Nenhuma delas segura mais de uma geração dentro de um request, que era a razão inteira da regra. **O assíncrono continua reservado e obrigatório para vídeo**, onde uma única geração já não cabe no `maxDuration`. O que mudou junto foi o transporte: rota HTTP em vez de Server Action, porque Server Actions são serializadas pelo cliente do React — ver [`arquitetura.md`](./arquitetura.md#do-bloco-ao-resultado) e a entrada datada em [`decisoes.md`](./decisoes.md).

---

## 3. O node Gerar Imagem (anatomia)

> **Uma coluna desde 16/12/2026 (T1c — [`plano-tiktok-shop.md`](./plano-tiktok-shop.md), aprovada pelo dono).** Os dois
> blocos, Gerar Imagem e Gerar Vídeo, têm a mesma ordem, numa coluna de **400 px** (era 672), de cima para baixo:
>
> 1. **Cabeçalho** — o de sempre, com um **selo** no canto: Pronto · Gerando · Falta algo (o mesmo «não dá» do botão).
> 2. **Resultado** — a moldura quadrada, agora de **374 px** (era 291 na imagem, 280 no vídeo), com a animação da T1b.
> 3. **Recentes** — na imagem, uma fileira de **5** caixinhas; «Ver as 16» abre a grade da §5.2 dentro do bloco. No vídeo,
>    a lista de trabalhos de sempre, sob «Continuar deste vídeo».
> 4. **Prompt** — caixa de **4 linhas**, com Colar, Copiar e Ampliar (12 linhas) no alto e o contador embaixo; o `@` segue.
> 5. **Linha amarela** — um lugar só para o que vai dar errado: o teto de referências, o produto mudo, a foto de costas
>    que falta, a fila cheia, o saldo comprometido, a última recusa. Vazia, não ocupa espaço.
> 6. **Motor** — imagem: modelo na linha inteira e, embaixo, formato · qualidade · quantidade. Vídeo: a barra de
>    configuração de 14/12, sem o título.
> 7. **Etiquetas** — estilo e personagem (um clique abre os Ajustes) e a faixa das referências com a chave; no vídeo, a
>    imagem de partida e «De costas».
> 8. **Botão com o preço** — «Gerar Conteúdo · 75 ⚡», e embaixo dele a linha de custo e saldo, igual à de antes.
> 9. **Ajustes ▾** — **nasce fechado** e, fechado, diz quantos estão em uso («Ajustes · 3»). Aberto, fica **dentro do
>    bloco**, e a tela enquadra o bloco inteiro quando ele deixa de caber. Na imagem: estilo, personagem, Visual e os
>    ajustes de cena (ou os do estilo). No vídeo: o estilo e os ajustes dele.
>
> **O que não mudou** é o resto desta seção: o preço antes do clique, a chave que nasce desligada, a faixa espelho, N
> pedidos independentes. **E o pedido ao modelo é o mesmo**: as peças mudaram de lugar, não de conteúdo — conferido linha
> a linha no código que monta o pedido. A anatomia de 10/08, abaixo, fica como registro do porquê de cada regra.

> **Reordenada em 10/08/2026 (Canvas 4).** A anatomia abaixo é normativa: ela é a estrutura do bloco, não uma sugestão de layout. A anterior — resultado em cima, prompt no meio, configuração embaixo, custo no canto do cabeçalho — abria o card pela **resposta** e deixava a pergunta por baixo dela, e punha o preço a três centímetros do botão que o gasta. A referência é o padrão do Studio Oikos: configuração no topo, chave de inputs, prompt grande, botão, resultado.

**Cabeçalho** (linha inteira) — o padrão universal de todos os nodes: ícone + nome + Duplicar + **lixeira**, esta **sempre com confirmação** (ver as notas de 10/08 em [`decisoes.md`](./decisoes.md)).

**Corpo em duas colunas.** A pergunta à esquerda, a resposta à direita.

**Coluna esquerda**, de cima para baixo:

0. **Estilo** e **Personagem**, lado a lado, no alto *(15/12/2026 — §3.3)*. Com estilo marcado, os ajustes dele vêm logo abaixo, e o prompt principal recolhe em **«Dizer algo a mais»**.
1. **Configuração**, lado a lado onde couber: **modelo** (linha inteira — seletor reutilizável, capability `image_gen`, preço visível) · **formato/canal** (presets da seção 7) + **Visual** — o estilo de renderização, que até 15/12/2026 se chamava «Estilo» na tela (herda o default da personagem mencionada; sobrescrevível aqui — a hierarquia da regra 11: o node escolhe *qual*, nunca *nenhum*; sem personagem mencionada, default fotorrealista) · **qualidade** + **quantidade** · **ajustes de cena** em pares.
2. **Chave "Ativar Inputs de Referências"** + as miniaturas espelhadas dos inputs conectados.
3. **Prompt principal** — rótulo "Prompt principal", placeholder "Insira aqui sua instrução…", caixa de seis linhas com contador de caracteres, suporte a `@`. A menção é **opcional**: sem ela, gera livre com o default fotorrealista.
4. **Botão "Gerar Conteúdo".**
5. **Custo e saldo**, logo abaixo do botão e no futuro do indicativo — "Custará 3 × 75 = 225 ⚡ · Saldo: X ⚡". O custo fala a verdade **multiplicada** antes do clique.

**Coluna direita — o painel de resultado.** Moldura **quadrada de tamanho fixo**, independente da proporção gerada: a imagem se ajusta dentro (`contain`), vertical, horizontal ou quadrada. Vazia, ela diz "A imagem aparecerá aqui"; o clique abre o lightbox. Sob ela, a **grade de dezesseis caixinhas** da §5.2.

> **A moldura de 4 slots se aposentou em 13/08/2026** *(decisão do fundador, ciclo Fila de Gerações)*. Até aqui o painel se dividia em até quatro — um preenchia o quadrado, dois o partiam ao meio, três ou quatro caíam na grade 2×2 —, cada slot com o seu estado, porque cada imagem é a sua requisição, a sua cobrança e o seu jeito de falhar. **O estado por imagem não sumiu: mudou de lugar.** Quem o mostra agora é a grade logo abaixo, onde a caixinha é o visual da fila. A moldura ficou com o trabalho que só ela faz bem — mostrar **uma** imagem grande o bastante para se julgar. Quatro miniaturas de 100px dentro de um quadrado nunca responderam à pergunta "ficou boa?".

**Conectores na borda (sempre visíveis):**
- **Entradas de imagem** (lado esquerdo): aceitam conexão de um node Resultado (encadeamento) e de um node de Input, e no clique abrem o **seletor de referências**.
- **Saída** (lado direito): liga ao(s) node(s) Resultado gerados.

**Ajustes de cena · opcional** *(acrescentado em 10/08/2026):* seção recolhida dentro da configuração, com três seletores — **ângulo de câmera** (§5.27 do character sheet), **iluminação** (§5.24) e **expressão** (§5.20). Todos começam em **Auto**, que é o comportamento de sempre: quem decide são o prompt e a personagem. Escolher qualquer coisa diferente de Auto é exercer a hierarquia da regra 4 (node > sheet) — ver as regras da seção 6. A seção abre sozinha quando o bloco já tem ajuste salvo e, recolhida, mostra quantos estão em uso: um controle que muda o resultado não pode ficar escondido depois de escolhido.

**A chave Input "Referências"** *(10/08/2026 — reversão registrada em [`decisoes.md`](./decisoes.md)).* Fica **sempre visível** na faixa, com um **?** ao lado que explica em uma frase de onde vêm os inputs e como usá-los.

- **Ligada:** as referências entram na compilação.
- **Desligada:** os inputs **permanecem conectados e visíveis**, as miniaturas ficam acinzentadas, e a geração **não envia nenhuma referência** — só prompt, `@` e configuração. É mute de mesa de som, não desconectar o cabo.

**Ela nasce desligada, e conectar nunca a liga sozinha.** O caso base deste bloco é gerar sem referência nenhuma — "uma imagem de um cachorro" —, e ligada por padrão trataria a exceção como regra. Quem quer que os inputs entrem, liga. Para quem acabou de conectar um input com a chave desligada, um **shimmer percorre o rótulo e a chave três vezes e para**: chama o olho sem virar aviso permanente, que é o trabalho do selo amarelo ao lado.

Três detalhes que a chave não pode errar:

1. **O contador diz o que vai viajar.** Desligada, as referências anexadas contam zero — mas a folha de uma personagem mencionada continua contando uma, porque ela não é input de referência: é a âncora do `@`, e a chave não tem opinião sobre o `@`. Dizer "0 de 6" com uma imagem a caminho seria a faixa mentindo no único lugar onde ela existe para dizer a verdade.
2. **O teto continua contando tudo o que está anexado**, mudo ou não. Tem que contar: religar a chave nunca pode produzir um bloco com mais imagens do que o modelo aceita.
3. **`prompt_compiled` grava o estado.** `referencias_mudas: { quantidade, asset_ids }` fica ao lado de `referencias: []`. Referência muda **≠** ausência de referência: a imagem que sai é a mesma nos dois casos, o motivo de ela ter saído assim não é, e só um desses dois registros consegue explicar por que alguém anexou quatro fotos e recebeu um rosto sem nenhuma delas.

**Cada miniatura diz de que card ela veio** *(11/08/2026 — item 2a da D1).* O tooltip nomeia o input de origem: `Imagem 2 · Input de Imagem`, `Imagem 3 · Input de Pose/Ângulo`, `Input de Character Sheet`, `Input de Produto: {nome}`. Antes ele lia "grupo ⇒ produto" e chamava **tudo** de "Produto:" com nome vazio — todo card de input carimba o id do node como id de grupo, e um grupo de um continua sendo um grupo. Pela mesma razão, a moldura tracejada e o `✕` de "remover o card inteiro" passam a valer só para slots com **mais de uma imagem**: a moldura existe para dizer "estas várias são uma coisa só", e em volta de uma foto sozinha ela dizia isso sobre nada. E o painel da miniatura, que anunciava "Tipo fixo: Produto" para qualquer card, agora diz **"Definido no card: {input} · {chip}"** — o chip continua sendo decidido no card, que é a regra; o que mudou é ele parar de mentir sobre qual card.

**A folha da menção aparece como imagem 1** *(11/08/2026).* Miniatura tracejada, sem `✕`, sem chip, sem instrução, com tooltip `Folha da @luna · âncora` — e sem acinzentar quando a chave está desligada, porque o mute silencia inputs de referência e a âncora do `@` não é um deles. Ela existe para responder à pergunta que os números levantavam: por que a primeira miniatura removível se chama "2"? O contador já dizia "a folha conta uma"; agora dá para ver a imagem que ele conta.

**Cada referência anexada carrega:**
- a imagem (do upload, da galeria ou de um Resultado conectado);
- **tipo opcional** (chip): produto · roupa · cenário · pose · **estilo visual** · outro — orienta a frase compilada ("the product shown in reference image 2, held in her hands"). *Estilo visual (10/08/2026) é o primeiro tipo sobre o **como** e não sobre o **quê**: a cláusula manda casar estilo, clima, color grading e luz da referência e **proíbe copiar o sujeito ou o conteúdo** — sem a proibição, "use o estilo" degenera em "copie a imagem";*
- **instrução opcional** em português ("desta imagem, pegue apenas o cenário") — traduzida na geração e compilada como diretiva da referência. *(Pedido original do PDF do projeto, validado pela inspeção.)*

Limite de referências por geração: o máximo que a documentação oficial do modelo permitir (conferido na implementação), com a folha do `@` contando no total e a UI dizendo o limite.

## 3.1 Os nodes de Input *(10/08/2026)*

**A seção "Inputs" do menu lateral é uma prateleira de tipos, não de coisas.** Cada item é só ícone + nome; clicar ou arrastar faz o node nascer no canvas, e **toda** a configuração — imagem, propósito, instrução — acontece no node. O motivo está em [`decisoes.md`](./decisoes.md): produto é rotativo, e um estoque permanente de fotos no menu obrigava a cadastrar antes de usar, em troca de uma lista que ninguém queria.

**Input de Imagem** (o primeiro tipo): uma imagem, um propósito da lista fechada de tipos de referência, e uma instrução opcional em português. Cabeçalho padrão, e **só saída** — um input é algo que você entrega a um bloco; nada é entregue a ele, e por isso não há conector na esquerda.

**A moldura do Input de Imagem mostra a foto INTEIRA** *(01/10/2026)*. É um quadrado que **não muda de tamanho**, e a imagem cabe dentro dele sem corte (`contain`) — a mesma regra da moldura de resultado (§3). Até aqui ela preenchia o quadrado cortando (`cover`): um print em retrato de 227 × 332, colado em produção, apareceu **quadrado**, com 31,6% da altura escondida, e parecia que o envio tinha cortado o arquivo. Não tinha — arquivo e miniatura estavam íntegros no Storage, medidos; só a moldura cortava. **O card não detecta formato:** não calcula proporção, não nomeia 1:1, 4:5 ou 9:16 — isso é da frente de formatos.

**A regra vale para os quatro cards de Input** *(02/10/2026, decisão do dono)*. **Pose/Ângulo**, **Character Sheet** e **cada foto do Produto** cortavam do mesmo jeito — e no de Pose o corte pesava mais: a pose é o corpo inteiro, e um quadrado cortando uma figura de pé mostrava o tronco. De uma foto 9:16, as três molduras escondiam **43,8%** da altura; agora mostram a foto inteira (`contain`), num quadrado que continua do mesmo tamanho. *Sempre foi só a prévia: o provedor recebe o arquivo inteiro.* E os quatro cards pedem a foto **pelo mesmo código** (`use-input-picture.ts`) — «igual» só é verdade enquanto há uma cópia só.

Três regras que valem para todo tipo de input:

1. **O fio é vivo, não uma fotocópia.** Editar o input — trocar a imagem, mudar o chip, reescrever a instrução — atualiza **todo bloco que já o recebeu**. Sem isso, o card no canvas e a miniatura na faixa seriam duas coisas diferentes, e o canvas estaria mentindo sobre o que vai fazer. O grupo é substituído **na posição em que já estava**, porque os números do prompt compilado são posições nessa lista e uma edição que embaralhasse a ordem repontaria em silêncio toda instrução seguinte.
2. **Cada input carrega um `groupId` igual ao id do próprio node**, mesmo entregando uma imagem só. Para uma imagem isso não muda nada no prompt — um grupo de um lê igual a uma imagem solta —, e compra a única coisa que casar por id de asset não compra: cortar **este** fio desanexa **estas** imagens, mesmo quando a mesma foto chegou duas vezes por dois cards diferentes.
3. **A moldura e o nome do grupo só aparecem quando há mais de uma imagem.** São eles que dizem "estas várias são uma coisa só"; um grupo de um não é várias, e um input entregando uma foto deve parecer uma foto.

**O "+" da faixa cria um Input de Imagem conectado**, à esquerda do bloco e com o seletor aberto — não anexa imagem direto. **Toda referência tem node, sem exceção**, e por isso a **faixa é espelho e nunca porta de entrada**: o que ela mostra existe no canvas, sempre.

**Colar e soltar criam Inputs de Imagem** *(27/09/2026, F1a da Frente 1 — [`plano-produto-diz.md`](plano-produto-diz.md))*. **Ctrl+V** no canvas e **soltar arquivo** do disco criam um Input de Imagem por foto — **solto, sem fio** (quem decide o que ele alimenta é a pessoa, como no menu), no ponto do gesto (colar: sob o ponteiro, ou no centro da vista se o ponteiro está fora do canvas), lado a lado e selecionados. O card guarda **só o asset** — `{ assetId, kind: null, instrucao: "" }`, a forma do «Continuar deste vídeo» —, nunca um nome. **Mesmo caminho do botão «Enviar imagem»**: mesma função de envio, mesmo Storage, mesma miniatura, mesmo registro, mesmos limites — **só JPEG, PNG e WebP, lidos nos bytes; até 10 MB; até 5 por gesto**, e o gesto que quebra uma regra é **recusado inteiro**, com a frase dizendo o porquê e que **nada foi enviado**. **O que não entra:** colar **dentro de um campo de texto** continua sendo colar texto, e um `<dialog>` aberto também não recebe; um **link** arrastado de outra aba é recusado em palavras (buscar endereço de terceiros seria um segundo caminho); **o *endereço* de uma imagem, colado**, também — *(01/10/2026)* no menu do navegador «Copiar endereço da imagem» é vizinho de «Copiar imagem», e até aqui esse colar era silêncio; agora o canvas responde *«Isso é o endereço da imagem, não a imagem. No site, use «Copiar imagem» e cole aqui.»*, e continua sem buscar endereço nenhum (um endereço só, de `http(s)`, `data:image/`, `blob:` ou `file:` — uma frase colada, mesmo com link dentro, segue sem resposta); um arrasto que começou na própria página não é arquivo de fora. **O rótulo na galeria:** o nome do arquivo, sem a extensão; a imagem **sem nome** (o `image.png` que o navegador inventa para um print) vira **«Colada · dd/mm hh:mm:ss»**, na hora local de quem colou. **O rótulo nunca entra no prompt nem preenche o Nome de um produto.** O aviso do gesto mora no próprio canvas, porque o gesto não tem bloco por onde falar — **logo abaixo da barra de abas** *(01/10/2026: da F1a até aqui ele nascia no topo do canvas, que passa por baixo da barra, e nenhuma frase de colar ou soltar chegava a ser vista; achado da prova ao vivo — [`decisoes.md`](decisoes.md))*.

**A foto aparece na hora; o card, quando o arquivo chega** *(01/10/2026)*. Colar ou soltar põe no canvas, no mesmo instante, uma **prévia local** de cada foto — desenhada do arquivo que o navegador já tem na mão, no ponto exato em que o card vai nascer, com o contorno do card e «Enviando…» no cabeçalho. **A prévia não é um node:** não entra no grafo, o autosave não a vê, não se liga, não se move, não se salva — *um card existe quando o asset existe*, e um gesto que falha deixa o canvas exatamente como estava. Quando o envio termina, o card nasce no mesmo ponto e **recebe emprestado o mesmo endereço de memória** que a prévia mostrava, até a imagem de verdade carregar — a moldura não pisca entre uma e outra; o endereço (`blob:`) vive só na aba, **nunca no `data` do card** (decisão 3). **Se o envio falha, a prévia sai** — e o que tinha subido já saiu do Storage, na mesma chamada. *E trocar de projeto no meio do envio não põe mais o card no projeto errado: a foto fica na galeria, e o card não nasce num canvas que não é o do gesto.*

**E o botão «Enviar imagem» do seletor empresta a foto do mesmo jeito** *(02/10/2026)*. Fora do card de Produto (logo abaixo), colar e soltar criam sempre um Input de Imagem; nos cards de **Pose** e **Character Sheet** a foto entra **só pelo seletor** — então é o seletor que deixa o arquivo recém-enviado emprestado ao asset que ele virou (`lib/canvas/picker-upload.ts`). O card que recebe esse asset desenha a foto na hora, em vez de «Carregando…» (ou de um quadrado vazio, no Produto) enquanto o link é assinado, e a solta quando a imagem de verdade carregou. **Nada é emprestado quando o envio falha** — não há asset a quem emprestar —, e uma foto enviada e não escolhida é solta sozinha aos 120 s. Uma foto **escolhida da galeria** segue como era: o arquivo não está na aba, e o card espera o link.

**No card de Produto, colar e soltar põem a foto no próprio card** *(30/12/2026, pedido do dono — [plano dos produtos](plano-tiktok-produtos.md), §3)*. Mesmo envio, mesmos limites; muda só o destino, decidido **no instante do gesto**, nesta ordem:

1. **o card sob o ponteiro** — e, se o ponteiro está em Frente, Costas ou Lado, aquele lugar; lugar ocupado troca de foto, e a antiga segue na galeria;
2. ao colar, **o card cujo Nome está sendo escrito** — só quando o que se cola é imagem sem texto junto; com texto, o texto vence;
3. **o único card marcado**, se for de Produto e estiver à vista — e aí o canvas diz *«Foto em «nome».»*;
4. nada disso: nasce um Input de Imagem, como sempre.

**Segurar Ctrl (ou ⌘) acende o destino** antes de colar; arrastar um arquivo também. Ao voltar à janela, o ponteiro só volta a escolher card depois de se mexer. A foto sem lugar entra em «Outras fotos» com a pergunta **«Marcar o lado (opcional)»** aberta. **O que não cabe é cortado antes do envio**, e o canvas diz quantas ficaram de fora; com o card cheio, com o gerador sem vaga ou com a leitura da foto em andamento, nada sobe. O card é conferido de novo na chegada: se foi apagado ou encheu no meio do caminho, a foto fica na galeria, e a tela diz. Com a janela de fotos do card aberta, colar também vale: por um lugar, a janela fecha e a foto entra nele; pelo «+», entram a colada e as já marcadas. Um Ctrl+Z desfaz.

**O envio sempre termina, e a falha de rede ganha «Tentar de novo»** *(01/10/2026)*. Cada passo que espera a rede tem teto — o da transferência é generoso e proporcional ao tamanho (60 s + o tempo do arquivo a 32 kB/s; [`arquitetura.md`](arquitetura.md), decisão 3). Passou do teto, ou a rede falhou: o aviso do canvas diz *«O envio não terminou a tempo e foi cancelado.»* (ou *«Não foi possível enviar a imagem.»*) **com o botão «Tentar de novo»** — e esse aviso **não some sozinho**; tem um ✕ para fechar. O clique reenvia **só o que falhou**, sem colar de novo, com o rótulo do instante em que foi colado, e o card nasce **ao lado** dos que já entraram. **O botão só existe para o que uma segunda tentativa resolve:** um arquivo cujo tipo os bytes desmentem e uma sessão expirada não o ganham. No seletor, o mesmo botão reenvia o arquivo sem escolhê-lo no disco outra vez. **É um clique, nunca um efeito** — nada é reenviado sozinho.

### O Input de Produto — a anatomia, com a leitura da foto *(23/11/2026, F1 da Frente 1)*

O card diz **o que o produto é**, em palavras — porque *nome não é foto*: sem a palavra «blusa», o modelo de imagem já desenhou um vestido a partir da foto de uma blusa (Frente A′, 07/09). O plano, as medições e o contrato de leitura estão em [`plano-produto-diz.md`](plano-produto-diz.md); aqui fica o que é **normativo na tela**.

**[P6.1 em homologação local](plano-produto-p61.md).** O resumo abaixo do Nome distingue campos preenchidos e abre a revisão opcional. Em novas leituras, a v3 descreve somente a primeira foto. O provador aproveita nome e descrição complementares uma vez por grupo. Os demais modos mantêm a prioridade da descrição.

**A ordem original, de cima para baixo:** **Nome** (até 120 caracteres) → **Fotos** (até 5, «N de 5») → **Descrição** (até 2.000, com contador) → **o aviso de público**, só quando há o que avisar → **Modelo de leitura** → **«Ler a foto · N ⚡»** → a frase do que o clique vai fazer, ou do que fez → «Ocupa N referências no bloco».

1. **A Descrição é a antiga «Instrução», maior** — a mesma chave `instrucao` no `data` do card, então o texto de um card antigo abre no campo novo sem migração de dado. Três portas levam a ela e ao Nome: **digitar, colar e ler a foto**. O teto (2.000) é o mesmo do card, da rota de geração e do contrato de leitura — uma constante só (`lib/product-reading/limits.ts`) —, e colar além dele **corta dizendo quantos caracteres ficaram de fora**: nunca em silêncio.
2. **O preço mora no botão, e vem do catálogo** (`ai_models.extraction_sparks`). É o número que a R1 manda comparar antes do clique — *se o botão não disser o esperado, o clique não acontece*. Sem modelo selecionável o botão diz só «Ler a foto», fica desligado e explica por quê.
3. **Só no vazio** (invariante 11). A leitura escreve Nome e Descrição **apenas no campo em branco**: os dois vazios → «2 preenchidos»; um cheio → «1 preenchido · 1 preservado»; **os dois cheios não existem como clique** — o botão fica desligado, dizendo *«Nada em branco para a leitura preencher — apague o que quiser que ela escreva»*. Uma leitura que não pode escrever nada seria uma leitura paga por nada, e o servidor recusa o mesmo pedido se ele chegar sem passar pelo botão.
4. **Um clique, no máximo uma chamada e um débito.** O card é marcado como «lendo» antes da primeira espera; nada é refeito sozinho — o que uma falha oferece é o botão de novo. **Recusa e falha não cobram**, e dizem «Nada foi cobrado.». A única frase que não afirma nada sobre cobrança é a da **resposta perdida**: a leitura pode ter sido feita e cobrada, então o botão fica desligado e o card oferece **«Conferir · 0 ⚡»**, que pergunta ao servidor pela leitura **daquele** clique.
5. **A leitura lê a primeira foto, e a lê do Storage** — nunca bytes que o navegador mandou. O tipo é lido nos bytes; a foto viaja como está guardada e só é reduzida quando o provedor a recusaria (mais de 7 MB ou de 8.000 px de lado). Com mais de uma foto, o card avisa: *«A leitura lê só a primeira foto.»*
6. **O seletor lista os modelos de `extraction` do catálogo, e só é selecionável quem tem adaptador de leitura de produto e chave** — os outros aparecem apagados, «(sem chave)» ou «(em breve)». **Ele abre no padrão da lista de produto** (`ai_models.is_product_reading_default` — hoje o Gemini 3.7 Flash, a 4 ⚡) e, se esse padrão não puder rodar, **não escolhe outro sozinho**: *padrão é o que acontece quando ninguém escolhe*, e o primeiro modelo utilizável da lista custa 20 ⚡. O card lembra o modelo escolhido em `data.modelId`.
7. **O que a leitura grava no card:** o texto (`nome`, `instrucao`) e o `readingId` da leitura que escreveu a descrição — nada mais. A descrição em inglês fica em `extractions.reading`, alcançada por esse id. «Lendo…», o placar e as recusas são coisas que **acabaram de acontecer**, não coisas que o card **é**: moram num store, fora do `data`, e por isso não são salvas no fluxo.
8. **O aviso de público, gênero ou tamanho** *(decisão do dono, 27/09/2026; lista v5, 03/10/2026)*. A leitura às vezes escreve **para quem** a peça é — «infantil», «feminina», «tamanho M» — sem a foto mostrar, e essas palavras **mudam a peça que a IA desenha**. O card varre o Nome e a Descrição contra uma **lista fechada** (em português e em inglês, com exceções como «baby doll» e «rosa bebê»), destaca cada termo achado e oferece **tirar em um clique**. É determinístico, sem chamada nova, **0 ⚡**; **nunca remove sozinho** — o texto só muda no clique —; e vale também para o que foi digitado ou colado: a lista não pergunta de onde o texto veio. **Não acusa:** quem escreveu «feminino» pode ter razão — o aviso diz a consequência e deixa a decisão com a pessoa.
9. **O rótulo do arquivo nunca preenche o Nome nem chega ao modelo.** A ação de leitura nem sequer lê `assets.label`: o que a leitura sabe da foto é a foto.

**Provado ao vivo em 23/11/2026** (a metade do dono, 16 ⚡): 3 leituras pelo Gemini 3.7 Flash e 1 releitura pelo Haiku com a Descrição apagada — «2 preenchidos» ×3 e «1 preenchido · 1 preservado», um débito de 4 ⚡ por leitura, e o aviso acendendo só onde havia termo («Feminino» / «feminino»). → [`decisoes.md`](decisoes.md), 23/11/2026.

### Os lados do Produto, o Input de Cenário e o Input de Prompt *(15/12/2026, E5b dos estilos)*

- **Produto com três lugares opcionais: Frente, Costas e Lado**, e «Outras fotos», até 5 no total. Vale para qualquer produto. A frente vai primeiro (é a que a leitura lê), as costas e o lado por último, e o pedido diz que foto mostra que lado. Card antigo, sem lado marcado, gera o mesmo pedido de antes.
- **Cada peça é um card.** Blusa, saia e calçado são três Inputs de Produto no mesmo bloco, dentro do teto de referências do modelo.
- **Input de Cenário:** uma foto do lugar, ligável a vários blocos e à Máquina. Copia o lugar, nunca pessoas ou produtos da foto.
- **Input de Prompt:** um texto, ligável ao Gerar Imagem e ao Gerar Vídeo; a Máquina e o Resultado recusam o fio. O texto do bloco vem primeiro, o do card depois, e o bloco mostra o que chegou. O teto é um só, para a soma dos dois; a menção `@` escrita no card vale como a do bloco.
- **O inglês da leitura perde só as palavras de público.** Antes, uma palavra de público descartava o texto inteiro. Se não sobrar frase inteira, ou se a própria pessoa manteve o público no português, o campo é traduzido.
- **O tempo de cada geração** fica gravado em `generations.params.tempo`, e os dois blocos mostram a estimativa: a mediana das últimas 15 do mesmo modelo, com a mesma duração e qualidade. Sem histórico, nada é dito. É controle, não regra.

## 3.2 A Máquina de Storyboard (anatomia) *(02/09/2026, Frente Storyboard Ciclo 3)*

**Normativa, como a §3.** A Máquina é **maestro, não motor**: ela não tem rota própria,
não fala com provedor e não conhece preço. Cada cena continua sendo uma geração normal,
pelo mesmo Route Handler, com o preço do mesmo catálogo e a mesma linha de extrato.

```
      ▽ roteiro        ▽ referências
┌──────────────────────────────────────────────────────────────────┐
│  ⚙ MÁQUINA DE STORYBOARD                              ⧉    🗑     │  cabeçalho
├──────────────────────────────────────────────────────────────────┤
│  «Manhã de treino» · 6 cenas · TikTok · @luna                    │  o roteiro regido
│  modelo ▾   qualidade ▾ 2K     ⌥ Input Referências ○ desligada    │  configuração
├──────────────────────────────────────────────────────────────────┤
│  ┌───────┬───────┬───────┬───────┬───────┬───────┐               │
│  │ 1  ✂  │ 2  ⇥  │ 3  ✂  │ 4  ✂  │ 5  ⇥  │ 6  ✂  │   o trilho    │
│  │ [img] │ ↳ da 1│   ⟳   │ [img] │ ↳ da 4│   ⚠   │               │
│  │ ↻  ▶  │  ▶    │       │ ↻  ▶  │  ▶    │  ↻    │               │
│  └───┬───┴───┬───┴───┬───┴───┬───┴───┬───┴───┬───┘               │
├──────────────────────────────────────────────────────────────────┤
│  [ Gerar as 4 imagens ]    [ Animar as 4 aprovadas + 2 emendas ] │  os dois portões
│  4 × 75 = 300 ⚡ · Saldo    6 × 210 = 1.260 ⚡ · Saldo             │  custo colado
└────△───────△───────△───────△───────△───────△────────────────────┘
     1       2       3       4       5       6      uma saída por cena
```

**A ordem da §3 adaptada — e o que a adaptação preserva.** A anatomia da casa é
*cabeçalho → configuração → chave de inputs → **prompt** → botão → custo e saldo →
resultado*. **A Máquina não tem prompt: as fichas são o prompt.** Então a banda do
prompt some, o trilho ocupa o corpo, e o par **botão + custo logo abaixo dele** fica onde
sempre esteve. O que não muda, e é a razão de a ordem ser normativa: **o custo fala a
verdade multiplicada antes do clique.**

**Horizontal, e a forma é decisão** (requisito 6 do brief): entradas em cima, trilho no
corpo, **uma saída por cena embaixo**, plugável em qualquer node existente.

| parte | o que é |
|---|---|
| **entrada `roteiro`** (topo, 18%) | o fio que vem do node de Roteiro. É por ele que a Máquina sabe qual storyboard rege — e **é o `targetHandle` que decide**, não o `sourceHandle` |
| **entrada `referencias`** (topo, 50%) | os mesmos cards de Input de sempre. Entram em **todas** as cenas — o mesmo produto em dez imagens |
| **chave "Input Referências"** | **nasce desligada**, invariante 12, sem exceção para a Máquina. Desligada, os inputs ficam conectados e visíveis, e `referencias_mudas` é gravado em cada cena |
| **modelo · qualidade** | do catálogo, uma escolha para o lote inteiro. Preço por resolução de `ai_model_image_prices`, nunca de quem chama |
| **formato** | **não é escolha**: vem do `canal` do storyboard, pelos presets. Um passo a menos, e a informação já existia |
| **o trilho** | uma coluna por cena: número, glifo de transição (✂ corte · ⇥ continuação), miniatura **ou** a frase da emenda, o selo de estado e as ações da cena |
| **coluna de continuação** | **sem imagem própria** (D4). Antes do vídeo diz *"continua da cena N"*; depois, mostra o quadro derivado do elo |
| **os dois portões** | separados por requisito. O de vídeo conta **aprovadas + as continuações delas**, e só anima essas |

**Um roteiro, uma Máquina.** O `onConnect` recusa o segundo fio com frase na tela — *duas
disputariam o estado das mesmas fichas*. E **o ⧉ Duplicar não copia esse fio**: ele é
vínculo exclusivo, não referência anexada (02/09/2026).

**O trilho é espelho do banco, nunca de node state.** O estado por cena persiste em
`generations.scene_id` e em `storyboard_scenes`; a Máquina não guarda id nenhum — cortar
o fio não apaga nada, e religar devolve o trilho inteiro.

**Recusa é cena para repetir, nunca lote perdido.** O lote é uma **sequência de gerações
individuais**, jamais uma transação: falha de uma cena custa zero e não trava as outras.

> **Onde ela ainda não termina** *(veredito do dono, 02/09/2026)*: a Máquina entrega N
> clipes e para. **Ela precisa terminar em UM vídeo, montado, sem Spark** — e a Máquina
> vazia precisa apontar para o «Fluxo de Storyboard» em vez de ensinar a arrastar um fio.
> É o mini-ciclo [`plano-video-final.md`](./plano-video-final.md), e ele é o rabo deste
> desenho, não um desenho novo.

## 3.3 O Estilo nos dois blocos *(15/12/2026, frente dos estilos, E1 e E2)*

Um **Estilo** (POV, Sem rosto, Provador…) é uma receita pronta. A pessoa escolhe o nome; o motor escreve o pedido. O plano e as escolhas estão em [`plano-estilos-video.md`](./plano-estilos-video.md); aqui ficam as regras do bloco.

- **No Gerar Imagem**, o estilo é o **quadro de partida**: Ângulo, Cenário, Corpo e Acabamento, de marcar, todos nascendo em «O motor escolhe». Cada estilo mostra **só as perguntas que valem para ele** — o POV não pergunta ângulo nem corpo.
- **No Gerar Vídeo**, o estilo é o **movimento**: Movimentos e Câmera. O Acabamento não se pergunta ali: vem com a imagem ou, sem ela, é o do estilo.
- **O estilo viaja no fio.** Uma imagem nascida «Provador», ligada ao Gerar Vídeo, marca «Provador» lá, e a tela diz que veio da imagem. Trocar ou cortar a imagem troca ou tira o estilo; **o que a pessoa marcou à mão, o fio não toca**.
- **Nada de pedido à vista.** Uma linha resume a escolha («Provador · UGC»). O «Ver prompt» do Resultado só existe para a conta dona.
- **O aviso vem antes do clique:** estilo que pede produto sem produto ligado, ou com a chave de inputs desligada.
- **«Personagem»** é uma lista que escreve a menção `@` no prompt — é o mesmo `@`, sem precisar lembrar dele.
- **O Diretor** *(E3)*: no Gerar Vídeo com estilo, um modelo de texto olha a imagem de partida e escreve os gestos para aquele produto, e os detalhes que viram trava. **Ajudante, nunca portão** — falhou, demorou ou não passou na conferência, vai a linha da casa; o clique espera até 30 s por ele. Nada na tela muda.
- **Um fio de imagem por entrada no Gerar Vídeo:** ligar uma imagem nova tira o fio da anterior naquela entrada.
- **«De costas», a segunda entrada** *(E5c)*: opcional, e só o Kling 3.0 a usa; nos outros modelos o bloco avisa antes do clique. O vídeo continua começando na imagem de partida. No Resultado do Provador, **«Preparar a imagem de costas»** monta o Gerar Imagem já ligado e **não gera nada**; pedido de novo, mostra o que já existe.
- **A biblioteca** *(E4)*: «Ver a biblioteca», sob o seletor de Estilo, abre a grade e o «Usar» marca o estilo naquele bloco (o texto a mais entra só no campo vazio). Pelo menu, o «Usar» põe Produto → Gerar Imagem ligados e o Gerar Vídeo esperando o Resultado (`awaitsResultOf`); quando o Resultado nasce, liga-se sozinho. «Salvar como estilo» fica no Resultado de vídeo.
- **Enquadramento e Espelho, só no Provador** *(E5b)*. O motor escolhe corpo inteiro quando há um calçado ligado; sem ele, a roupa inteira com os pés fora do quadro. A pessoa pode marcar outro; corpo inteiro sem calçado avisa e pede um calçado simples. **O espelho só reflete as costas com a foto das costas ligada.**
- **O vídeo não vira de costas** se nenhuma imagem ligada as mostra: nem a de partida, no espelho, nem a «De costas». O que a pessoa escrever vale mais.
- **Sem estilo, o bloco e o pedido são os de antes.**

## 3.4 O Gerar Vídeo, depois do refinamento *(17/12/2026, T1g)*

A ordem do bloco, de cima para baixo: **cabeçalho** (estado, e o tempo e o custo do último vídeo — o custo, no raio, ao
pousar o ponteiro) → **resultado** (o player; «Baixar» no «⋮» dele e no canto da moldura) → as caixinhas, **só** do que
está gerando e da última falha → a linha amarela → **a barra do motor** (modelo, proporção, qualidade, duração, a chave do
som e Ajustes) → ~~as etiquetas~~ *(saíram na T1j)* → **a imagem de partida** (e «De costas», quando há) → **o botão com o preço** → a
estimativa de tempo. Na borda esquerda, as entradas; na direita, **a saída «Continuar»**.

- **O texto entra por um card**, na porta amarela. O bloco não tem campo de texto próprio — só o herdado, enquanto tiver
  algo escrito.
- **Cada botão da barra mostra o valor em uso** e abre as opções no clique, com o preço de cada uma. Janela e menu são
  desenhados no tamanho da tela, não no zoom do canvas.
- **A proporção é da pessoa.** Do modelo, viaja no pedido. Num modelo sem lista própria, a imagem de partida é recortada no servidor
  (`lib/video/framing.ts` decide, `lib/video/reframe.ts` recorta) e o recorte fica gravado em
  `structure.enquadramento`. Falha de recorte é recusa, antes do saldo. **Modelo com lista própria oferece só a dele** (28/12/2026): os três Veo mostram
  «Da imagem», 16:9 e 9:16. Uma escolha que ele não entrega cai em «Da imagem», com aviso, fica guardada e volta ao trocar de modelo.
- **O preço está no botão, e só nele.** O saldo é o da barra de cima.
- **Ajustes é uma janela**, aberta pelo botão na linha do som; o número ao lado diz quantos estão em uso.

## 3.5 O canvas se apresenta; portas e Gerar Imagem *(17/12/2026, T1h)*

- **Abrir e recarregar enquadram o fluxo inteiro, com teto de 60%.** Vazio, abre em 60%. Se o fluxo só coubesse abaixo
  de 35%, abre onde a pessoa estava, entre 35% e 60%. O botão de enquadrar tem o mesmo teto. A regra é pura
  (`lib/canvas/comfort-view.ts`); quem mede é o `<OpeningView>`, dentro do canvas, depois de os blocos serem medidos.
  A troca é programática e **não suja o fluxo**.
- **O nome da porta aparece no ponteiro** (e quando um fio é arrastado até ela), com a explicação e o «+». A porta mede
  16 px.
- **O Gerar Imagem usa a barra do Gerar Vídeo** (§3.4): modelo, formato, qualidade, quantidade e Ajustes, com janela e
  menus; o preço fica no botão; a chave das referências tem o desenho da chave do som e **continua nascendo desligada**.
- **Sem «Dizer algo a mais» (T1i):** a cena entra por card de Prompt. A caixa do bloco só aparece quando uma ficha a
  rege ou quando já tem texto além da menção. ~~As etiquetas de estilo e personagem ficam ao lado do botão Ajustes.~~
- **Sem etiquetas, e a chave na barra (T1j, 18/12/2026):** o Gerar Imagem não repete estilo nem personagem — o card de
  Resultado diz o que foi usado. O Gerar Vídeo também perdeu a do estilo. A chave «Input "Referências"» fica na barra do motor, antes de Ajustes; a faixa
  embaixo mostra as imagens só com a chave ligada (desligada: a folha do `@` e o «+»; o nome da chave diz «mudo»).
- **A caixa da porta** tem largura fixa (nome em cima, frase embaixo), e o bloco vem para a frente enquanto o ponteiro
  está na porta.
- **Escolher modelo, padrão da casa (T1j):** um botão com o valor em uso que abre uma janela por fornecedor, com o preço
  de cada modelo (`ModelPicker` / `ModelDialog`, em `components/nodes/model-picker.tsx`). Proporção, qualidade, duração
  e quantidade seguem a barra da §3.4. Bloco novo nasce assim; o `<select>` do navegador fica só onde ainda não foi
  trocado (a Máquina, o editor da personagem).
- **A bússola (T1j):** zoom, ver tudo, o minimapa e os atalhos ficam atrás de um botão no canto de baixo à direita,
  que abre em fileira para a esquerda ao passar o mouse; o minimapa só aparece ligado.
- **O fio (T1j):** degradê do card ao bloco, com um pulso de luz que caminha nele, sem efeito na chegada; as bolinhas
  de entrada um pouco transparentes em repouso.
- **Onde o card nasce (T1j):** o input clicado no Arsenal nasce à esquerda do Gerar Imagem, na ordem das portas,
  descendo até achar espaço; nasce solto. «Reorganizar», na bússola, arruma o fluxo inteiro nessa ordem.
- **No celular (29/12/2026):** Arsenal, fluxos e bússola dividem uma linha só, embaixo. «Fluxo 1 ▴» abre a lista para cima, com renomear e excluir, e o «+»
  fica ao lado; a bússola também abre para cima. No toque, um toque abre e outro fecha, e tocar fora fecha. No computador, nada mudou.
- **A folha vai uma vez (T1j):** com a `@` no prompt e um card de Character Sheet da mesma folha ligado, a imagem ia
  duas vezes (como 1, a âncora, e de novo no fim, com outra frase de identidade). O compilador manda a da menção e
  registra a cópia em `structure.referencias_repetidas`; o «Ver prompt» diz «Imagem repetida».

## 3.6 O Modo de criação: o provador comercial e o catálogo *(18/12/2026, escrito pelo Codex)*

Em Ajustes do Gerar Imagem, **«Modo de criação»**: Padrão do canvas (o de sempre) · **Provador virtual comercial** ·
**Catálogo sem modelo**. O plano, o diagnóstico e as provas estão em [`plano-provador-virtual.md`](./plano-provador-virtual.md)
(P3); aqui ficam as regras do bloco. *✅ Em produção em 18/12/2026: o clique do dono gerou só com o Produto e a foto, sem texto, a 75 ⚡.*

- **O modo dirige pelas fotos.** Com um modo ligado, o Estilo e os ajustes ficam em pausa; o texto é opcional e entra
  depois da receita. Conta como cena dirigida, como o Estilo: o traje canônico e os padrões da ficha não entram.
- **Os papéis saem das fotos ligadas:** no provador, o card de Produto é o produto e a imagem da pessoa (Input de
  Imagem, card de Character Sheet ou a folha do `@`) é a identidade — só corpo, proporções, pele e cabelo. No catálogo,
  só o produto, sem pessoa, mão ou manequim.
- **[P6.2 local](plano-provador-p62.md).** Em Captura automática, só o @ pede selfie frontal com um espelho mesmo com Frente e Costas no Produto. Ative “Mostrar as costas em um segundo espelho” para uma única foto com reflexo. Para outra imagem, escolha Câmera fixa → Costas. A câmera fixa também oferece Frontal com rosto visível, Lateral, Três quartos e Detalhe. A prévia e a geração compartilham a decisão. Receita `commercial-3` para o provador e `commercial-1` para o catálogo.
- **O que não fecha para antes da tradução e do saldo:** sem produto; provador sem identidade; pessoa no catálogo;
  identidades em conflito; Estilo marcado junto. O botão diz o que falta.
- **A prévia:** a conta dona vê o pedido inteiro antes de gerar, sem gasto; o texto ainda não traduzido aparece
  marcado `[PT · …]`.
- **O motivo da falha** fica na tela: recusa do fornecedor, bloqueio, imagem inválida, nenhuma imagem, tempo esgotado ou falha dele.
- **Preço e cobrança, os de sempre:** o do catálogo, no botão; uma requisição por imagem; nenhuma retentativa e nenhuma
  troca de modelo automática.
- **A selfie não vira «de costas»:** o espelho dela não é foto das costas, e o «Preparar a imagem de costas» não a usa.

### 3.6.1 O Visual da personagem e a imagem certa para cada plano *(P5b e P5c, 19/12/2026)*

A `@` manda **uma** imagem da personagem, escolhida pelo que a cena mostra — `identityImageFor`
(`src/lib/generation/identity-image.ts`), a mesma função no servidor e na faixa do bloco:

| a cena | sem visual | com um visual |
|---|---|---|
| o rosto aparece | a folha completa *(o de sempre)* | o Rosto do visual |
| sem rosto (Modo de criação, estilo sem rosto) | Frente → folha | o Corpo do visual → Frente → folha |
| de costas | Costas → Frente → folha | Costas → o Corpo do visual → Frente → folha |

Em Ajustes, com uma `@` que tem visuais, **«Visual da personagem»**: *Base* · os nomes. Vale também no Provador
virtual comercial. A faixa mostra a imagem que vai, com o nome do visual (`@soraiajully · Cereja`), e avisa quando o
visual não tem corpo: *«Este visual não tem foto de corpo: vai o corpo da base.»* O navegador manda a **chave**; o
servidor a procura na versão congelada e recusa a desconhecida antes do saldo (`unknown_visual`). A geração grava
`structure.identidade_imagem` e `structure.visual`. **O compilador não mudou** — a frase da âncora já seguia o
`hidesFace` da P1 —, e o card de Character Sheet manda o que se escolheu nele, como antes.

## 3.7 O «Criar um vídeo» *(28/12/2026, fase 3 dos módulos)*

Um bloco à parte do Gerar Vídeo, que continua sendo o de produto. Cria um vídeo de um texto, de uma ou várias imagens, ou de tudo junto. O nome interno é
`clip-generator`. A ordem, de cima para baixo: cabeçalho com o estado, resultado, texto recebido, avisos, barra, imagem de partida, a fala
escolhida em uma linha, botão com o preço.

- **Três entradas:** Input de Prompt; imagens, por Input de Imagem, de Produto ou de Cenário, ou por Resultado; e Input de Movimento. O bloco lê as imagens dos fios na hora, sem cópia.
  Aqui a entrada de imagem se chama «Imagens» e tem dica própria; no Gerar Vídeo ela não mudou.
- **A barra é a mesma do Gerar Vídeo** (`video-config.tsx`), com entradas opcionais que só este bloco usa: modelo apagado com o motivo, som
  travado com o aviso e as proporções oferecidas. Sem elas, a barra do Gerar Vídeo sai igual.
- **Nasce** em Veo 3.1 Lite, 720p, 6 s, com som *(decisão do dono)*.
- **Proporção com imagem:** se o modelo tem proporções próprias, o bloco oferece só as dele, mais «Da imagem». Se não tem, a imagem é recortada antes
  do envio. A regra lê o catálogo e vale também no servidor.
- **A foto respeita o limite de cada modelo**, numa lista no código (`pictureLimits`, em `lib/video/framing.ts`), lida nas páginas da fal e usada pela tela e pelo servidor. Pesada demais, a casa a
  diminui; pequena demais depois do recorte, a tela apaga o botão e diz qual é a imagem, e o servidor confere de novo, sem cobrar.
- **Várias imagens** *(28/12, decisão do dono)*: o gesto é duplicar o Input de Imagem e ligar; o bloco mostra todas, dez por página. **O limite é o do
  modelo escolhido**, lido do código do fornecedor (`REFERENCE_ROUTES`, em `fal.ts`): 30 no Seedance 2.5; 10 no Kling 4.0, no 4.0 Flash e no Seedance 2.5
  Flash; 9 no Kling 4.5 Preview e no Seedance 2.0; uma nos outros. **Imagem ligada é imagem usada:** se passar do limite, o botão apaga, a tela diz por
  quê e, se outro modelo aceita todas, oferece a troca com o preço. Nada muda sozinho.
- **O número da imagem é do card e não muda.** Ligar ou desligar outra não troca o das que ficam; um número livre vai para a próxima. No texto, «imagem 2»
  é a foto daquele número: o servidor troca a citação pelo lugar dela no pedido (`image-citations.ts`, a mesma regra na tela e no servidor). A tela mostra
  as imagens que o texto cita, e um número sem imagem apaga o botão. Entre aspas é fala, nunca citação.
  «imagens 1,2 e 3» e «imagens 3 a 1» são listas; «2,5» e «16-9» continuam texto.
- **O tamanho do texto:** com imagens de referência ou folha, até 20.000 letras; nos outros casos, 2.500. Somam-se a cena, a fala, a trilha e as instruções. A
  tela apaga o botão quando o português já passa; o que só estoura em inglês é recusado pelo servidor, sem cobrar. Acima de 4.000 letras, a tradução vai em
  partes, e uma que falhe recusa tudo.
- **Duplicar um card de entrada** põe a cópia embaixo dele, no primeiro espaço vazio, e a vista vai até ela sem mudar o zoom. Vale para todos os Inputs do
  canvas; os blocos continuam copiando para o lado.
- **O papel da imagem é opcional.** Sozinha e sem escolha, ela é a «Primeira cena», e o vídeo começa nela. Com outras, é «Referência», e a pessoa pode
  dizer que é Personagem, Produto, Cenário, Storyboard (uma só) ou a Primeira cena, que só os dois Kling 4.0 combinam com outras. A marca «Produto» ou
  «Cenário» do Input já vale. O Input de Produto é sempre Produto e não tem menu; o de Cenário é Cenário, mesmo sozinho, até a pessoa escolher Primeira cena. A instrução do card vai junto, até 400 letras, também a da Primeira cena. Com Movimento ela não vai, e a tela diz.
  «@», aspas abertas ou o número errado da mesma foto numa instrução apagam o botão, e a tela diz em qual card.
- **A mesma foto em dois cards** conta e viaja uma vez, com um papel só: a escolha feita no bloco, depois a marca do card. A tela diz qual vale.
- **Input de Produto ligado** *(entrega 3, parte B)*: entram todas as fotos dele, até cinco, com a Frente primeiro. Cada foto diferente conta no limite do
  modelo, e a tela diz quantas são do Produto. O card tem um número só, e «imagem 2» é a primeira foto dele. Não precisa de papel nem de instrução.
- **O que o Produto diz:** a descrição; sem ela, o nome; sem os dois, só o pedido de manter forma, cores, rótulo e proporções. O inglês da leitura só vale com o
  texto idêntico e sem palavra de público. É guia visual, nunca fala: aspas e «@» saem, e a aspa depois de um número vira «polegadas» (`withoutQuotes`). O card
  não muda, e a tela conta o que saiu. Se não couber com o texto e a fala, o pedido é recusado, sem cortar nem cobrar.
- **A foto de um Produto é do Produto.** Em outro card, conta uma vez, como Produto; em dois Produtos, é do de menor número. Se for também a Primeira cena, abre o
  vídeo e continua citada no Produto. A tela diz cada caso. Produto cuja única foto já é a Primeira cena, sem outra imagem, apaga o botão.
- **Produto ou Cenário sozinho é referência**, não Primeira cena: o vídeo precisa de texto, sai com som, e a proporção se escolhe. Se o modelo não usa
  referência, o botão apaga e a tela oferece a troca com o preço. O Produto não copia movimento.
- **O que fica gravado na geração:** as fotos e os lados, a descrição como foi escrita, o texto enviado e de onde veio o inglês.
- **Com referências**, a imagem vai inteira, pela rota de referência; o som sai sempre, e a proporção é escolhida. Só a Primeira cena é recortada para a
  proporção, com aviso antes do clique. No Storyboard, as escolhas de modelo e formato ficam à parte, e o texto pode ficar vazio. **O bloco nunca troca o
  papel sozinho:** com um Movimento ligado, ou sem modelo que sirva, o botão apaga e diz o que fazer; os fios são relidos no clique.
- **As fotos vão dentro do pedido**, para o balde continuar privado. Só quando somam mais de 13 MB, a que não precisou mudar vai por endereço assinado de
  1 hora, que nunca é gravado. É o maior conjunto que a fal já aceitou de nós; ela não publica limite.
- **«Voz e trilha»:** a voz do próprio modelo diz a fala escrita, por alguém na cena ou por um narrador. A fala não passa pelo tradutor, vai inteira e
  vem antes dos Ajustes, para não virar opcional. O que está entre aspas no texto também não é traduzido.
- **Trilha sonora:** opcional, na mesma janela, até 300 letras. É traduzida junto com a cena; o que está entre aspas nela fica igual. Precisa de som, e liga
  o som sozinha onde há escolha. Em branco no Storyboard, o pedido diz «sem música de fundo»; na Primeira cena, o modelo decide.
- **Ajustes:** câmera, ritmo e, sem imagem, o visual. Vão por chave, nunca por frase; as frases em inglês moram em `clip-phrases.json`, com versão.
- **Com Movimento ligado**, só os modelos que copiam movimento, preço pelo trecho, vídeo sem som. A fala e os Ajustes ficam guardados e fora do pedido.
- **Um clique, um vídeo.** Cada clique leva um número, anotado antes do envio. Sem resposta, o toque seguinte usa o mesmo número. O número acaba de
  três jeitos: o vídeo entrou; uma recusa, se ele só foi usado uma vez; ou um toque feito pelo menos dois minutos depois do primeiro «pode já ter
  saído», que ouve de novo a mesma resposta. Uma recusa não encerra um número já repetido, porque outro envio com ele pode estar a caminho. Resposta
  perdida ou toques ao mesmo tempo recomeçam a conta. Os dois minutos dependem do prazo do servidor:
  nada vai à fal se a linha não foi confirmada em 120 s desde a marca do clique. A espera da aba nunca pode ser menor que esse prazo. A prova lê as duas
  constantes (`rodar-prazo.sh`, no scratchpad) e roda antes de mexer em `RELEASE_AFTER_MS` ou `CLICK_ROW_MS`.
- **O prazo do clique:** a rota tem até 300 s, mas o servidor desiste se passar de 90 s antes de gravar a linha, ou se ela só for confirmada depois de 120 s.
  Nada é enviado nem cobrado, a tela diz isso e o número acaba. O saldo é lido antes da tradução; quem decide continua sendo a função do banco.
- **Preço que mudou:** a escolha recusada fica apagada e sem número até vir o preço novo ou a pessoa trocar.

## 4. O seletor de referências (a Galeria)

Modal com duas fontes:
- **Enviar** — upload direto (mesma escrituração de sempre: Storage → assets). **Desde 27/09/2026 (F1a), pela função de envio única da casa** — a mesma do colar e do soltar no canvas (§3.1): o tipo é lido nos **bytes**, nunca na extensão do nome, e o diálogo do sistema oferece só JPEG, PNG e WebP.
- **Minhas imagens** — todo o histórico do usuário na tabela `assets` (geradas + enviadas), mais recentes primeiro, com filtro simples (todas · geradas · enviadas) e busca leve. É a versão v1 da galeria do Magnific — as categorias de biblioteca (Stock, Style, Camera, Effects…) ficam registradas para depois.

Uma imagem usada uma vez fica na galeria para sempre — subir o produto uma vez, usar em cem gerações.

## 5. O node Resultado e o encadeamento

**[P6.3 local](plano-provador-p63.md).** No Resultado frontal do provador com um Produto conectado e Costas marcada, Preparar a imagem de costas cria ou reabre o gerador traseiro. A foto pronta orienta a continuidade. Gerar exige outro clique. O Resultado traseiro novo segue para a entrada De costas do vídeo.

**O "Ver prompt" fala a mesma língua da faixa** *(11/08/2026 — itens 3a/3b/3c da D1).* A seção de referências se chama `Input "Referências"`, o mesmo nome da chave no bloco; cada item é rotulado pelo card de origem, na forma curta (`Imagem 2 · Character Sheet`, `Imagens 3 e 4 · Produto · {nome}`) — dos mesmos dados, pela mesma função da faixa, para os dois lugares não poderem divergir. **A folha da menção ganhou linha própria como `Imagem 1 · Folha da @luna · âncora`**: ela nunca esteve na lista, porque mora em `personagem.folha_asset_id` e não é input, e por isso a leitura começava em "Imagem 2" sem nada explicando o 1. O par português→inglês é separado por seta (`Sorriso aberto → warm open smile`) em vez de duas linhas coladas, e o corpo do painel subiu de 10–11px para 12–14px: um registro que existe para ser conferido tem que ser legível.

**A faixa "Recentes", sob a moldura** *(§4a da D1, 11/08/2026).* Até quatro miniaturas do que **este bloco** já produziu, lidas do banco por `project_id + node_id` — não do grafo, que guarda só a última leva. Tudo que veio antes existia apenas como cartão Resultado espalhado pelo canvas, e quem arruma o canvas apagando cartões perdia o rastro de vista; o banco nunca perdeu. Clicar promove a imagem para a moldura, e **promover é só ver**: nada é gravado, o que o projeto guarda continua sendo a última leva, e a próxima geração devolve a moldura sozinha. Uma faixa que reescrevesse o documento a cada olhada obrigaria a pensar antes de olhar, que é o contrário do que ela existe para fazer.

> **Virou a grade de dezesseis em 13/08/2026**, e a leitura passou a ser a única — a moldura lê dela, não do grafo. Ver a §5.2.

**A Galeria do projeto** *(§4b).* O mesmo modal do seletor de referências, em **modo navegação**: sem filtros, sem enviar arquivo, sem contador de seleção e sem confirmar — o clique **amplia** em vez de marcar. Um modo e não uma segunda tela, porque a diferença entre as duas é exatamente a ação, e duas telas iguais menos um botão divergem na primeira vez que alguém mexer numa delas. Abre pelo "Ver todas" da faixa ou pela entrada **Galeria** no menu lateral.

**Ela é filtrada por projeto desde o primeiro dia, de propósito:** é o alicerce do escopo por projeto da D2 e do painel futuro, e um filtro acrescentado depois é um filtro que precisa ser adicionado em todas as telas que já existiam. Ficam de fora as folhas canônicas — geradas no editor da personagem, sem `project_id` —, o que é o recorte certo: elas são identidade, não trabalho deste projeto, e continuam alcançáveis pelo seletor de referências, que lista `assets` e não gerações.

O **node Resultado** é a imagem como peça do fluxo: título curto, a imagem, e ações (baixar · usar como referência · ver prompt usado). A saída dele conecta na entrada de imagem de outro gerador — o encadeamento que faz do canvas um fluxo, não uma pilha de tentativas. O Resultado é um `asset` como outro qualquer: aparece na galeria, obedece às regras de proteção existentes.

**No Resultado de vídeo, «Publicar no TikTok»** *(26/12/2026, T4a, C3).* Fica depois de «Comparar e recortar», só para a conta dona, e abre uma janela; não é um bloco, e o grafo salvo não muda. Depois de um envio, o cartão ganha uma linha com a conta, a situação e a hora da última atualização. Essa linha vem do banco, numa leitura só para todos os cartões, nunca do grafo: duplicar ou apagar o cartão não muda o que foi enviado. Publica **só como privado**, a 0 ⚡. → [`plano-tiktok-contas.md`](plano-tiktok-contas.md) §6.5 e §6.8

## 5.2 A grade de resultados, e a inversão do cartão *(13/08/2026)*

> **O gerando, à vista (T1b, 16/12/2026).** Enquanto nada do clique de agora chegou, a moldura mostra um recorte no
> formato pedido — a moldura continua quadrada e do mesmo tamanho —, com a etapa («Na fila» · «Gerando») e o tempo que
> falta pela mediana que a conta mediu (sem medida: há quanto tempo; passou da mediana: diz, em amarelo). O bloco acende
> e o fio que entra nele corre — só no desenho: os fios salvos nunca mudam (`lib/canvas/busy-nodes.ts`). A primeira
> imagem do clique toma a moldura, entrando suave, e as outras viram «+N gerando». A grade de dezesseis não mudou.

> ⚠️ **A inversão foi desfeita em 16/12/2026** (T1a, [`plano-tiktok-shop.md`](plano-tiktok-shop.md)). Toda imagem ou
> vídeo pronto volta a virar cartão sozinho — agora numa **coluna ao lado do bloco**, um abaixo do outro, que se arruma
> sozinha e respeita o cartão que a pessoa arrastou. A resposta ao amontoado que motivou a regra abaixo é a coluna, não
> o clique. Continua valendo daqui: nunca duas vezes a mesma imagem, a legenda buscada no que está gravado, a grade de
> dezesseis. **E gerar volta a alterar o documento** — o cartão novo é grafo.

**A geração não nasce mais como cartão no canvas.** Nasce na moldura e na grade; o cartão virou **ato deliberado**, cometido pelo controle **"Usar no fluxo"** na moldura, que cria o Resultado conectado ao bloco. *(Decisão do fundador, ciclo Fila de Gerações — substitui a regra anterior, em que toda geração bem-sucedida plantava um cartão sozinha.)*

O motivo é o que o canvas é: **o desenho do fluxo, não o arquivo das tentativas.** Quatro imagens por clique plantavam quatro caixas que ninguém pediu, e uma manhã de trabalho enterrava o desenho sob elas. A imagem não se perde por não virar cartão — ela está no acervo, na grade e na Galeria, e o rastro no banco nunca dependeu do canvas (foi o argumento inteiro da §4a). E o inverso continua valendo: **excluir o cartão não apaga nada**, e "Usar no fluxo" o recria.

Duas regras que o controle não pode errar:

1. **Nunca duas vezes a mesma imagem.** Se já existe cartão daquele asset, ele é **destacado**, não duplicado — a mesma regra que já proibia duplicar um Resultado, porque dois cartões da mesma imagem seriam dois nomes para um arquivo só. E a tela vai até ele: um clique que faz a coisa certa fora da vista é indistinguível de um clique que não fez nada.
2. **A legenda é buscada no clique**, não guardada por miniatura — proporção e `@personagem v2` saem do registro gravado. Dezesseis miniaturas por bloco pagariam duas consultas cada para responder uma pergunta que quase nenhuma delas recebe.

**A grade tem dezesseis caixinhas, sempre**, cheias ou vazias — pela mesma razão que mantém a moldura de tamanho fixo: um bloco que crescesse a cada imagem que chega faria os controles da esquerda pularem sob o ponteiro no exato momento em que a pessoa está olhando para a direita. **A caixinha é o visual da fila**, em quatro estados: vazia · barra indeterminada enquanto gera · miniatura pronta · recusada (discreta, motivo no hover). A barra é indeterminada porque é a verdade que temos — o provedor não emite progresso, e uma barra parada em 90% é uma frase falsa desenhada.

**Ordem: mais recente primeiro**, o que põe o que está vivo no topo e empurra o histórico para baixo. **O histórico não consome vaga de trabalho vivo**: ele entra depois deles, e o que não couber transborda para o "Ver todas" — que fica **abaixo da última fileira**.

**Um efeito colateral que vale registrar: gerar deixou de alterar o documento.** O bloco não grava mais no grafo o que produziu (`lastAssetIds` virou legado), porque a coluna lê do banco. Uma imagem nova não marca o canvas como sujo nem dispara autosave; o canvas só muda quando alguém mexe nele — inclusive por "Usar no fluxo", que é a única porta pela qual uma geração entra no grafo agora.

## 5.1 O node Produto *(10/08/2026)*

> ⚠️ **Seção histórica** *(nota de 23/11/2026)*. Descreve o produto como **entidade do Arsenal**, como ele nasceu. Ainda em 10/08/2026 o produto virou **card de Input** (§3.1) e os produtos do Arsenal foram arquivados; e em 23/11/2026 o card ganhou **Nome · Descrição · «Ler a foto»**. Daqui continua valendo: as fotos entram **como unidade**, a **contagem honesta no teto** e a **recusa do fio** que não cabe inteiro.

A decisão N4 dizia "produto anexado direto, foto real, fidelidade máxima". Ela continua valendo — o que mudou é **de onde a foto vem**. Antes, o produto era imagem solta: subia pela galeria uma por vez, com o chip "produto" escolhido de novo a cada geração. Um produto com frente, verso e etiqueta era três decisões repetidas toda vez.

Agora o produto é **entidade do Arsenal**, ao lado das personagens.

**Criar:** nome + até **5 fotos** (frente, verso, detalhe, etiqueta…) + **instrução padrão opcional** ("a modelo veste esta peça exatamente como mostrada"). As fotos entram pelo mesmo seletor do bloco de geração — enviar do disco ou pegar da galeria —, e são `assets` normais: aparecem na galeria como qualquer outra imagem, e tirar uma foto do produto tira o **vínculo**, nunca o arquivo.

**No canvas:** card com miniatura da primeira foto, nome, cabeçalho padrão e **conector de saída**. Sob o nome, a única linha que importa de verdade: **"3 fotos · ocupa 3 referências"**.

**O fio:** ligado à entrada de um Gerar Imagem, anexa **todas as fotos de uma vez, como unidade** — mesmo tipo (`produto`, fixo), mesma instrução, um `✕` só na faixa. Cortar o fio leva todas embora; tirar qualquer uma tira o grupo inteiro e o fio junto.

**Contagem honesta no teto.** Um produto de 3 fotos ocupa **3 das 6** vagas (a folha do `@` conta uma, como sempre) — a faixa mostra "4 de 6". E um produto que **não cabe inteiro tem a conexão recusada**, com a frase no próprio bloco, antes de qualquer clique em Gerar: meio produto é uma frente sem etiqueta, e quem descobrisse isso descobriria na imagem, depois de pagar. *Teto descoberto como erro depois do clique não é teto, é surpresa.*

**Modelo de dados:** um produto é uma linha de `entities` com `kind = 'product'`; suas fotos são linhas de `entity_images`. Nenhuma tabela nova — o porquê está em [`arquitetura.md`](./arquitetura.md#4-modelo-de-dados) e em [`decisoes.md`](./decisoes.md). Um produto é **arquivado, nunca apagado**, para as gerações que o usaram continuarem apontando para algo que existe.

**Fora do escopo deste ciclo, registrado:** versão de produto; extração de dados do produto a partir das fotos (a pendência da N4 continua pendente); `@produto` no prompt (o fio resolve a v1, e o `handle` já nasce único no mesmo namespace das personagens para o dia em que chegar); reordenar as fotos (a ordem é a de inclusão); desarquivar um produto.

## 5.3 A fila de gerações *(13/08/2026)*

**O botão parou de travar.** Um clique **enfileira e volta**: dá para reconfigurar o bloco e disparar de novo enquanto o anterior corre. Quem decide a hora de cada imagem é um escalonador, e o que ele conta são **imagens, não trabalhos** — um clique de quantidade 4 ocupa o teto sozinho, e dois cliques de 2 ocupam o mesmo tanto, porque o que satura é o provedor e a atenção de quem olha, e nenhum dos dois sabe o que é um clique.

**As quatro regras, e onde cada uma mora:**

1. **Débito por imagem, no momento em que ela entra em execução.** O slot só vira requisição quando o escalonador o solta — e é dentro dessa requisição que `record_generation` cobra, depois de a imagem existir. **Enfileirar não chama ninguém e não reserva um centavo.**
2. **Saldo conferido de novo na vez de cada slot.** Não é código novo: a conferência de saldo já roda no início de *toda* requisição. Quem sai da fila sem saldo volta `insufficient_balance`, **sem lançamento**, e a fila segue.
3. **Recusa não derruba a fila.** `requestGeneration` nunca lança; cada slot recebe a própria frase, na própria caixinha.
4. **Teto de 4 imagens simultâneas; profundidade de 16 vivas.** Dezesseis é a grade — a fila é exatamente o que a coluna consegue mostrar. O clique é **tudo ou nada**: pedir três e receber duas em silêncio seria a tela decidindo por quem clicou. O botão **comunica antes**, com o número que falta.

**O teto de 4 é do cliente, e vale dizer o que ele não é.** Um navegador adulterado dispararia mais; o prejuízo seria dele, em Sparks próprios, e cada imagem continuaria cobrada pelo catálogo. **O dinheiro está travado no banco, não aqui** — este número protege o ritmo.

**A fila mora fora do componente e fora do grafo.** Fora do componente porque o estúdio monta o canvas com `key={activeProjectId}`: trocar de aba remontaria o node e mataria a fila da tela enquanto os trabalhos em voo continuassem correndo e cobrando — cobrado e invisível é o pior estado possível. Fora do grafo porque `updateNodeData` marca o canvas como sujo e o autosave grava: a fila de hoje viraria parte do documento e reapareceria amanhã (a mesma razão que fez a recusa de um fio virar `notice` efêmero).

**O retrato é congelado no clique** (`structuredClone` do payload inteiro). É o que permite reconfigurar enquanto a fila anda sem contaminar o que já foi pedido — e é também por isso que um slot pedido em 2K continua custando 2K depois de alguém trocar o seletor.

**O transporte é a única peça trocável, e é ela que o vídeo herda.** Hoje um slot é `fetch → resposta`, porque uma imagem cabe no `maxDuration` (a exceção medida da invariante 1). No dia do vídeo vira `fetch → linha queued → webhook → Realtime`, com o **provedor** como trabalhador — e nada acima disso muda: nem os estados, nem o teto, nem a grade, nem o botão. *A maquinaria da tela é agnóstica de transporte; era isso, e não uma fila-com-worker, o que valia construir agora.*

## 5.4 O aviso do banco, e o reload no meio da fila *(13/08/2026)*

A coluna de resultados lê o banco **na montagem e quando a fila esvazia** — os dois momentos são do próprio bloco. **Recarregar a página no meio de uma fila cai fora dos dois:** as requisições em voo morrem com a aba, mas o servidor não para; ele termina, grava e cobra. A página recarregada consulta uma vez, pega o que já terminou, e as retardatárias caem no banco segundos depois sem ninguém para escutar.

O bloco não pode resolver isso sozinho: depois de um reload ele **não sabe que havia uma fila**, então não tem o que esperar nem o que perguntar. Quem sabe é o banco — e por isso a resposta certa é ele avisar.

**Uma assinatura Realtime por projeto**, no canvas e não em cada bloco: seis geradores abririam seis canais para ouvir a mesma tabela com o mesmo filtro. O que chega é convertido num **contador por `node_id`**; o bloco avisado **relê** pela consulta de sempre. Um contador e não a linha, porque empurrar a linha do Realtime direto para a tela seria uma segunda maneira de montar a mesma lista, com uma segunda chance de divergir — e a releitura é o que garante links assinados frescos.

A publicação existe desde a Fase 0 (`20260807140600_enable_realtime.sql`), e o comentário dela já dizia para que era: *"as duas tabelas que o canvas escuta"*. **Realtime honra RLS**, então o filtro por projeto é recorte de produto, não de segurança.

**Um canal que não sobe falha em silêncio** — nada quebra, nada aparece, e a tela volta a não se atualizar sozinha, com código novo por cima. É a única peça deste ciclo cujo mau funcionamento é indistinguível de não existir, e por isso é a única que ganhou uma linha de log (dev-only) dizendo o status da assinatura.

**E é esta a peça que a frente de vídeo herda inteira:** lá o webhook do provedor grava a linha e é este mesmo canal que avisa a tela. Aqui ele cobre o reload — o que o põe no ar e exercitado antes de haver vídeo para depender dele.

## 5.5 O elo: "Continuar deste vídeo" *(15/08/2026, Frente Storyboard Ciclo 1)*

O bloco Gerar Vídeo ganha um botão sob a moldura, **e só quando há vídeo pronto nela**: ele lê o último quadro do clipe e põe no canvas **o par** — um Input de Imagem com o quadro e um Gerar Vídeo já ligado a ele —, à direita, pronto para dirigir o capítulo seguinte. É o que transforma cinco segundos numa história contada em capítulos, à mão, antes de existir Roteiro ou Máquina.

**Não é uma geração, e a diferença não é de escala.** Não há chamada a provedor, não há linha em `generations`, não há lançamento no ledger e não custa Spark — **quadro derivado é engenharia**. O porquê e a forma da linhagem estão em [`arquitetura.md`](./arquitetura.md#4-modelo-de-dados); aqui interessa a consequência de tela: o botão diz **"sem custo"** em voz alta, porque fica a três centímetros de um que anuncia *"Custará 210 ⚡"*, e uma ação grátis encostada numa paga, sem dizer qual é qual, é a tela ensinando a hesitar.

**Sob a moldura, não sobreposto nela.** O "Usar no fluxo" do gerador de imagem aparece no hover, em cima da imagem; aqui não pode: o `<video controls>` já ocupa o canto de baixo com a barra do navegador, e um gesto que é a razão de ser do ciclo não pode depender de hover — *"duplo clique ninguém descobre sozinho"* (10/08/2026) vale igual para o que se esconde até o ponteiro passar.

**O card nasce à direita, ao contrário de todos os outros inputs.** Um Input comum nasce à esquerda do bloco que alimenta, porque é desse lado que o fio chega. Este nasce à direita porque é o que veio **depois** — e assim o canvas passa a ser lido na ordem em que a história é contada.

**O bloco novo herda o modelo e não herda o prompt.** É a mesma história, então o modelo vem junto; o prompt era a direção *daquela* cena, e o próximo capítulo é outra. Doutrina do Duplicar — copia a pergunta, nunca a resposta — aplicada a uma continuação em vez de a uma cópia.

**O bloco de vídeo continua só-entrada.** Quem ganha saída é o card do quadro; o clipe não vira fio, vira imagem. Por isso o botão é a única porta: um conector no bloco de vídeo prometeria que alguém consome vídeo, e ninguém consome.

**O gesto garante o par e nunca duplica o que já existe.** Três desfechos, e o do meio é o que faz a regra ser "garante" e não só "não duplica":

| situação | o que acontece |
|---|---|
| nada existia | nascem o card e o bloco |
| o card existe, sem nada adiante | nasce **só o bloco que faltava**, ligado ao card que já estava lá |
| o par já está de pé | nada nasce; os dois são destacados, com a frase dizendo por quê |

O caminho no Storage é determinístico pelo id do vídeo, então nem o arquivo duplica: uma segunda leitura sobrescreve os mesmos bytes. E antes de ler qualquer coisa o gesto **pergunta ao banco se o quadro já existe** — sem isso, o segundo clique baixaria 4 MB, decodificaria e subiria 1,2 MB para concluir que não havia nada a fazer, e ainda exigiria aba visível para dizer isso. *Uma frase que só informa não pode custar mais que a ação que ela informa não ter acontecido.*

**A leitura é gesto de quem está olhando, nunca trabalho de fundo** — e isso é medido, não preferido. Numa aba que não está visível o navegador **não decodifica vídeo**: `stalled` aos ~3 s e nenhum metadata em 20–25 s, contra 543 ms de ponta a ponta com a janela na frente. Por isso não existe "extrai sozinho quando o vídeo termina", e por isso a recusa dessa situação tem frase própria, com o conserto dentro dela.

## 5.6 A ponte: uma ficha de cena vira bloco *(18/08/2026, Frente Storyboard Ciclo 2)*

O irmão da §5.5, do outro lado do produto: lá um vídeo pronto vira o capítulo seguinte; aqui uma **ficha de cena** vira o bloco que a desenha. O ▸ na linha do trilho de fichas põe um **Gerar Imagem** à direita do bloco de Roteiro, pré-preenchido, ligado à linha daquela cena, selecionado, e leva a tela até ele.

**O bloco ganha um estado novo, e ele é normativo: *regido por ficha*.** Um bloco regido difere de um bloco comum em três pontos, e em nenhum outro:

| | bloco comum | bloco regido por ficha |
|---|---|---|
| campo do prompt | editável | **somente leitura**, com *Assumir o prompt* ao lado |
| sob o prompt | "Digite @ para chamar uma personagem." | **"Este prompt vem da Cena N."** |
| quando a ficha muda | — | o prompt é reescrito **sozinho** (o fio é vivo) |

Tudo o mais é o bloco de sempre: mesmo modelo, mesmo preset, mesma faixa de referências, mesmo custo e saldo antes do clique, mesma compilação.

**A corrente é a aresta, e só ela** — `sourceHandle: "cena-3"`, que o grafo salvo já persistia. Não há cópia no `data` do bloco, e a ausência é a decisão: sem segunda cópia não há o que discordar, e **cortar o fio não precisa limpar nada**. É isso que faz o "corte para assumir" existir sem nenhum código combinando duas coisas — o texto simplesmente fica onde estava, e passa a ser de quem cortou.

**O conector é de cada linha do trilho, não do bloco de Roteiro.** Num roteiro de dez fichas com três blocos pendurados, um fio saindo da borda do node não diria qual cena rege qual imagem — e o canvas passaria a esconder justamente o que ele existe para mostrar.

**A tradução é campo para controle, sem reinterpretação** — é o dividendo de a ficha ser dado estruturado e não prosa:

| campo da ficha | onde vai |
|---|---|
| `personagem` (handle) | `data.prompt`, como `@handle` na frente — a menção, resolvida **no servidor** |
| `acao` · `cenario` · `movimento` | `data.prompt`, em PT: `@handle {acao}. {cenario}. {movimento}.` |
| `enquadramento` | **`data.anguloKey`, por atribuição direta** — mesma chave, mesmo dicionário da §5.27 |
| `produto` | **nada** — a tela manda conectar um Input de Produto |
| `fala` · CTA · `duracao_segundos` · `transicao` | **nada** — o overlay da ficha diz por quê |

A menção vai **na frente** por causa da invariante 13: assim o texto sem ela não fica vazio, a cena é uma cena dirigida, e nem os padrões de cena do sheet nem o traje canônico entram.

**Os três desfechos do ▸, decididos por contagem** — a mesma doutrina do "garante o par" da §5.5:

| situação | o que acontece | nodes | arestas |
|---|---|---|---|
| a cena não rege bloco nenhum | nasce o bloco, ligado e selecionado | +1 | +1 |
| a cena já rege um | **nada nasce**; ele é destacado, e a tela diz que já existia | 0 | 0 |
| o bloco foi apagado | a aresta órfã saiu com ele; o clique recria **só o bloco** | +1 | +1 |

**Religar devolve o comando à ficha — e confirma quando há texto a perder.** Prompt vazio ou idêntico ao da ficha é substituído em silêncio; prompt escrito à mão faz a tela perguntar, nomeando a cena, **antes de a aresta existir** — então *Cancelar* deixa o canvas exatamente como estava. É o padrão de "gerar por cima" do bloco de Roteiro aplicado ao mesmo problema, e a pergunta é do **religar**, nunca do fio vivo: enquanto o fio existe o campo está travado, então a única divergência possível é a ficha ter mudado — que é precisamente o trabalho que o fio vivo faz.

**O ▸ não custa Spark, e por isso pode estar na lista.** É a diferença que mantém "Regerar esta cena · 5 ⚡" dentro do overlay: criar um bloco não gasta nada, e quem gasta continua sendo o botão dentro dele, depois de a pessoa ler o preço.

**A ponte não anexa foto nenhuma.** `storyboard_scenes.produto` é texto livre porque produto virou card de canvas em 10/08/2026 — não existe linha para uma FK apontar. O bloco diz "conecte um Input de Produto" em vez de fingir que resolveu.

## 6. Compilação de canvas (o contrato)

Ordem do prompt final: **estilo** (do node; herdado da personagem quando não sobrescrito) → **bloco de identidade** da versão mencionada (o compilador de sempre) → **cena do usuário** (o prompt em PT, traduzido na geração) → **ajustes de cena** (quando houver) → **diretivas das referências** (tipo + instrução, traduzidas) → **restrições** (sempre, ao final).

Regras:
1. **O prompt do node dirige a cena:** quando há texto no prompt, os padrões de cena do sheet (`cena_padrao`, expressão, pose) **não** entram — o usuário é o diretor. Prompt vazio com `@` mencionado: gera a personagem nos padrões dela (comportamento previsível, sem mágica).
2. **Tradução na geração:** o PT do usuário e das instruções é traduzido no momento de gerar (mesmo mecanismo barato da casa); o **original em PT e o compilado em EN são gravados juntos** no registro da geração — auditoria bilíngue.

   **A menção vira sujeito antes de traduzir; nunca é apagada** *(item 3d, 11/08/2026).* As duas perguntas são diferentes e cada uma tem a sua frase: **quem decide se a cena está vazia** é o texto *sem* a menção (regra 1, intocada), e **quem vai para o tradutor** é o texto *com* um sujeito no lugar dela. Apagar deixava a frase órfã, e um tradutor que recebe frase sem sujeito inventa um — três gerações reais provam: `@luna está no seu quarto gamer` saiu como *"is in **their** gamer room"* numa rodada e *"in **his**"* na outra, para uma personagem cujo sheet diz feminino; `Duas imagens **da @luna** mostra ela…` virou *"two images from **the exhibition**"*, porque "da mostra" também é um substantivo; `**a** @luna no quarto` virou *"**at** in her gamer room"*, com o artigo órfão traduzido como preposição.

   **E o possessivo, uma casa adiante** *(item 3b, 11/08/2026).* `no seu quarto` → `no quarto dela`, pela mesma tabela. É a metade do vazamento que a substituição do sujeito não alcança: com o sujeito já certo, a mesma frase voltou *"in **her** gamer room"* numa rodada e *"in **his** gamer bedroom"* na seguinte, porque "seu" é ambíguo por construção (dele / dela / seu de você) e um tradutor diante de ambiguidade **escolhe** em vez de devolver ambiguidade.
   
   **A regra é quase toda recusa, e o custo assimétrico dos dois erros é o motivo.** Deixar ambíguo é barato — o modelo às vezes acerta, e quando erra, erra como já errava. Reescrever errado é caro — o modelo obedece, e a cena vira outra cena com a autoridade de uma frase bem-formada. Cinco condições, todas obrigatórias: **uma pessoa só na frase** (a menção resolvida, e nenhum substantivo de pessoa em lugar nenhum — "no quarto do seu namorado" não se toca); **artigo antes do possessivo** (sem ele, tirar o "seu" deixaria o substantivo pelado, e inserir o artigo certo exigiria saber o gênero do substantivo); **o sintagma termina onde dá para ver** (uma ou duas palavras, fechadas por pontuação, conjunção, verbo comum ou preposição que abre frase nova); **nada de "de/do/da" logo depois**, que continua o sintagma; e **nada de "você" na frase**. Na dúvida, não reescreve. Medido contra os 11 prompts reais do banco que usam possessivo: **8 reescritos, 3 recusados** — e as três recusas são o mesmo caso ("vestindo **seu** biquíni", sem artigo antes), que continua ambíguo de propósito.

   O sujeito sai de uma tabela fechada por gênero da **versão congelada** — `ela` · `ele` · `a pessoa` —, com as três formas que o português exige (`de + ela = dela`, `em + ela = nela`) e absorvendo o artigo quando existe um (`a @luna` → `Ela`). Gênero não decidido lê como `a pessoa`: substantivo e não pronome, porque não há pronome neutro assentado em português e inventar um poria uma palavra que o modelo nunca viu no meio da cena. Tudo tabela e consulta — **sem rede, sem relógio, sem aleatoriedade** —, então o compilador segue função pura. *Isto remove a ambiguidade que fazia o tradutor chutar; não torna a tradução determinística, porque ela continua sendo chamada de modelo.* O que a menção virou fica gravado em `prompt_compiled.structure.mencao_sujeito` e aparece no "Ver prompt", porque a cena compilada não contém mais a menção — sem essa linha, nada no registro diria quais palavras da cena eram a personagem.
3. **`prompt_compiled` completo (quitação da dívida):** a estrutura gravada passa a incluir o estilo e as diretivas de referência — "com que estilo e com quais referências esta imagem nasceu?" respondível por campo, não por leitura de texto.
4. Cobrança e registro: `record_generation`, preço do catálogo, débito atômico só no sucesso, `sheet_source`/`entity_version_id` quando houver `@` — tudo já provado, nada novo a inventar.
   **Estilo marcado dirige a cena** *(15/12/2026).* Mesmo com o prompt vazio, o traje canônico e os padrões de cena do sheet não entram: no Provador, a roupa é o produto. O bloco do estilo vem depois da identidade e antes da cena do usuário; o uso do produto e as travas do estilo, depois das diretivas das referências; as restrições continuam fechando. Nos estilos que escondem o rosto, a âncora da folha pede corpo, pele e cabelo em vez do rosto. Tudo gravado em `structure.receita`, com a versão e o que ficou em pausa.
   **A idade fica, e o card da ficha não pede o rosto escondido** *(18/12/2026).* Com uma personagem ou um card de Character Sheet ligado, o estilo cala o corpo (a ficha responde) — e a frase «The person is an adult» ia junto, porque morava dentro da do corpo. Agora ela fica, em todo estilo com corpo em cena (receita `2026-12-18.1`). E nos estilos que escondem o rosto, ou na foto de costas, o **card de Character Sheet** pede o que a âncora do `@` já pedia: cabelo, proporções e pele «para as partes da pessoa que estão em quadro» — nunca «o rosto, com precisão». Medido na recusa do baby doll: no Nano Banana, os 6 pedidos com «match the face» foram recusados e os 4 sem ele passaram. → [`plano-provador-virtual.md`](plano-provador-virtual.md), P1.
5. **Ajustes de cena sobrescrevem por campo** *(10/08/2026, regra 4 da §6 do character sheet finalmente exercida com valor).* Em modo "padrões da personagem", o campo que o node respondeu **sai** do sheet e a frase do node entra no lugar — iluminação por iluminação, expressão por expressão, e **ângulo no lugar de pose e enquadramento** (§5.27: é o mesmo eixo da câmera). Em cena dirigida os padrões já não entravam, então os ajustes apenas **somam**, logo depois da cena do usuário. Ordem fixa: **ângulo → iluminação → expressão**. Um ajuste **não** torna a cena dirigida: a regra 1 continua decidindo isso pelo texto do prompt, e só por ele. Chave desconhecida lê como Auto **inteiro** — nunca meio-aplica, porque silenciar o padrão do sheet sem pôr nada no lugar seria a única saída realmente errada. Tudo gravado por campo em `prompt_compiled.structure.ajustes_cena` e mostrado em português no "Ver prompt".
6. **Um produto é um objeto, quantas fotos tiver** *(10/08/2026).* As fotos de um mesmo produto viram **uma instrução só**, não N. A primeira fala pelo grupo, nomeando todas as posições que ele ocupa, e diz antes de qualquer outra coisa que elas são o mesmo objeto:

   > *Reference images 2, 3 and 4 are the same single object photographed from different angles — show it once, not several times.*
   > *Use the product shown in reference images 2, 3 and 4, `<instrução traduzida>`.*
   > *Reproduce the exact product shown in reference images 2, 3 and 4 — same colors, pattern, materials and details, without alteration.*

   **E o card de Produto fala por um rótulo** *(Frente 1 · F2, 10/12/2026).* A Descrição do card — ou o Nome, quando
   ela está vazia — entra **antes** do «Use», na primeira foto, e a diretiva volta a ser a de sempre:

   > *Product in reference images 2, 3 and 4: `<descrição em inglês>`.*
   > *Use the product shown in reference images 2, 3 and 4, faithfully.*

   O inglês é o da leitura da foto **só** quando o português do card é idêntico ao dela e o aviso de público não acha
   nada nesse inglês; senão, a rota traduz o que está no campo. *O texto que chega ao prompt é o que o card mostra e
   o aviso varre* (condição do dono, 02/10). A chave desligada cala as palavras com as fotos. Detalhe e prova em
   [`plano-produto-diz.md`](plano-produto-diz.md), *O que a F2 fez*.

   **A cláusula de unificação vem antes da de fidelidade, e é ela que faz a segunda significar alguma coisa.** Sem ela, três "reproduce the exact product shown in reference image N" independentes dizem ao modelo que existem três produtos — e ele coloca três, ou mistura os três num quarto. Na estrutura gravada continua havendo **uma diretiva por imagem** (auditoria por imagem), com `grupo` e `unidade_en` novos; as fotos que não falam guardam `diretiva_en` vazia. Produto de **uma** foto degenera exatamente no comportamento de sempre — verificado no harness, byte a byte. A tradução da instrução acontece **uma vez por grupo**, não uma por foto.

## 7. Formatos por canal (presets v1)

Do catálogo do esboço original do projeto, os essenciais primeiro:

| Preset (intenção) | Alvo | Observação |
|---|---|---|
| Instagram Feed · Retrato | 4:5 | mapeia à proporção suportada mais próxima se a API não tiver 4:5 exato |
| Quadrado (IG/FB) | 1:1 | — |
| Stories / Reels / TikTok | 9:16 | — |
| YouTube / Thumbnail | 16:9 | — |
| Paisagem clássica | 4:3 | — |
| Retrato clássico | 3:4 | — |

O rótulo mostra intenção + proporção real ("Stories · 9:16"). O catálogo completo do PDF (banners, display, mastheads) entra por demanda, no mesmo mecanismo.

## 8. Escopo histórico da primeira versão e registros

O gerador atual aceita 1 a 4 imagens, Input de Prompt e Resultado separado. Esta lista descreve o corte original.

Quantidade >1, listas e lote (chegam com o assíncrono em Storyboard + Vídeos); nodes de texto reutilizável / list / assistant / router (o mini-modal do Magnific — conversa própria); categorias de biblioteca na galeria (Stock, Style, Camera, Effects); `@` para objetos, cenários e roupas (hoje só a personagem é mencionável; o produto entra pelo fio, e o `handle` dele já nasce no mesmo namespace para o dia em que a expansão chegar); multi-personagem numa geração; extração de descrição de produto (botão opcional futuro — N4); edição pós-geração (upscale, remover fundo — arsenal futuro); vídeo e Motion Control (conversa dedicada já registrada).

**Decididos contra, com motivo** *(10/08/2026)*:
- **Toggle "Ativar inputs" no bloco.** O estado da faixa de referências já comunica: se há miniaturas, há entrada; se não há, o "+" está ali dizendo como criar uma. Um interruptor a mais seria um estado a mais para o usuário manter na cabeça, sem nada novo em troca.
- **Node Resultado pré-vinculado no nascimento do gerador.** Caixa vazia esperando é ruído no canvas — e ruído que ocupa espaço permanente. O Resultado nasce no primeiro Gerar, que é quando ele tem algo a mostrar.
- **Input de pose/ângulo como node separado.** A lista de **ângulo de câmera** dos Ajustes de cena (§5.27) e o chip **pose** nas referências já cobrem os dois caminhos que existem: o vocabulário fechado e a imagem de exemplo.

**Adiado com data** *(10/08/2026)*: quantidade **x2–x4** por geração chega junto com o motor assíncrono da frente de vídeo. A N5 fica mantida pela razão de sempre — quatro imagens síncronas seriam quatro esperas em sequência dentro de um request HTTP, que é exatamente o que a invariante 1 proíbe.
## 9. Notas da implementação (09/08/2026)

Números e achados que só existiam como "conferir na implementação" quando esta especificação foi escrita. Registrados aqui porque a spec é o lugar onde se procura por eles depois.

**Proporções — todas exatas.** O Nano Banana Pro aceita `1:1 · 2:3 · 3:2 · 3:4 · 4:3 · 4:5 · 5:4 · 9:16 · 16:9 · 21:9`. Os seis presets da §7 mapeiam **sem aproximação**, inclusive o 4:5 do Instagram Feed que a §7 previa que talvez precisasse. O mecanismo de "cai na mais próxima, mostra o número real" existe e não tem uso hoje — é a garantia para o primeiro modelo que chegar com lista menor.

**Referências — teto de 6 por geração, com a folha contando dentro.** A documentação do Google dá dois tetos por categoria e não um total: Pro aceita até 6 imagens de objetos e até 5 de personagens; o Nano Banana 2, até 10 de objetos e até 4 de personagens. Seis é o número que satisfaz os dois tetos sob qualquer mistura que este produto consegue produzir (no máximo uma personagem, pela N2), e é um número que a tela pode dizer sem precisar ensinar as categorias do Google a ninguém. Vive numa tabela por modelo no código, ao lado dos preços.

**Resolução: 2K fixo.** No Nano Banana Pro, 1K e 2K custam o mesmo — pedir o menor seria pagar o preço cheio por menos. **Atualizado em 10/08/2026, quando o padrão virou o Nano Banana 2:** ali os tamanhos *não* custam o mesmo para nós (US$ 0,067 em 1K contra US$ 0,101 em 2K), mas o preço que o usuário paga é **por imagem, não por tamanho** — então a conclusão sobrevive à troca por outro caminho: gerar em 1K entregaria menos pelos mesmos 75 ⚡. A margem em 2K continua na régua da casa (≈56 centavos de custo real para 75 ⚡ cobrados, os mesmos ~1,35× do Pro). Um seletor de qualidade só passa a fazer sentido no dia em que o tamanho mudar o **preço em Sparks**; enquanto não mudar, ele seria um controle que só sabe piorar.

**Cláusulas de fidelidade, acrescentadas depois do primeiro teste real.** Um biquíni anexado como produto voltou com uma alça de cada cor: o modelo tratou a referência como inspiração. Cada tipo passou a carregar uma frase fixa em inglês que nomeia o que não pode mudar, e o `@` com folha carrega a de identidade. **Elevam a taxa de acerto; não garantem 100%** — nenhum prompt torna um modelo de imagem determinístico, e isso está escrito no código para ninguém redescobrir.

**Filtro de conteúdo é probabilístico, e varia por modelo.** A mesma configuração recusada pelo Nano Banana 2 passou de primeira no Pro, e passou no próprio NB2 na segunda tentativa com a frase reformulada. Consequências de produto: reformular é caminho legítimo (a mensagem de recusa diz isso), trocar de modelo também é (o seletor está ao lado do botão), e **recusa nunca cobra** — garantido por constraint, não por código.

**A âncora precisa ser boa.** Uma personagem cuja versão congelada guarda uma folha ruim gera imagens consistentemente ruins, com fidelidade perfeita ao que foi pedido — o pior tipo de erro de diagnosticar, porque nada está quebrado. Folha fotorrealista congelada é pré-requisito de consistência, não passo opcional. Registrado para o onboarding.

## 10. Notas da implementação (10/08/2026)

**O modelo padrão é o Nano Banana 2.** A decisão G2 escolheu o Pro a partir da inspeção de um fluxo profissional alheio, antes de este produto ter gerado a primeira imagem. Depois de dezenas de gerações próprias, a evidência é nossa: 75 ⚡ contra 100 ⚡, com fidelidade igual ou melhor na nossa amostra. O Pro continua a um clique no mesmo seletor — mudou qual vem pré-selecionado, não quais existem. Registrado em [`decisoes.md`](./decisoes.md); o `is_default` vive no catálogo e mudou por migration, como manda a invariante 11.

**`ajustes_cena` na estrutura, com leitura tolerante.** Gerações anteriores a este ciclo leem o campo como lista vazia — a mesma técnica que já cobria `foto_unica` e `fidelidade_en`, e pela mesma razão: um prompt guardado é o registro de algo que já aconteceu e não pode ser reescrito, então quem lê é que se adapta. O `campo` é string solta no leitor de propósito: um ajuste renomeado no futuro tem que continuar legível no histórico de hoje.

**As três listas cobertas no harness, não só na tela.** O compilador de canvas ganhou nove verificações novas fora do Next (`scratchpad/canvas-compile-harness.ts`): que tudo em Auto produz **exatamente** o texto de antes, que o ângulo derruba pose e enquadramento, que uma cena dirigida só soma, que chave desconhecida vira Auto inteiro, e que a referência de estilo visual sai com a cláusula certa. As 84 verificações passam — as antigas continuam sendo a prova de que nada regrediu.

## 11. Notas da implementação — Produtos (10/08/2026)

**O `{n}` deixou de ser um número e passou a ser a frase inteira.** As cláusulas fixas diziam `"reference image {n}"`; agora dizem `"reference {n}"`, e o substituto é `"image 2"`, `"images 2 and 3"` ou `"images 2, 3 and 4"`. Para uma imagem só, o texto de saída é **byte a byte** o de antes — o harness verifica isso explicitamente, porque é a única forma de trocar a mecânica de todas as diretivas sem mudar nenhuma geração de uma foto.

**O harness achou o bug na primeira execução.** A cláusula de fidelidade do tipo *estilo visual* estava partida em dois literais de string (`"…of reference " + "image {n} — …"`), então a reescrita passou por cima dela e o texto saía como `"reference image image 1"`. Nenhum typecheck pega isso; a verificação de 09/08 que compara a frase inteira pegou de primeira. **É o argumento inteiro a favor de verificações que comparam texto literal em vez de estrutura.**

**A conta do teto virou uma função só** (`lib/generation/capacity.ts`). Antes vivia em três lugares — a faixa mostrando "4 de 6", o seletor decidindo quantas imagens ainda aceita, e agora o fio decidindo se um produto cabe. Três cópias de um número que o usuário está prestes a ouvir são três chances de a tela prometer uma coisa e o servidor cobrar outra.

**A recusa do fio não mora no grafo.** Quando um produto não cabe, o motivo vai para uma fatia efêmera do store do canvas (`notice`), fora de `nodes` e `edges`. Se morasse nos dados do node, uma reclamação passageira marcaria o projeto como sujo e seria **salva no workflow** — e o usuário abriria o projeto amanhã com o aviso de ontem.

**O diálogo do produto é um overlay comum, não um `<dialog>`.** Um `showModal()` renderiza na *top layer* do navegador, acima de qualquer `position: fixed` — o seletor de fotos apareceria **atrás** do diálogo que o abriu. É o mesmo tipo de armadilha do modal dentro de um `transform` do React Flow, por outro caminho.

**O nome do produto é resolvido no servidor.** O navegador manda o `id`; a Server Action busca o `display_name` no banco antes de gravar no `prompt_compiled`. Registro de auditoria que acredita no rótulo que o navegador mandou não é registro de auditoria — a mesma doutrina que faz o `@` ser resolvido lá e não aqui.
