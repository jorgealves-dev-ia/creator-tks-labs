# E6 · Motion Control no Arsenal

**E6 implementada em `859cca7`.** O primeiro vídeo pago saiu no Kling 2.6 Standard. A [M1](plano-modelos-movimento.md) ampliou a escolha para seis rotas em 22/12. O [guia](guia-de-geracao.md) descreve o uso atual. A proposta e as estimativas abaixo registram o desenho original. P6.5 dirige ações sem copiar um vídeo e tem validação própria.

## Experiência proposta na E6, antes da M1

Eu me gravo dando um passo lateral e voltando. No Arsenal, escolho **Inputs → Movimento → Enviar vídeo**. Recorto cinco segundos, vejo o trecho em repetição e salvo como “Passo lateral curto”. Em Gerar Vídeo conecto a foto pronta da personagem vestindo a peça em **Imagem de partida** e o trecho em **Movimento**. Confirmo **Copiar movimento · Kling 2.6 Standard · 5 s · 265 ⚡**. Só **Gerar vídeo** dispara o pedido. Na próxima peça, reutilizo o movimento e troco a foto. A transferência é aproximada. Conferir mãos, pés, produto e enquadramento.

- **Input de Pose e Ângulo** continua atuando na foto. A P6.5 orienta por ações quando não há vídeo guia. O novo card guarda um trecho e pode alimentar vários blocos, cada um com seu preço e clique.
- **Arsenal → Movimentos** abre a mesma galeria do card. Meus movimentos, Favoritos e Coleção do Arsenal. Começar pelos meus envios. Publicar exemplos próprios ou licenciados depois. Buscar por nome, ação, duração, plano e câmera. Miniatura, prévia muda, duração e origem. Sugerir passo lateral, ajuste de manga, meia-volta e caminhada. Não restringir por gênero.
- Guardar uma referência privada versionada ao trecho com nome e tags. Reutilizar sem duplicar mídia nem alterar projetos antigos ao editar. Remover da biblioteca preserva usos existentes e explica como excluir a mídia. Depois permitir selecionar vídeos já concluídos no Canvas e inserir o trecho a partir de um estilo.
- Em **Gerar Vídeo**, adicionar porta Movimento. Um fio sugere o modo e mostra modelos compatíveis, preço e duração do trecho. Exigir escolha explícita se houver troca de modelo. Pausar Ação do provador, Diretor e instruções de estilo conflitantes. Texto opcional apenas para acabamento, com prévia. Indicar que a entrada De costas não é enviada no Kling 2.6 e exigir confirmação para deixá-la inativa. Preservar fios e restaurar ajustes ao desconectar. Não converter costas em quadro final. Manter “Continuar deste vídeo” no resultado.
- Para o primeiro teste usar câmera fixa, corpo e cabeça visíveis, pose inicial próxima da foto e uma pessoa. Preferir imagem sem celular cobrindo o rosto. Para um giro, avisar que o modelo pode inventar o verso da peça. Para fidelidade de costas, manter o fluxo atual com segunda vista compatível.

## Catálogo e preço na pesquisa inicial

Valores projetados com tarifas públicas da fal. Cada link abre o modelo correspondente. Confirmar disponibilidade, cobrança de frações, mínimos e preço antes de habilitar. A fórmula do catálogo em [SQL](../supabase/migrations/20261214182206_catalogo_video_completo.sql#L152) usa o valor do clipe inteiro. Centavos = teto(USD × 550). Sparks = 5 × teto(centavos × 1,35 / 5). Assim, US$ 0,70 dão 385 centavos e 520 ⚡. Multiplicar 53 por 10 superestimava a conta.

| Modelo | US$/s | 4 s ⚡ | 5 s ⚡ | 10 s ⚡ |
|---|---:|---:|---:|---:|
| [Kling 2.6 Standard](https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control) | 0,070 | 210 | 265 | 520 |
| [Kling 2.6 Pro](https://fal.ai/models/fal-ai/kling-video/v2.6/pro/motion-control) | 0,112 | 335 | 420 | 835 |
| [Kling 3 Standard](https://fal.ai/models/fal-ai/kling-video/v3/standard/motion-control) | 0,126 | 380 | 470 | 940 |
| [Kling 3 Pro](https://fal.ai/models/fal-ai/kling-video/v3/pro/motion-control) | 0,168 | 500 | 625 | 1.250 |
| [SCAIL-2](https://fal.ai/models/fal-ai/scail-2) por segundo de saída | 0,20 | 595 | 745 | 1.485 |

Outros candidatos com imagem e vídeo a avaliar em separado, com preços simulados para cinco segundos faturados.

- [One-to-All 1.3B](https://fal.ai/models/fal-ai/one-to-all-animation/1.3b) por pose, 480p/580p/720p a US$ 0,03/0,045/0,06 por segundo, 115/170/225 ⚡.
- [One-to-All 14B](https://fal.ai/models/fal-ai/one-to-all-animation/14b) nas mesmas resoluções a US$ 0,06/0,09/0,12 por segundo, 225/335/450 ⚡. Validar campos de texto, duração e disponibilidade antes da comparação.
- [Marey Motion Transfer](https://fal.ai/models/moonvalley/marey/motion-transfer) por clipe a US$ 2,00 ou 1.485 ⚡. Usa texto e pode transferir composição junto com movimento.

Estrear com [Kling 2.6 Standard](https://fal.ai/models/fal-ai/kling-video/v2.6/standard/motion-control/api) pelo encaixe direto com foto e vídeo sem texto obrigatório. Usar character_orientation=video para movimento, aceitar até 30 s nessa orientação. A orientação image aceita até 10 s. Desligar keep_original_sound explicitamente conforme o [guia da fal](https://fal.ai/learn/devs/kling-video-2-6-motion-control-prompt-guide). Comparar [V3 Standard](https://fal.ai/models/fal-ai/kling-video/v3/standard/motion-control/api) se houver perda de identidade. A vinculação facial em modo video merece teste próprio. Não presumir suporte ao verso da peça.

## Ordem de entrega e critérios

1. **E6.1 · Card e trecho.** Upload autorizado, prévia, recorte explícito de 4 a 30 segundos inteiros na estreia, sem arredondar arquivo escondido. Arquivo longo pede recorte. Validar no servidor tipo real, tamanho, duração decodificada, dimensões mínimas de 340 × 340 e proporção da foto de 0,4 a 2,5. Remover áudio do trecho antes do envio. Armazenamento privado por usuário, RLS, URLs assinadas temporárias e limpeza de órfãos. Abrir, recortar e conectar sem chamar a fal.
2. **E6.2 · Biblioteca.** Salvar, buscar, favoritar, renomear, reutilizar e excluir. Validar isolamento entre contas, versão fixa, recarga do Canvas e referência removida. Não compartilhar gravações pessoais automaticamente.
3. **E6.3 · Gerar Vídeo.** Porta tipada, modo, prévia e restauração. Bloquear envio com duas referências de movimento, trecho indisponível, modo incompatível ou foto ausente. Projetos antigos abrem como antes. Simular todo o fluxo sem rede.
4. **E6.4 · Catálogo e fal.** Migration com modelo ativo e preços por duração inteira em ai_model_video_prices. Reusar a validação de [video-generate](../src/lib/generation/video-generate.ts), fila, webhook e ledger. Servidor confere titularidade, versão, duração real, preço e saldo antes de submeter. Se mudar o preço, pedir nova confirmação. Adaptador dedicado envia image_url e video_url. Testar banco de ensaio e provedor falso com duplo clique, retorno duplicado, falha, saldo insuficiente e arquivo adulterado. Um pedido por clique, débito único na entrega, sem repetição paga automática.
5. **E6.5 · Validação pelo dono.** Seguir [R1](runbook-conta-fal.md). Primeiro passo lateral de 4 s, estimativa US$ 0,28 e 210 ⚡ se o catálogo confirmar. Anotar teto antes do clique e conferir id, valor, silêncio, identidade, movimento e roupa depois. Só então decidir sobre ampliar o catálogo e publicar exemplos. Teste pago da P6.5 continua independente.


## Implementação local · 19/12/2026

Registro da prova inicial da E6.1 à E6.4, anterior ao primeiro teste pago. A referência pode exceder 30 s na origem. O trecho enviado tem 4 a 30 s inteiros, 50 MiB no máximo, sem áudio. O navegador recodifica com WebCodecs. Uma fonte sintética de 32 s a 24 fps com áudio revelou um quadro excedente no corte fracionário. Corrigido e conferido em 4 e 30 s no Chrome. 51 migrations passaram no PGlite. Catálogo ativo em produção após autorização. 8 s custam 420 ⚡. Sem envio real nessa prova local. A prévia usa canvas proporcional e controles de intervalo.

| Duração | 4 s | 5 s | 10 s | 15 s | 20 s | 30 s |
|---|---|---|---|---|---|---|
| Kling 2.6 Standard · Sparks | 210 | 265 | 520 | 785 | 1.040 | 1.560 |

Conferir com sessão real o envio de um vídeo autorizado, salvar, reabrir, favoritar e aplicar a outro projeto. Conectar foto e movimento, verificar pausa do Diretor e desconectar para voltar. A remoção da ficha não apaga a mídia. Pendentes a gestão de trechos sem uso e a coleção licenciada. A tentativa por data URI foi substituída pela URL assinada após o erro 422, conforme registro abaixo. Teste pago apenas pelo dono conforme R1.

### Próxima etapa · leitura de referência

O levantamento da VSL (05:04) e do vídeo de apresentação (04:10 e 07:43) sugere combinar galeria e fluxo de cenas. Categorias da primeira versão incluem Unboxing, POV e No Face. Exemplo de ficha de unboxing com três planos — apresentar embalagem, abrir em POV e experimentar. Salvar cada movimento de corpo como trecho independente. Usar o estilo e o roteiro para os planos de mãos ou produto sem pessoa visível.

Hoje a ficha é editável à mão. Planejar uma ação explícita “Analisar referência” com preço prévio, sem disparar no upload. Analisar vídeo autorizado, sugerir intervalos, gancho, ritmo, perspectiva, enquadramento, gestos, papel do produto e chamada final. Distinguir observações de hipóteses sobre desempenho. Revisar antes de salvar e adaptar ao produto e à personagem de destino. Direcionar trechos adequados ao Motion Control e os demais a estilos, Roteiro e Máquina. Sem cópia automática de voz, marca ou identidade da referência.

### 19/12/2026 · Prévia de vídeo incompatível

Quando o navegador só reconhece o áudio, o card tenta converter o vídeo localmente em MP4 H.264 com FFmpeg WebAssembly em worker (limite de entrada para a conversão de 256 MB). O arquivo original permanece no navegador. O botão de confirmação só aparece com duração válida. Chrome com vídeo sintético de 8,4 s passou de 0 × 0 para 360 × 640 e manteve a duração. Sem chamada à fal.

### E6 · Correção do 422 · 19/12/2026

A fila aceitou a submissão e o resultado detalhado da fal informou Video URL is invalid. Falha sem débito. O servidor agora envia em video_url uma URL HTTPS assinada por uma hora de uma cópia privada por geração, fora do prefixo editável. A conclusão tenta remover a cópia em sucesso ou falha. Resíduos ficam sujeitos à varredura geral. A referência da biblioteca permanece. Teste sintético via Range retornou 206 video/mp4, amostra removida. O dono confirmou a entrega em testes pagos.

### Primeiro teste pago concluído · Kling 2.6 Standard

O dono observou US$ 12,85 antes e US$ 12,29 depois na fal. Diferença estimada de US$ 0,56 em 8 s, equivalente a US$ 0,07/s. Estimativa por variação de saldo, sem conciliação da fatura por pedido. O Creator registrou um débito de 420 Sparks. A transferência acompanhou os braços, com instabilidade nas pernas. O teste seguinte usa o vestido longo da referência.

### 19/12/2026 · Saldo insuficiente no Gerar Vídeo

O cabeçalho identifica saldo insuficiente mesmo antes da geração. O aviso exibe saldo disponível, custo, diferença e link para o extrato em outra aba. Carteira de teste conciliada manualmente pelo critério de preços de vídeo. A estimativa não acompanha alterações futuras de saldo na fal.

### 19/12/2026 · Comparação e recorte no Resultado de vídeo

No card de vídeo, **Comparar e recortar** abre o resultado atual à direita e a geração de vídeo bem-sucedida imediatamente anterior do mesmo fluxo à esquerda, pela ordem dos pedidos. O histórico considera todos os blocos desse fluxo e a mesma conta e projeto. Em Motion Control, **Movimento original** usa o trecho salvo na geração, mesmo após trocar os fios. Sem anterior, a janela usa o trecho disponível ou abre só o editor.

A régua acompanha os quadros do resultado. Arraste sobre as miniaturas ou use as setas para comparar o mesmo instante. A reprodução é muda, com repetição e velocidades 1×, 0,5× e 0,25×. Marque início e fim para selecionar um intervalo, incluindo o quadro final. **Corte de selfie** aplica 114% de zoom e preserva a base do quadro. Ajuste o zoom e a posição vertical conforme a cena. **Baixar cópia MP4** exporta no navegador com a resolução do resultado. O Canvas conserva o original. As escolhas de edição duram até fechar a janela.

Ao copiar movimento, **Selfie · manter o olhar na tela do celular** acrescenta direção de olhar e continuidade da mão e do telefone. É opcional. Desde a M1, o botão de geração mostra o preço e a caixa de confirmação separada foi removida. Use uma imagem de partida coerente com o gesto. O modelo pode desviar o olhar. A opção não corrige vídeos já gerados e não faz chamada extra de IA.

No teste Cereja, o dono usou uma foto com telefone e cabelo solto. A mão chega ao cabelo no fim e o telefone se mantém visível. O rosto parcialmente coberto impede confirmar a direção exata do olhar. O trecho usado tem 8 s. O novo ajuste de olhar foi implementado depois desse teste.

## Conferência no Canvas autenticado · 22/12/2026

**Provado** em `localhost:5599`, no fluxo da Soraia (20 nodes, 14 fios, 0 por medir): geração anterior e movimento original abrem e andam juntos (720 × 1280, 8 s, 240 quadros); quadro a quadro, velocidade, marcação de trecho e Restaurar respondem; cópia de 2 s com Corte de selfie saiu em MP4 720 × 1280. **Corrigido:** `MotionPreview` e `MotionDetails` tinham a mesma chave no Input de Movimento; o aviso do React sumiu.

A orientação do olhar exige modelo com texto. A biblioteca usa arquivos privados no bucket `assets`. Leitura automática de cenas, coleção da plataforma e gestão de mídias sem uso continuam futuras.
