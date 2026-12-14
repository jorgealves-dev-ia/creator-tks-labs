# Plano — O Mapa do sistema

> **Status: ✅ aprovado pelo dono em 14/12/2026** («Sim, aprovo»), **com as quatro recomendações do §5**: o mapa
> mora no app, em `/mapa`, só para a conta do dono; as cinco camadas como estão; o `mapa:conferir` entra no ritual
> de fechamento da regra 8; e M0 e M1 em sequência, sem parar entre elas.
> **✅ M0 e M1 fechadas em 14/12/2026.** Abertas: M2 e M3 (§6).
> Pedido do dono, 14/12/2026, com prioridade sobre as outras frentes: *«um mapa que instrui o que se conecta com o
> que, o que está ligado a quê… para facilitar consultas, instrução, uso e visualização do que falta, do que está
> pendente, e ter uma ideia de projeção do que ainda podemos implementar… sincronizado com as documentações… como se
> fosse um Obsidian, só que no formato de um fluxo… para mim e para os agentes de IA poderem ler, identificar, trazer
> sugestão de melhorias, manutenção».* A referência é o **Mapa do sistema da Central de Grupos**
> (`Gerenciador de Grupos\apps\web\src\lib\system-map.ts` + `screens\system-map.tsx`).

---

## 1 · O que a Central de Grupos ensina — e onde este mapa precisa ir além

**O que ela faz bem, e copiamos:**

- **Um arquivo de dados e uma tela.** As peças, as ligações e os caminhos moram em `system-map.ts`; a tela só
  desenha. Cada peça tem *o que é*, *quando usar* e *o que vale saber*; cada ligação, *o que passa por ela*.
- **Jornadas** — «Começar do zero», «Enviar um produto agora» — que acendem o caminho no mapa, passo a passo.
- **O ponto verde do que está ligado agora**, lido do sistema vivo, não escrito à mão.
- **O botão que abre a tela de verdade** a partir do cartão.

**Onde ela não basta para o TKS — três diferenças:**

1. **Lá, um público só (quem usa o painel). Aqui, dois:** o Jorge, que quer ver *o que faz o quê* e *o que falta*;
   e os agentes, que precisam do *por dentro* — que arquivo, que função do banco, que documento, que regra.
2. **Lá, o mapa é só o presente. Aqui ele precisa mostrar o futuro:** o catálogo de 13/12, a fila, os 📌 que
   «não podem ficar de lado» — como peças apagadas, à espera.
3. **Lá, o mapa se mantém por uma frase** (*«ao criar um módulo novo, acrescente a peça aqui: manual velho
   engana»*). **Aqui, frase não é trava** — é a lição do `SAI ANTES DO COMMIT` e da aba escondida. Um mapa que pode
   ficar velho sem ninguém perceber é pior que nenhum, porque é lido com confiança.

---

## 2 · A proposta — *o mapa que se confere sozinho*

### 2.1 Um arquivo é a fonte; a tela e o texto saem dele

- **`docs/mapa/mapa.json`** — a fonte única. Validado por Zod na leitura (convenção da casa). Cada **peça** tem:
  `id`, `camada`, `zona`, `titulo`, `curto` (uma linha, no cartão), `oQueE`, `comoUsar`, `saberAntes[]`,
  **`status`** (✅ feito · 🟡 parcial · ⏳ na fila · ◌ projeção · ⏸ estacionado), **`frente`** (o `plano-*.md` que
  a governa), **`codigo[]`** (os arquivos), **`banco[]`** (tabelas e funções), **`docs[]`** (arquivo e seção),
  **`falta[]`** (o que está pendente, em uma linha cada) e `tela` (o endereço que o botão «Abrir» leva).
  Cada **ligação** tem `de`, `para` e *o que passa por ela*. Cada **jornada**, os passos.
- **`docs/MAPA.md`** — **gerado** do arquivo, nunca escrito à mão: a versão em texto, peça por peça, com as ligações
  e os links para os docs. **É o que os agentes leem** — e entra no índice do `CLAUDE.md`, logo depois do ESTADO e
  do ROADMAP.
- **`/mapa`** — a tela no app, desenhada com o mesmo **React Flow** do canvas (já é dependência: nada novo a
  instalar). O mapa de um estúdio de nodes é, ele mesmo, um canvas de nodes.

### 2.2 A trava: `npm run mapa:conferir` — 0 ⚡, sem rede

**É a ideia mais avançada, e o que faz o «sincronizado com a documentação» ser verdade em vez de promessa.** O
script lê o mapa e **fica vermelho** quando:

| o mapa diz… | …e a realidade diz outra coisa |
|---|---|
| um arquivo em `codigo[]` | o arquivo não existe (foi movido ou apagado) |
| um doc e seção em `docs[]` | o arquivo ou o título da seção não existe |
| uma tabela ou função em `banco[]` | nenhuma migration a cria |
| — | **existe uma rota em `src/app/`, um node em `components/nodes/`, um `plano-*.md` ou uma função da lista fechada do ledger sem peça no mapa** |
| uma ligação | aponta para uma peça que não existe |
| uma peça ◌ projeção | já tem código — então não é mais projeção |

E com `--escrever`, ele regera o `docs/MAPA.md`; sem a flag, **acusa se o `MAPA.md` estiver diferente do que o
arquivo geraria**. **Proposta: o `mapa:conferir` entra no ritual de fechamento da regra 8**, ao lado do `git grep`
— *toda etapa que cria tela, node, função de cobrança ou plano novo fecha com o mapa em dia, ou não fecha.*

### 2.3 As camadas — um mapa, cinco leituras

Os mesmos cartões, com um seletor no alto (como as abas de um Obsidian com filtro):

| camada | para quem | o que mostra |
|---|---|---|
| **Uso** *(abre nesta)* | o Jorge | as telas e os nodes do canvas, e o que sai de cada um — o fluxo do criador |
| **Por dentro** | os agentes | as ações do servidor, o compilador, a fila, o motorista, o webhook, a ingestão, as tabelas |
| **Dinheiro** | os dois | **todo caminho que pode gastar**, aceso em âmbar: o portão, a função que cobra, o ledger, o provedor — com R1–R4 no cartão. *É a camada que mais protege*: um agente que vai mexer em algo vê na hora se aquilo encosta em Spark |
| **Catálogo** | os dois | fornecedores → modelos → preços, ligados e desligados, e as **famílias** (um modelo, dois caminhos — a 8.7) |
| **Futuro** | os dois | as peças ◌ e ⏸: Voz, sincronia labial, avatar, Motion Control, estilos de vídeo, carrossel, MCP, publicação, Modo Rápido (estacionado), o painel de modelos — tracejadas, ligadas a onde vão encaixar |

### 2.4 O que está ligado agora — lido do banco

O ponto colorido do cartão vem do **banco vivo**, só leitura, sem custo: quantos modelos ligados e desligados (os
três vídeos de hoje aparecem **desligados**), saldo, última geração de cada tipo, fluxos abertos. O **status da
frente** (✅ 🟡 ⏳) vem do arquivo, que o `mapa:conferir` mantém honesto.

### 2.5 O painel do cartão

Clicou, abre ao lado: o que é, como usar, o que saber antes, **o que falta**, a frente e o status, os arquivos de
código, as tabelas e funções, **os links dos docs** e o botão **«Abrir»** para a tela de verdade.

### 2.6 Duas vistas que nascem de graça do mesmo arquivo

- **«O que falta»** — toda peça 🟡, ⏳ ou ◌, com os `falta[]` dela, na ordem da fila do ROADMAP. É o checklist
  visual que o dono pediu, e a pergunta que um agente faz antes de sugerir o próximo passo.
- **Jornadas** — como na Central: *Criar uma influencer* · *Imagem com produto* · *Roteiro → Máquina → filme* ·
  *Vídeo com voz* (esta ◌, a projeção da frente de Voz).

### 2.7 Mais adiante — o mapa por MCP

O 📌 MCP do catálogo (ROADMAP §2.1): quando o TKS tiver o servidor MCP dele, **o mapa é a primeira ferramenta** —
um agente de fora pergunta *«o que encosta em dinheiro?»* ou *«o que falta na frente de vídeo?»* e recebe a
resposta do arquivo. Fica como peça ◌ no próprio mapa.

---

## 3 · O primeiro inventário — o tamanho do mapa

Lido do código e do banco em 14/12/2026 (*rascunho; a M0 confere peça a peça*):

| zona | peças |
|---|---|
| **Entrar** | Login · Tela inicial (Clientes) · Conta · Galeria |
| **Canvas** | Fluxos (abas) · prateleira de Inputs (Imagem · Produto · Pose/Ângulo · Character Sheet) · Personagem (ficha, versões, canônicas, extração, `@`) · Gerar Imagem · Resultado · Gerar Vídeo · Roteiro · Máquina · Filme montado · Continuar pelo último quadro |
| **Por dentro** | compilador de prompt · tradução com cache · leitura de produto · fila de imagem · motorista de lote · rota de vídeo · webhook da fal · reconciliação · ingestão de assets e miniaturas |
| **Dinheiro** | carteira · ledger · `record_generation` · `record_extraction` · `record_product_reading` · `submit_video_generation` · `complete_video_generation` · `record_montage` · preços do catálogo · trava de vida do túnel |
| **Catálogo** | fal · Google · Anthropic · 17 modelos (12 ligados) · preços de imagem, texto e vídeo · famílias |
| **Futuro** | Voz · sincronia labial · avatar · Motion Control · estilos de vídeo · carrossel · MCP · publicação · Modo Rápido ⏸ · painel de modelos (A5) · os 9 formatos × 4 estilos |

**~60 peças**, 14 rotas, 11 nodes, 21 tabelas, 37 funções do banco, 22 documentos (fora este plano). Na camada **Uso** ficam uns 20
cartões — o tamanho da Central —; o resto aparece nas outras camadas.

---

## 4 · As fases

| fase | entrega | prova | custo |
|---|---|---|---|
| **M0** | `docs/mapa/mapa.json` com o inventário inteiro · `npm run mapa:conferir` · `docs/MAPA.md` gerado · linha no índice do `CLAUDE.md` | o conferidor **verde**, e **vermelho→verde**: apagar uma peça, renomear um arquivo citado e quebrar um link fazem ele acusar; desfeito, volta a verde | 0 ⚡ |
| **M1** | a tela `/mapa` — cartões, ligações, camadas, painel do cartão, jornadas, «O que falta» | validação de tela em `localhost:5599` (com o bastão do navegador), número por item | 0 ⚡ |
| **M2** | o ponto «ligado agora», lido do banco | os números do mapa batem com uma leitura do MCP | 0 ⚡ |
| **M3** | o `mapa:conferir` no ritual da regra 8 · a vista «O que falta» ligada à fila do ROADMAP | a primeira etapa seguinte fecha com o mapa em dia | 0 ⚡ |

**Nenhuma fase encosta em dinheiro:** nenhuma chama provedor, nenhuma escreve no banco. Sela com prova estrutural e
de tela, e vai para produção no mesmo dia (regra 8).

---

## 5 · Perguntas que só o dono responde

1. **Onde o mapa mora.** *Recomendação:* dentro do app, em `/mapa`, com um botão na barra do topo — e **só para a
   conta do dono** por enquanto (o mapa mostra caminhos de dinheiro e de código; o usuário final não precisa).
   *Alternativa:* uma página à parte, fora do app.
2. **As cinco camadas** (Uso · Por dentro · Dinheiro · Catálogo · Futuro) — ficam assim, ou alguma sai ou muda?
3. **O `mapa:conferir` no ritual de fechamento** (regra 8): toda etapa fecha com o mapa em dia. *Recomendação:* sim
   — é o que faz o mapa não envelhecer.
4. **O que vem primeiro, se for preciso escolher:** a M0 sozinha (o arquivo, o texto e a trava) já serve os
   agentes; a M1 é a tela para o dono. *Recomendação:* M0 e M1 em sequência, sem parar entre elas.

---

## 6 · Status

| fase | status |
|---|---|
| plano | ✅ aprovado em 14/12/2026, com as quatro recomendações |
| M0 | ✅ **14/12** — `docs/mapa/mapa.json` (63 peças, 94 ligações, 4 jornadas, 5 camadas), `docs/MAPA.md` gerado, `npm run mapa:conferir` (cobre 15 rotas, 11 nodes, 22 tabelas e as 4 funções do ledger); vermelho→verde **16 de 16**, duas rodadas |
| M1 | ✅ **14/12** — `/mapa` com as cinco leituras, o painel do cartão, os caminhos e «O que falta»; só para a conta dona (`platform_owners`, migration em produção, ensaio 12 de 12); build verde; a Futuro mostra, em segundo plano, onde cada projeção encaixa. **Validada no Chrome, perfil «Jorge Alves - DevIA», porta 5599**: esperado (do `mapa.json`, pelas regras do `layout.ts`) = tela nas cinco camadas — Uso 23 cartões · 28 ligações · 5 zonas · falta 6; Por dentro 36 · 44 · 8 · 4; Dinheiro 25 · 29 · 8 · 4; Catálogo 9 · 8 · 2 · 4; Futuro 20 (8 de contexto) · 18 · 6 · 12 —, 0 por medir, 0 erros no console; `?camada=dinheiro&peca=gerar-video` abre o painel certo; «Fechar» tira a peça do endereço; o caminho «Imagem com produto» acende 5 cartões numerados e 4 ligações; sem login, 307 para `/login`. **Não provado na tela:** a conta que não é dona (404) — não há segunda conta. **Achado visual:** a lista «O que falta» aberta fica por cima de um caminho aceso. Evidência: `scratchpad\evidencias\mapa-m1\numeros-tela-m1.md`. **Segunda passada na tela, 14/12 à tarde — três consertos:** (1) **a câmera vai à peça escolhida** — clique ou `?peca=`: zoom 0,27 → 0,81 (antes, numa camada de 8 colunas, o painel abria e o quadro continuava ilegível); (2) **o caminho é uma fila, um cartão por passo** — «Criar uma influencer» mostra 1·2·3·4 (a Personagem está nos passos 1 e 3; antes, 3 cartões e o passo 3 sem número); (3) **ligação na mesma coluna, ou para trás, chega pelo lado do cartão**, sem cruzá-lo. As cinco camadas outra vez iguais ao layout, 0 por medir, 0 erros no console. Evidência: `scratchpad\evidencias\mapa-m1\tela-validada.md` |
| M2 | — |
| M3 | 🟡 o `mapa:conferir` já está no ritual da regra 8 e nos Comandos do `CLAUDE.md` (14/12); falta ligar «O que falta» à ordem da fila do ROADMAP |
