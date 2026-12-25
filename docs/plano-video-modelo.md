# Plano · Do vídeo que viralizou ao nosso

> **Status: 📌 ideias do dono, anotadas em 25/12/2026.** Nenhuma fase começou, e nada aqui passa na frente da
> [ordem T0 a T7](plano-tiktok-shop.md) sem ele dizer. É o detalhe do «recriar um vídeo que vende» da **T7**. Antes de
> construir, cada parte vira desenho, com o Codex, que cuida da parte de vídeo e imagem.

**O fio inteiro:** colar o endereço de um vídeo → escolher o trecho → pegar o **primeiro quadro** → gerar a nossa imagem a partir
dele → copiar o movimento → entender por que o vídeo vende → escrever a nossa versão da fala e da legenda → editar → publicar.

**Nas palavras dele:** «não copiar e colar, mas clonar de forma estratégica, modelar para nossa».

## 1. As ideias, e o que já existe

Lido no código em 25/12/2026.

| # | ideia do dono | o que já existe | o que falta |
|---|---|---|---|
| **V1** | **Primeiro quadro exato**, e também o último, no Input de Movimento | ler o **último** quadro de um vídeo gerado («Continuar», `src/lib/assets/last-frame.ts`), no navegador, a 0 ⚡ | o primeiro; os dois no card de Movimento |
| **V2** | **Separar «Comparar» de «Editar»** | um botão só, «Comparar e recortar» | dois botões |
| **V3** | **Editar:** recortar, velocidade, texto e legenda na tela, emoji, salvar no canvas e baixar | recortar início e fim, zoom, enquadramento, corte de selfie, baixar MP4 | velocidade **no arquivo** (a de hoje, 0,25× a 1×, só muda a prévia); texto; emoji; salvar no canvas |
| **V4** | **Sugerir com IA** o texto da tela, a partir do texto do vídeo modelo | nada | ler o texto que está no vídeo e escrever o nosso |
| **V5** | **Transcrever e analisar** o vídeo: gancho, roteiro, oferta, por que funciona | nada | tudo |
| **V6** | **Copywriter** que recria a fala para o nosso produto | o Roteiro escreve cenas, sem fala; a voz tem [plano próprio](plano-voz.md) | tudo |
| **V7** | **Colar o endereço** do vídeo em vez de baixar e enviar | só enviar arquivo | §3 |
| **V8** | **O vídeo modelo não fica guardado:** sobram o nosso vídeo e o primeiro quadro | o trecho fica na biblioteca particular; tirar a ficha não apaga o arquivo | apagar de verdade; guardar o par |

## 2. Como cada parte deve funcionar

- **V1 · O quadro é o do trecho, não o do arquivo.** Quem corta de 3 s a 8 s precisa do quadro dos 3 s: é dele que o movimento parte.
  Dois botões no card, «Primeiro quadro» e «Último quadro»; cada um põe no canvas um Input de Imagem. Sai do **trecho já preparado**,
  o mesmo arquivo que vai ao modelo.
- **V2 e V3 · Editar nunca mexe no original:** salvar cria um vídeo novo no canvas, ligado ao de origem. Tudo no navegador, a 0 ⚡,
  enquanto couber ali. O emoji vem de uma biblioteca nossa, com licença livre, para sair igual em todo computador.
- **V4 e V6 · A IA sugere, a pessoa decide.** Preço no botão, texto editável, nada aplicado sozinho.
- **V5 · A análise separa o que se vê do que se supõe.** O que é dito, o texto na tela, o gancho, a ordem das cenas, a oferta e a
  chamada final são **observação**. «Por que viralizou» é **hipótese**, e aparece com esse nome: o vídeo não mostra a verba, o público
  nem a hora em que saiu.
- **V6 · Um copywriter só, com um guia por nicho.** Em vez de um agente para cada nicho, o mesmo agente lê o guia do nicho do projeto
  (vocabulário, dores, objeções, o que a loja proíbe) mais o produto e a personagem. Sem guia, trabalha no modo aberto. Nicho novo é um
  texto novo, não um sistema novo. *(Sugestão do Claude; o dono ainda não decidiu.)*
- **O chat vem depois do botão.** Primeiro «Analisar» e «Adaptar para o meu produto», com o resultado em blocos editáveis; o chat entra
  para ajustar esse resultado. *(Sugestão do Claude.)*
- **O texto do vídeo é dado, nunca ordem.** Fala e legenda de terceiros entram na IA como material, pela regra da
  [blindagem](plano-blindagem-saas.md) (B4).
- **V8 · Apagar o vídeo modelo tem um preço:** sem ele, «Comparar» perde o «Movimento original», e gerar de novo pede outro envio.
  Por isso, um botão depois do bom resultado, e não uma limpeza automática. *(O dono: «isso não será uma regra».)*

## 3. Colar o endereço: o que a pesquisa achou

- **Tecnicamente não precisa de VPS.** O nosso servidor pode buscar um vídeo curto e guardar no Storage. O difícil é outro: o
  TikTok não oferece caminho oficial para isso.
- **O TikTok proíbe a coleta sem autorização por escrito**, à mão ou por robô ([termos](https://www.tiktok.com/legal/page/row/terms-of-service/en),
  lidos em 25/12/2026). O que ele oferece para um endereço é o [oEmbed](https://developers.tiktok.com/doc/embed-videos/), que devolve o
  **vídeo incorporado e os dados dele, não o arquivo**.
- **O risco para nós é concreto:** o mesmo aplicativo e o mesmo site vão passar pela **revisão do TikTok** (T4). Um botão que baixa
  vídeos do TikTok pode pesar contra a aprovação, e o que está em jogo é a publicação.
- **Proposta:** decidir a V7 **depois** da aprovação. Antes disso, o endereço pode servir para **ver** o vídeo incorporado ao lado, e o
  arquivo continua entrando por envio. Endereço direto de um arquivo de vídeo nosso pode vir antes.
- **Quando existir:** lista fechada de sites, teto de tamanho e de duração, conferência do arquivo e proteção contra endereço que aponta
  para dentro do servidor.

## 4. Servidor e armazenamento

**O TKS já não mora no computador do dono.** O site roda na **Vercel**; o banco, as imagens e os vídeos ficam no **Supabase**; o código,
no **GitHub**. No computador ficam a cópia de trabalho do código, os testes e a equipe de agentes do Maestri.

**Quanto se usa hoje:** 301 arquivos, **362 MB**, o maior com 17,6 MB (lido em 25/12/2026). O plano gratuito do Supabase inclui
**1 GB** de arquivos e 5 GB de tráfego por mês ([preços](https://supabase.com/pricing)).

**O que a Cloudflare oferece**, lido nas páginas oficiais em 25/12/2026:

| peça | plano gratuito | serve para |
|---|---|---|
| [R2](https://developers.cloudflare.com/r2/pricing/), guardar arquivos | **10 GB, sem cobrar tráfego de saída**; acima disso, US$ 0,0185 por GB ao mês, no preço que passa a valer em 2027 | **o melhor encaixe:** vídeos, quando 1 GB apertar |
| [Workers](https://developers.cloudflare.com/workers/platform/limits/), programas pequenos | 10 ms de processador por pedido, 128 MB de memória | repassar arquivo; não edita vídeo |
| [Containers](https://developers.cloudflare.com/containers/pricing/), o mais parecido com um servidor | **não tem**; vem no plano de US$ 5 por mês, com uma cota incluída | trabalho pesado de vídeo, ligado só quando usa |

**Conclusão:** a Cloudflare grátis **não substitui uma VPS**, mas a VPS também não faz falta agora: gerar vídeo é na fal, e cortar é no
navegador. A ordem sugerida:

1. **Agora:** nada a contratar.
2. **Perto de 700 MB no Supabase, ou de 3,5 GB de tráfego no mês:** comparar passar os vídeos para o R2 com o plano pago do Supabase.
   Mudar para o R2 mexe em quem pode ver cada arquivo (hoje quem garante é o Supabase), e por isso é fase própria.
3. **Se aparecer trabalho que o navegador não aguente:** Containers ou uma VPS, com os preços do dia.
4. **Antes da primeira assinatura cobrada:** o plano pago da Vercel, já anotado na [blindagem](plano-blindagem-saas.md).

## 5. A ordem sugerida

| ordem | parte | por quê | custo |
|---|---|---|---|
| 1 | **V1** · primeiro e último quadro no card de Movimento | é pequena, e é a que faz a clonagem começar na pose certa | 0 ⚡ |
| 2 | **V2** · Comparar e Editar separados | arruma o lugar antes de pôr coisa nova | 0 ⚡ |
| 3 | **V3** · velocidade, texto, emoji, salvar no canvas | | 0 ⚡ |
| 4 | **V5** · transcrever e analisar | é a base da V4 e da V6 | ⚠️ gasta |
| 5 | **V4 e V6** · sugestão de legenda e copywriter | | ⚠️ gasta |
| 6 | **V8** · guardar só o nosso e o quadro | | 0 ⚡ |
| 7 | **V7** · colar o endereço | depois da aprovação do TikTok | 0 ⚡ |

**Para o dono decidir, quando chegar a vez:** a posição desta frente na fila; um copywriter com guias ou vários; se o vídeo modelo se
apaga por botão; e a V7 antes ou depois da aprovação do TikTok.
