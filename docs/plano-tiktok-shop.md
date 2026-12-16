# Plano — Do produto à venda: TikTok Shop, publicação e um TKS mais leve

> **Status: ✅ ORDEM APROVADA pelo dono em 16/12/2026** — «Adotar essa ordem». As fases T0 a T7 passam a ser a fila do
> [`ROADMAP.md`](ROADMAP.md) §4. As outras perguntas do §6 seguem abertas, cada uma para a fase em que pesa. **A
> primeira obra é o desenho dos blocos enxutos (T1)**, para ele aprovar antes de qualquer código; **a T0 corre junto.**
>
> **De onde vem.** Pedido do dono em 16/12/2026, depois de ver um sistema de mercado que liga as quatro pontas: achar o
> produto, criar o vídeo, publicar e ver a venda. Os dois vídeos desse sistema foram lidos por inteiro; o estudo, com
> nomes, minutos e telas, fica no `scratchpad`, fora do repositório.
>
> **O que muda na fila de 13/12:** a **Publicação** sai do último lugar, e o **Modo Rápido** sai do estacionamento,
> com o nome de **Estúdio**.

---

## 1. O pedido, nas palavras do dono

> «Trazer estes produtos para dentro de uma aba dentro do nosso sistema.»

> «Já colocar a legenda, a descrição ali, né, hashtag, e já fazer a publicação ou agendamento diretamente na conta
> desejada.»

> «Eu quero mais que a inteligência fique dentro do nosso motor e não exposto ali. […] Eu quero esses módulos mais
> enxutos.»

Somam-se: produto e **música em alta** no post; **aviso de venda no celular**; o **Muse**, da Meta; e uma **versão mais
amigável** que o canvas.

**O fio que o plano persegue:** produto em alta → um clique para criar → um clique para publicar → aviso da venda. Cada
resultado oferece o próximo passo já preenchido.

---

## 2. O que dá para fazer — lido nas fontes em 16/12/2026

| o que ele quer | o caminho | depende de | quão certo |
|---|---|---|---|
| **Produtos em alta, pela fonte oficial** | a API de mais vendidos do próprio TikTok Shop: os 100 primeiros por faturamento, em 1, 7 ou 30 dias, com o faturamento em faixas | uma **loja** (conta de vendedor) brasileira autorizar o nosso app | a API é oficial; **o Brasil nela não está confirmado** |
| **Produtos com comissão aberta** | a busca de produtos para afiliado, por categoria, comissão e palavra | a conta de **afiliado** autorizar o nosso app | dois blogs brasileiros dizem que funciona no Brasil; a página oficial não foi lida por inteiro |
| **Produtos em alta, por fonte paga** | FastMoss: tem o Brasil, com vendas, faturamento, comissão, preço e loja; US$ 0,01 a cada 10 produtos | **autorização por escrito** — os termos proíbem mostrar os dados em site ou aplicativo, ou usá-los num produto concorrente. Os do EchoTik proíbem revenda e redistribuição sem autorização | lido nos termos dos dois |
| **Ligar contas do TikTok** | login oficial da rede, conta por conta. Não é uma chave fixa como a da Meta: cada conta autoriza num clique, e o sistema renova a autorização sozinho | app aprovado no TikTok for Developers | oficial |
| **Publicar e agendar** | publicação direta: legenda com hashtags (até 2.200 caracteres), **música da biblioteca comercial**, selo de conteúdo feito com IA. **A agenda é nossa** — a API não agenda | a auditoria do app. Antes dela os posts saem **privados**, em até 5 contas por dia: basta para construir e testar | oficial |
| **Post com o produto no carrinho** | outra porta, a do TikTok Shop: vídeo com produto, título, capa e música | app no TikTok Shop Partner Center, com a permissão de publicar | a API é oficial; **o Brasil nela não está provado** — há um projeto brasileiro e duas ferramentas que dizem oferecer, e duas que dizem «só Estados Unidos» |
| **Aviso de venda no celular** | o TKS consulta os pedidos da conta de afiliado de tempos em tempos e manda o aviso ao celular | a mesma ligação com o Partner Center; no iPhone, iOS 16.4 ou mais novo e o TKS na tela de início | o aviso é padrão dos navegadores; os campos do pedido no Brasil ficam a confirmar |
| **Muse de imagem** | já está na fal: criar e editar, US$ 0,01 por imagem → **≈ 10 ⚡** pela régua da casa (o Nano Banana 2 custa 50 ⚡ em 1K e 75 ⚡ em 2K) | ninguém | oficial |
| **Muse de vídeo** | a Meta ainda não abriu para outros sistemas | a Meta | conferido em 16/12 |

**De onde vêm os números que o dono citou.** O sistema conhecido de mineração junta informação **pública** do TikTok Shop e
**calcula** as vendas por modelo — está nas perguntas frequentes dele. Não existe uma fonte escondida que ele acesse e nós
não: o que existe é a API oficial, acima, e fornecedores que fazem a mesma estimativa.

---

## 3. O que já temos, o que se adapta e o que falta

| peça do sistema de mercado | no TKS hoje | situação |
|---|---|---|
| canvas que liga pessoa, produto e cena | o canvas, com 12 modelos de vídeo e 11 estilos | ✅ temos — **grande demais** |
| influencer com o mesmo rosto | personagem com ficha, folha e versões congeladas | ✅ temos |
| estender o vídeo | «Continuar deste vídeo» | ✅ temos |
| galeria de prompts com exemplo | biblioteca de estilos, com «Usar» | 🔧 o motor existe; falta encher |
| cenários brasileiros prontos | Input de Cenário, com foto enviada | 🔧 falta o acervo |
| produto puxado da loja | Input de Produto, com foto enviada e leitura por IA | 🔧 falta puxar foto, preço e link |
| ganchos, corpos e chamadas | o Roteiro escreve cenas; 17 chamadas prontas na `cta_library` | 🔧 adapta |
| multiplicador de vídeos | a montagem do filme, em JavaScript puro, 0 ⚡ | 🔧 adapta |
| copiar a dança de um vídeo | planejado: E6 do [`plano-estilos-video.md`](plano-estilos-video.md) | 🔧 planejado |
| tela amigável | o Modo Rápido, estacionado; as ações de servidor são as do canvas | ❌ falta a tela |
| contas, publicar e agendar | nada aqui. A Máquina de Conteúdo já publica no Instagram e no Facebook, com agenda na nuvem e música em alta do Instagram | ❌ falta; parte se copia |
| aviso no celular | nada aqui. A Máquina de Conteúdo já manda aviso ao celular, sem biblioteca | ❌ falta; se copia |
| produtos em alta, vitrine e vendas | nada | ❌ falta |

**Os tamanhos, lidos no código:** Gerar Imagem e Gerar Vídeo têm **672 px** de largura, em duas colunas; a Máquina, 864; os
cards de Input, 224. O bloco de vídeo do sistema de mercado tem cerca de 430 px, em uma coluna *(estimado pela gravação)*.
**As alturas dos nossos blocos não foram medidas** — é a primeira leitura da T1.

---

## 4. As fases

**A lógica da ordem:** três das pontas esperam aprovação do TikTok, que leva semanas. Então **o cadastro começa já**, e,
enquanto ele corre, entra o que não depende de ninguém.

| fase | o que entrega | depende de | gasta? |
|---|---|---|---|
| **T0 · Os cadastros** | os dois portais do TikTok abertos e a resposta sobre o Brasil | do dono | 0 ⚡ |
| **T1 · Blocos enxutos** | o canvas com blocos de uma coluna | ninguém | 0 ⚡ |
| **T2 · Muse de imagem** | o Muse no seletor do Gerar Imagem | ninguém | a primeira imagem é do dono: **10 ⚡** no pior caso |
| **T3 · Estúdio** | a tela amigável, pensada primeiro para o celular, com o aviso de «vídeo pronto» | T1 ajuda, não trava | ⚠️ um vídeo para valer, do dono, com o pior caso escrito antes |
| **T4 · Contas e publicação** | ligar contas, publicar e agendar, com legenda, hashtags e música | T0 (a construção e o teste em post privado não esperam a auditoria) | 0 ⚡ — mas é **público e sem volta** |
| **T5 · Produtos em alta** | a aba de produtos, com «Criar vídeo» já preenchido | T0 | 0 ⚡ pela fonte oficial |
| **T6 · Produto no post e vendas** | vitrine no card de Produto, post com produto, painel de vendas e aviso de venda | T0 e T4 | 0 ⚡ |
| **T7 · Volume** | variações de verdade a partir das mesmas peças; a dança copiada; recriar um vídeo que vende | T3 | ⚠️ sim, onde gera |

**A Voz** ([`plano-voz.md`](plano-voz.md), V1 a V3) entra na espera da aprovação do TikTok. Sem ela o fio já funciona com
vídeo de mãos, POV e provador, com a música em alta escolhida na hora de publicar.

### T0 · Os cadastros

**Do dono** *(conta, senha e aceite de termos são dele)*:

1. **TikTok for Developers** — criar o app com os produtos *Login Kit* e *Content Posting API*;
2. **TikTok Shop Partner Center** — cadastro de desenvolvedor, mercado Brasil, e olhar **quais permissões aparecem**: mais
   vendidos, afiliado (vitrine, pedidos, busca) e publicar vídeo com produto. É isso que responde às dúvidas do §7;
3. dizer que contas ele tem: afiliado? loja com CNPJ?

**Do Claude, antes:** as páginas de **termos** e de **privacidade** no site, que o cadastro pede; o passo a passo de cada
portal, com o texto pronto de cada campo; e a carta ao FastMoss e ao EchoTik pedindo a autorização por escrito.

### T1 · Blocos enxutos

- **Uma coluna.** À vista: o resultado, **uma linha de configuração do motor** (modelo, formato, qualidade, duração, som,
  quantidade) e o botão com o preço.
- **O resto abre num painel ao lado da tela**, sempre no tamanho normal, sem depender do zoom: instrução, ajustes,
  referências e o histórico das miniaturas. É o conserto do que ele descreveu — *«eu tenho que ficar movimentando ali o
  canvas»*.
- **Produto:** foto, nome e um **«?»**. Passar o mouse mostra a descrição; clicar abre a edição. O aviso de público vira um
  ponto no próprio «?».
- **Primeiro um desenho na tela, para ele aprovar.** Só depois o código: a ordem do Gerar Imagem é a **invariante 12**, e
  mudá-la pede decisão registrada. **O que não muda:** o preço antes do clique, e toda referência com um card no canvas.
- **Prova, 0 ⚡:** largura e altura de cada bloco antes e depois; e os pedidos de geração **idênticos** aos de hoje — muda a
  tela, não o que se pede ao modelo.

### T2 · Muse de imagem

Uma linha no catálogo, desligada, o adaptador de imagem da fal, e só então ligar. Na mesma leva, se o dono quiser, dois de
vídeo que já podem ser chamados: **Grok Imagine** (pela fal, sem chave nova; ≈ 525 ⚡ por 10 s com som) e **Gemini Omni 1.2
Flash** (pela chave do Google que já temos; até 15 s com som, ≈ 520 ⚡ por 10 s). O Veo 3.1 Lite segue o mais barato com som:
300 ⚡ por 8 s. **O Muse de vídeo entra no dia em que a Meta abrir a porta oficial.**

### T3 · Estúdio

Uma página com poucos passos: **produto → quem apresenta → estilo → cenário → criar**. O mesmo motor do canvas, as mesmas
ações de servidor e as mesmas travas de dinheiro. O resultado tem «Abrir no canvas», para quem quer mexer, e, quando a T4
existir, «Publicar». **Nasce pensada para o celular**, então é também a versão móvel do TKS: instala na tela de início e
avisa quando o vídeo fica pronto.

### T4 · Contas e publicação

- **A conta se liga ao Cliente**, e cada Fluxo já abre com a conta dele marcada.
- **Um bloco «Publicar»** no canvas, com o mesmo painel no Estúdio e na Galeria: contas, legenda (escrita pela IA, com as
  chamadas da `cta_library`), hashtags, música, «agora» ou «agendar».
- **Em três passos:** (a) o vídeo chega ao TikTok como rascunho e ele termina no aplicativo, onde põe o produto à mão; (b)
  publicação direta, com música e agenda; (c) Instagram e Facebook, copiando da Máquina de Conteúdo; depois YouTube e
  Threads.
- **As travas, copiadas de lá:** conferir a conta antes de enviar, nunca publicar duas vezes, e nunca reenviar sozinho.
- A música vem da biblioteca **comercial** do TikTok, que é a permitida para quem vende — não é o catálogo inteiro do
  aplicativo.

### T5 · Produtos em alta

A aba com filtro por categoria, preço e comissão, e «Criar vídeo» já preenchido com foto, nome, preço e link. **A fonte
oficial primeiro.** A paga só entra com a autorização por escrito, atrás do mesmo adaptador.

### T6 · Produto no post e vendas

O card de Produto busca na **vitrine** da conta ligada; o bloco Publicar ganha o campo **Produto**; uma tela mostra vendas e
comissões, a receber e recebidas; e o celular avisa a venda nova.

### T7 · Volume

Ganchos × corpos × chamadas montados a 0 ⚡, com aviso quando duas peças ficam parecidas; a dança copiada (E6, até 530 ⚡ por
clique); e recriar, com o nosso produto e a nossa personagem, a estrutura de um vídeo que vende.

---

## 5. As regras do TikTok Shop Brasil que mudam o desenho

Lidas nas páginas oficiais em 16/12/2026. **Não são regras novas da casa** — são fatos que o produto trata para a conta de
quem usa não tomar punição.

| a regra | o que o TKS faz |
|---|---|
| Conteúdo de IA é permitido, **e tem de ser avisado** (atualizada em 09/11/2026) | o selo «conteúdo gerado por IA» já vem marcado no Publicar |
| O produto do vídeo tem de ser igual ao real: tamanho, cor, forma | é para isso que servem as fotos de frente, costas e lado, e a leitura da foto |
| **«Publicar conteúdo idêntico em várias contas» é exemplo de violação**, e editar para disfarçar repetição também é proibido (19/10/2026) | o mesmo vídeo em mais de uma conta ganha um aviso antes do clique; a T7 varia roteiro e cena, não filtro |
| Conta com menos de 2 mil seguidores entra num programa piloto de 30 dias, com **10 vídeos de produto por dia**; o agendado conta no dia em que é agendado (09/07/2026) | o Publicar mostra quantos já foram no dia |

---

## 6. Decisões do dono

| # | a pergunta | recomendação |
|---|---|---|
| 1 | **A ordem** T0 a T7 — a Publicação sobe, o Modo Rápido volta | ✅ **aprovada em 16/12** — «Adotar essa ordem» |
| 2 | **O nome.** Hoje os documentos chamam o canvas de «Estúdio» | a tela amigável vira **Estúdio**, e o canvas passa a se chamar **Canvas** |
| 3 | **A invariante 12** muda na T1 | decidir olhando o desenho, não antes |
| 4 | **Onde moram as autorizações das contas.** São muitas, e não cabem em variável de ambiente | cifradas no Vault do Supabase — uma exceção às regras de Segurança, **registrada antes da primeira conta** |
| 5 | **A primeira publicação de verdade é dele?** Não gasta Spark, mas é pública e sem volta | sim — responde à pergunta que o ROADMAP §4 deixou aberta |
| 6 | **A Voz** ocupa a espera da aprovação | ✅ faz parte da ordem aprovada |
| 7 | **A fonte paga de produtos** | só se a oficial não cobrir o Brasil, e só com a autorização por escrito |

---

## 7. O que não foi confirmado

1. **O Brasil** na API de mais vendidos e na de publicar com produto. O painel do Partner Center mostra isso depois do
   login — é o item 2 da T0.
2. **Que campos** o pedido de afiliado traz no Brasil, como a comissão e a situação do pagamento.
3. Se o envio como **rascunho** também fica preso antes da auditoria do app.
4. A **música por código** na publicação direta está na documentação oficial, mas um blog de setembro diz que não funciona.
   Prova-se com o primeiro post privado.
5. Parte das páginas do Partner Center só foi lida em **trechos de busca**, porque o site não abre para leitura automática.
6. As **alturas** dos nossos blocos (§3).

## 8. Fora deste plano

Live automática, editor com legenda, e o acesso a ferramentas de terceiros dentro do TKS. O «sem custo» do sistema de
mercado fica para outra conversa, como ele pediu.

---

## 9. Fontes

**TikTok, oficiais:**
[publicação direta](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post) ·
[regras de compartilhamento e limites antes da auditoria](https://developers.tiktok.com/docs/en/content-sharing-guidelines) ·
[permissões](https://developers.tiktok.com/docs/en/tiktok-api-scopes) ·
[autorização por conta](https://developers.tiktok.com/docs/en/oauth-user-access-token-management)

**TikTok Shop, oficiais:**
[mais vendidos](https://partner.tiktokshop.com/docv2/page/3dk9557y) ·
[afiliados, visão geral](https://partner.tiktokshop.com/docv2/page/affiliate-creator-api-overview) ·
[publicar vídeo com produto](https://partner.tiktokshop.com/docv2/page/post-shoppable-video-202607) ·
[cadastro de desenvolvedor](https://partner.tiktokshop.com/docv2/page/developer-onboarding) ·
[conteúdo gerado por IA](https://seller-br.tiktok.com/university/essay?knowledge_id=2324329879832321&lang=pt-BR) ·
[programa piloto](https://seller-br.tiktok.com/university/essay?knowledge_id=2918995033900817&lang=pt-BR) ·
[conteúdo não original](https://seller-br.tiktok.com/university/essay?knowledge_id=2115761707861776)

**Afiliado no Brasil, blogs:**
[API de afiliados](https://botdoafiliado.com/blog/api-de-afiliados-do-tiktok-shop/) ·
[comissões](https://paineldoafiliado.com/blog/tiktok-shop-afiliado-brasil-comissao-status-como-acompanhar)

**Fontes de dados:**
[FastMoss, a API](https://developers.fastmoss.com/api/docs/product/v1/topSelling) ·
[FastMoss, os termos](https://developers.fastmoss.com/terms) ·
[EchoTik, o contrato](https://echotik.live/zh/service-agreement) ·
[Kalodata, perguntas frequentes](https://www.kalodata.com/knowledge)

**Modelos e celular:**
[Muse de imagem na fal](https://fal.ai/models/meta/muse-image/edit) ·
[Muse de vídeo, o anúncio da Meta](https://ai.meta.com/blog/introducing-muse-image-muse-video-msl/) ·
[Grok Imagine na fal](https://fal.ai/models/xai/grok-imagine-video/image-to-video) ·
[Gemini Omni, preços](https://aistudio.google.com/docs/pricing) ·
[avisos no iPhone](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
