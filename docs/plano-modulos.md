# Plano · Os módulos dentro do Arsenal

> **Status: ✅ desenho aprovado pelo dono em 27/12/2026** («Tá aprovado o desenho»), com dois ajustes dele: **Personagens continua
> no alto do Arsenal**, e **não existe o botão «Ver exemplos»**. ✅ Fase 1 em 27/12, ✅ fase 2 em 28/12 e 🟡 fase 3 no ar em 28/12. Cada fase só vai ao ar com um ok novo.
> O desenho foi feito com a equipe inteira, Codex incluído. As telas ficam em `scratchpad/trabalho/modulos/aprovado/telas.html`.

**De onde veio.** No primeiro teste do projeto bíblico, o Gerar Vídeo só oferecia ajustes de provador. A inteligência de venda
mora dentro dos blocos que geram: os estilos descrevem um produto e mandam ninguém falar. Isso serve ao TikTok Shop e atrapalha
um vídeo narrado ou um bicho cantando.

## 1. O que o dono disse

- **O canvas é livre.** Os módulos ficam no Arsenal, e a pessoa puxa o que quiser para o mesmo fluxo.
- **«Começar em branco ou com Storyboard» não faz sentido:** o fluxo novo já nasce em branco.
- **O bloco de vídeo focado em produto e TikTok Shop não muda:** «a gente não pode mexer nas configurações que a gente já fez».
- **Um módulo para cada tipo de vídeo é desgaste.** Poucos módulos.
- **Nada se limita:** personagem 3D também vende produto, e bichos dançando podem ganhar com o vídeo e com a venda.
- **Vídeo longo** é um módulo próprio, com o Roteiro e a Máquina, e consistência de personagem, cena e voz.
- **Criar ou inserir a personagem vem primeiro** (27/12): «geralmente isso vai ser uma das primeiras ações que a gente vai ter dentro
  do fluxo».
- **Sem exemplos de prompt** (27/12): «prompt cada um vai digitar de um jeito». No lugar, virá uma biblioteca de prompts (§5).

## 2. O Arsenal aprovado

De cima para baixo:

| Grupo | O que tem dentro |
|---|---|
| **Personagens** | as do projeto, Nova personagem e Adicionar existente |
| **Gerar Imagem** | sozinho, porque serve a todos: «Escreva a cena e gere a imagem» |
| **Mostrar um produto** · Crie vídeos para vender seu produto. | o **Gerar Vídeo** de hoje, sem nenhuma mudança |
| **Criar um vídeo** · Descreva a cena ou anime uma imagem. | um bloco novo; um toque já o cria |
| **Contar uma história** · Planeje e junte várias cenas em um vídeo. | Roteiro, Máquina de Storyboard e o Fluxo de Storyboard pronto |
| **Inputs** | os sete de hoje, na ordem das portas |
| **Galeria** | Galeria, Biblioteca de estilos e Meus movimentos |

- **Fechado, no computador:** só os ícones, com um traço entre os grupos. Aberto, o traço vira o título, sem os ícones subirem nem descerem.
- **No celular:** o botão «Arsenal» abre um painel de baixo. Personagens já vem aberto no alto; os outros grupos abrem com um toque.
- **Só a inteligência se separa.** Modelos, preços, cobrança, fila, galeria, estilos, movimentos e publicação continuam únicos.
- **O que não passa de um bloco para o outro:** provador, costas, estilo de venda e autorização de gasto. «Continuar» mantém o grupo.
- **O produto da loja se liga ao publicar**, sem precisar aparecer no vídeo (é a T6 do [plano do TikTok Shop](plano-tiktok-shop.md)).

**O custo da ordem.** No desenho, com Personagens no alto, só 4 dos 7 Inputs apareciam sem rolar numa janela de 900 px de altura. A fase 2
apertou as linhas e voltou ao de antes: os 7 sem personagem no projeto, 6 com uma, nenhum com oito.

## 3. O bloco «Criar um vídeo»

**O nome é decisão do dono, de 28/12.** Até então o bloco se chamou «Criar um clipe», que lembrava clipe musical. O nome interno segue `clip-generator`.

- **Entra texto, uma imagem, ou os dois.** Sem imagem, o vídeo nasce do texto. Um fio de imagem vazio espera a imagem: o bloco nunca
  troca em silêncio para «só texto».
- **À vista:** o resultado, a barra do motor (modelo, proporção, qualidade, duração, som) e o botão com o preço. O resto fica em «Mais».
- **Não tem** ajustes de venda, provador, «De costas», botão de exemplos nem escolha de tipo. Quem diz se é bicho, boneco ou paisagem é o texto.
- **A fala entre aspas fica no idioma original**, só neste bloco. No Produto e na Máquina ela continua sendo traduzida, como hoje.
- **Personagem, produto e cenário juntos:** primeiro se gera a imagem, com clique e preço próprios, e depois se anima.
- **Bicho ou boneco que volta em todo vídeo:** por ora, uma imagem fixa, do Input ou da Galeria.

**O que o dono pediu ao ver o bloco, em 28/12** (vale sobre as linhas acima onde divergir):

- **Quase os mesmos recursos do Gerar Vídeo:** «os mesmos modelos, o mesmo estilo visual lá, a opção de adicionar input, ajustes». O que muda é
  a inteligência por trás. A barra fica na mesma ordem, e a caixa «Mais» sai.
- **Ajustes existe neste bloco, com conteúdo próprio:** nada de venda nem de provador.
- **O botão de som está sempre à vista.** Se o modelo tem som, liga e desliga. Se não tem, fica apagado, com o aviso do motivo.
- **Nascer em Veo 3.1 Lite tanto faz** para ele. Fica.
- **O nome é provisório:** «clipe remete a clipe musical». O nome novo se decide antes de o bloco ir ao ar, para não trocar depois.
- **Lugar para a voz desde já:** a narração do próprio modelo, ou uma voz à parte com sincronia labial ([plano da voz](plano-voz.md)).

**✅ Desenho aprovado em 28/12** («Pode construir. Barra dividida, Ajustes, voz do modelo e Movimento; nada vai ao ar nem gasta»). As telas estão em
`scratchpad/trabalho/voz/desenho/bloco-com-voz.html`. Entram nesta fase:

1. **A mesma barra do Gerar Vídeo, dividida entre os dois blocos.** O `video-config.tsx` ganha três entradas opcionais: o modelo apagado com o
   motivo, o som ligado e travado com o aviso, e as proporções de quando só há texto. É a única exceção do dono à regra do §4, e só vale com a
   prova de que as barras do Gerar Vídeo e do Gerar Imagem saem idênticas às de antes.
2. **Ajustes:** câmera, ritmo e visual (realista, animação 3D ou desenho). «Automático» não acrescenta nada; com imagem ligada, o visual é o dela.
3. **«Voz e fala», com a voz do próprio modelo:** um campo para a fala, dita por alguém na cena ou por um narrador.
4. **A entrada Movimento**, com as regras do Gerar Vídeo: só os modelos que copiam movimento, o preço do trecho, e o vídeo sem som.

**Situação: 🟡 no ar em 28/12, com o ok do dono («Testar e publicar»).** Os quatro itens foram testados no navegador dele, sem gerar nada. No teste do
Movimento, o envio do trecho ao armazenamento foi desviado, para não deixar arquivo: o recorte, a ligação, a troca de modelo, o preço e a volta depois
de recarregar foram vistos; o envio é o mesmo que o Gerar Vídeo já usa. As barras do Gerar Vídeo e do Gerar Imagem saem iguais às de antes, fora as três
frases do som aprovadas no mesmo dia. **A fase só fecha com o primeiro vídeo pago**, um clique do dono, com o pior caso escrito antes. **Sem prova:** um vídeo de verdade, a fala em português, a
qualidade do movimento copiado e um celular real.

A voz que a pessoa escolhe vem depois da folha de storyboard (§3b), com ok próprio ([plano da voz](plano-voz.md), cabeçalho).

### 3b. A folha de storyboard, com fala e trilha, num pedido só *(o dono, 28/12)*

**O pedido:** «algo que funcione como se eu estivesse usando diretamente na própria plataforma, por exemplo, o Kling ou do Google». Entregar uma folha
com a sequência, ou uma personagem, um cenário e um produto, e receber o vídeo com fala e trilha sonora, para qualquer tipo de conteúdo. Passa na frente do
desenho da voz escolhida.

**O que faltava:** o bloco usa a imagem como **primeiro quadro**, e uma folha apareceria parada no começo do vídeo. Ela tem de ir como **referência**,
na rota `reference-to-video`. O guia do Kling 4.0 e o do Seedance 2.5 preveem a folha como sequência de planos; o do Seedance sugere até 15 quadros, com
desenho simples e sem texto.

- **A imagem ganha um papel:** «Primeira cena» (como hoje, e o padrão) ou «Storyboard». Depois da folha, na entrega seguinte, várias imagens com papel próprio:
  personagem, produto e cenário. O servidor já nasce com a lista.
- **Modelos com «Storyboard»:** Kling 4.0 Flash (o que abre), Kling 4.0, Seedance 2.5 Flash e Seedance 2.5. A proporção é sempre escolhida, porque «Da
  imagem» daria ao vídeo o formato da folha.
- **Por trás dos panos:** seguir os quadros na ordem, manter as personagens, não mostrar a folha, os números nem o texto dela, sem legendas.
- **Trilha sonora:** um campo opcional na janela da fala, que neste bloco se chama «Voz e trilha». No Storyboard, em branco, o pedido diz «sem música de
  fundo», porque o Kling põe música sozinho.
- **Preço:** pelas páginas da fal, o segundo custa o mesmo da rota de hoje nos quatro modelos, e a equipe confere contra o catálogo. Batendo, não há migration nem função de cobrança nova.
- **O vídeo longo com continuidade, como as novelinhas, é da Máquina de Storyboard.** A parte que monta o pedido fica separada da tela, para ela
  reaproveitar.
- **A voz da ElevenLabs com sincronia labial é opção para depois** ([plano da voz](plano-voz.md)).

**Situação:** 🟡 **a entrega 1, a folha, foi para o ar em 28/12**, com o ok do dono, e fica aberta até o primeiro vídeo pago, que é um clique dele. A entrega 2, várias imagens no mesmo vídeo, foi para o ar no mesmo dia, à noite, com o ok dele, e também fica aberta até o primeiro vídeo pago.

**A entrega 2, como o dono definiu em 28/12, à noite:** a pessoa duplica o Input de Imagem, liga e pronto, sem bloco novo. **O limite é o do modelo escolhido, não quatro**: até 10 no Kling 4.0, no 4.0 Flash e no Seedance 2.5 Flash; até 30 no Seedance 2.5; até 9 no Kling 4.5 Preview e no Seedance 2.0, com o mesmo preço do catálogo (páginas da fal, lidas em 28/12). O Veo 3.1 e o Fast têm a rota, mas a página não diz o máximo: ficam para depois. O papel de cada imagem vira ajuda opcional. Toda imagem ligada entra no vídeo: se passar do limite, o botão apaga e diz por quê. Testada no navegador do dono em 28/12, sem gerar nada: três fotos e uma repetida, duplicando o card; os papéis, os avisos, a troca de modelo e o número fixo ao desligar uma imagem, também depois de recarregar. O banco terminou igual. Sem ver nesse teste: a largura de celular, que a equipe provou à parte. **Ficou para a entrega 3 (§3c):** os Inputs de Produto e de Cenário ligados ao bloco; o Veo 3.1 com várias imagens; «imagens 1,2 e 3» com a vírgula colada; a recusa que fala da instrução do card quando o problema está nela; o card duplicado, que nasce por cima do bloco; e a dica da entrada, que ainda fala de uma imagem só.

- **O preço bate com o catálogo** nas páginas da rota de referência dos quatro modelos. Sem migration e sem função de cobrança nova.
- **O pedido de quem não usa a folha não mudou:** 2.058 do bloco e 931 do Gerar Vídeo e da Máquina iguais, fora o número da versão das frases.
- **Provas:** servidor 89 de 89 e 39 de 39, com 59 erros plantados pegos; tela 25 de 25, com 25; blindagem 69 de 69 e 24 de 24; as 626 e a mira verdes.
- **Na tela do dono, sem gerar nada:** os quatro modelos, os seis formatos, os preços, a trilha, a volta para «Primeira cena» e o aviso do Movimento, também depois de
  recarregar. O banco terminou igual.
- **A folha fora de 2:5 a 5:2 ganha margem branca, só no Kling e só como consulta.** Uma grade comum, de 3 por 2 quadros deitados, dá 2,67 e seria recusada.
  Nada se corta nem se deforma. Na imagem de partida não há margem, porque ela apareceria no vídeo: ali a recusa continua.
- **A leitura do Codex achou um defeito que podia cobrar errado, antes de ir ao ar:** ligar um Movimento tirava o papel «Storyboard» em silêncio, e a folha sairia
  como primeira cena. Agora o papel fica, e o botão apaga com o motivo.
- **Para conferir com o painel da fal,** vale `prompt_compiled.structure.endpoint`, a rota que foi de fato. `params.endpoint` guarda a rota de imagem do modelo.
- **Sem prova:** que os modelos sigam bem a folha e ignorem a margem, a fala em português nessa rota, a trilha e o som do Kling 4.0 Flash nela.

### 3c. A entrega 3: Produto e Cenário ligados, e texto maior *(aprovada pelo dono em 28/12, à noite)*

«Pode construir / A equipe faz a A e depois a B; nada vai ao ar nem gasta Sparks». Cada parte vai ao ar com um ok novo. Telas e desenho do servidor em
`scratchpad/trabalho/entrega-3/` (`desenho.html`, `servidor.md`, `frases.md`). **Banco e cobrança: nada muda.** Gerar Vídeo, Gerar Imagem, Estilos e Máquina também não.

**Situação:** 🟡 parte A testada no navegador do dono e no ar em 29/12, com o ok dele, e a parte B também, no mesmo dia. As duas ficam abertas até o primeiro
vídeo pago.

**Provado na parte A, sem gastar:** prazo do clique 37 de 37 e nenhum segundo envio nas ordens sorteadas, com o erro plantado pego; texto longo 19 de 19; 931
pedidos antigos iguais, byte a byte; as 626 e a mira do lote verdes; telas 24 de 24, com 59 erros plantados e pegos; tipos, lint, mapa e build limpos. **No navegador do dono, sem gerar nada:** o botão acende com 2.500 letras e apaga com 2.501; com duas
imagens de referência, 3.100 passam; «@», aspas abertas e a mesma foto apagam o botão e dizem o card; o Movimento diz qual instrução não vai; a cópia de Imagem, Produto e
Movimento nasce embaixo e a dos blocos, ao lado; o fluxo reabre igual. O projeto de teste foi excluído, e o banco terminou igual, inclusive os 13 fluxos.

**Provado na parte B, sem gastar:** servidor 72 de 72 nos casos dela, 271 de 271 nos do bloco e 194 de 194 nos da folha; 931 pedidos antigos iguais, byte a byte; as 626 e a mira
do lote verdes; prazo do clique 37 de 37, com o erro plantado pego; telas 33 de 33, com 104 erros plantados e pegos; pedidos sem Produto nem Cenário iguais aos da parte A; as
barras do Gerar Vídeo iguais; tipos, lint, mapa e build limpos. **No navegador do dono, sem gerar nada:** o Produto
com 2 e com 5 fotos, a troca do Veo para o Kling 4.0 Flash com o preço, o Cenário como referência e como Primeira cena, a mesma foto em dois cards, o Produto duplicado, 12 fotos num
limite de 10, a foto pequena demais em 16:9, as aspas e o «@» da descrição, e o Movimento recusado; o fluxo reabriu igual. O projeto de teste foi excluído, e o banco terminou igual,
inclusive os 13 fluxos. **Sem prova:** o que os modelos fazem com as fotos de um produto.

**Parte A, primeiro:**
- **Limite de texto:** pedido com imagens de referência ou folha passa de 2.500 para **20.000 letras**. Uma imagem só como Primeira cena, só texto e Movimento seguem em
  2.500. Pelo esquema da fal, os dois Kling 4.0 aceitam 26.000 e o Kling 4.5 Preview, 52.000. Os três Seedance não declaram: ali, 20.000 é regra da casa.
- **A tradução vai em partes** acima de 4.000 letras, ao mesmo tempo. Uma parte que falha recusa tudo, sem cobrar.
- **A instrução do card da Primeira cena vai junto do pedido.** Sem instrução escrita, o pedido sai igual, byte a byte. Com Movimento ela não vai, e a tela diz.
- **Antes do clique,** a tela diz qual card tem «@» ou aspas abertas na instrução.
- **Citações:** «imagens 1,2 e 3» e «imagens 3 a 1» são entendidas.
- **O card de entrada duplicado nasce embaixo do original,** no primeiro espaço vazio, e a vista acompanha sem mudar o zoom. Os blocos não mudam.
- **O prazo do clique:** a rota sobe para 300 s, e o servidor desiste se passar de 90 s antes de gravar a linha, ou se ela só for confirmada depois de 120 s. Nada é
  enviado nem cobrado. A espera da tela continua em 120 s. Uma prova lê as duas constantes e fica vermelha se a relação quebrar.
- **O saldo é lido antes da tradução.** Quem decide continua sendo a função do banco.

**Parte B, Produto e Cenário:**
- **Vão como referência, também sozinhos.** O Produto não abre menu; o Cenário escolhe entre «Cenário» e «Primeira cena». O Input de Imagem marcado «Produto», sozinho,
  continua sendo a Primeira cena.
- **O que a referência pede:** o texto da cena, um modelo que a aceite e uma proporção escolhida. O som fica ligado. O bloco abre no Veo 3.1 Lite, que não a aceita, e a tela
  oferece o Kling 4.0 Flash com o preço: 420 ⚡ em 6 s, contra 225 ⚡ do Veo com o Cenário como Primeira cena.
- **Um número por card.** «imagem 2» é a primeira foto do Produto (a Frente, se marcada). Cada foto diferente conta no limite do modelo; a quantidade não muda o preço.
- **O texto do Produto:** a descrição; sem ela, o nome. As aspas e o «@» saem do pedido, e o card fica intacto. A geração grava o original e o enviado.
- **A mesma foto em dois lugares vai uma vez,** e a tela diz qual card vale. Produto duplicado manda a descrição uma vez só.
- **Foto pequena depois do recorte:** a tela diz qual imagem é, e o botão fica apagado. No desenho ele aparecia aceso, mas o servidor recusaria o clique.
- **Ajuste de tela, sem pressa:** o Cenário sozinho, como referência, ainda aparece sob o título «Imagem de partida».
- **Ficou para depois:** foto muito comprida (3 por 1) sozinha no Kling, sem escolher o formato, ainda acende o botão, e o servidor recusa sem cobrar; e a medida
  de uma foto WebP com rotação gravada no arquivo pode sair virada.

**O Veo 3.1 fica fora das várias imagens:** o Google só confirma até 3 imagens de uma única pessoa ou de um único produto.

**Sem prova:** o tempo da tradução de um texto longo; se os modelos obedecem a um texto de 16 mil letras; se juntam bem as fotos de um produto e respeitam os lados.

A base já existe: é a parte 1 do [vídeo que nasce do texto](plano-video-texto.md). Ela mudava o Gerar Vídeo; em 27/12 saiu de lá e ficou
guardada em `scratchpad/trabalho/modulos/base-criar-um-clipe/`. O Gerar Vídeo do disco voltou a ser, byte a byte, o que está no ar.

## 4. As fases

**Em toda fase:** os arquivos dos blocos de produto ficam iguais aos do ar (`f2568be`), e a fase para se eles mudarem (na fase 3, com a exceção da barra, no §3). Fluxos salvos,
pedidos, preços e recusas são comparados com os de antes. Cada prova precisa pegar um erro plantado.

| Fase | O que entrega | Como se prova | Situação |
|---|---|---|---|
| **1 · O «+» em branco** | um toque cria um fluxo vazio, sem pergunta | um fluxo por clique, mesmo com clique duplo; os antigos reabrem com blocos, fios e vídeos | ✅ 27/12 |
| **2 · O Arsenal** | os grupos, os nomes e a ordem do §2, e o painel do celular | cada atalho cria o mesmo bloco de hoje, no computador e em 390 px; quantos Inputs cabem em 900 px sem rolar, com 0, 1 e 8 personagens | ✅ 28/12 |
| **3 · «Criar um vídeo»** | o bloco do §3, que só então aparece no Arsenal | antes de tudo, medir o que o canvas mostra se o código voltar atrás com o bloco novo já salvo; um envio por clique; as aspas intactas | 🟡 no ar em 28/12; falta o primeiro vídeo pago |

- **Até a fase 3, «Criar um vídeo» não aparece.** Um atalho sem bloco seria uma promessa vazia.
- **Dinheiro só na fase 3.** O primeiro clipe pago é do dono, com o custo máximo escrito antes do clique.

### O que a fase 1 fez (27/12/2026)

- **Um toque no «+» cria o fluxo vazio e abre.** Saíram a pergunta, os textos dela e a leitura de `modelo` no endereço; um endereço
  antigo abre o fluxo normal. O par pronto continua no Arsenal, em «Fluxo de Storyboard».
- **No celular, as abas e o «+» ganharam uma linha embaixo da barra**, que sai da frente quando o Arsenal abre. O nome do projeto
  encolhe, e o estado do salvamento desce para baixo da barra e nunca some.
- **Se não der certo, a tela diz o motivo.** Sem resposta, manda conferir antes de repetir, porque o fluxo pode ter sido criado.
- **Provas da equipe:** a ação 4 de 4, com 6 erros plantados pegos; o «+» e o renomear 16 de 16, com 20; os endereços e fluxos antigos
  4 de 4, com 5; num Next de verdade com banco de mentira, 32 de 32.
- **Na tela, com o banco de verdade:** 5 criações para 5 gestos, contados no servidor. Em 390 px, nada se cobre: «Salvo», TikTok, abas,
  «+» e Arsenal fechado têm cada um o seu lugar, e a confirmação de excluir cabe inteira.
- **Sem prova:** celular e leitor de tela de verdade, e a tecla Enter segurada num teclado físico. Dois toques separados por quase um
  segundo criam dois fluxos, porque são dois gestos.

### O que a fase 2 fez (28/12/2026)

- **O Arsenal em grupos, na ordem do §2, sem «Criar um vídeo».** Cada atalho cria o mesmo bloco de antes, com os mesmos dados. Uma lista
  só descreve os atalhos, e o trilho e o painel leem dela: um não fica para trás do outro.
- **No celular, o botão «Arsenal» abre um painel de baixo**, que fecha pelo «×», pelo Esc, por um toque fora e a cada escolha. Ele tem um
  «×» no lugar da barrinha de arrastar do desenho, e o ícone de cada grupo repete o do primeiro bloco dele.
- **Saiu o aviso de projeto sem personagem**, e os textos de 11 px ficaram mais claros: o contraste foi de 3,5 para 6,4 ou mais.
- **Provas da equipe, num navegador isolado:** Arsenal 14 de 14 casos, com 24 erros plantados pegos; celular 8 de 8, com 13. Os arquivos dos
  blocos de geração ficaram iguais aos do ar.
- **Na tela, com o banco de verdade:** os 13 atalhos de bloco, o arraste e as 5 janelas no computador; em 390 px, os 12 atalhos e as 5
  janelas, com os 17 toques no item certo. O estilo «Provador» montou os três blocos sem gerar. Um fluxo antigo abriu com os 21 blocos, os
  17 fios e os 7 vídeos. No fim, o banco igual ao de antes.
- **Com a letra de verdade, os 7 Inputs cabem em 900 px por 4 px.** Uma linha a mais no Arsenal põe o último para rolar.
  **Decisão do dono (28/12): rolar dentro do Arsenal é normal.** «Ele foi feito para ter scroll ali dentro». «Criar um vídeo» entra como na tela
  aprovada, com as frases, e nada mais se aperta para caber. No mesmo dia, o aperto foi desfeito: fundo inteiro no ponteiro, frases inteiras
  e respiro em volta das linhas.
- **Sem prova:** usar um movimento salvo, porque o dono ainda não tem nenhum; celular, teclado e leitor de tela de verdade. Em 390 px, os
  toques foram de um script.

## 5. A biblioteca de prompts 📌

Pedida pelo dono em 27/12, **mapeada e sem fase aberta**: prompts prontos **para imagens**, **para dar movimento** e **para vídeos**.
Até ela existir, nenhum botão a anuncia.

A decidir quando chegar a vez dela, com um desenho antes:

1. Quem escreve: só o TKS, só a pessoa, ou os dois (a Biblioteca de estilos já separa o que é publicado do que é de cada um).
2. Onde abre: no Input de Prompt, na Galeria do Arsenal, ou nos dois.
3. Se o prompt mostra a imagem ou o vídeo que saiu dele.
4. Se um prompt aprovado num resultado vai para a biblioteca com um toque.

## 6. Depois destas fases

- **O Muse Video 2** e mais de uma imagem de referência, nos modelos que aceitam.
- **A voz igual do começo ao fim** em «Contar uma história» ([plano da voz](plano-voz.md)).
- **Bicho ou boneco com ficha própria**, se a imagem fixa não bastar.
