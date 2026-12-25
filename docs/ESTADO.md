# Creator TKS Labs · 25/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`: 34 modelos no total e 823 preços de vídeo; seis rotas dedicadas, cinco novas. Banco de ensaio 34 de 34; na revisão de 24/12, 67 de 67 testes locais, sem geração paga.
- **T4a, C1a: a entrega do vídeo, no ar** (`40c47c4`, 24/12). A `/midia` entregou o maior vídeo do acervo inteiro, em 1,1 s; assinatura vencida ou alterada recusada; 0 bytes fora da pasta; 0 arquivos de teste de sobra. 23 de 24 verdes, e o vermelho era falso (um 403 da borda da Vercel); a prova `scripts/provar-entrega.mts` passou a aceitá-lo.
- **T4a, C1b: o cofre das contas do TikTok** (24/12, migration `20261224161205`, em produção). A cifra dos tokens, o limite de tentativas e as tabelas, provados no ensaio e lá, com sobra 0.
- **T4a, C2: ligar e desligar a conta** (`9a4bb7b`, 24/12). Contra um TikTok de mentira, 116 de 116, com 71 mutantes pegos; na tela, em localhost, 0 defeitos. No site, com a conta dona, a janela abriu em 25/12 e disse que a ligação ainda não está disponível, o esperado sem as chaves.
- **T4a, P2: a conta do TikTok é da pessoa, e cada projeto escolhe a sua** (25/12). No ar em `86d11d2`: no site, com a conta dona, a janela em **Conta** abriu e disse que a ligação ainda não está disponível, o esperado sem as chaves.
  - **Banco de produção:** migration `20261225172724` aplicada uma vez, às 16:07, sem mudar nenhum dado; 28 tabelas. Trava das contas 44 de 44, escritores do ledger 12 de 12, duas conexões ao mesmo tempo 7 de 7.
  - **Código:** servidor 180 de 180, com 109 mutantes pegos; telas 60 de 60, com 53; lint, tipos e build verdes.
  - **Tela, em localhost, com a conta do dono, o banco de verdade e um TikTok de mentira:** 17 de 17, 0 defeito. Ligar por Conta, por «Novo projeto» e pelo canvas; o nome digitado voltando depois do TikTok, também na recusa e no prazo vencido; a mesma conta em dois projetos; trocar e tirar a conta; excluir o projeto sem perder a conta; desligar, com e sem resposta do TikTok. A limpeza deixou o banco igual ao de antes, com 0 contas.
- **Bibliotecas em dia** (24/12). Next 16.5.3, sharp 0.35.6 e zod 4.6.7. Toda imagem é aberta por um ponto só, `src/lib/assets/open-image.ts`, que aceita JPEG, PNG e WebP. As telas com login foram conferidas no ar pelo dono. Segue sem prova só o sharp novo no servidor da Vercel, que aparece na próxima geração.
- **Tela inicial e o nome «Projeto»** (25/12). O projeto usado por último vem primeiro, 9 de 9 na ordem. «Cliente» virou «Projeto» em toda a tela (a P1, `44a9f28`), com 0 «cliente» visível em localhost; sobraram 2 textos, os que falam da pessoa que compra.
- **Equipe de agentes** (24/12). O [plano](plano-maestri.md), os papéis em `docs/maestri/papeis/` e o [roteiro de montagem](maestri/montagem.md). No canvas, 8 agentes e 6 notas, com a dupla de revisão e o portão de blindagem. A C1a, a C1b, a C2 e a P2 passaram pelos dois. 0 ⚡.

## O que está aberto

**T4a · ligar a conta do TikTok e publicar no ambiente de teste.** O [plano](plano-tiktok-contas.md) está aprovado, com as oito decisões do §10; o §13 vale sobre as seções antigas. Prontas: C1a, C1b, C2, P1 e P2. A C3 tem a proposta aprovada pela dupla e pela blindagem, e o servidor dela (C3a) está sendo escrito, só no disco.

- **As chaves do TikTok entram na Vercel na C4, pelo dono.** A versão que elas pedem já está confirmada no ar.
- **Ninguém provou ainda:** o TikTok de verdade (é a C4); um celular de verdade; leitor de tela; Safari e Firefox.
- **Ficou só na prova de código, sem tela:** a conta que pede para ligar de novo; sair com imagem na fila; fechar em «Abrindo o TikTok»; o limite de tentativas estourado; quem não é dono sem ver o botão; a tela sem nenhum projeto. Em 390 px, só simulado, e sem contas na lista.
- **Do dono:** a C0 está feita, menos deixar a conta de teste **privada**, o que precisa acontecer antes da primeira publicação. Na C4, as chaves, o primeiro login e a primeira publicação. E uma resposta: a página de segurança promete ou não apagar em até 30 dias a conta cujo desligamento o TikTok não confirmou (recomendação: sim).

**Blindagem para abrir como SaaS.** O [plano](plano-blindagem-saas.md) foi aprovado em 24/12. B0 feita; B1 (login) e B2 (um não vê o outro) estão liberadas e não começaram. O cadastro novo fica desligado.

**Equipe.** Só Alicerce com o Supabase e o `db:push`, pelo `scripts/maestri-travas.mjs`; «PAUSAR» e «RETOMAR» no papel do Maestro. Para o dono olhar: a opção de esforço do Codex em desuso, a ferramenta de imagem de Iris, nunca usada, e se a O1 e a O2 já podem fechar. Sem resposta: onde cai a cópia do `.env.local` num andar (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta aguenta oito terminais.

**Movimento.** Jorge fará a validação real de qualidade e cobrança dos cinco modelos novos. A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele, e o efeito da direção do olhar continua sem prova visual conclusiva. M2 e M3 são evolução futura. [Outras pendências](pendencias-do-projeto.md) permanecem separadas.

**Ajustes de tela, sem pressa:**

- em «Nova personagem», o foco nasce em «Fechar», e um espaço digitado fecha a janela (confirmado em localhost em 25/12; conserto à parte);
- na janela das contas, o «Conta desligada.» de uma conta fica no alto enquanto se pergunta sobre a outra;
- em 390 px, na barra do canvas, o «Salvo» fica sobre o nome do projeto;
- em 390 px, o cabeçalho do painel passa da tela: Mapa, saldo e «Sair» ficam fora;
- no `/mapa`, o leitor de tela lê «clientes» em duas ligações, porque é o id interno da peça. Só a conta dona abre essa tela.

## Próximo gesto

1. **C3 · publicar um vídeo como privado**, ainda com o TikTok de mentira. O [plano](plano-tiktok-contas.md) (§6.5, a C3 do §9 e o §13) diz o que entra e o que prova cada parte. Entram junto: mensagem própria para conta pública, a data da última conferência boa e apagar a cópia do vídeo ao desligar.
2. **Antes da C4**, a conta de teste privada.

**Ideias novas do dono, de 25/12, sem fase aberta:** do vídeo que viralizou ao nosso, com a resposta sobre Cloudflare e servidor, no [plano](plano-video-modelo.md).

Agendar (T4b) e o produto no post (T6) vêm depois, no [plano do TikTok Shop](plano-tiktok-shop.md). O [desenho das telas](https://claude.ai/artifact/XjDugXTkZ35pjr4WFEjgNf) (privado) está aprovado. Cada fase vai ao ar com um ok novo do dono.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
