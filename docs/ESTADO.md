# Creator TKS Labs · 28/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`: 34 modelos no total e 823 preços de vídeo; seis rotas dedicadas, cinco novas. Banco de ensaio 34 de 34; na revisão de 24/12, 67 de 67 testes locais, sem geração paga.
- **T4a, C1a: a entrega do vídeo, no ar** (`40c47c4`, 24/12). A `/midia` entregou o maior vídeo do acervo inteiro, em 1,1 s; assinatura vencida ou alterada recusada; 0 bytes fora da pasta; 0 arquivos de teste de sobra.
- **T4a, C1b: o cofre das contas do TikTok** (24/12, migration `20261224161205`, em produção). A cifra dos tokens, o limite de tentativas e as tabelas, provados no ensaio e lá, com sobra 0.
- **T4a, C2: ligar e desligar a conta** (`9a4bb7b`, 24/12). Contra um TikTok de mentira, 116 de 116, com 71 mutantes pegos; na tela, em localhost, 0 defeitos.
- **T4a, P2: a conta do TikTok é da pessoa, e cada projeto escolhe a sua** (`86d11d2`, no ar em 25/12, migration `20261225172724`). Servidor 180 de 180, telas 60 de 60; em localhost, com o banco de verdade e um TikTok de mentira, 17 de 17. No site, com a conta dona, a janela em **Conta** abriu e disse que a ligação ainda não está disponível, o esperado sem as chaves.
- **T4a, C3: publicar um vídeo como privado** (`553d59b`, no ar em 26/12, sem migration, 0 ⚡). No site, com a conta dona, o botão aparece nos três vídeos de «Soraia Jully» e a janela abre. No Resultado de vídeo, «Publicar no TikTok» abre a janela com a prévia, a conta e as escolhas; um clique envia no máximo um vídeo, e o cartão mostra o andamento.
  - **Em memória, contra um TikTok de mentira:** servidor 177 de 177 (165 diferentes), com 113 mutantes pegos; janela 104 de 104, com 100; o que já existia, verde de novo; lint, tipos, mapa e build verdes. Aprovada pela dupla e pela blindagem.
  - **Tela, em localhost, com o banco de verdade:** 19 de 19 passos, contra um TikTok de mentira, que recebeu 8 pedidos e aceitou 5; o clique duplo deu 1 envio. No fim, os projetos, as contagens e os totais conferidos eram os de antes, fora os contadores do ensaio, que vencem sozinhos. A tela achou 1 defeito médio e 2 baixos, já consertados; o conserto foi visto num navegador isolado, não no TKS ([§9 do plano](plano-tiktok-contas.md)).
- **T4a, C4: o primeiro post de verdade no TikTok** (26/12, 12:18). A conta do dono ligada pelo site, um clique, um envio, publicado em 13 s como «Somente eu» e visto por ele no aplicativo. 0 cópias de sobra, 0 ⚡. No caminho, a troca do código foi recusada por um cabeçalho, consertado em `aac856a`.
- **T4a, a janela de publicar, do primeiro uso real** (`f2568be`, no ar em 26/12, 0 ⚡). As três etapas com a miniatura, o check verde no cartão, que agora se atualiza sozinho por até 1 hora, e os motivos ao lado de cada escolha. Em memória, 117 de 117, com 123 de 123 defeitos plantados pegos; num navegador isolado, 22 de 22, no computador e no celular; no site, o vídeo já publicado mostra o check e as três etapas ([§14](plano-tiktok-contas.md)).
- **Bibliotecas em dia** (24/12). Next 16.5.3, sharp 0.35.6 e zod 4.6.7. Toda imagem é aberta por um ponto só, `src/lib/assets/open-image.ts`, que aceita JPEG, PNG e WebP. As telas com login foram conferidas no ar pelo dono. Segue sem prova só o sharp novo no servidor da Vercel, que aparece na próxima geração.
- **Tela inicial e o nome «Projeto»** (25/12). O projeto usado por último vem primeiro, 9 de 9 na ordem. «Cliente» virou «Projeto» em toda a tela (a P1, `44a9f28`), com 0 «cliente» visível em localhost; sobraram 2 textos, os que falam da pessoa que compra.
- **Equipe de agentes** (24/12). O [plano](plano-maestri.md), os papéis em `docs/maestri/papeis/` e o [roteiro de montagem](maestri/montagem.md). No canvas, 8 agentes e 6 notas, com a dupla de revisão e o portão de blindagem. A C1a, a C1b, a C2, a P2 e a C3 passaram pelos dois. 0 ⚡.
- **Módulos, fase 1: o «+» cria um fluxo em branco, e as abas aparecem no celular** (27/12, sem migration, 0 ⚡). Em localhost, com o banco de verdade, no Chrome do dono: um clique, um clique duplo e quatro Enter seguidos criaram um fluxo cada; uma mudança feita logo antes do «+» ou da troca de aba ficou salva; renomear, cancelar e excluir certos; um fluxo antigo abriu com os 21 blocos, os 17 fios e os vídeos. Em 390 px, ver, trocar, criar, voltar e excluir. No fim, o banco igual ao de antes. As provas da equipe estão no [§4 do plano](plano-modulos.md).
- **Módulos, fase 2: o Arsenal em grupos, com um painel no celular** (28/12, sem migration, 0 ⚡). Personagens no alto, Gerar Imagem, «Mostrar um produto», «Contar uma história», Inputs e Galeria. No Chrome do dono, com o banco de verdade: cada atalho criou o bloco certo, no computador e em 390 px; um estilo montou os blocos sem gerar; um fluxo antigo abriu inteiro; o banco terminou igual. Os blocos de geração não mudaram. No mesmo dia, a pedido do dono, o Arsenal ganhou respiro: fundo inteiro no ponteiro e frases sem corte. Sem prova: usar um movimento salvo, e celular e leitor de tela de verdade ([§4 do plano](plano-modulos.md)).
- **O salvamento avisa quando a internet cai** (28/12, sem migration, 0 ⚡). Antes, a tela ficava parada em «Salvando…». Agora mostra «Falha ao salvar o fluxo» e «Tentar de novo», e trocar de fluxo com a falha na tela tenta salvar mais uma vez. Num navegador isolado, com o Estúdio real e o servidor de mentira, 13 de 13; o código anterior passava em 4. Os 11 erros plantados foram pegos. No Chrome do dono, em localhost, com o servidor derrubado de verdade três vezes: o aviso apareceu, e o botão, a troca de fluxo e a mudança seguinte salvaram tudo; o banco terminou igual. Quem fecha a página com a falha na tela ainda perde a última mudança.

## O que está aberto

**T4a · ligar a conta do TikTok e publicar no ambiente de teste.** O [plano](plano-tiktok-contas.md) está aprovado, com as oito decisões do §10; o §13 vale sobre as seções antigas. Prontas: C1a, C1b, C2, P1, P2 e C3. **Da C4 falta só desligar a conta**, o que cabe na gravação da C5.

- **Duas suposições, fáceis de mudar, até o dono responder:** «Trocar» a conta na janela vale só para aquele vídeo; e a legenda abre vazia.
- **Ninguém provou ainda:** desligar no TikTok de verdade, vídeo sem som e a recusa de conta pública; a janela num celular de verdade; as etapas da janela nova andando num envio de verdade; leitor de tela; Safari e Firefox.
- **Ficou só na prova de código, sem tela:** «Conferir o envio», a prévia vencida e o mesmo vídeo em duas abas; religar pela lista de Contas; fechar em «Abrindo o TikTok»; sair com imagem na fila; o limite de tentativas estourado; quem não é dono sem ver os botões; a tela sem nenhum projeto. Em 390 px, só simulado: a janela de publicar coube; os cartões foram vistos na largura do canvas; e a janela Contas, sem contas na lista.
- **Do dono:** gravar a demonstração e enviar o pedido de revisão (C5). E uma resposta: a página de segurança promete ou não apagar em até 30 dias a conta cujo desligamento o TikTok não confirmou (recomendação: sim).

**Blindagem para abrir como SaaS.** O [plano](plano-blindagem-saas.md) foi aprovado em 24/12. B0 feita; a parte 1 da B1 (login) está pronta no disco, assinada pela dupla e pela blindagem em 26/12, e espera o ok do dono para o banco e a publicação; a B2 (um não vê o outro) está liberada e não começou. O cadastro novo fica desligado. Da C3, três pontos se reabrem antes de post público ou de outra pessoa usar: o espaço das cópias, o limite de aberturas e a retomada depois de recarregar ([§8](plano-tiktok-contas.md)).

**Equipe.** Só Alicerce com o Supabase e o `db:push`, pelo `scripts/maestri-travas.mjs`; «PAUSAR» e «RETOMAR» no papel do Maestro. Para o dono olhar: a opção de esforço do Codex em desuso, a ferramenta de imagem de Iris, nunca usada, e se a O1 e a O2 já podem fechar. Sem resposta: onde cai a cópia do `.env.local` num andar (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta aguenta oito terminais.

**Movimento.** Jorge fará a validação real de qualidade e cobrança dos cinco modelos novos. A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele, e o efeito da direção do olhar continua sem prova visual conclusiva. M2 e M3 são evolução futura. [Outras pendências](pendencias-do-projeto.md) permanecem separadas.

**Ajustes de tela, sem pressa:**

- em «Nova personagem», o foco nasce em «Fechar», e um espaço digitado fecha a janela (confirmado em localhost em 25/12; conserto à parte);
- ao fechar a Galeria no celular, o foco cai na página, e não no botão «Arsenal» (só importa para quem usa teclado);
- na janela das contas, o «Conta desligada.» de uma conta fica no alto enquanto se pergunta sobre a outra;
- em 390 px, o cabeçalho do painel passa da tela: Mapa, saldo e «Sair» ficam fora;
- no `/mapa`, o leitor de tela lê «clientes» em duas ligações, porque é o id interno da peça. Só a conta dona abre essa tela.

## Próximo gesto

1. **C5 · a gravação da demonstração**, com a janela nova no ar: ligar, publicar outro vídeo e desligar. Depois, o pedido de revisão. Os cliques são do dono, e o chat do aplicativo grava a tela; roteiro, texto do pedido e o que falta resolver antes de enviar estão no [plano, §15](plano-tiktok-contas.md). O suporte do TikTok foi perguntado em 26/12 sobre a permissão de rascunho e promete responder por e-mail em 1 a 3 dias.
2. **Os módulos do Arsenal** ([plano](plano-modulos.md)): desenho aprovado pelo dono em 27/12, com Personagens no alto e sem «Ver exemplos». As fases 1 (o «+» em branco) e 2 (o Arsenal em grupos) estão prontas e testadas na tela. A seguir, a fase 3, o bloco «Criar um clipe», que encosta em dinheiro. O código do vídeo só com texto saiu do Gerar Vídeo, que voltou a ser o do ar, e é a base dela. A biblioteca de prompts está mapeada, sem data.
3. **B1 da blindagem:** a parte 1 espera o ok do dono, nesta ordem: as frases da /privacidade, a migration `20261226135938`, a trava com o teste de pedidos ao mesmo tempo, e a publicação. Depois, a B2.

**Ideias novas do dono, de 25/12, sem fase aberta:** do vídeo que viralizou ao nosso, com a resposta sobre Cloudflare e servidor, no [plano](plano-video-modelo.md).

Agendar (T4b) e o produto no post (T6) vêm depois, no [plano do TikTok Shop](plano-tiktok-shop.md). O [desenho das telas](https://claude.ai/artifact/XjDugXTkZ35pjr4WFEjgNf) (privado) está aprovado. Cada fase vai ao ar com um ok novo do dono.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
