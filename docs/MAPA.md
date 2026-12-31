# MAPA DO SISTEMA

> **Gerado de [`docs/mapa/mapa.json`](mapa/mapa.json) por `npm run mapa:conferir -- --escrever`. Não editar à mão** —
> editar o JSON e regerar. A trava acusa quando este arquivo e o JSON divergem, e quando o código, o banco ou os docs
> mudam sem o mapa acompanhar. Plano: [`plano-mapa-sistema.md`](plano-mapa-sistema.md).

**Atualizado em 2026-12-30** · 76 peças · 130 ligações · 5 jornadas.

**Status:** ✅ feito · 🟡 parcial · ⏳ na fila · ◌ projeção · ⏸ estacionado

## As camadas

| camada | o que mostra | peças |
|---|---|---|
| **Uso** | As telas e os nodes do canvas, e o que sai de cada um — o fluxo de quem cria. | 29 |
| **Por dentro** | O servidor, o compilador, a fila, o motorista, o webhook, a ingestão e o banco — onde mora cada peça. | 41 |
| **Dinheiro** | Todo caminho que pode gastar Spark ou dinheiro no provedor. Antes de mexer em qualquer peça daqui: R1–R4 do CLAUDE.md. | 27 |
| **Catálogo** | Fornecedores, modelos, preços e famílias — o que está ligado e o que está desligado. | 10 |
| **Futuro** | O que ainda não existe: a fila, o catálogo a estabelecer e o que «não pode ficar de lado» — com as peças de hoje onde cada uma vai encaixar, em segundo plano. | 19 |

## O que falta

| peça | status | o que falta |
|---|---|---|
| [Mapa do sistema](#mapa) | 🟡 parcial | O ponto «ligado agora», lido do banco (M2) · «O que falta» ligado à ordem da fila do ROADMAP (M3) · A lista «O que falta» aberta cobre os primeiros cartões de um caminho aceso |
| [Equipe de agentes](#equipe) | 🟡 parcial | O dono dizer se as fases O1 e O2 fecham · O primeiro andar em paralelo (O2) · A partitura do espaço de trabalho, que só se cria a pedido do dono (O3) |
| [Personagem (@)](#personagem) | ✅ feito | A voz da personagem (identidade de voz na ficha) — frente de Voz |
| [Gerar Vídeo](#gerar-video) | 🟡 parcial | A mesma configuração na Máquina (A1) · «Voz e fala»: a voz escolhida no bloco (V3) |
| [Criar um vídeo](#criar-um-clipe) | 🟡 parcial | O primeiro vídeo pago, clique do dono: Veo 3.1 Lite, 4 s, 720p, com som = 150 ⚡ |
| [Máquina](#maquina) | 🟡 parcial | Escolher o modelo de vídeo na Máquina (A1): desenho pronto em 29/12/2026, em espera a pedido do dono · A pergunta 0.3 — a aba escondida |
| [Filme montado](#filme) | ✅ feito | Juntar vídeos do Veo com som: hoje a montagem falha (4 de 4 combinações, 29/12/2026). O conserto juntou 4 de 4 numa cópia e espera a Máquina |
| [Modelos de imagem](#modelos-imagem) | 🟡 parcial | Os outros geradores de imagem da fal (A4) · O GPT Image 2 direto na OpenAI — o motor já serve; falta o adaptador e a linha da OpenAI com preço por tamanho (ok do dono) · Grok por último (chave da xAI) |
| [Modelos de vídeo](#modelos-video) | 🟡 parcial | O primeiro vídeo de verdade dos outros modelos, cada um um clique do dono · Trocar o padrão — o Kling 2.1 está descontinuado na fal · A leva seguinte — Wan para vídeo comum e outros (A3) |
| [Famílias de modelo](#familias) | 🟡 parcial | A escolha do caminho na tela (A5) |
| [Formatos por canal](#presets) | 🟡 parcial | O pixel do canal (nada sai em 1080 × 1350) · TikTok Shop, Pinterest, capas, banners, anúncios |
| [Voz](#voz) | ⏳ na fila | A fala vira áudio, com a lista de vozes (V1) · A seção «Voz» na ficha (V2) · Clonar uma voz (V5) · A ElevenLabs direto, com a chave do dono (V6) |
| [Sincronia labial 📌](#sincronia-labial) | ⏳ na fila | «Voz e fala» no Gerar Vídeo e «Dar voz» no Resultado (V3) · A etapa na Máquina (V4) · A montagem junta cena com som e cena sem som — hoje recusa (V4) |
| [Avatar falante](#avatar) | ◌ projeção | — |
| [Input de Movimento · Motion Control](#motion-control) | 🟡 parcial | Jorge vai validar qualidade e cobrança real dos cinco novos modelos (M1). O efeito do olhar segue sem prova de campo. · Leitura de cenas por IA, coleção da plataforma e gestão de mídia sem usos · Modelos por referência (M2) e seleção pelos resultados (M3) |
| [Estilos de vídeo](#estilos-video) | 🟡 parcial | E5 — conferir a segunda vista em vídeo e os exemplos da biblioteca · A varredura de órfãos ainda não varre o balde style-library · E7: Roteiro e Máquina · E8: o padrão na personagem |
| [Agentes de venda](#agentes-venda) | ◌ projeção | — |
| [Do vídeo que viralizou ao nosso 📌](#video-modelo) | ◌ projeção | — |
| [Os módulos do Arsenal](#modulos) | 🟡 parcial | O primeiro vídeo pago do «Criar um vídeo» fecha a fase 3 |
| [Biblioteca de prompts 📌](#biblioteca-prompts) | ◌ projeção | — |
| [Carrossel 📌](#carrossel) | ◌ projeção | — |
| [MCP do TKS 📌](#mcp) | ◌ projeção | — |
| [Publicação](#publicacao) | 🟡 parcial | Post público: espera a auditoria do TikTok e pede mudança no TKS, que hoje só aceita «Somente eu» · Agendar (T4b), com plano próprio · O produto no post (T6) · Instagram, Facebook e as outras redes |
| [Contas do TikTok](#tiktok-contas) | 🟡 parcial | A resposta da auditoria, pedida em 29/12/2026 (2 a 4 semanas). Até lá, publicar direto só sai como «Somente eu». · Mandar um rascunho com as chaves de produção e ver se ele sai como público pelo aplicativo do TikTok |
| [Produtos do TikTok](#produtos-tiktok) | 🟡 parcial | Sem palavra na busca, o TikTok recusa «Maior comissão» e traz produtos de teste dele em «Menor preço». Com palavra, as três ordens funcionam. É o próximo conserto · Explicar na tela o que fazer quando o TikTok só mostra «Remove all access» · O aviso de acesso cortado, a ligar no painel do app da loja, e a prova dele · A primeira renovação da autorização: acontece sozinha na primeira busca a partir da noite de 05/01/2027 · Salvos, colar o link, vitrine e mais filtros (P2 e P3) · O produto preso ao post (T6) |
| [Blindagem para abrir como SaaS](#blindagem-saas) | 🟡 parcial | B1 (login), partes 2 e 3, e B2 (um não vê o outro); ninguém de fora entra antes da B7. |
| [Modo Rápido](#modo-rapido) | ⏳ na fila | — |
| [Modo Take](#modo-take) | ◌ projeção | — |
| [Painel de modelos](#painel-modelos) | ◌ projeção | — |
| [Direto na fonte](#direto-na-fonte) | ◌ projeção | — |
| [Do produto à venda](#produto-a-venda) | 🟡 parcial | T3: o Estúdio, a tela amigável, pensada primeiro para o celular · T4: o post público, que espera a auditoria do TikTok, e agendar (T4b) · T5: salvos, vitrine e ganhos (P2 a P4) · T6: o produto no post e o aviso de venda. Espera uma conta com a afiliação completa · T7: volume, com variações das mesmas peças |

## Entrar e acompanhar

<a id="login"></a>
### Login — ✅ feito

*Entrar com e-mail* · camadas: Uso, Por dentro · tela: `/login`

**O que é.** A porta do sistema, só para quem já tem conta: aqui não se cria uma. Conta nova ganha perfil e carteira sozinha, por gatilho no banco.

**Como usar.** Entrar com a conta. Quem não está logado cai aqui, em qualquer tela. Depois de muitas tentativas, a tela pede para esperar até 15 minutos.

- O TKS só fica logado no perfil do Chrome «Jorge Alves - DevIA» (regra (f) do navegador).

**Ligações:** ← **Site público** («Entrar») · → **Projetos** (entra)

**Código:** `src/app/login/page.tsx` · `src/app/login/login-form.tsx` · `src/app/auth/callback/route.ts` · `src/lib/auth/actions.ts` · `src/lib/auth/attempts.ts` · `src/lib/supabase/proxy.ts`

**Banco:** `profiles` · `handle_new_user` · `login_attempts` · `take_login_attempt`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § Navegador · [`docs/plano-blindagem-saas.md`](plano-blindagem-saas.md) § 3. B1 · Login

<a id="site-publico"></a>
### Site público — ✅ feito

*A página inicial, Termos, Privacidade, Sobre e Segurança, sem login* · camadas: Uso · tela: `/inicio`

**O que é.** O que qualquer pessoa vê sem entrar: a página inicial com o canvas animado (o desenho v02 dos blocos enxutos), os Termos de uso, a Política de privacidade e as páginas Sobre e Segurança. Quem chega em `/` sem login vê a inicial, sem redirecionamento; logado, `/` continua sendo os projetos.

**Como usar.** Abrir creatortkslabs.shop sem estar logado. Termos e Privacidade ficam no cabeçalho e no rodapé, à vista.

- Nasceu para o cadastro no TikTok (T0): o site tem de ser público, sem tela de login, com Termos e Privacidade à vista.
- Os dados do responsável (razão social, CNPJ, e-mail) e a data dos textos ficam em `src/lib/site/operator.ts`. Se um dado voltar a ser nulo, a página diz que está em atualização.
- A marca oficial (16/12/2026) mora em `public/brand/` e entra por `src/components/brand/brand.tsx`: o ícone nos cabeçalhos (site, projetos, canvas) e na aba do navegador; o logotipo com o nome no rodapé e na tela de entrada.

**Ligações:** → **Login** («Entrar») · → **Do produto à venda** (o TikTok pede)

**Código:** `src/app/(public)/layout.tsx` · `src/app/(public)/site.css` · `src/app/(public)/inicio/page.tsx` · `src/app/(public)/termos/page.tsx` · `src/app/(public)/privacidade/page.tsx` · `src/app/(public)/seguranca/page.tsx` · `src/app/(public)/sobre/page.tsx` · `src/lib/site/about.ts` · `src/components/site/canvas-demo.tsx` · `src/components/site/legal-page.tsx` · `src/lib/site/legal.ts` · `src/lib/site/operator.ts` · `src/lib/supabase/proxy.ts` · `src/components/brand/brand.tsx`

**Docs:** [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md) § T0 · Os cadastros

<a id="clientes"></a>
### Projetos — ✅ feito

*A tela inicial: um cartão por projeto* · camadas: Uso, Por dentro · tela: `/`

**O que é.** O nível de cima: cada projeto (o perfil pessoal também é projeto) é um cartão com capa e a bolinha do estado. No banco, continua sendo `projects`.

**Como usar.** «Novo projeto» pede o nome, que pode ficar vazio, e abre o Studio. Ou abrir um projeto que já existe, com os fluxos dele.

- A bolinha pisca nos quatro estados: parado, gerando, gerado, erro.

**Ligações:** ← **Login** (entra) · ← **Contas do TikTok** (cada projeto escolhe uma conta) · ← **Blindagem para abrir como SaaS** (um usuário nunca vê o do outro) · → **Fluxos (abas)** (abre o projeto)

**Código:** `src/app/(dashboard)/page.tsx` · `src/app/(dashboard)/layout.tsx` · `src/components/dashboard/project-card.tsx` · `src/components/dashboard/new-project.tsx` · `src/components/dashboard/dashboard-header.tsx` · `src/components/dashboard/dashboard-nav.tsx` · `src/components/projects/status-dot.tsx` · `src/lib/projects/actions.ts` · `src/lib/projects/queries.ts`

**Banco:** `projects` · `project_status_now` · `refresh_project_status`

**Docs:** [`docs/plano-clientes-fluxos.md`](plano-clientes-fluxos.md)

<a id="galeria"></a>
### Galeria — ✅ feito

*Tudo o que foi gerado ou enviado* · camadas: Uso · tela: `/galeria`

**O que é.** O histórico de imagens e vídeos do usuário, por projeto. É também de onde se reaproveita uma referência sem subir de novo.

**Como usar.** Abrir pelo menu do topo; filtrar por projeto.

**Ligações:** ← **Resultado** (fica guardado) · ← **Filme montado** (o filme) · ← **Publicação** (o que sai)

**Código:** `src/app/(dashboard)/galeria/page.tsx` · `src/components/dashboard/gallery-browser.tsx`

**Banco:** `assets`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 4. O seletor de referências

<a id="conta"></a>
### Conta e extrato — ✅ feito

*Saldo em Sparks e cada lançamento* · camadas: Uso, Dinheiro · tela: `/conta`

**O que é.** O saldo da carteira e o extrato, linha a linha, lido do ledger. Para a conta dona, também a janela das contas do TikTok.

**Como usar.** Abrir pelo menu do topo para conferir o que cada clique custou.

- 1 Spark = 1 centavo de real. O saldo é projeção do ledger, nunca um número solto.

**Ligações:** ← **Ledger** (o extrato)

**Código:** `src/app/(dashboard)/conta/page.tsx` · `src/components/dashboard/ledger-table.tsx`

**Banco:** `wallets` · `ledger_transactions`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 5

<a id="mapa"></a>
### Mapa do sistema — 🟡 parcial

*Este mapa: o que se liga a quê* · camadas: Uso, Por dentro · tela: `/mapa` · frente: [`docs/plano-mapa-sistema.md`](plano-mapa-sistema.md)

**O que é.** O mapa vivo do sistema, para o dono e para os agentes. A fonte é `docs/mapa/mapa.json`; o texto `docs/MAPA.md` e esta tela saem dela, e `npm run mapa:conferir` acusa quando ele envelhece.

**Como usar.** Dono: o link «Mapa» no topo; trocar a leitura, clicar num cartão, acender um caminho, abrir «O que falta». Agentes: ler `docs/MAPA.md` depois do ESTADO e do ROADMAP, e citar `/mapa?camada=…&peca=…` para mostrar uma peça. Mudou tela, node, tabela, função de cobrança ou plano? Atualizar o mapa no mesmo commit.

- Só a conta dona da plataforma vê a tela (`platform_owners`); as outras recebem 404.

**Falta:**
- O ponto «ligado agora», lido do banco (M2)
- «O que falta» ligado à ordem da fila do ROADMAP (M3)
- A lista «O que falta» aberta cobre os primeiros cartões de um caminho aceso

**Ligações:** ← **MCP do TKS 📌** (a primeira ferramenta) · ← **Equipe de agentes** (os agentes leem antes de trabalhar)

**Código:** `docs/mapa/mapa.json` · `scripts/mapa-conferir.mts` · `src/app/mapa/page.tsx` · `src/components/system-map/system-map-screen.tsx` · `src/components/system-map/piece-node.tsx` · `src/components/system-map/piece-detail.tsx` · `src/lib/system-map/schema.ts` · `src/lib/system-map/layout.ts` · `src/lib/system-map/load.ts` · `src/lib/system-map/owner.ts`

**Banco:** `platform_owners`

**Docs:** [`docs/plano-mapa-sistema.md`](plano-mapa-sistema.md)

<a id="equipe"></a>
### Equipe de agentes — 🟡 parcial

*Quem constrói o sistema, e quem é a única mão em quê* · camadas: Por dentro · frente: [`docs/plano-maestri.md`](plano-maestri.md)

**O que é.** A equipe que desenvolve o TKS no canvas do Maestri: um Maestro regendo, o ecossistema Claude na engenharia (Alicerce, Vitrine), o Codex na direção visual e audiovisual (Iris, Claquete), a dupla de revisão (Lupa, Codex, e Prumo, Claude) e o Curador levando ao cofre o que vale guardar. Não é uma peça do produto: é como o produto é feito.

**Como usar.** Dono: fala com o Maestro no Maestri; o chat do aplicativo do Claude coordena por fora e faz a verificação no navegador. Agentes: ler o próprio papel em `docs/maestri/papeis/` e a tabela «Uma mão só» do plano antes de escrever qualquer coisa.

- Nenhum agente do canvas gera nada que custe crédito: clique pago é do dono.
- Os papéis apontam para o `CLAUDE.md` e nunca copiam regra.
- A primeira fatia de verdade foi a T4a do TikTok, da C1a à C5 (24 a 29/12/2026), com a revisão da dupla e o parecer de blindagem.
- O Curador já leva os resumos ao cofre; o da busca de produtos do TikTok Shop entrou em 30/12/2026.

**Falta:**
- O dono dizer se as fases O1 e O2 fecham
- O primeiro andar em paralelo (O2)
- A partitura do espaço de trabalho, que só se cria a pedido do dono (O3)

**Ligações:** → **Mapa do sistema** (os agentes leem antes de trabalhar)

**Código:** `docs/maestri/montagem.md` · `docs/maestri/papeis/maestro.md` · `docs/maestri/papeis/backend.md` · `docs/maestri/papeis/frontend.md` · `docs/maestri/papeis/visual.md` · `docs/maestri/papeis/audiovisual.md` · `docs/maestri/papeis/auditor.md` · `docs/maestri/papeis/revisor.md`

**Docs:** [`docs/plano-maestri.md`](plano-maestri.md)

## O que entra no canvas

<a id="fluxos"></a>
### Fluxos (abas) — ✅ feito

*Vários canvas por projeto* · camadas: Uso, Por dentro · tela: `/studio` · frente: [`docs/plano-clientes-fluxos.md`](plano-clientes-fluxos.md)

**O que é.** Cada projeto tem um ou mais fluxos — um canvas infinito de nodes cada. Um toque no «+» cria um fluxo em branco e o abre.

**Como usar.** Abrir um projeto; trocar de fluxo pelas abas; o canvas salva sozinho.

- O projeto nunca fica sem fluxo: o banco recusa apagar o último.
- Desde a T1f (16/12/2026): Ctrl Z / Ctrl Shift Z desfazem o canvas (nunca o banco, nunca gasta); o botão direito no fundo adiciona um card ali; a barra do rodapé e o «?» listam os atalhos.
- Desde a T1h (17/12/2026): abrir e recarregar enquadram o fluxo inteiro com teto de 60%; fluxo grande demais abre onde a pessoa estava, entre 35% e 60% (src/lib/canvas/comfort-view.ts, src/components/canvas/opening-view.tsx).
- No celular, desde 29/12/2026, os fluxos ficam na linha de baixo: o nome com a setinha abre a lista, e o «+» cria outro.

**Ligações:** ← **Projetos** (abre o projeto) · → **Prateleira de tipos** (no canvas)

**Código:** `src/app/studio/page.tsx` · `src/components/canvas/studio.tsx` · `src/components/canvas/studio-header.tsx` · `src/components/canvas/flow-tabs.tsx` · `src/components/canvas/canvas-shortcuts.tsx` · `src/lib/canvas/history.ts` · `src/components/canvas/project-tab.tsx` · `src/components/canvas/flow-canvas.tsx` · `src/components/canvas/save-indicator.tsx` · `src/lib/workflows/actions.ts` · `src/lib/canvas/store.ts` · `src/lib/canvas/use-autosave.ts` · `src/lib/canvas/actions.ts` · `src/lib/canvas/graph.ts`

**Banco:** `workflows` · `create_default_workflow` · `keep_last_workflow` · `number_new_workflow` · `workflow_status_now` · `flow_status_now`

**Docs:** [`docs/plano-clientes-fluxos.md`](plano-clientes-fluxos.md)

<a id="prateleira"></a>
### Prateleira de tipos — ✅ feito

*O menu lateral que cria os cards* · camadas: Uso

**O que é.** O Arsenal do canvas, em grupos pelo que a pessoa quer fazer: no computador, um trilho recolhível; no celular, o botão «Arsenal» e um painel de baixo. Dá o tipo, o card guarda tudo. Daqui nascem os Inputs, os geradores, o Roteiro e a Máquina. «Buscar produto» abre a busca do TikTok Shop e cria o card já preenchido.

**Como usar.** No computador, clique num atalho ou arraste um Input. No celular, toque em Arsenal e escolha.

**Ligações:** ← **Fluxos (abas)** (no canvas) · ← **Os módulos do Arsenal** (os grupos) · → **Input de Imagem** (cria o card) · → **Input de Produto** (cria o card) · → **Input de Pose/Ângulo** (cria o card) · → **Input de Character Sheet** (cria o card) · → **Input de Cenário** (cria o card) · → **Input de Prompt** (cria o card) · → **Input de Movimento · Motion Control** (Meus movimentos)

**Código:** `src/components/canvas/node-sidebar.tsx` · `src/lib/canvas/drag.ts`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="input-imagem"></a>
### Input de Imagem — ✅ feito

*Uma referência qualquer* · camadas: Uso

**O que é.** Card que entrega uma imagem a um gerador, pelo fio. Aceita enviar, colar (Ctrl+V) e soltar arquivo.

**Como usar.** Criar pela prateleira, pôr a imagem, ligar o fio ao gerador e ligar a chave «Input Referências».

- A chave nasce desligada: sem ela, a referência fica conectada mas muda.

**Ligações:** ← **Prateleira de tipos** (cria o card) · → **Gerar Imagem** (referência pelo fio) · → **Criar um vídeo** (primeira cena ou referência)

**Código:** `src/components/nodes/input-image-node.tsx` · `src/components/nodes/use-input-picture.ts` · `src/lib/canvas/picker-upload.ts` · `src/lib/canvas/pasted-address.ts`

**Banco:** `assets`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="input-produto"></a>
### Input de Produto — ✅ feito

*Nome, até 5 fotos (frente, costas, lado) e a descrição* · camadas: Uso · frente: [`docs/plano-produto-diz.md`](plano-produto-diz.md)

**O que é.** O produto como uma unidade: as fotos entram juntas no gerador, e a descrição vira palavra no prompt.

**Como usar.** Com a conta de afiliado ligada, «Buscar produto» traz a foto, o nome e a loja de um anúncio; «Trocar produto» e «Ver anúncio» ficam no card. Sem ela: criar pela prateleira, pôr as fotos (Frente, Costas e Lado à vista) enviando, colando com Ctrl+V ou soltando o arquivo no card, escrever a descrição no «?» ou pedir «Ler a foto», e ligar ao gerador ou à Máquina.

- P6.1. O provador combina Nome e Descrição visual quando se complementam. A revisão dos termos é opcional.
- O nome do arquivo nunca preenche o Nome nem entra no prompt.
- Desde 30/12/2026, colar ou soltar a foto sobre o card a põe nele, no lugar apontado; segurar Ctrl mostra onde ela vai cair.
- Desde a T1d (16/12/2026), a descrição mora atrás do «?» e o aviso de público é um ponto amarelo nele.
- O Provador já vestiu peças de verdade na personagem, em 18 e 19/12/2026. A blusa de 07/09, que tinha virado vestido, não foi refeita.

**Ligações:** ← **Prateleira de tipos** (cria o card) · ← **Ler a foto** (Nome e Descrição) · ← **Agentes de venda** (a estratégia) · ← **Produtos do TikTok** (o nome e a foto do anúncio) · ← **Do produto à venda** (o produto em alta) · → **Ler a foto** (a primeira foto) · → **Gerar Imagem** (fotos + descrição) · → **Criar um vídeo** (fotos + descrição) · → **Máquina** (o slot do produto)

**Código:** `src/components/nodes/input-product-node.tsx` · `src/components/nodes/legacy-product-node.tsx` · `src/lib/canvas/image-gesture.ts` · `src/lib/canvas/product-sides.ts` · `src/lib/generation/product-text.ts` · `src/lib/product-reading/product-context.ts`

**Banco:** `assets`

**Docs:** [`docs/plano-produto-diz.md`](plano-produto-diz.md) · [`docs/plano-fix-produto.md`](plano-fix-produto.md) · [`docs/plano-produto-p61.md`](plano-produto-p61.md)

<a id="leitura-produto"></a>
### Ler a foto — ✅ feito

*A IA escreve Nome e Descrição · cobra* · camadas: Uso, Por dentro, Dinheiro · frente: [`docs/plano-produto-diz.md`](plano-produto-diz.md)

**O que é.** A IA lê a primeira foto do produto e escreve Nome e Descrição — só no campo vazio —, com o preço no botão. O aviso de público destaca palavras de gênero, idade ou tamanho.

**Como usar.** No card de Produto, escolher o modelo e clicar «Ler a foto · N ⚡».

- P6.1 · contrato v3. A leitura usa apenas a primeira foto e preserva campos preenchidos.
- Cobra por `record_product_reading`, com o preço do catálogo. Falha não cobra.

**Ligações:** ← **Input de Produto** (a primeira foto) · → **Input de Produto** (Nome e Descrição) · → **record_product_reading** (cobra) · → **Camada de adapters** (lê a foto)

**Código:** `src/lib/product-reading/actions.ts` · `src/lib/product-reading/read-card.ts` · `src/lib/product-reading/contract.ts` · `src/lib/product-reading/audience-terms.ts` · `src/lib/product-reading/gate.ts` · `src/components/nodes/use-product-reading-catalog.ts`

**Banco:** `extractions` · `record_product_reading` · `assert_product_reading_catalog`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md) · [`docs/plano-produto-diz.md`](plano-produto-diz.md)

<a id="input-pose"></a>
### Input de Pose/Ângulo — ✅ feito

*A pose ou o enquadramento* · camadas: Uso

**O que é.** Card que entrega uma imagem de pose ou de ângulo de câmera ao gerador.

**Como usar.** Criar pela prateleira e ligar ao gerador.

- Evolução proposta na P6.2 para o Arsenal: oferecer poses de biblioteca e manter a opção de foto própria.

**Ligações:** ← **Prateleira de tipos** (cria o card) · → **Gerar Imagem** (pose ou ângulo)

**Código:** `src/components/nodes/input-pose-node.tsx`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="input-cenario"></a>
### Input de Cenário — ✅ feito

*A foto do lugar* · camadas: Uso · frente: [`docs/plano-estilos-video.md`](plano-estilos-video.md)

**O que é.** Card que entrega uma foto do lugar: o motor copia o lugar, nunca as pessoas nem os produtos da foto.

**Como usar.** Criar pela prateleira, pôr a foto e ligar a quantos geradores quiser, ou à Máquina.

- Com ele ligado, o cenário do Estilo se cala e o motor não põe espelho sozinho.

**Ligações:** ← **Prateleira de tipos** (cria o card) · → **Gerar Imagem** (o lugar) · → **Máquina** (o lugar) · → **Criar um vídeo** (o lugar)

**Código:** `src/components/nodes/input-scene-node.tsx`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="input-prompt"></a>
### Input de Prompt — ✅ feito

*Um texto que serve a vários blocos* · camadas: Uso · frente: [`docs/plano-estilos-video.md`](plano-estilos-video.md)

**O que é.** Card de texto que se soma ao que está escrito no bloco. O fio é vivo: editar o card muda todos os blocos ligados.

**Como usar.** Criar pela prateleira, escrever e ligar ao Gerar Imagem, ao Gerar Vídeo ou ao «Criar um vídeo».

- Não liga na Máquina nem no Resultado. O texto do bloco vem primeiro, o do card depois.

**Ligações:** ← **Prateleira de tipos** (cria o card) · ← **Biblioteca de prompts 📌** (o texto pronto) · → **Gerar Imagem** (o texto) · → **Gerar Vídeo** (o texto) · → **Criar um vídeo** (o texto)

**Código:** `src/components/nodes/input-prompt-node.tsx` · `src/components/nodes/wired-prompt-note.tsx` · `src/lib/canvas/prompt-cards.ts`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="input-sheet"></a>
### Input de Character Sheet — ✅ feito

*A folha da personagem como referência* · camadas: Uso

**O que é.** Card que entrega a folha de uma personagem como imagem de referência.

**Como usar.** Criar pela prateleira e ligar ao gerador.

**Ligações:** ← **Prateleira de tipos** (cria o card) · → **Gerar Imagem** (a folha)

**Código:** `src/components/nodes/input-sheet-node.tsx`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.1 Os nodes de Input

<a id="personagem"></a>
### Personagem (@) — ✅ feito

*A ficha, as versões e a menção @* · camadas: Uso, Por dentro

**O que é.** A influencer de IA: ficha em três camadas (DNA visual, padrões, narrativa), versões congeladas e a menção `@` que a põe numa cena.

**Como usar.** Criar pelo assistente, preencher (à mão ou por extração), salvar uma versão e mencionar com `@` no prompt.

- `@` só resolve versão congelada; rascunho não se menciona.
- Personagens 100% sintéticos: nada de rosto de pessoa real.
- Criação por foto ou ficha completa. Os visuais congelados guardam referências de rosto, corpo e costas para a escolha por plano.

**Falta:**
- A voz da personagem (identidade de voz na ficha) — frente de Voz

**Ligações:** ← **Extração** (preenche os vazios) · ← **Imagens canônicas** (a folha completa) · → **Gerar Imagem** (@ — versão congelada) · → **Roteiro** (a protagonista) · → **Voz** (a identidade de voz)

**Código:** `src/components/nodes/character-node.tsx` · `src/components/character-sheet/sheet-editor.tsx` · `src/components/character-sheet/character-wizard.tsx` · `src/components/character-sheet/photo-identity-step.tsx` · `src/lib/entities/upload-character-image.ts` · `src/components/character-sheet/version-controls.tsx` · `src/lib/character-sheet/schema.ts` · `src/lib/character-sheet/dictionary.ts` · `src/lib/entities/actions.ts` · `src/lib/entities/queries.ts`

**Banco:** `entities` · `entity_versions` · `entity_images` · `project_entities` · `save_entity_version` · `assign_entity_version_number` · `reject_entity_version_update` · `reject_entity_version_delete` · `reject_canonical_entity_image_delete`

**Docs:** [`docs/character-sheet.md`](character-sheet.md) · [`docs/versionamento-entidades.md`](versionamento-entidades.md) · [`docs/tela-character-sheet.md`](tela-character-sheet.md)

<a id="extracao"></a>
### Extração — ✅ feito

*Preencher a ficha por foto ou texto · cobra* · camadas: Uso, Por dentro, Dinheiro

**O que é.** A IA lê uma foto ou um texto colado e preenche o DNA visual — só os campos vazios, com estados honestos (observado, inferido).

**Como usar.** No editor da personagem, painel de extração: escolher o modelo, mandar a foto ou o texto.

- Nunca sobrescreve campo preenchido. Cobra por `record_extraction`.

**Ligações:** → **Personagem (@)** (preenche os vazios) · → **record_extraction** (cobra) · → **Camada de adapters** (lê a foto)

**Código:** `src/lib/extraction/actions.ts` · `src/lib/extraction/prompt.ts` · `src/lib/extraction/apply.ts` · `src/lib/extraction/contract.ts` · `src/components/character-sheet/extraction-panel.tsx`

**Banco:** `extractions` · `record_extraction`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md)

<a id="canonicas"></a>
### Imagens canônicas — ✅ feito

*A folha completa e as vistas · cobra* · camadas: Uso, Por dentro, Dinheiro

**O que é.** A folha completa (todas as vistas numa grade) e as vistas avulsas: a âncora visual da personagem, imagem 1 de toda geração que a menciona.

**Como usar.** No editor da personagem, coluna de imagens canônicas: gerar a folha e escolher a canônica.

- Imagem citada por uma versão não pode ser apagada.

**Ligações:** → **Personagem (@)** (a folha completa) · → **record_generation** (cobra a folha)

**Código:** `src/lib/prompt/canonical.ts` · `src/components/character-sheet/canonical-images-column.tsx` · `src/components/character-sheet/compiled-prompt-panel.tsx` · `src/lib/entities/image-actions.ts`

**Banco:** `entity_images` · `record_generation`

**Docs:** [`docs/geracao-canonica.md`](geracao-canonica.md)

<a id="motion-control"></a>
### Input de Movimento · Motion Control — 🟡 parcial

*O Input de Movimento: copiar o movimento de um vídeo* · camadas: Uso, Por dentro, Dinheiro, Catálogo · frente: [`docs/plano-motion-control.md`](plano-motion-control.md)

**O que é.** Um trecho mudo de 4 a 30 s dirige o movimento no Gerar Vídeo. Fichas privadas reutilizáveis com gancho, ângulo, sequência e 11 categorias.

**Como usar.** Arsenal → Input de Movimento → escolher vídeo → Usar trecho → Salvar como modelo. Meus movimentos abre a galeria. Ligar à porta Movimento com uma imagem de partida.

- Kling 2.6 e 3.0, ambos Standard e Pro, DreamActor 2 e Wan Motion. Kling 2.6 Standard já gerou 8 s por 420 ⚡. O preço depende do modelo e da duração.
- POV, No Face e Unboxing podem não transferir bem sem tronco e cabeça visíveis. A ficha é manual.
- Uma conexão pausa Ação do provador e Diretor. A foto de costas não viaja com o movimento.
- Nos modelos com texto, Selfie permite orientar o olhar para a tela do celular. No Resultado, Comparar e recortar mostra a geração anterior do fluxo ou o movimento original. Corte de selfie e seleção de trecho exportam uma cópia local.
- DreamActor 2 exige lado menor de 480 px e JPEG até 4,5 MB. Sem texto ou direção de olhar. Demais rotas exigem 340 px.
- Comparador conferido no Canvas autenticado em 22/12, incluindo exportação local de 2 s.

**Falta:**
- Jorge vai validar qualidade e cobrança real dos cinco novos modelos (M1). O efeito do olhar segue sem prova de campo.
- Leitura de cenas por IA, coleção da plataforma e gestão de mídia sem usos
- Modelos por referência (M2) e seleção pelos resultados (M3)

**Ligações:** ← **Prateleira de tipos** (Meus movimentos) · ← **Do vídeo que viralizou ao nosso 📌** (o vídeo modelo) · → **Gerar Vídeo** (o movimento) · → **Criar um vídeo** (o movimento)

**Código:** `src/components/nodes/input-motion-node.tsx` · `src/components/styles/motion-library-dialog.tsx` · `src/lib/video/motion-control-model.ts` · `src/lib/video/motion-models.ts` · `src/lib/video/motion-image.ts` · `src/lib/video/motion-delivery-url.ts` · `src/lib/video/motion-library-actions.ts` · `src/lib/video/prepare-motion-clip.ts` · `src/components/nodes/compare-video-dialog.tsx` · `src/lib/video/compare-video-player.ts` · `src/lib/video/compare-video-source.ts` · `src/lib/providers/fal.ts` · `src/lib/generation/video-generate.ts`

**Banco:** `ai_models` · `ai_model_video_prices` · `submit_video_generation` · `complete_video_generation`

**Docs:** [`docs/plano-motion-control.md`](plano-motion-control.md) § Ordem de entrega e critérios · [`docs/plano-modelos-movimento.md`](plano-modelos-movimento.md) § 1. O que a pesquisa achou · [`docs/plano-estilos-video.md`](plano-estilos-video.md) § 3.6 O Input de Movimento · [`docs/ROADMAP.md`](ROADMAP.md) § 2.1 O catálogo a estabelecer

## Gerar

<a id="gerar-imagem"></a>
### Gerar Imagem — ✅ feito

*Prompt + referências → 1 a 4 imagens · cobra* · camadas: Uso, Por dentro, Dinheiro

**O que é.** O bloco gerador de imagem: modelo, formato, qualidade e quantidade; a chave de inputs; o prompt em português com `@`; o custo multiplicado antes do clique.

**Como usar.** Ligar os Inputs e conferir o custo. Em Ajustes, selecionar o provador comercial ou o catálogo para dirigir pelas fotos, com texto opcional. Cada imagem é uma requisição e um débito.

- P6.2. Selfie frontal por padrão, inclusive com fotos de costas. Segundo espelho opcional em Ajustes com Frente e Costas da mesma peça. P6.3 validada. No Resultado frontal, preparar a imagem de costas cria um bloco sem gasto. Confira a prévia e gere separadamente.
- A anatomia é normativa (invariante 12).
- Imagem cabe no request (exceção N5); vídeo nunca.
- Desde a T1e (16/12/2026): 7 portas com nome e cor — Personagem, Cena, Produto, Cenário, Pose, Referência, Texto. A porta é desenho: o fio guardado e o pedido são os de antes.

**Ligações:** ← **Input de Imagem** (referência pelo fio) · ← **Input de Produto** (fotos + descrição) · ← **Input de Pose/Ângulo** (pose ou ângulo) · ← **Input de Character Sheet** (a folha) · ← **Input de Cenário** (o lugar) · ← **Input de Prompt** (o texto) · ← **Personagem (@)** (@ — versão congelada) · ← **Formatos por canal** (o formato) · ← **Estilos de vídeo** (o quadro de partida) · ← **Carrossel 📌** (a sequência) · ← **Modo Rápido** (o mesmo núcleo) · → **Resultado** (a imagem) · → **Compilador de prompt** (prompt em português)

**Código:** `src/components/nodes/generator-node.tsx` · `src/components/nodes/commercial-image-preview.tsx` · `src/lib/styles/commercial-mode.ts` · `src/lib/styles/compose-commercial.ts` · `src/lib/generation/identity-image.ts` · `src/components/nodes/use-commercial-anchor.ts` · `src/lib/canvas/back-view.ts` · `scripts/teste-provador-p6.mjs` · `src/app/studio/preview-commercial-prompt.ts` · `src/lib/generation/image-failure-reason.ts` · `src/components/nodes/block-ports.tsx` · `src/lib/canvas/ports.ts` · `src/components/nodes/prompt-field.tsx` · `src/components/nodes/reference-strip.tsx` · `src/components/nodes/reference-picker.tsx` · `src/components/nodes/use-image-catalog.ts` · `src/lib/generation/canvas-generate.ts` · `src/lib/generation/canvas-contract.ts` · `src/lib/generation/references.ts` · `src/app/api/generations/canvas/route.ts`

**Banco:** `generations` · `record_generation` · `ai_model_image_prices`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 3. O node Gerar Imagem · [`docs/plano-provador-virtual.md`](plano-provador-virtual.md) · [`docs/plano-provador-p6.md`](plano-provador-p6.md) · [`docs/plano-provador-p62.md`](plano-provador-p62.md) · [`docs/plano-provador-p63.md`](plano-provador-p63.md) · [`docs/plano-produto-p61.md`](plano-produto-p61.md)

<a id="resultado"></a>
### Resultado — ✅ feito

*A imagem ou o vídeo, com o estilo com que nasceu* · camadas: Uso

**O que é.** O node que recebe o que foi gerado, com a grade, o lightbox, o estilo com que nasceu e — só para a conta dona — o inspetor do prompt.

**Como usar.** Ver e ampliar; ligar o resultado a outro gerador como referência ou como quadro inicial de vídeo. No vídeo, a conta dona também tem «Publicar no TikTok», que abre uma janela: publica como «Somente eu» ou manda como rascunho.

- P6.3 validada. Preparar a imagem de costas reutiliza a frente do provador e o Produto. A imagem traseira segue para De costas nos modelos de vídeo compatíveis.
- Vídeo → Comparar e recortar. Escolha a geração anterior ou o movimento original, marque o intervalo e baixe uma cópia MP4 local. O original fica intacto.

**Ligações:** ← **Gerar Imagem** (a imagem) · ← **Gerar Vídeo** (o clipe) · ← **Criar um vídeo** (o vídeo) · ← **Tempo real** (aparece no canvas) · → **Gerar Vídeo** (quadro inicial) · → **Continuar pelo último quadro** (último quadro) · → **Criar um vídeo** (a imagem de partida) · → **Galeria** (fica guardado) · → **Contas do TikTok** (publicar o vídeo)

**Código:** `src/lib/canvas/fitting-source.ts` · `src/components/nodes/result-node.tsx` · `src/components/nodes/download-button.tsx` · `src/lib/assets/download-name.ts` · `src/components/nodes/result-grid.tsx` · `src/components/nodes/result-frame.tsx` · `src/components/nodes/lightbox.tsx` · `src/components/nodes/prompt-inspector.tsx` · `src/lib/generation/history.ts` · `src/components/nodes/compare-video-dialog.tsx` · `src/components/social/tiktok-publish.tsx`

**Banco:** `generations`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 5. O node Resultado · [`docs/plano-provador-p63.md`](plano-provador-p63.md) · [`docs/plano-motion-control.md`](plano-motion-control.md) · [`docs/plano-modelos-movimento.md`](plano-modelos-movimento.md) · [`docs/plano-tiktok-contas.md`](plano-tiktok-contas.md) § 6.8 As telas

<a id="gerar-video"></a>
### Gerar Vídeo — 🟡 parcial

*Imagem → clipe · cobra quando entrega* · camadas: Uso, Por dentro, Dinheiro · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** O bloco que anima uma imagem num clipe. Assíncrono: a rota enfileira, a fal devolve pelo webhook, o débito só acontece na entrega.

**Como usar.** Ligar um Resultado como quadro inicial, acrescentar a vista De costas se o modelo aceitar, orientar o movimento por texto, conferir o custo e gerar. Continuar deste vídeo aproveita o último quadro. Para copiar um gesto, ligue um trecho à porta Movimento, escolha o modelo e confira o preço no botão.

- P6.5 · interface conferida pelo dono, teste pago adiado. Ação do provador em Ajustes, com prévia sem custo. A porta Movimento recebe o trecho da E6.
- P6.4 validada. Conferir se a partida é a foto usada para gerar a traseira do provador. A troca do fio depende do clique.
- Desde 14/12: linha → versão, qualidade, duração, proporção e som do modelo, escolhidos antes do clique — o preço no botão muda junto.
- O túnel do webhook vive no comando, nunca no arquivo.
- Quatro portas — Imagem de partida, De costas, Movimento e Texto. Com Movimento, a barra oferece seis modelos dedicados. Soltar o fio recupera o modelo comum.
- Desde a T1g (17/12/2026): o motor é uma barra de botões com menus; a proporção é livre (a do modelo viaja no pedido, as outras recortam a imagem de partida no servidor); o tempo e o custo do último vídeo ficam no cabeçalho; «Continuar» é a saída da borda direita; Ajustes abre numa janela.
- Saída atrás de Continuar para o fio do Resultado. Verificada em página isolada. Falta observar esse fio no Canvas do dono.
- Primeiros vídeos pagos com som: Veo 3.1 Fast, 720p, 6 s em 26/12/2026 (670 ⚡) e 8 s em 29/12 (895 ⚡). Medidos: 720 × 1280, com áudio estéreo.

**Falta:**
- A mesma configuração na Máquina (A1)
- «Voz e fala»: a voz escolhida no bloco (V3)

**Ligações:** ← **Input de Prompt** (o texto) · ← **Resultado** (quadro inicial) · ← **Continuar pelo último quadro** (o próximo clipe) · ← **Input de Movimento · Motion Control** (o movimento) · ← **Estilos de vídeo** (o movimento) · ← **Modo Take** (as tomadas) · → **Resultado** (o clipe) · → **Trava de vida do webhook** (o túnel responde?) · → **submit_video_generation** (enfileira) · → **Sincronia labial 📌** (o clipe)

**Código:** `src/lib/styles/fitting-motion.ts` · `src/lib/styles/compose-fitting-motion.ts` · `src/lib/canvas/video-view-pair.ts` · `src/components/nodes/video-generator-node.tsx` · `src/components/nodes/block-ports.tsx` · `src/lib/canvas/ports.ts` · `src/components/nodes/use-video-catalog.ts` · `src/components/nodes/video-config.tsx` · `src/components/nodes/pop-menu.tsx` · `src/lib/video/framing.ts` · `src/lib/video/reframe.ts` · `src/lib/video/video-options.ts` · `src/lib/generation/video-generate.ts` · `src/lib/generation/video-contract.ts` · `src/app/api/generations/video/route.ts`

**Banco:** `generations` · `submit_video_generation` · `attach_video_job` · `ai_model_video_prices`

**Docs:** [`docs/plano-video-p64.md`](plano-video-p64.md) · [`docs/plano-video-p65.md`](plano-video-p65.md) · [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) · [`docs/arquitetura.md`](arquitetura.md) § Decisão 1 · [`docs/plano-motion-control.md`](plano-motion-control.md) · [`docs/plano-modelos-movimento.md`](plano-modelos-movimento.md)

<a id="criar-um-clipe"></a>
### Criar um vídeo — 🟡 parcial

*Texto, imagem ou os dois → clipe · cobra quando entrega* · camadas: Uso, Por dentro, Dinheiro · frente: [`docs/plano-modulos.md`](plano-modulos.md)

**O que é.** O bloco que cria um vídeo a partir de um texto, de uma imagem ou dos dois. A imagem é lida do fio na hora, sem cópia no bloco. Enviamos o texto entre aspas sem traduzir. O modelo pode mudar o idioma. Cada clique leva um número: um clique, um vídeo.

**Como usar.** No Arsenal, «Criar um vídeo». Ligar um Input de Prompt, um Input de Imagem, de Produto ou de Cenário, ou um Resultado de imagem, escolher o modelo, conferir o preço no botão e gerar. Em «Voz e trilha» se escolhe a voz do modelo e o que ela diz; em «Ajustes», a câmera, o ritmo e, sem imagem, o visual. Um Input de Movimento ligado ao bloco, junto com uma imagem, copia o movimento do trecho; aí a fala e os Ajustes ficam de fora. Junto da imagem se diz o que ela é: «Primeira cena» ou «Storyboard», a folha com a sequência, que o vídeo anima sem mostrar. «Trilha sonora», na mesma janela da fala, é opcional. «Continuar» cria outro vídeo a partir do último quadro.

- Fase 3 dos módulos. No ar em 28/12, testada no navegador do dono sem gerar nada. Falta o primeiro vídeo pago.
- Nasce em Veo 3.1 Lite, 720p, 6 s, com som (dono, 28/12); com essa rota desligada, no primeiro modelo que aceita só texto.

**Falta:**
- O primeiro vídeo pago, clique do dono: Veo 3.1 Lite, 4 s, 720p, com som = 150 ⚡

**Ligações:** ← **Input de Prompt** (o texto) · ← **Resultado** (a imagem de partida) · ← **Input de Imagem** (primeira cena ou referência) · ← **Input de Produto** (fotos + descrição) · ← **Input de Cenário** (o lugar) · ← **Continuar pelo último quadro** (outro vídeo) · ← **Input de Movimento · Motion Control** (o movimento) · → **Resultado** (o vídeo) · → **Trava de vida do webhook** (o túnel responde?) · → **submit_video_generation** (enfileira)

**Código:** `src/components/nodes/clip-generator-node.tsx` · `src/components/nodes/clip-dialogs.tsx` · `src/lib/canvas/clip.ts` · `src/lib/prompt/quoted.ts` · `src/lib/prompt/clip.ts` · `src/config/clip-phrases.json` · `src/lib/social/attempts.ts` · `src/lib/generation/video-generate.ts` · `src/lib/generation/video-contract.ts` · `src/lib/providers/fal.ts` · `src/components/canvas/node-sidebar.tsx` · `src/lib/canvas/ports.ts` · `src/app/api/generations/video/route.ts`

**Banco:** `generations` · `submit_video_generation` · `attach_video_job` · `take_action_attempt` · `ai_model_video_prices`

**Docs:** [`docs/plano-modulos.md`](plano-modulos.md) § 3. O bloco «Criar um vídeo» · [`docs/plano-video-texto.md`](plano-video-texto.md)

<a id="continuar"></a>
### Continuar pelo último quadro — ✅ feito

*O fim de um clipe vira o começo do próximo* · camadas: Uso

**O que é.** Tira o último quadro de um vídeo e o põe como quadro inicial de um novo gerador de vídeo.

**Como usar.** No Resultado de vídeo, «Continuar deste vídeo».

- O veredito humano do elo segue não medido (ESTADO).

**Ligações:** ← **Resultado** (último quadro) · → **Criar um vídeo** (outro vídeo) · → **Gerar Vídeo** (o próximo clipe)

**Código:** `src/lib/assets/last-frame.ts` · `src/lib/assets/derive-frame.ts`

**Banco:** `assets`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 5.5 O elo

<a id="estilos-video"></a>
### Estilos de vídeo — 🟡 parcial

*Um estilo que se escolhe, um motor que dirige* · camadas: Uso, Por dentro, Futuro · frente: [`docs/plano-estilos-video.md`](plano-estilos-video.md)

**O que é.** A pessoa solta a foto do produto, escolhe um Estilo e clica em Gerar. Onze estilos na estreia (POV, Sem rosto, Sem rosto de cima, Provador, Selfie, Unboxing, Demonstração, Review, React, Rotina, Comercial), cada um com o quadro de partida (imagem) e o movimento (vídeo). Poucos ajustes de marcar, todos com «o motor escolhe». O pedido é montado por trás dos panos — receita com travas e linha do tempo —, e o Diretor escreve o movimento a partir do produto. Uma biblioteca mostra cada estilo com vídeo de exemplo, e o que der certo se salva nela.

**Como usar.** No Gerar Imagem, escolher um Estilo, ligar o produto e gerar; ligar o Resultado a um Gerar Vídeo — o estilo vai junto.

- E0 a E4 prontas em 15/12: o Estilo nos dois blocos, o provador, o estilo no fio, o Diretor e a biblioteca. Sem estilo, o pedido é o de antes, byte a byte.
- E5c, 15/12: o Gerar Vídeo recebe também a imagem de costas, opcional, e só o Kling 3.0 a usa. Publicada; falta o primeiro uso do dono.
- A biblioteca (E4): os 11 da casa e os salvos; «Usar» marca no bloco ou põe o fluxo pronto; «Salvar como estilo» no Resultado de vídeo copia o vídeo para o balde style-library; só a conta dona publica, e o último publicado de cada estilo é o exemplo do cartão da casa.
- O Diretor (E3): no Gerar Vídeo com estilo, o modelo de texto do catálogo lê a imagem e o texto do produto e escreve os gestos; nunca portão, nunca cobra; o clique espera até 30 s por ele.
- A tela conhece só as chaves (menu.ts); as frases em inglês (style-recipes.json) só o servidor lê. Melhorar uma receita = editar o JSON e subir a versão.
- Frente 2 da fila de 13/12, puxada pelo dono em 14/12 à frente da Voz.
- Reescrito em 14/12, à noite: menos campo de texto e mais motor; sem «Ver o pedido»; o estilo viaja no fio da imagem ao vídeo.
- Sem dinheiro até a E5, por prova interna; a E5 é o primeiro vídeo para valer, do dono; a E6 é o Input de Movimento.
- O primeiro vídeo E5 foi aprovado em 15/12. O Input de Movimento tem plano próprio e pausa o estilo enquanto conectado.

**Falta:**
- E5 — conferir a segunda vista em vídeo e os exemplos da biblioteca
- A varredura de órfãos ainda não varre o balde style-library
- E7: Roteiro e Máquina
- E8: o padrão na personagem

**Ligações:** → **Roteiro** (a receita) · → **Gerar Imagem** (o quadro de partida) · → **Gerar Vídeo** (o movimento)

**Código:** `src/lib/styles/menu.ts` · `src/config/style-recipes.json` · `src/lib/styles/recipes.ts` · `src/lib/styles/compose-image.ts` · `src/lib/styles/compose-video.ts` · `src/lib/styles/director.ts` · `src/components/nodes/style-picker.tsx` · `src/components/nodes/choice-controls.tsx` · `src/lib/styles/library.ts` · `src/lib/styles/library-actions.ts` · `src/components/styles/style-library.tsx` · `src/components/styles/save-as-style.tsx`

**Banco:** `saved_styles` · `set_style_published`

**Docs:** [`docs/plano-estilos-video.md`](plano-estilos-video.md) · [`docs/ROADMAP.md`](ROADMAP.md) § 2.1 O catálogo a estabelecer · [`docs/ROADMAP.md`](ROADMAP.md) § 4 · A fila

## Roteiro e filme

<a id="roteiro"></a>
### Roteiro — ✅ feito

*A história cena a cena · cobra o texto* · camadas: Uso, Por dentro, Dinheiro · frente: [`docs/plano-storyboard-c2.md`](plano-storyboard-c2.md)

**O que é.** O node de Storyboard: a IA escreve o roteiro em cenas (fala, ação, duração, chamada para ação), que viram fichas editáveis.

**Como usar.** Toque no “+” e escolha “Fluxo de Storyboard” no Arsenal. Depois, descrever a ideia, gerar e ajustar as fichas.

- As durações vêm dos modelos de vídeo LIGADOS — um modelo novo muda o que o Roteiro escreve.

**Ligações:** ← **Personagem (@)** (a protagonista) · ← **Modelos de vídeo** (as durações) · ← **Estilos de vídeo** (a receita) · → **Máquina** (as cenas) · → **record_generation** (cobra o texto) · → **Camada de adapters** (escreve o roteiro) · → **Voz** (a fala da cena)

**Código:** `src/components/nodes/storyboard-node.tsx` · `src/components/nodes/storyboard-scene-dialog.tsx` · `src/components/nodes/use-text-catalog.ts` · `src/lib/storyboard/generate.ts` · `src/lib/storyboard/actions.ts` · `src/lib/storyboard/contract.ts` · `src/lib/storyboard/recipe.ts` · `src/lib/storyboard/scene-edits.ts` · `src/app/api/storyboards/generate/route.ts`

**Banco:** `storyboards` · `storyboard_scenes` · `cta_library` · `enforce_storyboard_scene_limit` · `record_generation` · `ai_model_text_prices`

**Docs:** [`docs/plano-storyboard-c2.md`](plano-storyboard-c2.md)

<a id="maquina"></a>
### Máquina — 🟡 parcial

*Do roteiro aos clipes, num lote* · camadas: Uso, Por dentro, Dinheiro · frente: [`docs/plano-storyboard-c3.md`](plano-storyboard-c3.md)

**O que é.** Rege o caminho inteiro: imagem de cada cena, clipe de cada cena e o filme — com o pior caso dito antes de cada lote.

**Como usar.** Ligar o Roteiro, a personagem e o produto; conferir o plano e o custo; disparar o lote.

- O lote é uma lista fechada: só despacha o que o clique autorizou (R2.4).
- Desde 29/12/2026: o «Reanimar» confere o saldo antes, cada cena tem um vídeo em andamento por vez, e a emenda refeita espera o vídeo novo da cena de cima.

**Falta:**
- Escolher o modelo de vídeo na Máquina (A1): desenho pronto em 29/12/2026, em espera a pedido do dono
- A pergunta 0.3 — a aba escondida

**Ligações:** ← **Input de Cenário** (o lugar) · ← **Roteiro** (as cenas) · ← **Input de Produto** (o slot do produto) · → **Filme montado** (os clipes) · → **Motorista de lote** (o lote fechado)

**Código:** `src/components/nodes/machine-node.tsx` · `src/lib/storyboard/machine-actions.ts` · `src/lib/storyboard/machine-state.ts` · `src/lib/storyboard/machine-produto.ts` · `src/lib/storyboard/scene-prompt.ts`

**Banco:** `storyboard_scenes`

**Docs:** [`docs/plano-storyboard-c3.md`](plano-storyboard-c3.md) · [`docs/nodes-geracao.md`](nodes-geracao.md) § 3.2 A Máquina de Storyboard

<a id="filme"></a>
### Filme montado — ✅ feito

*Os clipes viram um vídeo · 0 ⚡* · camadas: Uso, Por dentro · frente: [`docs/plano-video-final.md`](plano-video-final.md)

**O que é.** Junta os clipes das cenas num só vídeo, no servidor, sem provedor e sem Spark — com a linhagem de quais partes o formam.

**Como usar.** Na Máquina, depois dos clipes, «Montar».

**Falta:**
- Juntar vídeos do Veo com som: hoje a montagem falha (4 de 4 combinações, 29/12/2026). O conserto juntou 4 de 4 numa cópia e espera a Máquina

**Ligações:** ← **Máquina** (os clipes) · ← **Sincronia labial 📌** (a cena falada) · → **Galeria** (o filme)

**Código:** `src/lib/video/montagem.ts` · `src/lib/video/montar-storyboard.ts` · `src/lib/video/linhagem.ts` · `src/lib/video/linhagem-actions.ts` · `src/app/api/storyboards/montar/route.ts`

**Banco:** `asset_montage_parts` · `record_montage` · `asset_montage_parts_owner_matches` · `reject_asset_montage_parts_update`

**Docs:** [`docs/plano-video-final.md`](plano-video-final.md)

## No servidor

<a id="compilador"></a>
### Compilador de prompt — ✅ feito

*Português + ficha → inglês estruturado* · camadas: Por dentro

**O que é.** Função pura (sem rede, relógio ou acaso) que monta o JSON em inglês: estilo, identidade da personagem, cena, diretivas de referência. Toda geração grava o que ele produziu.

**Como usar.** Não se usa direto: o gerador chama. A prévia ao vivo está no editor da personagem e no inspetor do Resultado.

- Invariantes 10 e 13: dicionário literal; nenhuma geração sem âncora de estilo.

**Ligações:** ← **Gerar Imagem** (prompt em português) · ← **Menções @** (@ vira sujeito) · ← **Tradução com cache** (o inglês) · → **Fila de imagens** (o pedido compilado)

**Código:** `src/lib/prompt/compile.ts` · `src/lib/prompt/canvas.ts` · `src/lib/generation/prompt-structure.ts` · `src/lib/generation/reference-labels.ts`

**Docs:** [`docs/geracao-canonica.md`](geracao-canonica.md) · [`docs/character-sheet.md`](character-sheet.md) · [`docs/nodes-geracao.md`](nodes-geracao.md) § 6. Compilação de canvas

<a id="mencoes"></a>
### Menções @ — ✅ feito

*@ vira sujeito antes da tradução* · camadas: Por dentro

**O que é.** Resolve a menção no servidor, sempre para a versão congelada, e troca o `@` por «ela/ele/a pessoa» antes de traduzir — com as contrações do português.

**Como usar.** Escrever `@nome` no prompt.

- O navegador manda a frase, nunca a versão.

**Ligações:** → **Compilador de prompt** (@ vira sujeito)

**Código:** `src/lib/generation/mentions.ts` · `src/lib/generation/possessive.ts` · `src/lib/entities/handle.ts`

**Banco:** `entity_versions`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md)

<a id="traducao"></a>
### Tradução com cache — ✅ feito

*Campo livre traduzido ao salvar* · camadas: Por dentro

**O que é.** Traduz o prompt e os campos livres da ficha; os da ficha ficam num cache gravado no salvamento, para a compilação nunca chamar a rede.

**Como usar.** Automático.

**Ligações:** → **Compilador de prompt** (o inglês)

**Código:** `src/lib/prompt/translate.ts` · `src/lib/prompt/translator.ts` · `src/lib/character-sheet/translation.ts`

**Docs:** [`docs/geracao-canonica.md`](geracao-canonica.md)

<a id="fila-imagem"></a>
### Fila de imagens — ✅ feito

*Fila é intenção; ledger é fato* · camadas: Por dentro, Dinheiro

**O que é.** Ordena as imagens pedidas e confere o saldo na vez de cada uma; o débito acontece quando a imagem entra em execução, nunca no enfileirar.

**Como usar.** Automático, a partir do gerador.

- Quem sai da fila sem saldo é recusado, sem lançamento, e a fila segue.

**Ligações:** ← **Compilador de prompt** (o pedido compilado) · → **Camada de adapters** (na vez dela) · → **record_generation** (débito na execução) · → **Ingestão e miniaturas** (a imagem)

**Código:** `src/lib/generation/queue.ts` · `src/lib/generation/capacity.ts`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 5.3 A fila de gerações

<a id="motorista"></a>
### Motorista de lote — ✅ feito

*Uma submissão por cena, por clique* · camadas: Por dentro, Dinheiro

**O que é.** Despacha os vídeos do lote da Máquina obedecendo R2: uma submissão por cena, o lote limitado ao tamanho dele, nunca resubmissão automática, só o que o clique autorizou.

**Como usar.** Automático, a partir da Máquina.

- Nascido do incidente de 29/08 (626 submissões).
- As simulações vermelho→verde rodam antes de qualquer commit que o toque.
- Desde 29/12/2026, o servidor também recusa, antes de gravar, o pedido de uma cena que já tem vídeo na fila ou gerando.

**Ligações:** ← **Máquina** (o lote fechado) · ← **R1–R4** (R2: o teto) · → **submit_video_generation** (uma por cena)

**Código:** `src/lib/storyboard/machine-video.ts`

**Banco:** `submit_video_generation`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § R2 · Teto absoluto no motorista · [`docs/plano-storyboard-c3.md`](plano-storyboard-c3.md)

<a id="trava-vida"></a>
### Trava de vida do webhook — ✅ feito

*Ninguém atende? Não gasta* · camadas: Por dentro, Dinheiro

**O que é.** Antes de cada clique de vídeo, uma ida à rede confere que o túnel do webhook responde (só 401 ou 405 contam). Sem resposta, recusa antes do primeiro Spark.

**Como usar.** Automático. O túnel entra no comando que sobe o dev, nunca no arquivo.

**Ligações:** ← **Criar um vídeo** (o túnel responde?) · ← **Gerar Vídeo** (o túnel responde?)

**Código:** `src/app/api/generations/video/webhook-alive/route.ts`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § O túnel do webhook vive no COMANDO

<a id="webhook"></a>
### Webhook da fal — ✅ feito

*A entrega do vídeo, assinada* · camadas: Por dentro, Dinheiro

**O que é.** Recebe a resposta da fal, confere a assinatura ED25519 sobre o corpo bruto, ingere o vídeo e chama a função que cobra.

**Como usar.** Automático.

- Assinatura inválida: 401, sem tocar no banco.

**Ligações:** ← **fal** (a entrega, assinada) · → **complete_video_generation** (cobra) · → **Ingestão e miniaturas** (o vídeo)

**Código:** `src/app/api/webhooks/fal/route.ts` · `src/lib/generation/video-complete.ts`

**Banco:** `complete_video_generation`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § Segurança

<a id="reconciliacao"></a>
### Reconciliação — ✅ feito

*O vídeo que não voltou, buscado* · camadas: Por dentro, Dinheiro

**O que é.** Pergunta à fal pelos vídeos que ficaram sem resposta e conclui pelo mesmo caminho do webhook. E o runbook confere painel da fal × banco, por id.

**Como usar.** Ao fim de toda sessão que submeteu vídeo: o runbook da conta fal.

**Ligações:** → **complete_video_generation** (o que não voltou)

**Código:** `src/app/api/generations/video/reconcile/route.ts` · `src/lib/generation/video-reconcile.ts`

**Banco:** `complete_video_generation`

**Docs:** [`docs/runbook-conta-fal.md`](runbook-conta-fal.md)

<a id="ingestao"></a>
### Ingestão e miniaturas — ✅ feito

*Todo resultado vai para o nosso Storage* · camadas: Por dentro

**O que é.** Copia todo resultado do provedor para o Supabase Storage na hora (URL de provedor expira), registra em `assets`, gera miniatura e assina URLs com cache. Ao abrir o canvas, os endereços das imagens vêm com a página, fora da fila.

**Como usar.** Automático. Envio do usuário também passa por aqui, com o tipo lido nos bytes.

- A varredura de órfãos: `npm run sweep:orphans`, só relatório.

**Ligações:** ← **Webhook da fal** (o vídeo) · ← **Fila de imagens** (a imagem) · → **Gerações** (o asset)

**Código:** `src/lib/assets/actions.ts` · `src/lib/assets/signing.ts` · `src/lib/assets/sign-batch.ts` · `src/lib/canvas/open-canvas.ts` · `src/lib/canvas/opening.ts` · `src/lib/assets/upload-client.ts` · `src/lib/assets/upload-path.ts` · `src/lib/assets/image-bytes.ts` · `src/lib/assets/thumbnail.ts` · `src/lib/assets/thumbnail-backfill.ts` · `src/app/api/assets/thumbnails/backfill/route.ts`

**Banco:** `assets` · `assets_herdar_projeto`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 3 · [`docs/plano-egress.md`](plano-egress.md)

<a id="tempo-real"></a>
### Tempo real — ✅ feito

*O banco avisa a tela* · camadas: Por dentro

**O que é.** Assinaturas do Supabase Realtime que levam ao canvas o estado das gerações, do projeto e da carteira.

**Como usar.** Automático.

**Ligações:** ← **Gerações** (mudou) · → **Resultado** (aparece no canvas)

**Código:** `src/lib/supabase/realtime.ts` · `src/lib/generation/generation-feed.ts` · `src/lib/projects/status-feed.ts` · `src/lib/sparks/wallet-feed.ts`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 1

## Provedores

<a id="adapters"></a>
### Camada de adapters — ✅ feito

*Nenhum código chama modelo direto* · camadas: Por dentro, Catálogo

**O que é.** A interface `GenerationProvider`: o produto pede, o adapter do fornecedor traduz. Modelo novo = linha em `ai_models` por migration + adapter.

**Como usar.** Para um modelo novo: migration no catálogo e, se o pedido for diferente, uma entrada no adapter.

- Chave só em variável de ambiente; a tela recebe só «configurado: sim/não».

**Ligações:** ← **Fila de imagens** (na vez dela) · ← **Roteiro** (escreve o roteiro) · ← **Extração** (lê a foto) · ← **Ler a foto** (lê a foto) · → **Google (Gemini)** (Gemini) · → **Anthropic (Claude)** (Claude) · → **fal** (vídeo)

**Código:** `src/lib/providers/registry.ts` · `src/lib/providers/types.ts` · `src/lib/providers/keys.ts`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 2

<a id="fal"></a>
### fal — ✅ feito

*Vídeo, o Muse e o GPT Image 2; voz no catálogo* · camadas: Por dentro, Dinheiro, Catálogo

**O que é.** O fornecedor de vídeo e, desde 17/12/2026 (T2), de imagem. Fila, assinatura, status, download e a chamada direta em `fal-queue.ts`; o vídeo por modelo em `fal.ts`; a imagem (o Muse e, desde 19/12/2026, o GPT Image 2 em alta e média) em `fal-image.ts`, pela porta direta, sem fila; as regras do GPT Image 2, para os dois caminhos, em `gpt-image.ts`. Saldo pré-pago: é o teto de estrago.

**Como usar.** Recarga automática: NUNCA. O dono confere o saldo antes de testes pagos.

- R3: compras pequenas; alerta não é limite.

**Ligações:** ← **Camada de adapters** (vídeo) · ← **submit_video_generation** (o job) · ← **R1–R4** (R3: saldo pré-pago) · → **Webhook da fal** (a entrega, assinada) · → **Modelos de vídeo** (oferece)

**Código:** `src/lib/providers/fal.ts` · `src/lib/providers/fal-queue.ts` · `src/lib/providers/fal-image.ts`

**Banco:** `ai_providers`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § R3 · fal · [`docs/runbook-conta-fal.md`](runbook-conta-fal.md)

<a id="google"></a>
### Google (Gemini) — ✅ feito

*Imagem, roteiro e leitura de produto* · camadas: Por dentro, Catálogo

**O que é.** Os modelos de imagem Gemini. E o Gemini Flash, que escreve o roteiro, o movimento do Diretor e é o padrão da leitura de produto.

**Como usar.** Pelo catálogo; nada chama direto.

**Ligações:** ← **Camada de adapters** (Gemini) · → **Modelos de imagem** (oferece) · → **Modelos de texto e visão** (oferece)

**Código:** `src/lib/providers/google.ts`

**Banco:** `ai_providers`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md)

<a id="anthropic"></a>
### Anthropic (Claude) — ✅ feito

*Ficha da personagem e tradução* · camadas: Por dentro, Catálogo

**O que é.** Os modelos de texto e visão da Anthropic: a extração da ficha (o Sonnet é o padrão), a tradução (Haiku) e a leitura de produto, quando escolhida no seletor.

**Como usar.** Pelo catálogo; nada chama direto.

**Ligações:** ← **Camada de adapters** (Claude) · → **Modelos de texto e visão** (oferece)

**Código:** `src/lib/providers/anthropic.ts`

**Banco:** `ai_providers`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md)

## Carteira e cobrança

<a id="carteira"></a>
### Carteira — ✅ feito

*O saldo é projeção do ledger* · camadas: Dinheiro, Por dentro

**O que é.** `wallets.balance_cents`, mantido pelo banco a cada lançamento, com saldo negativo bloqueado.

**Como usar.** Só leitura para o usuário.

**Ligações:** ← **Ledger** (o saldo)

**Código:** `src/lib/sparks/index.ts` · `src/lib/sparks/balance-store.ts`

**Banco:** `wallets` · `apply_ledger_transaction`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 5

<a id="ledger"></a>
### Ledger — ✅ feito

*Append-only · lista fechada de quem escreve* · camadas: Dinheiro, Por dentro

**O que é.** Cada débito e crédito em centavos. Ninguém faz UPDATE nem DELETE; correção é estorno novo. Só quatro funções do banco escrevem nele — conferidas por `escritores-do-ledger.sql`.

**Como usar.** Função nova que cobra entra na lista no MESMO commit da migration que a cria.

- Estorno: só o dono autoriza e roda (R4).

**Ligações:** ← **record_generation** (o débito) · ← **record_extraction** (o débito) · ← **record_product_reading** (o débito) · ← **complete_video_generation** (o débito) · ← **R1–R4** (R4: estorno) · ← **RLS e travas do banco** (recusa UPDATE e DELETE) · → **Conta e extrato** (o extrato) · → **Carteira** (o saldo)

**Código:** `src/lib/sparks/ledger.ts` · `supabase/travas/escritores-do-ledger.sql`

**Banco:** `ledger_transactions` · `reject_ledger_update` · `reject_ledger_delete`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § R4 · Estorno · [`docs/arquitetura.md`](arquitetura.md) § Decisão 5

<a id="record-generation"></a>
### record_generation — ✅ feito

*Grava e cobra imagem e texto* · camadas: Dinheiro, Por dentro

**O que é.** Grava a geração e debita numa transação, com o preço lido do catálogo (por tamanho, quando nomeado) e a carteira travada. Confere projeto e fluxo.

**Como usar.** Chamada pelo servidor; nunca recebe preço por argumento.

- Recusa: GN001 a GN005.

**Ligações:** ← **Fila de imagens** (débito na execução) · ← **Imagens canônicas** (cobra a folha) · ← **Roteiro** (cobra o texto) · ← **Modelos de imagem** (o preço) · → **Gerações** (a linha) · → **Ledger** (o débito)

**Banco:** `record_generation`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Invariantes garantidas pelo banco

<a id="record-extraction"></a>
### record_extraction — ✅ feito

*Grava e cobra a extração* · camadas: Dinheiro, Por dentro

**O que é.** Grava a extração e debita, com o preço do catálogo. Falha não cobra.

**Como usar.** Chamada pelo servidor.

- Recusa: EX001 a EX003.

**Ligações:** ← **Extração** (cobra) · ← **Modelos de texto e visão** (o preço) · → **Ledger** (o débito)

**Banco:** `record_extraction`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md)

<a id="record-product-reading"></a>
### record_product_reading — ✅ feito

*Grava e cobra a leitura de produto* · camadas: Dinheiro, Por dentro

**O que é.** A irmã de `record_extraction` para o produto: confere projeto, foto, modelo e saldo, grava e debita numa transação.

**Como usar.** Chamada pelo servidor.

- Recusa: EX001, EX003, EX004, EX005.

**Ligações:** ← **Ler a foto** (cobra) · ← **Modelos de texto e visão** (o preço) · → **Ledger** (o débito)

**Banco:** `record_product_reading` · `enforce_product_reading_ownership`

**Docs:** [`docs/plano-produto-diz.md`](plano-produto-diz.md)

<a id="submit-video"></a>
### submit_video_generation — ✅ feito

*Enfileira o vídeo — ainda sem débito* · camadas: Dinheiro, Por dentro

**O que é.** Cria a geração de vídeo como `queued`, conferindo o modelo ligado (VD003), o preço da duração, resolução e som (VD004), o projeto e o fluxo. Não debita: o débito é na entrega.

**Como usar.** Chamada pela rota de vídeo e pelo motorista.

**Ligações:** ← **Criar um vídeo** (enfileira) · ← **Gerar Vídeo** (enfileira) · ← **Motorista de lote** (uma por cena) · ← **Modelos de vídeo** (ligado? que preço?) · → **fal** (o job)

**Banco:** `submit_video_generation` · `attach_video_job`

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

<a id="complete-video"></a>
### complete_video_generation — ✅ feito

*Cobra quando o provedor entrega* · camadas: Dinheiro, Por dentro

**O que é.** Conclui o vídeo e debita, relendo o preço do catálogo pelos parâmetros gravados. Falha não cobra.

**Como usar.** Chamada pelo webhook e pela reconciliação.

**Ligações:** ← **Webhook da fal** (cobra) · ← **Reconciliação** (o que não voltou) · → **Ledger** (o débito)

**Banco:** `complete_video_generation`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Decisão 1

<a id="regras-dinheiro"></a>
### R1–R4 — ✅ feito

*Pior caso, teto, saldo da fal, estorno* · camadas: Dinheiro

**O que é.** As regras nascidas do incidente de 29/08: todo clique pago declara o pior caso antes (R1); o motorista tem teto (R2); o saldo pré-pago da fal é o teto de estrago (R3); estorno só pelo dono, um por geração (R4).

**Como usar.** Antes de qualquer clique pago: escrever o pior caso e comparar com o portão.

**Ligações:** → **Motorista de lote** (R2: o teto) · → **fal** (R3: saldo pré-pago) · → **Ledger** (R4: estorno)

**Código:** `supabase/correcoes/20260829_estorno_incidente_laco_reanimacao.sql`

**Docs:** [`CLAUDE.md`](../CLAUDE.md) § Dinheiro e limites de estrago

## Catálogo

<a id="modelos-imagem"></a>
### Modelos de imagem — 🟡 parcial

*Gemini, o Muse e o GPT Image 2, com preço por resolução* · camadas: Catálogo, Dinheiro · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** Os modelos com `image_gen` e o preço de cada resolução em `ai_model_image_prices`. O seletor do gerador lê só os ligados. Desde 17/12/2026 (T2), o Muse Image (Meta, pela fal): um tamanho só, 2K a 10 ⚡. Desde 19/12/2026 (A4), o GPT Image 2 pela fal em duas linhas — alta (165 / 175 / 310 ⚡) e média (50 / 55 / 90 ⚡), em 1K, 2K e 4K.

**Como usar.** Modelo novo: migration com o preço por resolução + adapter.

- A primeira imagem do Muse saiu em 18/12/2026, 2K, 10 ⚡. Outros 13 pedidos falharam sem cobrar: 12 recusados pelo fornecedor e 1 por tempo.

**Falta:**
- Os outros geradores de imagem da fal (A4)
- O GPT Image 2 direto na OpenAI — o motor já serve; falta o adaptador e a linha da OpenAI com preço por tamanho (ok do dono)
- Grok por último (chave da xAI)

**Ligações:** ← **Google (Gemini)** (oferece) · → **record_generation** (o preço)

**Código:** `src/lib/ai/catalog.ts` · `src/lib/ai/catalog-types.ts` · `src/lib/ai/pricing.ts` · `src/components/ui/model-select.tsx` · `supabase/migrations/20261217124033_muse_imagem.sql` · `supabase/migrations/20261219041445_gpt_image_fal.sql` · `src/lib/providers/gpt-image.ts`

**Banco:** `ai_models` · `ai_model_image_prices` · `enforce_image_price_capability`

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) · [`docs/ROADMAP.md`](ROADMAP.md) § 1.4 Catálogo de modelos

<a id="modelos-video"></a>
### Modelos de vídeo — 🟡 parcial

*12 em três linhas, todos ligados* · camadas: Catálogo, Dinheiro · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** Vídeo comum — doze modelos em três linhas, só os mais recentes: Kling (4.5 Preview, 4.0, 4.0 Flash, 3.0 Pro, 3.0 Standard, 2.1), Veo (3.1, 3.1 Fast, 3.1 Lite) e Seedance (2.5, 2.5 Flash, 2.0). 661 preços desse grupo por duração × qualidade × som, de 90 a 40.990 ⚡. Todos ligados desde 14/12; o padrão ainda é o Kling 2.1. Movimento — seis modelos dedicados com 162 preços. Total registrado em 22/12 para vídeo — 823 preços.

**Como usar.** Ligar ou desligar um modelo é um SQL de uma linha, dito antes. Modelo novo: migration com os preços + a forma do pedido no adaptador da fal.

- Desligado: não aparece na tela e o banco recusa (VD003).
- Já entregaram vídeo de verdade: Kling 2.1, Kling 3.0 Standard (15/12) e Veo 3.1 Lite (19/12), sem som; Veo 3.1 Fast (26 e 29/12), com som; e, no movimento, Kling 2.6 Standard (19/12).

**Falta:**
- O primeiro vídeo de verdade dos outros modelos, cada um um clique do dono
- Trocar o padrão — o Kling 2.1 está descontinuado na fal
- A leva seguinte — Wan para vídeo comum e outros (A3)

**Ligações:** ← **fal** (oferece) · ← **Famílias de modelo** (agrupa os caminhos) · → **submit_video_generation** (ligado? que preço?) · → **Roteiro** (as durações)

**Código:** `src/lib/ai/catalog.ts` · `src/lib/video/video-options.ts` · `src/lib/video/machine-model.ts` · `src/lib/providers/fal.ts` · `supabase/migrations/20261214132021_tres_videos_desligados.sql` · `supabase/migrations/20261214182206_catalogo_video_completo.sql` · `src/lib/video/motion-models.ts` · `supabase/migrations/20261219191541_motion-e6.sql` · `supabase/migrations/20261222165758_modelos_movimento.sql`

**Banco:** `ai_models` · `ai_model_video_prices` · `enforce_video_price_capability`

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) · [`docs/plano-motion-control.md`](plano-motion-control.md) · [`docs/plano-modelos-movimento.md`](plano-modelos-movimento.md)

<a id="modelos-texto"></a>
### Modelos de texto e visão — ✅ feito

*Extração, leitura e roteiro* · camadas: Catálogo, Dinheiro

**O que é.** Os modelos de extração, leitura de produto e roteiro, com os preços de texto por tipo de trabalho.

**Como usar.** Pelo seletor de cada tela.

- O padrão da leitura de produto é o Gemini Flash; o Sonnet nunca é ele.

**Ligações:** ← **Google (Gemini)** (oferece) · ← **Anthropic (Claude)** (oferece) · → **record_extraction** (o preço) · → **record_product_reading** (o preço)

**Código:** `src/lib/ai/catalog.ts`

**Banco:** `ai_models` · `ai_model_text_prices` · `enforce_text_price_capability`

**Docs:** [`docs/motor-extracao.md`](motor-extracao.md)

<a id="familias"></a>
### Famílias de modelo — 🟡 parcial

*Um modelo, dois caminhos* · camadas: Catálogo · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** `ai_models.model_family` diz quais linhas são o mesmo modelo por caminhos diferentes — pela fal ou direto na fonte. Cada caminho tem endereço, chave e preço próprios.

**Como usar.** Ao cadastrar o caminho direto de um modelo, usar a mesma família.

- Um caminho por fornecedor dentro da família (índice único).

**Falta:**
- A escolha do caminho na tela (A5)

**Ligações:** ← **Painel de modelos** (escolhe o caminho) · ← **Direto na fonte** (o segundo caminho) · → **Modelos de vídeo** (agrupa os caminhos)

**Código:** `supabase/migrations/20261214132021_tres_videos_desligados.sql`

**Banco:** `ai_models`

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) § Um modelo, dois caminhos

<a id="presets"></a>
### Formatos por canal — 🟡 parcial

*Proporção por canal* · camadas: Catálogo, Uso

**O que é.** Os presets de proporção e resolução por canal (Instagram, TikTok, YouTube…), em arquivo de dados.

**Como usar.** No gerador, escolher o formato.

**Falta:**
- O pixel do canal (nada sai em 1080 × 1350)
- TikTok Shop, Pinterest, capas, banners, anúncios

**Ligações:** → **Gerar Imagem** (o formato)

**Código:** `src/config/format-presets.json` · `src/lib/generation/presets.ts`

**Docs:** [`docs/nodes-geracao.md`](nodes-geracao.md) § 7. Formatos por canal

## Banco e arquivos

<a id="geracoes"></a>
### Gerações — ✅ feito

*Cada execução, com custo e prompt* · camadas: Por dentro

**O que é.** A tabela `generations`: modelo, status, custo real e cobrado, o português e o inglês compilado, projeto, fluxo e cena. Só as funções de cobrança escrevem.

**Como usar.** Só leitura para o usuário.

**Ligações:** ← **Ingestão e miniaturas** (o asset) · ← **record_generation** (a linha) · ← **RLS e travas do banco** (só as funções escrevem) · → **Tempo real** (mudou)

**Código:** `src/lib/generation/history.ts` · `src/lib/generation/asset-payloads.ts`

**Banco:** `generations` · `generations_carimbar_projeto_do_asset` · `workflow_stays_in_project`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § As 31 tabelas

<a id="seguranca-banco"></a>
### RLS e travas do banco — ✅ feito

*Default-deny em todas as tabelas* · camadas: Por dentro

**O que é.** Toda tabela com RLS e nada acessível sem política explícita; as invariantes moram em gatilhos e CHECKs, não em código que precisa lembrar. Exclusão de conta abre a cascata (LGPD).

**Como usar.** Mudança de schema: só migration + `npm run db:push`, com o ritual.

**Ligações:** → **Ledger** (recusa UPDATE e DELETE) · → **Gerações** (só as funções escrevem)

**Código:** `scripts/db-push.mts` · `supabase/travas/escritores-do-ledger.sql`

**Banco:** `set_updated_at` · `enforce_product_image_limit` · `profiles`

**Docs:** [`docs/arquitetura.md`](arquitetura.md) § Invariantes garantidas pelo banco

## O que vem

<a id="voz"></a>
### Voz — ⏳ na fila

*A fala da personagem · ElevenLabs* · camadas: Futuro · frente: [`docs/plano-voz.md`](plano-voz.md)

**O que é.** A voz como identidade da personagem, e o texto da fala virando áudio — pela ElevenLabs direta (créditos mensais) ou pela fal. A voz lembra por qual caminho fala.

**Como usar.** —

- Antes dos testes pagos de vídeo: nenhum clipe mudo pago (decisão do dono, 14/12).
- O desenho da voz escolhida está pausado (28/12/2026). No «Criar um vídeo» já se usa a voz do próprio modelo.

**Falta:**
- A fala vira áudio, com a lista de vozes (V1)
- A seção «Voz» na ficha (V2)
- Clonar uma voz (V5)
- A ElevenLabs direto, com a chave do dono (V6)

**Ligações:** ← **Personagem (@)** (a identidade de voz) · ← **Roteiro** (a fala da cena) · → **Sincronia labial 📌** (o áudio) · → **Avatar falante** (o áudio)

**Docs:** [`docs/plano-voz.md`](plano-voz.md) · [`docs/notas-voz.md`](notas-voz.md) · [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

<a id="sincronia-labial"></a>
### Sincronia labial 📌 — ⏳ na fila

*A boca acompanha a fala* · camadas: Futuro · frente: [`docs/plano-voz.md`](plano-voz.md)

**O que é.** Vídeo + áudio → a boca mexendo com a fala. Decisão do dono (14/12): a sincronia do Kling — 55 ⚡ por bloco de 5 s, lado de 720 a 1920 px. Os clipes antigos (716 px) não servem; o motor passou a pedir 720p ou mais.

**Como usar.** —

- 📌 «Não pode ficar de lado» — dono, 13/12.

**Falta:**
- «Voz e fala» no Gerar Vídeo e «Dar voz» no Resultado (V3)
- A etapa na Máquina (V4)
- A montagem junta cena com som e cena sem som — hoje recusa (V4)

**Ligações:** ← **Voz** (o áudio) · ← **Gerar Vídeo** (o clipe) · → **Filme montado** (a cena falada)

**Docs:** [`docs/plano-voz.md`](plano-voz.md) · [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) § O que a A0 leu

<a id="avatar"></a>
### Avatar falante — ◌ projeção

*Foto + fala → a pessoa falando* · camadas: Futuro

**O que é.** Um caminho sem vídeo antes: a imagem e o áudio viram a personagem falando (Kling AI Avatar v2, OmniHuman).

**Como usar.** —

**Ligações:** ← **Voz** (o áudio)

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) § O que a A0 leu

<a id="agentes-venda"></a>
### Agentes de venda — ◌ projeção

*Estratégia, ganchos, roteiro de venda e conferente* · camadas: Futuro

**O que é.** Ideias mapeadas em 14/12 a partir de um sistema de mercado: uma leitura de estratégia de venda do produto (público, ângulo, textos), ganchos e títulos, roteiros de venda por método, o storyboard de nove fotos, a troca de imagem, um vídeo por cor e o conferente de regras antes de publicar. Aqui cada um seria uma peça embutida no fluxo, nunca um texto para copiar.

**Como usar.** —

- Sem fila e sem promessa: «por enquanto a gente não implementa, mas já pode deixar mapeado» — dono, 14/12.

**Ligações:** → **Input de Produto** (a estratégia)

**Docs:** [`docs/ROADMAP.md`](ROADMAP.md) § 2.2 Mapeado para depois

<a id="video-modelo"></a>
### Do vídeo que viralizou ao nosso 📌 — ◌ projeção

*Primeiro quadro, editor, análise e copywriter* · camadas: Futuro

**O que é.** Ideias do dono de 25/12: tirar o primeiro quadro exato do vídeo modelo, separar Comparar de Editar, editar com texto e emoji, transcrever e analisar o vídeo, recriar a fala com um copywriter, colar o endereço em vez de enviar, e guardar só o nosso vídeo com o quadro.

**Como usar.** —

- É o detalhe do «recriar um vídeo que vende», da T7. Sem fase aberta.
- A parte de servidor e armazenamento (Cloudflare, Supabase, VPS) está no §4 do plano.

**Ligações:** → **Input de Movimento · Motion Control** (o vídeo modelo)

**Docs:** [`docs/plano-video-modelo.md`](plano-video-modelo.md) § 1. As ideias, e o que já existe

<a id="modulos"></a>
### Os módulos do Arsenal — 🟡 parcial

*Mostrar um produto, Criar um vídeo, Contar uma história* · camadas: Futuro

**O que é.** O Arsenal em grupos pelo que a pessoa quer fazer. Personagens no alto; o Gerar Vídeo de hoje, sem mudança, em «Mostrar um produto»; um bloco novo, que parte de um texto ou de uma imagem, em «Criar um vídeo»; o Roteiro e a Máquina em «Contar uma história». O «+» cria o fluxo em branco.

**Como usar.** No canvas, abrir o Arsenal e escolher pelo grupo. Nas abas, um toque no «+» cria o fluxo em branco.

- Aprovado pelo dono em 27/12/2026. Prontas: fase 1 (o «+» em branco), em 27/12, e fase 2 (o Arsenal em grupos), em 28/12. A fase 3, o bloco «Criar um vídeo», está no ar desde 28/12 e fecha com o primeiro vídeo pago.
- O vídeo só com texto, pronto em 26/12, é a base do bloco novo. Depois dele vem o Muse Video 2, da Meta.

**Falta:**
- O primeiro vídeo pago do «Criar um vídeo» fecha a fase 3

**Ligações:** → **Prateleira de tipos** (os grupos)

**Docs:** [`docs/plano-modulos.md`](plano-modulos.md) § 2. O Arsenal aprovado · [`docs/plano-video-texto.md`](plano-video-texto.md) § 3. O que a parte 1 faz

<a id="biblioteca-prompts"></a>
### Biblioteca de prompts 📌 — ◌ projeção

*Prompts prontos para imagem, movimento e vídeo* · camadas: Futuro

**O que é.** Prompts prontos para gerar imagens, dar movimento e gerar vídeos. Pedida pelo dono em 27/12/2026, no lugar de um botão de exemplos. Sem data; nenhum botão a anuncia até ela existir.

**Como usar.** —

- Falta desenhar: quem escreve, onde abre e se cada prompt mostra o resultado que deu.

**Ligações:** → **Input de Prompt** (o texto pronto)

**Docs:** [`docs/plano-modulos.md`](plano-modulos.md) § 5. A biblioteca de prompts 📌

<a id="carrossel"></a>
### Carrossel 📌 — ◌ projeção

*Várias imagens que contam uma história* · camadas: Futuro

**O que é.** Uma sequência de imagens com a mesma personagem e produto, para Instagram e TikTok.

**Como usar.** —

- 📌 «Não pode ficar de lado» — dono, 13/12.

**Ligações:** → **Gerar Imagem** (a sequência)

**Docs:** [`docs/ROADMAP.md`](ROADMAP.md) § 2.1 O catálogo a estabelecer

<a id="mcp"></a>
### MCP do TKS 📌 — ◌ projeção

*Criar pelo chat, como à mão* · camadas: Futuro

**O que é.** Um servidor MCP para que agentes criem no TKS pelo chat o mesmo que se cria à mão — e a primeira ferramenta dele é este mapa.

**Como usar.** —

- Princípio de 13/12: à mão e por MCP.

**Ligações:** → **Mapa do sistema** (a primeira ferramenta)

**Docs:** [`docs/ROADMAP.md`](ROADMAP.md) § Os dois princípios de 13/12/2026

<a id="publicacao"></a>
### Publicação — 🟡 parcial

*Do TKS para as redes* · camadas: Futuro · frente: [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md)

**O que é.** Publicar o que foi criado, com sistema próprio, começando pelo TikTok. São as fases T4 e T6 do plano do produto à venda.

**Como usar.** No Resultado de um vídeo, «Publicar no TikTok». Só para a conta dona.

- No ar no TikTok: como «Somente eu» desde 26/12/2026 e como rascunho desde 29/12/2026.

**Falta:**
- Post público: espera a auditoria do TikTok e pede mudança no TKS, que hoje só aceita «Somente eu»
- Agendar (T4b), com plano próprio
- O produto no post (T6)
- Instagram, Facebook e as outras redes

**Ligações:** ← **Do produto à venda** (publicar e agendar) · → **Galeria** (o que sai) · → **Contas do TikTok** (a primeira fatia)

**Docs:** [`docs/ROADMAP.md`](ROADMAP.md) § 4 · A fila

<a id="tiktok-contas"></a>
### Contas do TikTok — 🟡 parcial

*Ligar, publicar privado ou mandar rascunho* · camadas: Futuro · frente: [`docs/plano-tiktok-contas.md`](plano-tiktok-contas.md)

**O que é.** A primeira fatia da T4 (T4a): ligar a conta do TikTok da pessoa, escolher qual delas cada projeto usa, publicar um vídeo como privado, ou mandá-lo como rascunho para a pessoa terminar no aplicativo do TikTok, ver o andamento e desligar. Só para a conta dona.

**Como usar.** Só para a conta dona: o botão TikTok no canvas, ao lado do nome do projeto; «Ver as contas» na tela Conta, que não depende de ter projeto; ou a escolha da conta em «Novo projeto», que tem «Escolher depois». No canvas, «Usar neste projeto» troca a conta do projeto. Excluir um projeto não desliga a conta: «Desligar», na janela, vale para todos os projetos que a usam. Para publicar: no Resultado de um vídeo, «Publicar no TikTok»; conferir a conta e a prévia, escolher «Somente eu» e clicar. Um clique envia no máximo um vídeo; a janela mostra as três etapas, e o cartão acompanha sozinho por até 1 hora e ganha um check verde quando publica. Para mandar como rascunho, na mesma janela: vai só o vídeo, para a Caixa de entrada do TikTok, e quem escreve a legenda e publica é a pessoa, no aplicativo. Conta ligada antes do rascunho pede para ligar de novo, sem desligar.

- A C1a está no ar desde 24/12/2026: a entrega do vídeo pela /midia e os cabeçalhos do site, provadas em produção.
- A C1b está no banco de produção desde 24/12/2026: as quatro tabelas, a cifra dos tokens e o limite de tentativas, provados lá.
- A C2 (ligar, renovar e desligar, com a janela Contas do TikTok) foi provada em 24/12/2026 contra um TikTok de mentira, na tela em localhost e no banco de produção. Com o TikTok de verdade, desde 26/12/2026 (C4).
- A P2 (a conta é da pessoa, e cada projeto escolhe uma ou nenhuma) está no banco de produção desde 25/12/2026 e foi provada na tela, em localhost, contra um TikTok de mentira: 17 de 17. No ar desde o mesmo dia. O que segue sem prova está no §13 do plano.
- A C3 (publicar um vídeo como privado) está no ar desde 26/12/2026, sem migration: 19 de 19 passos na tela, contra um TikTok de mentira. O primeiro post de verdade saiu no mesmo dia, às 12:18.
- Respondido pelo dono em 28/12/2026: «Trocar» vale só para aquele vídeo, e a legenda abre vazia.
- Antes de post público ou de outra pessoa usar, três pontos se reabrem: o espaço das cópias, o limite de aberturas e a retomada depois de recarregar (§8 do plano).
- As chaves de produção estão na Vercel desde 29/12/2026 e ligaram uma conta em 30/12.
- O rascunho (§16 do plano) foi provado em 29/12/2026, em memória, contra um TikTok de mentira. A migration dele está no banco de produção desde o mesmo dia, com 47 de 47 regras provadas lá. Com o TikTok de verdade, no mesmo dia: o vídeo chegou ao aplicativo.
- O TikTok aprovou o app em 29/12/2026. A auditoria, que libera o post público, foi pedida no mesmo dia (§15 do plano).

**Falta:**
- A resposta da auditoria, pedida em 29/12/2026 (2 a 4 semanas). Até lá, publicar direto só sai como «Somente eu».
- Mandar um rascunho com as chaves de produção e ver se ele sai como público pelo aplicativo do TikTok

**Ligações:** ← **Publicação** (a primeira fatia) · ← **Resultado** (publicar o vídeo) · → **Produtos do TikTok** (a conta de afiliado) · → **Projetos** (cada projeto escolhe uma conta)

**Código:** `next.config.ts` · `scripts/provar-entrega.mts` · `src/lib/social/seal.ts` · `src/lib/social/attempts.ts` · `src/lib/social/entry.ts` · `src/lib/social/tiktok.ts` · `src/lib/social/accounts.ts` · `src/lib/social/actions.ts` · `src/app/api/auth/tiktok/callback/route.ts` · `src/components/social/tiktok-accounts.tsx` · `src/lib/social/publish.ts` · `src/components/social/tiktok-publish.tsx`

**Banco:** `social_accounts` · `project_social_accounts` · `social_account_tokens` · `social_posts` · `action_attempts` · `take_action_attempt` · `save_social_account` · `refuse_social_renewal` · `reserve_social_post` · `begin_social_unlink`

**Docs:** [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md) § T0 · Os cadastros

<a id="produtos-tiktok"></a>
### Produtos do TikTok — 🟡 parcial

*Ligar a conta de afiliado, buscar e usar no card* · camadas: Futuro, Por dentro · frente: [`docs/plano-tiktok-produtos.md`](plano-tiktok-produtos.md)

**O que é.** A busca de produtos do TikTok Shop (T5, P1): ligar a conta de afiliado, abrir a janela «Produtos do TikTok» nos mais vendidos, buscar por palavra, ordenar por mais vendidos, maior comissão ou menor preço, e «Usar produto». O card recebe o nome e a foto do anúncio, copiada para a galeria. Só para a conta dona.

**Como usar.** Em Contas do TikTok, «Ligar conta de afiliado». Depois, no card de Produto vazio, «Buscar produto»; ou, no Arsenal, a mesma busca, que cria o card. «Ver anúncio» abre o produto no TikTok. Para tirar a conta, «Desligar».

- São dois apps e duas autorizações no TikTok: o de publicar e o da loja. Desligar um não desliga o outro.
- Nada da busca é guardado. Fica no card o número, o nome e a loja do produto escolhido, e na galeria a foto dele.
- O TikTok Shop não deixa o app cancelar a autorização: «Desligar» apaga a conta e as chaves aqui. O aviso do TikTok, quando a pessoa tira o acesso por lá, apaga só as chaves.
- A busca não traz a nota do produto nem a da loja. Quem quer conferir abre o anúncio.
- Com a loja de verdade, pelo site, em 30/12/2026: o dono ligou a conta de afiliado, buscou, usou um produto no card e abriu o anúncio. 0 ⚡, sem erro e sem segredo nos registros (§10 do plano).
- Quem já tinha dado o acesso vê no TikTok só «Remove all access», sem botão de autorizar: é remover, fechar a página e clicar de novo em «Ligar conta de afiliado».

**Falta:**
- Sem palavra na busca, o TikTok recusa «Maior comissão» e traz produtos de teste dele em «Menor preço». Com palavra, as três ordens funcionam. É o próximo conserto
- Explicar na tela o que fazer quando o TikTok só mostra «Remove all access»
- O aviso de acesso cortado, a ligar no painel do app da loja, e a prova dele
- A primeira renovação da autorização: acontece sozinha na primeira busca a partir da noite de 05/01/2027
- Salvos, colar o link, vitrine e mais filtros (P2 e P3)
- O produto preso ao post (T6)

**Ligações:** ← **Do produto à venda** (a busca de produtos) · ← **Contas do TikTok** (a conta de afiliado) · → **Input de Produto** (o nome e a foto do anúncio)

**Código:** `src/lib/affiliate/accounts.ts` · `src/lib/affiliate/actions.ts` · `src/lib/affiliate/shop.ts` · `src/lib/affiliate/products.ts` · `src/lib/affiliate/photo.ts` · `src/lib/affiliate/window-store.ts` · `src/lib/affiliate/read-up-to.ts` · `src/components/social/shop-window.tsx` · `src/app/api/auth/tiktok-shop/callback/route.ts` · `src/app/api/webhooks/tiktok-shop/route.ts`

**Banco:** `affiliate_accounts` · `affiliate_account_tokens` · `save_affiliate_account`

**Docs:** [`docs/plano-tiktok-produtos.md`](plano-tiktok-produtos.md)

<a id="blindagem-saas"></a>
### Blindagem para abrir como SaaS — 🟡 parcial

*Proteger antes de abrir a outros* · camadas: Futuro · frente: [`docs/plano-blindagem-saas.md`](plano-blindagem-saas.md)

**O que é.** O que precisa estar pronto antes de outras pessoas usarem o TKS: login, separação entre usuários, limites de gasto e de abuso, prompt injection e a operação de um SaaS.

**Como usar.** —

- A B0 fechou em 24/12/2026. A parte 1 do login (B1) está no ar desde 28/12: senha nova de 12 caracteres ou mais, limite de tentativas e respostas iguais.
- Desde 29/12/2026 o site só deixa entrar: não cria mais conta.

**Falta:**
- B1 (login), partes 2 e 3, e B2 (um não vê o outro); ninguém de fora entra antes da B7.

**Ligações:** → **Projetos** (um usuário nunca vê o do outro)

**Docs:** [`docs/plano-blindagem-saas.md`](plano-blindagem-saas.md) § 2. As fases

<a id="modo-rapido"></a>
### Modo Rápido — ⏳ na fila

*Criar sem montar o canvas* · camadas: Futuro · frente: [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md)

**O que é.** Uma superfície simples sobre o mesmo núcleo. Estacionado pelo dono em 13/12; de volta em 16/12 como o Estúdio (T3 do plano do produto à venda), pensado primeiro para o celular.

**Como usar.** —

**Ligações:** ← **Do produto à venda** (o Estúdio) · → **Gerar Imagem** (o mesmo núcleo)

**Docs:** [`docs/ROADMAP.md`](ROADMAP.md) § 3 · A nova arquitetura

<a id="modo-take"></a>
### Modo Take — ◌ projeção

*Papéis de referência numa linha do tempo* · camadas: Futuro

**O que é.** A ideia vinda do Seedance 2.5: referências com papel e uma linha do tempo de tomadas. Só registro.

**Como usar.** —

**Ligações:** → **Gerar Vídeo** (as tomadas)

**Docs:** [`docs/notas-modo-take.md`](notas-modo-take.md)

<a id="painel-modelos"></a>
### Painel de modelos — ◌ projeção

*Ligar, desligar e escolher o caminho* · camadas: Futuro · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** A tela que gerencia o catálogo — modelos, preços e o caminho de cada família — sem migration à mão (A5).

**Como usar.** —

**Ligações:** → **Famílias de modelo** (escolhe o caminho)

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

<a id="direto-na-fonte"></a>
### Direto na fonte — ◌ projeção

*O segundo caminho de cada modelo* · camadas: Futuro · frente: [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md)

**O que é.** Os adapters diretos (ElevenLabs, Google Veo, OpenAI…) como segundo caminho das famílias — sempre opção, nunca troca automática.

**Como usar.** —

- Sem retentativa automática pelo outro caminho (R2).

**Ligações:** → **Famílias de modelo** (o segundo caminho)

**Docs:** [`docs/plano-catalogo-aberto.md`](plano-catalogo-aberto.md) § Um modelo, dois caminhos

<a id="produto-a-venda"></a>
### Do produto à venda — 🟡 parcial

*Produto em alta → vídeo → post → aviso de venda* · camadas: Futuro · frente: [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md)

**O que é.** Ordem adotada pelo dono em 16/12, na frente da fila: blocos enxutos, o Muse de imagem, o Estúdio (a tela amigável, também no celular), contas do TikTok com publicação e agenda, produtos em alta, e o produto no post com aviso de venda.

**Como usar.** —

- A busca pelos mais vendidos já responde com produtos do Brasil (30/12/2026). Post com produto e pedidos ainda dependem do TikTok.
- As fontes pagas de produtos proíbem mostrar os dados a terceiros sem autorização por escrito.
- A Publicação subiu na fila e o Modo Rápido saiu do estacionamento, como Estúdio.
- Prontos: os cadastros (T0), os blocos enxutos (T1), o Muse (T2), publicar como privado ou mandar rascunho (T4a) e ligar, buscar e usar um produto (T5, P1).

**Falta:**
- T3: o Estúdio, a tela amigável, pensada primeiro para o celular
- T4: o post público, que espera a auditoria do TikTok, e agendar (T4b)
- T5: salvos, vitrine e ganhos (P2 a P4)
- T6: o produto no post e o aviso de venda. Espera uma conta com a afiliação completa
- T7: volume, com variações das mesmas peças

**Ligações:** ← **Site público** (o TikTok pede) · → **Produtos do TikTok** (a busca de produtos) · → **Publicação** (publicar e agendar) · → **Modo Rápido** (o Estúdio) · → **Input de Produto** (o produto em alta)

**Docs:** [`docs/plano-tiktok-shop.md`](plano-tiktok-shop.md) · [`docs/plano-tiktok-produtos.md`](plano-tiktok-produtos.md)

## Jornadas

### Criar uma influencer

*Uma personagem com ficha, versão congelada e folha completa, pronta para ser mencionada.*

1. **Personagem (@)** — Criar pelo assistente, com o nome e o gênero.
2. **Extração** — Preencher o DNA visual por foto ou texto colado — só os campos vazios.
3. **Personagem (@)** — Revisar os amarelos e salvar uma versão.
4. **Imagens canônicas** — Gerar a folha completa e escolher a canônica.

**Depois:** Ela aparece no `@` de todo gerador do projeto.

### Imagem com produto

*A personagem com o produto numa cena, no formato do canal.*

1. **Prateleira de tipos** — Criar um Input de Produto.
2. **Input de Produto** — Pôr as fotos, ou «Buscar produto», que traz a foto e o nome de um anúncio do TikTok Shop.
3. **Ler a foto** — Pedir «Ler a foto» — ou escrever a descrição.
4. **Gerar Imagem** — Ligar o produto, ligar a chave de inputs, escrever a cena com `@` e gerar.
5. **Resultado** — Conferir a imagem e o prompt compilado.

**Depois:** A imagem fica na Galeria e pode virar quadro inicial de vídeo.

### Do roteiro ao filme

*Um vídeo montado a partir de uma ideia, cena a cena.*

1. **Fluxos (abas)** — Toque no “+” e escolha “Fluxo de Storyboard” no Arsenal.
2. **Roteiro** — Descrever a ideia e gerar as cenas.
3. **Máquina** — Ligar personagem e produto, conferir o plano e o pior caso, disparar.
4. **Motorista de lote** — Uma submissão por cena, só as autorizadas.
5. **Filme montado** — Montar os clipes num vídeo, 0 ⚡.

**Depois:** O filme fica na Galeria, com a linhagem das partes.

### Vídeo com voz (o que vem)

*A personagem falando a fala do roteiro, com a boca certa.*

1. **Voz** — A identidade de voz da personagem e a fala da cena.
2. **Gerar Vídeo** — O clipe da cena.
3. **Sincronia labial 📌** — A boca acompanhando a fala.
4. **Filme montado** — As cenas faladas num filme.

**Depois:** Falta construir a voz da personagem, a sincronia e a montagem que junta cena com som e cena sem som.

### Do produto do TikTok ao rascunho

*Escolher um produto da loja e terminar com o vídeo na Caixa de entrada do TikTok.*

1. **Produtos do TikTok** — Ligar a conta de afiliado, uma vez só, e buscar o produto.
2. **Input de Produto** — «Usar produto» enche o card com a foto e o nome.
3. **Gerar Imagem** — Gerar a personagem com o produto.
4. **Resultado** — Conferir a imagem e ligá-la ao Gerar Vídeo.
5. **Gerar Vídeo** — Gerar o vídeo a partir dela.
6. **Contas do TikTok** — No vídeo pronto, «Publicar no TikTok» e «Enviar como rascunho».

**Depois:** A legenda e o post saem no aplicativo do TikTok. Prender o produto a esse post ainda não foi testado.
