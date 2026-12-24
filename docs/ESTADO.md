# Creator TKS Labs · 24/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`. O registro de produção aponta 34 modelos no total e 823 preços de vídeo. Seis rotas dedicadas, cinco novas. A prova anterior do banco de ensaio passou em 34/34 verificações. Na revisão de 24/12, 67/67 testes locais passaram, sem geração paga.
- **Equipe de agentes: O0 e O1.** O [plano](plano-maestri.md) aprovado em 24/12, os papéis em `docs/maestri/papeis/`, o [roteiro de montagem](maestri/montagem.md) e a peça no mapa (`616c0ba`). No Maestri, o piloto de três provado: ida e volta com o Claude e com o Codex, a ponte lida nos dois sentidos, `git status` sem `.maestri/`. 0 ⚡.

## O que está aberto

**O1 · falta a primeira fatia de verdade, sem dinheiro**, que o dono escolhe e diz ao Maestro. Do que o piloto mediu (§7.2 do plano), quatro pontos esperam o dono: Alicerce abriu em modo automático sem o preset pedir; o Maestro aceitou ligar os servidores Supabase e Vercel no terminal dela; a opção de esforço do Codex está em desuso; e Iris declarou ter ferramenta de gerar imagem, sem nada ter sido gerado. Seguem abertas: onde cai a cópia do `.env.local` quando um andar é criado (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta só aguenta cinco terminais.

**O2 · o time completo e a primeira fatia** (pedido do dono, 24/12). No papel, pronto e sem commit: oito cadeiras — entra **Prumo**, o revisor Claude —, a **revisão em dupla** (Lupa e Prumo debatem toda fatia: o melhor resultado com o menor código), o **portão de blindagem** (o chat do aplicativo, com o checklist do cofre, nível N3 + N-IA) e a Parte C do roteiro. No canvas, provado pelo relatório do Maestro (§7.3 do plano): **8 agentes e 6 notas**, os 7 papéis idênticos aos arquivos, e Prumo e Lupa se falando sem passar pelo Maestro. Falta o primeiro veredito da dupla sobre trabalho de verdade.

**T4a · ligar a conta do TikTok e publicar no ambiente de teste.** Ordem dada ao Maestro: primeiro o plano em `docs/plano-tiktok-contas.md`, lido nas páginas oficiais, com o parecer da dupla e a blindagem; depois o dono. Nenhum código antes disso. Do dono: criar o ambiente de teste no TikTok for Developers, cadastrar o endereço de retorno, pôr a conta dele como usuária de teste e gravar as chaves; o primeiro login e a primeira publicação. Decisão dele ainda aberta: os tokens das contas cifrados no Vault do Supabase (§6, item 4, do [plano do TikTok](plano-tiktok-shop.md)).

Para o dono olhar (§7.2 e §7.3 do plano da equipe): **os quatro terminais Claude recrutados têm o Supabase ligado, e ele escreve** — só Alicerce deveria, e hoje isso é regra escrita, não trava; os quatro abriram em modo automático sem o preset pedir; a opção de esforço do Codex em desuso; a ferramenta de imagem de Iris, nunca usada. Sem resposta: onde cai a cópia do `.env.local` num andar (nenhum andar antes disso) e se uma conta aguenta oito terminais.

**Jorge fará a validação real de qualidade e cobrança dos cinco novos modelos de movimento.** A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele. O efeito da direção do olhar continua sem prova visual conclusiva.

M2 e M3 do movimento são evolução futura. [Outras pendências](pendencias-do-projeto.md) e provas antigas permanecem separadas.

## Próximo gesto

Ler `scratchpad\ponte\do-maestro.md` quando a primeira linha for «PLANO T4a»: o resumo do plano do TikTok e o veredito da dupla. O chat do aplicativo responde com o parecer de blindagem em `do-app.md`; o dono decide o plano na nota `para-o-jorge` do canvas. A documentação desta fase (plano da equipe, papéis, roteiro) espera o ok do dono para o commit.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
