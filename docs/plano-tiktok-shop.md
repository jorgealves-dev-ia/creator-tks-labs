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
| copiar a dança de um vídeo | [E6 e M1](plano-modelos-movimento.md) | implementado, validação real da M1 pendente |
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
| **T0 · Os cadastros** | os dois portais do TikTok abertos e a resposta sobre o Brasil | do dono | 0 ⚡. ✅ **29/12:** o app de publicar aprovado e o da loja publicado. A busca traz produtos do Brasil (30/12); o post com produto segue sem resposta |
| **T1 · Blocos enxutos** | o canvas com blocos de uma coluna | ninguém | 0 ⚡ |
| **T2 · Muse de imagem** | o Muse no seletor do Gerar Imagem | ninguém | ✅ **a primeira imagem do dono saiu em 18/12**, 2K, 10 ⚡. Outros 13 pedidos falharam sem cobrar: 12 recusados pelo fornecedor e 1 por tempo |
| **T3 · Estúdio** | a tela amigável, pensada primeiro para o celular, com o aviso de «vídeo pronto» | T1 ajuda, não trava | ⚠️ um vídeo para valer, do dono, com o pior caso escrito antes |
| **T4 · Contas e publicação** | ligar contas, publicar e agendar, com legenda, hashtags e música | T0 (a construção e o teste em post privado não esperam a auditoria) | 0 ⚡ — mas é **público e sem volta**. 🟡 **Aberta:** a T4a fechou em 29/12, com o TikTok de verdade — ligar, publicar como «Somente eu» e mandar rascunho — e o app aprovado. Faltam a auditoria, que libera o post público, e agendar (T4b) |
| **T5 · Produtos em alta** | a aba de produtos, com «Criar vídeo» já preenchido | T0 | 0 ⚡ pela fonte oficial. 🟡 **A P1 fechou em 30/12:** ligar a conta de afiliado, buscar e usar um produto de verdade ([plano](plano-tiktok-produtos.md)). Faltam os salvos, a vitrine e os ganhos |
| **T6 · Produto no post e vendas** | vitrine na janela Publicar, post com produto, painel de vendas e aviso de venda | T0 e T4 | 0 ⚡ |
| **T7 · Volume** | variações de verdade a partir das mesmas peças; a dança copiada; recriar um vídeo que vende | T3 | ⚠️ sim, onde gera |

**A Voz** ([`plano-voz.md`](plano-voz.md), V1 a V3) entra na espera da aprovação do TikTok. Sem ela o fio já funciona com
vídeo de mãos, POV e provador, com a música em alta escolhida na hora de publicar.

### T0 · Os cadastros

**Andamento em 16/12/2026:**

- ✅ **Domínio:** `creatortkslabs.shop` (Hostinger, só o primeiro ano — decisão do dono: um ano de testes, e o nome e o
  `.com.br` se decidem depois). Na Vercel, ligado à produção **sem** o redirecionamento para o `www` (o TikTok recusa
  endereço que redireciona). Na Hostinger, o registro **A** do `@` trocado do estacionamento para a Vercel, e um **TXT**
  com o código de verificação do TikTok. **No ar no mesmo dia** (`b9fa44c`): `/`, `/termos` e `/privacidade`
  respondem 200 em `https://creatortkslabs.shop`, sem login, e `/studio` segue indo para o login.
- ✅ **O site público, no código:** `/` sem login mostra a página inicial (por *rewrite*, sem 3xx), com o canvas
  animado do desenho v02; `/termos` e `/privacidade` abertos, com os links à vista no cabeçalho e no rodapé. Os dados
  do responsável moram em `src/lib/site/operator.ts`: **preenchidos pelo dono no mesmo dia** — a razão social como
  está no cartão do CNPJ, o CNPJ e o e-mail profissional dele (o e-mail não precisa ser o da conta de desenvolvedor).
- 🟡 **O app no TikTok for Developers** (tipo «Outro», na conta-organização do dono): **o domínio
  `creatortkslabs.shop` está verificado** (por DNS). O formulário de Produção — ícone, categoria *Photo & Video*,
  descrição, plataforma Web e os três endereços — **não salva sem o texto da revisão e o vídeo de demonstração**, e o
  vídeo só existe com a publicação pronta. Então ficou sem salvar, de propósito: **o caminho para os testes do dono é o
  Sandbox** (ainda não criado), que pede o endereço de retorno do login — nasce junto com o código da T4. O ícone do app
  está em `scratchpad/tiktok-app/icone-app.png` (a trocar pelo logotipo oficial quando o app for preenchido de novo).
- 🟡 **Partner Center** (16/12/2026, pelo dono, guiado aqui): conta de **Desenvolvedor de aplicativos**, mercado
  **Brasil**, categorias da conta *Conteúdo com produtos à venda*, *Colaborações do criador* e *Análise e relatórios*.
  **App criado** — *Creator TKS Labs*, **serviço personalizado** (não listado; só quem recebe o convite autoriza — é o
  modo do ano de testes, e o público se cria depois), vendedor **local** do Brasil, API ligada, endereço de retorno
  `https://creatortkslabs.shop/api/auth/tiktok-shop/callback` (**a rota nasce na T4**, com esse caminho). As chaves
  moram no `.env.local` do dono (`TIKTOK_SHOP_APP_KEY` / `TIKTOK_SHOP_APP_SECRET`), nunca no git. **Registro
  de parceiro APROVADO** (e-mail do TikTok Shop, 16/12/2026 às 19:22: *Shoppable Content — Brazil*; segunda
  tentativa). A primeira foi recusada por «licença comercial
  incorreta»: o campo pede o **Comprovante de Inscrição e de Situação Cadastral da Receita (cartão CNPJ)**, e tinha ido
  o CCMEI — foi o cartão na frente e o CCMEI atrás, num PDF só. A checagem automática deles também acusou (1) o nome
  do parceiro — `Jorge Alves DevIA`, porque lê «TKS» como sigla do TikTok Shop; (2) o site, que «não dava para ler»:
  o `/robots.txt` caía no login — hoje existe, com sitemap, e a razão social está no topo da inicial, em `/sobre` e
  nos dados schema.org; (3) o objeto social (CNAE 7319-0/02, promoção de vendas) contra uma descrição que falava em
  desenvolver sites para clientes — a descrição foi reescrita em torno da promoção de vendas pela internet, com o TKS
  como ferramenta própria. **Questionário de segurança e privacidade APROVADO** (e-mail do TikTok Shop, 17/12/2026 às 16:44: *You have passed
  the Data Security and Privacy review*), com o PDF da política pública `/seguranca` anexado (a primeira pergunta exige o
  arquivo). **As permissões lidas no painel** (17/12/2026, pelo Claude, só leitura — nada ligado: 0 ativas, 0 em análise): o
  app *Creator TKS Labs* (rascunho, vendedor local do Brasil) oferece **36 escopos**, todos inativos. Os que o TKS usa:
  `creator.video.write` (*Content Posting* — 16 APIs, entre elas **Post Shoppable Video**, **Post Shoppable Photos**,
  **Search Music**, a pré-checagem do vídeo e o status da postagem); `creator.affiliate_collaboration.read` (11 APIs,
  entre elas **Search Creator Affiliate Orders** e **Search Open Collaboration Products**);
  `creator.affiliate.info` (perfil do criador e produtos adicionados/vendidos); `creator.showcase.read` / `.write`
  (a vitrine); `seller.shoppable.carousel` (carrossel com produto). **«Mais vendidos» não aparece neste app — e existe:** o dono
  perguntou ao assistente do Partner Center, e a página oficial confirma (*Bestsellers Analytics Open API Launch*,
  14/04/2026): **quatro APIs** — `GET /analytics/202511/products/bestselling` e as de criadores, vídeos e LIVEs —,
  **os 100 primeiros por GMV** em 1, 7 ou 30 dias, em moeda local, com o GMV em faixas (nunca o número exato), acesso
  público para quem pedir o pacote **Bestsellers**. **Duas condições:** (1) **a categoria do app** — o pacote vale para
  *Análise e relatórios*, ERP, *Connector*, *Colaborações do criador* e apps de vendedor; o nosso é *Conteúdo com
  produtos à venda*, por isso o pacote não aparece nele (a conta do dono já tem as categorias *Colaborações do criador*
  e *Análise e relatórios*); (2) **o token é de VENDEDOR** (`x-tts-access-token` de uma loja), e os dados são **do
  mercado da loja** — então os mais vendidos do Brasil pedem uma **loja do Brasil** autorizando o app. **O assistente do Partner Center, perguntado pelo Claude no mesmo dia** (resposta
  de IA do próprio portal — pista forte, não documento): (a) **a categoria de um app não muda nem se soma**, nem em
  rascunho — categoria errada é app novo; (b) **para app personalizado do Brasil, as categorias que recebem o pacote são
  ERP, *Seller inhouse developer* (TikTok Shop Seller) e *TikTok Shop Agency*** — não *Análise e relatórios* nem
  *Colaborações do criador*, ao contrário da página global; (c) o escopo é `data.bestselling.public.read`, só com
  **token de loja** (`shop_cipher`), nunca de criador; (d) **o Brasil está coberto**, para vendedor local. **O caminho,
  então:** uma loja de vendedor no Brasil (o cadastro aceita MEI) + um segundo app, de categoria elegível, que essa
  loja autoriza. **Prova de verdade:** o pacote aparecer no «Gerenciar API» do app novo. **Decisão do dono (17/12/2026):
  a loja e o segundo app ficam para a T5** — não correm agora. Sem o pacote, a fonte da T5 é
  o **Search Open Collaboration Products** (produtos abertos a afiliado). **Ressalva:** a lista é a do app configurado para o Brasil, mas o painel não
  diz por escopo que ele *funciona* no Brasil — isso se prova no primeiro pedido, com uma conta autorizada. **O que essa avaliação pede** (formulário lido em 26/12/2026) está no [plano das contas, §15](plano-tiktok-contas.md). A avaliação do app vem depois de publicar, com a integração pronta — e **o nome «Creator TKS Labs» pode
  bater no mesmo filtro ali**.
- 📌 **Compromissos assumidos no questionário** (dono, 16/12/2026), que a T4 tem de cumprir: avisar o TikTok Shop e os
  vendedores **em até 72 h** de um vazamento suspeito ou confirmado; ao desligar uma loja, **revogar os tokens na hora e
  apagar os dados dela em até 30 dias**; dados de loja **nunca** vão a fornecedor de IA (*em 29/12/2026 o dono abriu uma exceção: a foto e os dados do produto
  escolhido, do jeito descrito no [plano dos produtos, §2](plano-tiktok-produtos.md)*); tokens só no servidor. *O aviso de incidente ao TikTok Shop passou a **24 h** na política de 20/12/2026.*

#### T0 · O app da loja e o Brasil, relidos no portal *(29/12/2026)*

Lido no Partner Center com a conta do dono. O que muda em relação a 16 e 17/12:

| a pergunta | a resposta | de onde |
|---|---|---|
| Postar **vídeo com produto** vale para o Brasil? | **Sim, na categoria do nosso app** (*Shoppable Content*), com registro e mercado no Brasil | «Ver as categorias de app», na [página da função](https://partner.tiktokshop.com/docv2/page/post-shoppable-video-202607) |
| **Buscar produtos** com comissão vale para o Brasil? | **Sim, na mesma categoria** | o mesmo quadro, na [página da busca](https://partner.tiktokshop.com/docv2/page/search-open-collaboration-products-202405) |
| Dá para ter **mais vendidos sem loja**? | **Sim:** a busca ordena por unidades vendidas (`units_sold`), comissão em %, comissão em valor ou preço. Filtra por categoria, faixa de preço, comissão e palavras do título, 20 por página | idem |
| O que vem de cada produto | nome, **foto principal**, link, preço, unidades vendidas, estoque, loja e categorias. É **uma** foto, sem dizer o lado | idem |
| **Pedidos e comissões** do afiliado | pedido, situação, produto, loja, comissão estimada e a real; por padrão, os últimos 30 dias. O Brasil não foi conferido nesta página | [pedidos](https://partner.tiktokshop.com/docv2/page/search-creator-affiliate-orders-202410) |
| Quem autoriza | a conta de **afiliado**, em `shop.tiktok.com/alliance/creator/auth`. A pessoa pode liberar só parte dos acessos | [guia do criador](https://partner.tiktokshop.com/docv2/page/creator-authorization-guide) |

**O app da loja está publicado** *(29/12/2026, com o ok do dono)*: «Ativado», personalizado, mercado Brasil. Publicar não pediu termo nem análise, só o
país. O painel avisa que aplicativo beta vai até **25 usuários autorizados**; para mais, é preciso mandar o app para análise.

**Acessos ligados: os oito de criador que ligam direto, todos na hora.** `creator.affiliate_collaboration.read` (busca de produtos, pedidos e comissões),
`creator.affiliate.info`, `creator.showcase.read`, `creator.showcase.write`, `creator.video.write`, `creator.account_health.read`,
`creator.live_promotion.read` e `creator.live_promotion.write`. Os três últimos entraram a pedido do dono, para ofertas e situação da conta. **Fora:**
`creator.live_activity.read`, que pede análise, e os de vendedor, que só servem para quem tem loja.

**✅ Um afiliado do Brasil consegue autorizar** *(29/12/2026)*. O dono abriu o link com uma conta de afiliado: a tela mostrou os acessos e respondeu
«Authorization successful». O guia do criador e a lista de países da página não têm o Brasil, e mesmo assim passou. A volta caiu em erro, como esperado:
`/api/auth/tiktok-shop/callback` ainda não existe. **Falta provar que a busca devolve produtos para essa conta.** O caminho está no
[plano dos produtos](plano-tiktok-produtos.md).

**O que os dois portais pedem** *(lido nas páginas oficiais em 16/12/2026)*:

| portal | pede | temos? |
|---|---|---|
| **TikTok for Developers** ([developers.tiktok.com](https://developers.tiktok.com/)) | conta de desenvolvedor, de preferência em nome de uma **organização** | — do dono |
| | nome, ícone e descrição do app (o nome aparece na tela de autorização) | ✍️ o Claude escreve |
| | **um site de verdade e público** — «não pode ser página de entrada nem de login» —, com os links de **Termos** e **Privacidade** à vista, sem abrir menu | ❌ **hoje o site exige login da Vercel e não tem domínio próprio** (ver abaixo) |
| | os três endereços **verificados** (site, termos, privacidade), por um arquivo de assinatura posto no site | ❌ depende do domínio |
| | o endereço de retorno do login (*redirect URI*) | ✍️ o Claude cria |
| | **um vídeo de demonstração** do fluxo inteiro, feito no ambiente de teste (*sandbox*) do portal, e a explicação de cada permissão | ✍️ depois da T4 construída |
| | o app não pode estar «em desenvolvimento» nem ser «para uso pessoal» | ✍️ o texto diz para quem é |
| **TikTok Shop Partner Center** ([partner.tiktokshop.com](https://partner.tiktokshop.com/)) | cadastro de desenvolvedor (ISV) com **o certificado da empresa e os dados de registro** — número e data de registro, iguais aos documentos | — do dono (CNPJ) |
| | dá para salvar e voltar depois; **sem a certificação concluída, nenhum app é publicado** | — |
| | o app **personalizado** (só para contas que nós autorizamos) costuma dispensar a revisão de cadastro, até 25 contas | — |

**O ponto que trava os dois: o site.** Pelo que está registrado em 13/08 ([`arquitetura.md`](arquitetura.md)), a
produção está atrás da *Vercel Authentication* e não tem domínio próprio — um revisor do TikTok cairia numa tela de login.
**O conserto:** o domínio próprio (o `creatortkslabs.com.br` já é citado nos documentos) ligado na Vercel, e três páginas
públicas no site:

1. **a página inicial pública** — o que o TKS faz, para quem, como funciona, e os links de Termos e Privacidade no rodapé, à
   vista; quem está logado continua indo direto para os clientes;
2. **Termos de uso** (`/termos`);
3. **Política de privacidade** (`/privacidade`) — inclusive o que o TKS faz com os dados das contas do TikTok ligadas.

**A empresa é um MEI** *(dono, 16/12/2026)* — a razão social é o nome dele com o CPF. **Isso não trava nada:** o TikTok pede
que o nome da **organização** seja o nome legal completo, igual ao documento (e ele não se edita depois), mas o nome do
**app** é o do site, `Creator TKS Labs`. Nos Termos, a frase de sempre: *«o Creator TKS Labs é operado por [razão social],
CNPJ [número]»*. Nome fantasia no MEI é opcional (as fontes divergem sobre o campo no Portal do Empreendedor; conferir lá).
A verificação de empresa do TikTok for Developers é exigida para minijogos e monetização — não para publicar vídeo. **Não
confirmado:** se o cadastro de desenvolvedor do Partner Center aceita MEI; o de **vendedor** aceita, com o CCMEI.

**Do dono** *(conta, senha, documentos e aceite de termos são dele)*:

1. **o domínio** — confirmar se `creatortkslabs.com.br` está registrado em nome dele (no Registro.br); se não, registrar;
2. **os dados da empresa** que vão nos Termos e no Partner Center: razão social, CNPJ, endereço e o e-mail de contato;
3. **criar as duas contas de desenvolvedor**, pelos links da tabela, e no Partner Center olhar **quais permissões aparecem
   para o Brasil**: mais vendidos, afiliado (vitrine, pedidos, busca) e publicar vídeo com produto. É isso que responde às
   dúvidas do §7;
4. dizer que contas do TikTok ele tem: afiliado? loja com CNPJ?

**Do Claude** *(0 ⚡)*: as três páginas públicas; o arquivo de verificação no lugar certo; o texto pronto de cada campo dos
dois portais; e a carta ao FastMoss e ao EchoTik pedindo a autorização por escrito. **Ligar o domínio na Vercel pede o ok do
dono** (regra de autonomia do `CLAUDE.md`).

### T1 · Blocos enxutos

**O desenho v01 foi mostrado em 16/12, e o dono respondeu as três perguntas no mesmo dia.** O que vale:

- **Uma coluna.** À vista: **uma linha de configuração do motor** (modelo, formato, qualidade, duração, som, quantidade),
  as etiquetas de estilo, personagem e referências, e o botão com o preço.
- **O resultado fica à vista nos dois lugares** *(dono: «ela sempre venha para frente do canvas»; e, nas capturas, as
  últimas geradas «logo abaixo ali do resultado final, em uma versão miniatura, com a opção de fazer o download»)*:
  - **no bloco**, a moldura do alto mostra a última — ou a animação de «gerando» — e, logo abaixo, **as recentes em
    miniatura, cada uma com download**;
  - **no canvas**, cada imagem ou vídeo pronto vira um cartão de Resultado **sozinho**, numa coluna ao lado do bloco,
    **um abaixo do outro**, e a tela vai até ele. É o cartão que se liga ao próximo bloco. A coluna **se arruma
    sozinha**; o cartão que ele arrastar fica onde ele pôs *(«com a flexibilidade de eu poder organizar do jeito que eu
    quiser»)*. *Hoje o cartão só nasce quando a pessoa pede, e o segundo cai 48 px abaixo do primeiro, quase em cima dele.*
- **Os ajustes abrem no próprio canvas, nunca num painel de fora** *(«continuar no Canvas ali, ela sempre ir para
  frente»)*: «Ajustes» abre o bloco ali mesmo, por cima dos outros, e **a tela se move e aproxima até o bloco inteiro
  caber, em tamanho de leitura**. É o conserto do que ele descreveu — *«eu tenho que ficar movimentando ali o canvas»*. A
  régua dele, para tudo: **quem usa sempre vê o que acabou de pedir.**
- **Produto:** foto, nome, os lugares **Frente, Costas e Lado** à vista e um **«?»** — passar o mouse mostra a descrição;
  o aviso de público vira um ponto no próprio «?». **O nome continua digitável.**
- **«Ler a foto» fica no card, discreto, com a escolha do modelo** *(decisão do dono: a leitura tem custo, então é um
  clique, nunca automática; e vale a pena — *«para a gente ser mais assertivo na leitura da imagem»*)*. Lê o **Gemini 3.7 Flash, do Google, por 4 ⚡** (o padrão); o seletor oferece também Claude Haiku e
  GPT-5 mini (4 ⚡), GPT-5 e Grok 4 (10 ⚡), Claude Sonnet (20 ⚡) e Claude Opus (30 ⚡).
- **A invariante 12 muda com o código**, no mesmo commit, e a mudança vai ao diário: a ordem do bloco deixa de terminar no
  resultado, porque o resultado passa a morar no canvas. **O que não muda:** o preço antes do clique, multiplicado; toda
  referência com um card ligado por fio; as referências nascendo desligadas.
- **Prova, 0 ⚡:** largura e altura de cada bloco antes e depois; e os pedidos de geração **idênticos** aos de hoje — muda a
  tela, não o que se pede ao modelo. *(A única exceção possível é a ordem das referências por porta, abaixo: se entrar,
  entra com a prova de que só a ordem mudou.)*

#### T1 · o que as 7 capturas do dono ensinam *(16/12/2026)*

O dono pausou o vídeo do sistema de mercado e mandou 7 capturas do canvas (no `scratchpad`, fora do repositório). O
ponto que ele quer bem amarrado: **cada conector tem um nome, um lugar e uma função, e isso conversa com o motor** —
*«a altura, onde é que ele fica localizado […] isso tudo conversa com o objetivo do motor»*.

**O que vimos lá, e o que vira aqui:**

| nas capturas | hoje no TKS | na T1 |
|---|---|---|
| **Conector com nome e cor**: com nada ligado, o buraquinho mostra o que ele recebe («rosto», «produto», «fala»), e o fio sai na cor do tipo (rosa para pessoa, laranja para produto) | o Gerar Imagem tem **uma** entrada que aceita tudo; o Gerar Vídeo tem duas (a imagem de partida e «De costas") | **portas com tipo**, no mapa abaixo: nome à vista enquanto vazia, cor do tipo no fio, e o card errado recusado com uma frase |
| **Ícone fantasma ao lado da porta vazia** (pessoa, texto, imagem): um clique cria o bloco certo, já ligado | o «+» da faixa cria um Input de Imagem ligado | cada porta vazia tem o seu «+», que cria o card **do tipo dela** |
| **Botões do próximo passo** na lateral direita do bloco (imagem, vídeo, agente) | «Continuar deste vídeo»; «Preparar a imagem de costas» | o fio preenchido: «Fazer vídeo desta imagem», «Variação», e, com a T4, «Publicar» |
| **Selo de estado no cabeçalho**: «Prompt pronto», «Gerando», «Em alta», «Do elenco», «2 entradas» | o estado aparece no meio do bloco | um selo no cabeçalho, sempre no mesmo canto |
| **Aviso do que falta, dentro do bloco**: «Falta ligar a influencer»; «Sem influencer ligada: a ferramenta inventa uma pessoa» | avisos parecidos só para o prompt vazio com `@` | uma linha amarela por porta importante vazia, dizendo **a consequência** — avisa, não trava |
| **Gerando**: moldura no formato do resultado (9:16), ícone girando, barra correndo, borda do bloco acesa e **o fio de entrada animado** | a grade de caixinhas com uma barra | a mesma ideia, **e melhor**: a etapa (na fila · gerando · trazendo o arquivo), o tempo que falta pela mediana já gravada, o fio animado até o bloco e o resultado aparecendo suave |
| **Caixa de prompt pequena**, com editar, ampliar e **Copiar**; editando, contador («1.553 / 4.000») e Cancelar / Salvar; selo «Editado» | a caixa grande, sempre aberta | a caixa de **4 linhas**, com copiar e colar, ampliar e o contador ao editar. *Lá ela mostra o pedido inteiro em inglês; aqui ela é o texto da pessoa — o pedido compilado continua só para a conta dona (invariante 4, 15/12).* |
| **Barra de baixo**: «− x1 +», modelo, 9:16, 10 s, Som, e o botão Gerar | a configuração ocupa a metade de cima | a linha de configuração do desenho v01 |
| **Custo**: «≈ 1 crédito», e às vezes **«O custo aparece ao gerar»** | o preço exato no botão | **o preço exato no botão, sempre** — «aparece ao gerar» é justamente o que a R1 proíbe |
| **Barra de atalhos** no rodapé (botão direito, espaço + arrastar, Ctrl Z, ?) e o minimapa | o minimapa | a barra de atalhos |
| **Fotos para usar fora do app**, com download de cada referência | — | entra junto das miniaturas recentes: baixar o que entrou e o que saiu |

**O mapa das portas — de cima para baixo, porque a altura diz a ordem em que o motor lê** *(proposta, a conferir no
código)*:

| bloco | porta | recebe | o que muda no pedido |
|---|---|---|---|
| **Gerar Imagem** | **Personagem** | o card da personagem ou o Input de Character Sheet | é a âncora: a folha vai como **imagem 1** |
| | **Produto** | Input de Produto (até 5 fotos, com frente, costas e lado) | as fotos e o texto do produto |
| | **Cenário** | Input de Cenário | o lugar, nunca as pessoas da foto |
| | **Pose** | Input de Pose/Ângulo | o corpo e o ângulo |
| | **Referência** | Input de Imagem e Resultado | estilo visual ou outro, pelo chip do card |
| | **Texto** | Input de Prompt | soma ao prompt do bloco |
| | *saída* | — | o Resultado |
| **Gerar Vídeo** | **Imagem de partida** | Resultado ou Input de Imagem | o primeiro quadro |
| | **De costas** | Resultado | a segunda imagem (Kling 3.0) — *já existe* |
| | **Produto** | Input de Produto | o Diretor escreve o movimento a partir dele |
| | **Cenário** | Input de Cenário | — |
| | **Movimento** | o Input de Movimento (E6) | o movimento copiado |
| | **Texto e fala** | Input de Prompt | o que a cena diz (e, com a Voz, a fala) |
| | *saída* | — | o Resultado (vídeo) |

**Por que a ordem importa ao motor:** hoje o número de cada referência no pedido («reference image 2») sai da **ordem em
que os fios foram ligados**. Com portas, ele pode sair **da porta** — o mesmo bloco ligado em outra ordem pede a mesma
coisa. Isso muda o texto do pedido; se entrar na T1, entra com a prova de que **só a numeração mudou**.

**Fica para depois, com dinheiro:** «Ler a foto» nos outros cards, como o Cenário — o dono achou útil *(«se é cenário, o
que quer que seja»)*. É leitura paga nova: precisa de função de cobrança na lista fechada do invariante 5, e por isso é
fase própria, não a T1.

#### T1 · as fases *(16/12/2026 — o dono: «Pode começar»)*

Seis fases, **todas 0 ⚡**: nenhuma muda o que se pede ao modelo nem o que se cobra, e por isso selam com prova
estrutural e prova de tela em `localhost:5599` (regra 8, fora de dinheiro). A ordem é a do que o dono mais pediu.

| fase | entrega | prova | status |
|---|---|---|---|
| **T1a · O resultado vem para a frente** | cada imagem ou vídeo pronto vira, **sozinho**, um cartão de Resultado numa **coluna ao lado do bloco**, um abaixo do outro; a coluna se arruma sozinha (apagar um cartão sobe os de baixo; o bloco arrastado leva a coluna junto); **o cartão que a pessoa arrasta sai da coluna e fica onde ela pôs**; a tela vai até o cartão novo quando ele nasce fora da vista. «Usar no fluxo» põe o cartão na mesma coluna | harness da função pura (14 provas) e do store de verdade (13 provas); tela em `localhost` com uma imagem que já existia (nasce em `x = bloco + largura + 72`, no topo; segue o bloco; o arrastado fica). **O nascer sozinho depois de uma geração** está provado pela estrutura (o mesmo caminho do clique, marcado na fila antes de pôr), não ao vivo: provar ao vivo é gerar, e isso fica para o primeiro uso de verdade do dono | ✅ **16/12** |
| **T1b · Gerando** | a moldura no formato do resultado, a etapa (na fila · gerando · ~~trazendo o arquivo~~ **pronto**), o tempo que falta pela mediana gravada, a borda do bloco acesa e o fio de entrada animado. **A etapa «trazendo o arquivo» saiu:** nada do nosso lado a enxerga (a imagem volta já guardada; o webhook do vídeo guarda antes de mudar o estado), e uma etapa que não se vê seria frase inventada | 39 provas fora do navegador (frases 11, moldura de imagem 12, de vídeo 8, fios 8); tela em `localhost` com um slot falso posto na fila do navegador (sem enqueue, nada ao provedor): recorte 9:16 = 0,562 e 16:9 = 1,778 dentro da moldura quadrada, bloco aceso, o fio de entrada correndo, o canvas «Salvo». **O «faltam cerca de» ao vivo** espera a primeira imagem medida: nenhuma das 55 da conta tem tempo gravado | ✅ **16/12** |
| **T1c · Uma coluna** | os dois blocos numa coluna só de 400 px (eram 672), na ordem abaixo: o resultado no alto (moldura de 374 px), as recentes em fileira de 5, o prompt de 4 linhas com Colar, Copiar, Ampliar e contador, a linha amarela, o motor, as etiquetas, o botão com o preço e os Ajustes, que nascem fechados, abrem no próprio bloco e enquadram o bloco inteiro. **A invariante 12 mudou no mesmo commit** | o código que monta o pedido: **0 linhas** de antes tiradas ou mudadas, nenhuma linha nova que o toque; no desenho, 54 de 57 linhas de comportamento iguais na imagem (as 3 outras: o botão de Ajustes, a trava do botão com as mesmas condições, o texto com o preço) e 16 de 16 no vídeo. Tela em `localhost`: imagem 672 × 756 → 400 × 1068, vídeo 672 × 897 → 400 × 1167 (área −16% e −23%; mais estreitos, mais altos); os gestos todos, sem clicar em Gerar. **Fica para depois:** a barra do motor do vídeo continua a de 14/12 (312 px de altura) — compactá-la é trabalho próprio | ✅ **16/12** |
| **T1d · Produto** | foto, nome digitável, Frente/Costas/Lado à vista, o «?» com a descrição e o ponto do aviso de público; «Ler a foto · 4 ⚡ · modelo ▾» numa linha discreta. **Como ficou:** o nome ao lado do «?»; passar o mouse mostra a descrição (dentro da largura do card, para nunca cair embaixo de outro node); o clique abre o campo **no card**, com o contador, o corte do colar e o aviso com as fichas de tirar; o ponto amarelo no «?» quando há palavra de público. As outras fotos e o «+» numa fileira só. A linha da leitura: o botão com o preço, o modelo num seletor compacto (a lista aberta é a mesma, com os preços) e, embaixo, o saldo. **O motivo de o botão estar desligado** vai para a dica dele quando não pede nada à pessoa (campos cheios, sem foto); fica escrito quando pede (sem saldo, catálogo que falhou, leitura perdida). O resultado da última leitura (o cobrado) continua à vista | tela em `localhost`, 0 ⚡: 256 × 672 → 256 × 315 (o card com aviso, 846 → 315; aberto, 639); os 7 preços do seletor iguais aos de `ai_models`, o padrão Gemini 3.7 Flash a 4 ⚡; o ponto só no card com «Feminino»; nenhum fluxo regravado, 0 lançamentos, 0 leituras. **Achado na prova e consertado:** o enquadrar ao abrir deixava o alto do card embaixo da barra de abas (y = 25, a barra termina em 68) — agora mede a barra (y = 81); vale também para os Ajustes da T1c | ✅ **16/12** |
| **T1e · Portas com nome** | as portas do mapa acima, com nome à vista vazias, cor do tipo no fio, recusa com frase, o «+» que cria o card certo e a linha amarela da consequência. **Como ficou** (o mapa conferido no código, abaixo): 7 portas no Gerar Imagem e, na T1e, 3 no Gerar Vídeo (4 desde a E6); a porta é desenho, e o fio guardado é o de antes; o card na porta errada não vira fio e o bloco diz onde ele entra; o «+» nasce à altura da porta, sem encostar em nenhum card; «Sem personagem: se a cena tiver uma pessoa, o modelo inventa uma.» quando não há `@` nem ficha | **os pedidos idênticos:** o mesmo canvas ligado pelo caminho de antes e pelo das portas deixa o store igual byte a byte (26 provas; um mutante que guarda o nome da porta no fio fica vermelho); o código que monta o pedido, 0 linhas tocadas. Tela em `localhost`, 0 ⚡: as 7 e as 3 portas com cor e nome, o fio laranja do Produto, a recusa («Um Input de Produto entra na porta Produto.»), o «+» da Pose; os dois fluxos usados terminaram com o mesmo `md5` de antes. **Achados e consertados:** o «+» nascia em cima de um card vizinho; os nomes encostavam num card a 66 px. **A porta acesa durante o arrasto:** conferida pelo dono, na tela, em 16/12 | ✅ **16/12** |
| **T1f · Atalhos e downloads** | a barra de atalhos do rodapé e o download do que entrou e do que saiu. **Como ficou** (conferido no código, abaixo): a barra só lista gesto que existe, e por isso a fase construiu o **Ctrl Z** (desfazer e refazer o canvas) e o **botão direito** («Adicionar aqui», no ponto do clique); o «?» abre a lista inteira; «Baixar» na moldura, nas Recentes, nos vídeos, no Resultado e nas fotos dos Inputs, com o nome curto e **a extensão do que o arquivo é** | fora do navegador, 28 provas contra o store de verdade, com quatro mutantes vermelhos e nenhuma ida à rede ao desfazer. Tela em `localhost`, 0 ⚡: a barra e a lista; o Ctrl Z de um arrasto e de um card apagado (que volta **com o fio**); o Ctrl Z do campo de texto, que é do campo; o card do botão direito nascendo no ponto do clique; os links do «Baixar» com `.jpg` e `.webp`; o fluxo terminou com o mesmo `md5`. **Achados:** o «Baixar» antigo chamava todo arquivo de `.png` (38 vídeos e 7 WebP no banco); «espaço + arrastar» não se confirmou e saiu da lista | ✅ **16/12** |

**A T1a desfaz uma decisão de 13/08/2026** — *a inversão do cartão*: o cartão deixou de nascer sozinho porque «quatro
cliques de quantidade 4 plantavam dezesseis caixas». O dono pediu o contrário em 16/12, com a coluna que se arruma
sozinha como resposta ao amontoado que motivou a regra antiga. Vai ao diário no commit da fase.

#### T1c · a nova anatomia — **aprovada pelo dono e construída** *(16/12/2026)*

A invariante 12 diz que a anatomia do Gerar Imagem é **normativa**: cabeçalho → configuração → chave de inputs → prompt →
botão → custo e saldo → resultado, em **duas colunas** (§3 de [`nodes-geracao.md`](nodes-geracao.md), reordenada em
10/08/2026). A T1c a troca. **O dono aprovou em 16/12** («Aprovo, pode construir»), e ela foi construída no mesmo dia.

**Os dois blocos, Gerar Imagem e Gerar Vídeo, ficam com a mesma ordem**, numa coluna de **~400 px** (hoje 672):

| # | parte | o que fica nela | de onde vem hoje |
|---|---|---|---|
| 1 | **Cabeçalho** | ícone, nome, **selo de estado** no canto (Pronto · Gerando · Falta algo), Duplicar, lixeira com confirmação | igual, mais o selo |
| 2 | **Resultado** | a moldura quadrada (fica **maior**: ~376 px, hoje 304), com a animação da T1b | era a coluna da direita |
| 3 | **Recentes** | uma fileira de **5 caixinhas** (as que geram agora e as últimas prontas, com baixar) e «Ver todas», que abre a grade de 16 **dentro do bloco** | a grade de 16, sempre aberta |
| 4 | **Prompt** | caixa de **4 linhas** com Colar, Copiar, Ampliar e o contador; o `@` continua | 6 linhas, sem os botões |
| 5 | **Linha amarela** | **um lugar só** para o que vai acontecer de errado: prompt vazio com `@`, fila cheia, referência que falta, a última recusa | espalhada por quatro lugares |
| 6 | **Barra do motor** | botões pequenos: **modelo ▾ · qualidade · formato · quantidade** (imagem) ou **modelo ▾ · qualidade · duração · formato · som** (vídeo), e **Referências** (liga/desliga, com a contagem) | os seletores em pares |
| 7 | **Etiquetas** | o que entra no pedido, à vista: estilo, personagem, as miniaturas das referências (a faixa espelho); no vídeo, a imagem de partida e «de costas» | o alto da coluna e a faixa |
| 8 | **Botão com o preço** | «Gerar · 300 ⚡» e, embaixo, «4 × 75 = 300 ⚡ · Saldo 2.701 ⚡ · cerca de 40 s» | o botão e a linha de custo |
| 9 | **Ajustes ▾** | **abre dentro do bloco** e a tela enquadra o bloco inteiro: estilo e os ajustes dele, personagem, Visual, ajustes de cena (ângulo, luz, expressão), a ficha que rege o bloco; no vídeo, voz, cenário, enquadramento e Diretor | hoje tudo à vista |

**O que NÃO muda — continua invariante:**

- **O preço fala a verdade multiplicada antes do clique**, colado ao botão, lido do catálogo.
- **A chave de referências nasce desligada**, e desligada os inputs ficam ligados e visíveis (mudo ≠ ausente).
- **A faixa é espelho, nunca porta de entrada**: referência só entra por fio de um card.
- **Quantidade 1–4 são N pedidos independentes**, com débito e falha por imagem.
- **O pedido ao modelo é o mesmo, campo a campo.** A T1c muda onde as coisas ficam, não o que se pede — e é isso que a
  prova confere: o mesmo bloco, antes e depois, monta o mesmo pedido.
- **Escolha que muda o resultado não some quando os Ajustes fecham.** Fechado, o botão diz quantos estão em uso
  («Ajustes · 3»), e as etiquetas mostram o estilo e a personagem — a regra que os ajustes de cena já seguiam (§3).

**A diferença principal para a regra de 10/08:** lá, a configuração vinha no alto e o resultado à direita, para o preço
ficar a um centímetro do botão. Aqui o **resultado vem no alto** (é o que se olha), e o preço **continua no botão** — o
motivo de 10/08 continua cumprido; só a forma muda.

**Prova:** largura e altura de cada bloco antes e depois, em número; o pedido montado pelo mesmo bloco antes e depois,
comparado campo a campo, sem chegar ao provedor; e a tela.

#### T1e · as portas, conferidas no código *(16/12/2026)*

O mapa de portas acima era uma proposta «a conferir no código». Conferido, ele muda em três lugares, e a regra que
decide os três é a mesma do Prompt: **um fio desenhado onde não faz nada é uma promessa que o canvas quebra.**

**1 · O pedido continua idêntico.** A porta é **desenho**: o fio guardado no fluxo é o mesmo de hoje (sem nome de
porta, menos o «De costas», que já tinha), e o canvas põe cada fio na porta do tipo do card que o manda, como a T1b já
faz com o fio que corre. Então a ordem das referências continua sendo a ordem em que os fios foram ligados, e o
número «reference image 2» também. **A numeração pela porta fica de fora desta fase, de propósito:** ela mudaria o
texto que vai ao modelo em todo bloco que já existe, e por isso merece fase própria, com a prova de que só a numeração
mudou. Contado no banco em 16/12: 12 fios entram hoje nos dois blocos de geração, todos sem nome de porta.

**2 · Gerar Vídeo.** Imagem de partida, De costas e Texto foram conferidas na T1e. A E6 adicionou Movimento entre De costas e Texto. O produto chega ao Diretor pela imagem de partida. [Conexões atuais](../src/lib/canvas/ports.ts).

**3 · O card da personagem não tem porta.** A personagem entra pelo `@` no prompt (ou pela escolha em Ajustes, que
escreve o `@`), e a folha dela entra como imagem 1 sozinha. Ligar o card da personagem num bloco, hoje, desenha um fio
que não faz nada — e nenhum fluxo tem um (contado no banco). A porta **Personagem** recebe o **Input de Character
Sheet**, que já vira referência; o card da personagem é recusado com uma frase que diz onde ela entra.

**As portas, de cima para baixo:**

| bloco | porta | recebe |
|---|---|---|
| **Gerar Imagem** | Personagem | Input de Character Sheet |
| | Cena | a ficha de uma cena do Roteiro (rege o prompt, como hoje) |
| | Produto | Input de Produto |
| | Cenário | Input de Cenário |
| | Pose | Input de Pose/Ângulo |
| | Referência | Input de Imagem e Resultado |
| | Texto | Input de Prompt |
| **Gerar Vídeo** | Imagem de partida | Resultado e qualquer Input de imagem (o primeiro quadro — como hoje) |
| | De costas | Resultado e qualquer Input de imagem (a segunda imagem do Kling 3.0 — como hoje) |
| | Texto | Input de Prompt |

**O que cada porta faz na tela:**

- **Nome à vista** ao lado do buraquinho, dentro do bloco, e a **cor do tipo** no buraquinho e no fio.
- **Arrastando um card**, a porta que o aceita acende e as outras apagam.
- **Card na porta errada é recusado, com a frase:** *«Produto entra na porta Produto.»* — ou *«Este bloco não recebe a
  personagem: ela entra pelo @ no prompt.»* No vídeo, a troca entre partida e costas que o store já faz continua igual
  (uma imagem de costas vai para «De costas» onde for solta).
- **O «+» de cada porta vazia** cria o card **daquele tipo**, já ligado (o «+» da faixa de referências continua criando um
  Input de Imagem).
- **A linha amarela da consequência**, só onde a porta vazia muda o resultado e ninguém avisa ainda: no Gerar Imagem, sem
  personagem (nem `@`, nem ficha) — *«Sem personagem: se a cena tiver uma pessoa, o modelo inventa uma.»* As outras
  consequências já são ditas (o estilo que pede produto, a imagem de partida que falta).

**Prova, 0 ⚡:** os fios guardados antes e depois de ligar, iguais campo a campo; o pedido montado por um bloco igual nos
dois códigos; na tela, cada porta com nome e cor, a recusa com frase, o «+» que cria o card certo.

#### T1f · atalhos e downloads, conferidos no código *(16/12/2026)*

**A régua: a barra só lista gesto que existe.** Lida no código, a lista das capturas (botão direito, espaço + arrastar,
Ctrl Z, «?») tinha dois furos: **o canvas não tinha desfazer**, e **o botão direito não fazia nada**. Uma barra que
dissesse «Ctrl Z» seria a primeira mentira da tela. Então a T1f constrói os dois, e a barra nasce verdadeira.

**1 · A barra de atalhos**, no rodapé, no meio (o canto esquerdo é onde a barra lateral se abre; o direito é do minimapa
e do zoom): uma linha discreta — *arrastar o fundo · mover*, *roda · zoom*, *Ctrl Z · desfazer*, *botão direito ·
adicionar* — e um **«?»** que abre a lista inteira. A tecla **?** abre e fecha a lista; **Esc** fecha.

| na lista inteira | gesto |
|---|---|
| Mover a tela | arrastar o fundo *(«espaço + arrastar» ficou de fora: no teste de tela, o arrasto sobre um card moveu o card, não a tela)* |
| Aproximar e afastar | roda do mouse, ou pinça no trackpad |
| Selecionar vários | Shift + arrastar; Ctrl + clique |
| Apagar | Delete ou Backspace |
| Desfazer · Refazer | Ctrl Z · Ctrl Shift Z (ou Ctrl Y) |
| Colar uma imagem | Ctrl V |
| Adicionar um card ali | botão direito no fundo |
| Ver tudo | o botão de enquadrar, ao lado do zoom |

**2 · Ctrl Z, desfazer e refazer.** O que volta é **o canvas**: os cards, as posições, os fios, o que se escreveu nos
cards. Fora dele: a tela (zoom e posição da vista), a seleção e o que está no banco.
- **Um gesto, um passo.** Mudanças seguidas (um arrasto, uma palavra digitada) viram um passo só, fechado depois de meio
  segundo parado. Até 50 passos. **Trocar de fluxo zera** — desfazer nunca atravessa fluxos.
- **Dentro de um campo de texto, o Ctrl Z é o do campo** (desfaz letras), nunca o do canvas.
- **Desfazer nunca gasta.** Nenhum lote nem geração sai de dado do fluxo: o lote da Máquina vive no próprio bloco e só
  começa pelo clique (R2). Desfazer pode trazer de volta um bloco apagado, nunca o clique que ele recebeu.
- **Desfazer que tira fios conta como fio tirado pela pessoa** — a trava do grafo (04/09) continua valendo para o
  resto: só a gravação que perde fio **sem ninguém mandar** é recusada.
- **O que é contabilidade do bloco fica como está agora** (a lista dos vídeos que já viraram cartão, `placedResults`):
  desfazer que a voltasse faria o cartão de um vídeo nascer de novo.

**3 · O botão direito no fundo** abre «Adicionar aqui»: os seis Inputs da prateleira e os quatro blocos (Gerar Imagem,
Gerar Vídeo, Roteiro, Máquina), criados **no ponto do clique**, os mesmos que a barra lateral cria.

**4 · Baixar o que entrou e o que saiu.** Um botão **Baixar**, que aparece ao passar o mouse:
- **o que saiu:** a moldura do Gerar Imagem, cada caixinha pronta das Recentes, o vídeo da moldura e cada vídeo pronto da
  lista do Gerar Vídeo, e o cartão Resultado (que já tinha);
- **o que entrou:** a foto dos Inputs de Imagem, Pose, Cenário e Character Sheet, e cada foto do Produto;
- a faixa de referências do bloco, **não** — ela é espelho, e o card de onde a foto veio já tem o seu.
- **O nome do arquivo:** curto, sem acento, minúsculas e hífen (até 30 letras), tirado do nome da imagem, e **a extensão
  do que o arquivo é**. *Achado na leitura: hoje o «Baixar» do Resultado chama todo arquivo de `.png` — um vídeo
  inclusive.*
- O link continua assinado e de vida curta, e o banco só assina arquivo de quem pede.

**Prova, 0 ⚡:** fora do navegador, o desfazer (passos, junção do arrasto, refazer, a troca de fluxo, a trava dos fios, a
contabilidade preservada) e o nome do arquivo (acentos, tamanho, extensão por tipo); um mutante em cada. Na tela: a
barra e a lista, o Ctrl Z trazendo de volta um card apagado **com os fios**, o menu do botão direito criando o card no
ponto, e o link de cada «Baixar» com o nome e a extensão certos — lido no endereço, sem baixar nada.

#### T1g · O Gerar Vídeo refinado *(17/12/2026 — 🟡 pronto e provado a 0 ⚡; aberto só o primeiro vídeo com a proporção trocada)*

Pedido do dono depois de usar o bloco: *«tá muito pequenininho… estou tendo que dar muito zoom»*, o «Baixar» em três
lugares, e botões ocupando a altura do bloco. O que mudou, item a item:

- **Baixar em dois lugares, não três:** ficam o «⋮» do player e o «Baixar» que aparece no canto da moldura. Sai o da
  caixinha «5s · 315 ⚡ · levou…» — e a caixinha sai junto.
- **O tempo e o custo do último vídeo vão para o cabeçalho**, na mesma linha de «Pronto», sem mexer na altura dele:
  *«● Pronto · levou 2 min 24 s ⚡»*, e o raio diz *«Custou 315 Sparks»* ao pousar o ponteiro. A duração não se repete:
  está no player. As caixinhas ficam só para o que está **gerando** e para a **última falha**.
- **«Continuar deste vídeo» vira a saída do bloco**, na borda direita, do lado oposto das entradas: um botão redondo
  «»», o nome «Continuar» e um «?» que explica o que acontece. O gesto é o mesmo de antes (lê o último quadro, cria o
  card de imagem e o bloco seguinte já ligados, 0 ⚡). É clique, não fio: o que sai dali nasce pronto.
- **O texto entra por um card**, na porta amarela. O campo «Dizer algo a mais» sai do bloco — e continua à vista só no
  bloco que **já tinha** texto escrito nele (apagar em silêncio mudaria o próximo vídeo de alguém).
- **A configuração é uma barra de botões**, cada um com o valor em uso: **modelo** (abre uma janela com as três linhas,
  as 12 versões e o que cada uma vende — qualidades, durações, som, «a partir de N ⚡»), **proporção**, **qualidade** e
  **duração** (menus, com o preço de cada opção; a duração vira régua quando são muitas), a chave do **som** e, na mesma
  linha dela, o botão de **Ajustes**.
- **A proporção é livre em todo modelo.** As que o modelo tem viajam no pedido, como antes. As outras (9:16, 16:9, 1:1,
  3:4, 4:3) a casa cumpre **recortando a imagem de partida** no servidor, sem esticar e procurando manter o assunto — o
  modelo que segue a imagem entrega a proporção dela. O menu diz qual opção «recorta a imagem». O recorte fica gravado na
  geração (`structure.enquadramento`), e um recorte que falha é **recusa antes da tradução e do saldo**.
- **Ajustes abre numa janela**, com o mesmo conteúdo (estilo, movimentos, câmera). A biblioteca de estilos, que é outra
  janela, passa na frente enquanto está aberta.
- **Sob o botão de gerar não há mais resumo, «Custará» nem saldo:** o preço está no botão e o saldo, na barra de cima.
  Fica a estimativa de tempo.
- **«De costas»** só aparece quando há uma imagem ligada ali ou quando o modelo a usa. A imagem de **partida** vai para
  todo modelo; a de costas é uma **segunda** imagem, e só as duas rotas do Kling 3.0 têm onde recebê-la.
- **Letra maior:** as janelas e os menus são desenhados no tamanho da tela, não no zoom do canvas; no bloco, os textos
  subiram para 12 px.

**Peças novas:** `pop-menu.tsx` (o menu ancorado, a janela do bloco e a dica de ponteiro), `lib/video/framing.ts` (a
regra, pura) e `lib/video/reframe.ts` (o recorte, no servidor). **Sem migration, sem modelo novo, sem preço novo.**

**Prova, 0 ⚡** (`scratchpad/evidencias/t1g-video/`): fora do navegador, **21 de 21** — «Da imagem» sai igual a antes
nos 12 modelos (uma submissão, a imagem byte a byte); a proporção do próprio modelo muda **só** o campo dela (12 de 12);
a que o modelo não tem sai com a imagem recortada no tamanho certo, sem campo de proporção e pelo mesmo preço (41 de 41);
quando a imagem já está na proporção, vai inteira (8 de 8); proporção inexistente e imagem ilegível são recusadas sem ir
à fal. Quatro estragos de propósito ficaram vermelhos. Na tela (`localhost:5599`): o cabeçalho com o tempo e o custo, a
saída «Continuar» com a explicação, a janela dos 12 modelos, os três menus e a janela de Ajustes; uma proporção trocada e
desfeita; o fluxo terminou com o mesmo `md5`; 0 lançamentos e 0 gerações. O bloco mediu **707 px** de altura.

**Aberto (metade do dono, regra 8):** o primeiro vídeo de verdade com a proporção trocada — é o único ponto em que esta
etapa encosta no pedido pago. **Pior caso: o preço que o botão mostra, uma submissão** — o recorte não muda o preço nem
o número de submissões. *«Multi-shot», visto na referência, fica para depois (decisão do dono).*

#### T1h · O canvas se apresenta, e o Gerar Imagem no desenho do vídeo *(17/12/2026 — pronto, 0 ⚡)*

Pedido do dono ao ver a T1g em produção: ao recarregar, a tela voltava colada num bloco; um fluxo novo nascia em 100% e
o bloco de vídeo não cabia; o botão de enquadrar aproximava demais; o card de Produto e as portas estavam pequenos.

- **O zoom de abertura tem teto e piso** (`lib/canvas/comfort-view.ts`, `components/canvas/opening-view.tsx`). Ao
  abrir ou recarregar, o canvas mostra **o fluxo inteiro**, sem passar de **60%**. Fluxo vazio abre em 60%, para o
  primeiro bloco nascer inteiro na tela. O botão de enquadrar tem o mesmo teto.
- **Fluxo grande demais** (o que só caberia abaixo de **35%**, onde o texto não se lê): abre **onde a pessoa estava**,
  com o zoom trazido para entre 35% e 60%. O minimapa e o enquadrar continuam mostrando o todo.
- **As portas** cresceram (16 px) e **o nome aparece ao pousar o ponteiro** — com a explicação e o «+» que cria o card —
  e enquanto um fio é arrastado até ela. Em repouso, a borda mostra só as cores. A saída «Continuar» segue a mesma regra.
- **O card de Produto** passou de 256 para **320 px**, com a letra dois pontos maior.
- **O Gerar Imagem ganhou a barra do vídeo:** modelo (janela por fornecedor, com o preço de cada qualidade), formato e
  qualidade (menus), quantidade (− N× +) e Ajustes na mesma barra, abrindo numa **janela**. Sob o botão não há mais
  «Custará» nem saldo: o preço, já multiplicado pela quantidade, está no botão. A chave «Input Referências» tem o desenho
  da chave «Som».

**Prova, 0 ⚡** (`scratchpad/evidencias/t1h-zoom/`): a regra do zoom, 12 de 12 fora do navegador. Na tela: o fluxo
salvo em 145% reabriu em 36% com os 6 blocos na tela; o enquadrar parou em 36%; nome de porta só no ponteiro (0 visíveis
em repouso); a janela de modelos de imagem, os menus de formato e qualidade e a janela de Ajustes; 0 lançamentos, 0
gerações. **Não visto na tela:** o bloco nascendo num fluxo vazio (o fluxo de teste do dono não existia mais) e a chave
«Input» redesenhada, feita depois da prova.

#### T1i · O Gerar Imagem sem «Dizer algo a mais» *(17/12/2026 — publicada por ordem do dono, 0 ⚡)*

O texto da cena do Gerar Imagem entra só por um **card de Prompt**, como no Gerar Vídeo. A inteligência do motor não
muda: personagem, estilo, ajustes e referências são compilados do mesmo jeito, e a menção `@` vale venha do card ou do
seletor **Personagem** dos Ajustes (que a grava no campo do bloco, por trás).

- **A caixa do bloco só aparece** quando uma ficha do Roteiro rege o texto (travada, como antes) ou quando o bloco já
  tem texto além da menção — rotulada «Texto deste bloco», valendo até ser apagada.
- **As etiquetas** de estilo e personagem foram para a linha do botão Ajustes, com a letra maior.
- Sem caixa, a dica sob o motor diz onde a cena entra: o card de Prompt, na porta amarela.

**Prova:** tipos e lint verdes. **Não vista na tela** — o dono mandou publicar direto.

#### T1j · Menos repetição no Gerar Imagem, e o desenho padrão de escolher modelo *(18/12/2026 — 0 ⚡)*

Pedido do dono, depois de usar o bloco: *«evitar informação repetitiva… só o que realmente for necessário»*.

- **As etiquetas de estilo e personagem saíram do Gerar Imagem.** O que foi usado aparece no card de Resultado (o `@` e a
  versão no cabeçalho, o estilo na linha «Estilo»). O número ao lado de Ajustes continua dizendo quantos estão em uso.
- **A chave «Input "Referências"» subiu para a barra do motor**, antes de Ajustes, que fecha a barra — como no Gerar
  Vídeo. Embaixo fica só a faixa: **ligada, as imagens; desligada, só o «+»** (e a folha do `@`, que viaja de qualquer
  jeito). Desligada com imagens ligadas, o nome da chave diz «mudo», em amarelo: os cards e os fios continuam no canvas e o
  pedido grava `referencias_mudas` — **mudo ≠ ausente** segue valendo. A conta («3 de 6») e o «?» ficam na ponta da faixa.
- **A explicação das portas** virou uma caixa de largura fixa, no desenho da de «Continuar deste vídeo»: o nome (e o «+»)
  em cima, a frase embaixo, quebrando em linhas. Com o ponteiro na porta, **o bloco vem para a frente** dos vizinhos
  (`globals.css`), e a caixa é lida inteira — antes ela passava por trás de um card ou esticava por cima dele.
- **«Ler a foto» escolhe o modelo no desenho padrão:** um botão com o nome, que abre a janela por fornecedor, com o preço de
  cada um e o fornecedor sem chave apagado, dizendo por quê — a mesma janela do Gerar Imagem
  (`components/nodes/model-picker.tsx`). **Vira o padrão da casa:** bloco novo que escolhe modelo, proporção, qualidade,
  duração ou quantidade usa a barra de botões com janela e menus, nunca o `<select>` do navegador. Seguem no `<select>`
  antigo, para trocar quando forem mexidos: a Máquina e o editor da personagem.
- **A bússola do canvas** *(no mesmo dia, pedido do dono)*: a barra de atalhos do meio do rodapé, o zoom e o minimapa
  saíram da tela e moram atrás de **um botão só**, no canto de baixo à direita. Passar o mouse (ou clicar, ou o Tab) abre a
  fileira **para a esquerda**: aproximar, afastar, ver tudo, o mapa e o «?». O dono falou em engrenagem e deixou trocar
  por algo que represente melhor; ficou **uma bússola**, porque engrenagem diz «configurações» e o que mora ali é navegar.
  **O mapa é uma chave:** ligado, fica aberto acima da bússola até ser desligado, e a escolha fica no navegador (é
  preferência de tela, não dado do fluxo). **O «?»:** o mouse mostra os quatro gestos; o clique ou a tecla ? abre a lista
  inteira. «Desfeito» e «Refeito» seguem aparecendo no rodapé, só enquanto valem (`components/canvas/canvas-shortcuts.tsx`).
  **A assinatura «React Flow»**, que ficava sob o zoom e abria a página deles, saiu (a licença MIT permite).
  **Na tela:** fechada, só a bússola; aberta, a fileira para a esquerda (? · mapa · ver tudo · − · +); o mapa liga e
  desliga e a escolha fica guardada; uma dica por vez (achado da conferência: o nome do botão clicado ficava por cima
  da dica do «?» — agora o nome aparece só com o mouse em cima ou pelo Tab).
- **O fio que corre** *(no mesmo dia, pedido do dono, olhando o site do React Flow)*: o fio ligado é um **degradê** — forte
  no card de onde sai, suave onde toca o bloco — e por ele **caminha um pulso de luz** na cor do que carrega, do card até o
  bloco. Cada fio tem o seu tempo, para o canvas não piscar inteiro. Um anel que acendia a bolinha na chegada nasceu e
  **saiu no mesmo dia**: chamativo demais, nas palavras do dono. As **bolinhas de entrada** ficaram um pouco transparentes
  em repouso (as mesmas cores, menos fortes) e voltam inteiras quando um fio arrastado procura onde entrar. O fio do bloco
  gerando continua com o tracejado que corre (T1b), sem pulso; com «reduzir movimento» ligado no sistema, nada se mexe
  (`components/canvas/flow-edge.tsx`). **Na tela:** 4 fios, 4 pulsos, 4 degradês, 0 anéis, nenhum erro no console.
- **Onde o card nasce, e o «Reorganizar»** *(no mesmo dia, pedido do dono)*: um input clicado no Arsenal nasce **à
  esquerda** do Gerar Imagem mais perto do centro da tela (o Gerar Vídeo só quando não há um), na **ordem das portas**
  (personagem, produto, cenário, pose, referência, texto), e desce até achar espaço — **nunca um em cima do outro**. O
  resto nasce no centro da tela e desce do mesmo jeito. **Nasce solto:** ligar o fio continua sendo da pessoa. Arrastar
  do Arsenal e o botão direito seguem soltando onde ela escolheu. Na bússola, **«Reorganizar»** arruma o fluxo inteiro em
  colunas (inputs → bloco → o que vem depois), cada uma de cima para baixo na ordem das portas, e enquadra tudo — um
  passo só no Ctrl Z. A coluna de resultados (T1a) segue o bloco sozinha (`lib/canvas/arrange.ts`). **Prova fora do
  navegador:** 20 de 20, e o mutante sem a procura de espaço livre ficou vermelho (16 de 20). **Na tela** (Fluxo 3, o do
  print do dono): o Cenário clicado nasceu à esquerda do bloco, sem encavalar; o «Reorganizar» pôs produto, cenário e
  imagem na ordem das portas, alinhados ao topo do bloco e **encostados pela direita** (achado da conferência: os cards
  mais estreitos ficavam longe do bloco), tudo dentro da tela, nenhum erro no console. O card de teste saiu depois.
- **O Arsenal na ordem do uso** *(no mesmo dia)*: Personagens → **Blocos** → Inputs → Galeria → Fluxos — a primeira
  vontade é gerar. Os inputs na ordem das portas. Os ladrilhos ganharam peso: **bloco em cor cheia**, **input na cor da
  porta** onde entra (a mesma da bolinha e do fio), galeria e fluxos neutros e acesos — o bloco nasceu em roxo cheio e
  passou, no mesmo dia, a **roxo claro e transparente** com o ícone aceso («neon demais», disse o dono). As descrições não cortam mais com
  reticências: até duas linhas, com o trilho aberto um pouco mais largo; o Gerar Vídeo ganhou uma descrição de verdade.

**Prova, 0 ⚡:** tipos e lint verdes; a faixa e a chave renderizadas fora do navegador, 11 de 11 (ligada com `@` = 3
miniaturas, desligada = só a folha, sem `@` = nenhuma; «mudo» só com imagens; o modelo sem `<select>`), e um mutante
(mostrar as imagens com a chave desligada) acusado em vermelho, 9 de 11 (`scratchpad/harness/t1j/`). **Na tela**, em
`localhost`, com a aba pintada (0 de 29 nodes por medir): a barra `modelo > formato > qualidade > quantidade > chave >
Ajustes` nos 4 blocos, 0 etiquetas; ligada, 3 miniaturas e «3 de 6»; desligada, 1 (a folha) e «1 de 6»; a caixa da porta
com 154 × 54 px por cima do card de Produto, o bloco em z-index 2000; a janela «Modelo de leitura» com 4 fornecedores, 7
modelos e os mesmos preços do seletor antigo; o fluxo «Salvo» ao fim, nenhum clique pago
(`scratchpad/evidencias/t1j-enxuto/numeros-tela.md`). **No mesmo dia, a pedido do dono, a etiqueta do estilo saiu também do
Gerar Vídeo** — o componente das etiquetas (`TagRow`) deixou de existir; prova: tipos e lint verdes, nenhuma referência a ele
no código. Não vista na tela.

### T2 · Muse de imagem

Uma linha no catálogo, desligada, o adaptador de imagem da fal, e só então ligar. Na mesma leva, se o dono quiser, dois de
vídeo que já podem ser chamados: **Grok Imagine** (pela fal, sem chave nova; ≈ 525 ⚡ por 10 s com som) e **Gemini Omni 1.2
Flash** (pela chave do Google que já temos; até 15 s com som, ≈ 520 ⚡ por 10 s). O Veo 3.1 Lite segue o mais barato com som:
300 ⚡ por 8 s. **O Muse de vídeo entra no dia em que a Meta abrir a porta oficial.**

**Em 17/12/2026 o dono pôs o Muse em dúvida, e decidiu testar.** A dúvida dele: os créditos de graça (e os convites que
rendem mais) valem no aplicativo da Meta, não na API; pago, ele prefere Nano Banana e GPT, mais validados. A resposta:
pela fal o Muse custa **US$ 0,01 por imagem** — o argumento dele é o preço, e é isso que o teste mede. *«Vamos implementar
o muse então pra testar.»* Os dois de vídeo da mesma leva **não** entram agora.

#### T2 · conferida na página da fal e no código (17/12/2026)

| ponto | o que a fal diz | o que fazemos |
|---|---|---|
| **dois endereços** | `meta/muse-image/text-to-image` (só texto) e `meta/muse-image/edit` (1 a 10 imagens, aceita imagem embutida no pedido) | **uma linha no catálogo**, `meta/muse-image`; o adaptador escolhe o endereço pela presença de referência |
| **a chamada** | fila e chamada direta; `sync_mode` devolve a imagem na resposta, **sem guardar no histórico da fal** | chamada direta, com `sync_mode` — imagem cabe no pedido (invariante 1, exceção da imagem); **nenhuma nova tentativa** |
| **tamanho** | «resolução fixa, perto de 2,5 megapixels»; a proporção é livre, de 1:16 a 16:1 | o catálogo vende **um tamanho só, o 2K**, a **10 ⚡**; 1K e 4K ficam apagados, «indisponível» — sem mentir 4K |
| **formato** | webp por padrão; jpeg e png | pedimos **png**, o que a casa já grava |
| **quantidade** | até 10 por chamada | **uma por chamada**: quantidade 1–4 continua sendo N pedidos independentes |
| **referências** | até 10 | **até 6**, o mesmo teto do Nano Banana — a tela já sabe contar 6 |
| **preço** | US$ 0,01 por imagem | régua da casa: teto(0,01 × 550) = 6 centavos → teto(6 × 1,35 ÷ 5) × 5 = **10 ⚡**; o custo real grava 6 centavos |
| **cobrança** | — | **nenhuma função nova**: `record_generation` lê o preço do 2K no catálogo, como lê o do Nano Banana |

**A ordem, e o porquê dela.** Onde há dinheiro, a regra 8 manda a etapa ficar **aberta e sem commit** até a prova do
dono; e a memória de 14/12 manda ligar o modelo **só depois** do código publicado. As duas cabem juntas assim:

1. o adaptador e a prova por dentro, **0 ⚡** (rede falsa: o pedido certo para cada endereço, a resposta lida, a recusa e
   o erro de conta traduzidos, nenhuma segunda chamada);
2. a migration que **insere** a linha (nada existente é reescrito), pelo ritual do `db:push`. **Nesse intervalo o site
   publicado mostra o Muse apagado**, no grupo da fal — o mesmo estado em que mostra hoje o GPT Image 2, que tem linha e
   não tem adaptador;
3. **a primeira imagem é do dono**, em `localhost:5599` — **pior caso escrito: 1 imagem = 10 ⚡ (US$ 0,01); com a
   quantidade em 4, 40 ⚡ (US$ 0,04)**, e o portão mostra N × 10 antes do clique;
4. só então o commit e o push, e o Muse sai do apagado no site.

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
- **O desenho de 25/12/2026, aprovado pelo dono** ([`plano-tiktok-contas.md`](plano-tiktok-contas.md) §13): a conta é da **pessoa**
  e cada projeto escolhe a sua; «Publicar» é um botão no vídeo pronto, não um bloco; publicar direto, sem rascunho.
- **O que já existe (T4a, C3, 26/12/2026):** o botão «Publicar no TikTok» no Resultado de vídeo, só para a conta dona e só como privado.
  Fora dela: post público, agenda, música, legenda pela IA, hashtags sugeridas, produto e o painel no Estúdio e na Galeria.
- **T4b · Agendar, depois da C3 e com plano próprio antes do código.** A escolha «agora» ou «agendar» na janela, e uma **Agenda** do
  projeto com o que está marcado, o que saiu e o que não saiu, com o motivo, «Mudar horário» e «Cancelar». Funciona com o
  computador desligado. O plano tem de responder: quem acorda na hora, o que acontece se a autorização vencer antes, como
  nunca publicar duas vezes, e se as exigências de tela do TikTok aceitam post marcado (não conferido).
- A música vem da biblioteca **comercial** do TikTok, que é a permitida para quem vende — não é o catálogo inteiro do
  aplicativo.

### T5 · Produtos em alta

A aba com filtro por categoria, preço e comissão, e «Criar vídeo» já preenchido com foto, nome, preço e link. **A fonte
oficial primeiro.** A paga só entra com a autorização por escrito, atrás do mesmo adaptador. Desde 29/12/2026 a fonte oficial é a **busca de produtos do
afiliado, ordenada por unidades vendidas**, que não pede loja nem segundo app (T0, a releitura). O pacote *Bestsellers* fica para depois.

### T6 · Produto no post e vendas

A janela Publicar ganha o campo **Produto do vídeo**, opcional, com a **vitrine** da conta escolhida; uma tela mostra vendas e
comissões, a receber e recebidas; e o celular avisa a venda nova.

**O card de Produto do canvas não muda** (correção do dono, 25/12/2026): ele recebe uma foto, enviada ou colada, e serve para
gerar. O produto da loja se escolhe **só na hora de publicar**, e não vem pelo fio. **Provar cedo se o Brasil
aceita post com produto**, com uma conta autorizada no TikTok Shop, antes de construir a T6. Se não aceitar, o caminho a estudar é o
rascunho, com o produto posto à mão no aplicativo.

**Ideia opcional, a confirmar (dono, 25/12/2026):** um atalho «trazer da loja» no card de Produto, que copiaria as fotos do anúncio
para o card. As fotos enviadas à mão continuam sendo o caminho principal, porque vestir a personagem pede frente, costas e lado. O
teste com a loja responde duas perguntas: se o TikTok Shop entrega as fotos do produto no Brasil, e se elas dizem que lado mostram.
Trazer as fotos não escolhe o produto do post: isso continua na janela Publicar.

### T7 · Volume

Ganchos × corpos × chamadas montados a 0 ⚡, com aviso quando duas peças ficam parecidas; a dança copiada (E6, preço por modelo e trecho de 4 a 30 s); e recriar, com o nosso produto e a nossa personagem, a estrutura de um vídeo que vende.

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
| 3 | **A invariante 12** muda na T1 | ✅ **decidido em 16/12**: o resultado sai do bloco para o canvas, e os ajustes abrem no próprio bloco (§4, T1) |
| 4 | **Onde moram as autorizações das contas.** São muitas, e não cabem em variável de ambiente | ✅ **decidido pelo dono em 24/12/2026:** cifradas pelo nosso servidor, com a chave na Vercel ([`plano-tiktok-contas.md`](plano-tiktok-contas.md) §7; antes, a recomendação era o Vault do Supabase) — uma exceção às regras de Segurança, **registrada antes da primeira conta** |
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
