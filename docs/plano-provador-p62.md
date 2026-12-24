# P6.2 — Direção fotográfica do provador

> Implementada em `0a77ea6`. A [P6.3](plano-provador-p63.md) acrescentou a preparação da traseira a partir da frente.

Aprovada em 19/12/2026. [P6](plano-provador-p6.md) e [P6.1](plano-produto-p61.md) continuam no mesmo trabalho local. Provas pagas exclusivas do Jorge.

## Evidência e decisão

No teste do dono com card limpo, a leitura v3 preencheu dois campos, sem aviso de público. O GPT Image 2 alta 1K entregou a foto. No reflexo, os pés e a orientação do telefone divergiram. A captura e o relato registram um clipe concluído no Veo 3.1 Lite, 720p, 4 s, som desligado. Não houve avaliação quadro a quadro. Uma falha na foto pode reaparecer no vídeo.

As referências informam o corte da roupa. A composição define o quadro. Marcar mais vistas nunca deve acrescentar outra pessoa, outro espelho ou outra geração.

## Entregas e provas

1. **Direção.** Com @ e Produto, usar selfie frontal no espelho, celular cobrindo o rosto, sem segundo espelho. Frente, Costas e Lado continuam disponíveis em qualquer ordem. Se só houver lados marcados incompatíveis com a vista, indicar o ajuste antes de gastar.
2. **Ajustes.** Distinguir selfie e câmera fixa. Segundo espelho desligado por padrão, explícito na selfie e válido apenas com Frente e Costas do mesmo card. Preservar escolhas explícitas anteriores. Automático antigo adota o novo padrão. Oferecer vistas individuais, inclusive Costas, sem disparo em lote. A prévia gratuita deve indicar a direção efetiva.
3. **Identidade e receita.** Mesma regra para qualquer gênero. Selecionar corpo na selfie, rosto na frontal de câmera fixa e costas na vista traseira quando disponíveis. Preservar Pose, Cenário, texto, produto e versão da personagem. Registrar a captura e o segundo espelho separadamente do sinal de costas do vídeo.
4. **Validação.** Testar compilador, seleção de identidade, avisos antes do gasto, controles, referências invertidas, catálogo e fluxo anterior. Sem chamada paga. Jorge pode conferir as prévias e, se desejar, gerar uma frontal e depois uma traseira, uma por clique. Conferir o preço no botão. Até 165 ⚡ por imagem na configuração anterior, até 330 ⚡ pelas duas. Leitura e vídeo dispensáveis nesta prova.

## Integrações e sequência

- Hoje o [Gerar Vídeo](MAPA.md#gerar-video) recebe Resultado de partida, De costas quando o modelo aceita e Texto. O adaptador define o papel da segunda vista. Não presumir quadro final nem giro garantido. “Continuar deste vídeo” extrai o último quadro. O reflexo comercial não substitui uma imagem traseira independente.
- **P6.3 proposta.** Avaliar o reaproveitamento de Preparar a imagem de costas para derivar outra vista mantendo roupa, visual, enquadramento, luz e cenário. Hoje duas gerações independentes podem divergir.
- **P6.4 proposta.** Integrar as vistas ao bloco de vídeo já existente conforme as capacidades do modelo. Manter a opção de clipes sem fala. Prever o custo individual antes de cada envio.
- **Arsenal.** Aprofundar as bibliotecas a partir dos Inputs de Pose/Ângulo e Cenário, com exemplos variados e upload próprio. Motion Control segue em E6 com Input de Movimento, vídeo de referência próprio ou autorizado e avatar sintético. Avaliar movimento e identidade separadamente, sem prometer cópia exata.
- **Publicação futura.** Entrada de produto do TikTok Shop, associação do item ao vídeo, música licenciada, publicação imediata ou agendada dependem de capacidades e permissões a validar. Fora da implementação P6.2.

## Estado local

Implementadas as quatro entregas locais. Receita `commercial-3`, com `captura`, `composicao` e `segundo_espelho` no registro. O sinal `espelho` do vídeo permanece nulo. A prévia indica a direção e o histórico lê a escolha salva. Controle em Ajustes → Provador virtual comercial → Captura.

- Automática com só @ pede uma selfie frontal. Direções curtas como “de costas” podem mudar a vista. “Frente e costas” sozinho pede esclarecimento na tela. O segundo espelho requer ativação na selfie. Ao mudar para câmera fixa, o espelho desliga.
- Câmera fixa começa frontal com rosto visível. As demais vistas disponíveis são Costas, Lateral, Três quartos e Detalhe. Na selfie o celular cobre o rosto. Lateral, três quartos e detalhe mantêm o rosto fora do quadro. Se só houver foto traseira ou lateral identificada, escolher a vista correspondente. Não há troca automática de modelo ou débito extra.
- Para vídeo, ligar o Resultado frontal em Imagem de partida e arrastar a outra foto diretamente até De costas. Se a fonte for Produto, marcar a traseira. Conferir suporte no modelo. Um resultado comercial de costas não recebe o estilo de vídeo de outra receita.
- 42/42 testes locais com `node scripts/teste-provador-p6.mjs`, incluindo renderização React dos controles, histórico e conexões com as portas do vídeo. Typecheck e mapa verdes. Pendente a inspeção no estúdio autenticado e o clique pago do dono. A instrução de uma vista reduz a complexidade da cena, sem garantir que o gerador siga todos os detalhes.

## Retorno do dono

Selfie natural aprovada com uma geração real. Teste de câmera fixa adiado para poupar créditos. A [P6.3](plano-provador-p63.md) reaproveita a frente existente.
