# Creator TKS Labs · 24/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`. O registro de produção aponta 34 modelos no total e 823 preços de vídeo. Seis rotas dedicadas, cinco novas. A prova anterior do banco de ensaio passou em 34/34 verificações. Na revisão de 24/12, 67/67 testes locais passaram, sem geração paga.
- **Bibliotecas em dia** (24/12). Next 16.5.3, sharp 0.35.6 e zod 4.6.7. Toda imagem é aberta por um ponto só, `src/lib/assets/open-image.ts`, que aceita JPEG, PNG e WebP. Lint, tipos, build e as provas que já existiam, verdes. Falta abrir as telas com login no ar.
- **Equipe de agentes: O0 e O1.** O [plano](plano-maestri.md) aprovado em 24/12, os papéis em `docs/maestri/papeis/`, o [roteiro de montagem](maestri/montagem.md) e a peça no mapa (`616c0ba`). No Maestri, o piloto de três provado: ida e volta com o Claude e com o Codex, a ponte lida nos dois sentidos, `git status` sem `.maestri/`. 0 ⚡.

## O que está aberto

**O1 · falta a primeira fatia de verdade, sem dinheiro**, que o dono escolhe e diz ao Maestro. Do que o piloto mediu (§7.2 do plano), dois pontos esperam o dono: a opção de esforço do Codex está em desuso; e Iris declarou ter ferramenta de gerar imagem, sem nada ter sido gerado. Seguem abertas: onde cai a cópia do `.env.local` quando um andar é criado (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta só aguenta cinco terminais.

**O2 · o time completo e a primeira fatia** (pedido do dono, 24/12). No papel (`d2ac921`): oito cadeiras — entra **Prumo**, o revisor Claude —, a **revisão em dupla** (Lupa e Prumo debatem toda fatia: o melhor resultado com o menor código), o **portão de blindagem** (o chat do aplicativo, com o checklist do cofre, nível N3 + N-IA) e a Parte C do roteiro. No canvas, provado pelo relatório do Maestro (§7.3 do plano): **8 agentes e 6 notas**, os 7 papéis idênticos aos arquivos, e Prumo e Lupa se falando sem passar pelo Maestro. O primeiro veredito da dupla sobre trabalho de verdade saiu no plano da T4a: seis pontos altos, todos resolvidos no texto. O primeiro sobre código saiu na C1a: a configuração passou, e o script da prova voltou por um ponto alto (aceitava qualquer endereço), já corrigido.

**T4a · ligar a conta do TikTok e publicar no ambiente de teste.** O [plano](plano-tiktok-contas.md) foi aprovado em 24/12 pela dupla, pela blindagem (quatro condições, já no texto) e pelo dono, com as oito decisões do §10. **A C1a foi publicada neste commit, e a prova no ar ainda decide:** a entrega do vídeo pela `/midia`, os cabeçalhos de segurança do site e a prova reexecutável, `scripts/provar-entrega.mts`. Por dentro, com tudo simulado: 24 de 24 conferências verdes, 17 de 17 defeitos e travas retiradas acusados; dupla sem alto nem crítico, blindagem aprovada. **Ainda não provado:** se a Vercel põe a `sandbox` sobre o arquivo entregue (rodando local, ela não sai), o cache desligado, o tempo real e as fugas no roteador dela. **Sem a prova verde no ar, a C1b, a C2 e a C3 não começam.** Do dono: a C0, os 8 passos no TikTok for Developers, e dizer se o domínio aparece como verificado no ambiente de teste; na C4, as chaves na Vercel, o primeiro login e a primeira publicação.

**Travas e pausa da equipe** (decisão do dono, 24/12; §5.1 e §5.2 do plano da equipe): só Alicerce com o Supabase e o `db:push`, pelo `scripts/maestri-travas.mjs`; «PAUSAR» e «RETOMAR» no papel do Maestro. Para o dono olhar: a opção de esforço do Codex em desuso; a ferramenta de imagem de Iris, nunca usada. Sem resposta: onde cai a cópia do `.env.local` num andar (nenhum andar antes disso) e se uma conta aguenta oito terminais.

**Jorge fará a validação real de qualidade e cobrança dos cinco novos modelos de movimento.** A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele. O efeito da direção do olhar continua sem prova visual conclusiva.

M2 e M3 do movimento são evolução futura. [Outras pendências](pendencias-do-projeto.md) e provas antigas permanecem separadas.

## Próximo gesto

Com o deploy deste commit pronto, Alicerce roda a prova da C1a no ar: `node --env-file-if-exists=.env.local scripts/provar-entrega.mts --base https://creatortkslabs.shop --arquivo`. Ela cria três arquivos de teste no Storage (uma cópia do maior vídeo do dono e dois sintéticos) e apaga os três no fim. **Verde:** a C1b começa; o commit e a migration dela pedem um ok novo do dono. **Vermelho de verdade** (a `sandbox` ausente sobre o arquivo é um): `git revert` deste commit e push. Um 403 numa fuga, ou outro valor de `x-vercel-cache`, pode ser vermelho falso: ler antes de reverter.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
