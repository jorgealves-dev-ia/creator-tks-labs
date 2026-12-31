# Guia de geração do Creator TKS Labs

Revisado em 24/12/2026 sobre `b99636f`; em 30/12, os itens do TikTok e do «Criar um vídeo». O [estado atual](ESTADO.md) reúne as provas. O [mapa](MAPA.md) relaciona telas, código, tabelas e planos. Os preços dos planos são registros datados. Confira o valor do botão antes de gerar.

## 1. Imagem e identidade

1. Abra o projeto e o fluxo. Ligue os cartões do Arsenal ao **Gerar Imagem**. As sete portas são Personagem, Cena, Produto, Cenário, Pose, Referência e Texto. Cena recebe Roteiro. Referência aceita imagem ou Resultado. [Conexões](../src/lib/canvas/ports.ts).
2. Crie a personagem por foto ou pela ficha completa. A menção `@` usa uma versão salva. Confira o visual e as fotos disponíveis. O plano orienta a escolha entre rosto, corpo e costas. A exclusão da personagem libera o identificador. [Visuais](plano-provador-virtual.md) · [escolha da referência](../src/lib/generation/identity-image.ts).
3. No Produto, identifique as vistas e preencha nome e descrição. **Ler a foto** é uma operação paga separada. A leitura usa a primeira foto e preserva campos preenchidos. Revise o texto. O nome do arquivo não identifica a peça. Com a conta de afiliado do TikTok Shop ligada, **Buscar produto** traz a foto, o nome e a loja de um anúncio, sem custo ([produtos](plano-tiktok-produtos.md)). [Contrato](plano-produto-p61.md).
4. Escolha modo, modelo, proporção, resolução e quantidade de 1 a 4. Confira o total do lote. Cada imagem tem pedido próprio. O catálogo combina Google (Nano Banana) e fal (Muse 2K e GPT Image 2 em média ou alta, 1K/2K/4K). O acesso direto à OpenAI segue em aberto. [Catálogo](plano-catalogo-aberto.md) · [adaptador](../src/lib/providers/fal-image.ts).
5. No **Resultado**, amplie, baixe, reutilize ou inicie um vídeo. A conta dona pode inspecionar o pedido. Para investigar recusas, consulte o [tratamento de falhas](../src/lib/generation/image-failure-reason.ts).

## 2. Provador e continuidade

| Objetivo | Como fazer | Limite |
|---|---|---|
| Vestir a peça | Em Ajustes, escolha Provador virtual comercial. Ligue personagem e produto. Texto adicional é opcional. | Selfie frontal por padrão mesmo com fotos de costas. Segundo espelho opcional com frente e costas da mesma peça. [P6.2](plano-provador-p62.md) |
| Exibir só a peça | Escolha Catálogo sem modelo. | Confira as vistas do produto. [Direção comercial](plano-provador-p6.md) |
| Criar a traseira | No Resultado frontal, prepare a imagem de costas. O novo bloco reaproveita frente e produto. | Preparar é gratuito. Gerar a traseira tem custo próprio. [P6.3](plano-provador-p63.md) |
| Animar duas vistas | Ligue a frente original em Imagem de partida e a traseira em De costas. Confira o par e aceite a troca do fio se necessário. | Exige modelo compatível. [P6.4](plano-video-p64.md) |
| Dirigir o gesto | Em Ajustes, selecione uma das cinco ações e confira a prévia. Fluxo atual restaura o estilo anterior. | Algumas ações exigem costas. Para giro curto, o bloco sugere mais tempo. [P6.5](plano-video-p65.md) |

## 3. Vídeo comum e Motion Control

O **Gerar Vídeo** tem quatro portas — Imagem de partida, De costas, Movimento e Texto. O bloco **Criar um vídeo** parte de um texto, de uma imagem ou dos dois, e espera o primeiro vídeo pago ([módulos](plano-modulos.md)).

| Escolha | Vídeo comum | Copiar movimento |
|---|---|---|
| Entrada | Imagem, segunda vista quando compatível, instrução ou estilo | Imagem e um único trecho confirmado |
| Modelos | 12 versões de Kling, Veo e Seedance em 14/12 | 6 rotas dedicadas em 22/12 |
| Ajustes | Qualidade, duração, proporção e áudio conforme o modelo | Duração do trecho, sem áudio. Ação do provador, estilo, Diretor, cena e segunda vista ficam fora do pedido |
| Custo | Configuração escolhida | Modelo e segundos do trecho. O servidor confere o preço confirmado |

No Arsenal, adicione **Input de Movimento**, escolha um vídeo e marque de 4 a 30 segundos inteiros. Selecione **Usar trecho**. O recorte é local e mudo, com limite de 50 MiB para o clipe. A conversão de prévia incompatível admite original de até 256 MB. Salve a ficha manual para reutilizar em **Meus movimentos**. Arquivos e fichas ficam no armazenamento privado da conta. [Preparação](../src/lib/video/prepare-motion-clip.ts) · [validação](../src/lib/video/motion-control-model.ts) · [biblioteca](../src/lib/video/motion-library-actions.ts).

Ligue Movimento, escolha o modelo e confira enquadramento, preço e saldo. Prefira foto e trecho com proporções semelhantes. A escolha fica em `motionModelId`. Desconectar o trecho restaura o modelo comum. A M1 mostra o preço diretamente no botão de geração. A opção de olhar é enviada junto com o trecho, sem caixa extra de confirmação.

| Rotas | Foto preparada | Texto e olhar | Uso real |
|---|---|---|---|
| Kling 2.6 Standard | Lado menor ≥ 340 px | Sim | 8 s entregues por 420 ⚡. Instabilidade nas pernas. Custo fal estimado por saldo |
| Kling 2.6 Pro, Kling 3.0 Standard e Pro | Lado menor ≥ 340 px | Sim | Pendente |
| DreamActor 2 | Lado menor ≥ 480 px, JPEG até 4,5 MB | Servidor rejeita ambos | Pendente |
| Wan Motion | Lado menor ≥ 340 px | Sim | Pendente |

[Rotas](../src/lib/video/motion-models.ts) · [preparo da foto](../src/lib/video/motion-image.ts) · [servidor](../src/lib/generation/video-generate.ts) · [pedidos](../src/lib/providers/fal.ts). Os oito modelos por referência da M2 são propostas.

## 4. Entrega e cobrança

- **Imagem** — o [gerador](../src/lib/generation/canvas-generate.ts) processa cada pedido de forma síncrona. O banco registra o resultado via `record_generation`.
- **Vídeo** — `submit_video_generation` registra a submissão. Para movimento, o servidor cria uma cópia privada por geração e envia URL HTTPS assinada por uma hora. A conclusão tenta apagar apenas essa cópia. A fal enfileira o pedido. Webhook e reconciliação acompanham o retorno. A ingestão guarda o arquivo e `complete_video_generation` registra a conclusão e o débito único na entrega. Falha não gera débito de vídeo. Em caso de demora, confira o estado antes de tentar novamente. [Arquitetura](arquitetura.md) · [conta fal](runbook-conta-fal.md).
- **Resultado** — **Continuar** aproveita o último quadro. Em **Comparar e recortar**, escolha a geração anterior do fluxo ou o movimento original disponível. Reproduza em conjunto, avance quadro a quadro, marque início e fim e ajuste o Corte de selfie. Baixar cópia MP4 preserva o original. Os ajustes duram até fechar a janela. [Comparador](plano-motion-control.md).
- **TikTok** — só para a conta dona: no vídeo pronto, **Publicar no TikTok** publica como «Somente eu» ou manda como rascunho, sem custo. [Contas](plano-tiktok-contas.md).
- **Roteiro e Máquina** — o fluxo de cenas, aprovação e montagem tem regras próprias. A seleção completa do gerador avulso ainda não foi incorporada à Máquina. [Storyboard](plano-storyboard-c3.md) · [montagem](plano-video-final.md).

## 5. Conferência sem custo

Rode `node --test scripts/teste-motion-e6.mjs scripts/teste-provador-p6.mjs` para conferir os contratos sem chamar a fal. Ao alterar o mapa, edite [a fonte](mapa/mapa.json), rode `npm run mapa:conferir -- --escrever` e depois `npm run mapa:conferir`. A [validação real da M1](plano-modelos-movimento.md) ficou com Jorge.
