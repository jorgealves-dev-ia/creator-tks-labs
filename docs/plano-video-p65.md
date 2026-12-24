# P6.5 — Direção de movimento no Gerar Vídeo

19/12/2026. Implementação incorporada em `ea8e013` após [P6.4](plano-video-p64.md), commit 0a77ea6. Testes pagos exclusivamente pelo dono.

## Experiência

Em Gerar Vídeo → Ajustes, escolher Ação do provador. A opção Fluxo atual preserva os projetos anteriores e o Diretor dos estilos. Ao escolher uma ação, a direção automática assume o movimento, pausa o estilo sem apagar a escolha e mantém o Input de Prompt como complemento. A prévia em português informa começo, gesto e fim sem chamada externa. A configuração do som continua no bloco. Sem fala na receita de provador.

| Escolha | Ação |
|---|---|
| Automática | Na ausência de instrução, leve mudança de peso e retorno à posição inicial. Com texto, a frase dirige a ação. Conectar costas não impõe giro. |
| Mostrar a lateral | Virar um quarto de volta e sustentar o perfil |
| Mostrar as costas | Virar meia volta e terminar de costas |
| Ajustar a peça | Usar a mão livre no tecido, preservando o telefone quando presente |
| Giro completo | Passar pela lateral e pelas costas até voltar à frente |

## Implementação e provas

1. Seletor compacto e resumo no bloco. Mostrar quando a direção está pausada. Usar chaves fechadas no pedido, sem nova chamada de IA para montar o movimento.
2. Validar no bloco e no servidor. Meia volta e giro completo exigem a vista traseira em uso por modelo compatível para preservar a peça. Sem troca automática de modelo. Para giro curto, sugerir mais tempo sem alterar preço. P6.4 continua conferindo a origem.
3. Compilar uma tomada com duração escolhida, posição inicial, ação e final, continuidade de mãos, telefone, roupa e ambiente. Respeitar limite do fornecedor e guardar a ação no histórico. Preservar tradução de texto livre, suporte à segunda vista, som e cobrança existentes.
4. Exercitar localmente todas as ações, direção por texto, mudança de modelo, referências e regressões. Validar no Canvas antes da publicação. Só o dono gera, uma submissão pelo preço do botão. A captura anterior indicava 315 ⚡ para Kling 3.0 Standard, 720p, 5 s, sem som. Não gastar para testar agora.

## Arsenal

O Input de Pose/Ângulo continua orientando a imagem. O Input de Movimento em vídeo é a E6 de Motion Control, com upload próprio ou autorizado, validação de duração, suporte do adaptador e custo específico. Quando estiver disponível, o vídeo dirigirá a trajetória e pausará a ação automática. A biblioteca poderá reunir movimentos reutilizáveis. Não criar porta sem processamento nesta fase.

## Estado local

Seletor e resumo em português implementados. As cinco ações usam a receita provador-video-1 no servidor. Duração menor que seis segundos no giro exibe sugestão. Sem ação selecionada, a chave não viaja. O estilo anterior volta ao selecionar Fluxo atual. Aplicar outro estilo da biblioteca retorna ao fluxo de estilos. O texto livre usa a tradução existente. Cada ação é registrada em movimento_provador e nos parâmetros da geração.

55/55 testes com `node scripts/teste-provador-p6.mjs`, incluindo seleção, segunda vista, gesto por texto e limite do prompt. Typecheck, lint dos arquivos e mapa verdes. Na prova automatizada inicial não houve sessão autenticada nem envio. A conferência de interface pelo dono está registrada abaixo. Para conferir sem gastar, alternar as opções no bloco com o par já ligado, observar a prévia e testar a troca para modelo sem segunda vista. Não clicar em Gerar.

O dono conferiu a interface e autorizou commit e push. O teste pago de movimento fica para depois, a cargo do dono.
