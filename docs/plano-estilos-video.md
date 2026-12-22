# Plano — Estilos de vídeo e direção de movimento

> **Status: ✅ APROVADO pelo dono em 15/12/2026, com as seis recomendações do §8.** Abertas em sequência: E0, E1 e E2.
> A primeira versão, da mesma noite, foi lida por ele e voltou com seis ajustes (§1.1) e 30 capturas de tela de um
> sistema de mercado (§1.2). Esta versão troca o desenho: **um estilo que se escolhe, um motor que dirige.**
> Frente 2 da fila de 13/12 ([`ROADMAP.md`](ROADMAP.md) §4), **puxada pelo dono em 14/12**, à frente da Voz.
> Regra 9 do [`CLAUDE.md`](../CLAUDE.md): este arquivo existe antes de qualquer código da frente.

---

## 1. O pedido — 14/12/2026, nas palavras do dono

> «Vamos deixar a voz para uma próxima fase. Vamos avançar aqui na questão de colocar prompts de movimento,
> comandos ali de movimento, instruções para ela se movimentar, o que ela vai fazer. Eu quero também avançar na
> parte de estilo POV, estilo UGC, todos aqueles estilos lá que a gente já debateu.»

> «Nós precisamos chegar nas fases aí da gente fazer junção de produtos, ela experimentando produtos […] provador.
> Então a gente precisa de ter toda essa estilização ali, essa possibilidade.»

> «Esse negócio de ficar gastando crédito só para testar vídeo sem som, não faz sentido nenhum. […] Testes, por
> enquanto, você mesmo vai fazer […] sem gastar dos meus créditos lá na API da FAL. Vai ser teste interno aqui e
> depois […] a gente já vai testar num vídeo para valer mesmo.»

> «Nós vamos ter que ter uma biblioteca lá de cada estilo, vai ter ali um molde já visual […], um vídeo simulado já
> pronto para a pessoa — eu ou qualquer pessoa da equipe — saber o que aquele estilo faz. Além do nome, ela também
> vai ver um vídeo já pronto como preview, como se fosse uma biblioteca de modelos.»

**O que isto decide:**

1. **A Voz espera.** O [`plano-voz.md`](plano-voz.md) continua aprovado, parado na V0; nada dele é desfeito.
2. **A frente agora é esta:** estilo de vídeo, direção de movimento, e a personagem com o produto (o provador).
3. **Cada estilo tem um vídeo de exemplo**, numa biblioteca que qualquer pessoa da equipe abre.
4. **Nenhum Spark de provedor em teste.** Toda fase se prova por dentro — função pura, servidor com rede falsa,
   tela sem clicar em Gerar. Clique pago, só o de um vídeo para valer, e é dele.

### 1.1 Os ajustes do dono, ao ler a primeira versão

1. **Menos campo de texto, mais motor.** «Eu quero ter menos campo de digitação de texto e mais ação do próprio
   motor. Eu quero um motor mais treinado, com a capacidade de entender o que eu quero.» A exceção é a fala — o
   que o avatar diz pede uma instrução mínima —, e ela é da frente de Voz.
2. **Sem «Ver o pedido».** «Eu não quero ver isso. Eu quero que o motor envie isso por detrás dos panos. […]
   Ninguém precisa de ver isso, a gente precisa apenas que eles vejam o resultado final.»
3. **Otimizar sempre.** «Tem que ser algo que a gente vai poder otimizar constantemente.»
4. **Input de movimento.** «Eu vou colocar um input de um vídeo ali: eu quero que ele copie exatamente o movimento
   deste vídeo.» É o Motion Control, que a primeira versão tinha deixado de fora — **volta para dentro** (E6).
5. **Salvar o que deu certo.** «Gostei deste modelo? […] ele entra para a nossa biblioteca, com o nome ali.»
6. **Estilos que faltavam:** *faceless* (sem rosto) e *faceless top down* (sem rosto, câmera de cima).
7. **Ligar, não copiar.** «É bem Ctrl+C, Ctrl+V. O nosso vai ser ligação, ligar fluxo, ou então selecionar. […] Vou
   clicar nela, selecionar e ela já vai ser marcada lá.»
8. **A régua:** «Quero coisas bem avançadas, mas tudo tem que ser para um leigo conseguir utilizar.»

### 1.2 O que as capturas ensinam

As 30 capturas estão em `scratchpad\referencias-estilos\` (fora do repositório). São de um **sistema de prompts**
vendido por assinatura: uma galeria de prompts prontos e uma lista de «agentes» — textos que a pessoa copia, cola
no ChatGPT, responde a um questionário, recebe uma imagem, pede o prompt do vídeo, copia de novo e cola no gerador
de vídeo. **Três ferramentas e quatro colagens para um vídeo.** Aqui é um fluxo só — e é essa a nossa vantagem.

| o que eles fazem | o que isto ensina | onde entra |
|---|---|---|
| **O prompt de vídeo tem anatomia fixa:** abertura (duração, proporção), **travas** (câmera, celular invisível, produto, detalhe, corpo, ângulo), uma **linha do tempo do movimento** de 2 em 2 segundos, o ambiente, o tom, plano único, sem fala | uma receita boa não é uma frase — é uma **estrutura com travas**. É o que falta ao nosso pedido de hoje, que é uma frase só | **E0** — a anatomia da receita (§4.4) |
| **A linha do tempo cita os detalhes DAQUELE produto** — «toca o laço», «mexe no babado», «mostra a argola dourada» | o movimento nasce do produto, não de quem digita. É isto o «motor mais treinado» | **E3 — o Diretor** (§3.4) |
| **Trava reforçada num detalhe** («reforcei a trava do laço no braço») | o que o vídeo mais estraga é o detalhe pequeno; a trava tem de nomeá-lo | E0 (trava de produto) e E3 (trava por detalhe) |
| **Um questionário de 7 perguntas** — modelo, biotipo, ângulo, cenário, movimentos, fala, entrega —, **cada uma com «o agente escolhe»** | poucas perguntas, de marcar, **sempre com a opção de deixar o motor decidir** | E1 e E2 — os «Ajustes» (§3.2) |
| «Minha própria modelo · nova modelo de IA» e «biotipo» | nós já temos: é a **personagem** e a ficha dela. Duas perguntas a menos | — |
| A imagem sai primeiro; o prompt do vídeo vem depois, com as mesmas escolhas | **o estilo tem duas metades** — o quadro de partida e o movimento — e a segunda herda a primeira | E2 — **o estilo viaja no fio** (§3.3) |
| A galeria mostra **antes → depois**: a foto do produto num canto e o resultado no cartão | o cartão da biblioteca mostra de onde saiu e aonde chegou | E4 — a biblioteca (§3.5) |
| 940 prompts, um por tipo de peça (faceless blusa, faceless vestido, faceless short…) | **não precisamos de 940.** Um estilo + a leitura do produto compõem o caso; a variedade é do motor, não de uma lista | E0 + E3 |
| «Para variar as cores, mande o print de todas» | o card de Produto já guarda até 5 fotos | mapeado (§5) |
| Entrega: «uma imagem · três imagens · storyboard de nove cenas» | já temos as três: o bloco, a quantidade 1–4 e a Máquina | — |

**Os outros «agentes» deles — mapeados, não construídos agora** ([`ROADMAP.md`](ROADMAP.md) §2.2): analisador de
venda (público, ângulo, três textos de venda, nota), ganchos e títulos, roteiros de venda por método (aberturas
prontas, falas para aprovar), storyboard de nove fotos do produto em uso, troca de imagem (mesma pose e luz de
outra foto), carrossel de cinco produtos e o conferente de regras antes de publicar. *O nosso «Ler a foto» já é o
analisador de produto deles na parte que descreve a peça; o que eles têm a mais é estratégia de venda, que é outra
leitura — e que o nosso contrato de leitura deixa de fora de propósito (a regra do público).*

---

## 2. O que já existe — lido no código em 14/12

| peça | como está | onde |
|---|---|---|
| **formato** — 8 chaves | `pov` · `selfie` · `review` · `comercial` · `demonstracao` · `provador` · `react` · `rotina_grwm`. **Só rótulo**: quem escolhe é o modelo que escreve o Roteiro; não muda o pedido da imagem nem o do clipe | `FORMATO_KEYS`, `src/lib/storyboard/contract.ts` |
| **estilo** — 4 chaves | `ugc` · `editorial` · `cinematografico` · `publicitario`. Só rótulo, igual | `ESTILO_KEYS`, idem |
| no banco | `storyboards.formato` e `.estilo` são **texto livre, sem CHECK** — chave nova não pede migration | `20260816185603_storyboards.sql` |
| **o movimento no Gerar Vídeo** | **um campo de texto** («Movimento · opcional»). Vazio, vai uma frase padrão; escrito, é traduzido e vai sozinho | `video-generator-node.tsx` · `runVideoSubmission`, `src/lib/generation/video-generate.ts` |
| o tradutor no caminho do vídeo | um modelo de texto já é chamado no clique, **sem lançamento no extrato** — o custo é absorvido | `translateItems`, `src/lib/prompt/translator.ts` |
| **«Estilo» no Gerar Imagem** | **já existe, e é outra coisa:** o visual da renderização — fotorrealista, ultra realista, cinematográfico, editorial de moda, ilustração, anime… | `ESTILO_RENDERIZACAO`, `src/lib/character-sheet/dictionary.ts` |
| **o produto na imagem** | o card de Produto entra por fio; o texto dele vira *«Product in reference image N: …»* e fica gravado na geração. **Aberto desde 11/12: a blusa VESTIDA pela personagem** | `src/lib/generation/product-text.ts` · [`plano-produto-diz.md`](plano-produto-diz.md) |
| **o pedido à vista** | o Resultado abre um painel com o português e o inglês do pedido — para qualquer conta | `prompt-inspector.tsx` · `result-node.tsx` |
| o pedido ao provedor | uma forma por família (Kling, Veo, Seedance); todos recebem **um `prompt` de texto** — é por ele que a receita entra | `src/lib/providers/fal.ts` |
| modelos de fluxo pronto | **um**: «Fluxo de Storyboard», montado num clique | `addStoryboardMachine`, `src/lib/canvas/store.ts` |
| **Motion Control** | nada no código. Lido na fonte em 14/12: **Kling Motion Control 2.6** recebe **uma imagem + um vídeo** e cobra **por segundo** (Standard US$ 0,07 ≈ **53 ⚡ por segundo**); o vídeo de referência vai até 10 s ou 30 s, e a página pede **pessoa realista, corpo inteiro ou meio corpo, com a cabeça à vista** | `scratchpad\a0-fonte\paginas\` · [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) §5 |
| a decisão que já dizia como | *«Modos são receitas de prompt, como dado de catálogo — não código.»* | [`decisoes.md`](decisoes.md), 13/08/2026, item 2 |

---

## 3. Como fica — para quem usa

O fluxo do dia a dia do dono é **Produto → Gerar Imagem → Resultado → Gerar Vídeo**. A pessoa faz três coisas:
**solta a foto do produto, escolhe um estilo e clica em Gerar.** O resto é do motor.

### 3.1 Uma escolha só: o Estilo

Na tela existe **um** nome — **«Estilo»** —, e cada estilo é um cartão com vídeo de exemplo. A cartela da casa:

| estilo | o que é |
|---|---|
| POV | a cena pelos olhos de quem segura: mãos e produto |
| **Sem rosto** *(faceless)* | ela aparece do pescoço para baixo, de frente; a roupa é a estrela |
| **Sem rosto, de cima** *(faceless top down)* | a câmera olha de cima, na altura do rosto dela, que fica fora do quadro; celular invisível |
| Provador | **a personagem vestindo o produto**, corpo inteiro |
| Selfie | braço estendido, câmera frontal |
| Unboxing | mãos, caixa, mesa |
| Demonstração | o produto em uso |
| Review | ela mostra e avalia |
| React | ela reage ao produto |
| Rotina | um passo de uma rotina (*get ready with me*) |
| Comercial | a peça de anúncio, produzida |

Onze na estreia: os oito que já eram rótulo, mais **Unboxing**, **Sem rosto** e **Sem rosto, de cima**. A lista
cresce por dado, sem mexer na tela — «zoom no detalhe», «no manequim» e «só o produto» são os próximos candidatos.

**O acabamento** — UGC (celular, luz natural), Editorial, Cinematográfico, Publicitário — deixa de ser uma segunda
escolha obrigatória: **cada estilo já traz o seu** (Sem rosto nasce UGC; Comercial nasce Publicitário), e quem
quiser troca nos Ajustes.

### 3.2 Os «Ajustes» — poucos, de marcar, e o motor escolhe

Cada bloco pergunta **só o que ele controla**, e toda pergunta nasce em **«o motor escolhe»**. Ninguém precisa
abrir os Ajustes para sair um bom vídeo.

| bloco | ajuste | opções |
|---|---|---|
| **Gerar Imagem** | Ângulo | o motor escolhe · de frente · de lado, em diagonal *(só nos estilos que têm mais de um)* |
| | Cenário | o motor escolhe · piso neutro · quarto ou closet · loja · piscina · praia… — ou **o do card ligado**, quando há um Input de imagem de cenário no fio |
| | Corpo | o motor escolhe · tradicional · curvilínea · plus size — **só quando não há personagem**; com `@personagem`, vem da ficha e a pergunta some |
| | Acabamento | o do estilo · UGC · Editorial · Cinematográfico · Publicitário |
| **Gerar Vídeo** | Movimentos | o motor escolhe · delicados e fluidos · dinâmicos · elegantes e confiantes |
| | Câmera | a do estilo · parada · na mão · aproxima · afasta · gira em volta · acompanha *(só o que o estilo aceita)* |

- **O bloco mostra uma linha de resumo**, em português: *«Sem rosto, de cima · de lado · praia · movimentos
  delicados»*. É o que a pessoa lê — nunca o pedido em inglês.
- **O campo de texto continua existindo, recolhido:** «Dizer algo a mais». Vazio é o caso normal.
- **Não existe «Ver o pedido».** O texto montado vai por trás dos panos (§4.6).
- **O preço não muda.** Estilo e ajuste são texto: o botão mostra o mesmo número de hoje.
- Nada que dependa de fala entra agora — boca mexendo sem som é o clipe mudo que o dono não quer. Vem com a Voz.

### 3.3 O estilo viaja no fio

O estilo tem duas metades: **o quadro de partida** (Gerar Imagem — o enquadramento, o rosto fora, o cenário) e **o
movimento** (Gerar Vídeo). A pessoa escolhe **uma vez**:

- a imagem gerada com o estilo «Sem rosto, de cima» **carrega o estilo com ela**;
- o Gerar Vídeo que recebe esse Resultado **já nasce com o mesmo estilo marcado**, com a nota «veio da imagem»;
- trocar é permitido — herdar é o padrão, nunca a obrigação.

### 3.4 O Diretor — o movimento nasce do produto

É a peça que faz o motor «entender o que eu quero». No clique de Gerar Vídeo, **por trás dos panos**:

1. um modelo de texto **olha o quadro de partida** (e lê o texto do produto, quando a imagem nasceu de um card de
   Produto);
2. escreve **a linha do tempo do movimento para aquela peça**, no molde do estilo e do ajuste «Movimentos» — com um
   vestido de laço e babado, ela ajeita o laço, passa a mão pela cintura, balança o babado; com uma caneca, ela
   gira a caneca, mostra a alça, leva à boca;
3. nomeia **os detalhes que o vídeo não pode estragar**, e cada um vira uma trava.

- A resposta é **conferida antes de ir** (cabe na duração do clipe, não pede fala, não mostra rosto num estilo sem
  rosto, não inventa atributo do produto). **Reprovou ou demorou: vai a linha do tempo da casa**, e fica gravado
  qual das duas foi. O Diretor **nunca impede** o vídeo e **nunca** causa uma segunda submissão.
- **Não custa Spark à parte:** é absorvido no preço do vídeo, como a tradução já é.
- Sem o Diretor (E0 a E2), o estilo já funciona — com a linha do tempo da casa, que é boa e genérica. O Diretor é o
  que a torna específica.

### 3.5 A biblioteca de estilos

Uma grade de cartões — abre pelo seletor «Estilo» de qualquer bloco e pelo menu.

| no cartão | de onde vem |
|---|---|
| **o vídeo de exemplo**, tocando em silêncio ao passar o mouse | um vídeo de verdade, feito com aquele estilo |
| **antes → depois**: a foto do produto num canto, o resultado no cartão | a cópia das duas, feita quando o exemplo nasce |
| o nome, uma linha do que faz, e «o que pede» (personagem? produto?) | o catálogo |
| **«Usar»** | aberta de um bloco: **marca o estilo nele**. Aberta pelo menu: **põe o fluxo pronto no canvas** — Produto → Gerar Imagem → Resultado → Gerar Vídeo, já ligados e com o estilo marcado; falta só a foto |

- **«Salvar como estilo»**, no Resultado de um vídeo que agradou: a pessoa dá um nome (ou deixa o motor dar) e o
  conjunto inteiro — estilo de origem, ajustes, o texto a mais, e o **vídeo de movimento**, quando houver (§3.6) —
  vira um cartão novo, com aquele vídeo como exemplo. **É assim que a biblioteca cresce:** com o que deu certo.
- **De quem é:** o estilo salvo é de quem salvou. A conta dona tem **«Publicar para todos»**, que o põe na
  biblioteca da casa. Os onze da casa são de todos desde o primeiro dia.
- **Sem exemplo ainda,** o cartão mostra a explicação e a marca «sem exemplo ainda». **Nenhum vídeo é gerado só
  para servir de vitrine** — o primeiro vídeo para valer de cada estilo é o exemplo dele.
- É a lista que o MCP vai oferecer.

Detalhamento vigente em [E6 · Motion Control](plano-motion-control.md). A troca de modelo pede confirmação e a biblioteca permite salvar o trecho antes da geração.

### 3.6 O Input de Movimento — «copie o movimento deste vídeo»

Um card novo na prateleira de Inputs, ao lado de Imagem, Produto, Pose e Character Sheet: **Movimento**. Recebe
**um vídeo**. Ligado a um Gerar Vídeo, o bloco muda de modo:

- a personagem (o quadro de partida) faz **o movimento do vídeo ligado**;
- **o modelo passa a ser o de cópia de movimento** (Kling Motion Control), e a duração é a do vídeo de referência
  — não se escolhe;
- **o preço é por segundo do vídeo de referência**, e o botão mostra a conta antes do clique;
- o som do vídeo de referência **não vem junto** — é a voz e a música de outra pessoa;
- deu certo? **«Salvar como estilo»** guarda o movimento, com nome, na biblioteca.

⚠️ **Um limite lido na fonte, dito antes:** o modelo pede, no vídeo de referência, uma pessoa de corpo inteiro ou
meio corpo **com a cabeça à vista**. Um vídeo de referência *sem rosto, de cima* pode não ser seguido direito.
Para esse estilo, o caminho forte é a receita com o Diretor; a cópia de movimento serve melhor para dança, giro,
caminhada, provador de corpo inteiro. O primeiro vídeo para valer é que mede.

### 3.7 No Roteiro, na Máquina e na personagem

- **Roteiro e Máquina:** hoje o modelo que escreve o Roteiro escolhe formato e estilo sozinho. Passa a ser a pessoa
  — com «o motor escolhe» como opção —, e a Máquina leva o estilo para a imagem e o clipe de cada cena.
- **Personagem:** a ficha guarda o estilo e os ajustes **dela**; o bloco nasce com eles quando ela é mencionada, e
  a pessoa troca à vontade (princípio 2 do ROADMAP).

---

## 4. As decisões de desenho

1. **Receita é dado, nunca código** *(decisão de 13/08; princípio 1 de 13/12)*. Um catálogo só — estilos, ajustes,
   acabamentos, câmeras, linhas do tempo da casa —, lido pela tela, pelo servidor e, um dia, pelo MCP.
2. **Otimizar é trocar o catálogo, com versão.** Toda geração grava **a versão do catálogo** que usou. Melhorar uma
   receita é um commit com prova, e a tela de quem usa não muda. É também o que permite comparar, no acervo, o que
   cada versão produziu.
3. **O navegador manda chaves, nunca frases.** Quem compõe é o servidor, lendo o catálogo — a mesma doutrina da
   menção `@` (invariante 13). Chave desconhecida é **recusa antes do provedor**, nunca silêncio.
4. **A anatomia do pedido de vídeo é normativa**, nesta ordem: abertura (estilo, duração, proporção, acabamento) →
   **travas de câmera** → **linha do tempo do movimento**, em passos que cabem na duração escolhida → **travas de
   fidelidade** (produto, detalhes, corpo, ângulo) → ambiente → tom do movimento → plano único e, no estilo sem
   rosto, rosto fora → sem fala → o texto a mais da pessoa, traduzido. O quadro de partida (imagem) tem a sua:
   enquadramento → cenário → corpo → acabamento → travas.
5. **Frase fixa em inglês, copiada sem retraduzir** *(o regime do dicionário da ficha — invariante 10)*. A
   composição é **função pura**. Entram de fora só três textos, cada um gravado com a origem: o texto a mais da
   pessoa (tradutor, como hoje), o texto do produto (o card) e a linha do tempo do Diretor (E3).
6. **O pedido não aparece para quem usa.** Fica **gravado** em toda geração, por campo — chaves, versão do
   catálogo, frases usadas, origem de cada trecho, português e inglês (invariantes 4 e 13) —, e o painel que hoje
   mostra isso no Resultado passa a abrir **só para a conta dona**. ⚠️ *Mexe na letra da invariante 4 («exibido no
   node de resultado») — é a recomendação 2 do §8, decisão explícita do dono.*
7. **Estilo escolhido conta como cena dirigida.** A invariante 13 diz que, com texto no prompt, o traje canônico e
   os padrões de cena da ficha não entram — e que prompt vazio com `@` faz o oposto. Com um estilo marcado, a
   pessoa **dirigiu** a cena: o traje canônico (de banho) não entra, mesmo com o campo de texto vazio. No Provador
   isso é obrigatório — a roupa é o produto. ⚠️ *Estende a invariante 13 — recomendação 3 do §8.*
8. **Sem estilo, nada muda.** Nenhum estilo marcado e campo vazio = o pedido de hoje, **byte a byte**. É a prova de
   que a frente não mexeu no que já funciona.
9. **O Diretor é ajudante, nunca portão.** Uma ida ao modelo de texto, com teto de tempo; resposta conferida por
   schema; qualquer falha cai na linha do tempo da casa, gravada como tal. Passa pelo adaptador de texto que já
   existe (invariante 2). Não cria lançamento no extrato.
10. **O exemplo da biblioteca é uma CÓPIA, com dono próprio.** O arquivo de uma geração é de quem gerou (RLS); o
    exemplo e o «antes» são copiados para uma área só da biblioteca, com linha numa tabela nova. Apagar a geração
    não apaga o exemplo, e o exemplo não expõe o projeto de onde saiu. *(Coluna nova com caminho do Storage entra
    na lista da varredura de órfãos.)*
11. **O preço, o portão, a cobrança e o motorista não são tocados — até a E6.** Estilo, ajuste e Diretor só mudam
    o texto do pedido. A E6 (cópia de movimento) é a única fase que encosta em dinheiro, e tem regra própria (§6).
12. **Ligar modelo é o último passo.** O modelo de cópia de movimento entra no catálogo **desligado**, e só liga
    depois de o código que o entende estar publicado — localhost e site usam o mesmo banco.

---

## 5. As fases

| fase | o que entrega | a prova |
|---|---|---|
| **E0** | **o catálogo e o compositor.** O arquivo de receitas (11 estilos, cada um com o quadro de partida, as travas e a linha do tempo da casa; ajustes; acabamentos; câmeras), o schema que o valida, a função pura que monta o pedido de imagem e o de vídeo, e as três chaves novas (`unboxing`, `faceless`, `faceless_top_down`) | 0 ⚡ — todo estilo × ajuste × duração composto e lido; a linha do tempo cabe em cada duração do catálogo; **sem estilo = o pedido de hoje, byte a byte**; chave desconhecida recusada; mutantes |
| **E1** | **o Estilo no Gerar Vídeo** — o seletor, os Ajustes (Movimentos, Câmera), a linha de resumo, o «Dizer algo a mais» recolhido; **sem «Ver o pedido»**; o painel do pedido só para a conta dona | 0 ⚡ — a ação de servidor inteira com o SDK da fal e **rede falsa**: com e sem estilo, **o mesmo preço, o mesmo portão, uma submissão** — só o `prompt` muda; tela em `localhost:5599` **sem clicar em Gerar** |
| **E2** | **o Estilo no Gerar Imagem** — o quadro de partida (Ângulo, Cenário, Corpo, Acabamento), o **Provador** (o produto vestido), mais de um produto no mesmo bloco, e **o estilo viajando no fio** até o Gerar Vídeo. O «Estilo» visual de hoje muda de nome para «Visual» | 0 ⚡ — o compilador de imagem com a receita: as 11 regras da ficha e a âncora de estilo intactas (as provas existentes continuam verdes); traje canônico fora com estilo marcado; o texto do provador lido; herança pelo fio lida no store; tela sem gerar |
| **E3** | **o Diretor** — a linha do tempo escrita para o produto, as travas por detalhe, o teto de tempo e a queda para a linha da casa | o caminho inteiro com rede falsa (resposta boa, ruim, lenta, vazia — sempre **uma** submissão); **e a qualidade medida com o modelo de texto de verdade**, sobre imagens que já estão na galeria — centavos na conta do modelo de texto, **0 ⚡ na carteira, 0 na fal**, com o pior caso dito antes (§6) |
| **E4** | **a biblioteca** — a grade com vídeo de exemplo e antes → depois; «Usar» (marca no bloco ou põe o fluxo pronto no canvas); «Salvar como estilo» no Resultado; «Publicar para todos» para a conta dona. **Migration** (a tabela da biblioteca), pelo ritual do `db:push` | 0 ⚡ — o banco de ensaio: cada um lê os seus e os da casa, só a dona publica, apagar a geração não leva o exemplo; a tela com os 11 cartões sem exemplo e com um exemplo de ensaio (um clipe que já existe na galeria) |
| **E5** | ⚠️ **o primeiro vídeo para valer — do dono.** Uma peça do fluxo do dia a dia, com estilo | **pior caso escrito antes de cada clique (R1)**, com o número do botão; conferência por id no painel da fal ([`runbook-conta-fal.md`](runbook-conta-fal.md)); **e ele vira o primeiro exemplo da biblioteca** |
| **E6** | ⚠️ **o Input de Movimento** — o card de vídeo, o modo «copiar o movimento» no Gerar Vídeo, o modelo de cópia no catálogo (**migration**, desligado), o adaptador, o preço por segundo no portão, o teto de duração do card, e «Salvar como estilo» guardando o movimento | por dentro: rede falsa, o portão cobrando **segundos × preço do catálogo**, vídeo acima do teto recusado **antes** do provedor, uma submissão; banco de ensaio para o que tocar a função de cobrança. **Fica aberta e não commitada até a metade do dono** (regra 8) — um vídeo para valer, com R1 |
| **E7** | **o Roteiro e a Máquina** — a pessoa escolhe o estilo; cada cena leva a escolha para a imagem e o clipe | 0 ⚡ — a receita do Roteiro com a escolha imposta; **as simulações da R2 antes de qualquer commit que toque a Máquina**; tela |
| **E8** | **o padrão na personagem** — estilo e ajustes na ficha, sem obrigar | 0 ⚡ — versão congelada lida; bloco nasce com o padrão; trocar não mexe na ficha |

**E0, E1 e E2 em sequência**, sem parar entre elas — é o mínimo para o fluxo do dia a dia ter estilo dos dois
lados. Cada fase fechada vai para produção no mesmo dia, com a prova no resumo.

**Fica de fora, e onde mora:**

| o quê | por quê | onde |
|---|---|---|
| tudo que depende de fala (fala comercial, «venda escandalosa») | sem voz, é boca mexendo em silêncio | [`plano-voz.md`](plano-voz.md), V3 |
| **modelo próprio de provador** (FASHN, Kling Kolors) | é modelo novo, com preço e adaptador | depois da E5, se o provador pela receita não vestir bem; fase própria, com R1 |
| **gerar de uma vez o exemplo de todos os estilos** | 11 clipes pagos só para vitrine — pelo mais barato de hoje (Veo 3.1 Lite, 4 s, 720p), **990 ⚡ mudos ou 1.650 ⚡ com som** | só se o dono pedir; a biblioteca não depende disso |
| **um vídeo por cor** do mesmo produto | é lote — multiplica o preço | depois da E5, com a conta no portão |
| editar a receita numa tela | pede painel | o painel de modelos (A5 do catálogo aberto) ganha a aba |
| os outros «agentes» das capturas (venda, ganchos, carrossel, conferente) | são frentes próprias | [`ROADMAP.md`](ROADMAP.md) §2.2 |

---

## 6. O dinheiro — R1, R2

| fase | gasta? | pior caso |
|---|---|---|
| E0, E1, E2, E4, E7, E8 | **não** | **0 ⚡** — nenhuma requisição a provedor pago; nenhum clique em Gerar é dado |
| **E3**, a medida de qualidade do Diretor | **0 ⚡ na carteira e 0 na fal**; centavos na conta do modelo de texto | no máximo **30 chamadas** de leitura de imagem ao modelo de texto mais barato do catálogo — o número em reais é escrito no chat **antes** de rodar, lido do preço do catálogo |
| **E5** | ⚠️ **sim** | por clique, **uma submissão**: o número do botão da imagem e o do vídeo, escritos no chat antes |
| **E6** | ⚠️ **sim** | **tarifa em USD × segundos, com arredondamento sobre o total** no Kling 2.6 Standard: **5 s = 265 ⚡ · 10 s = 520 ⚡**. O card de Movimento estreia com **teto de 30 s**: acima disso é recusado antes do provedor. Um clique, uma submissão |

**R2:** a E7 toca a Máquina. A simulação vermelha→verde do motorista roda antes de qualquer commit dela.

**A régua desta frente, decidida pelo dono em 14/12:** as fases sem dinheiro fecham por **prova interna** e vão
para produção. O que torna isso seguro, e é condição: **estilo, ajuste e Diretor só mudam o texto do pedido** — o
preço vem do catálogo, a função que grava a geração é a mesma, e o número de submissões é provado igual com rede
falsa (decisão 11 do §4). A E6 não cabe nessa régua — ela muda o que é cobrado —, e por isso espera o dono.

---

## 7. Onde os dois princípios de 13/12 aparecem

- **À mão e por MCP:** o catálogo de estilos e a biblioteca são o que o MCP vai oferecer; a ação de servidor recebe
  as mesmas chaves que a tela manda.
- **Padrão ligado à personagem, sem obrigar:** a E8. Todo estilo roda sem personagem — um unboxing só de mãos, um
  sem rosto com o corpo que o motor escolher.

---

## 8. As seis recomendações — ✅ aprovadas pelo dono em 15/12/2026

1. **Um nome só na tela: «Estilo».** O cartão da biblioteca é o estilo (POV, Sem rosto, Provador…). O seletor que
   hoje se chama «Estilo» no Gerar Imagem (ultra realista, anime, 3D…) passa a se chamar **«Visual»**, que é o que
   ele é. UGC, Editorial e os outros viram o ajuste **«Acabamento»**, que cada estilo já traz preenchido.
2. **O pedido some da tela de quem usa.** Sem «Ver o pedido» — e o painel que hoje mostra o pedido no Resultado
   passa a abrir só na conta dona. Continua gravado em toda geração; é por ele que as receitas melhoram.
3. **Estilo marcado = cena dirigida.** Com um estilo escolhido, a roupa padrão da ficha (traje de banho) não entra,
   mesmo com o campo de texto vazio.
4. **O Diretor entra sem cobrança à parte**, absorvido no preço do vídeo, como a tradução — e a medida de qualidade
   dele (E3) usa o modelo de texto de verdade, com o teto de 30 chamadas dito antes.
5. **A ordem:** E0 → E1 → E2 em sequência (o estilo nos dois blocos), depois o Diretor (E3), a biblioteca (E4), **o
   primeiro vídeo para valer (E5)**, o Input de Movimento (E6), Roteiro e Máquina (E7), a personagem (E8).
6. **O Input de Movimento estreia no Kling Motion Control Standard, com teto de 30 s** (até 1.560 ⚡ por clique), e o
   modelo entra desligado até o código estar no ar.

---

## 9. Status

| fase | status |
|---|---|
| plano | ✅ reescrito em 14/12, à noite; **aprovado em 15/12**, com as seis recomendações |
| E0 | ✅ **15/12** — o catálogo (11 estilos, receita `2026-12-15.1`) e o compositor; 30 de 30 |
| E1 | ✅ **15/12** — o Estilo no Gerar Vídeo; a ação inteira sem rede, 21 de 21 |
| E2 | ✅ **15/12** — o Estilo no Gerar Imagem, o Provador e o estilo no fio; 43 de 43, e os blocos desenhados, 20 de 20. **Tela conferida no Chrome em 15/12** (das três), sem clicar em Gerar |
| E3 | ✅ **15/12** — o Diretor e o conserto do fio; sem rede 52 de 52 (5 estragos de propósito, todos acusados), o fio 6 de 6; **a qualidade medida com o modelo de verdade: 30 chamadas, R$ 0,14 conhecidos**. Sem tela nova |
| E4 | ✅ **15/12** — a biblioteca: migration `20261215162523` em produção (22 → 23 tabelas, um balde novo); banco 28 de 28, salvar e ler 24 de 24, o canvas 15 de 15, 5 estragos acusados; **tela conferida no Chrome** |
| E5 | 🟡 **15/12** — o primeiro vídeo do dono saiu e ele aprovou («ficou top»); abertos: o que a E5 ensinou (abaixo), a conferência por id no painel da fal e publicar o exemplo |
| E5b | ✅ **15/12** — frente e costas, espelho, enquadramento, Cenário, Prompt e tempos; publicada |
| E5c | 🟡 **publicada em 15/12, provada por dentro e na tela (0 ⚡)** — duas imagens no mesmo vídeo, frente e costas; falta o primeiro uso para valer, do dono |
| E6 | — metade do dono |
| E7 | — |
| E8 | — |

### O que a E0, a E1 e a E2 fizeram (15/12/2026, 0 ⚡)

**Onde mora cada coisa.** O catálogo tem duas metades: `src/lib/styles/menu.ts` — as chaves e os nomes em
português, o que a tela conhece — e `src/config/style-recipes.json`, as frases em inglês, que **só o servidor lê**
(0 das 165 frases nos arquivos que o build entrega ao navegador). Melhorar uma receita é editar o JSON **e subir a
versão dele**: cada geração grava com que versão nasceu.

**As escolhas que o plano deixava em aberto, e como ficaram:**

| a pergunta | o que vale |
|---|---|
| o pedido de vídeo não cabe no modelo | teto de **2.500 caracteres** (o menor dos 12, o Kling 2.1/3.0, lido na fonte); saem primeiro os gestos, até sobrarem 2, **nunca uma trava**; se ainda não couber, recusa antes de gastar |
| um card de **Pose** ou de **Cenário** ligado e ouvido | o enquadramento (ou o cenário) do estilo cala — a imagem ligada vale mais que a palavra |
| há personagem | o **Corpo** não é perguntado nem dito: a ficha já sabe — **mas a idade fica**: «The person is an adult» continua no pedido *(18/12/2026, receita `2026-12-18.1`; morava dentro da frase do corpo e saía junto)* |
| o **Visual** é desenho (anime…) | o Acabamento, que fala de fotografia, cala |
| o estilo **esconde o rosto** | a frase «case o rosto com a folha» sai, e entra a que pede corpo, pele e cabelo; a expressão cala — **também no card de Character Sheet**, que pedia o rosto mesmo assim até 18/12/2026 ([`plano-provador-virtual.md`](plano-provador-virtual.md), P1) |
| o ângulo antigo dos «Ajustes de cena» | cala com estilo marcado; a iluminação continua valendo |
| gerar **sem digitar nada** | com estilo, pode — desde que haja um produto ouvido ou uma personagem; senão, recusa antes do saldo |
| o estilo que chegou pelo fio | troca e sai junto com a imagem; **o que a pessoa marcou, o fio não toca** |

Tudo o que calou fica gravado na geração (`receita.em_pausa`). **Sem estilo, o pedido é o de antes, byte a byte**
— 576 combinações no compilador, 12 pedidos inteiros de imagem e 18 de vídeo.

**A observar na E5:** todo pedido fotográfico abre com *«shot on a professional camera»* (a frase fixa da regra 11)
e o acabamento UGC pede *celular de um amigo*. Os dois convivem no mesmo texto; se a imagem sair «de estúdio», é
aqui que se mexe — e mexer na regra 11 é decisão do dono.

**Ainda sem estilo:** o Roteiro e a Máquina (E7). `unboxing`, `faceless` e `faceless_top_down` ainda não estão na
lista de formatos do Roteiro.

### O que a E3 fez (15/12/2026, 0 ⚡ na carteira)

**O caminho.** No clique de Gerar Vídeo **com estilo**, depois da tradução e antes da linha `queued`, a ação
(`video-generate.ts`) chama o Diretor (`src/lib/styles/director.ts`): uma ida ao modelo de texto do catálogo — o
padrão de `text_gen`, hoje o **Gemini 3.7 Flash** — pelo adaptador de texto, que passou a levar **imagem**, **teto
de tempo** e **nível de pensamento** (`TextGenerationInput`). Ele recebe o quadro de partida, **o texto do produto
lido da geração que fez a imagem** (o `descricao_en` da F2 — o navegador não manda texto de produto), a linha da casa
como molde e as regras do estilo; devolve **um gesto por passo** (o mesmo número da linha da casa) e **até 3 detalhes**
que viram uma trava logo depois da trava do produto. **As instruções dele são dado**, no `style-recipes.json`
(`director`, receita `2026-12-15.2`).

**A conferência, antes de usar** (`checkDirectorAnswer`, função pura): a contagem certa; 4 a 32 palavras por gesto;
nenhum repetido; **nenhuma fala nem texto na tela**; **nenhum corte**; **num estilo sem rosto, nada que traga o rosto**
(rosto, olhos, boca, sorriso, cabeça, olhar para a câmera); e, quando o card do produto nomeia cores, **nenhum gesto
com outra cor**. O que não passa vira a linha da casa.

**Nunca portão.** Tudo cai na linha da casa, e o motivo fica gravado em `structure.diretor`: sem modelo, sem chave,
**demorou**, recusou, erro, resposta inválida, fala, rosto, corte, atributo, **sem saldo** (o Diretor nem é chamado se o
vídeo vai ser recusado), **sem tempo** e, no compositor, **não coube** no teto de 2.500 caracteres. O pedido que **não
cabe nem com a linha da casa** é recusado **antes** do Diretor. Sempre **uma** submissão, o mesmo preço, **nenhum
lançamento**; o custo real da ida (centavos nossos) fica gravado ao lado.

**O teto de tempo — o achado da medida.** O primeiro teto, 15 s, cortou **15 de 16** idas reais. A imagem reduzida
para o Diretor (1024 px, JPEG — o vídeo segue recebendo a imagem inteira) e o pensamento desligado **não mudaram o
tempo**: 20 a 21 s com ~140 tokens de saída. É o tempo do modelo — o achado 5 do ESTADO já dizia «16 a 20 s» para o
mesmo Flash na leitura de produto. **Agora o teto é o que sobra do relógio do clique**: até **30 s**, guardando 25 s
para o envio à fal (o teto dele é 20 s) dentro dos 60 da rota; com menos de 5 s sobrando, o Diretor não é chamado.
**E o corte do próprio SDK não serve de garantia:** com um fetch que nunca responde, ele chegou com 5 e 15 s e **não
chegou com 20 s ou mais**; um sinal nosso em `fetchOptions` nem chegou ao pedido — a causa não foi achada. **Quem
garante o teto é a corrida contra o relógio no Diretor** (teto + 2 s), provada aos 32,1 s com o Google pendurado.

**A medida, com o modelo de verdade** (`scratchpad\evidencias\estilos-e3\qualidade-e3-r3.md`; as rodadas
anteriores e o diagnóstico ao lado). 30 chamadas, as do plano: 11 com o teto de 15 s, 5 com a imagem reduzida, 2 de
diagnóstico e **12 com o teto de 30 s — 9 passaram, 2 passaram do tempo, 1 barrada pela cor**. Mediana **15,5 s**;
custo **~1 ¢ por ida** (1.329 tokens de entrada, 109 de saída, 0 de pensamento); **R$ 0,14 conhecidos** — as 17 idas
cortadas não trazem a conta de tokens, e o Google pode tê-las cobrado (≈ 1 ¢ cada, até ~R$ 0,17 a mais). **A qualidade é a que a frente
pediu:** na blusa azul-marinho, «desembrulha o papel de seda», «levanta pelos ombros e pelas mangas bufantes»,
«alisa a gola redonda»; no liquidificador, «bate nas marcas de medida do copo», «apoia a mão na base de aço»; os
detalhes travados são de verdade («a etiqueta branca na gola», «a tampa preta com a tampinha transparente»).
**Dois ajustes nasceram da leitura:** a conferência de cor olha **só os gestos** (barrou «a etiqueta branca» de uma
blusa azul — verdade, e pequena), e a trava dos detalhes diz **«estes detalhes»**, não «do produto» — o Diretor
também trava tatuagem e brinco, que ajudam a manter a pessoa.

**O conserto do fio** (aberto na E2): ligar uma imagem nova num Gerar Vídeo tira o fio da anterior — antes ficavam os
dois, e cortar o novo deixava o antigo à vista. O fio de outro bloco, e o da ficha de cena, não são tocados; a troca
avisa a trava de gravação (`removeuArestaNestaSessao`), para um fluxo antigo com dois fios não ter a gravação
recusada. Vermelho→verde contra o store de ontem, 6 de 6.

**O que custa para quem usa:** o clique de vídeo **com estilo** espera o Diretor — **~15 s a mais**, até 30 s — antes
de entrar na fila. O navegador não tem limite de tempo nesse pedido, e o servidor tem 60 s. **Sem estilo, nada
muda** (a prova da E1 segue byte a byte), e **a Máquina não manda estilo** — o Diretor não entra no lote.

**O que estas provas não dizem:** se o vídeo sai melhor com os gestos do Diretor. Isso é a E5.

### O desenho da E4 — a biblioteca (15/12/2026, antes do código)

O §3.5 diz o que a pessoa vê; isto diz onde cada coisa mora. **0 ⚡: nenhuma chamada a provedor, nenhum lançamento.**

| peça | como fica |
|---|---|
| **a tabela** | `saved_styles` — dono, nome (1 a 60), estilo de base, os ajustes da imagem e do vídeo (chaves, nunca frases), o texto a mais de cada um, o caminho do exemplo e do «antes», a geração de onde saiu (`on delete set null`) e a versão da receita. **Sem política de UPDATE:** o que muda depois de salvo é só «publicado», e isso passa por uma função |
| **quem lê** | o dono lê os seus; **todo mundo lê os publicados**. Salvar já publicado é recusado pelo banco |
| **publicar** | `set_style_published` — `security definer`, só para quem está em `platform_owners`, e só no estilo que é dele. Não toca em dinheiro |
| **os arquivos** | um balde novo, `style-library`, privado. O exemplo e o «antes» são **cópias** (decisão 10): o dono grava na pasta dele; **lê quem é dono do arquivo ou quando um estilo publicado aponta para ele**. Apagar a geração, o projeto ou o arquivo da galeria não leva o exemplo |
| **a varredura de órfãos** | as duas colunas novas entram em `PATH_COLUMNS`. O balde novo ainda não é varrido — fica aberto |
| **o «antes»** | a primeira foto de produto da geração que fez a imagem de partida; sem produto, a própria imagem de partida |
| **o exemplo da casa** | o cartão de cada um dos 11 mostra o **último estilo publicado** com aquela base. *O primeiro vídeo para valer de cada estilo, publicado, vira o exemplo dele* — sem campo a mais |
| **«Salvar como estilo»** | no Resultado de **vídeo**. Pergunta o nome (ou o motor dá: «Provador · Blusa azul-marinho») e o estilo de base, que já vem marcado quando o vídeo nasceu de um. **Um vídeo de antes dos estilos também pode virar exemplo** — os 37 da galeria; é por aí que a tela se prova sem gastar |
| **«Usar», aberta de um bloco** | marca o estilo (e os ajustes do salvo) naquele bloco; o texto a mais entra **só se o campo estiver vazio** — o que a pessoa escreveu não se apaga |
| **«Usar», aberta pelo menu** | põe **Produto → Gerar Imagem** ligados e o **Gerar Vídeo** ao lado, os dois com o estilo marcado. O Resultado ainda não existe (nasce no «Usar no fluxo» da moldura); **quando nasce, liga-se sozinho ao vídeo que o espera**, pelo mesmo caminho do fio à mão. A chave de referências **continua nascendo desligada** (invariante 12): o aviso de sempre oferece o toque |
| **onde abre** | um link «Ver a biblioteca» sob o seletor de Estilo dos dois blocos, e um item na seção «Fluxos» do menu |

**A prova (0 ⚡):** no banco de ensaio, cada conta lê os seus e os publicados e nada mais; salvar publicado é recusado;
só a dona publica, e só o que é dela; apagar a geração não leva a linha; os arquivos seguem as mesmas regras. Sem rede, a
ação de salvar com um Supabase falso: as cópias, a linha, e a limpeza das cópias quando a linha falha. Na tela: os 11
cartões sem exemplo, um exemplo de ensaio feito de um clipe da galeria, e o fluxo pronto — apagados no fim.

### O que a E4 fez (15/12/2026, 0 ⚡)

O desenho acima virou código sem mudança de rumo: `supabase/migrations/20261215162523_biblioteca_estilos.sql`
(a tabela, a função de publicar e o balde `style-library`), `src/lib/styles/library.ts` (a regra) e
`library-actions.ts` (as portas), a janela `src/components/styles/style-library.tsx` e o
`save-as-style.tsx` no Resultado de vídeo; no store, `applyStylePick`, `addStyleFlow` e o fio que o
`attachResultCard` liga sozinho.

**Escolhas que a prova ou a tela decidiram:**

- **O texto a mais só vai junto quando o estilo de base é o mesmo** do vídeo — a prova pegou o meu código
  levando o texto de um Provador para um POV.
- **O «antes» é a miniatura** da foto do produto (`.thumb.webp`), e só sem ela a original: o cartão é pequeno e
  a biblioteca é aberta muitas vezes.
- **A URL do exemplo vale uma hora** (a da galeria, sete dias): a biblioteca abre, mostra e fecha.
- **O cartão sem exemplo mostra só a marca** «sem exemplo ainda»; a explicação fica uma vez, embaixo — na tela
  ela aparecia duas vezes.
- **A segunda imagem do mesmo bloco não troca a do vídeo sozinha**: o fio automático vale para o vídeo que
  ainda espera; depois, trocar é gesto da pessoa.

**Na tela, no Chrome** (perfil «Jorge Alves - DevIA», porta 5599, sem clicar em Gerar): a biblioteca pelo menu com
os 11 cartões sem exemplo; o fluxo pronto do Provador (Produto → Gerar Imagem ligados, o Gerar Vídeo com o aviso
de espera, os dois em Provador, salvo depois de recarregar); o «Ver a biblioteca» de um bloco marcando POV só nele;
o filme montado de outro cliente salvo como estilo (cópia de 11 MB, sem «antes», porque o filme não tem foto de
produto), publicado — o cartão da casa «Provador» ganhou o exemplo, que toca mudo ao passar o mouse e para ao
sair — e apagado pela tela. 0 erros no console. **No fim:** 0 estilos, 0 arquivos no balde novo, a galeria com os
mesmos 125 assets e 213 arquivos, 720 gerações, 116 lançamentos, 3.095 ⚡; o fluxo de teste apagado e o do filme
intocado.

**O que a tela não mostrou:** o Resultado ligando-se sozinho ao vídeo depende de uma imagem gerada — provado no
store, não visto. **Aberto:** o balde `style-library` ainda não é varrido pela varredura de órfãos (as colunas
estão declaradas; uma remoção que falhe ao apagar um estilo deixa o arquivo lá).

### O que a E5 ensinou (15/12/2026, o primeiro vídeo para valer)

Macaquinho bege, @luna, Provador, feito pelo dono no site: leitura 4 ⚡ + imagem 75 ⚡ (`518cc5b9`) + vídeo 315 ⚡
(`2c086520`, Kling 3.0 Standard, 5 s, 720p, sem som) = **394 ⚡**, um lançamento por gesto; saldo 3.095 → 2.701.
**Veredito do dono: o vídeo está bom para postar.** O que ele apontou, e a causa:

1. **A imagem saiu cortada no meio da coxa.** O pedido mandava corpo inteiro duas vezes («from head to shoes», «no
   cropping of… feet») e o modelo não obedeceu. **Causa provável (uma imagem só, não provada):** a foto do produto
   (240 × 338 px) é cortada no mesmo lugar, e nada no pedido diz para tirar dela só a roupa, não o enquadramento; e o
   formato era 4:5, que é o **padrão do bloco**, não uma escolha dele. O vídeo segue a imagem de partida: nasceu cortado.
2. **O inglês do produto foi trocado por um pior.** A leitura escreveu «women's short romper… draped cowl neckline»,
   certo. O aviso de público achou «women's», o texto inteiro foi descartado (condição de 02/10) e a tradução do campo
   devolveu «short **sweatshirt**… **off-shoulder** neckline». A foto salvou a peça; o texto estava errado.
3. **📌 Radar — o espelho (pedido do dono).** O modelo pôs um espelho no provador por conta própria, e ele não mostra a
   personagem. Com espelho, o reflexo tem de existir e bater. **O cuidado:** o reflexo mostra as **costas** da peça; sem
   foto das costas no card de Produto, elas seriam inventadas. Caminho: sem foto das costas, provador sem espelho; com
   ela, espelho com o reflexo pedido no texto.
4. **O tempo**, medido no log do banco e nas linhas da geração:

| etapa | tempo |
|---|---|
| imagem, do clique à tela (Nano Banana 2, 2K, 2 referências) | ~28 s (~23 s no modelo) |
| vídeo, antes do envio — inclui o Diretor, 11,5 s | ~14 s |
| vídeo, na fal (Kling 3.0 Standard, 5 s, 720p) até o arquivo guardado | 2 min 23 s |
| **vídeo, do clique ao resultado** | **~2 min 37 s** |

   Para comparar: o Kling 2.1 Standard, 5 s, tem mediana de 71 s em 35 clipes. **O que falta registrar:** a imagem não
   grava quando começou (0 de todas as imagens têm `started_at`), e o vídeo não grava o instante do clique.

### E5b · o que a E5 pediu — aprovado pelo dono em 15/12/2026, à noite (0 ⚡, nenhuma chamada paga)

**Status: ✅ escrita, provada sem rede, conferida no Chrome e publicada em 15/12.**

**As decisões do dono:** o bloco **continua nascendo em 4:5** (ele escolhe o formato à mão); as fotos de **frente, costas e
lado** são **opcionais** e valem para qualquer produto (vestido, blusa, calça, calçado); o espelho entra já, mas **sem foto
das costas nada mostra as costas**; mostrar os pés **não é regra** — sem um calçado ligado, o modelo inventaria o calçado;
e entram um **Input de Cenário** e um **Input de Prompt**. Sem gastar Sparks nem crédito de API: tudo provado por dentro.

**O que já existia, conferido no código:** vários Inputs no mesmo bloco — cada card de Produto é uma peça, e a receita diz
«all the products together, as one complete outfit». **O Input de Cenário nunca existiu como card:** era a etiqueta
«Cenário» dentro do Input de Imagem (que continua valendo).

| # | o que muda | como |
|---|---|---|
| 1 | **O card de Produto ganha lugares para Frente, Costas e Lado** | três lugares opcionais e «Outras fotos»; até 5 no total. A frente vai primeiro (é a que a leitura lê). O pedido diz que foto mostra que lado. Card antigo, sem lado marcado: o pedido não muda |
| 2 | **Da foto, só a peça** | com estilo, o pedido diz para não copiar o corte, o fundo nem a pessoa da foto do produto |
| 3 | **Enquadramento, no Provador** | «Corpo inteiro · A roupa inteira, sem os pés · Do joelho para cima · Da cintura para cima». **O motor escolhe:** corpo inteiro com um calçado ligado; sem, até logo abaixo da barra da roupa, para um vestido longo não sair cortado. Corpo inteiro sem calçado ligado pede um calçado neutro, sem marca |
| 4 | **Espelho, no Provador** | com a foto das costas, o espelho mostra as costas da peça, igual à foto; sem ela, provador sem espelho. Ajuste «Espelho» para desligar |
| 5 | **O vídeo não inventa as costas** | sem foto das costas, nenhum gesto da casa nem do Diretor vira de costas. Se a pessoa escrever para virar, vale o que ela escreveu |
| 6 | **A câmera não briga com o quadro** | o Provador deixa de exigir «corpo inteiro» no vídeo e passa a manter a peça inteira à vista. Começar longe e chegar perto = imagem de corpo inteiro + câmera «Aproxima» |
| 7 | **Input de Cenário** | card próprio, uma foto do lugar, ligável a vários blocos; copia o lugar, nunca pessoas ou produtos da foto |
| 8 | **Input de Prompt** | card de texto, ligável ao Gerar Imagem e ao Gerar Vídeo; soma-se ao que está escrito no bloco, com fio vivo |
| 9 | **O inglês da leitura não é mais jogado fora** | sai só a palavra de público, e o resto entra. Ajusta a condição de 02/10: o que entra continua passando limpo pelo aviso |
| 10 | **O tempo de cada geração** | gravado em toda imagem e todo vídeo, e a tela mostra a estimativa pela mediana das últimas do mesmo modelo. É controle, não regra |

**O limite das costas no vídeo.** O modelo de vídeo só recebe **a imagem de partida**, nunca as fotos do produto. Então as
costas só entram nos gestos quando essa imagem já as mostra no espelho; fora disso, um giro completo seria inventado. Se a
pessoa escrever «faça ela virar», o pedido vai, e a tela avisa que o modelo inventa o que a imagem não mostra.

**Provado sem rede, 0 ⚡** (`scratchpad\evidencias\estilos-e5b\`): a prova nova 79 de 79 — os lados, o calçado, os
enquadramentos, o espelho, três produtos mais cenário com a numeração certa, o vídeo sem costas, os cards de texto, os
tempos —, com **9 estragos de propósito, todos acusados**; as telas 13 de 13; lint, tipos e build verdes. **As provas
antigas seguem:** sem estilo e sem lado marcado, o pedido da imagem e o do vídeo são os de antes, byte a byte (só o tempo
medido é novo); e nos nove estilos de vídeo fora Provador e Sem rosto nada mudou. O vermelho da E1 é o conhecido: as 34
idas ao Diretor.

**Conferido no Chrome** (perfil «Jorge Alves - DevIA», porta 5599, sem clicar em Gerar nem em Ler a foto): seis cards e cinco
fios postos à mão; frente, costas e lado; o motor passando de «sem espelho» para «com espelho» quando o cenário sai; F5 com
tudo no lugar; 0 erros no console; banco igual antes e depois. A tela achou duas coisas, consertadas: faltava o botão
«Roupa inteira, sem os pés», e o seletor de uma foto só dizia «o limite é 1».

**O que estas provas não dizem:** se o modelo obedece. Isso só uma imagem paga mostra, e quem decide quando é o dono.

### E5c · frente e costas no mesmo vídeo — ✅ APROVADA pelo dono em 15/12/2026 («Pode construir»)

**A ideia é do dono:** gerar duas imagens da personagem, uma de frente e outra de costas, e mandar as duas para o vídeo. É
o conserto do limite da E5b: hoje o vídeo só recebe uma imagem.

**O que cada modelo aceita** — lido em 15/12 no esquema público da fal, por id de rota
(`scratchpad\evidencias\video-varias-imagens\`). O preço é o do nosso catálogo, 5 s em 720p, sem som. **Nenhum foi testado.**

| modelo | várias imagens | a 1ª imagem continua sendo o começo do vídeo? | preço |
|---|---|---|---|
| **Kling 3.0 Standard e Pro** *(a rota que já usamos)* | **`elements`**: uma imagem de frente e **1 a 3 de outros ângulos** por elemento, citado no texto como `@Element1` | **sim, no mesmo pedido** | 315 ⚡ (Standard); a página não cobra a mais por elemento |
| **Kling 4.0** *(já no catálogo)* | quadros no caminho: até **8 no meio** e um no fim | sim | 585 ⚡ |
| **Seedance, na rota que já usamos** | só a imagem do fim | sim | 1.125 ⚡ (2.5 Flash) |
| **Seedance «por referência»** *(outra rota, fora do catálogo)* | **2.5: até 30 · 2.5 Flash: até 10 · 2.0: até 9**, citadas como `@Image1` | **não**: as imagens guiam, nenhuma é fixada como começo | o mesmo preço por segundo na 2.5 e na 2.5 Flash |
| **Veo 3.1 «por referência»** *(outra rota)* | sim; a página não diz quantas | não | a cadastrar |

**A escolha proposta: o Kling 3.0 primeiro.** Ele foi feito para isto (a mesma coisa vista de vários ângulos), mantém a
imagem aprovada como começo, é o modelo que fez o vídeo que o dono aprovou, e é o mais barato da lista. Quadros no caminho
(Kling 4.0) obrigam o vídeo a passar exatamente por aquela imagem, e fica para depois. O Seedance por referência é a
segunda leva: rota nova, linha nova no catálogo e uns 3,5 vezes o preço.

| passo | o que entra | gasta? |
|---|---|---|
| 1 | **Gerar Imagem, «De costas»** no Ângulo do Provador, só com a foto das costas no Produto. No Resultado de frente, um gesto prepara o bloco da imagem de costas já ligado, com a de frente como referência, para sair a mesma pessoa, a mesma roupa e o mesmo lugar | não; gerar é clique dele |
| 2 | **Gerar Vídeo, um segundo lugar opcional: «De costas»**. Só aparece aceso nos modelos que o aceitam; nos outros, o bloco diz que não vai usá-la | não |
| 3 | **O pedido do Kling 3.0** leva o elemento com as duas imagens, e os gestos de virar voltam (os da casa e os do Diretor). Sem a segunda imagem, o pedido é o de hoje, byte a byte | não |
| 4 | **O primeiro uso para valer, do dono** | **75 + 75 + 315 = 465 ⚡** no pior caso: três cliques, uma submissão por clique, sem som |

**Decidido na leitura do código (15/12), sem migration e sem tocar em função de cobrança:** a segunda imagem fica em
`generations.params.back_asset_id` e em `prompt_compiled.structure.costas_asset_id` — a função `submit_video_generation` já
guarda `params` como vem. **Quem aceita a segunda imagem é dito pelo adaptador**, na forma do pedido de cada rota, e o catálogo
da tela lê isso de lá. No bloco de vídeo ela entra por uma **entrada própria** (`costas`), e o fio da imagem de partida não muda. **O risco a medir no passo 4:** a imagem de costas é uma geração
nova, e a pessoa ou a roupa podem sair um pouco diferentes; o dono olha as duas antes de pagar o vídeo.

**Como ficou (15/12), passos 1 a 3:**

- **A imagem de costas copia a pergunta da de frente**, com o produto, o texto, o modelo e o formato. A Pose, o Cenário e o
  espelho ficam: pessoa, roupa e lugar vêm da imagem de frente, que entra com papel próprio. Sem a foto das costas no
  Produto, o botão de gerar trava e o servidor recusa antes do saldo.
- **Um Resultado de costas solto no Gerar Vídeo vai sempre para «De costas»**, para o vídeo não começar nela por engano.
  Também serve um Input de Produto ligado ali: entra a foto marcada «Costas».
- **No pedido:** a imagem de partida vai inteira; as duas do elemento vão em cópia de 1.536 px, porque servem para
  reconhecer. Em 5 s cabem 3 gestos, então a virada é o primeiro da fila: perfil, costas, volta.
- **O Diretor vê as duas imagens**, e uma resposta em que ela nunca vira é trocada pela linha da casa (`sem_costas`).
- **Modelo que não aceita recusa**, no servidor e no adaptador. Ignorar seria cobrar por um vídeo que não usou a imagem.

**Provas** (`scratchpad\evidencias\estilos-e5c\`): 68 de 68; telas 15 de 15; 12 de 12 mutantes; e o retrato de 11.630 pedidos sem a
segunda imagem (todos os modelos, durações e qualidades), igual ao do código publicado. **Tela conferida no Chrome em 15/12**, com
salvamento e geração barrados na aba. Um Resultado de costas de verdade ainda não existe: o fio dele só foi provado sem rede.
