# P6.4 — Conferência das vistas no vídeo

19/12/2026. Continuação da [P6.3](plano-provador-p63.md). O dono gerou a traseira, conferiu o bloco compartilhando Produto e confirmou o reconhecimento da porta. O telefone pode ficar oculto atrás do tronco. Os braços parecem mais baixos, então a continuidade do gesto segue em avaliação. A miniatura de partida da captura parece a imagem anterior com reflexo. O jogador mostra o último vídeo entregue e não identifica sozinho a próxima partida.

1. Ler o identificador da frente vinculada no pedido gravado da traseira. Usar o histórico com RLS para cartões antigos. Não deduzir o par pela posição dos blocos.
2. Comparar com a imagem de partida antes do clique. Sinalizar par correspondente, divergente ou sem confirmação. Permitir ao usuário ligar a frente original se o cartão existe. Não trocar fio sozinho nem bloquear usos intencionais.
3. Manter a entrada De costas e a verificação de suporte do modelo. No adaptador Kling 3, a partida vai em start_image_url e a segunda vista em elements, como referência. Sem promessa de quadro final ou giro automático.
4. Validar localmente sem chamar provedores. Só Jorge testa vídeo pago se desejar. Verificar o preço do botão, 315 ⚡ na captura de Kling 3.0 Standard, 720p, 5 s, sem som. Uma submissão, nenhuma tentativa automática.

## Estado local
Implementada a conferência para Resultado de costas do provador quando a segunda vista está em uso. Cartões da P6.3 consultam a geração gravada sob RLS. Os novos guardam o identificador da origem. Se o cartão original está no Canvas, a ação manual usa o fluxo normal de conexão. A checagem não avalia semelhança visual nem obriga o usuário a trocar a partida. 48/48 testes locais, typecheck e lint dos arquivos alterados passaram. Pendente conferir no Canvas autenticado do dono. Nenhum teste pago feito pelo agente.


**Homologação do dono, 19/12.** O aviso apareceu e Usar a frente original como partida reconectou o fio corretamente. Fechamento autorizado. A qualidade do movimento ainda não foi medida.
