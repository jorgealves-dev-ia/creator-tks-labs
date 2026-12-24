# Creator TKS Labs · 24/12/2026

[Guia de geração](guia-de-geracao.md) · [Mapa do sistema](MAPA.md) · [Roadmap](ROADMAP.md) · [Decisões](decisoes.md) · [Equipe de agentes](plano-maestri.md)

## O que está provado

- **Imagem e provador.** Personagem por foto, visuais, escolha de referência e GPT Image 2 pela fal (`5ef5654`, `8644c36`, `ebfda44`). A P5 teve geração real. P6 a P6.4 incluem direção comercial, produto, selfie frontal, traseira e conferência do par (`0a77ea6`). A interface das cinco ações P6.5 foi conferida pelo dono (`ea8e013`).
- **Motion Control.** Biblioteca privada, recorte, porta Movimento e comparador (`859cca7`). O Kling 2.6 Standard entregou 8 s por 420 ⚡. O comparador foi conferido em Canvas autenticado em 22/12, inclusive a exportação local de 2 s.
- **M1.** Código `8e7fa9e`, catálogo ativado em 22/12 pela migration `20261222165758`. O registro de produção aponta 34 modelos no total e 823 preços de vídeo. Seis rotas dedicadas, cinco novas. A prova anterior do banco de ensaio passou em 34/34 verificações. Na revisão de 24/12, 67/67 testes locais passaram, sem geração paga.
- **Equipe de agentes: O0 e a montagem do piloto.** O [plano](plano-maestri.md) aprovado pelo dono em 24/12, os seis papéis em `docs/maestri/papeis/`, o [roteiro de montagem](maestri/montagem.md), `.maestri/` no `.gitignore` e a peça no mapa. No Maestri, o espaço de trabalho «Creator TKS Labs» com **3 agentes** (Maestro, Alicerce, Iris), **6 notas**, 4 presets e 6 papéis; ida e volta provada com o Claude (`12378cf`) e com o Codex; a ponte lida nos dois sentidos (34 linhas); `git status` com 0 linhas de `.maestri/`. Só texto: nenhum código de produto mudou, 0 ⚡.

## O que está aberto

**O1 · falta a primeira fatia de verdade, sem dinheiro**, que o dono escolhe e diz ao Maestro. Do que o piloto mediu (§7.2 do plano), quatro pontos esperam o dono: Alicerce abriu em modo automático sem o preset pedir; o Maestro aceitou ligar os servidores Supabase e Vercel no terminal dela; a opção de esforço do Codex está em desuso; e Iris declarou ter ferramenta de gerar imagem, sem nada ter sido gerado. Seguem abertas: onde cai a cópia do `.env.local` quando um andar é criado (nenhum andar antes disso), mensagem longa para o Codex, e se uma conta só aguenta cinco terminais.

**Jorge fará a validação real de qualidade e cobrança dos cinco novos modelos de movimento.** A conferência isolada da saída atrás de Continuar ainda não prova a aparência do fio no Canvas dele. O efeito da direção do olhar continua sem prova visual conclusiva.

M2 e M3 do movimento são evolução futura. [Outras pendências](pendencias-do-projeto.md) e provas antigas permanecem separadas.

## Próximo gesto

No Maestri, espaço de trabalho «Creator TKS Labs»: o dono diz ao Maestro a primeira fatia de verdade, sem dinheiro. O Maestro escreve o contrato, distribui entre Alicerce e Iris e reporta; o que precisar de tela vem pela ponte (`scratchpad\ponte\`) ao chat do aplicativo. Este fechamento de documentação ainda espera o ok do dono para o commit.

Quando Jorge decidir testar os modelos de movimento, seguir o [registro por modelo](plano-modelos-movimento.md): valor conferido antes de cada clique, e entrega, extrato e custo da fal comparados um a um.
