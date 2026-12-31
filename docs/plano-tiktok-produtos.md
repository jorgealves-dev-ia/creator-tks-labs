# Plano · Os produtos do TikTok Shop dentro do TKS

> **Status: ✅ P0 fechada em 29/12/2026: o dono viu as telas, escolheu a janela no meio e liberou a construção (§7). ✅ A sonda respondeu SIM em 30/12/2026: a busca devolve produtos do Brasil para a conta dele (§8). ✅ P1 fechada em 30/12/2026: no ar, com a conta ligada e um produto de verdade usado pelo dono (§10).** ✅ Colar e soltar a foto no card de Produto, a parte que não depende do TikTok, foi provado na tela em 30/12/2026 (§3). É a T5 do [plano da loja](plano-tiktok-shop.md), puxada
> depois que uma conta brasileira autorizou o app. Tudo aqui é 0 ⚡: buscar produto não gera nem cobra nada.

**O que a pessoa ganha:** escolher no TKS um produto da loja, pelos mais vendidos ou pela comissão, e sair com o card de Produto pronto para gerar e vender.

**A régua do dono (29/12/2026):** *«Nosso objetivo é vender.»* Poucos cliques da escolha do produto até o envio ao TikTok, e nenhuma etapa na tela por
causa de regra de terceiro (§2).

## 1. O que está provado, e o que não está

| | situação |
|---|---|
| Afiliado do Brasil consegue autorizar o app | ✅ **29/12/2026, com uma conta do dono:** a tela mostrou os acessos e respondeu «Authorization successful» |
| O TikTok volta para o nosso endereço | ✅ voltou. O TKS respondeu `unauthenticated`: a rota não existe, e o proxy barra `/api/` de quem não está logado |
| A busca devolve produtos do Brasil para essa conta | ✅ **30/12/2026, pela sonda (§8):** 80 de 80 do Brasil, numa conta que **só compartilha link** e ainda não posta vídeo com produto |
| Ligar, buscar e usar um produto pelo site | ✅ **30/12/2026, pelo dono**, com a loja de verdade (§10) |
| Uma conta com a afiliação completa, a que posta vídeo com produto | **ainda não existe.** O dono tem uma «quase pronta» (29/12/2026). O post com produto (T6) e a prova da linha de baixo esperam por ela |
| No aplicativo do TikTok, dá para prender o produto a um rascunho mandado pelo TKS | **não provado.** O portal da loja não fala desse rascunho. Só se confere no celular, numa conta com a afiliação completa, sem publicar |
| Como revogar o acesso pelo nosso lado | **não existe chamada** (páginas «Creator Deauthorization» e «Webhooks Overview», lidas em 29/12/2026). Desligar é o TKS apagar as chaves dele; a pessoa tira o acesso no TikTok, e o TikTok avisa o app (§2) |
| Gerar o link de afiliado do produto, o que serve à conta que só compartilha link | **não dá neste app.** A chamada existe e vale para o Brasil («Generate General Sharing Links», lida em 29/12/2026), mas o acesso que ela pede, `creator.affiliate.share_link.read`, não está entre os 40 que o painel oferece ao nosso app: conferido em 29/12/2026, à noite, com o sim do dono para ligar. O assistente do portal diz que a categoria do app («Shoppable Content») não é elegível, e que no Brasil o acesso existe em outras categorias de app personalizado («Colaborações do criador», «Vendedor do TikTok Shop» e «Agência do TikTok Shop»). É a palavra do assistente, sem outra fonte |
| O link curto do aplicativo leva ao produto | ✅ **29/12/2026, com um link do dono:** `vt.tiktok.com/<código>/` responde `301`, num salto só, para `www.tiktok.com/view/product/<19 algarismos>`. O código tem letras, algarismos e hífen. Provado em 30/12/2026: esse número é o `id` que a busca usa (§8) |

## 2. A foto do anúncio vai para a geração

**Decisão do dono (29/12/2026):** a foto do anúncio entra direto no card de Produto e vai à geração. O afiliado não tem o produto nem foto própria dele.
A proposta anterior, de pedir a foto da pessoa, foi descartada. Ele pediu para perguntar antes ao TikTok; o que se achou:

| a pergunta | a resposta | de onde |
|---|---|---|
| O app pode usar IA generativa com o que vem da loja? | **Sim, com condições** | [Política de segurança e dados dos parceiros, §4.7](https://partner.tiktokshop.com/docv2/page/13nwjzub), em vigor desde **20/12/2026** |
| O criador pode usar a foto do vendedor? | **Sim, para divulgar o produto.** O vendedor licencia os materiais dele aos criadores, com direito de modificar, criar obra derivada e sublicenciar | [Termos do vendedor, Brasil, §8](https://seller-br.tiktok.com/university/essay?knowledge_id=3268441302615809&lang=en) |
| E do lado do criador? | A licença é **limitada ao necessário** para esse serviço | [Termos do criador, Brasil](https://seller-br.tiktok.com/university/essay?knowledge_id=3275818982590224) |
| Vídeo feito com IA pode vender no Brasil? | **Sim**, inclusive com ferramenta de terceiros. Tem de avisar que é IA, e o produto tem de aparecer **igual ao do anúncio** | [Regra de conteúdo com IA](https://seller-br.tiktok.com/university/essay?knowledge_id=2324329879832321), atualizada em 17/12/2026 |
| Precisa de aprovação do TikTok só por usar IA? | O assistente do portal **não achou regra que exija**. Disse que a autorização do criador, sozinha, não basta: é preciso ter o direito sobre a foto | Assistente do parceiro, 29/12/2026. É resposta de máquina, não parecer do TikTok |

Juntar as quatro primeiras linhas e concluir que pode é **leitura nossa**. Nenhuma pessoa do TikTok confirmou o caso por escrito.

**Como o TKS cumpre: do jeito mais simples, sem travar a tela** (decisão do dono, 29/12/2026, à noite). As regras são do TikTok e das lojas, e se seguem;
o que elas não ganham é etapa nova no TKS.

| o que a regra pede | como fica no TKS |
|---|---|
| Transparência com a pessoa (§5.1 e §5.4) | **Uma frase** em `/privacidade` e nos Termos, que a pessoa já aceita ao entrar: a foto e os dados do produto escolhido passam pelo fornecedor de IA que gera a imagem ou o vídeo. **Sem caixinha de aceite** ao ligar a conta |
| O fornecedor de IA não treina com a foto (§4.7) | A promessa da fal em contrato ([termos da API, §2.4](https://fal.ai/legal/api-services)) **basta**. Sem conferência modelo por modelo |
| Só o necessário, com a origem marcada (§4.6) | O card guarda de qual anúncio veio a foto. É o mesmo dado que a T6 usa para prender o produto ao post |
| Apagar quando a pessoa desliga (§18) | «Desligar» apaga a autorização e o que veio da conta, como já é nas contas de publicar |
| Aviso de IA no vídeo | Já sai marcado na janela de publicar |
| Produto igual ao do anúncio | É o objetivo de quem vende, não regra de tela: nenhum lembrete e nenhuma conferência de estilo |

**Fora do plano, por decisão do dono:** o aceite ao ligar a conta, o aviso prévio ao TikTok e a conferência dos modelos da fal um por um. Se o TikTok
notificar ou perguntar, o dono responde na hora, e o plano muda ali.

**Registrado, para ninguém redescobrir:**

- A resposta de 16/12 no questionário (dado de loja não vai a fornecedor de IA) deixa de valer para a foto e os dados do produto escolhido quando a P2
  entrar no ar. A política pede aviso de mudança relevante em até 30 dias (§3.5). Autorizações, chaves, pedidos e vendas continuam sem ir.
- A promessa da fal não cobre os modelos marcados «Pending Enterprise Ready», e, no modelo que roda na API de outra empresa, o conteúdo vai para ela (§2.3).
- O prazo para avisar o TikTok Shop de um incidente é de **24 horas** (§16.1), e a página `/seguranca` diz 72. Corrigir junto com a frase da Privacidade.
- Chave de acesso sem nenhuma chamada em **90 dias** pode ser apagada (§3.4), e acesso que o app não usa deve ser desligado (§3.3). Os de promoção em
  live foram ligados a pedido do dono e ainda não têm uso previsto.
- **O TikTok Shop não oferece chamada para o app cortar a autorização do criador** (páginas «Creator Deauthorization» e «Webhooks Overview», lidas
  em 29/12/2026). «Desligar», para a conta de afiliado, é o TKS apagar as chaves dele; quem tira o acesso no TikTok é a pessoa. O TikTok avisa o
  app quando ela corta (aviso tipo 20) e exige que o app ofereça um desligar fácil. Antes de a P1 ir ao ar: ajustar a frase «revogamos os tokens
  de acesso na hora», do item 8 de `/seguranca` (`src/lib/site/legal.ts`), que hoje fala de loja; pôr na Privacidade que os produtos salvos ficam
  até a pessoa desligar a conta no TKS; e ligar o aviso 20 no painel do app, clique do dono.
- **Os textos públicos da P1 estão escritos** (30/12/2026), numa cópia, conferidos frase a frase contra o código por duas pessoas da equipe: Privacidade,
  Segurança e Termos. Entram no mesmo commit do código, com o ok do dono. Trazem as **24 horas** acima, a conta de afiliado, a foto que vai ao
  fornecedor de IA e a diferença entre desligar aqui (apaga tudo) e tirar o acesso no TikTok (apaga só as chaves).
- **«Apagados na hora» vale para o banco em uso.** O projeto está no plano gratuito do Supabase, e a cópia automática diária é só dos planos pagos: 7 dias
  no Pro ([documentação](https://supabase.com/docs/guides/platform/backups), lida em 30/12/2026). **No dia em que o plano mudar, a Privacidade ganha uma
  frase sobre esse prazo.** Não foi conferido no painel.

## 3. O que o dono pediu para a tela (29/12/2026)

- **Poucos cliques.** Escolher o produto e mandar ao TikTok com o mínimo de toques. É a régua do desenho.
- **Ligar uma vez só.** Ao ligar a conta do TikTok, o TKS já deveria saber se ela é de afiliado. Do lado do TikTok são dois apps e duas autorizações
  (§5): o desenho tem de fazer as duas parecerem um passo só.
- **Onde a galeria abre** é a pergunta da P0. Pode haver uma infinidade de produtos. A janela de publicar já tem a chave «Este vídeo divulga uma marca,
  produto ou serviço», e ele quer rever essa janela.
- **Filtros:** mais vendidos, maior comissão, favoritos, mais bem avaliados, loja mais bem avaliada.
- **Favoritos do TikTok:** trazer o que ele favoritou no aplicativo, se o TikTok deixar.
- **Colar a foto, e dentro do card de Produto** (29/12, à noite). Quem copia a imagem de um produto não precisa ligar conta nenhuma. Hoje o Ctrl+V
  só funciona no canvas e sempre cria um card de Imagem solto; no card de Produto a foto só entra pela janela de fotos. Ele quer colar direto no
  card, lembrando que lá há Frente, Costas, Lado e outras fotos, e quer ver as três entradas juntas: colar, enviar do computador e puxar da loja.
  ✅ **Colar e soltar no card: feito e provado na tela em 30/12/2026.** As regras estão em [`nodes-geracao.md`](nodes-geracao.md) §3.1.
- **Depois vêm as músicas em alta:** a janela de Produtos serve de molde.

**O que a busca do TikTok oferece** (página «Search Open Collaboration Products» do portal de parceiros, lida em 29/12/2026):

| pedido | situação |
|---|---|
| Mais vendidos | ✅ ordem por unidades vendidas |
| Maior comissão | ✅ ordem pela taxa, que é o padrão da busca, e pelo valor da comissão |
| Preço | ✅ ordem e faixa de preço |
| Faixa de comissão, categoria, palavras do título | ✅ filtros |
| Avaliação do produto ou da loja | **não vem.** A tabela de campos da resposta, lida inteira, não traz avaliação do produto nem da loja, na busca nem na vitrine |
| Favoritos do aplicativo | entre os acessos de criador que o portal oferece, nenhum lê favoritos. O que existe é a **vitrine** (ler, pôr, tirar, pôr no topo) e a busca **pelo número do produto**, que abre o caminho de colar o link de um produto visto no aplicativo. Conferir na P0 |
| Página | até 20 produtos por vez, com «próxima página» |

**Ponto de partida levado à equipe** (sugestão do chat do aplicativo; a equipe pode derrubar):

1. O produto se escolhe **no começo**, no card de Produto: «Buscar na loja» abre a janela de Produtos por cima do canvas, e um toque no produto preenche
   o card com a foto e o nome. Dois toques. **A descrição não vem da busca** (tabela de campos da resposta, lida inteira em 29/12/2026): ela
   continua saindo do «Ler a foto» ou do que a pessoa escrever.
2. O produto **viaja com o fluxo** até a janela de publicar, que já abre com ele preso ao vídeo. Nenhum toque a mais.
3. Na janela de publicar, «Escolher produto» abre a mesma janela, para o vídeo que não nasceu de um produto da loja.
4. Três abas: **Buscar · Minha vitrine · Salvos**. «Salvos» é uma estrela do próprio TKS, no lugar dos favoritos do aplicativo. E **colar o link**
   de um produto no card traz o produto, sem passar pela busca.
5. **Uma ligação só:** «Ligar conta do TikTok» emenda a autorização de publicar com a da loja, e a conta passa a mostrar se é de afiliado.
   **Proposta da equipe (29/12, 22:27; decisão do dono, junto do ok da P1a):** deixar a emenda para depois da resposta da auditoria, porque ela
   mudaria a jornada de ligar a conta que aparece no vídeo avaliado. Até lá, «Ligar conta de afiliado» é um toque à parte: nada muda para a
   conta já ligada, e uma conta nova ganha um toque.
6. **As três entradas dão no mesmo card, e se somam.** A foto colada cai **onde o mouse está**: em cima de Frente, Costas ou Lado, vai para esse
   lugar; no resto do card, ou com o card marcado, entra em «Outras fotos», sem lado, com os três botões para marcar; no canvas vazio, cria o card
   de Imagem, como hoje. Enviar do computador fica como está. Da loja vem uma foto na busca (`main_image_url`) e mais de uma na vitrine
   (`main_images[]`, com largura e altura; páginas «Search Open Collaboration Products» e «Get Showcase Products», lidas em 29/12/2026): colar e
   enviar completam as costas e o lado. O card guarda até 5 fotos.

**O que a equipe já mudou no ponto de partida** (recado do Maestro, 29/12/2026, 22:01; o desenho ainda não foi mostrado ao dono):

- **Na primeira entrega (P1 e P2) a janela de publicar não muda.** O bloco do produto sai dela e volta com a T6. A tela que aparece no vídeo da
  auditoria fica intacta, e a prova do rascunho com produto deixa de segurar a primeira entrega. Os itens 2 e 3 acima passam a valer só na T6.
- **Da loja entra uma foto só no card**, também quando o produto vem da vitrine: cada foto ocupa uma das 6 vagas de referência do Gerar Imagem
  (`maxReferences`, em `src/lib/generation/presets.ts`), e três fotos mais personagem, cenário e pose não deixariam nenhuma.

## 4. As fases

| fase | o que entrega | prova |
|---|---|---|
| **P0** · desenho | a jornada inteira (ligar, janela de Produtos, card, publicar), no computador e no celular, com os toques contados; e o caminho dos dados com a blindagem: assinatura das chamadas, limites e revogação | o dono vê as telas antes do código |
| ✅ **P1** · ligar e buscar (30/12/2026, §10) | ligar e desligar a conta de afiliado, e a janela **Produtos**: busca por palavra, as ordens e os filtros do §3; foto, nome, preço, comissão, vendidos, loja e link | em memória e na tela, contra uma loja de mentira; depois, a conta do dono |
| **P2** · no fluxo | produtos salvos, colar o link do aplicativo, a aba Minha vitrine e mais filtros. Preencher o card com a **foto e o nome do anúncio** (§2) e lembrar qual produto da loja é já veio na P1 | na tela; a primeira geração paga é clique do dono |
| **P3** · vitrine | ver, pôr e tirar produto da vitrine | na tela; mudar a vitrine de verdade é clique do dono |
| **P4** · ganhos | pedidos, comissão estimada e recebida | só leitura, com a conta do dono |

O produto preso ao vídeo postado é a **T6**, em plano próprio; o desenho da P0 já reserva o lugar dele. O código de cada fase pede um ok novo antes de ir ao ar.

**A janela de publicar aparece no vídeo que o TikTok avalia na auditoria** (pedida em 29/12/2026). O que mudar nela vai ao ar depois da resposta, ou
como acréscimo que não tire nada do que o vídeo mostra.

## 5. O que a P1 toca

- **Reaproveita** de `src/lib/social/`: a cifra dos tokens, o cookie da volta do login, o limite de tentativas e a renovação com trava.
- **Conta separada da de publicar.** São dois apps e duas autorizações: a mesma pessoa pode publicar numa conta e ser afiliada com outra. A proposta é
  tabela própria, para a publicação nunca enxergar uma conta da loja. ⚠️ Tem migration, com o ritual inteiro.
- **Rota nova:** `/api/auth/tiktok-shop/callback`, já cadastrada no portal. A troca do código usa `grant_type=authorized_code`, vale 30 minutos e só acontece no servidor.
- **O acesso dura 7 dias** por padrão e se renova; conferir `user_type` 1 (criador) e quais acessos a pessoa deixou ligados.
- **Nada da busca é guardado:** o resultado vive na tela. Só o produto escolhido, na P2, guarda o número, o nome e as fotos usadas.
- **As fotos (decidido no desenho):** na lista, vão direto do TikTok para o navegador da pessoa; a do produto escolhido é copiada pelo nosso
  servidor para a galeria dela, uma por produto, só de endereços do TikTok numa lista fechada.
- **Tabelas e rotas novas** (desenho da equipe): na P1a, duas tabelas (a conta de afiliado e os tokens dela) e duas rotas (a volta da
  autorização e a do aviso de corte); a tabela dos produtos escolhidos ou salvos nasce na P2, com migration própria. ✅ **O dono autorizou em 30/12/2026** a segunda tabela com token
  no banco, `affiliate_account_tokens`, com as condições da primeira: cifrada pelo nosso servidor, a chave fora do banco, e nada para a pessoa logada. A
  regra 1 de Segurança do `CLAUDE.md` já diz isso. A migration `20261230130000` foi aplicada no mesmo dia, com o ok do dono, depois dos testes e de uma cópia dos dados; 55 de 55 travas.
- **Só a conta dona** no começo. O app aceita até 25 pessoas; mais que isso pede análise do TikTok.
- **Antes de ir ao ar:** conferir, com um segredo de mentira numa versão de prévia, o que o painel da hospedagem guarda das chamadas de saída.
  No projeto, nada grava endereço de saída: sem `logging.fetches`, sem arquivo de instrumentação e sem pacote de rastreio (conferido em
  29/12/2026). A documentação da Vercel («Observability Insights», «Query Reference» e a nota «Query data on external API requests», lidas em
  29/12/2026) diz que o painel guarda o nome do servidor chamado e, no plano com detalhe, uma aba «Endpoints»; não diz se os parâmetros do
  endereço aparecem. ✅ **Medido em 30/12/2026**, num projeto separado e só com valores inventados: o segredo e o código que saem no endereço **não
  aparecem** em nenhum registro que o plano gratuito mostra; o servidor e o caminho aparecem. Rastros desligados. O detalhe das chamadas externas é
  travado no plano gratuito e não foi visto. No mesmo dia, o acesso que vai no cabeçalho da busca também não apareceu.
- **A Privacidade muda antes de ir ao ar**, para dizer o que se lê da conta de afiliado e a frase do §2.

## 6. Do dono

1. ✅ A foto da geração é a do anúncio, e as regras se cumprem sem etapa nova na tela (29/12/2026, §2).
2. Ver o desenho da P0 e escolher o formato, antes de qualquer código.
3. ✅ Pôs na Vercel, em 30/12, `TIKTOK_SHOP_APP_KEY` e `TIKTOK_SHOP_APP_SECRET`. O valor nunca passa pelo chat.
4. ✅ Ligou a conta de afiliado pelo botão do TKS em 30/12, às 23:10 (§10).
5. ✅ Trouxe em 29/12, à noite, um link de produto compartilhado pelo aplicativo (§1). Pelo navegador, ele acha que os produtos do TikTok Shop
   nem aparecem no Brasil.
6. Quando existir a conta com a afiliação completa: mandar um rascunho pelo TKS e ver, no celular, se o TikTok deixa prender o produto antes de
   publicar. Sem publicar.
7. ✅ Respondeu às duas perguntas do desenho e deu o ok da construção em 29/12, à noite (§7).
8. ✅ Decidiu em 30/12: o acesso da conta de afiliado fica no banco, cifrado, numa segunda tabela (§5). O 9º acesso ele aprovou em 29/12, mas o painel não o
   oferece ao nosso app (§1).
9. No painel do app da loja: ligar o aviso de corte de acesso (tipo 20) com o endereço do TKS. As duas condições se cumpriram em 30/12: o site recusa aviso sem
   assinatura e os registros estão limpos. **Falta o sim dele.**
10. ✅ Rodou a sonda em 30/12, 08:41 (§8). Como era: uns minutos, no PowerShell dele. Ele digita a chave e o segredo do app da loja,
    autoriza com a conta de afiliado e cola o endereço da volta. 0 ⚡, nada publicado.

## 7. O desenho da P0 e o que o portal diz (29/12/2026)

**Onde está.** O desenho é da equipe e fica fora do repositório, em `scratchpad/trabalho/produtos-tiktok/`: `desenho.md` (a jornada, os estados e os
toques), `dados.md` (o caminho dos dados e a blindagem), `parecer-prumo.md` e `parecer-app.md` (as revisões), `telas.html` e `capturas/` (62 telas, em
1440 e 390 px). As nove páginas do portal de parceiros lidas nesse dia estão resumidas em `fontes/p1` a `p9`, cada uma com o endereço da página.
Tudo com produtos, lojas e contas inventados. Nada foi testado em aparelho nem contra o TikTok de verdade.

**A jornada desenhada:** ligar o TikTok uma vez (a de publicar e a de afiliado em seguida) · no card de Produto vazio, «Buscar produto», ou no
Arsenal, «Produtos do TikTok» · «Usar produto» fecha a janela e deixa o card com a foto e o nome · gerar e publicar como hoje. Do canvas vazio até
mandar o rascunho: 5 toques no computador e 7 no celular, sem contar os de gerar.

**As respostas do dono** (29/12, à noite, depois de ver 6 telas):

1. **A lista abre numa janela no meio.** Era a recomendação da equipe: 5 produtos por linha, o mesmo desenho no celular. O painel ao lado ficou
   de fora.
2. **O bloco «Criar um vídeo» não nasce ligado ao produto.** A equipe propunha ligá-lo ao escolher o produto pelo Arsenal, num modelo que aceita a
   foto (Kling 4.0 Flash, 420 ⚡ por 6 s em 720p, contra os 225 ⚡ do Veo 3.1 Lite com que o bloco nasce; preços conferidos no banco em 29/12). Ele
   aprovou pelo botão e corrigiu em seguida: *«o input de produto não necessariamente ele vai diretamente no vídeo»*. O caminho dele é Produto →
   Gerar Imagem (a influencer com o produto) → vídeo a partir dessa imagem. *«Como não são todos os modelos que aceitam, então deixa no clean por
   enquanto. Mas tem que ter todos os modelos lá disponíveis.»* O bloco já lista os modelos de vídeo do catálogo, e o que não serve à montagem do
   momento aparece indisponível, com o motivo (`clip-generator-node.tsx`, conferido em 29/12).
3. **O acesso do link de afiliado:** ele aprovou ligar; o painel não o oferece ao nosso app (§1).
4. **«Pode construir»:** fazer e testar, 0 ⚡. Nada vai ao site nem ao banco de produção sem ok novo.

Fica como proposta para a P2, sem decisão: «Usar produto» pelo Arsenal deixar o card já ligado a um Gerar Imagem, que é o caminho dele.

**O que as páginas do portal dizem** (todas lidas em 29/12/2026, com a região e o mercado em Brasil no rodapé quando a página oferece):

- **Busca** («Search Open Collaboration Products»): número, nome, **uma** foto, link, nome da loja, estoque, vendidos, preço e comissão. Até 20 por
  página. Sem descrição e sem avaliação. A categoria só filtra no primeiro nível, e não há lista pronta.
- **Por número** («Get Open Collaboration Product List By Product Ids»): até 50 por chamada, só produto de colaboração aberta. **Não há busca por
  link.** O número aparece no link comprido (`shop.tiktok.com/view/product/<número>`); o link curto do aplicativo não é citado em página nenhuma (um link de verdade mostrou o caminho: §1).
- **Perfil** («Get Creator Profile»): traz o @ e uma lista de permissões. Não há campo «é afiliada», nem um que diga se a conta posta vídeo com
  produto. Os identificadores valem para um app só: casar a conta de afiliado com a de publicar só pelo @.
- **Post com produto** («Post Shoppable Video» e o guia do vídeo de venda): sai pelo app da loja, na conta do criador que autorizou. Publica direto:
  **não há rascunho nem escolha de quem vê.** Um produto por vídeo, e ele precisa estar na vitrine. Há conferência do vídeo antes e cota por dia.
- **Vitrine** (ver, pôr, tirar, pôr no topo): várias fotos por produto, até 2.000 produtos, e só entra produto que tem colaboração.
- **Autorização:** o `state` é obrigatório e volta com o código; o código vale 30 minutos e uma vez; o acesso dura 7 dias e se renova; a pessoa pode
  conceder só parte dos acessos. **Cada app tem um endereço de retorno só.**
- **Assinatura e limites:** as chamadas são assinadas com o segredo do app; não há número de limite publicado.
- **Corte de acesso:** não há chamada para o app revogar; o TikTok avisa quando a pessoa tira o acesso (aviso tipo 20), e exige um desligar fácil.
- **Link de afiliado:** ver §1.

**Continua sem prova** (os três primeiros itens daqui, a busca do Brasil, o número do link e o @, foram respondidos pela sonda, §8): se o
post com produto sai público · o rascunho aceitar produto no aplicativo.

**Ordem de construção** (equipe, 29/12, 22:36), cada passo com ok novo do dono para ir ao ar: a sonda e, em paralelo, colar e soltar a foto no card
de Produto (§3), que não depende do TikTok · P1a (ligar, desligar e situação da conta; tem migration) · P1b (a busca, a janela, a renovação do
acesso e o aviso de corte) · P2 (escolher, trocar, copiar a foto, Salvos, colar link) · P3 e T6 juntas (vitrine e post com produto). **A P1a e a
P1b só começam com o resultado da sonda, e vão ao ar juntas.** A P2b (copiar o link de afiliado) saiu: o acesso não existe para o nosso app (§1).

**O tamanho da P1a** (estimativa da equipe, 29/12): caiu de perto de 1.900 linhas para umas 1.100, com os cortes das 22:27, só no papel: a
tabela de produtos vai para a P2; a renovação do acesso e o aviso de corte vão para a P1b; «pede login de novo» passa a ser a conta sem
token guardado; a trava entra na das contas do TikTok; e a rede, a porta e as frases de volta de hoje são reaproveitadas.

**A sonda, antes da P1a** (proposta do chat, aceita pela equipe em 29/12, 22:32, e coberta pelo «pode construir» do dono): um script descartável em
`scratchpad/harness/sonda-loja/`, 0 ⚡, sem banco e sem publicar, que prova com a conta do dono a busca do Brasil, o que o perfil diz, a vitrine, o
mesmo produto por número, a foto e o link curto. Só leitura, numa lista fechada de caminhos. Quem roda é o dono, no PowerShell dele: digita a chave
e o segredo do app em perguntas que não mostram o que foi digitado, autoriza com a conta de afiliado e cola o endereço da volta. Os tokens ficam só
na memória; salvam-se nomes de campos, contagens, formatos, domínios das fotos e códigos de erro, nada que identifique a conta. Resultado vazio só
vale depois dos controles (acessos concedidos, perfil certo, assinatura, relógio), e quer dizer «esta conta não recebe», não «o Brasil não tem». A
lista de endereços permitidos do app está vazia (conferido em 29/12): não barra a sonda. Se a busca voltar vazia, a P1 espera a conta com a
afiliação completa.

**Conferido antes dela, com valores de mentira (29/12, 23:00; 7 chamadas ao TikTok, nenhum valor do nosso app):** a assinatura bate com o exemplo da
página do portal; a troca do código responde HTTP 200 com `36004004` («invalid auth code») mesmo quando a chave e o segredo também estão errados,
então esse código não separa as duas causas; uma chamada comum com chave errada responde HTTP 400 com `36009004` e cita `app_key` na mensagem; os
dois servidores mandam a hora, que serve para corrigir o relógio antes de assinar, e nenhum desvia; o link curto do aplicativo se resolve do
servidor, com um pedido só (`301` e o número do produto); e o endereço de volta, enquanto a rota não existe, responde `401` sem desviar, de modo
que o endereço fica na barra do navegador.

**Pronta em 29/12, 23:06, na terceira versão:** lida por inteiro pelo Prumo e pelo chat; 187 provas certas; 37 de 37 erros plantados pegos; e a
conversa inteira ensaiada em duas janelas de verdade (o console clássico e o caminho do Windows Terminal), contra uma loja de mentira. Chave e
segredo colados trocados são recusados antes de o link ser montado, e o resultado fica num arquivo que o chat lê: o dono só diz «terminei». Sem
prova até ele rodar: a chave e o segredo de verdade.

**O passo a passo do dono** (seguido por ele em 30/12):

1. Abrir o PowerShell pelo menu Iniciar. Não usar o terminal do aplicativo nem o do canvas.
2. Colar o comando e apertar Enter. Cola-se com o botão direito do mouse; se não colar, Ctrl+V.
   `node "D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\harness\sonda-loja\sonda.mjs"`
3. Colar a chave do app da loja e apertar Enter; depois o segredo. Os dois saem da página do app no portal, e nada aparece na tela.
4. O link de autorização já fica copiado: abrir no Chrome da conta de afiliado e autorizar com todos os acessos ligados.
5. A página que abre traz só «unauthenticated», e é o esperado. Copiar o endereço inteiro dela e colar na janela.
6. Dizer se o nome mostrado é o da conta: S se for igual ao @, D se for a mesma conta escrita de outro jeito, N se não for.
7. Colar um link de produto do aplicativo, ou só Enter para pular. Enter leva ao fim; no último passo, P e Enter.
8. Dizer «terminei» no chat, que lê o quadro no arquivo. A chave e o segredo não vão para o chat, nem foto da tela.

## 8. O que a sonda respondeu (30/12/2026, 08:41)

O dono rodou com a conta de afiliado dele, a que só compartilha link. 0 ⚡, só leitura. **«SIM. A busca traz produtos do Brasil para esta conta (80 de 80
com BR e BRL).»** O quadro e os formatos ficam fora do repositório, em `scratchpad/evidencias/sonda-loja/`.

| o que se perguntou | o que veio | o que isso pede da tela |
|---|---|---|
| Busca, 4 vezes (sem palavra, segunda página, «camiseta», «garrafa») | 20 produtos em cada, todos BR e BRL, sem repetir entre as páginas | — |
| Quantos existem (`total_count`) | **10000 nas quatro** | parece um teto: não mostrar como contagem |
| Os primeiros da busca sem palavra | os três nomes pareciam **produtos de teste do TikTok** | não abrir a janela na ordem padrão (maior taxa); abrir por mais vendidos é proposta, sem prova |
| Buscas seguidas | na quarta chamada em sequência o TikTok pediu para esperar, e a tentativa seguinte passou | não buscar a cada letra; «espere um pouco» é estado normal |
| Preço e comissão | preço original, taxa e comissão em reais em 20 de 20; **preço promocional vazio** | mostrar o preço original, sem chamar de promoção |
| Vitrine | 11 produtos, com 4 a 9 fotos cada, e os preços com desconto; sem link nem região, ao contrário da página | esses dois campos são opcionais |
| Produto por número | 5 de 5 da busca e 5 de 5 da vitrine; aqui a comissão em dinheiro veio num texto que não é um valor decimal | ler esse campo com folga, sem quebrar a tela |
| O link copiado do aplicativo | levou a um número que voltou 1 de 1 | **colar o link de um produto funciona** |
| Fotos | busca em WebP 960x960, vitrine em JPEG 800x800, em servidores `ibyteimg.com`; o endereço não diz quando vence | copiar para o nosso armazenamento ao escolher |
| Prazos e acessos | acesso 7 dias, renovação 365 dias; os 8 acessos concedidos; permissão `ADD_AFFILIATE_PERMISSION`; o nome veio igual ao @ | o @ casa as duas contas, nesta conta |

**Provado depois, pelo site (§10):** a busca por palavra traz produto real e que combina com ela. **Continua sem prova:** como o corte do acesso aparece (o dono pulou o passo, e a autorização continua no TikTok); a renovação do acesso; o rascunho aceitar produto.

## 9. As decisões de construção (30/12/2026)

- **As ordens da janela na P1:** mais vendidos (é como ela abre), maior comissão **em reais** e menor preço. A ordem pela **taxa** fica de fora, porque foi a que
  trouxe os produtos com cara de teste (§8). Na loja de verdade, a de reais só responde com uma palavra na busca (§10).
- **O menor preço** é ordenado pelo TikTok pelo preço promocional, que não vem para nós (§8): a lista pode parecer fora de ordem.
- **Favoritos** entram na P2, como os Salvos do TKS. **Avaliação do produto e da loja** não existe na busca (§3): no lugar dela, um toque abre o anúncio.
- **«Usar produto» vai junto da P1, no mínimo:** um toque enche o card com a foto, o nome, o número e a loja. A entrada pelo Arsenal também veio.
  Salvos, colar o link e Minha vitrine continuam na P2.
- **Quem ligou sem o acesso da busca** lê «Ligue de novo e, na tela do TikTok, deixe todos os acessos ligados». O «remove all access» que o portal pede fica
  na própria página de autorização do TikTok, para quem já tinha dado o acesso (visto em 30/12/2026, §10).
- **Chamada que leva segredo no endereço não usa `fetch`:** a Vercel registra por padrão as chamadas de saída feitas com ele
  ([documentação](https://vercel.com/docs/tracing/instrumentation), lida em 30/12/2026). **O teste do mesmo dia** mostrou que a troca não esconde a
  chamada: o painel lista servidor e caminho das duas formas, sem os parâmetros. Por isso **nada sensível vai no caminho**, só nos parâmetros. A troca fica,
  porque tira o endereço inteiro dos rastros do Next, se um dia forem ligados.
- **«Ver anúncio»** abre a página do produto no TikTok, em outra aba: é por ela que se vê a avaliação. ✅ Abriu no Chrome do dono em 30/12/2026, já logado
  na conta. Um pedido automático recebe a tela de verificação do TikTok.

## 10. A primeira busca pelo site (30/12/2026, à noite)

O dono ligou a conta de afiliado às 23:10, buscou, usou um produto num card e abriu o anúncio, já logado na conta. O chat conferiu na mesma hora, no banco, nos registros
do site e na tela. 0 ⚡.

| o que se conferiu | o que veio |
|---|---|
| Banco | 1 conta ligada, com os 8 acessos e a permissão `ADD_AFFILIATE_PERMISSION`; 1 linha de tokens, que não foi aberta; 1 foto a mais na galeria; gerações (784), extrato (150) e saldo (6.600 ⚡) iguais |
| Registros do site, que só duram 1 hora | 175 pedidos, nenhum erro; 41 abertos um a um, nenhum segredo e nenhum token |
| Prazo do acesso | vale até 06/01/2027, 23:10. A renovação acontece sozinha na primeira busca do último dia, ou depois dele, e pode ser feita até 30/12/2027 |
| Tela | o card com a foto, o nome e a loja; em Contas, a conta de afiliado «Ligada» |

**As três ordens, na loja de verdade** (só leitura, nenhum produto escolhido):

| palavra na busca | Mais vendidos | Maior comissão | Menor preço |
|---|---|---|---|
| nenhuma | ✅ produtos reais do Brasil | ❌ o TikTok recusa, código `98001004`, 3 de 3 | ❌ produtos de teste do próprio TikTok, a R$ 0,01 |
| «garrafa termica» | ✅ produtos reais | ✅ reais; no alto, kits de atacado com 0 vendido | ✅ reais; no alto, acessórios |

- **Defeito a consertar, o primeiro da fila.** Na recusa, a tela diz «O TikTok não respondeu agora» e guarda a lista que estava. Não é exato: ele respondeu que não. Caminhos:
  sem palavra, oferecer só «Mais vendidos», ou pedir uma palavra para as outras duas. Antes, testar se um filtro faz o TikTok aceitar. O código não está no guia guardado
  da busca, e uma pesquisa na web em 30/12/2026 não o achou.
- **Um filtro «já vendeu»** ajudaria a «Maior comissão», que põe no alto o que ninguém comprou. Entra com os outros filtros, na P2.
- **«Remove all access», visto.** Quem já tinha dado o acesso ao app da loja (o dono, no teste da manhã) encontra no TikTok a página «Authorization» só com esse botão, sem
  «Autorizar». O que funcionou: remover, fechar a página e clicar de novo em «Ligar conta de afiliado». «Ligar de novo» deve cair nessa mesma página enquanto o acesso existir
  no TikTok, e a tela do TKS ainda não explica isso. Entra no mesmo conserto.
- **Ainda sem prova:** a renovação do acesso; o corte pelo TikTok, que espera o aviso 20 ligado no painel; o celular real; e o rascunho com produto, que espera a conta com a
  afiliação completa.
