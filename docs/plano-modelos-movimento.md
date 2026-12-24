# Copiar movimento com mais modelos

> **Status: ✅ aprovado pelo dono em 22/12/2026 («Pode começar»). 🟡 M1 em produção, com o catálogo
> ligado; Jorge validará qualidade e cobrança por modelo.** Pedido dele: todos os modelos que copiam movimento de
> verdade, no mesmo desenho de escolha do Gerar Vídeo comum. Continuação da [E6](plano-motion-control.md).

## 1. O que a pesquisa achou

Lido em 22/12/2026 na ficha de cada modelo na fal (`https://fal.ai/models/<rota>/llms.txt`) e nos guias dos fabricantes.
**O dono tinha razão:** copiar movimento não é exclusivo do Motion Control. Antes da M1, o código limitava a escolha a um modelo
(`MOTION_ROUTE`). São dois caminhos:

- **Dedicado** — recebe foto e vídeo, sem precisar de texto. Feito para isso.
- **Por referência** — recebe foto, vídeo e uma frase («faça a pessoa da imagem 1 repetir o movimento do vídeo 1»). É o
  que se faz nos chats. Documentado pelos fabricantes: guia do [Kling 4.0](https://kling.ai/document-api/api/usage-guide/kling-4-0-prompt-guide.md),
  «Action Reference»; guia da [ByteDance](https://docs.byteplus.com/docs/en/modelark/seedance-2-0-prompt-guide.md), «Motion reference».

Preço de um clipe de **8 s com 8 s de referência**, 720p quando o modelo deixa escolher, pela fórmula do catálogo
(US$ × 550, × 1,35, múltiplo de 5). **Muitos cobram também os segundos do vídeo de referência**; a conta já inclui isso.

| Modelo | Rota na fal | Caminho | Trecho aceito | US$ | ⚡ 8 s |
|---|---|---|---|---:|---:|
| DreamActor 2 | `fal-ai/bytedance/dreamactor/v2` | dedicado | até 30 s | 0,40 | **300** |
| Wan Motion | `fal-ai/wan-motion` | dedicado | sem limite na ficha | 0,60 | **450** |
| Kling 2.6 Standard (hoje) | `fal-ai/kling-video/v2.6/standard/motion-control` | dedicado | até 30 s | 0,56 | **420** |
| Kling 2.6 Pro | `fal-ai/kling-video/v2.6/pro/motion-control` | dedicado | até 30 s | 0,90 | **670** |
| Kling 3.0 Standard | `fal-ai/kling-video/v3/standard/motion-control` | dedicado | até 30 s | 1,01 | **750** |
| Kling 3.0 Pro | `fal-ai/kling-video/v3/pro/motion-control` | dedicado | até 30 s | 1,34 | **1.000** |
| Kling 4.0 Flash | `kling/v4/flash/reference-to-video` | referência | 3 a 20 s | 1,01 | **750** |
| Flux 3.1 | `blackforestlabs/flux-3.1/reference-to-video` | referência | usa os 20 s iniciais | 1,04 | **775** |
| PixVerse V7 | `pixverse/v7/reference-to-video` | referência | 3 a 30 s | 1,14 | **850** |
| Seedance 2.0 Mini | `bytedance/seedance-2.0/mini/reference-to-video` | referência | 2 a 15 s, até ~720p | 1,45 | **1.080** |
| Kling 4.0 | `kling/v4/reference-to-video` | referência | 3 a 30 s | 1,50 | **1.120** |
| Wan 3.0 | `alibaba/wan-3.0/reference-to-video` | referência | até 15 s | 1,60 | **1.190** |
| Seedance 2.6 Flash | `bytedance/seedance-2.6/flash/reference-to-video` | referência | 2 a 30 s | 1,94 | **1.440** |
| Seedance 2.6 | `bytedance/seedance-2.6/reference-to-video` | referência | 2 a 30 s | 4,84 | **3.595** |

O Seedance cobra por tokens; o valor é estimado pela fórmula da ficha. A ficha do 2.6 Flash repete «without video input»
nos dois preços; usamos o segundo, menor, como o de vídeo — **confirmar antes de ligar**. O Flux está em promoção até
06/01/2027; o catálogo usa o preço cheio.

**Corrigido em 22/12:** o Wan Motion constava a 360 ⚡. A fal conta o segundo dele a 24 quadros, e os nossos trechos têm 30:
8 s custam 10 segundos de cobrança, **450 ⚡**. O servidor recusa trecho com mais de 30 quadros por segundo.

### O que fica de fora, e por quê

- **Veo 3.1 — não copia de um vídeo.** Na [documentação do Google](https://ai.google.dev/gemini-api/docs/veo) e na fal,
  a referência dele é só imagem. Na API do Gemini as versões preview foram desligadas em 22/10/2026.
- **Gemini Omni Flash 1.2**, o sucessor — aceita vídeo, mas o [Google limita a 3 s cada](https://ai.google.dev/gemini-api/docs/omni#limitations)
  e diz que serve melhor à aparência. A fal anuncia 15 s; vale o fabricante. O nosso trecho mínimo é 4 s. Reavaliar.
- **Só imagem como referência:** Vidu Q4, Grok Imagine 1.5, Happy Horse 1.1, Muse Video 2 (referência).
- **Kling 4.5 Preview** — a fal não tem rota de referência dele.
- **Troca de pessoa** (Recast Pro, H3 Max Recast) — mantém o cenário do vídeo original e troca quem aparece. É outra
  função; fica anotada, não entra aqui.

**Não achado em fonte oficial:** a regra da ByteDance sobre rosto realista na referência. O Seedance pode recusar; recusa
não cobra. Só o uso responde.

## 2. A tela

O quadro «Copiar movimento · Kling 2.6 Standard» dá lugar à **mesma barra do Gerar Vídeo comum** (`VideoConfig`): modelo
na janela, qualidade, proporção. Muda só o que precisa mudar:

- a lista mostra apenas os modelos que copiam movimento, com o preço **daquele trecho**;
- modelo que não aceita a duração do trecho aparece apagado, dizendo o limite;
- a duração é a do trecho, sem menu; opção única aparece fixa;
- **sem a caixa «Usar este modelo e trecho»**: o preço passa a ficar no botão, como no resto do sistema. O servidor
  continua recusando se o preço mudou entre a tela e o clique (`expectedSparks`);
- a opção de olhar para o celular fica. Sai sem áudio, como hoje; o som fica para depois.

## 3. Fases

| Fase | Entrega | Prova | Status |
|---|---|---|---|
| **M0** | o fio do Resultado de vídeo volta a aparecer | tipos e lint; na tela | 🟡 visto na página de teste com o bloco real; falta o canvas do dono |
| **M1** | a barra de escolha + os 5 dedicados novos | pedido de cada modelo sem rede, banco de ensaio, tela a 0 ⚡; depois um clique do dono | 🟡 em produção desde 22/12, migration aplicada; falta a prova real por modelo |
| **M2** | os 8 por referência, com a frase de cópia escrita por nós | igual à M1 | ⬜ |
| **M3** | comparar resultados e tirar da lista o que não prestar | os vídeos do dono | ⬜ |

**Por dentro.** `MOTION_ROUTE` virou uma lista de rotas, cada uma com o formato do pedido, os limites do trecho e a frase.
Migration que só insere modelos e preços (`ai_models`, `ai_model_video_prices`), um preço por duração e qualidade.
Nenhuma função de cobrança muda: `submit_video_generation` e `complete_video_generation` já leem o catálogo.

### M1, como ficou

- `lib/video/motion-models.ts` é a lista fechada das rotas; o formato de cada pedido mora em `lib/providers/fal.ts`.
- **DreamActor 2 não lê texto:** o texto ligado fica fora do pedido e o bloco avisa; «Olhar no celular» fica apagado. O
  servidor recusa se chegar texto. A foto vai em JPEG até 4,5 MB, com lado menor de 480 px ou mais.
- **Proporção:** a foto é recortada por nós antes de ir. Não achei em fonte oficial se quem manda no quadro do Kling e do
  Wan é a foto ou o trecho; por isso a tela sugere um trecho na mesma proporção.
- 720p no Standard e 1080p no Pro vêm das opções do próprio Kling; a fal não escreve isso na ficha.
- O modelo de movimento é guardado à parte (`motionModelId`): soltar o fio devolve o modelo comum de antes.
- **Ordem de ligar: primeiro o código no ar, depois a migration `20261222165758_modelos_movimento`.** Feito nessa ordem em 22/12. O código
  anterior mostraria os cinco na lista do Gerar Vídeo comum, onde eles não funcionam.

## 4. Dinheiro

- Toda a construção é a **0 ⚡**. Nenhum clique pago é do Claude.
- O primeiro clique é do dono, num vídeo para valer. **Pior caso: o preço do botão, uma submissão.** Sugestão: o mesmo
  trecho do vestido no **Kling 3.0 Pro, 1.000 ⚡**, para comparar as pernas com o 2.6.
- Conferir na fal o valor de cada modelo no primeiro uso, sobretudo nos que cobram a referência e no Seedance.

## 5. Validação real da M1 · reservada a Jorge

O ensaio do banco passou em 34/34 verificações. O catálogo passou de 29 para 34 modelos e de 688 para 823 preços de vídeo. O registro de ativação preservou os preços antigos, 147 lançamentos, 8.240 ⚡ e 781 gerações. A prova local dos pedidos cobriu seis rotas. O [teste anterior do Standard](plano-motion-control.md) não valida as cinco novas.

| Modelo | Qualidade | Débito no Creator | Fatura fal por pedido |
|---|---|---|---|
| Kling 2.6 Pro | Pendente | Pendente | Pendente |
| Kling 3.0 Standard | Pendente | Pendente | Pendente |
| Kling 3.0 Pro | Pendente | Pendente | Pendente |
| DreamActor 2 | Pendente | Pendente | Pendente |
| Wan Motion | Pendente | Pendente | Pendente |

1. Usar a mesma imagem e o mesmo trecho para comparar. Anotar duração, configuração e teto em Sparks antes de cada clique. Se o botão divergir, parar.
2. Registrar o identificador do pedido, a entrega e o débito único no extrato. Conferir o custo em USD por pedido na fal. Uma variação de saldo é apenas estimativa.
3. Avaliar identidade, roupa, mãos, pernas, enquadramento, fidelidade ao gesto e olhar quando aplicável. Registrar falhas e manter pendente qualquer coluna sem evidência. Não repetir automaticamente.
