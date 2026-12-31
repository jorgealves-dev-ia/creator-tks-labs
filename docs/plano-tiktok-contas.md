# Plano — Ligar a conta do TikTok e publicar no ambiente de teste (T4a)

> **Status: ✅ aprovado pelo dono em 24/12/2026, com as 8 decisões do §10, depois da dupla e da blindagem (as 4 condições dela
> estão no texto). ✅ C1a no ar e provada (`40c47c4`). ✅ C1b no banco de produção e
> provada. ✅ C2 provada na tela, em localhost, e no banco de produção; no ar com o
> commit `9a4bb7b`, e sem as chaves até a C4. ✅ C3 provada na tela, em localhost,
> em 26/12, contra um TikTok de mentira, e no ar desde o commit `553d59b`; as chaves já estão na Vercel.
> C4 fechada em 29/12, com a conta desligada no TikTok de verdade. **✅ C5: o TikTok aprovou o app em 29/12/2026, e a auditoria foi pedida no mesmo dia (§15).** O código de cada fase vai ao ar com um ok novo do dono. É a primeira fatia da T4 do [`plano-tiktok-shop.md`](plano-tiktok-shop.md). **0 ⚡.**
>
> **✅ 26/12/2026, 12:18: o primeiro post de verdade saiu**, como «Somente eu», pelo clique do dono. A conta foi
> desligada em 29/12, na gravação da C5. O resultado está no §9, e as melhorias da janela, no §14.
>
> **🟡 25/12/2026: o dono aprovou o desenho das telas, e o §13 muda parte deste plano.** Antes da C3 entram a **P1** (o nome
> «Projeto») e a **P2** (a conta do TikTok passa a ser da pessoa, e cada projeto escolhe a sua). O estado de cada uma está no §13.
>
> **O que entrega:** o dono liga a conta dele do TikTok, escolhe qual cada projeto usa, publica um vídeo do TKS como **privado**, vê o
> andamento e desliga a conta. Com isso ele grava o vídeo de demonstração e pede a revisão do app.
>
> **Fora daqui:** TikTok Shop e post com produto (T6; a rota `/api/auth/tiktok-shop/callback` não é tocada), agenda,
> música, fotos, colaboração, rascunho, outras redes, e publicar em mais de uma conta por clique.
>
> **Como ler as fontes.** Toda afirmação sobre o TikTok foi lida em **24/12/2026** nas páginas oficiais; os números entre
> colchetes levam à lista do §12. O que a página não diz está escrito **«não achado»** (§11).

---

## 0. As três hipóteses, conferidas

| hipótese do chat do aplicativo | o que a página diz | veredito |
|---|---|---|
| o token de acesso dura cerca de um dia | «Access token: **2 hours**» [3][4] | ❌ **desmentida** |
| o de renovação dura cerca de um ano | «Refresh token: **180 days**» [3][4] | ❌ **desmentida** |
| app não auditado só publica como privado | «can only post contents in SELF_ONLY viewership» [9] | ✅ **confirmada, e falta metade:** a **conta** também tem de estar privada na hora do post, e são até 5 contas em 24 h |
| o endereço de retorno tem de ser https | na plataforma Web, «must be absolute and begin with **https**» [1] | ✅ **confirmada para a Web**; a plataforma Desktop aceita `http://localhost` com porta [2] |

**O TikTok se contradiz sobre a validade.** O exemplo de resposta da renovação ainda traz `86400` e `31536000` segundos
(um dia e um ano) [5], e as perguntas frequentes falam em «maximum of one year» [16]. **O código não fixa nenhum dos
números:** grava o vencimento a partir de `expires_in` e `refresh_expires_in`, como a própria página manda [3].

---

## 1. Login

| o quê | como é |
|---|---|
| Autorizar | `https://www.tiktok.com/v2/auth/authorize/` com `client_key`, `scope`, `redirect_uri`, `state` e `response_type=code` [1] |
| Trocar o código | `POST https://open.tiktokapis.com/v2/oauth/token/`, `grant_type=authorization_code`; o `redirect_uri` tem de ser **idêntico** ao do pedido [4]. **Medido em 26/12:** o `Content-Type` tem de ser exatamente `application/x-www-form-urlencoded`; com `;charset=UTF-8` no fim, a resposta é `invalid_request`. Vale também para renovar e revogar |
| Renovar | o mesmo endereço, `grant_type=refresh_token`, sem a pessoa. **O token de renovação troca a cada uso e o anterior morre na hora** [5] |
| Revogar | `POST https://open.tiktokapis.com/v2/oauth/revoke/` com o token de acesso; o app some da lista de apps ligados da pessoa [6] |
| Endereço de retorno | https, absoluto, sem parâmetros nem `#`, menos de 512 caracteres, até 10 cadastrados [1] |
| `state` | obrigatório; a página manda gerar por pedido e conferir na volta [1] |
| PKCE | **não se aplica à Web.** «PKCE applies to desktop, iOS, and Android but **not web**»: na Web valem o `state` e o segredo no servidor [7] |
| Permissões | a pessoa pode conceder só parte do que foi pedido [8]; a volta traz a lista concedida, e ela é conferida |

**O que isso decide sobre o teste.** O login da Web não volta para `localhost`. Cadastrar também a plataforma Desktop
permitiria [2], mas seria outro fluxo, com PKCE só para o teste, e não provaria o que vai ao ar nem serviria ao vídeo de
demonstração, que tem de ser no domínio do site [11]. **O login real se testa no domínio, em produção.**

Até o app ser aprovado, o servidor **recusa** quem não é a conta dona, em toda ação e na volta do
login (§6.3). Esconder o botão não basta. O que é nosso se testa antes, em `localhost`, contra um TikTok de mentira (§9).

---

## 2. Publicação

### 2.1 Direta ou rascunho

| | direta | rascunho na caixa do aplicativo |
|---|---|---|
| quem termina o post | o TKS | a pessoa, no aplicativo [10] |
| permissão | `video.publish` | `video.upload` |
| legenda e privacidade | no TKS | no aplicativo; no vídeo, a chamada só leva o arquivo [15] |
| exigências de tela (§4.2) | todas | a consulta da conta é «not required» [10] |
| limite | cerca de 15 posts por dia e por conta [9] | 5 rascunhos pendentes em 24 h [10] |
| antes da auditoria | sempre privado | **não achado** com todas as letras: a visão geral fala do que o app «posts directly» [10]; a FAQ, de «all content» [16] |

**Escolha: só a direta.** É o que o dono pediu («poder já publicar»). E a revisão exige que **toda** permissão pedida
apareça no vídeo de demonstração [11]: pedir as duas dobraria a obra e a gravação. A T4 previa o rascunho primeiro; isso
muda aqui, e é a decisão 2 do §10. Permissões pedidas: **`user.info.basic`** (vem com o login [8]) e **`video.publish`**.

**Revisto em 29/12/2026: as duas.** O suporte respondeu que `video.upload` não sai do pedido e precisa ser demonstrada. O dono aprovou construir
o rascunho no mesmo dia. O pedido está no §16.

### 2.2 Como o vídeo chega ao TikTok

**Só por endereço nosso (`PULL_FROM_URL`).** A diretriz que vale na auditoria manda: «If video resources are already on API
Clients' servers, **do not use FILE_UPLOAD**; use PULL_FROM_URL instead» [9]. O guia de início diz o contrário [12]; vale a
diretriz. **Se a entrega não passar na prova, nada é publicado:** não há segundo caminho.

As condições [13]: https, domínio verificado, **sem redirecionamento**, e no ar durante toda a transferência (até 1 hora).
O arquivo mora no Supabase, que é outro domínio. O menor caminho é configuração, sem rota nova: uma regra no
`next.config.ts` faz `https://creatortkslabs.shop/midia/…` entregar o objeto assinado do Storage
([rewrites da Vercel](https://vercel.com/docs/routing/rewrites)).

- **Só a cópia de entrega sai por ali.** A regra fixa o prefixo `tiktok-entrega/`, onde só o servidor escreve (§6.5). O
  resto do balde não passa pelo nosso domínio, nem com assinatura.
- `/midia` sai do *matcher* de `src/proxy.ts:20`, senão o TikTok cai no login.
- **Cache desligado** (`x-vercel-enable-rewrite-caching: 0`, no `vercel.json`, onde a Vercel o documenta), porque ela
  guarda por padrão a resposta de rewrite externo em projeto criado desde 06/04/2026.
- Dois cabeçalhos, `Content-Security-Policy: sandbox` e `X-Content-Type-Options: nosniff`: o arquivo sai pelo mesmo domínio
  do login e nunca pode rodar como página.
- **Os cabeçalhos do site todo entram junto** *(condição 4 da blindagem)*. Medido em 24/12/2026: `/` e `/login` só têm HSTS, e a
  tela de Publicar poderia ser aberta dentro da página de outra pessoa. Em tudo; na `/midia`, só a CSP muda, para a `sandbox`:
  `Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff` e `Referrer-Policy:
  strict-origin-when-cross-origin`. No endereço da volta do login, `no-referrer` e `Cache-Control: no-store`. A CSP completa
  de scripts é outra fatia.
- **Tempo:** a Vercel espera até 120 s pelo primeiro byte e entre um dado e outro
  ([aviso oficial](https://vercel.com/changelog/cdn-origin-timeout-increased-to-two-minutes)). O maior vídeo do acervo tem
  18,5 MB.

**É a primeira coisa a ser provada (C1a)**, porque não depende do TikTok nem das tabelas, e tudo depois dela conta com isso.

### 2.3 O caminho de um post

1. **Consultar a conta** (`creator_info/query`): apelido, @, opções de privacidade, interações bloqueadas e duração
   máxima. É obrigatório antes de cada post; 20 por minuto [17].
2. **Iniciar** (`video/init`): legenda de até 2.200 caracteres, privacidade, interações, conteúdo comercial, selo de IA
   (`is_aigc`) e o endereço do vídeo. Devolve o `publish_id`; 6 por minuto [18].
3. **Acompanhar** (`status/fetch`): `PROCESSING_DOWNLOAD` → `PUBLISH_COMPLETE` ou `FAILED`, com o motivo; 30 por
   minuto [19]. Há avisos por webhook [20]; nesta fatia, **só consulta** (§6.6).

**Antes da auditoria** [9]: só `SELF_ONLY`; a conta tem de estar **privada** na hora (senão,
`unaudited_client_can_only_post_to_private_accounts` [18]); até 5 contas em 24 h. Quem enxerga é só a própria conta. Para
abrir um desses posts depois, a pessoa abre a conta e muda a privacidade do post, à mão.

---

## 3. O ambiente de teste (Sandbox)

Da página do Sandbox [21], salvo indicação:

- **Criar:** na página do app, virar a chave ao lado do nome para *Sandbox* → *Create Sandbox* → nome. Até 5 por app; dá
  para copiar a configuração de outro. **Só vale depois de *Apply changes*.**
- **Contas de teste:** *Sandbox settings* → *Target users* → *Add account*; a conta entra com o próprio login. Até 10;
  pode levar **até uma hora** para aparecer.
- **O que não deixa fazer:** publicar vídeo **público** («does not offer access to Content Posting API for public
  videos») e usar a Data Portability API.
- **Domínio:** no Sandbox, só a Content Posting API exige a verificação [22]. O `creatortkslabs.shop` já está verificado
  no app, mas o Sandbox **não herda** a verificação da Production: visto no portal em 24/12/2026, foi verificado à parte, por DNS.

---

## 4. A revisão

São **duas portas, em ordem**: a **revisão do app**, que libera as permissões, e a **auditoria da Content Posting API**,
que tira a trava do privado.

### 4.1 A revisão do app

- **Vídeo de demonstração** [11]: o fluxo inteiro, feito no Sandbox, com a tela e os cliques visíveis e no mesmo domínio
  do site cadastrado. **Cada produto e cada permissão tem de aparecer.** Até 5 vídeos de 50 MB. Mais a explicação escrita
  de cada permissão.
- **Site:** público e completo, com Termos e Privacidade à vista. ✅ Já está no ar (T0).
- **Prazo:** «several days to two weeks» [16]; as diretrizes não garantem prazo nem aprovação [23].

**O que os portais pedem, quem grava e o roteiro clique a clique:** §15.

**Roteiro do vídeo:** abrir o site → entrar → abrir um projeto → **Ligar conta** → a tela do TikTok com as duas
permissões → a volta com o nome da conta → **Publicar**, com cada opção escolhida à mão → o andamento → o post privado no
perfil → **Desligar**.

**⚠️ O risco.** A diretriz recusa «a utility tool to help upload contents to the account(s) **you or your team manages**» e
apps «limited to internal groups/private use» [9]. **O uso real hoje:** o TKS é operado pelo dono, nos perfis dele e nos de
clientes que ele atende; o cadastro no site está desligado desde 24/12/2026, e esta função nasce fechada à conta dona. A aprovação, portanto, não é
certa. É a decisão 7 do §10.

### 4.2 As exigências de tela

Todas de [9]. O servidor repete as marcadas com 🔒: a tela ajuda, e o servidor recusa.

| # | a exigência |
|---|---|
| 1 | mostrar o **apelido** da conta de destino, consultado na hora 🔒 |
| 2 | parar, e pedir para tentar mais tarde, quando a conta não pode postar 🔒 |
| 3 | conferir a duração do vídeo contra o máximo **daquela** conta 🔒 |
| 4 | legenda editável, inclusive o texto que nós sugerirmos; até 2.200 em UTF-16 [18], a conta do `.length` 🔒 |
| 5 | privacidade escolhida **à mão, sem padrão**, só com as opções que o TikTok devolver 🔒 |
| 6 | comentário, dueto e costura **desligados por padrão**, e apagados quando a conta não permite 🔒 |
| 7 | chave de conteúdo comercial, **desligada por padrão**; ligada sem marcar nada, o botão trava e diz por quê 🔒 |
| 8 | «Sua marca» avisa que o vídeo sai com o rótulo **conteúdo promocional**; «Conteúdo de marca», ou as duas, **parceria paga** |
| 9 | «Conteúdo de marca» não pode ser privado 🔒. Enquanto só publicarmos privado, a opção aparece apagada, com o motivo |
| 10 | antes do botão, a frase de consentimento do uso de música; com «Conteúdo de marca», também a política dele |
| 11 | prévia do vídeo, e nada é enviado antes do clique |
| 12 | nenhuma marca d'água nossa no vídeo |
| 13 | avisar que pode levar alguns minutos, e mostrar o andamento |

**Na C3, as linhas 8 e 10 valem pela metade:** «parceria paga» e a política de conteúdo de marca não aparecem, porque a opção que as
pede não pode ser marcada em vídeo privado (linha 9). Entram com o post público.

O selo **«conteúdo gerado por IA»** não está nessa lista, mas a API o aceita [18], e o §5 do plano do TikTok já decidiu
que vem marcado.

---

## 5. O vídeo: o que o TikTok aceita × o que o motor entrega

Ficha da **Claquete** (24/12/2026): requisitos lidos em [25], código lido, e **6 arquivos nossos medidos** com `ffprobe`
(cinco clipes e um filme montado).

| a exigência | o que entregamos | bate? | do nosso lado |
|---|---|---|---|
| MP4 (recomendado), WebM ou MOV | os 6 são MP4; a fal pode devolver WebM | ✅ | conferir no arquivo |
| H.264 (recomendado), H.265, VP8 ou VP9 | os 6 são H.264; o montador copia o codec dos clipes | ✅ nas amostras | conferir no arquivo |
| até 10 minutos, e até o máximo **da conta** [17]; mínimo: não achado | clipes de 5,04 s e filme de 15,125 s; o catálogo vai de 3 a 45 s | ✅ | barrar acima do **menor** entre 600 s e o máximo da conta |
| até 4 GB | teto nosso de 50 MB; o maior do acervo tem 18,5 MB | ✅ | nada |
| 360 a 4096 pixels em **cada** lado | 960 × 960 e 716 × 1284; o catálogo vai de 480p a 4K | ✅ nas amostras | conferir os dois lados |
| 23 a 60 quadros por segundo | 24 nos 6 | ✅ nas amostras | conferir no arquivo |
| proporção: não achado | quadrado e vertical | sem regra | nada: não recortar |
| áudio: não achado se é obrigatório | os 6 **não têm som** | **só o primeiro post responde** | mostrar na janela se o vídeo tem som |

**Nada precisa ser recodificado.** Mas a conferência lê **o arquivo, nunca o banco**: o `duration_ms` de um clipe guarda a
duração **pedida** (`src/lib/generation/video-complete.ts:186`: 5 s no banco, 5,04 s no arquivo), e **40 dos 42** vídeos do
acervo não têm largura nem altura gravadas. `lerClipe` (`src/lib/video/montagem.ts`) devolve codec, lados, quadros por
segundo e som e, desde a C3, o **contêiner real** e a **duração total**. O servidor mede **a cópia, uma vez, ao abrir a janela**:
ninguém mais a altera, então o número vale até o envio. No clique, a duração medida é comparada com o máximo que a conta diz naquela hora.

**Vídeo que não serve é recusado, com os números.** Converter ou cortar fica fora desta fatia: nenhuma amostra precisou.
Os outros modelos do catálogo ainda não têm arquivo medido, e é por isso que a conferência é por vídeo.

---

## 6. O desenho

### 6.1 O que se reaproveita

| precisa de | já existe |
|---|---|
| saber quem está logado | `createSupabaseServerClient` + `getClaims` (`src/lib/projects/actions.ts:18`) |
| provar a posse antes de usar a chave de servidor | a leitura sob RLS primeiro (`src/lib/generation/video-reconcile.ts:58`) |
| gravar o que a pessoa não pode gravar | `createSupabaseAdminClient` (`src/lib/supabase/admin.ts:50`) |
| o banco impedir o cruzamento de donos | as chaves compostas `(id, user_id)`, que já existem em `projects` e em `assets` |
| criar a linha **antes** de chamar o provedor | o padrão de `submit_video_generation` ([`arquitetura.md`](arquitetura.md) §4) |
| cópia de entrega que a pessoa não troca | o molde de `src/lib/video/motion-delivery-url.ts:5`, em arquivo próprio: o dele serve a um caminho pago |
| chamada com teto de tempo | `AbortSignal.timeout` (`src/lib/providers/fal-queue.ts:133`) |
| ler chave do ambiente sem expor | `readProviderKey` (`src/lib/providers/keys.ts:39`) |
| recusar quem não é o dono | `isPlatformOwner` (`src/lib/system-map/owner.ts:14`) |
| medir o vídeo de verdade | `lerClipe` (`src/lib/video/montagem.ts`) |
| saber de que projeto é o vídeo | `assets.project_id`, preenchido nos 42 vídeos |
| **limite de tentativas e uso único**, da volta e do bilhete | `src/lib/social/attempts.ts`, a única peça genérica nova (C1b) |

**Dependência nova: nenhuma.**

### 6.2 As tabelas

Cinco, com RLS ligado: quatro da C1b e, desde a P2 (§13), a escolha de cada projeto. A pessoa logada só **lê**; quem grava é o
servidor, depois de provar a posse.

| tabela | guarda | a pessoa logada |
|---|---|---|
| `social_accounts` | dono, rede, `open_id`, nome, @, permissões concedidas, **ambiente** (`live` ou `simulated`), situação (`active`, `needs_login`, `revoking`), a última conferência com o TikTok e o **«apagar até»** | lê as próprias |
| `project_social_accounts` | a conta que cada projeto escolheu, **uma por ambiente**. Sem linha, o projeto não tem conta | lê as próprias |
| `social_account_tokens` | 1 para 1 com a conta: os dois tokens **cifrados** (§7), os vencimentos e a trava de renovação, com o dono dela | **nada: zero políticas e zero concessões** |
| `social_posts` | dono, conta, vídeo, o que foi escolhido na tela, `publish_id`, situação e motivo. A hora em que a linha nasce é a do consentimento | lê os próprios |
| `action_attempts` | contador por pessoa, **ambiente**, chave e janela. Cada chamada apaga só os vencidos da pessoa **naquele ambiente** | nada |

**Cinco funções gravam**, executadas só pelo servidor (`supabase/migrations/20261224161205_contas_tiktok.sql`,
`20261224181204_religar_contas_tiktok.sql` e `20261225172724_conta_tiktok_da_pessoa.sql`, as três em produção): o limite de tentativas, gravar a conta, a renovação recusada, reservar o
post e começar a desligar. **Gravar a conta é uma função** porque a conta e os tokens
precisam entrar juntos: uma queda entre as duas gravações deixaria uma autorização que não se consegue revogar. As cinco
rodam com o poder de quem chama, **sem `security definer`**: se uma ficasse aberta por engano, a pessoa logada ainda não gravaria.

**Situações de um post:** `sending`, `processing`, `published`, `failed` (pode tentar de novo), `blocked` (não pode) e
`unknown`. Toda gravação exige a situação anterior esperada, então uma resposta atrasada não muda um estado final.

As travas que moram no banco:

- **Fechado por ordem, não por sorte** *(condição 1 da blindagem)*. Neste banco, toda tabela e toda função nova de `public`
  nasce aberta a `anon` e `authenticated`. A migration faz `REVOKE ALL` dos dois em cada tabela e devolve só a leitura de
  `social_accounts`, `social_posts` e `project_social_accounts` a quem está logado. Nas funções, tira a execução de `public`, `anon` e `authenticated`,
  devolve só ao servidor, e fixa o `search_path`. E tira de `platform_owners` tudo que não é a leitura da própria linha: a T4a inteira se apoia nela.
- **O ambiente é `CHECK`:** só `live` ou `simulated`.
- **Nunca publicar duas vezes:** índice único em `(conta, vídeo)` para tudo que não seja `failed`. Dois cliques simultâneos
  disputam a mesma linha, e só um ganha. O número do vídeo não é chave estrangeira: apagar e recriar o vídeo com o mesmo número
  não libera outra publicação.
- **Religar e desligar também não:** gravar a conta trava a linha antes de decidir, e religar exige que ela **ainda exista**. A
  resposta diz o que houve: gravou, mudou no meio, em `revoking` ou permissão a menos.
- **Reservar e desligar não se cruzam:** as duas operações travam a linha da conta. Reservar exige a conta `active` e o vídeo
  **da mesma pessoa**, qualquer que seja o projeto dele; desligar é recusado enquanto houver envio de menos de 2 minutos.
- **A escolha é da mesma pessoa e do mesmo ambiente:** as duas chaves compostas de `project_social_accounts` dividem o dono, e a da
  conta leva também o ambiente. Um `open_id` é **uma** conta de cada pessoa, por ambiente, e serve a vários projetos dela.
- **Excluir um projeto leva só a escolha dele:** a conta continua ligada, e se desliga em **Conta** (`/conta`). Desligar a conta leva
  a escolha de todos os projetos. Excluir a **pessoa** leva tudo em cascata.

### 6.3 As rotas e as ações

**Uma rota nova e nove ações de servidor.** Todas começam pela **mesma** função de entrada, nesta ordem: zod, sessão,
**conta dona** (`isPlatformOwner`), limite de tentativas, e a posse do projeto ou da conta. **Quem não é o dono sai com 0
gravações e 0 chamadas ao TikTok**, porque ação de servidor é endereço público. O cadastro está desligado desde 24/12/2026, e a recusa não depende disso.

| peça | faz |
|---|---|
| ação `readTikTokAccounts` | lê as contas da pessoa, e os projetos que usam cada uma, no ambiente certo, **sem token** e sem ir ao TikTok |
| ação `startTikTokLink` | recebe a tela de origem (canvas, «Novo projeto» ou Conta); no canvas, confere o projeto e o Fluxo; sorteia o `state`, grava o cookie e manda ao TikTok |
| ação `chooseTikTokAccount` | grava a conta que o projeto usa, ou nenhuma; a posse, quem prova é o banco |
| **`GET /api/auth/tiktok/callback`** | §6.4 |
| ação `openPublish` | copia o vídeo, mede a cópia e devolve a prévia, as medidas e o **bilhete** (§6.5). Não vai ao TikTok |
| ação `readTikTokCreator` | pergunta ao TikTok o que a conta permite agora, **sem token** na resposta. À parte, para trocar de conta não copiar de novo |
| ação `publishVideo` | §6.5 |
| ação `readPostStatus` | consulta o andamento de um post em `processing`: com a janela aberta, a cada 10 s; no cartão, a cada 30 s, por até 1 h (§14) |
| ação `checkSend` | «Conferir o envio», quando a resposta do clique não chegou à tela (§6.5) |
| ação `unlinkAccount` | §8, inclusive «Já cortei o acesso no TikTok» |

**Limites, por pessoa:** ligar, 10 por hora; desligar, 10 por hora, em conta separada, para ligar nunca travar a saída; a volta do login, 10 por hora; publicar, 5 a cada 10 minutos; abrir a
janela, 20 por hora; consultar a conta, 15 por minuto; andamento, 20 por minuto; conferir o envio, 20 por minuto, em conta separada; ler a lista de contas, 30 por minuto; escolher a conta de um projeto, 30 a cada 10 minutos.

### 6.4 A volta do login, passo a passo

O cookie é `__Host-`, `HttpOnly`, `Secure` e `SameSite=Lax`. Guarda, selado com a cifra do §7, o `state` (32 bytes
aleatórios), a pessoa, a **sessão** (o `session_id` que o Supabase põe em
[todo token](https://supabase.com/docs/guides/auth/sessions)), a **tela de origem** (com o projeto e o Fluxo, quando é o canvas) e o vencimento,
fixo em 10 minutos.

1. **Sem sessão:** vai para o login, **sem código nem `state` no endereço**. Hoje o proxy responderia JSON cru
   (`src/lib/supabase/proxy.ts:89`); a rota passa a ser exceção dele.
2. Confere a conta dona e o limite. No limite, só a pessoa e a sessão que começaram voltam à tela de origem; sem essa certeza, a
   volta é `/conta`, sem nenhum número do cookie. **Abre o cookie**, confere o vencimento e compara o `state` em tempo constante. O
   vencimento vem **sempre antes** do uso único (passo 4): o registro do uso some depois de 600 s, e sem essa conferência uma
   volta velha, já usada, passaria de novo.
3. Confere que a pessoa **e a sessão** são as de quem começou e, só então, se veio do canvas, que o projeto e o Fluxo do cookie são dela.
4. **Consome o pedido no banco**, em `action_attempts`: a chave é o resumo da sessão com o `state`, e o limite é 1. Apagar o
   cookie não bastaria, porque duas voltas simultâneas levam o mesmo.
5. Só então troca o código por token, com o endereço de retorno fixo.
6. Confere as permissões concedidas e o `open_id`. Conta **já ligada**, com permissão a menos: **não
   revoga nem grava**; a ligação boa fica, e a tela explica. Conta em `revoking` **não religa**: termina de desligar primeiro.
7. **Grava o vínculo e os tokens cifrados**, antes de qualquer outra consulta. Conta nova sem `video.publish` é gravada já em
   `revoking`, e a pessoa termina de desligar pela lista (§8). Assim, nada do que falhe daqui em diante deixa uma autorização
   que não se possa revogar.
   **A volta nunca revoga sozinha.** Saber que ninguém mais tem aquela conta e revogar são dois passos: alguém poderia ligá-la
   no meio e perdê-la. Quando o TikTok pode ter autorizado e nada ficou gravado aqui (a troca silenciou, a leitura falhou duas
   vezes, a gravação falhou, ou a conta mudou no meio), a volta termina em **`unconfirmed`**, e a tela orienta: confira a
   lista; se a conta não estiver lá, ligue de novo ou retire o acesso no TikTok. Voltar com **outra conta** pede o mesmo aviso.
   **«Ligar» dentro do canvas também escolhe a conta para aquele projeto**, só se ele ainda não tem uma. Se essa escolha falhar, o
   login continua valendo: a lista mostra a conta sem o projeto, e o registro ganha uma frase fixa, sem dado nenhum.
8. Lê o nome (`user/info`) e o @ (`creator_username` [17], porque o `user/info` pede outra permissão para isso [8]). Se
   falharem, a conta fica ligada sem nome, e nada publica até a janela conferir o destino.
9. Volta para um de três caminhos **fixos**: o canvas, a tela inicial (que reabre «Novo projeto» com o nome digitado) ou Conta. O
   destino nunca vem do endereço.

Nenhum passo escreve em log o endereço completo, o código, a resposta do token ou o endereço assinado; só o `error` e o
`log_id` do TikTok.

### 6.5 O clique em Publicar

**Ao abrir a janela**, o Storage copia o vídeo, por dentro, para `tiktok-entrega/<ambiente>/<pessoa>/`, onde só o servidor
escreve. **A prévia toca essa cópia, e é ela que vai ao TikTok.** A prévia usa o endereço assinado do Supabase, nunca a
`/midia`: assim o cookie de sessão não vai junto. Copiar no clique pouparia cópias, mas não provaria que o navegador mostrou
a versão atual: os vídeos ficam um ano no cache dele.

- **O vínculo é um bilhete cifrado** (§7), que a janela guarda e devolve sem conseguir ler. Dentro: o número da cópia, que vira o do
  post; o vídeo; o formato; a duração medida; e a validade. Só abre para a mesma pessoa, na mesma sessão e no mesmo ambiente. Assim o vídeo
  enviado é o da prévia, e nunca um número que veio do navegador.
- **O bilhete serve a um envio só.** Uma marca de uso único, pelo número de dentro, vale 2 horas: mais que o bilhete somado ao pedido
  mais demorado. Ela não some com a conta, então desligar e religar não o revive.
- **Validação da cópia.** O servidor confere na cópia o tipo (só MP4, WebM e MOV, e igual ao que o arquivo é por dentro), o
  tamanho, o codec, os lados, os quadros e a duração (§5). Reprovou, tenta apagar e diz por quê. Depois disso ninguém mais a muda.
- **A prévia vale 1 hora e serve a um envio.** Uma recusa antes da marca de uso não gasta o bilhete. Vencida ou gasta, é preciso abrir uma nova.
- **A limpeza** olha só a pasta da pessoa e do ambiente. No fim confirmado do envio, o servidor tenta apagar a cópia. Ao desligar, com o
  corte confirmado, tenta apagar as dos envios daquela conta, também as de `processing` e `unknown`. As outras, com **mais de 4 horas**,
  ele tenta apagar quando a janela prepara outra cópia ou um desligamento termina.
- **Abandono:** a cópia fica privada, e o endereço da prévia vence em 1 hora. A limpeza tenta removê-la quando
  prepara outra cópia mais de 4 horas depois. Se não houver
  outra, a `sweep:orphans` a acusa depois de 24 horas.

1. A entrada do §6.3, e o bilhete aberto e dentro da hora.
2. Consulta a conta de novo, a da própria pessoa e do ambiente certo, e compara o @ com o que estava na tela. **Mudou: para.**
3. Repete as conferências 🔒 do §4.2. **Só `SELF_ONLY` passa**, escrito no formato do pedido: não há chave que ligue o público.
4. Assina o endereço da cópia por 2 horas, **gasta o bilhete** e reserva a linha `sending` **antes do `video/init`** (§6.2). Se o banco não
   confirmar a reserva, nada sai.
5. Chama `video/init` **uma vez**, com teto de 20 s e **sem nenhuma repetição**.
6. O desfecho:
   - `publish_id` → `processing`;
   - recusa clara do TikTok → `failed`, **só** se a página manda corrigir ou tentar de novo [18][19]; «Don't retry» e qualquer
     motivo fora da lista → `blocked`;
   - **conta pública** (`unaudited_client_can_only_post_to_private_accounts` [18]) → `failed`, com mensagem própria: **«Deixe a
     conta privada no TikTok e tente de novo.»** Nada foi publicado;
   - silêncio, erro 5xx ou queda no meio → **`unknown`**.

**`unknown` nunca se libera sozinho, e não há botão que o libere.** Um perfil vazio não prova que o post não vai aparecer, e
sem o `publish_id` não há a quem perguntar. Uma linha `sending` com mais de 2 minutos é lida como `unknown`, mesmo que a queda
tenha sido antes do envio. O custo disso é a decisão 6 do §10. De um `failed`, **quem tenta de novo é o clique, nunca o
código**.

**Quando a resposta do clique não chega à tela**, a janela oferece «Conferir o envio» (`checkSend`), que nunca envia nada. Ele procura o
registro do envio. Se não houver, disputa a mesma marca de uso único do bilhete, e só há três respostas:

| resposta | quando | a janela |
|---|---|---|
| `found` | o registro existe | mostra a situação dele |
| `not-sent` | não há registro, e a marca foi ganha aqui: aquele bilhete nunca mais envia | diz que nada saiu, e deixa abrir de novo |
| `unsure` | a marca já tinha dono, o bilhete venceu ou não abre, ou o banco não respondeu | continua sem confirmação, **sem oferecer outro envio** |

**A renovação do token** acontece no uso, quando faltam menos de 5 minutos. O token velho morre na hora [5], então só um
pedido pode renovar:

- quem renova toma uma trava de **30 s** na linha; a chamada tem teto de **10 s**;
- a gravação **só vale se a trava ainda for de quem chamou**. Resposta atrasada não apaga nem marca nada;
- `needs_login` só nasce de um `invalid_grant` recebido por quem tem a trava. Marcar e soltar a trava são **uma gravação só**:
  uma queda antes dela deixa a conta parada até a trava vencer, nunca livre com token ruim. Silêncio do TikTok, ou resposta 200
  com erro dentro, não muda a situação;
- queda entre receber e gravar: o uso seguinte recebe `invalid_grant`, e a pessoa autoriza de novo. A linha da conta é a
  mesma, e as travas de não repetir continuam.

**O ensaio não encosta na conta real.** O dev usa o banco de produção, então toda leitura e gravação filtra pelo **ambiente**
do servidor que roda (§6.7). Isso vale para as linhas, os contadores e a pasta das cópias, na escrita e na limpeza. E **token
que não abre faz parar, sem gravar nem apagar nada**; só o clique em Desligar marca a conta como `revoking`.

### 6.6 Webhook: fora desta fatia

A consulta basta, e poupa uma porta pública. Com a janela fechada, o cartão continua perguntando, até 1 hora depois do envio
(§14); passado isso, mostra o último estado conhecido e a hora dele, até alguém abrir a janela. **O que se perde:** se a pessoa cortar o acesso **dentro do TikTok**, só sabemos no próximo uso. O aviso
`authorization.removed` existe, assinado com HMAC-SHA256 [24], e é **obrigatório antes de abrir a função a outra pessoa**
(§8), pelo molde de `src/app/api/webhooks/fal/route.ts`.

### 6.7 As variáveis de ambiente, pelo nome

| nome | o que é | onde |
|---|---|---|
| `TIKTOK_CLIENT_KEY` | identificador do app | Vercel, Production |
| `TIKTOK_CLIENT_SECRET` | segredo do app | Vercel, Production, *Sensitive* **obrigatório** |
| `SOCIAL_TOKEN_KEY` | a chave que cifra os tokens (§7) | Vercel, Production, *Sensitive* **obrigatório** |
| `TIKTOK_SIMULATOR_URL` | o TikTok de mentira do teste; só vale nas condições abaixo | só no comando que sobe o dev, nunca em arquivo |

**Uma função só decide o endereço e o ambiente, juntos** *(condição 2 da blindagem)*, porque é ela que diz para onde vai o
segredo do app:

- **simulado:** só com `NODE_ENV=development` **e** endereço cujo servidor é exatamente `localhost` ou `127.0.0.1`;
- **real:** só com `VERCEL_ENV=production`;
- **qualquer outro caso**, inclusive o *Preview* da Vercel: recusa tudo.

**O `.env.local` não precisa de nenhuma:** o login real só volta para o domínio (§1), e a simulação usa valores inventados.
*Sensitive* é obrigatório porque há agentes com ferramentas da Vercel, e essa marca impede a leitura do valor.

### 6.8 As telas

Desenho da **Vitrine** (24/12/2026), conferido contra o código. Caminhos a partir de `src/`.

**Publicar é uma janela, aberta por um botão no Resultado de vídeo** — não um bloco do canvas. O custo é um componente, um
botão depois do comparador (`components/nodes/result-node.tsx`) e os textos. Um bloco pediria tipo novo, portas, menu,
ícone e grafo salvo (`components/canvas/flow-canvas.tsx:66`), e ainda poderia ser duplicado. A mesma janela serve depois à
Galeria e ao Estúdio. **A T4 aprovada fala em «um bloco Publicar no canvas»: a troca é a decisão 5 do §10.**

- **Fechada:** o botão e, depois de uma tentativa, uma linha: «TikTok @conta · processando / publicado / falhou / sem
  confirmação».
- **Aberta, nesta ordem:** conta de destino, prévia, legenda, privacidade, interações, conteúdo comercial, selo de IA,
  aviso dos minutos, a razão do botão travado, consentimento e botão. O motivo de «Quem pode ver» fica logo abaixo do campo (§14).

**Contas do TikTok é outra janela**, aberta por um botão ao lado do nome do projeto (`components/canvas/studio-header.tsx`), na
tela **Conta** (`/conta`), que não depende de haver projeto, ou de dentro do Publicar, quando falta conta. Cada linha: apelido, @,
situação, os projetos que a usam, «Usar neste projeto» (no canvas), «Ligar de novo» e «Desligar», com a
confirmação que diz o que se perde e o que fica (o molde é `components/dashboard/project-card.tsx:202`). **Antes de sair
para o TikTok, o canvas é salvo e a tela espera** (`lib/canvas/use-autosave.ts:51`). A volta reabre a janela na
tela de onde a pessoa saiu.

| precisa de | peça que já existe |
|---|---|
| janela | `BlockDialog` (`components/nodes/pop-menu.tsx:117`) |
| privacidade sem padrão | o seletor nativo com «—» (`components/styles/save-as-style.tsx:70`) |
| comentário, dueto, costura | a caixa nativa (`components/nodes/commercial-image-preview.tsx:35`) |
| chave de conteúdo comercial | `InputsSwitch` (`components/nodes/reference-strip.tsx`), que passou a aceitar outro rótulo |
| textos ao passar o mouse | `HoverTip` (`components/nodes/pop-menu.tsx:179`), com a frase também visível no celular |
| prévia | o vídeo com controles do Resultado (`components/nodes/result-node.tsx:223`) |
| novo | a legenda com contador e o parágrafo de consentimento |

**Os estados:** conferindo a conta · não consegui conferir · sem conta · autorização vencida · prévia vencida · a conta não
pode postar agora · o vídeo não serve (com os números) · formulário · enviando · processando · publicado · falhou (o motivo
em português, com ou sem «tentar de novo») · sem confirmação (com o porquê do bloqueio). Publicado **não traz link do vídeo** no
teste, porque o TikTok só devolve o número do post público [19]: «Abrir no TikTok» leva ao perfil (§14).

**O que o servidor entrega à janela:** apelido, @, foto (vence em 2 horas [17]: mostra, nunca guarda), opções de
privacidade, as três interações bloqueadas ou não, duração máxima, ou por que a conta não pode publicar; a
prévia, as medidas e o bilhete; e as publicações anteriores, com a página. **O que a janela envia:** conta, bilhete, legenda,
privacidade, três permissões, **a chave comercial** e «Sua marca», selo de IA e o @ que estava na tela. O vídeo não vai: está no bilhete.

**Três escolhas onde a página é ambígua.** (1) As frases obrigatórias só existem em inglês: a tela sai em português, com
«Music Usage Confirmation» e «Branded Content Policy» em inglês, nos links oficiais. (2) Privado com «conteúdo de marca»:
a marca fica apagada, com explicação; a tela **nunca** troca a privacidade sozinha. (3) No teste, aparecem todas as opções
que o TikTok devolver, com o aviso de que só «Somente eu» publica.

**Duas SUPOSIÇÕES, até o dono responder** (26/12/2026). Moram num lugar só da janela (`ASSUMED`, em
`components/social/tiktok-publish.tsx`): (1) **«Trocar» vale só para aquele vídeo**, e o projeto continua com a conta dele; (2) **a
legenda abre vazia**, sem sugestão nenhuma.

---

## 7. Onde ficam os tokens — **✅ decidido pelo dono: opção B**

**Decisão do dono, 24/12/2026:** cifrados pelo nosso servidor, «o lugar mais seguro que pudermos». A comparação que a sustenta
fica abaixo. Lido no banco em 24/12/2026, só leitura: o Vault **está instalado** (`supabase_vault` 0.3.1).

| | **A · Vault do Supabase** | **B · cifrado pelo nosso servidor** |
|---|---|---|
| como é | o banco cifra e decifra; a chave fica com o Supabase ([documentação](https://supabase.com/docs/guides/database/vault)) | o servidor cifra com AES-256-GCM (`node:crypto`, já no Node) antes de gravar; a chave fica na Vercel |
| quem lê o token | **quem roda SQL como administrador**: uma consulta em `vault.decrypted_secrets` mostra tudo aberto, inclusive a um agente de IA | só quem tem **as duas coisas**: o banco e a chave |
| vazou a chave de servidor do Supabase | lê os tokens, pelas funções que teríamos de criar | não lê |
| código | funções no banco para gravar, ler e apagar, fechadas a todos menos o servidor, e um gatilho para não sobrar segredo quando a conta é excluída | um arquivo pequeno com cifrar e decifrar; a exclusão em cascata já leva tudo |
| se a chave se perder | o Supabase a guarda | as contas têm de ser ligadas de novo |

**Por que a B:** hoje agentes de IA rodam SQL neste projeto, e a regra pedida é «nunca para IA». Com ela, o banco sozinho não
abre nada.

A tabela não tem política nem concessão, e o token só é decifrado na memória do servidor, durante o pedido: nunca em
resposta, log ou texto enviado a modelo.

**Cada texto cifrado só abre no lugar dele** *(condição 3 da blindagem)*. A mesma chave sela o cookie da volta, os tokens e, desde a
C3, o bilhete de publicar, então o texto autenticado do AES-GCM diz a finalidade: **cookie**; **token + ambiente + conta + qual dos
dois**; ou **cópia + ambiente + pessoa + sessão**. O nonce é
sorteado a cada cifra, e um byte de versão vai na frente, para a cifra poder mudar um dia.

**Antes da primeira conta, dois textos têm de acompanhar a decisão.** A regra 1 de Segurança do `CLAUDE.md` diz que
segredo vive só em variável de ambiente, e a página pública `/seguranca` diz o mesmo dos tokens de loja
(`src/lib/site/legal.ts:184`). Token de conta passa a ser a exceção registrada, e a página ganha a frase verdadeira **no
mesmo commit**.

---

## 8. Os compromissos

O TKS assumiu, no questionário do TikTok **Shop** (T0) e na página `/seguranca`: revogar na hora, apagar em até 30 dias,
avisar em até 72 h. Foram escritos para **lojas**; este plano os estende às **contas**. A página `/privacidade` já promete
que as chaves são apagadas ao desligar.

**Desligar, na ordem:** marca `revoking` (nada mais publica) → renova o token, se venceu → **revoga no TikTok** → tenta apagar as cópias
dos vídeos enviados a ela, e então apaga conta, tokens e histórico de posts. No caso normal, zero dia em vez de 30.

**Só duas coisas autorizam apagar:** o TikTok **confirmar** a revogação, do único jeito que a página dele descreve (sucesso, com o
corpo vazio ou `{}` [6]), ou a **pessoa confirmar** que cortou o acesso no
aplicativo dele. Fora disso nada é apagado, e a conta fica em `revoking`, com o «apagar até», **«Tentar de novo»** e **«Já
cortei o acesso no TikTok»**. Vale para silêncio, erro, sucesso com qualquer coisa dentro, token que não abre e `invalid_grant`, que também aparece quando o token
só venceu [14] e por isso **não prova** que a autorização acabou. Repetir o Desligar **não muda** o «apagar até».

- **Excluir um projeto** não pede desligar: a conta é da pessoa e continua na lista dela. **Excluir uma pessoa** pede desligar as
  contas **antes**; hoje isso se faz no painel do Supabase, e é procedimento.
- **Para o SaaS:** excluir a pessoa apaga a conta e os tokens em cascata, mas **não revoga nada no TikTok**: a autorização ficaria
  viva, e já sem o token para cortá-la. A exclusão de conta pelo próprio usuário terá de revogar **antes** de apagar, e só apagar
  com a revogação confirmada, pela mesma regra acima.
- **Também para o SaaS, em aberto:** se duas pessoas ligarem a **mesma** conta do TikTok, o Desligar de uma pode cortar a da outra
  (§11, item 5). O servidor nunca revoga por conta própria; o clique em Desligar revoga.
- **Da publicação, também para o SaaS (26/12/2026).** O **espaço das cópias**, o **limite de aberturas** e a **retomada depois de
  recarregar** se reabrem **antes de post público ou de outra pessoa usar**.
- **Um vídeo ainda a caminho quando a conta é desligada** pode falhar ou aparecer mesmo assim. As duas confirmações dizem isso antes do clique.
- **Trocar as chaves do Sandbox pelas de Produção:** também só depois de desligar.

**A `/seguranca` e a `/privacidade` prometem esse prazo desde 28/12/2026** (decisão do dono): sem confirmação, conta, chaves e histórico
saem em até 30 dias depois do pedido. É a terceira saída, além das duas acima.

**O prazo de 30 dias, na T4a, é controle manual do Jorge, toda semana** (§10). O «apagar até» fica gravado na conta: 30 dias
desde a **última conferência boa** com o TikTok, sempre, porque o acesso pode ter sido cortado lá depois dela sem sabermos. Com a
conferência semanal, sobram pelo menos 23 dias para agir. **Abrir a função a outra pessoa sem o
prazo automático e o webhook, provados, é proibido** (blindagem, 24/12/2026).

**Vazamento, suspeito ou confirmado, nesta ordem:** bloquear o uso (todas as contas em `revoking`) → **revogar todas com as
chaves atuais**, ou cortar no aplicativo as que não confirmarem → só então trocar a `SOCIAL_TOKEN_KEY` e o segredo do app.
Trocar antes tornaria os tokens ilegíveis, e as autorizações vazadas ficariam vivas. **Aviso em até 72 h** às pessoas afetadas,
por e-mail; à ANPD, quando a lei exigir; e, se houver dado de loja, ao TikTok Shop pelo Partner Center
(`src/lib/site/legal.ts:208`). E o registro por escrito. A `/seguranca` passa a citar contas, além de lojas.

## 9. As fases

| fase | entrega | quem prova |
|---|---|---|
| **C0** | o portal (8 passos) e as decisões (§10) | Jorge |
| **C1a · a entrega** | a regra `/midia`, a exceção do proxy e os cabeçalhos do site, no ar | nós, sem TikTok e sem conta |
| **C1b · o cofre e as tabelas** | a migration, a cifra, o limite de tentativas | simulação, no banco de ensaio |
| **C2 · ligar e desligar** | login, volta, tela de contas, desligar, a recusa ao excluir Cliente | simulação, com o TikTok de mentira |
| **C3 · publicar** | a janela, a cópia, o envio, o andamento | simulação, e a tela em `localhost:5599` pelo chat do aplicativo |
| **C4 · no ar, só para o dono** | as chaves na Vercel, **o primeiro login e o primeiro post** | **só o Jorge** clica |
| **C5 · o pedido** | o vídeo de demonstração, os textos e o envio da revisão | Jorge grava e envia; nós escrevemos |

A C1a pode sair antes de tudo. **Se ela falhar, as outras não começam.** A decisão 1, de que a C1b e a C2
dependiam, está tomada.

### As provas, em número

**C1a.** Resposta 200 com **0** redirecionamentos; resumo do arquivo **igual** ao do Storage, com o maior vídeo do acervo; o
tempo medido contra os 120 s; assinatura vencida e assinatura alterada recusadas, **2 de 2**; endereço fora de
`tiktok-entrega/`, **0** bytes; **fuga do prefixo** com `..`, `%2e%2e`, `%2f` e barra dupla, **0** bytes em **4 de 4**; segunda
leitura **sem** vir do cache. Cabeçalhos, com `curl -sI` em `/`, `/login`, na volta e na `/midia`: **4 de 4** com os valores do
§2.2, e a `/midia` ainda com a `sandbox`.

**Resultado, no ar em 24/12/2026 (`40c47c4`):** 23 de 24 verdes; o maior vídeo, igual ao do Storage, em 1,1 s, com a maior
espera em 0,4 s; a `sandbox` sai sobre o arquivo; 0 bytes fora do prefixo; sobra 0. O vermelho era falso: a borda da Vercel
barra o `%2e%2e` com 403, resposta que a prova passou a aceitar.

**C1b.** RLS em **4 de 4** tabelas; **12 de 12** escritas da pessoa logada recusadas; **0** linhas lidas de outra pessoa; na
tabela de tokens, **0** políticas; `has_table_privilege` e `has_function_privilege` nas 4 tabelas, nas funções e em
`platform_owners`, **0** concessões indevidas; ambiente fora dos dois valores, recusado; cifra: ida e volta **1 de 1**,
adulterações recusadas **4 de 4** (texto, etiqueta, conta trocada, chave errada), e texto no lugar errado, **3 de 3** não
abrem (cookie como token, acesso como renovação, `simulated` como `live`); duas cifras do mesmo texto, **2** resultados
diferentes; a tentativa além do limite recusada, e **0** contadores vencidos restantes; Cliente com conta: exclusão recusada;
pessoa excluída: **0** linhas nas 4 tabelas; reserva com vídeo de outro Cliente ou conta não `active`: recusada. Reservar ×
desligar, nas 2 ordens: **0** reservas em conta desligada. Esta pede **duas conexões de verdade**, que o banco de ensaio não
tem: roda depois da migration aplicada, só em linhas `simulated`.

**Resultado no banco de ensaio, 24/12/2026:** a trava `supabase/travas/contas-tiktok.sql`, **27 de 27**, com **42 de 42**
mutantes pegos e 0 linhas de sobra, com duas pessoas ligadas à mesma conta do TikTok sem uma ler nem mudar nada da outra; a cifra (`src/lib/social/seal.ts`), **7 de 7**, com **7 de 7** mutantes;
`escritores-do-ledger.sql`, **12 de 12**.

**Resultado em produção, 24/12/2026:** migration `20261224161205` aplicada, só ela; **27** tabelas, todas com RLS; as duas travas
repetidas lá com `ROLLBACK`, **27 de 27** e **12 de 12**; reservar × desligar com duas conexões, **4 de 4**: quem chega depois
espera, nas duas ordens, e sem o `FOR UPDATE` sobra um envio em conta sendo desligada. A pessoa de teste foi apagada, sobra **0**,
e nenhuma contagem que já existia mudou.

**C2.** Quatro cuidados que a dupla deixou:
- **O que a gravação da conta respondeu decide o desfecho.** Sem resposta, reler antes de decidir. **Como ficou (C2a):** a volta
  nunca revoga; o que não se confirma termina em `unconfirmed` (§6.4, passo 7).
- **Renovação:** gravar o sucesso **e** o `needs_login` só se a trava ainda for de quem chamou, na mesma transação. **Como ficou (C2a):** uma
  função do banco, `refuse_social_renewal`, confere a trava, solta e marca, juntas.
- **Volta antiga, depois de a conta ser excluída**, recriaria o vínculo: o cookie guarda qual conta se esperava, e a volta que não
  a encontra é recusada.
- **Antes da primeira conta:** o `deleteProject` lendo o erro do banco, a regra 1 de Segurança do `CLAUDE.md` e a página
  `/seguranca`.

As provas:
- A rota da volta manda o próprio `no-store` e **sempre** responde com redirecionamento; a prova da C1a, que hoje espera 401 ali,
  muda junto.
- Para onde vai o segredo: *Preview*, endereço externo e produção com a variável do simulador posta → **3 de 3** sem chamada ao
  simulador.
- Logado que não é o dono: ligar, desligar e a volta, **3 de 3** recusadas, com **0** gravações e **0** chamadas ao TikTok.
- Voltas ruins: **10 de 10** recusadas com **0** chamadas ao TikTok (sem sessão, sem cookie, cookie adulterado, `state` errado,
  `state` repetido, vencido, outra pessoa, **nova sessão da mesma pessoa**, Cliente alheio, erro vindo do TikTok).
- Duas voltas simultâneas → **1** troca de código. A mesma volta, repetida depois de o registro do uso sumir (mais de 600 s) →
  **0** trocas; mutante: sem conferir o vencimento, **1**.
- Permissão a menos ou outro Cliente, com conta ativa → **0** revogações, e os tokens antigos intactos. Conta nova sem
  `video.publish` → **1** linha em `revoking`, que o Desligar revoga e apaga.
- As duas consultas de perfil falham → **1** conta ligada, revogável, e **0** `init`.
- Renovação: 2 simultâneas → **1** chamada; resposta depois dos 30 s → **0** gravações dela; queda entre receber e gravar →
  `needs_login`, com a conta e o histórico no lugar. Cair antes de gravar a recusa → a conta fica **parada**, com a trava; religar no meio → a conta boa
  **fica**.
- «Ligar de novo» que volta com outra conta → recusada, com **0** revogações, inclusive se outra pessoa a ligar no meio.
- A volta que não confirma (leitura, gravação ou troca que falham, ou algo que estoure depois da troca) → `unconfirmed`, com **0** revogações e o que era bom intacto.
- Conta apagada ou em `revoking` **entre a leitura e a gravação** da volta → não volta a existir, nem a ficar ativa. Com duas
  conexões de verdade, provado em produção, junto do reservar × desligar.
- Desligar → **1** revogação e **0** linhas. Silêncio, erro 5xx, `invalid_grant`, token que não abre, desvio, 500 vazio e 200
  com erro, com corpo desconhecido ou com `ok` dentro → **0** exclusões em **9 de 9**, com o «apagar até» gravado; repetir o Desligar → a **mesma** data; tentar religar em `revoking` → recusado;
  depois do corte confirmado pela pessoa → **0** linhas.

**Resultado da C2, 24/12/2026. O servidor:** contra um TikTok e um Supabase de mentira, com o Postgres de
ensaio e o código real, **116 de 116**, com **71 de 71** mutantes pegos; a trava do banco com a migration nova,
**31 de 31**, com **56 de 56** mutantes, e o desfazer dela devolve o banco de antes; no Next de verdade, a volta sem sessão vai ao login
sem o código, e com sessão liga a conta, **9 de 9**; no pacote do navegador, **0** valores inventados em 44 arquivos. As linhas
`live` do ensaio não mudaram.

**O banco de produção,** com a migration `20261224181204`: a trava **31 de 31**, os escritores do ledger **12 de 12**, e religar e
reservar contra desligar, com duas conexões, **7 de 7**, com sobra **0**. **A tela,** em localhost, com o TikTok de mentira e o banco
de verdade: as duas partes do roteiro com **0** defeitos, do clique que leva ao TikTok ao desligar, e **0** contas no fim. Duas ressalvas: os
390 px foram simulados, e não vistos num aparelho; e o endereço que continua limpo depois de mover um bloco foi visto de
passagem, sem passo próprio. Religar pela janela de publicar foi visto na C3.
Religar pela lista de Contas, só no código. *(O aviso ao excluir um Cliente com conta ligada também faltava; a P2 tirou essa recusa.)*
**Só na prova de código, sem tela:** sair com imagem na fila, fechar a janela em «Abrindo o TikTok», o limite de tentativas estourado
e quem não é dono sem ver o botão.
**Falta provar na C4:** a ligação na Vercel e com o TikTok de verdade. *(26/12: a autorização e a volta funcionaram lá; a troca do código parou no cabeçalho do §1, consertado.)*

**C3.** Conferência boa com o TikTok **grava `checked_at`**: é dela que conta o «apagar até» (§8). Além do login, a consulta boa da
conta e a do andamento tentam mover `checked_at`. Depois
dos testes, desligar toda conta `simulated`: a tela de produção não a mostra.
- Logado que não é o dono: as outras **5 de 5** ações recusadas, com **0** e **0**.
- 2 cliques simultâneos → **1** `init`. O mesmo bilhete em duas contas → **1** `init`.
- Silêncio, 5xx, queda antes e queda depois do envio → `unknown` **4 de 4**; depois de 10 consultas e de um segundo clique,
  **ainda 1** `init` (ou 0, na queda antes).
- Conta pública → a mensagem própria na tela, **0** posts, e o clique seguinte, com a conta já privada, passa.
- Motivo que permite tentar → o clique seguinte passa; «Don't retry» e motivo desconhecido → **0** `init`.
- Resposta atrasada sobre estado final → **0** mudanças. Desligar durante o envio → recusado. Religar uma conta em
  `needs_login` → a trava do vídeo continua.
- Cópia: original trocado depois de aberta a janela → o enviado é **igual ao da prévia**; bilhete de outra pessoa,
  sessão, ambiente ou finalidade, adulterado, vencido ou sem a cópia → **0** `init`, **7 de 7**; **abertura tardia**, clique com 61 minutos →
  **0** `init` e pedido de nova prévia; aberta às 10h, enviada às 10h59 e limpeza às 12h58 → a cópia **continua**;
  **abandono**: com 3 h 59 min fica, com 4 h 01 min a abertura seguinte a apaga.
- Original com tipo que não é de vídeo → **0** cópias restantes e **0** `init`. Prévia: **0** pedidos à `/midia`.
- Ao abrir: tipo, formato real, codec, lado menor que 360, 20 quadros por segundo e mais de 10 minutos → **0** cópias, **6 de 6**. No
  clique: @ diferente do que estava na tela, vídeo longo para a conta, legenda de 2.201, chave comercial sem marca, privacidade diferente de `SELF_ONLY` ou
  fora da lista de agora → **0** `init`, **6 de 6**.
- «Conferir o envio» com um clique atrasado, antes e depois de ele gastar o bilhete, na mesma conta e com «Trocar» → **1** `init` no
  máximo, **4 de 4**.
- Os itens do §4.2 que valem na C3 foram conferidos entre a janela e o servidor; o 12, pela cópia igual à prévia.

**Resultado da C3 em memória, 25 e 26/12/2026,** com o código real, um TikTok e um Supabase de mentira. **O servidor: 177 de 177**
(165 diferentes: 12 se repetem entre as partes), com **113 de 113** mutantes pegos; o que já existia, **180 de 180**, com **109 de 109**. **A janela,
depois do conserto abaixo: 104 de 104**, com **100 de 100**. Lint, tipos,
mapa e build verdes. **Sem migration:** a tabela, a reserva e o uso único são os da C1b e da P2.

**A tela, em localhost,** com o banco e o armazenamento de verdade e um TikTok de mentira, em 26/12: **19 de 19** passos. O
TikTok de mentira recebeu **8** pedidos e aceitou 5. O clique duplo deu 1 envio, e reabrir a janela de um vídeo a caminho não fez cópia nova. O pedido chegou como
`SELF_ONLY`. A janela coube em **390 px simulados**; os cartões, na largura do canvas. Das 9 cópias, 8 saíram sozinhas, e 1
foi apagada na limpeza. No fim, os projetos, as contagens e os totais conferidos eram os de antes, fora os contadores do ensaio, que vencem
sozinhos.

**O que a tela achou:** 1 defeito médio, o aviso de uma recusa ficava fora da vista, abaixo do que a janela mostrava; e 2 baixos, a foto da conta que não
carrega mostrava o ícone de imagem quebrada, e o foco se perdia depois de «Tentar de novo». **Consertado no mesmo
dia:** quando a janela exibe uma recusa, o aviso recebe o foco, salvo se a legenda estiver com o foco; o foco que cai volta à janela; a foto
que não carrega some; e, ao desligar, o texto diz «Nenhum envio novo sai desta conta.» O passo 11, o do aviso, foi visto de novo pela dupla num
navegador isolado, em 5 tamanhos, já na versão final, **não no TKS**.

**Só na prova de código, sem tela:** «Conferir o envio», porque o servidor desiste em 20 s, antes da janela; a prévia vencida; o mesmo vídeo
em duas abas; sair com imagem na fila; e quem não é a dona. **Falta provar na C4:** o TikTok buscando o vídeo pela `/midia`; vídeo **sem
som**; a recusa real de conta pública; e as opções de privacidade do Sandbox.

**C2 e C3, juntas.** Token, código, segredo e chave **inventados e únicos**: **0** ocorrências no pacote do navegador, nas
respostas, nos endereços e nos logs. A única exceção é o **código** no endereço de entrada da volta, que o OAuth obriga. E a
conta real: **contagem** e conteúdo das linhas `live` das 4 tabelas, contadores incluídos, e objetos de
`tiktok-entrega/live/` **iguais** antes e depois, com **0** linhas, contadores e cópias `simulated` no fim.
**Na C3:** 0 nas respostas e nos registros; o pacote do navegador não foi varrido de novo. Os 0 contadores no fim valem para a prova em
memória: na tela eles ficam, e vencem sozinhos. Limpeza que
precise apagar à mão espera o ok do Jorge.

**C4.** 1 conta ligada, **1** post, 1 `publish_id`; desligar → **0** linhas. **0** ocorrências do formato dos tokens (`act.` e
`rft.` [4]) e dos nomes das variáveis no pacote e nos logs. Essa busca não vê valores nem prova ausência sozinha: quem prova é
a C2 e a C3, com os valores inventados.

**C4, o resultado (26/12/2026).** 1 conta ligada, **1** envio, com o número do TikTok, da criação ao «publicado» em **13 s**.
O pedido levou `SELF_ONLY`, o selo de IA, comentário ligado, dueto e costura desligados. O dono viu o vídeo no aplicativo, com o
cadeado, na aba dos privados. **0** cópias de sobra no Storage, **0** Sparks, e **0** ocorrências de `act.` e `rft.` nos registros
da Vercel na última hora. Ele provou também a busca do vídeo pela `/midia` e as opções de quem está com a conta privada (Amigos, Seguidores
e Somente eu). **Ainda sem prova:** desligar no TikTok de verdade, vídeo sem som e a recusa real de conta pública.

**C5.** As **2** permissões aparecem no vídeo; arquivo de até 50 MB; situação *In review*.

**Cada trava ganha um mutante:** tirada a trava, a prova dela tem de ficar vermelha. São estas: as 4 condições da
blindagem (concessões, destino do segredo, finalidade da cifra, cabeçalhos); prefixo, fuga e cache da `/midia`; tipo da cópia;
conta dona; uso único da volta; sessão no cookie; dono da trava de renovação; apagar só com confirmação; token que não abre;
ambiente (linhas, contadores e cópias); índice único; reserva × desligamento; lista de motivos que liberam; vínculo, validade e
limpeza da cópia; `SELF_ONLY`.

**A blindagem volta na C1b, na C2 e na C3**, sobre o código.

**No commit deste plano:** a peça no mapa do sistema e a linha no índice do `CLAUDE.md`. **No commit do código:** as quatro
tabelas no [`arquitetura.md`](arquitetura.md) (de 23 para 27), a exceção à regra 1 de Segurança e o texto da `/seguranca`.

**Depois do app aprovado, noutra fatia:** as chaves de Produção, o webhook (§6.6), o prazo automático (§8), abrir para as
outras contas do TKS, e o pedido de auditoria, que libera o público.

### O pior caso da publicação

> **Se tudo der errado, um clique põe no máximo 1 vídeo, em 1 conta, visível só para o dono dela.** Custa **0 ⚡** no TKS. O
> que se perde é o incômodo de apagar o post à mão no aplicativo. Preço da API do TikTok: **não achado** (§11).

- **Por que não passa de 1:** uma chamada por clique, sem repetição, e o índice único no banco.
- **Por que não sai público:** o Sandbox não publica público [21], o TikTok prende o app sem auditoria no privado [9], e o
  nosso servidor recusa o resto. São três travas, e uma é nossa.
- **O que sobra:** o vídeo **errado**, escolhido por quem clicou. Por isso a prévia e o nome da conta ficam ao lado do
  botão.
- **O limite da garantia:** ela vale enquanto o histórico existe. Desligar apaga o histórico; ligada de novo, a mesma conta
  aceita o mesmo vídeo outra vez.
- **Depois da auditoria, este parágrafo deixa de valer:** o post será público, e o TKS não terá como apagá-lo, porque isso
  pede a permissão `video.manage` [8], que não pedimos. O pior caso é reescrito antes de liberar o público.

---

## 10. Do Jorge

### As decisões

**✅ As oito foram tomadas pelo dono em 24/12/2026, como recomendado** («Sim para todas»).

| # | a pergunta | recomendação | o custo de aceitar | o custo de recusar |
|---|---|---|---|---|
| 1 | **Onde guardar as autorizações das contas** (§7) | embaralhadas pelo nosso servidor, com a chave na Vercel | você gera e cola uma chave, uma vez; se ela se perder, as contas são ligadas de novo | no cofre do Supabase, quem tem acesso de administrador ao banco lê tudo, inclusive agentes de IA |
| 2 | **Publicar direto, sem passar pelo rascunho** (§2.1). **Mudou em 29/12/2026: passa a ter os dois** (§16) | sim | a janela precisa cumprir 13 exigências de tela do TikTok | com rascunho, você termina cada post no celular, e ficam mais uma permissão e mais uma gravação para a revisão |
| 3 | **Desligar a conta apaga o histórico de posts dela, na hora** (§8) | sim. Os vídeos ficam no TKS e os posts ficam no TikTok | o TKS esquece o que já publicou: se você ligar a mesma conta de novo, ele deixa publicar o mesmo vídeo outra vez | guardar por até 30 dias mantém a lembrança nesse prazo, mas guarda dado de quem pediu para sair |
| 4 | **O primeiro teste real é no site no ar, liberado só para a sua conta** (§1) | sim | o código vai ao ar antes do primeiro teste de verdade; quem não é você é recusado | não há outro jeito que teste o login de verdade: o TikTok não volta para o computador local |
| 5 | **«Publicar» é um botão no vídeo pronto, que abre uma janela**, em vez de um bloco no canvas (§6.8) | sim | muda o que a T4 aprovada dizia | o bloco dá mais trabalho e pode ser duplicado sem querer |
| 6 | **Se o TikTok não confirmar que recebeu, o vídeo fica bloqueado naquela conta** (§6.5) | sim | às vezes um vídeo que não saiu fica preso. Para usá-lo ali, só publicando pelo aplicativo do TikTok | um botão «não saiu, liberar» pode publicar em dobro, porque o post às vezes aparece depois |
| 7 | **Seguir sabendo que o TikTok pode recusar** (§4.1): ele não aceita ferramenta feita para as contas da própria equipe, e hoje quem usa o TKS é você, nos seus perfis e nos de clientes | seguir com o teste privado, que já vale por si; decidir sobre o público depois da resposta | o trabalho pode terminar em publicação só privada | parar agora evita o risco, mas nem o teste nem o vídeo de demonstração acontecem |
| 8 | **Nesta fase, é você quem controla o prazo de 30 dias para apagar os dados de uma conta desligada** (§8) | sim, enquanto só a sua conta usar | uma vez por semana, abrir o Publicar em cada conta ligada. Se a tela avisar que o acesso acabou, clicar em Desligar. Ela mostra a data limite, «apagar até», e às vezes pede que você corte o acesso no aplicativo do TikTok e confirme | automatizar agora aumenta a obra antes de haver outra pessoa usando |

### O passo a passo no TikTok for Developers

Só você faz, na C0. São 8 passos, e nenhum depende do código. Nunca cole chave em conversa, nota ou print.

1. Escolha a **conta do TikTok de teste** e, no aplicativo, deixe-a **privada**. Sem isso o TikTok recusa o post.
2. Entre em developers.tiktok.com → *Manage apps* → abra o app **Creator TKS Labs**.
3. Ao lado do nome do app, vire a chave de *Production* para **Sandbox** e clique em **Create Sandbox**. Nome: `teste`.
4. Em *Products*, adicione **Login Kit** e **Content Posting API**. Nesta, ligue **Direct Post**.
5. No Login Kit, plataforma **Web**, cadastre o endereço de retorno, exatamente assim:
   `https://creatortkslabs.shop/api/auth/tiktok/callback`
6. Em *Scopes*, deixe só `user.info.basic` e `video.publish`. Em *URL properties*, veja se `creatortkslabs.shop` aparece
   como verificado e me diga.
7. Clique em **Apply changes**. Sem isso nada passa a valer.
8. Em *Sandbox settings* → *Target users* → **Add account**, entre com a conta de teste. Pode levar até uma hora para
   aparecer.

**Situação, 24/12/2026:** passos 2 a 8 feitos; a conta de teste já aparece em *Target users*, conferida pelo chat do aplicativo. O portal traz `video.upload` junto do produto; o nosso pedido de login segue só
com as duas permissões do passo 6. **Falta** o passo 1: a conta de teste
continua pública, por escolha dele, e precisa estar privada antes da primeira publicação (C4).

### As chaves, na C4

Só quando avisarmos que o código está no ar. Na Vercel (projeto `creator-tks-labs` → *Settings* → *Environment Variables*),
só em **Production**:

- `TIKTOK_CLIENT_KEY`: a *Client key* que aparece no portal com a chave em **Sandbox**;
- `TIKTOK_CLIENT_SECRET`: o *Client secret* do mesmo lugar, **obrigatoriamente** marcado como *Sensitive*;
- `SOCIAL_TOKEN_KEY`, a chave que embaralha as autorizações: gere num terminal **seu**, fora dos agentes, com
  `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`, e cole direto na Vercel, também
  **obrigatoriamente** *Sensitive*.

### Os cliques que são só seus

- **Na C4:** o primeiro login, a primeira publicação, conferir no aplicativo se o post ficou privado, e desligar a conta.
- **Na C5:** separar **3 ou 4 vídeos** antes de gravar, porque a demonstração pode pedir mais de uma tomada e o mesmo vídeo não
  sai duas vezes na mesma conta; gravar; e enviar o app para revisão.

---

## 11. O que não foi achado

1. Se um post de **rascunho** também fica preso no privado antes da auditoria (§2.1).
2. Se as **chaves** do Sandbox são diferentes das da Production: ele tem área própria de credenciais, e isso não foi conferido.
   O domínio está respondido: **não herda** (§3).
3. **Por quanto tempo vale o código** da volta do login.
4. Se a renovação **recomeça** os 180 dias: a página diz «180 days after the initial issuance» [5]. A conta mostra a data
   que o TikTok devolver.
5. Se ligar a mesma conta do TikTok duas vezes **derruba** a autorização anterior. Pesa quando duas pessoas do TKS usarem a
   mesma conta: revogar por uma pode desligar a outra.
6. O que a **auditoria** pergunta nas etapas 2 e 3 do formulário. A primeira foi lida em 26/12 (§15).
7. Se o **webhook** funciona no Sandbox.
8. Se a frase de consentimento, que a página traz em inglês, pode aparecer **traduzida**.
9. Se todo tipo de conta do TikTok pode ficar **privada**.
10. Se o TikTok aceita vídeo **sem som**, e se há duração mínima ou proporção obrigatória (§5).
11. **Preço ou cobrança** da API: nenhuma das páginas lidas menciona.
12. Se o TikTok for Developers exige aviso de vazamento, e em que prazo: as páginas lidas não trazem número (§8).

---

## 12. Fontes

Páginas oficiais do TikTok for Developers, todas lidas em **24/12/2026**:

[1] [Login na Web](https://developers.tiktok.com/docs/en/login-kit-web) ·
[2] [Login no Desktop](https://developers.tiktok.com/docs/en/login-kit-desktop) ·
[3] [Ciclo de vida dos tokens](https://developers.tiktok.com/docs/en/oauth-user-access-token-management) ·
[4] [Obter o token](https://developers.tiktok.com/docs/en/oauth-get-a-user-access-token) ·
[5] [Renovar](https://developers.tiktok.com/docs/en/oauth-refresh-a-user-access-token) ·
[6] [Revogar](https://developers.tiktok.com/docs/en/oauth-revoke-a-user-access-token) ·
[7] [Login Kit, visão geral](https://developers.tiktok.com/docs/en/login-kit-overview) ·
[8] Permissões: [visão geral](https://developers.tiktok.com/docs/en/scopes-overview) e
[lista](https://developers.tiktok.com/docs/en/tiktok-api-scopes) ·
[9] [Diretrizes de compartilhamento](https://developers.tiktok.com/docs/en/content-sharing-guidelines) ·
[10] [Content Posting API, visão geral](https://developers.tiktok.com/docs/en/content-posting-api-overview) ·
[11] [Diretrizes da revisão](https://developers.tiktok.com/docs/en/app-review-guidelines) ·
[12] [Publicar direto, início](https://developers.tiktok.com/docs/en/content-posting-api-get-started) ·
[13] [Transferência de arquivos](https://developers.tiktok.com/docs/en/content-posting-api-media-transfer-guide) ·
[14] [Erros do OAuth](https://developers.tiktok.com/docs/en/oauth-error-handling) ·
[15] [Enviar como rascunho](https://developers.tiktok.com/docs/en/content-posting-api-reference-upload-video) ·
[16] [Perguntas frequentes da revisão](https://developers.tiktok.com/docs/en/getting-started-faq) ·
[17] [Consultar a conta](https://developers.tiktok.com/docs/en/content-posting-api-reference-query-creator-info) ·
[18] [Publicar um vídeo](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post) ·
[19] [Situação do post](https://developers.tiktok.com/docs/en/content-posting-api-reference-get-video-status) ·
[20] [Acompanhar o post](https://developers.tiktok.com/docs/en/content-posting-api-track-post-status) ·
[21] [Sandbox](https://developers.tiktok.com/docs/en/add-a-sandbox) ·
[22] [Registrar o app](https://developers.tiktok.com/docs/en/getting-started-create-an-app) ·
[23] [Diretrizes do desenvolvedor](https://developers.tiktok.com/docs/en/our-guidelines-developer-guidelines) ·
[24] Webhooks: [eventos](https://developers.tiktok.com/docs/en/webhooks-events) e
[assinatura](https://developers.tiktok.com/docs/en/webhooks-verification) ·
[25] [Requisitos de mídia](https://developers.tiktok.com/docs/en/content-posting-api-media-requirements)

---

## 13. O desenho aprovado em 25/12/2026: «Projeto», a conta da pessoa e o caminho até o post

O dono aprovou em 25/12/2026 o [desenho de quatro telas](https://claude.ai/artifact/XjDugXTkZ35pjr4WFEjgNf) (privado): novo
projeto, vídeo pronto no canvas, publicar e agenda. **Onde esta seção diverge das anteriores, vale esta.** Ordem: **P1 → P2 →
C3**. Tudo 0 ⚡, e cada fase vai ao ar com um ok novo dele.

### O que muda

| era | passa a ser | por quê |
|---|---|---|
| na tela, «Cliente» | **«Projeto»**. As abas continuam «Fluxos», e no banco nada muda de nome | o TKS vai abrir a outras pessoas, e «cliente» as confunde |
| a conta do TikTok é de **um** Cliente (§6.2) | a conta é **da pessoa**, e cada projeto escolhe **uma** ou nenhuma. A mesma conta serve a vários projetos | quem tem uma conta e três projetos seria barrado no segundo |
| projeto novo nasce com um clique | uma janela pede o **nome** e a **conta**, com «Escolher depois» | a conta do projeto já vem marcada na hora de publicar |

**Não muda:** «Publicar» é um botão no vídeo pronto (decisão 5 do §10); os tokens, a cifra, a volta do login, a regra de nunca
revogar na dúvida e o índice que impede publicar duas vezes.

### P1 · O nome «Projeto» — só texto, sem migration

**✅ Pronta em 25/12/2026 e conferida na tela, em localhost: 0 «cliente» visível em todas as telas do roteiro.** Em 390 px foi só
simulada, no início e na galeria; o canvas e as janelas em 390 px não foram vistos. Aprovada pela dupla. De 53 textos com «cliente», sobraram 2, os que falam da
pessoa que compra. Nome automático 3 de 3, com a função real, sem criar um na tela. O mapa trocou 22. Entraram junto três textos que já estavam errados ([`decisoes.md`](decisoes.md),
25/12). A P2 levou junto: «Os usados por último aparecem primeiro.» some quando não há nenhum projeto.

- Todo texto de tela que diz «cliente» no sentido de pasta de trabalho, quase todos em `src/lib/i18n/pt-BR.ts`. Cada um relido:
  onde «cliente» for a pessoa que compra, fica.
- A linha sob «Seus projetos» passa a dizer que os usados por último aparecem primeiro.
- **O nome automático** volta a ser «Projeto sem título N». Já existem dois assim em produção, e o próximo tem de ser o 3
  (`nextUntitledName`, `src/lib/projects/actions.ts`). Projeto que já existe não muda de nome.
- Os códigos internos (`other-client`, `ownsClient`) ficam. O glossário do `CLAUDE.md`, o mapa e o
  [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md) acompanham.

**Prova:** a varredura de «cliente» nos textos de tela, com a lista do que sobrou e o motivo; o próximo nome automático; lint,
tipos e build; e a tela inicial, o canvas, a galeria e a janela do TikTok em `localhost:5599`, pelo chat do aplicativo.

### P2 · A conta é da pessoa — ⚠️ migration, com a dupla e a blindagem antes do código

**✅ Pronta em 25/12/2026, aprovada pela dupla e pela blindagem.** O código vai ao ar com o commit que traz esta linha; o deploy se
confere depois do envio.

- **No banco de produção desde 25/12, às 16:07:** a migration `20261225172724`, aplicada uma vez, com 0 contas e 0 posts conferidos
  antes e nenhum dado mudado. A trava deu **44 de 44**, a dos escritores do ledger **12 de 12**, e as duas conexões ao mesmo tempo
  **7 de 7**, com sobra **0**.
- **O código:** servidor **180 de 180**, com **109 de 109** mutantes pegos; telas **60 de 60**, com **53 de 53**.
- **A tela, em localhost,** com a conta do dono, o banco de verdade e o TikTok de mentira: **17 de 17**, 0 defeito. Passou pelas três
  portas de ligar (Conta, «Novo projeto» e o canvas), pela recusa e pelo prazo vencido com o nome de volta, pela mesma conta em dois
  projetos, por excluir um projeto sem perder a conta, e por desligar com e sem a resposta do TikTok. No fim, o banco igual ao de antes.
- **Sem prova ainda:** o TikTok de verdade (C4), um celular de verdade, leitor de tela, Safari e Firefox. Religar pela janela de
  publicar foi visto na C3; pela lista de Contas, só no código. **Só na prova de código:** sair com imagem na fila, fechar em «Abrindo o TikTok», o limite de tentativas estourado, quem não é
  dono e a tela sem nenhum projeto. Em 390 px, só simulado, e sem contas na lista.
- **As chaves do TikTok só entram na Vercel com a versão nova confirmada no ar:** a antiga pede uma coluna que saiu do banco.

O banco tinha **0** contas e **0** posts em 25/12/2026, lido em produção: nenhum dado precisa ser convertido. Conferir de novo antes de
aplicar. A forma da migration é de Alicerce; estas regras são do plano:

1. **O banco prova que o projeto e a conta são da mesma pessoa.** Um projeto nunca aponta para a conta de outra.
2. **O ensaio nunca aparece no site.** O dev usa o banco de produção, então a escolha do projeto também respeita o ambiente
   (§6.7): conta `simulated` não é mostrada nem usada em produção, e um teste não troca a conta escolhida de verdade.
3. **Tem de haver uma porta fora do projeto.** Hoje a janela das contas só abre dentro do canvas. Com a conta sendo da pessoa,
   quem excluísse o último projeto ficaria sem onde desligá-la. A janela passa a abrir também na tela **Conta** (`/conta`).
4. **Excluir um projeto deixa de exigir o desligamento:** a conta continua na lista da pessoa. **Excluir a pessoa** segue como no §8.
5. **Desligar vale para a conta inteira** e diz antes quais projetos a usam. Depois, eles ficam sem conta, com o resto intacto.
6. **Reservar um post** confere que a conta e o vídeo são da mesma pessoa. Sai a exigência de serem do mesmo Cliente; no lugar dela,
   a janela mostra a conta de destino, e usar outra pede o clique em «Trocar».
7. **Ligar uma conta a partir de «Novo projeto» não perde o nome digitado.** A volta do login continua num caminho fixo do site.
8. **Quem não é a conta dona** vê a janela só com o nome, até o app ser aprovado (§6.3).

**Prova:** a trava `supabase/travas/contas-tiktok.sql` refeita para as regras 1, 2, 4, 5 e 6, com um mutante para cada; duas pessoas
com a mesma conta, sem uma ler nem mudar nada da outra; um projeto excluído, com a conta ainda desligável; duas conexões em religar e
reservar contra desligar; `escritores-do-ledger.sql` verde; e, na tela, a mesma conta em dois projetos.

### C3 · o que o desenho acrescenta

**Pronta em 26/12/2026, aprovada pela dupla e pela blindagem, sem migration.** A tela, em localhost: 19 de 19
passos contra um TikTok de mentira. O código foi ao ar no commit `553d59b`; as chaves entraram na Vercel em 26/12, na C4. As provas estão no §9.

- **Como ficou diferente do que este plano dizia:** um bilhete cifrado, de um envio só, no lugar do nome do arquivo; o vídeo medido ao abrir,
  não no clique; só `SELF_ONLY`, sem chave que ligue o público; e cinco ações em vez de três (§6.3 e §6.5).
- **Duas SUPOSIÇÕES, até o dono responder:** «Trocar» vale só para aquele vídeo, e a legenda abre vazia (§6.8).
- **Reabrir antes de post público ou de outra pessoa usar:** os três pontos do §8.

A janela segue o §6.8, com a conta do projeto marcada e «Trocar». Três partes do desenho **não entram na C3**, e não aparecem
antes de funcionar:

- **«Agendar» e a tela Agenda** → T4b do [`plano-tiktok-shop.md`](plano-tiktok-shop.md), com plano próprio.
- **«Produto do vídeo»** → T6. Mostrar o produto sem que ele vá no post enganaria quem publica.
- **Legenda escrita pela IA**, porque gasta. A sugestão sem IA, que estava prevista aqui, também saiu: podia citar o produto errado. É a
  suposição da legenda vazia.

## 14. A janela de publicar: o que melhorar, do primeiro uso real (26/12/2026)

Do dono, ao publicar pela primeira vez: «dar uma cara, um visual mais bonito para essa animação aí de que está publicando». E ele não
entendeu por que escolher quem vê, nem o que são dueto, costura e o aviso de marca. **✅ Desenho aprovado e publicação autorizada pelo dono em 26/12: no ar em `f2568be`.**
Veio antes da gravação da demonstração da C5, porque é essa janela que o TikTok vai ver.

| O que ele viu | O que melhorar |
|---|---|
| «Enviando para o TikTok…» é uma linha de texto numa caixa vazia | a miniatura do vídeo e as três etapas de verdade (enviando, TikTok processando, publicado), animadas, sem porcentagem inventada |
| no «processando» e no «publicado», continuam o seletor de conta e «Trocar aqui vale só para este vídeo» | somem depois do envio: ali não há mais o que trocar |
| «Publicado» é igual ao resto da janela | um fim com cara de fim: a miniatura, a conta, quem vê e um botão «Abrir no TikTok» |
| escolheu «Seguidores», e o botão apagou sem motivo à vista | o motivo logo abaixo de «Quem pode ver», e não sob o botão; dizer que é um limite do TikTok até a aprovação |
| o cartão diz «publicado» só em letra apagada | um **check verde** antes de «TikTok · @conta · publicado · data e hora» (pedido do dono, com print) |
| dueto, costura e aviso de marca sem explicação | uma frase curta em cada um; e dizer que o aviso de marca não liga produto |

**A escolha da conta depois do envio** não some à toa: com duas contas ou mais, ela vira «Publicar em outra conta». «Abrir no TikTok» leva ao
perfil, porque de um vídeo privado o TikTok não devolve o endereço.

**O que não muda, por regra do TikTok (§4.2):** a escolha de quem vê continua à mão e sem padrão, e as interações nascem desligadas.

### Como ficou, e o que prova

- **O cartão acompanha sozinho.** Antes, só a janela aberta perguntava ao TikTok, e o check verde nunca apareceria para quem fecha a janela, que é o que
  ela mesma sugere. Agora o cartão pergunta a cada 30 s, por até 1 hora depois do envio, e para quando a janela abre, porque ela já pergunta.
- **A razão do botão travado fica acima do consentimento.** Embaixo do botão, só aparecia para quem rolasse até o fim; e o TikTok quer a frase do
  consentimento junto do botão.
- **Provas, 0 ⚡, tudo em ensaio, contra um TikTok de mentira:** 117 de 117 casos da janela, com 123 de 123 defeitos plantados pegos; e 22 de 22 medidas
  da janela de verdade num navegador isolado, em 1100, 375 e 320 px, com 0 erro no console. Evidência: `scratchpad/evidencias/janela-publicar/`.
- **No site, com a conta dona (26/12, 13:49):** o vídeo já publicado mostra o check verde no cartão e, na janela, as três etapas concluídas, a miniatura e
  «Abrir no TikTok»; «Fechar» devolve o foco ao cartão. Nada mudou no banco: 1 envio, 0 cópias, o mesmo saldo. 0 erros nos registros da Vercel.
- **O que ninguém viu ainda:** as etapas andando num envio de verdade, o que a gravação da C5 vai mostrar. Um envio que passe de 1 hora «processando» fica com o anel
  girando no cartão até alguém abrir a janela.

---

## 15. O que os dois portais pedem, e como gravar a C5 (26/12/2026)

Lido em 26/12 com o ok do dono, só leitura: nada foi salvo, enviado nem mudado, e nenhuma chave foi aberta. O que vem do
**assistente de IA** de cada portal está marcado como 🤖: é pista, não documento.

### A aprovação (29/12/2026)

**✅ Aprovado às 15:33 do mesmo dia**, por e-mail e no portal, que mostra *Live*. O que falta para o vídeo sair público, relido nas páginas oficiais:

- **As chaves: trocadas pelo dono em 29/12**, com o site publicado de novo às 19:14. A `SOCIAL_TOKEN_KEY` não mudou, e nenhuma conta estava ligada na hora. **Ligaram uma conta em 30/12, às 23:04.** Falta mandar um vídeo com elas.
- **A auditoria: pedida em 29/12**, em <https://developers.tiktok.com/application/content-posting-api>, com o ok do dono para as três declarações. **Resposta em 2 a 4 semanas**, pela página *Manage apps*. Até ela, vale o §2: «Somente eu», conta privada, até 5 contas em 24 horas.
  - **O que foi:** a descrição do TKS, o objetivo do app, uso diário «menos de 100» (o teto do dia sai daí), o mesmo vídeo da avaliação e a lista das respostas do TikTok que o banco guarda.
  - **O que o texto diz do uso:** começo de operação, acesso por convite, uso diário muito baixo e plano de abrir por assinatura. Diz também que hoje a publicação direta sai só como privada.
- **Para o público, muda código também:** hoje a tela e o servidor só aceitam «Somente eu». E o pior caso do §9 precisa ser reescrito antes.
- **O rascunho pode ser o atalho.** As páginas escrevem a trava do privado para a publicação direta, e não dizem que ela vale para rascunho. **Não provado:** só um rascunho enviado com as chaves novas responde.

### O envio (29/12/2026)

**Enviado para avaliação pelo dono, com o clique dele, e recebido: o portal mostra *In review*.** O aviso do portal diz que as avaliações estão
demorando mais que o normal, sem dar prazo.

- **O que foi:** a cópia do Sandbox para a *Production*, o texto abaixo (921 caracteres) e um vídeo de 3 min 56 s, 6 MB, com legendas curtas em inglês.
- **O vídeo mostra as três permissões** com o TikTok de verdade: ligar a conta, publicar direto como «Somente eu», mandar o rascunho e ele chegando
  ao aplicativo, e desligar. Depois da gravação, o banco tinha 0 contas, 0 tokens e 0 posts, e nenhum Spark saiu na gravação.
- **Editado para esconder dado pessoal:** e-mail, favoritos do navegador e avisos do celular. Os cortes tiraram esperas e a verificação do TikTok.
- **Enquanto avaliam, o formulário fica travado;** «Recall» retira o pedido. Se recusarem, o motivo vem no portal.
- **O portal pede ainda, no envio, um motivo de até 120 caracteres.**

### O que cada portal pede

| | TikTok for Developers: publicar o vídeo | Partner Center: o produto do TikTok Shop (T6) |
|---|---|---|
| vídeo | obrigatório, de 1 a 5, até 50 MB cada, mp4 ou mov [11] | um campo de vídeo do produto, até 200 MB; 🤖 no mínimo 10 segundos |
| narração | nenhuma página lida pede; 🤖 não precisa | 🤖 não achou exigência |
| idioma da tela | 🤖 pode ser português | não perguntado |
| acesso ao sistema | conta de demonstração **se pedirem** [23]; o formulário não tem campo próprio; 🤖 pôr no texto | o formulário tem **endereço do site** e **conta de teste**; 🤖 obrigatória |
| texto | até 1.000 caracteres, explicando cada produto e cada permissão | instruções de teste e lista de recursos, até 500 caracteres cada |
| mais | ícone, categoria, descrição, Termos, Privacidade e site, tudo a preencher na *Production* | até 10 imagens de 10 MB e um documento do produto em PDF, até 10 MB |

- **A *Production* está vazia.** Só o Sandbox está preenchido. O portal tem *Import*, que copia o Sandbox para o rascunho. **Testado em
  29/12:** a cópia traz ícone, categoria, descrição, endereços, produtos e permissões; faltam só o texto e o vídeo, e **sem os dois o portal
  não salva**. Nada ficou salvo: refazer a cópia no dia do envio. O domínio já está verificado na *Production*.
- **Depois da revisão vem a auditoria**, em formulário à parte, de 4 etapas: informações gerais, informações do app,
  documentos e conferência. Só a primeira foi lida: nome, organização, site, o trabalho dela com o TikTok e um contato no
  TikTok, se houver. 🤖 Pede também a estimativa de uso.
- **O app da loja está em rascunho, com «Publicar» apagado.** 🤖 App personalizado nem sempre passa por essa avaliação antes
  do primeiro uso; ela passa a valer a partir de 25 vendedores, ou se o portal marcar. 🤖 Postar com produto pede, além da
  permissão `creator.video.write`, convite ou aprovação do TikTok para *Shoppable Content*. Isso só se resolve com a T6 pronta.

### O que resolver antes de enviar

1. **`video.upload`** (mandar como rascunho) vem junto da Content Posting API, e a tela do Sandbox não mostra botão para
   tirá-la. A regra manda mostrar no vídeo toda permissão escolhida [11], e nós não a usamos. O assistente se contradisse: ora «não
   dá para tirar», ora «tire», ora «explique no texto». **Perguntado ao
   suporte humano em 26/12, com o ok do dono. Respondido em 29/12, por e-mail:** a permissão vem sempre com o produto, não há exceção para
   quem não a usa, e explicar no texto «não substitui a demonstração do seu uso». **O TKS precisa enviar rascunho de verdade e mostrar isso
   no vídeo**, o que muda a decisão 2 do §10. Feito no mesmo dia (§16), e o texto abaixo já é o novo.
2. **A conta do avaliador.** Hoje só a conta dona liga o TikTok, e não há cadastro aberto. Se o avaliador pedir acesso, é
   preciso ter uma conta de teste que chegue a essa tela, com um vídeo pronto e sem Sparks para gastar. Desenhar junto com a
   blindagem ([plano](plano-blindagem-saas.md)), porque é a primeira pessoa de fora a entrar.
3. **App em teste ou de uso próprio não é aprovado** [9] [11]. Continua sendo o maior risco (§4.1). O texto do pedido só diz o que
   for verdade no dia do envio.

### Quem faz o quê na gravação

- **O chat do aplicativo** começa e termina a gravação, corta, comprime e confere o arquivo. Testado em 26/12: a tela inteira
  sai em mp4, 1600×900, 30 quadros por segundo, com a seta do mouse. Gravar só a janela do Chrome saiu preto, então grava a tela.
- **O dono** faz os cliques: a seta que o vídeo mostra é a do mouse dele, e o login do TikTok é dele.
- **Antes:** só a aba do TKS aberta, sem portal, sem chave e sem outra conversa na tela, e notificações do Windows desligadas.
  Contas desligadas no TKS e a de teste privada no aplicativo. Três ou quatro vídeos prontos. **0 ⚡.**

### O roteiro

Uma tomada só, sem narração, devagar, com dois segundos parados em cada tela. **Desde 29/12, entre os passos 7 e 8:** num segundo vídeo,
**Enviar como rascunho**, esperar «Rascunho enviado ao TikTok.» e, com a tela do celular aparecendo, abrir a Caixa de entrada, tocar no aviso e
parar no editor, sem publicar.

| | o clique | o que precisa aparecer |
|---|---|---|
| 1 | abrir `creatortkslabs.shop` | o endereço na barra, e Termos e Privacidade na página |
| 2 | Entrar, e abrir o projeto | o login do TKS (a senha fica escondida) e o canvas |
| 3 | no vídeo pronto, **Publicar no TikTok** e depois **Ligar conta do TikTok** | a tela do TikTok com o nome do app e **as três permissões** |
| 4 | autorizar | a volta ao TKS com o nome da conta |
| 5 | **Publicar no TikTok** de novo | a prévia, a conta, a legenda editada, «Quem pode ver» escolhido à mão, comentários, dueto, costura e aviso de marca |
| 6 | publicar | as três etapas até o check verde |
| 7 | **Abrir no TikTok** | o post no perfil, com o cadeado |
| 8 | voltar, contas do TikTok, **Desligar** | a conta sai da lista |

### O texto do pedido (em inglês, 921 de 1.000 caracteres)

Refeito em 29/12 com o rascunho.

```text
Creator TKS Labs is a web studio to make AI product videos and send them to the user's TikTok.

Login Kit (user.info.basic): the user clicks "Ligar conta do TikTok" and authorizes on TikTok. We show the account name, so they know where videos go. "Desligar" disconnects it.

Content Posting API, Direct Post (video.publish), to post without leaving the studio: on a finished video the user clicks "Publicar no TikTok", previews it, edits the caption and picks who can view, comments, Duet, Stitch and content disclosure. None of these is preselected; only the AI-generated label starts on. We send only after the publish click, then show the status.

Content Posting API, draft upload (video.upload): in the same window the user can choose "Enviar como rascunho" instead. After a click, only the video is sent to their TikTok inbox, for those who prefer to add the caption and post there.

The interface is in Portuguese.
```

«A test account is available on request.» só entra no fim se a conta do avaliador existir e chegar à janela de publicar.

## 16. Enviar como rascunho (29/12/2026)

**✅ No ar em 29/12/2026, com o ok do dono («Pode publicar»), e provado no mesmo dia com o TikTok de verdade:** o dono ligou de novo, mandou um rascunho pelo celular, o aviso chegou em 34 s e o vídeo abriu no aplicativo, sem publicar. Ok para construir em 29/12/2026: «Pode construir. A equipe faz e testa o rascunho; publicar no site espera outro ok seu». Ele
não cobria a migration nem o ar, que tiveram o segundo ok.

**O que é:** no vídeo pronto, a pessoa escolhe entre publicar direto e enviar como rascunho. No rascunho, o vídeo chega à caixa de entrada do
aplicativo do TikTok, e ela escreve a legenda e publica por lá.

O que o TikTok diz, lido em 29/12 ([envio](https://developers.tiktok.com/docs/en/content-posting-api-reference-upload-video),
[andamento](https://developers.tiktok.com/docs/en/content-posting-api-reference-get-video-status),
[visão geral](https://developers.tiktok.com/docs/en/content-posting-api-overview)):

- **O envio é `POST /v2/post/publish/inbox/video/init/`**, com a permissão `video.upload`, e o corpo só leva `source_info`: não há legenda,
  privacidade nem selo de IA. `PULL_FROM_URL` vale, com o domínio verificado.
- **No máximo 5 rascunhos por publicar em 24 horas** (`spam_risk_too_many_pending_share`) e 6 pedidos por minuto.
- **`SEND_TO_USER_INBOX`** quer dizer que o aviso chegou ao aplicativo. **`PUBLISH_COMPLETE`**, que a pessoa abriu o aviso e publicou.
- **Não achado:** quanto tempo o rascunho dura, e se antes da auditoria ele fica preso no privado.

### Como ficou

- **Na janela:** «Como enviar», com Publicar direto já marcado e Enviar como rascunho. Trocar de um para o outro apaga as escolhas; nenhum vira o outro sozinho.
- **O login pede as três permissões.** A conta ligada antes segue publicando direto; o rascunho pede «Ligar de novo». Ao religar, só a de rascunho pode faltar, e
  nunca as duas de envio: sem isso, voltar ao código anterior travaria quem precisasse ligar outra vez.
- **«Chegou ao aplicativo» mora em `delivered_at`**, e não num estado novo: o código anterior recusa estado que não conhece e derrubaria o estúdio inteiro.
- **Uma vez por conta, por qualquer dos dois caminhos.** Quem perdeu o aviso baixa o vídeo e publica pelo aplicativo.
- **A cópia do vídeo não sai quando o aviso chega:** o TikTok não diz que ali já terminou de baixar.

**Provado contra um TikTok de mentira:** servidor 244 de 244 e tela 26 de 26, com 178 erros plantados e pegos; o pedido do envio direto igual byte a byte; o código
anterior funcionando com rascunhos já gravados. **No banco de produção**, em 29/12: a trava 47 de 47, com tudo desfeito no fim, e os números iguais antes e depois
(1 post, 1 conta, 783 gerações, 149 lançamentos, 7.495 ⚡).

**Sem prova:** a tela do TikTok com as três permissões juntas (ao ligar de novo, ela só mostrou a que faltava), quanto o rascunho dura, e o que acontece com quem apaga o aviso.
