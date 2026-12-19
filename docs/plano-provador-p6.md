# P6 — Inteligência do provador virtual

> Histórico. A [P6.2](plano-provador-p62.md) substitui a escolha automática de dois espelhos descrita abaixo.

Plano aprovado em 19/12/2026. Continuação da [P5](plano-provador-virtual.md#810-p5d--o-clique-do-dono-19122026--a-p5-fecha). P6a–P6f implementadas localmente. P6g aberta. Homologação paga reservada ao Jorge.

## Experiência

Ligar o Input de Produto com Frente e Costas, mencionar apenas `@soraiajully`, escolher Provador virtual comercial em Ajustes. A versão salva da personagem fornece uma imagem pela P5. A composição automática apresenta a frente e o reflexo traseiro da mesma peça. Texto livre opcional para personalizar. Preservar os demais modos, os projetos salvos, as proteções dos fornecedores e o preço mostrado antes do clique.

## Etapas e critérios de aceite

| Fase | Entrega | Prova |
|---|---|---|
| P6a | Comparar pedidos e receita commercial-1 com os resultados de 19/12 | Identificar conflitos e lacunas sem atribuir causas sem evidência |
| P6b | Reusar nome, descrição e lados disponíveis. Sem leitura obrigatória | Sem dados, usar peça genérica. Nunca inferir material, público ou tamanho |
| P6c | commercial-2 determinística para o provador. Modelo virtual adulta, identidade, peça, direção, fidelidade, restrições | Compilar com e sem texto. Preservar catálogo e estilos |
| P6d | Frente, costas, lateral, três quartos, detalhe ou dois espelhos | Sem contradições. Um celular, mesma pessoa e postura no reflexo. Frente + costas + lateral prioriza dois espelhos |
| P6e | Composição em Ajustes do provador, padrão automático. Ambiente e enquadramento separados ficam para avaliação posterior | Projetos anteriores abrem em automático. Bloquear combinações incompatíveis antes do gasto |
| P6f | Auditar versão, modelo, resolução, visual, referências, composição, texto e resultado | Separar recusa, erro técnico e motivo incerto. Sem nova tentativa ou troca de modelo automática |
| P6g | Testes locais sem rede e homologação real pelo dono | Validar referências, regressões e preço. Avaliar peça, identidade, pose e reflexo separadamente |

## P6a · diagnóstico local

[Registros agregados](plano-provador-virtual.md#810-p5d--o-clique-do-dono-19122026--a-p5-fecha) de 19/12. Nano Banana 0/12, GPT alta 5/9, duas gerações com a foto de corpo do visual Cereja. O relato sobre a redação não isola causalidade. Sem acesso aos nove pedidos individuais nesta revisão. A receita antiga força selfie frontal e proíbe reflexos adicionais. O compilador já emite os lados e usa uma descrição ou, na ausência dela, o nome traduzido. A P6 reutiliza esses dados. O exemplo de biquíni no campo vazio é apenas placeholder. A classificação do Canvas já distingue recusa explícita, bloqueio incerto, ausência de imagem e timeout.

## Situação local · 19/12

- **P6b e P6c.** Texto do produto pelo fluxo de leitura, descrição ou nome já existente, uma vez por grupo. Sem dados a direção usa roupa genérica. Receita `commercial-2` só no provador.
- **P6d e P6e.** A ordem das imagens pode variar. Marcar Frente e Costas no mesmo Produto. Só lado orienta perfil. Sem marcações, frontal. Escolher em Ajustes ou manter Automática. Expressões simples como “de costas”, “de lado” e “mostrando os detalhes da renda” orientam o automático. A interpretação é limitada a padrões explícitos. A prévia mostra a direção. A falta de referência exigida ou uma divergência reconhecida com o ajuste bloqueia a geração. O vídeo não herda o reflexo como prova das costas.
- **P6f.** `prompt_compiled.structure.receita` registra `composicao`, `origem_composicao` e `texto_complementar`. O registro de falha na chamada inclui `params.failure_reason`. Imagem inválida tem aviso próprio quando há código explícito. Demais campos de auditoria e preços preservados.
- **P6g.** Rodar `node scripts/teste-provador-p6.mjs` com Node 22.19. 25/25 verificações locais, incluindo o compilador, P5, agrupamento, nome, controles e prévia renderizados em React, erros e regressão de catálogo. O teste usa dados sintéticos e substitui a ação remota. Falta a validação interativa autenticada, o extrato e a avaliação visual pelo dono. Sem publicação.

## Protocolo pago exclusivo do dono

Manter visual Cereja, babydoll vermelho, GPT Image 2 via fal, 9:16, 1K, quantidade 1. Conferir preço por clique. Na média, uma frente, três repetições com frente e costas só com @, uma com direção manual. Teto de 5 × 50 = 250 ⚡. Avaliar antes de seguir. Na alta, três repetições só com @ e ambas as vistas, até 3 × 165 = 495 ⚡. Pior caso total pelos preços atuais de 745 ⚡. Nenhuma recusa deve debitar. Registrar resultados e extrato. Meta exploratória de 80% em amostra maior e variada, sem promessa de aprovação. Uma imagem gerada pode falhar na fidelidade.

## Retorno do dono · 19/12/2026

Após o ensaio local, Jorge confirmou no GPT Image 2 alta duas gerações com as duas vistas, uma com nome manual e outra após leitura. Houve uma recusa sem nome. O calcanhar levantado só no reflexo segue pendente. Sem estimativa de taxa de aceitação. [Próxima etapa e evidências](plano-produto-p61.md).
