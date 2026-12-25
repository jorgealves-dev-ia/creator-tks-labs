# Creator TKS Labs · 25/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`. O registro de produção aponta 34 modelos no total e 823 preços de vídeo. Seis rotas dedicadas, cinco novas. A prova anterior do banco de ensaio passou em 34/34 verificações. Na revisão de 24/12, 67/67 testes locais passaram, sem geração paga.
- **T4a, C1a: a entrega do vídeo, no ar** (`40c47c4`, 24/12). A `/midia` entregou o maior vídeo do acervo inteiro, em 1,1 s, com a `sandbox` sobre o arquivo; assinatura vencida ou alterada recusada; 0 bytes fora da pasta; 0 arquivos de teste de sobra. 23 de 24 verdes: o vermelho era falso (um 403 da borda da Vercel), e a prova `scripts/provar-entrega.mts` passou a aceitá-lo.
- **T4a, C1b: o cofre das contas do TikTok, no banco de produção** (24/12, migration `20261224161205`). Quatro tabelas, quatro funções, a cifra dos tokens e o limite de tentativas. No ensaio, trava 27 de 27, cifra 7 de 7 e 49 mutantes pegos. Em produção, trava 27 de 27, ledger 12 de 12, e reservar contra desligar com duas conexões, 4 de 4; sobra 0, e nenhuma contagem anterior mudou.
- **T4a, C2: ligar e desligar a conta, no ar** (`9a4bb7b`, 24/12). Conferida no site por fora, sem login: páginas públicas em 200, telas privadas e a volta do TikTok mandando para `/login`, banco igual ao de antes. Contra um TikTok de mentira, 116 de 116, com 71 mutantes pegos. Banco de produção com a migration `20261224181204` (só funções): trava 31 de 31, ledger 12 de 12, religar e reservar contra desligar com duas conexões 7 de 7, sobra 0. Na tela, em localhost, os dois blocos do roteiro com 0 defeitos; os 390 px foram simulados, não vistos num aparelho, e o endereço limpo depois de mover um bloco foi visto de passagem, sem passo próprio.
- **Bibliotecas em dia** (24/12). Next 16.5.3, sharp 0.35.6 e zod 4.6.7. Toda imagem é aberta por um ponto só, `src/lib/assets/open-image.ts`, que aceita JPEG, PNG e WebP. Lint, tipos, build e as provas que já existiam, verdes. As telas com login estão normais no ar, conferidas pelo dono depois de `b19702b` e `e810348`: imagens, vídeos e o envio de uma imagem de cenário. Segue sem prova só o sharp novo no servidor da Vercel, que aparece na próxima geração.
- **Tela inicial: o usado por último vem primeiro** (25/12, pedido do dono). Vale a mesma data do cartão: criar, gerar ou salvar o canvas. Com o código real e as datas de produção, 9 de 9 na ordem e o recém-criado em primeiro; a versão anterior falha nas duas. Falta ver na tela, com login.
- **Equipe de agentes: O0 e O1.** O [plano](plano-maestri.md) aprovado em 24/12, os papéis em `docs/maestri/papeis/`, o [roteiro de montagem](maestri/montagem.md) e a peça no mapa (`616c0ba`). No Maestri, o piloto de três provado: ida e volta com o Claude e com o Codex, a ponte lida nos dois sentidos, `git status` sem `.maestri/`. 0 ⚡.

## O que está aberto

**O1 · falta a primeira fatia de verdade, sem dinheiro**, que o dono escolhe e diz ao Maestro. Do que o piloto mediu (§7.2 do plano), dois pontos esperam o dono: a opção de esforço do Codex está em desuso; e Iris declarou ter ferramenta de gerar imagem, sem nada ter sido gerado. Seguem abertas: onde cai a cópia do `.env.local` quando um andar é criado (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta só aguenta cinco terminais.

**O2 · o time completo e a primeira fatia** (pedido do dono, 24/12). No papel (`d2ac921`): oito cadeiras — entra **Prumo**, o revisor Claude —, a **revisão em dupla** (Lupa e Prumo debatem toda fatia: o melhor resultado com o menor código), o **portão de blindagem** (o chat do aplicativo, com o checklist do cofre, nível N3 + N-IA) e a Parte C do roteiro. No canvas, provado pelo relatório do Maestro (§7.3 do plano): **8 agentes e 6 notas**, os 7 papéis idênticos aos arquivos, e Prumo e Lupa se falando sem passar pelo Maestro. O primeiro veredito da dupla sobre trabalho de verdade saiu no plano da T4a: seis pontos altos, todos resolvidos no texto. O primeiro sobre código saiu na C1a: a configuração passou, e o script da prova voltou por um ponto alto (aceitava qualquer endereço), já corrigido.

**T4a · ligar a conta do TikTok e publicar no ambiente de teste.** O [plano](plano-tiktok-contas.md) foi aprovado em 24/12 pela dupla, pela blindagem (quatro condições, já no texto) e pelo dono, com as oito decisões do §10. **C1a, C1b e C2 prontas.** Sem as chaves do TikTok na Vercel, o botão «TikTok» aparece só para o dono, e a janela diz que a ligação ainda não está disponível. **Falta provar:** o botão e a janela no site, com login, que o dono vai olhar; a ligação na Vercel e com o TikTok de verdade, as duas na C4; e, na tela, o aviso ao excluir um Cliente com conta ligada e a conta que pede para ligar de novo, que o roteiro não alcançou. Ficaram só na prova de código, sem tela: sair com imagem na fila, fechar em «Abrindo o TikTok», o limite de tentativas estourado e quem não é dono sem ver o botão. A C3 não começou. Do dono: a C0 está feita, menos deixar a conta de teste **privada**, o que precisa acontecer antes da primeira publicação; na C4, as chaves na Vercel, o primeiro login e a primeira publicação.

- **Blindagem para abrir como SaaS**: o [plano](plano-blindagem-saas.md) foi aprovado pelo dono em 24/12. B0 feita; B1 (login) e B2 (um não vê o outro) estão liberadas, porque a C2 fechou, e não começaram. O cadastro novo fica desligado.

**Travas e pausa da equipe** (decisão do dono, 24/12; §5.1 e §5.2 do plano da equipe): só Alicerce com o Supabase e o `db:push`, pelo `scripts/maestri-travas.mjs`; «PAUSAR» e «RETOMAR» no papel do Maestro. Para o dono olhar: a opção de esforço do Codex em desuso; a ferramenta de imagem de Iris, nunca usada. Sem resposta: onde cai a cópia do `.env.local` num andar (nenhum andar antes disso) e se uma conta aguenta oito terminais.

**Jorge fará a validação real de qualidade e cobrança dos cinco novos modelos de movimento.** A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele. O efeito da direção do olhar continua sem prova visual conclusiva.

M2 e M3 do movimento são evolução futura. Na barra do canvas, em 390 px, o «Salvo» fica sobre o nome do Cliente: ajuste de tela, sem pressa. [Outras pendências](pendencias-do-projeto.md) e provas antigas permanecem separadas.

## Próximo gesto

**Pausado em 24/12/2026, 19:48, a pedido do dono.** As sete cadeiras confirmaram: ninguém no meio de nada, nenhum código sem commit. O detalhe por cadeira está na ponte, em `do-maestro.md`, fora do repositório.

**Em 25/12 o dono pediu para fechar o desenho antes de a equipe voltar.** O [desenho](https://claude.ai/artifact/XjDugXTkZ35pjr4WFEjgNf) (privado, só o dono abre) tem quatro telas clicáveis: novo projeto, vídeo pronto no canvas, publicar e agenda. **Espera a aprovação dele.** O que ele traz:

- na tela, «Cliente» vira **«Projeto»** (pedido do dono, 25/12); as abas continuam «Fluxos» e o banco não muda de nome;
- a conta do TikTok passa a ser **da pessoa**, e cada projeto escolhe qual usa. Hoje o banco prende a conta a um projeto só (`social_accounts`, na migration `20261224161205`); em 25/12 havia 0 contas ligadas, então mudar agora não mexe em dado de ninguém;
- «Publicar» segue como botão no vídeo pronto, com o produto vindo do card pelo fio; agendar e a agenda são obra nossa, depois da C3;
- o produto no carrinho depende da ligação com o TikTok Shop, sem prova no Brasil: a recomendação é provar cedo.

**Ordem recomendada:** aprovar o desenho → «Projeto» e a conta da pessoa → C3. Depois da aprovação, isso entra no plano da T4a e no diário, antes do código, e o dono diz «RETOMAR». Os três terminais do Codex abriram com um texto solto na caixa de digitação: apagar antes de escrever neles.

**Seguem esperando o dono:** olhar o botão «TikTok» no site, com login; e a página de segurança prometer ou não apagar em até 30 dias a conta cujo desligamento o TikTok não confirmou (recomendação: sim).

**Na C3**, o [plano](plano-tiktok-contas.md) (§6.5 e a C3 do §9) diz o que entra e o que prova cada parte. Entram junto: mensagem própria para conta pública, a data da última conferência boa e apagar a cópia do vídeo ao desligar. O código vai ao ar com um ok novo do dono. **Antes da C4**, a conta de teste precisa estar privada.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
