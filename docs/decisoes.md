# Diário de decisões — Creator TKS Labs

> **Quando consultar este arquivo:** quando quiser saber *por que* algo é do jeito que é, ou antes de reverter uma escolha que parece estranha — a razão costuma estar aqui. Para o estado atual da arquitetura, ver [`arquitetura.md`](./arquitetura.md); para o estado atual do produto, [`produto.md`](./produto.md).
>
> **Formato de cada entrada:** data · a decisão em uma frase · o porquê em duas ou três linhas.
>
> **Regra de manutenção:** toda mudança de arquitetura, de produto ou de especificação registra uma entrada datada aqui, na mesma sessão em que acontece. Entradas são acrescentadas ao final — este arquivo é append-only por convenção, como o ledger é por trigger.

---

## Nota sobre as datas

Toda a Fase 0 e o fechamento da especificação do character sheet aconteceram em **07/08/2026**. As entradas abaixo usam o horário do commit para preservar a ordem real dos acontecimentos. As decisões que não nasceram de um commit (as do character sheet e as desta sessão de documentação) não têm horário registrado e aparecem depois, na ordem em que foram tomadas.

---

## Fase 0 — Fundação

### 07/08/2026 · 11:26 — Next.js (App Router) com TypeScript strict como base do projeto
**Commit:** `dd49148`

Server Components por padrão e deploy direto na Vercel, que é a hospedagem escolhida. TypeScript em modo strict desde o primeiro arquivo — adotar strict depois de o código existir custa muito mais caro do que começar com ele.

---

### 07/08/2026 · 13:58 — Segurança e limites de autonomia escritos antes da primeira linha de código de produto
**Commit:** `09acfe8` — `.claude/settings.json`, `.mcp.json`, `.env.example` e o `CLAUDE.md` (+195 linhas)

Guardrails escritos antes do código valem para todo o código que vier depois; escritos depois, valem só para o que ainda não foi feito. Ficaram travados desde o início: leitura de `.env*` bloqueada para o Claude Code, MCP do Supabase em **read-only permanente**, e escrita no banco exclusivamente por migration versionada — nunca por MCP, nunca pelo painel.

---

### 07/08/2026 · 14:37 — Árvore de pastas criada vazia, antes de existir código para ocupá-la
**Commit:** `c18b0b3` — `.gitkeep` em `api/generations`, `api/webhooks`, `components/nodes`, `config`, `lib/prompt`, `lib/providers`

A estrutura-alvo já estava decidida no `CLAUDE.md`; materializá-la como pastas reais evita que o código nasça no lugar errado e depois precise ser mudado de casa. A árvore de pastas é a arquitetura em forma visível.

---

### 07/08/2026 · 14:41 — Sessão do Supabase pelo padrão `@supabase/ssr`, com um client por request
**Commit:** `4ac7abc`

Nesta versão do Next.js o `cookies()` é assíncrono e o middleware mudou de nome para **proxy** (`src/proxy.ts`) — reaproveitar padrões de versões anteriores quebraria. O `lib/env.ts` valida as variáveis públicas com Zod **na importação**: variável faltando derruba no boot, não no meio de um fluxo do usuário. O matcher do proxy exclui assets estáticos e `api/webhooks`, porque webhook não tem sessão para renovar.

---

### 07/08/2026 · 14:52 — Modelo de dados completo com RLS default-deny, em 7 migrations
**Commit:** `bb113c4`

As invariantes do produto ficam no **banco**, não no código do app: cadastro cria perfil e carteira por trigger, projeto cria seu workflow por trigger, ledger recusa UPDATE/DELETE por trigger, saldo é projeção do ledger. Regra garantida pelo banco não depende de alguém lembrar de cumpri-la. RLS habilitado em todas as tabelas sem nenhuma política permissiva por padrão, e privilégios revogados de `anon` — nada neste produto é público.

---

### 07/08/2026 · 15:04 — Autenticação com Supabase Auth e todos os textos de UI centralizados
**Commit:** `75ca51b`

Textos de interface em um único arquivo (`lib/i18n/pt-BR.ts`) desde o começo, incluindo a tradução das mensagens de erro do Supabase para pt-BR — o usuário nunca vê erro em inglês. O callback de confirmação aceita os dois formatos de template do Supabase (`code` e `token_hash`) e **recusa redirect para fora do site**, que é a porta clássica de ataque de redirecionamento aberto.

---

### 07/08/2026 · 15:15 — Canvas salva por "sujeira" do grafo, não por timer cego
**Commit:** `6cc1b02`

Só mudanças que realmente alteram o grafo marcam o projeto como sujo — assim, **abrir** um projeto não dispara salvamento. O autosave roda 1,2s depois de parar de editar, com flush ao trocar de aba, e o UPDATE usa concorrência otimista por `version`. O grafo é validado com Zod nas duas direções (browser → server action e `jsonb` → app), porque o banco guarda `jsonb` e só o Zod garante que aquilo tem o formato que o React Flow espera.

---

### 07/08/2026 · 16:06 — `database.types.ts` passa a ser gerado do banco real, nunca escrito à mão
**Commit:** `aa597b1`

O arquivo escrito à mão batia coluna a coluna com o banco, mas **não trazia as chaves estrangeiras** — ou seja, estava certo e incompleto ao mesmo tempo, que é o pior tipo de erro para confiar. Regra que ficou: depois de aplicar migration, regerar. No mesmo commit, uma migration revoga `EXECUTE` das funções de gatilho para `public`/`anon`/`authenticated`: o Supabase as publicava como endpoints `/rest/v1/rpc`, sinalizado pelos advisors. O Postgres só checa `EXECUTE` na criação do gatilho, então os gatilhos continuam disparando normalmente.

---

### 07/08/2026 · 16:25 — O viewport faz parte do grafo salvo; Fase 0 declarada concluída
**Commit:** `03f2304`

O `CLAUDE.md` define o grafo como *nodes + edges + viewport*. Como a Fase 0 ainda não tem blocos, mover o canvas era a única forma de sujar o grafo — sem isso, o salvamento nunca era exercitado de verdade. Mudança programática (o `fitView` ao carregar) não conta como sujeira: o React Flow passa event nulo nesses casos. No mesmo commit, controles e minimapa passaram a seguir a paleta escura, e uma migration criou índices de cobertura nas 5 chaves estrangeiras que não tinham — sem eles, apagar um asset ou um workflow forçava varredura sequencial na tabela filha.

---

## Especificação do character sheet

> As três decisões abaixo fecharam a especificação v1 do character sheet, registradas na seção 8 de [`character-sheet.md`](./character-sheet.md). Não têm horário de commit porque nasceram de conversa, não de código.

### 07/08/2026 — Quarto estado `confirmado` para os campos do DNA visual ✅ aprovado
**Especificação:** [`character-sheet.md`](./character-sheet.md) §3

Originalmente eram três estados (`observado`, `inferido`, `vazio`). O quarto resolve uma ambiguidade real: quando o Jorge confirma um campo `inferido`, ele não pode virar `observado` — ninguém observou, o Jorge decidiu. E o que é digitado à mão também merece estado próprio. A regra que sai disso: **só `observado` e `confirmado` entram no prompt**; `inferido` e `vazio` são omitidos por completo, porque omissão honesta é melhor que chute.

---

### 07/08/2026 — Traje canônico: biquíni/sunga, com moldura de reference sheet e fallback automático ✅ decidido
**Especificação:** [`character-sheet.md`](./character-sheet.md) §5.22 e regra de compilação nº 10

O traje canônico padrão é biquíni (feminino) ou sunga (masculino), sempre descalço, porque a geração canônica precisa mostrar silhueta e proporção do corpo. Para não esbarrar em política de conteúdo, o prompt **nunca fala do corpo pela nudez**: abre com a linguagem técnica padrão da indústria — *professional full-body character reference sheet, neutral studio background* — que os modelos reconhecem como finalidade legítima. Se ainda assim o modelo recusar ou degradar o resultado, o sistema refaz **uma única vez** com compressão esportiva opaca, registra o fallback no histórico e mostra na interface. Sem surpresa silenciosa: o usuário sempre sabe qual traje foi usado.

---

### 07/08/2026 — Proporções corporais (busto/cintura/quadril) mantidas como bloco opcional ✅ mantidas
**Especificação:** [`character-sheet.md`](./character-sheet.md) §5.17

Ficam dentro de `corpo`, com listas fechadas próprias. Vazias, são simplesmente omitidas do prompt — o modelo decide livremente. Preenchidas, travam a silhueta entre gerações, que é justamente o problema que o character sheet existe para resolver. Opcional resolve os dois casos sem forçar ninguém a preencher.

---

## Documentação e operação

### 07/08/2026 — Taxa atual: 1 Spark = 1 centavo de BRL (`CENTS_PER_SPARK = 1`)

O preço de negócio — margem sobre o custo real das APIs — será definido na fase de monetização, quando o produto abrir a terceiros. Invariante inalterada: a contabilidade em centavos inteiros é a fonte da verdade; Sparks é apenas exibição.

---

### 07/08/2026 — A coluna do character sheet é `entities.sheet`, não `payload`

A especificação do character sheet dizia `payload`; a migration aplicada criou `sheet`. Vale o banco: **o documento se ajusta à realidade do schema, não o contrário**. A seção 2 do `character-sheet.md` foi corrigida. Nenhuma mudança de schema — mudar o nome da coluna para acompanhar o documento seria migration sem benefício algum.

---

### 07/08/2026 — Versionamento de entidades permanece como especificação, sem implementação no banco

O modelo está definido (snapshots completos, coluna de versão ativa, acesso por `@handle@vN`, reaproveitamento dos IDs de imagens não alteradas), mas a implementação fica para a fase do character sheet (Fase 2). Isso é escopo previsto de propósito — a seção 9 de [`character-sheet.md`](./character-sheet.md) já colocava a mecânica de versionamento fora do escopo daquele documento. O schema atual tem apenas `entities.version integer`.

---

### 07/08/2026 — A branch de trabalho e de deploy é `master`

O `CLAUDE.md` dizia `main`, mas a branch que existe — local e no remoto — é `master`. Toda a documentação passa a dizer `master`, pelo mesmo princípio da entrada sobre `entities.sheet`: o documento acompanha a realidade.

> **Pendência levantada e resolvida no mesmo dia.** A dúvida era se a *Production Branch* da Vercel apontava para `main` ou `master`. ✅ **Verificado: já estava em `master`** — o deploy do commit `b8ac866` saiu como `target: production` a partir de `githubCommitRef: master`, com estado `READY`. Nada a ajustar no painel.

---

### 07/08/2026 — Documentação estruturada em `docs/`; `CLAUDE.md` vira índice + invariantes

O `CLAUDE.md` acumulava produto, arquitetura, modelo de dados, roadmap e operação no mesmo arquivo — e ele é lido inteiro em toda sessão do Claude Code. Separando: cada assunto ganha um arquivo que pode crescer sem inflar o contexto de todas as sessões, e o `CLAUDE.md` guarda só o que precisa estar diante do Claude Code sempre — invariantes, glossário, convenções e o índice de para onde ir. Nada foi descartado na separação: o conteúdo foi movido, não deletado.

---

### 07/08/2026 — Critério de acesso a modelos de IA: direto na fonte por padrão, agregador quando há fricção real
**Detalhe:** [`arquitetura.md`](./arquitetura.md) §3, Decisão 2

**API direta** quando o desenvolvedor do modelo oferece conta de desenvolvedor viável (Google, OpenAI, Anthropic, ElevenLabs, xAI). **Agregador de infraestrutura (fal.ai)** quando o acesso direto tem fricção real — caso de Kling e Seedance, que exigiriam contas de desenvolvedor chinesas e pacotes de créditos.

Agregadores são aceitáveis porque chamam os mesmos modelos oficiais. O princípio "pegar direto na fonte" veta **revendedores de camada de produto** (ex.: Higgsfield), que empacotam modelos com margem e limitações próprias — nunca vetou infraestrutura.

---

## Versionamento de entidades

> Especificação completa: [`versionamento-entidades.md`](./versionamento-entidades.md). As três primeiras entradas são as decisões D1, D2 e D3 da seção 2 daquele documento.

### 07/08/2026 — Especificação do versionamento de entidades fechada (v1)
**Documento:** [`versionamento-entidades.md`](./versionamento-entidades.md)

O `character-sheet.md` fechou **o quê** se guarda numa personagem; faltava fechar **como esse conteúdo evolui no tempo**. A especificação separa identidade, retratos congelados e rascunho vivo, e define a tabela `entity_versions`, o ponteiro de versão ativa, as quatro travas de banco e as regras de resolução do `@`. Fecha uma pendência que estava aberta desde a estruturação da documentação, quando o versionamento constava como "definido na especificação, implementação pendente".

---

### 07/08/2026 — D1: versão nasce de intenção, não de clique

Só o botão explícito "Salvar como nova versão" cria versão. Sem versionamento automático a cada edição: o histórico é o diário de evolução da personagem, não um log de teclas. Versionar cada tecla encheria o histórico de ruído e tornaria inútil justamente a pergunta que ele existe para responder — "o que mudou da v1 para a v2?".

---

### 07/08/2026 — D2: o rascunho pode gerar imagem, com honestidade

Gerações a partir do rascunho são permitidas — essencial para testar a personagem antes de existir uma v1 —, mas ficam marcadas no histórico como `origem: rascunho — não reproduzível` (`generations.sheet_source = 'draft'`). Menções `@` em outros nodes resolvem **sempre** para versão congelada, nunca para o rascunho, porque o rascunho muda debaixo dos pés e destruiria a reprodutibilidade. Entidade sem nenhuma versão salva não pode ser mencionada — a interface orienta: "salve a v1 primeiro".

---

### 07/08/2026 — D3: versões têm cadeado no banco

Nenhuma versão pode ser editada ou apagada — trava por trigger no Postgres, no mesmo espírito do ledger financeiro ("trava no banco, não no código"). O máximo permitido é arquivar a entidade inteira. Regra garantida por trigger não depende de o código lembrar de cumpri-la, e vale inclusive para a service role.

---

### 07/08/2026 — As travas de versões e imagens seguem o padrão do ledger

O cadeado protege contra reescrita de história, **não contra o direito de apagar a própria conta (LGPD)**. Os triggers de DELETE em `entity_versions` e `entity_images` liberam a operação quando a linha correspondente em `auth.users` já não existe — sinal inequívoco de cascata legítima de exclusão de conta. Mesmo precedente da `reject_ledger_delete` (migration `20260807140400_ledger.sql`).

Sem essa exceção, apagar uma conta se tornaria impossível: a cascata `auth.users → entities → entity_versions` e `auth.users → assets → entity_images` abortaria a transação inteira. A especificação dizia "incondicionalmente" e foi corrigida (seções 4.1 e 4.3) para descrever a regra real.

Consequência técnica: a `entity_versions` carrega a coluna `user_id`, desnormalizada como já acontece na `entity_images`. Sem ela o trigger não distingue os dois casos — quando a cascata chega na versão, a linha da `entities` já foi removida e não pode mais ser consultada.

---

### 07/08/2026 — Migration de versionamento aplicada e verificada (7/7)
**Migration:** `20260807170000_entity_versions.sql`

Aplicada pelo Jorge e verificada com um roteiro de teste que exercita cada trava: numeração sequencial pelo banco, UPDATE e DELETE de versão bloqueados, imagem citada por versão protegida, imagem só do rascunho ainda deletável, e a FK composta recusando um ponteiro cruzado entre entidades. Sete de sete.

**Duas descobertas de ambiente que valem mais que a migration em si**, porque vão se repetir em toda migration futura:

1. **O `db push` só funciona com a connection string do *Session pooler* (IPv4).** A *Direct connection* do painel é IPv6 e falha nesta rede. Registrado na seção de comandos do `CLAUDE.md` e na nota de ambiente do [`arquitetura.md`](./arquitetura.md).
2. **O SQL Editor do painel não mantém transação nem tabela temporária entre statements** (erro `42P01`). Roteiros de verificação passam a ser escritos como **bloco `DO` único que termina em `raise exception` proposital** — a exceção é o relatório e é também o que desfaz os dados de teste. Esse formato roda igual no painel e no psql.

| Pendência | Responsável | Origem |
|---|---|---|
| Remover a coluna obsoleta `entities.version` numa migration futura — hoje só tem `COMMENT` de deprecação, e nenhum código a lê | próxima sessão de banco | entrada de 07/08/2026 (versionamento) |
| Definir a margem sobre o custo real (preço de negócio dos Sparks) | Jorge, na fase de monetização | Fase 4 do roadmap |

---

## Tela do character sheet

> As quatro decisões de UX abaixo estão registradas na seção 1 de [`tela-character-sheet.md`](./tela-character-sheet.md). Foram tomadas em 07/08/2026 e implementadas em 08/08/2026.

### 07/08/2026 — U1: cartão no canvas, editor em overlay ✅ aprovado

O node da personagem mostra só um cartão compacto — retrato, nome, `@handle`, selo da versão ativa e o pontinho de rascunho sujo. A edição acontece num overlay de quase tela cheia. Vinte e cinco campos dentro de um retângulo de node seriam ilegíveis no canvas e transformariam cada personagem num obstáculo visual ao fluxo, que é justamente o que o canvas existe para mostrar.

---

### 07/08/2026 — U2: criação guiada, edição livre ✅ aprovado

A primeira vez é um fluxo em passos; depois de criada, a personagem abre direto no editor com abas. Quem cria a primeira personagem não sabe ainda o que é DNA visual, padrão variável ou narrativa — o wizard ensina a estrutura enquanto preenche. Quem já criou cinco não quer ser guiado de novo.

**Como ficou na implementação:** a personagem é criada de verdade ao fim do passo 1, e os passos seguintes editam o rascunho pelo mesmo store e mesmo autosave do editor. Isso faz o wizard reaproveitar as abas do editor em vez de criar um segundo conjunto de formulários que poderia divergir delas — e significa que fechar o wizard no meio não perde nada: sobra uma personagem em rascunho, que é um estado legítimo previsto na seção 7 da spec.

---

### 07/08/2026 — U3: amarelos confirmados um a um ✅ aprovado

Sem botão "confirmar todos". Contador visível no cabeçalho e navegação de um clique entre os campos pendentes. Um botão de confirmar tudo transformaria a honestidade do sistema em burocracia a ser dispensada com um clique — e o estado `confirmado` passaria a significar "o Jorge clicou em algo", não "o Jorge olhou". Revisar oito campos leva segundos; o que importa é que cada um passou pelos olhos de alguém.

---

### 07/08/2026 — U4: seletores simples na v1, com uma exceção visual ✅ aprovado

Listas fechadas como seletores bem escritos; tom de pele como amostras de cor clicáveis desde já. Cor é a única coisa da ficha que texto descreve mal — "morena-clara" não significa a mesma coisa para duas pessoas, e uma amostra significa. Pickers ilustrados de rosto, cabelo e corpo ficam para evolução futura e **não mudam nada na estrutura de dados**: o valor gravado é sempre a chave da opção, nunca o hex.

---

### 08/08/2026 — Personagem é global do usuário, não do projeto (`project_id` nulo)

**Decisão de produto.** Um influencer de IA é um **ativo reusável**; um projeto é uma **bancada de trabalho**. A mesma Julia pode aparecer no canvas de qualquer projeto, e o handle já é único por usuário — o que confirma essa leitura no próprio schema. Prender a personagem a um projeto obrigaria a duplicá-la para usá-la em outro, e duplicata é exatamente o que destrói consistência de personagem.

Consequência na interface: o Arsenal lista as personagens do usuário, e tirar o cartão do canvas **não apaga a personagem** — ela continua no Arsenal, pronta para voltar.

---

### 08/08/2026 — Salvar versão é função no Postgres, não rota de API

**Detalhe:** migration `20260807190000_save_entity_version.sql`

Salvar uma versão são duas escritas que precisam ser uma: o INSERT do retrato congelado e o UPDATE do ponteiro de versão ativa. O cliente do Supabase não abre transação, então uma rota de API faria duas idas ao servidor — e uma falha entre elas deixaria ou uma versão órfã, ou (pior) o `@julia` apontando para o retrato errado. Transação de verdade em Node exigiria conexão Postgres direta, com connection string no servidor: mais superfície de risco do que a tela merece.

A função é `security invoker`, então o RLS continua mandando, e tira o retrato do próprio `entities.sheet` — versão é a fotografia do rascunho, então o rascunho é a única coisa que ela pode fotografar. Mesmo espírito das demais travas: **no banco, não no app**.

Três recusas com código próprio, para a tela poder explicar cada caso em vez de dizer "erro": `CT001` rascunho idêntico à versão ativa, `CT002` personagem arquivada, `CT003` personagem inexistente para quem chamou.

---

### 08/08/2026 — "A tela é o manual" vira princípio permanente de produto
**Detalhe:** [`produto.md`](./produto.md) §3

Toda funcionalidade nasce com tooltips, avisos e mensagens de erro explicativas. **Se um recurso precisa de manual externo para ser usado, o defeito é do recurso.** O princípio nasceu observando o que já tinha sido construído: os selos de estado com tooltip próprio, o botão desabilitado que diz *"nada mudou desde a v1"* em vez de ficar mudo, e os códigos `CT001`–`CT003` que dão mensagem por situação. Esses três são os exemplos fundadores.

Consequência para quem implementa: controle novo sem tooltip, estado novo sem explicação e erro novo sem mensagem própria são trabalho **incompleto**, não trabalho a polir depois.

---

### 08/08/2026 — Chaves das opções do dicionário são imutáveis

O `dictionary.ts` carrega um aviso permanente no topo. A chave gravada no sheet (`morena_clara`, `arqueadas_suaves`…) é citada por toda versão congelada que a usar, e versão não pode ser reescrita — nem pela service role. Renomear uma chave quebraria esses retratos para sempre: a versão antiga passaria a apontar para uma opção que não existe mais.

Para mudar o texto que o usuário lê, muda-se **só o rótulo PT**. Acrescentar opção é sempre seguro; remover, não. Chaves vieram do exemplo da seção 7 do [`character-sheet.md`](./character-sheet.md), e as demais foram derivadas do rótulo PT em snake_case.

---

### 08/08/2026 — Silhueta para gênero andrógino: as duas listas, agrupadas

A seção 5.16 do [`character-sheet.md`](./character-sheet.md) define lista feminina e masculina, e não diz nada sobre andrógino. Em vez de escolher uma pelo usuário, a tela mostra as duas sob subtítulos próprios. As frases fixas em inglês são genuinamente diferentes (`slim, slender build` não é `lean build`), então nenhuma lista contém a outra — e escolher uma seria chute embutido no código.

---

### 08/08/2026 — Pendências registradas da tela do character sheet

| Pendência | Quando | Origem |
|---|---|---|
| **Tour de primeira vez** — apresentação guiada do estúdio para quem entra pela primeira vez, no espírito de "a tela é o manual" | Fase 1 madura, quando o fluxo completo existir e houver o que apresentar | decidido em 08/08/2026 |
| **Testes automatizados de navegador (Playwright)** — hoje toda verificação é manual, com roteiro escrito a cada etapa | quando a base crescer o bastante para o teste manual ficar caro ou pouco confiável | decidido em 08/08/2026 |
| Motor de extração por foto — a UX já está especificada e o passo 2 do wizard já existe marcado "em breve" | próxima sessão | seção 7 de [`tela-character-sheet.md`](./tela-character-sheet.md) |
| Geração assistida das imagens canônicas (turnaround e folha de expressões) | sessão seguinte | seção 9 de [`tela-character-sheet.md`](./tela-character-sheet.md) |
| Diff visual entre versões ("o que mudou da v1 para a v2?") — trivial de calcular, já que os snapshots são completos | melhoria futura | seção 6 de [`versionamento-entidades.md`](./versionamento-entidades.md) |

---

### 08/08/2026 — Estado da pausa: tela do character sheet concluída

**Commits:** `bb179d7` (dicionário, cartão, editor) · `c538fb7` (selos, amarelos, versões) · `7d70a42` (wizard, imagens canônicas, docs)

Ponto de parada com a tela inteira entregue, em três etapas, cada uma verificada no navegador pelo Jorge antes do commit — não só compilada.

**Entregue e provado em uso real:**

- Dicionário das listas fechadas como fonte única para a tela (PT) e para o futuro compilador (EN), com as chaves declaradas imutáveis
- Cartão no canvas com selo da versão ativa e indicador de rascunho sujo; Arsenal listando as personagens
- Editor em overlay com as três camadas em abas e autosave do rascunho
- Selos de estado por campo e revisão dos inferidos um a um, com contador e navegação de um clique
- Versões: salvar (atômico, `save_entity_version`), ver congelada em somente-leitura, ativar antiga e carregar no rascunho
- Wizard de criação de ponta a ponta pelo caminho manual
- Imagens canônicas por upload, com a diferença provada entre remover imagem citada por versão (preservada, com aviso) e imagem só do rascunho (deletada de vez)

**Próximo passo combinado:** o **motor de extração por foto** — o passo 2 do wizard, hoje marcado "em breve". A UX já está especificada na seção 7 de [`tela-character-sheet.md`](./tela-character-sheet.md) e o lugar dele no fluxo já existe, então o motor encaixa sem retrabalho de tela. Ele é o que finalmente produz campos `inferido` de verdade: até aqui o fluxo dos amarelos só pôde ser exercitado marcando um campo à mão no banco.

**Estado do repositório na pausa:** árvore limpa, `master` sincronizada com o remoto, 12 migrations aplicadas e verificadas, `database.types.ts` regerado do banco.

---

## Motor de extração e infraestrutura de IA

> As seis decisões abaixo estão registradas na seção 2 de [`motor-extracao.md`](./motor-extracao.md). Foram tomadas e implementadas em 08/08/2026.

### 08/08/2026 — E1: multi-fornecedor desde o berço, Anthropic primeiro ✅ aprovado

Catálogo de fornecedores (Anthropic, OpenAI, Google, xAI) e seus modelos **no banco**, em `ai_providers` e `ai_models`. Só a Anthropic nasce configurada; as demais ficam visíveis porém apagadas no seletor até terem chave — o usuário vê o caminho adiante em vez de uma lista curta e inexplicada.

**Por quê no banco e não em `config/models.json`, como dizia a Decisão 6 da arquitetura.** Porque este catálogo é exatamente o que o futuro painel super admin vai gerenciar, e painel administrativo não edita arquivo do repositório. Preço de modelo passa a mudar por SQL, sem deploy. O princípio "data-driven, nunca hardcoded" continua o mesmo; só o lugar do dado mudou, e mudou para onde ele pode ser editado sem release. A Decisão 6 foi corrigida no documento.

A coluna `capabilities text[]` é o que faz uma tabela só servir o produto inteiro: `{extraction}` hoje, `{image_gen}` e `{video_gen}` quando a geração chegar.

---

### 08/08/2026 — E2: extração debita Sparks e registra o custo real ✅ aprovado

Preço fixo em Sparks por extração, lido do catálogo, debitado no ledger **apenas no sucesso**. Cada extração grava tokens consumidos e custo real calculado — a matéria-prima da calibração de preço e do futuro dashboard.

Preço inicial semeado: **Sonnet 10 ⚡** (o chute educado da spec, mantido de propósito), Opus 30 ⚡, Haiku 4 ⚡. A conta grossa diz que 10 ⚡ está na fronteira do custo real de uma foto no Sonnet — e é exatamente por isso que a tabela `extractions` existe: para o preço deixar de ser chute em uma dúzia de extrações.

**Dois juízes da escolha de `effort: "medium"` no adaptador** (em vez do `high` que é o padrão da API): `real_cost_cents` diz se ficou barato, e a **taxa de inferidos** diz se ficou bom. Um `effort` baixo demais aparece como excesso de amarelos antes de aparecer na conta.

---

### 08/08/2026 — E3: amarelo com motivo ✅ aprovado

Todo campo `inferido` carrega uma frase curta do porquê da dúvida ("luz amarelada, cor dos olhos incerta"), no tooltip do selo durante a revisão. Campo novo e opcional `motivo` no envelope, compatível com todo sheet gravado antes dele.

O motivo é **apagado quando o campo é confirmado**: ele descrevia uma hesitação que deixou de existir, e um campo confirmado explicando por que já foi incerto é ruído.

Consequência de tela que não estava prevista: durante a revisão, o selo amarelo era **substituído** pelos botões Confirmar/Editar — ou seja, o tooltip com o motivo não apareceria justo no momento em que ele importa. O selo passou a conviver com as ações, em vez de dar lugar a elas.

---

### 08/08/2026 — E4: duas portas, uma regra ✅ aprovado

Extração disponível no passo 2 do wizard e no botão da aba DNA do editor, servidos pelo **mesmo componente**: duas cópias dessa tela divergiriam, e a segunda a divergir seria a que esquece de dizer o custo.

A regra inegociável: extração preenche **apenas campos `vazio`**. `observado`, `inferido`, `confirmado` e o gênero são preservados e contados no resumo. É isso que torna seguro rodar o motor duas vezes, e seguro apertar o botão numa personagem já meio preenchida — nada que você decidiu é desfeito por uma máquina.

Para as marcas (tatuagens, piercings, pintas), "só o que está vazio" só pode significar uma coisa: **lista que já tem item fica intocada**. Não existe vaga por item para estar vazia, e mesclar numa lista que o usuário curou seria exatamente a sobrescrita que a regra proíbe.

---

### 08/08/2026 — E5: chave em variável de ambiente, catálogo no banco ✅ aprovado

O banco guarda o catálogo, inclusive **o nome da variável** que contém a chave (`ai_providers.env_var_name`). A chave secreta vive fora do banco, e "configurado" é calculado no servidor pela existência da variável, viajando para o navegador como **booleano**.

A trava não é disciplina, é compilação: `lib/providers/keys.ts` — único lugar do código que lê uma chave — importa `server-only`. **Provado nesta sessão:** um componente de tela importando esse arquivo derruba o build com `'server-only' cannot be imported from a Client Component module`.

Efeito colateral bom: como o débito no ledger virou função no banco (abaixo), esta feature inteira **não precisa da service role**.

---

### 08/08/2026 — E6: duas fontes, um motor ✅ aprovado

A extração aceita foto **ou** texto colado (JSON ou descrição vinda de outra plataforma ou de outra IA). O pipeline é idêntico: mapear para as chaves das listas fechadas, marcar estados com motivo, validar contra o dicionário, preencher só vazios. Importar um character sheet de outra ferramenta é colar o texto. Preço igual nas duas fontes na v1.

---

### 08/08/2026 — Registrar e cobrar uma extração é função no Postgres

**Detalhe:** migration `20260808184059_ai_catalog_and_extractions.sql`

Mesmo precedente do `save_entity_version`: gravar a linha em `extractions` e inserir o débito no ledger são duas escritas que precisam ser uma. Se o débito passa e o registro falha, cobramos sem prova do que foi pago.

Duas propriedades que a função ganha por ser `security definer` e por ler o catálogo:

1. **O preço não é parâmetro.** A função recebe o id do modelo e busca `ai_models.extraction_sparks` — quem pudesse dizer o preço poderia dizer zero.
2. **Não precisamos da service role.** A função valida a posse da personagem contra `auth.uid()` e é a única coisa que escreve no ledger, então nenhuma chave de administrador precisa existir no código desta feature.

Três recusas com código próprio: `EX001` saldo insuficiente, `EX002` personagem não é do chamador, `EX003` modelo não habilitado para extração.

Adicionada também `ledger_transactions.extraction_id`, espelhando o `generation_id` que já existia: sem ela, um débito e sua extração nunca poderiam ser reconciliados, e o dashboard futuro não responderia "o que cobramos por esta análise?".

---

### 08/08/2026 — A ordem das operações do motor é a especificação de segurança dele

Cada passo existe para impedir um jeito específico de estar errado, e a ordem é a parte que importa:

1. **saldo antes da chamada** — ninguém ouve "saldo insuficiente" depois de já termos gasto dinheiro em nome dele
2. **foto registrada antes da chamada** — uma extração que falhou ainda responde "o que ela tentou ler?"
3. **validação antes de tocar o sheet** — vocabulário inventado nunca chega ao rascunho
4. **cobrança e registro na mesma transação** — extração paga é sempre extração registrada
5. **sheet devolvido de qualquer jeito** — o autosave do rascunho é a rede de segurança, então uma extração paga nunca se perde num write que falhou

O rascunho é lido do banco, não enviado pelo navegador — mesmo motivo pelo qual uma versão é fotografada do rascunho gravado. Por isso a tela dá flush no autosave antes de chamar o motor.

---

### 08/08/2026 — Verificação por sabotagem virou o método de teste do motor

Antes de qualquer chamada real, o pipeline foi exercitado com uma resposta de modelo deliberadamente inválida: chave inexistente no dicionário, altura fora da faixa, confiança baixa com motivo, confiança alta, marca sem conteúdo e marca válida. Cada regra respondeu como devia — inventado e fora de faixa viraram campo vazio, baixa virou `inferido` com motivo, alta virou `observado`, marca vazia foi descartada.

O que isso comprou: as regras de honestidade do sistema foram provadas **antes** de existir tela e antes de gastar um centavo de API. Testar o caminho feliz prova que funciona; testar o caminho sabotado prova que **as travas** funcionam — e são as travas que fazem este produto valer algo.

---

### 08/08/2026 — Pendências e roadmap registrados do motor de extração

| Pendência | Quando | Origem |
|---|---|---|
| **Painel super admin** — gerenciamento de fornecedores e chaves de IA, usuários ativos, métricas SaaS (MRR etc.). Exigência já cumprida: `ai_providers`, `ai_models` e `extractions` nasceram sendo fonte de leitura dele | fase de monetização / operação | seção 2 de [`motor-extracao.md`](./motor-extracao.md) |
| ~~Calibrar o preço em Sparks do Sonnet~~ — ✅ **decidido em 08/08/2026: 20 ⚡**, com os dados reais. Ver a entrada de calibração abaixo | feito | decisão E2 |
| **Reavaliar o preço do Haiku** — custa 4 ¢ e cobra 4 ⚡, margem zero, com acerto comparável ao do Opus na mesma entrada | quando houver volume | calibração de 08/08/2026 |
| **Faxina de fotos de extrações falhas** — a referência de uma extração que falhou é guardada de propósito (é a prova do que o motor leu), mas nada as remove depois | quando o volume justificar | sessão de 08/08/2026 |
| **Chaves trazidas pelo usuário**, com armazenamento criptografado — a estrutura já recebe | quando houver terceiros | decisão E5 |
| **Extração de múltiplas fotos combinadas** — a v1 é uma foto | refinamento futuro | seção 6 de [`motor-extracao.md`](./motor-extracao.md) |
| **Adaptadores de OpenAI, Google e xAI** — e, junto de cada um, conferir o identificador do modelo na documentação oficial: os semeados para esses três estão marcados no SQL como **não verificados** | quando houver chave | decisão E1 |
| **Compra de Sparks de verdade** | fase de monetização | seção 6 de [`motor-extracao.md`](./motor-extracao.md) |

---

### 08/08/2026 — O contrato com o modelo é o prompt, não um JSON Schema estrito

**Medido contra a API real, não suposto.** A primeira versão do adaptador travava a resposta com o *structured outputs* da Anthropic. A API recusou com 400, e a recusa foi estreitada hipótese por hipótese:

| O que foi tentado | Resposta da API |
|---|---|
| `anyOf: [{enum}, {null}]` por campo | *"too many parameters with union types (29 … limit: 16)"* |
| `enum` contendo `null`, sem nenhuma união | *"the compiled grammar is too large"* |
| strings puras, sem enum nenhum | ainda *"too large"* |
| busca binária no número de campos | 15 campos passam, 20 falham |

Vinte e seis campos não cabem nesse recurso, em forma nenhuma. Então a rigidez ficou onde a spec sempre disse que a regra mora (§4.3): a validação Zod contra o dicionário. Isso não é perda — o schema só tornava a violação *rara*; o Zod é o que a torna **impossível de gravar**. O adaptador passou a extrair o JSON entre a primeira `{` e a última `}`, para uma cerca de código ou uma frase de preâmbulo não custarem a análise inteira.

**Efeito colateral que quase passou batido:** sem schema, o modelo leu os pontos das nossas chaves (`olhos.cor`) como caminho e devolveu `{"olhos": {"cor": …}}` — prestativo e errado. As chaves do fio viraram `olhos_cor`; o ponto não sobrevive à fronteira, o id do campo continua com ele.

Registro para quem for escrever o próximo adaptador: a interface entrega **o contrato em prosa**, e cada fornecedor traduz para o que suportar. A validação que de fato garante o vocabulário está acima da camada de adaptadores, então nenhum fornecedor precisa ser confiável para o sistema ser honesto.

---

### 08/08/2026 — Erro de provedor sem o corpo da resposta é bug, não simplificação

O adaptador transformava toda falha da API em `"the provider returned 400"` e **descartava o corpo** — que era a única coisa que dizia *por quê*. Custou uma rodada inteira de diagnóstico às cegas.

Regra que fica: erro de provedor carrega a frase que o provedor escreveu, verbatim. `ProviderError` ganhou o campo `detail`; em desenvolvimento ele vai para o terminal, e sempre vai para `extractions.error_message`. Nunca contém credencial — é o corpo da **resposta**, nunca o do pedido.

Uma mensagem que nós mesmos escrevemos só consegue repetir o que já supúnhamos.

---

### 08/08/2026 — Retentativa não sobe a foto de novo

Durante a falha acima, cada tentativa subiu uma cópia nova da mesma foto ao Storage. O painel passou a lembrar o caminho do upload enquanto o arquivo escolhido não muda: retentar custa uma chamada de API e mais nada.

A foto de uma extração **falha** continua guardada de propósito — ela é a prova do que o motor tentou ler. Limpeza de referências antigas é faxina periódica, não trabalho do caminho de erro.

---

### 08/08/2026 — Primeira medição de custo real: 10 ⚡ está abaixo do custo

Caminho feliz verificado contra a API real, nas duas fontes, com o código de produção:

| Fonte | Placar | Tokens (in/out) | Custo real |
|---|---|---|---|
| Texto colado (JSON de outra plataforma) | 13 observados · 1 inferido · 9 vazios · 3 marcas | 2.764 / 1.689 | **19 centavos** |
| Foto (gradiente sintético, sem rosto) | 0 · 0 · 23 vazios | 2.572 / 824 | **12 centavos** |

Duas coisas que esses números provam além do custo. O comprimento do cabelo voltou **inferido** com o motivo *"o termo 'long' não ancora o comprimento exato no corpo"* — a decisão E3 funcionando exatamente como escrita. E a foto sem rosto devolveu **tudo vazio**: o motor não inventou nada onde não havia o que ver, que é a regra 4 do prompt valendo na prática.

O custo, porém, contradiz o chute: cobramos 10 ⚡ = 10 centavos e gastamos 19. O gasto é dominado pela **saída** (1.689 tokens ≈ 14 dos 19 centavos), porque a resposta tem 26 chaves e o `effort: medium` ainda pensa antes. Decisão de preço é do Jorge; os caminhos são subir o preço do Sonnet, baixar o `effort` e medir de novo, ou aceitar o prejuízo enquanto é só desenvolvimento.

> Nota de leitura: `real_cost_cents` usa o preço de tabela do Sonnet (US$ 3/15). Até 31/08/2026 vale o promocional (US$ 2/10), então a fatura real é ~2/3 do registrado — o registro erra para cima de propósito.

---

### 08/08/2026 — Preço calibrado: Sonnet a 20 ⚡, `effort` medium mantido ✅ decidido
**Migration:** `20260809005226_calibrate_extraction_price.sql`

Decisão do Jorge com os dados na mão, substituindo o chute educado de 10 ⚡ da especificação. Os custos reais medidos:

| Modelo | Tokens (in/out) | Custo real | Preço |
|---|---|---|---|
| Sonnet, texto colado | 2.764 / 1.689 | 19 ¢ | **20 ⚡** |
| Sonnet, foto | 2.572 / 824 | 12 ¢ | **20 ⚡** |
| Opus, texto colado | 2.724 / 1.130 | 24 ¢ | 30 ⚡ |
| Haiku, texto colado | 2.097 / 1.021 | 4 ¢ | 4 ⚡ |

Vinte deixa margem no preço de tabela da Anthropic e margem folgada no promocional que vale até 31/08/2026 — ou seja, a virada de preço não obriga a mexer de novo.

**`effort` fica em medium**, e não cai para low, porque a **taxa de inferidos é qualidade do produto**, não linha de custo. Uma análise mais barata que hesita mais só transfere o trabalho para quem revisa os amarelos.

**Tratamento do seed.** O valor vivo é 20; o seed de `20260808184059` continua dizendo 10, porque é história do que foi aplicado. A calibração virou **migration própria** para que um reset futuro reproduza a decisão em vez de regredir ao chute. Regra que fica: preço de modelo muda por migration, não por UPDATE avulso no painel.

**Dado registrado para a próxima calibração:** o Haiku custa 4 ¢ e é cobrado 4 ⚡ — margem zero. E na mesma entrada ele acertou tanto quanto o Opus (7 observados contra 6). Vale reavaliar preço e posição dele quando houver volume.

---

### 08/08/2026 — Dois bugs achados pelo Jorge no teste de navegador

**O parser lia só o primeiro bloco de texto da resposta.** Extração com Opus falhava, e a evidência foi o `error_message` recém-instrumentado: gravou *"Desculpe — aqui está a ficha:"*. O modelo tinha respondido — em **dois blocos de texto**, um de preâmbulo e outro com o JSON. O `.find()` pegava o primeiro, não achava chave nenhuma e reportava o pedido de desculpas do modelo como se fosse o erro.

Agora todos os blocos de texto são concatenados antes da varredura de chaves: custa nada e não tem como estar errado, seja qual for a forma que chegar. Verificado contra a API real — Opus devolve `thinking` + `text`, Haiku embrulha em cerca ```json, e os dois passam. O prompt também ficou mais literal ("o primeiro caractere é `{` e o último é `}`").

**Mensagem de erro passou a dizer a causa técnica.** Em vez do início da prosa do modelo, o `error_message` agora traz `stop_reason`, quantidade de blocos de texto e tamanho — com um trecho curto ao final como evidência, não como diagnóstico. A pergunta "por que falhou?" tem que ser respondida pela linha do banco, sozinha.

**Elegibilidade de fornecedor tem duas condições e duas explicações.** Com a `OPENAI_API_KEY` no ambiente, a OpenAI acenderia no seletor sem existir adaptador. A regra já exigia chave **e** adaptador, mas o rótulo mentiria: diria "configure a chave" para quem acabou de configurá-la. Agora o status é `ready` / `missing_key` / `no_adapter`, e um fornecedor sem adaptador aparece como **"(em breve)"**. A derivação mora em `lib/providers/registry.ts`, junto do registro que responde metade da pergunta — e onde pode ser exercitada sem precisar de sessão.

Princípio que sai daqui: **modelo no catálogo ou funciona, ou não fica selecionável.** Opus e Haiku foram validados com chamada real antes deste commit.

---

### 08/08/2026 — Registrados para a conversa da geração canônica (a próxima)

**Folha única vs. vistas separadas.** Oferecer as duas formas de gerar as imagens canônicas: por vista (um slot de cada vez, trocável individualmente) e folha única em grade, no estilo do character sheet do Magnific, numa geração só. Não são excludentes — o desenho fino é assunto daquela conversa. A coluna de imagens canônicas já existe com os seis slots e o upload manual, então as duas formas encaixam sem retrabalho de tela.

**Prévia do prompt compilado.** O compilador das 10 regras da seção 6 de [`character-sheet.md`](./character-sheet.md) nasce naquela conversa, e com ele o painel "Prompt compilado (prévia)" no editor: o JSON em inglês visível ao vivo. Visível sempre, editável nunca como texto no nível do DNA — edição de prompt acontece nos nodes de geração, preservando as listas fechadas. O dicionário PT↔EN já está pronto e é a fonte única dessa tradução; o motor de extração acabou de provar que ele serve as duas pontas sem divergir.

---

### 09/08/2026 — Compilador de prompt e geração das imagens canônicas (G1–G4)

**G1 — A folha nasce do DNA compilado, texto puro. ✅ APROVADO.** Nenhuma foto de referência na v1 da geração canônica. Três motivos: é o padrão do fluxo profissional inspecionado (texto → rosto-base → tudo referencia); prova que o DNA funciona, porque folha errada é campo errado, visível e corrigível; e evita clonagem de rosto de pessoa real — a mesma ética que fez a extração recusar identificação. Foto-referência opcional fica registrada para estudo futuro, com cuidados próprios.

**G2 — Modelo padrão: Google Nano Banana Pro. ✅ APROVADO.** Evidência da inspeção: é o modelo escolhido em todos os geradores de um fluxo profissional de consistência. Slugs e preços conferidos na documentação oficial no dia da implementação, não de memória — e a documentação tinha mudado em três pontos relevantes: o slug é `gemini-3-pro-image` (sem `-preview`), a API virou `POST /v1beta/interactions` (não mais `generateContent` com `responseModalities`), e **nenhum modelo de imagem tem free tier**, o que torna billing obrigatório.

**G3 — Folha única vertical como padrão; vistas sob demanda. ✅ APROVADO.** A folha ganha slot próprio, em destaque no topo da coluna, e vira a referência universal. As seis vistas continuam existindo, geradas sob demanda **com a folha anexada como referência de imagem**. Sem folha, o botão da vista fica desabilitado com o motivo — a regra é enforçada também no servidor, não só na tela.

**G4 — Síncrono agora, assíncrono quando precisar. ✅ APROVADO.** Uma imagem 2K levou 23–27s na validação real, dentro do `maxDuration` de 60. É esse número que dirá quando o assíncrono virar necessidade; ele estreia na conversa de Storyboard + Vídeos, onde é inevitável.

---

**O compilador é função pura, e isso obrigou uma decisão sobre os campos livres.** `lib/prompt/compile.ts` não faz rede, não lê relógio, não sorteia: o mesmo sheet produz o mesmo prompt hoje e daqui a um ano. Mas os campos livres estão em português e precisam chegar em inglês, e uma função pura não pode ir buscar tradução.

Solução: **tradução no salvamento, com cache no próprio envelope** (`detalhes_en`, `descricao_en`, `regra_en`). O autosave grava, uma chamada barata ao Haiku traduz o que falta, e o compilador só lê. Custo interno de fração de centavo por edição, **não cobrado em Sparks** — entra na margem das gerações.

A regra que sustenta o cache cabe numa frase: **mudou o português, morre a tradução.** Ela mora em `syncTranslationCache()`, chamada pelo `updateSheet` da store — por onde toda edição passa. A alternativa seria espalhar a invalidação por cinco editores diferentes, e o quinto esqueceria.

**A ação de tradução não escreve no banco, de propósito.** O rascunho tem um escritor só (`saveCharacterDraft`, movido pelo autosave). Um segundo escritor disputaria com a digitação do usuário o direito à última palavra. Ela devolve o que traduziu, a store aplica, o autosave seguinte persiste — e o ciclo fecha sozinho, porque cache cheio não tem nada pendente.

**A prévia "Prompt compilado" carrega o placar do que ficou de fora.** Não é decoração: um prompt que não se pode auditar é um prompt em que se precisa confiar, e o sistema de estados existe justamente para isso não ser necessário. O placar conta inferidos, vazios, campos livres aguardando tradução — e avisa quando há conteúdo em notas gerais, que nunca entra em prompt de imagem.

**Notas gerais ficam fora do prompt (D6).** A regra 7 do §6 e a §3.3 listam os campos livres como `detalhes`, `descricao` de marcas e `restricoes`; notas gerais não aparecem em nenhuma das duas. É caderno de anotações — e o campo diz isso antes de ser escrito, não depois.

**`record_generation` é gêmea da `record_extraction`.** Preço lido de `ai_models.image_sparks` e nunca do parâmetro, carteira travada com `for update`, débito atômico só no sucesso, `GN001`–`GN003` para a tela dizer cada caso em português. O que já existia e significava a mesma coisa **não foi duplicado**: `cost_real_cents` ficou, e `error` virou `error_message` em vez de ganhar um irmão — duas colunas para uma ideia é como uma consulta acaba perdendo metade das falhas.

**A ordem das escritas erra a favor do usuário.** Storage → asset → vínculo → cobrança → rascunho. Um processo morto entre o vínculo e a cobrança deixa uma imagem de graça, não uma ausência paga. E cobrança que falha derruba a imagem junto: ninguém fica com algo que acabou de ser informado que não podia ter.

**Preço calibrado contra a realidade, não contra a tabela.** Regra da casa: custo real em centavos × 1,35, arredondado para múltiplo de 5. A validação real mediu **74 centavos** por imagem 2K — Nano Banana Pro ficou em 100 ⚡. O cálculo de `real_cost_cents` deixou de somar os tokens de saída por cima do preço por imagem (inflava ~12%): o número gravado agora é conferível linha a linha com a fatura do Google, que é o que o torna útil para calibrar. Tokens de pensamento (~1 centavo em 20) ficam de fora, e isso está escrito no código.

**Dependência nova aprovada: `@google/genai`.** O SDK oficial cobre a Interactions API desde a 2.3.0, então valeu o padrão da casa — SDK, não `fetch` cru, mesma razão do `@anthropic-ai/sdk`. Bônus: os tipos do pacote são a documentação mais confiável dos formatos.

**Validado com geração real antes da entrega** — folha completa e vista de perfil usando a folha como referência. Sem recusa: a moldura de reference sheet do §5.22 passou de primeira com o traje de banho, e o fallback não precisou disparar. E a honestidade dos estados apareceu na imagem: os olhos saíram **castanhos**, não verdes, porque `verde` estava `inferido` e não entrou no prompt. A regra 2 visível a olho nu.

**Pendências de refinamento registradas** (a avaliar com mais gerações reais): a tatuagem foi desenhada no quadril em vez do pulso esquerdo — infidelidade do modelo, com o efeito colateral favorável de ficar *consistente* entre imagens por causa da âncora; e as células de expressão da folha saíram quase idênticas, porque quem enumera expressões é o slot dedicado. Detalhes na seção 6 de [`geracao-canonica.md`](./geracao-canonica.md).

---
### 09/08/2026 — Achado do teste de navegador: estilo visual está solto

A Etapa C passou nos oito itens do roteiro, e a folha da personagem principal do Jorge trouxe o achado mais útil do dia: **saiu com aspecto de desenho, não de foto.**

A causa é nossa e é identificável: **o prompt canônico não ancora estilo em lugar nenhum.** A moldura do §5.22 abre com `professional full-body character reference sheet`, e "character reference sheet" é vocabulário que boa parte dos modelos associa a *character design* ilustrado. A interpretação do modelo é legítima — só não é a que queremos. Na validação contra a API a folha saiu fotográfica, o que prova que hoje isso é **sorte do modelo, não decisão do sistema**.

Por que isso é maior do que um ajuste de prompt: **estilo é a terceira coisa que precisa ser tão determinística quanto identidade e traje.** O produto inteiro existe para que a personagem continue sendo a mesma pessoa entre gerações; uma folha ilustrada com vistas fotográficas quebra isso tão completamente quanto trocar a cor dos olhos. E o mecanismo que resolve já existe e está provado — lista fechada com frase fixa em inglês, exatamente como os outros 25 campos.

Fica para a tarefa seguinte decidir **onde** o estilo mora: campo da Camada 2 (default do sheet, sobrescrevível por node, que é a hipótese natural) ou constante da geração canônica. As duas opções têm consequência sobre o que uma versão congelada guarda, então a decisão vale uma conversa curta em vez de um commit apressado.

Registrado na seção 6 de [`geracao-canonica.md`](./geracao-canonica.md), junto das outras duas pendências de refinamento.

---
### 09/08/2026 — Estilo de renderização como lista fechada (regra de compilação 11)

**Âncora que varia de estilo é âncora ruim.** Achado do Jorge na primeira geração real da personagem principal: a folha completa saiu com aspecto de desenho.

A causa era nossa e era uma **ausência**. O prompt canônico ancorava identidade e traje e não dizia nada sobre **meio**. Pior: a própria moldura do §5.22 abre com `character reference sheet`, vocabulário que boa parte dos modelos lê como *character design* ilustrado. A leitura do modelo era legítima — ela só não era nossa para deixar por conta dele. Na validação contra a API a folha tinha saído fotográfica, o que só provava que aquilo era **sorte do modelo, não decisão do sistema**.

**Camada 2, não constante da geração canônica. ✅ DECIDIDO.** O argumento do Jorge, e ele fecha: estilo é identidade, então pertence ao sheet e congela nas versões como tudo mais. Uma constante da canônica consertaria só a folha e deixaria toda geração futura do canvas na sorte do modelo. A exceção pontual é sobrescrita de node — a hierarquia que a Camada 2 já tem, e que a regra 11 delimita: o node escolhe **qual** estilo, nunca deixa a geração **sem** estilo.

**Sete opções**, cada uma com frase fixa em inglês, como os outros 25 campos. `editorial_moda` entrou porque o produto é moda e lifestyle para Instagram/TikTok/Shopee, e editorial é registro real, distinto do fotorrealista puro. Lista completa na §5.26 de [`character-sheet.md`](./character-sheet.md).

**Reforço espelhado, e é o detalhe que vale.** Cada opção carrega a sua própria frase de fechamento — não só as fotográficas. Uma folha anime que sai fotográfica é exatamente o mesmo bug, espelhado; reforçar um lado só consertaria metade do problema.

**Sem migration.** Campo ausente lê como `fotorrealista`, por default de leitura no schema (`prefault`). Nenhuma versão congelada é tocada — elas apenas **leem** assim, que é o que já eram na prática em toda geração que saiu certa. Três camadas com papéis distintos e sem sobreposição: o Zod cobre a chave ausente, o compilador cobre valor nulo ou chave desconhecida, e a interface não oferece "não definido" neste campo.

**Posição no prompt.** Primeiro item do bloco de cena no caso geral. Na geração canônica, **antes da moldura** — nomear o meio *antes* das palavras que sugerem um é o que transforma o meio de suposição do modelo em decisão nossa. Verificado nos quatro casos: sheet antigo sem a chave, prompt canônico da folha, estilo anime numa vista, e valor nulo por corrupção.

---

### 09/08/2026 — Convenção: artefatos de validação ficam no D:

Imagens de teste, scripts descartáveis e harnesses vão para `D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\` — fora do repositório, então nunca entram em commit por acidente. **Nunca no `%TEMP%` do C:**, que é pequeno e é limpo sem aviso.

A convenção nasceu com prova: as duas imagens da validação da API do Google — a folha e a vista de perfil que fundamentaram três decisões deste ciclo — já não existiam no temp poucas horas depois. Registrada nas convenções de código do `CLAUDE.md`.

---

### 09/08/2026 — Refinamentos de UX do canvas registrados (ciclo curto após a Etapa C)

Pedido do Jorge ao aprovar a Etapa A dos nodes de geração. São refinamentos de **uso**, não de mecânica: nenhum deles muda contrato, schema ou regra de compilação, e por isso cabem num ciclo curto de polimento depois que a linha de produção estiver completa — em vez de disputarem espaço com as referências e o encadeamento.

| Refinamento | O que resolve |
|---|---|
| **Personagens recolhíveis** — tirar o cartão do canvas para o Arsenal e trazer de volta, com transição | Hoje remover o cartão é um delete que parece perda, ainda que a personagem continue no Arsenal. Recolher e re-adicionar diz a verdade que a decisão de 08/08/2026 já tomou: a personagem é ativo do usuário, o canvas é bancada |
| **Seletor de estilo: "da personagem" é rótulo, não valor** | O seletor mostra `Da personagem · Fotorrealista` **dentro da opção**, misturando de onde vem com o que é. A origem pertence ao rótulo do campo; o valor exibido deve ser só o estilo |
| **Lightbox no node Resultado** — duplo clique ou ícone abre a imagem ampliada, com zoom | Uma imagem 2K dentro de um node de 256px não pode ser conferida. Hoje a única saída é baixar o arquivo para olhar |
| **Retrato da personagem no Arsenal** — miniatura da folha completa como avatar, no lugar das iniciais | As iniciais são um marcador de posição desde a Fase 2; a folha existe e é literalmente o rosto da personagem |

> O registro completo do ciclo dos nodes de geração — decisões N1–N5, a quitação da dívida do `prompt_compiled` e os registros de futuro — entra ao final da Etapa C, junto das demais atualizações de documentação, conforme o plano aprovado.

---

### 09/08/2026 — Filtro de conteúdo é probabilístico por modelo, e reformular é caminho legítimo

**Achado do Jorge nos testes exploratórios da Etapa B**, com validação dos dois lados: a **mesma** configuração recusada pelo Nano Banana 2 passou **de primeira** no Nano Banana Pro; e o próprio NB2 passou na segunda tentativa com a frase reformulada (*"vestindo seu biquíni novo"*).

Três coisas ficam registradas:

1. **O filtro não é uma regra, é uma probabilidade — e ela varia por modelo.** O NB2 tem filtro mais rígido que o Pro. Isso não é bug de nenhum dos dois, e não é algo que o nosso prompt possa "consertar": é política do provedor aplicada a cada chamada. Consequência de produto: **trocar de modelo é uma resposta válida a uma recusa**, e o seletor já está do lado do botão.
2. **Reformular a cena é caminho legítimo, não gambiarra.** A mesma intenção dita com outras palavras passou. Por isso a mensagem de recusa agora diz exatamente isso — *"Ajuste a descrição da cena e tente de novo"* — em vez de deixar o usuário achando que bateu num muro.
3. **Recusa nunca cobra.** Provado nos dados, não no código: as duas linhas de `generations` com `status = 'failed'` daquela rodada têm `sparks_charged = 0`. É a constraint `generations_failed_is_free` valendo na prática.

**Junto disso, o Nano Banana 2 foi validado contra a API real** — o segundo modelo de imagem do catálogo a rodar de verdade. Vale o princípio da casa: modelo no catálogo ou funciona, ou não fica selecionável.

---

### 09/08/2026 — Recusa de política estava chegando à tela disfarçada de falha de rede

**Bug, com recibo.** A linha gravada dizia:

```
the provider could not be reached: 400 Image generation blocked
due to safety violations. Please modify your input and retry.
```

A frase do Google está perfeita; **o prefixo é nosso e está errado**. `"could not be reached"` é o ramo de fallback do adaptador, o que significa que `error instanceof ApiError` deu falso — o SDK nem sempre embrulha na classe que esperávamos. Como a checagem de recusa morava **dentro** daquele ramo, uma recusa de conteúdo virou "erro do provedor", e a tela mandou o usuário olhar a conexão quando o conserto era trocar uma palavra da cena.

A correção é ler **o que o provedor escreveu**, não a classe em que veio embrulhado. A Decisão 7 da arquitetura chama recusa de erro **esperado**; erro esperado precisa ser reconhecível.

Regra que fica, gêmea da de 08/08/2026 sobre descartar o corpo da resposta: **classificação de erro se faz pela mensagem do provedor, nunca só pelo tipo do objeto.**

---

### 09/08/2026 — O autosave do canvas podia correr contra si mesmo

**Bug achado pelo Jorge:** "Falha ao salvar / Tentar de novo" logo depois de uma geração bem-sucedida. Nada tinha se perdido — o grafo no banco estava completo, e "Tentar de novo" sempre funcionava —, mas a tela dizia algo alarmante e falso sobre um projeto que estava inteiro.

A causa é uma corrida que a concorrência otimista não cobria. O `version` protege contra **outra aba**; não protegia contra **um segundo salvamento da mesma aba**:

1. o salvamento A parte com a versão 41 e demora (banco remoto, logo depois de uma geração que acabou de usar a conexão)
2. uma edição chega, o canvas fica sujo de novo
3. 1,2s depois o salvamento B parte — e lê **41**, porque A ainda não voltou para atualizar
4. A volta, a linha vira 42
5. B volta e não casa com nada → conflito → "Falha ao salvar"

**Correção: salvamentos são serializados.** Se um já está em voo, o próximo é enfileirado e roda depois, com a versão que o primeiro produziu. A trava é de módulo e não de `ref` porque `useSaveWorkflow` é chamado em dois componentes — o autosave e o botão de tentar de novo —, e um guarda por instância não é guarda nenhum.

Efeito colateral bom: **conflito volta a significar o que sempre devia** — outra aba editando de verdade —, e por isso ganhou mensagem própria, que manda recarregar em vez de tentar de novo.

**E a mensagem deixou de ser genérica.** *"Falha ao salvar o projeto — suas imagens e créditos estão seguros."* A imagem já está no Storage e o débito já está no ledger muito antes de o canvas ser salvo; quem lê o aviso precisa das duas informações na mesma frase.

---

### 09/08/2026 — Cláusulas fixas de fidelidade nas referências (e a expectativa honesta)

**Achado do Jorge:** um biquíni anexado como produto voltou com **uma alça vermelha e outra azul**. O modelo não ignorou a referência — tratou-a como *inspiração*. Nomear a imagem não é insistir nela.

Cada tipo de referência passa a carregar uma **cláusula fixa em inglês**, no mesmo espírito das frases fixas do dicionário: produto exige *same colors, pattern, materials and details, without alteration*; roupa exige ser vestida exatamente como mostrada; cenário e pose têm as suas. **`Outro` não tem cláusula** — sobre uma imagem que ninguém rotulou não há propriedade que se possa honestamente exigir.

E a mesma lógica vale para a referência que mais importa: sempre que há `@` com folha, entra a cláusula de identidade — *"keep the exact same face and features as the character reference sheet"*. Um modelo que recebe um rosto produz de bom grado um rosto **parecido**, e "parecido" é exatamente o que este produto existe para recusar.

> **Expectativa honesta, escrita no código para ninguém ter que redescobrir:** reforço **eleva a taxa de acerto, não garante 100%**. Nenhum prompt torna um modelo de imagem determinístico. O que a cláusula compra é que o erro fique mais raro — e que, quando acontecer, a instrução violada esteja visível no `prompt_compiled` guardado.

**Observação de amostra única, registrada como dado e não como conclusão:** neste caso o **NB2 saiu mais fiel à referência que o Pro**. É uma geração de cada, sem controle de variáveis — não sustenta nenhuma recomendação de modelo. Fica anotado para a calibração futura, junto do que `real_cost_cents` já vem acumulando.

---

### 09/08/2026 — Pendência de produto: gerações saindo como grade ou par de fotos

Observado nos testes da Etapa B: alguns resultados vêm como **duas fotos numa imagem só**, ou como uma pequena grade, em vez de uma única foto.

**A investigar antes de decidir qualquer coisa:** se vem do nosso prompt compilado ou do modelo. Hipótese inicial, anotada como ponto de partida e não como diagnóstico — as receitas da geração canônica dizem explicitamente *"A single full-body view"*, e **o prompt de canvas não diz nada equivalente**: nada nele pede uma foto só. Um modelo preenchendo um quadro 9:16 com uma colagem é comportamento plausível diante desse silêncio.

Se a causa for nossa, a pergunta seguinte é de produto, não de correção: **oferecemos o controle** ("1 foto" vs "ensaio")? Um par de fotos pode ser exatamente o que um criativo de social commerce quer. Fica para avaliar depois da Etapa C.

---

### 09/08/2026 — Consistência de personagem depende da qualidade da âncora, não só do DNA

**Achado do Jorge no fechamento da Etapa B**, investigando um desvio de cabelo que parecia bug e não era. A `@luna` estava na v3, e a folha completa congelada naquela versão ainda era **a folha com aspecto de desenho** — a que nasceu antes da regra 11. Toda geração de canvas ancorava naquela imagem.

O sistema estava funcionando exatamente como escrito: a folha é a âncora universal, cada vista referencia a âncora, e uma âncora ilustrada puxa o resultado para o lado dela. **Âncora ruim produz consistência ruim com fidelidade perfeita ao que foi pedido** — que é o pior tipo de erro para diagnosticar, porque nada está quebrado.

Higiene feita pelo Jorge: folha fotorrealista gerada, sheet limpo, **v4 salva**, regeneração conferida.

**O que isso vira em produto, e é a parte que importa:**

> **A folha fotorrealista congelada é pré-requisito de consistência, não um passo opcional do fluxo.**

Hoje a interface já sugere o caminho (*gerar folha → conferir → salvar v1*), mas sugerir não basta: uma personagem pode ser mencionada com uma folha antiga, ou com folha nenhuma, e nos dois casos o resultado decepciona sem explicar por quê. **O onboarding futuro deve conduzir a isso** — e a interface deve saber dizer, na hora da menção, quando a âncora que vai ser usada é velha ou ausente. O aviso de "esta versão não tem folha completa" já existe; falta o caso mais traiçoeiro, que é a folha existir e ser ruim.

Registrado para o ciclo de refinamentos de UX do canvas, junto dos quatro itens já anotados.

---

### 09/08/2026 — Todo texto no sheet é prompt, inclusive o que você escreveu para testar

O desvio de cabelo tinha uma segunda causa, e ela é mais geral que a primeira: sobraram **detalhes de teste** no sheet — *"reflexos dourados"*, escrito um dia para exercitar o campo livre. O compilador fez o que existe para fazer: obedeceu literalmente, gerou a personagem com reflexos dourados, e ninguém tinha pedido aquilo naquele dia.

**Não é bug de nada.** É a consequência exata do desenho: campo `observado` ou `confirmado` **entra**, sempre, em toda geração, para sempre — e congela na versão. A honestidade do sistema corta para os dois lados.

Duas coisas ficam registradas:

1. **Sheet não é rascunho de experimentos.** Texto de teste em campo livre não é inerte: ele é prompt, e vai continuar sendo prompt em todas as gerações e em todas as versões que o copiarem. A prévia "Prompt compilado" existe justamente para isso ser visível antes de virar imagem — e neste caso ela mostrava, bastava olhar.
2. **Modificador de cor é amplificado.** O texto dizia que os reflexos eram *"bem sutis"*; a imagem trouxe reflexos evidentes. É vício conhecido de modelos de imagem com modificadores de cor: o adjetivo de intensidade é a primeira coisa que se perde, o substantivo de cor é a última. Consequência prática para quem escreve campo livre: **descrever pouco tem mais chance de sair certo do que descrever com ressalvas** — "sutil" não é um freio que o modelo respeite.

---

## Nodes de geração no canvas

> As cinco decisões abaixo estão registradas na seção 2 de [`nodes-geracao.md`](./nodes-geracao.md). Foram tomadas e implementadas em 09/08/2026, em três etapas, cada uma verificada no navegador pelo Jorge antes do commit.

### 09/08/2026 — N1: conectores no node, não node de referência ✅ aprovado

**Decisão do Jorge, e melhor que a proposta original.** A proposta que estava na mesa era um *node de referência* separado, ligado ao gerador por um fio. O Jorge desenhou outra coisa a partir da inspeção do fluxo profissional do Magnific: **conectores visíveis na borda do próprio bloco**, e o clique já abre a ação certa — nada de peça intermediária.

Por que é melhor: uma referência não é um passo do fluxo, é uma **propriedade da geração**. Como node separado, cada imagem anexada custaria um retângulo e um fio no canvas, e três referências transformariam um bloco em uma teia — justamente o ruído que o canvas existe para evitar. Como faixa de miniaturas dentro do bloco, o que ele está olhando fica onde ele está.

O fio continua existindo para o caso em que ele significa alguma coisa: **Resultado → bloco de geração**, que é encadeamento de verdade (a saída de um é a entrada do outro), e não mera posse.

---

### 09/08/2026 — N2: `@` só resolve personagem congelada ✅ aprovado

Digitar `@` abre o seletor das personagens **com versão salva**; `@luna` é a versão ativa, `@luna@v2` é a específica, rascunho nunca — regra herdada do versionamento (D2). Mencionar anexa automaticamente o DNA compilado, a folha completa como referência de imagem e as restrições.

**A resolução acontece no servidor, e isso não é detalhe de implementação.** O navegador manda a frase que o usuário escreveu; qual retrato congelado aquela frase nomeia é decisão que só o servidor toma. Um cliente que pudesse escolher a versão poderia escolher uma não congelada — e aí a reprodutibilidade, que é o produto inteiro, viraria uma promessa que depende do navegador se comportar.

**Uma personagem por geração na v1.** Consistência dupla é problema próprio; meio resolvido pareceria funcionalidade até o dia em que não parecesse. Duas menções distintas são recusadas com mensagem clara.

---

### 09/08/2026 — N3: formatos por canal ✅ aprovado

Presets nomeados por intenção — "Stories · 9:16" —, mapeados às proporções que a API realmente aceita, **com o número real sempre visível**. Alvo sem suporte exato cai na proporção suportada mais próxima, comparada por forma e não por texto (comparar "4:5" com "5:4" como string acharia um vizinho a um quarto de volta de distância).

Conferido na documentação oficial no dia da implementação: **os seis presets mapeiam exato no Nano Banana Pro**, inclusive o 4:5 que a especificação previa que talvez precisasse de aproximação. O mecanismo de aproximação nasceu construído e sem uso — que é a ordem certa: ele é a garantia para o primeiro modelo que chegar com lista menor.

Os presets vivem em `config/format-presets.json` — a Decisão 6 da arquitetura finalmente materializada, no momento em que teve o primeiro consumidor.

---

### 09/08/2026 — N4: produto anexado direto ✅ aprovado

O modelo vê a foto real do produto; nada de descrever o produto em texto na v1. Fidelidade máxima pelo caminho mais curto. O botão "extrair descrição do produto" fica registrado como reforço opcional futuro, para quando a consistência pedir.

---

### 09/08/2026 — N5: uma imagem por clique, síncrono ✅ aprovado

O padrão provado na geração canônica. Quantidade x3/x5, listas e lote chegam com o assíncrono, na conversa de Storyboard + Vídeos. Uma imagem 2K leva de 20 a 40 segundos e cabe no `maxDuration` de 60 — é esse número que dirá quando o assíncrono virar necessidade.

---

### 09/08/2026 — A dívida do `prompt_compiled` está quitada

Estava registrada desde a geração canônica: o texto compilado era gravado, mas o **estilo** não estava na estrutura, e não havia estrutura nenhuma para referências. A pergunta "com que estilo e com quais referências esta imagem nasceu?" só se respondia lendo um parágrafo em inglês e adivinhando.

Agora `prompt_compiled.structure` guarda, por campo: `estilo` (chave, frase, reforço e **de onde veio** — node, personagem ou padrão), `personagem` (handle, versão, id da versão congelada, id da folha), `identidade`, `ancora`, `traje_canonico`, `cena_padrao`, `cena_usuario` (**pt e en lado a lado**), `referencias` (ordem, tipo, origem, instrução pt e en, diretiva e cláusula de fidelidade), `restricoes` e `regra_diretor`.

E a quitação não é o campo existir — é **alguém ler**. O botão "Ver prompt" no node Resultado mostra tudo isso em português, a partir da linha guardada. Nada é recompilado: recompilar responderia quem a personagem é *hoje*, que é exatamente a pergunta que guardar o prompt existe para evitar.

**Junto disso, `record_generation` passou a receber a origem no canvas** — `prompt_user_pt`, `project_id` e `node_id`. As colunas existiam desde a Fase 0, desenhadas para este momento, e estavam nulas porque a única função que escreve na tabela não tinha como recebê-las. O `workflow_id` é **derivado do projeto** dentro da função, e não aceito: um projeto tem exatamente um workflow, então quem pudesse nomear os dois só poderia introduzir a chance de eles discordarem.

---

### 09/08/2026 — Registros de futuro dos nodes de geração

| Registro | Por que fica para depois |
|---|---|
| **Nodes de texto reutilizável, list, assistant e router** (o mini-modal do Magnific) | Conversa própria: são blocos de *composição*, não de geração, e mudam o desenho do canvas |
| **Categorias de biblioteca na galeria** (Stock, Style, Camera, Effects) | A v1 da galeria é o histórico do usuário com filtro e busca. Categorias curadas são catálogo, e catálogo é produto próprio |
| **`@` para objetos, cenários e roupas** | Hoje `@` é personagem. A tabela `entities` já tem `kind` para os outros; falta a ficha de cada um — um produto não se descreve com formato de rosto |
| **Multi-personagem numa geração** | Consistência dupla é problema próprio (ver N2) |
| **Extração de descrição de produto** | Reforço opcional do N4, quando a consistência pedir |
| **Quantidade > 1, listas e lote** | Chegam com o assíncrono, em Storyboard + Vídeos |
| **Edição pós-geração** (upscale, remover fundo) | Arsenal futuro |


### 09/08/2026 — Dois bugs achados rodando o roteiro da Etapa C

Nenhum dos dois aparece em lint, typecheck, build ou no harness. Os dois aparecem em quinze segundos de uso.

**1. O leitor de história tinha que ser tolerante, e eu escrevi que tinha e não fiz.** O painel "Ver prompt" abria dizendo *"Sem texto registrado"* — com novecentos caracteres de prompt na coluna. Duas causas somadas:

- o `text` e a `structure` eram validados como **um objeto só**, então uma estrutura irreconhecível derrubava o texto junto. A metade frágil não pode ficar com a metade sólida de refém;
- a estrutura era validada **estritamente**, e o campo `ancora` tinha mudado de frase para lista horas antes. Três gerações reais foram descartadas inteiras por causa de um campo — sendo que estilo, personagem, referências e cena estavam lá, legíveis.

A regra que fica: **um prompt guardado é o registro de uma geração que já aconteceu, e não pode ser reescrito — então quem lê é que se adapta ao que foi escrito.** O schema de leitura aceita as duas formas de `ancora`, tem default para todo campo que possa faltar, e nunca deixa a estrutura custar o texto.

**2. "Usar como referência" fazia tudo certo e parecia não fazer nada.** O bloco novo nascia num deslocamento fixo a partir do Resultado; quando já havia algo ali, nascia **embaixo** do que já estava. Os dados provavam que funcionou — bloco criado, aresta criada, referência anexada, tudo salvo — e a tela não mostrava nada. É o pior tipo de defeito, porque a reação natural do usuário é clicar de novo.

Agora a posição é procurada: desce até achar lugar livre. Vale para o node Resultado também, que tinha o mesmo risco com o seu escalonamento por irmãos.


## Roadmap — visões registradas

### 09/08/2026 — Editor básico de vídeo dentro do fluxo 📌 registrado

**Visão do Jorge.** Entra na conversa **Storyboard + Vídeos** (Fase 2.5), não em conversa própria: quem gera cena a cena precisa emendar, cortar e ordenar no mesmo lugar onde gerou — mandar o usuário para fora do estúdio para juntar cinco clipes quebra o fluxo que o canvas existe para manter.

Escopo a definir naquela conversa. O mínimo que a visão implica: ordenar clipes, cortar pontas, emendar, e provavelmente áudio por cima. O que **não** implica é virar editor de vídeo — a régua é a mesma do resto do produto, poder de profissional com simplicidade de leigo.

---

### 09/08/2026 — Creator TKS Labs como servidor MCP 📌 registrado

**Visão do Jorge, e é uma virada de categoria, não uma funcionalidade.** Expor as ações do sistema como **ferramentas MCP** para que agentes — Claude, Codex, o que vier — comandem a criação de personagens, gerações, roteiros e storyboards. O estúdio deixa de ser só uma tela onde uma pessoa clica e passa a ser também uma **API com intenção**, operável por quem não tem mãos.

Por que encaixa neste produto em particular: as ações já são o que teriam que ser expostas. `save_entity_version`, `record_extraction`, `record_generation` são funções com contrato, preço no catálogo e recusa nomeada; o compilador é puro; o `@` resolve no servidor. Um agente chamando essas ferramentas percorre exatamente os mesmos caminhos que a tela percorre, com as mesmas travas.

**Conversa futura, com especificação própria.** O que ela vai ter que decidir, anotado agora para não se perder:

- **Autenticação** — hoje tudo depende de `auth.uid()` e RLS. Agente não tem sessão de navegador; precisa de token com dono, e o dono precisa ser um usuário de verdade
- **Escopos** — ler catálogo, criar personagem, gerar imagem e gastar dinheiro são permissões diferentes, e um agente deveria poder ter as três primeiras sem a última
- **Limites** — e aqui o produto já tem a resposta pronta: **Sparks é o guarda-costas natural do gasto de agente.** Um agente com carteira limitada não pode fazer estrago ilimitado, e o ledger append-only já registra cada centavo com o que o produziu. A trava de gasto não precisa ser inventada; ela precisa ser apontada para o agente
- **O que não expor** — nem toda ação de tela deveria virar ferramenta; algumas existem porque um humano está olhando


## Polimento do canvas

### 09/08/2026 — Ciclo curto de polimento dos nodes de geração

Seis itens de **uso**, nenhum deles mudando contrato, schema ou regra de compilação — exceto o quinto, que é regra de prompt e por isso ganhou cobertura no harness.

**1. Recolher a personagem para o Arsenal.** Tirar o cartão do canvas nunca apagou nada — a personagem é ativo do usuário e o canvas é bancada (decisão de 08/08/2026). Mas a única forma de fazer isso era a tecla Delete, que **lê como destruição**. Agora há um "×" no cartão que diz para onde a personagem vai, e ela encolhe em vez de sumir. O "+" no Arsenal traz de volta.

**2. A origem do estilo é rótulo, não valor.** O seletor dizia `Da personagem · Fotorrealista` **dentro da opção**, pedindo a um controle só que respondesse duas perguntas — e fazendo o valor herdado parecer um estilo diferente do explícito de mesmo nome. Agora o rótulo diz `Estilo · da personagem` (ou `· neste bloco`, ou `· padrão`) e a opção diz `Fotorrealista`.

**3. Lightbox no Resultado.** Uma imagem 2K dentro de um node de 256px não pode ser julgada, e julgar é para o que ela foi gerada. Até aqui, olhar de verdade exigia baixar o arquivo e abrir fora — tirar o usuário do estúdio para fazer a única coisa que o estúdio existe para fazer. Duplo clique **e** um botão, porque duplo clique ninguém descobre sozinho.

**4. O retrato da personagem é a folha dela.** As iniciais eram marcador de posição desde a Fase 2. Quem tem folha aparece com ela, enquadrada pelo topo; quem não tem continua com iniciais — que não é placeholder de funcionalidade faltando, é a verdade: uma personagem sem folha não tem rosto para mostrar.

**5. Uma foto, uma pessoa.** Evidência acumulada do Jorge: a mesma configuração produziu **par de fotos** na piscina e **foto única** na praia. Nada no nosso prompt pedia uma imagem só — e uma folha de referência entre as entradas é convite ativo à grade, porque a folha **é** uma grade da mesma pessoa. Entra a cláusula quando há `@`, com o pronome que a própria ficha resolve, dita **antes do bloco de identidade**: que tipo de imagem é isto tem que estar decidido antes de o modelo decidir quantas pessoas cabem nela.

**6. Sair da referência tinha que ser tão óbvio quanto entrar.** Achado do Jorge no roteiro da Etapa C: não dava para cortar o fio. Duas causas, e as duas viraram correção.

   - **Remover só existia atrás do painel do editor** — era preciso abrir a miniatura para encontrar. Uma imagem que se anexa com um clique e só se remove depois de um desvio é uma imagem que fica anexada por acidente. Agora há "×" na própria miniatura.
   - **A aresta não dava feedback de seleção perceptível.** As cores já estavam certas; o que faltava era **peso**. Um traço de um pixel mudando de tom, no zoom em que se trabalha de verdade, não é feedback — selecionar um fio parecia selecionar nada, e por isso cortá-lo era indescobrível. Agora a aresta engrossa ao passar o mouse e engrossa mais quando selecionada, com cursor de clique na faixa de interação.

   E as duas metades ficaram simétricas: cortar o fio já removia a referência; remover a referência agora remove o fio. Sem isso o canvas desenharia uma conexão que não significa mais nada.


### 09/08/2026 — A maior amostra de recusas até agora, e o que ela desmente

Fechando o polimento, a validação do Jorge produziu nove gerações seguidas com a mesma personagem — a melhor amostra de filtro de conteúdo que este projeto já teve. Vale registrar porque **uma das hipóteses levantadas na hora não sobreviveu aos dados**.

| Cena | Referências anexadas | Resultado |
|---|---|---|
| piscina, entardecer | 1 | recusada |
| praia, anoitecendo | 1 | ✅ gerou |
| praia, anoitecendo **+ xícara de café** | 1 | recusada **6 vezes**, nos dois modelos |
| pijama, quarto, UGC | **2** | ✅ gerou |

**A hipótese era que referências de traje empilhadas na cadeia elevavam a recusa. Os dados dizem que não.** A contagem de referências é **constante** entre os sucessos e as recusas da praia, e a única geração com **duas** referências foi justamente uma das que passaram. O que a cadeia acumula não foi o que pesou.

O que os dados sustentam é mais simples e já era a decisão registrada: **o filtro é clima, não regra.** Duas cenas quase idênticas — piscina ao entardecer e praia ao anoitecer, ambas com uma referência — deram resultados opostos com minutos de diferença. E a vizinhança "praia + fim de tarde + traje de banho" se mostrou uma região de alta recusa para os **dois** modelos, o que reforça que trocar de modelo ajuda menos ali do que reformular.

**Três coisas confirmadas em uso real, e essas sim são nossas:**

1. **A classificação de recusa está certa.** Todas as seis linhas gravaram `the provider declined to draw this`, não mais `could not be reached` — a correção de 09/08/2026 valendo em dado de produção.
2. **A mensagem nova apareceu na tela** e disse o que fazer, em vez de mandar o usuário olhar a conexão.
3. **Recusa não cobrou, seis vezes seguidas.** `sparks_charged = 0` em todas.

**Método que fica:** quando uma hipótese sobre o filtro aparecer, ela é testável contra a própria tabela `generations` — cena, referências, modelo e resultado estão todos lá. Registrar a hipótese sem conferir seria transformar uma coincidência em regra do projeto.


### 09/08/2026 — Fechado: a recusa da praia era política do provedor, e só

O discriminador fechou a questão em uso real. Uma geração **através de um bloco encadeado**, com as referências vindas da cadeia, gerou normalmente e com o pijama fiel à referência — mesmo caminho de código, mesma personagem, mesmas mecânicas de referência. A cláusula de foto única também apareceu funcionando nas gerações novas.

Ou seja: **as seis recusas da praia não tinham nada de nosso.** Não eram o encadeamento, não eram as referências acumuladas, não era a cláusula nova. Era política de conteúdo do provedor, aplicada a uma vizinhança específica de cena.

Isso encerra a investigação e confirma, com a maior amostra que o projeto já teve, o que estava registrado desde a Etapa B: **o filtro é clima, não regra** — e o produto responde a ele com mensagem honesta, reformulação e troca de modelo, nunca com um erro genérico e nunca com cobrança.

---

### 09/08/2026 — Roadmap: conteúdo de moda praia e corpo vira requisito de plataforma no SaaS 📌 registrado

**Decisão do Jorge sobre onde esta questão pertence.** Hoje a recusa ocasional é um incômodo do fundador testando o próprio produto: ele reformula, troca de modelo, segue. Quando o Creator TKS Labs abrir a terceiros, isso deixa de ser incidente e vira **requisito de plataforma** — porque o público-alvo é social commerce de moda e lifestyle, e moda praia é categoria central de TikTok Shop e Shopee, não caso extremo.

Um vendedor de biquíni que recebe "recusado" três vezes não reformula: ele conclui que a ferramenta não serve para o produto dele. E terá razão, se a ferramenta não tiver nada a dizer além de "tente de novo".

Três direções, todas do Jorge, para a conversa daquele cenário:

- **Orientação na tela** — o produto sabe quais vizinhanças de cena recusam mais; deveria ajudar a escrever antes da recusa, não só explicar depois. É "a tela é o manual" aplicado a um comportamento que não é nosso mas é nosso problema
- **Escolha de provedor por tolerância de filtro** — o catálogo já é multi-fornecedor por capability, e a tolerância varia de modelo para modelo de forma mensurável. Falta a tolerância ser um **dado do catálogo**, calibrado como o preço foi, em vez de folclore
- **Retentativa assistida** — reformular funciona e está provado; hoje o usuário precisa saber disso e inventar a reformulação sozinho

**O que já está pronto para esse cenário, e não é pouco:** recusa não cobra (constraint), recusa tem classificação própria (`refused`) e mensagem própria, cada tentativa fica gravada em `generations` com cena, modelo e resultado — que é exatamente a matéria-prima para calibrar tolerância por modelo do mesmo jeito que `real_cost_cents` calibrou preço.

**Decisão fica para lá.** Construir orientação e retentativa assistida agora seria otimizar para um usuário que não existe, com base num volume que não temos — e o registro aqui existe para que, quando ele existir, ninguém precise redescobrir nem o problema nem as evidências.


## Refinamentos do canvas 2

> Ciclo curto de 10/08/2026, em cinco fatias verificadas uma a uma pelo Jorge no navegador antes de cada commit.

### 10/08/2026 — Controles criativos no node: a Camada 2 pedindo passagem

A regra 4 da seção 6 do character sheet existe desde o primeiro dia — *"Camada 2 obedece à hierarquia: input do node > default do sheet"* — e até hoje **nenhum node a exercia com um valor**. O estilo era a única sobrescrita real; todo o resto da Camada 2 só sabia ser suprimido, quando o usuário escrevia uma cena. Ou seja: a hierarquia estava escrita, implementada pela metade e invisível.

Agora o bloco Gerar Imagem tem **"Ajustes de cena · opcional"**, recolhido, com três seletores: **ângulo de câmera**, **iluminação** e **expressão**. Todos em **Auto** por padrão, e Auto significa literalmente o comportamento de antes — mesma compilação, mesmo texto, byte a byte.

**O que foi decidido, e por quê:**

- **Ângulo é lista nova (§5.27); iluminação e expressão são as listas do próprio sheet, reusadas.** Onde já havia vocabulário fechado, não se inventa vocabulário paralelo — duas listas de iluminação seriam duas verdades sobre a mesma coisa.
- **A lista de ângulo não é campo da ficha.** Uma personagem não tem ângulo canônico; um plano tem. Ela mora no dicionário pelas mesmas razões de todas as outras (frase fixa, chave imutável, cópia literal), e está documentada na §5 porque é lá que se procura lista fechada.
- **Ângulo derruba pose *e* enquadramento.** Os três são o mesmo eixo — onde a câmera está e quanto do corpo ela vê. A pose padrão carrega `standing, facing the camera`; sem essa regra, pedir "perfil" mandaria ao modelo duas ordens contrárias na mesma frase.
- **Ajuste não torna a cena dirigida.** Quem decide isso continua sendo o texto do prompt, e só ele. Prompt vazio + `@` + ângulo escolhido ainda é "padrões da personagem" — com um campo trocado, não com a regra invertida.
- **Chave desconhecida vira Auto inteiro.** Meio-aplicar seria a única saída de fato errada: silenciaria o padrão do sheet sem pôr nada no lugar.
- **"Auto" é palavra seca, e isso é diferente do seletor de estilo.** O estilo mostra o valor herdado porque estilo **sempre** entra (regra 11). Iluminação e expressão herdadas só entram em modo padrões — um rótulo dizendo "Auto (Golden hour)" mentiria toda vez que houvesse texto no prompt.
- **A regra 11 não foi tocada.** Estilo segue com seletor próprio e nunca fica ausente.

Tudo gravado por campo em `prompt_compiled.structure.ajustes_cena` e legível em português no "Ver prompt" — porque campo que ninguém lê é campo em que ninguém confia. Nove verificações novas no harness, incluindo a que mais importa: **tudo em Auto produz exatamente o texto de antes.**

---

### 10/08/2026 — Guias de alinhamento: grid é regra, guia é ajuda

Arrastar um bloco para perto de outro agora mostra linhas violetas nas bordas e centros que se alinham, com um ímã suave. É o padrão *helper-lines* do React Flow, adaptado à casa.

**Guia em vez de grid, deliberadamente.** Um grid decide por você onde tudo pode ficar; uma guia aparece quando você já estava quase acertando e some quando você não quer. A diferença aparece no canvas que já existe: os blocos têm alturas diferentes e crescem com o conteúdo, então uma grade fixa brigaria com o layout o tempo todo.

**Duas decisões de implementação que valem registro:**

- **O alcance do ímã é constante em pixels de tela, não em coordenadas do fluxo.** Um limiar fixo em unidades do canvas seria uma agulha impossível de acertar no zoom mínimo e uma armadilha da qual não se escapa no máximo. Dividir pelo zoom mantém a sensação idêntica em qualquer lugar — e foi conferido nos dois extremos.
- **O estado das guias não entra no store do canvas.** Guia é estado de vista de um arraste em curso, não parte do documento salvo. Fica no componente, onde também mora o zoom — e onde não há risco nenhum de tocar no gatilho de "não salvo". *(O arraste já marcava o projeto como sujo a cada quadro antes disso; nada mudou na persistência.)*

Node sem medida ainda não gera guia: melhor nenhuma linha do que uma linha desenhada a partir de um centro chutado. Multi-seleção também não — não há "um" bloco para alinhar.

---

### 10/08/2026 — Referência de estilo visual: a primeira sobre o *como*

Os cinco tipos de referência existentes respondiam à pergunta "**o quê**": este produto, esta roupa, este cenário, esta pose. O tipo novo responde "**como**" — pegue o clima desta imagem, não o conteúdo dela.

A cláusula fixa nomeia o que casar e proíbe o que copiar: *"Match the visual style, mood, color grading and lighting of reference image N — do not copy its subject or content"*. **A proibição é a metade que faz a coisa funcionar:** "use o estilo" sem ela degenera em "copie a imagem", que é exatamente o vício que as cláusulas de fidelidade de 09/08 nasceram para conter, agora aplicado ao caso inverso.

Validado com geração real: praia ao pôr do sol transferiu clima, grading e luz com pose e traje diferentes dos da referência — que é precisamente o comportamento pedido.

A expectativa honesta é a mesma das outras cláusulas, e continua escrita no código: **eleva a taxa de acerto, não garante.** Nenhum prompt torna um modelo de imagem determinístico.

---

### 10/08/2026 — Qualidade segue 2K fixo, e a razão mudou de dono

Estava registrado que 2K é fixo porque *"no modelo padrão, 1K e 2K custam o mesmo"*. Isso era verdade do Nano Banana Pro. Com a troca do padrão (abaixo), **deixou de ser**: no Nano Banana 2, 1K custa US$ 0,067 e 2K custa US$ 0,101.

A conclusão sobrevive, mas por outro caminho, e o caminho importa: **o preço que o usuário paga é por imagem, não por tamanho.** Gerar em 1K entregaria menos pelos mesmos 75 ⚡. A margem em 2K continua na régua da casa (≈56 centavos de custo real para 75 cobrados — os mesmos ~1,35× do Pro).

**Um seletor de qualidade só faz sentido no dia em que o tamanho mexer no preço em Sparks.** Enquanto não mexer, ele seria um controle que só sabe piorar. Fica registrado assim para ninguém reabrir a discussão com o argumento antigo, que agora está errado por um motivo que não é óbvio.

---

### 10/08/2026 — Modelo padrão passa a ser o Nano Banana 2

**Decisão do Jorge, e uma correção de fonte de evidência.** A decisão G2 escolheu o Nano Banana Pro a partir da **inspeção de um fluxo profissional alheio** — a melhor evidência disponível naquele dia, porque este produto ainda não tinha gerado uma única imagem. Depois de dezenas de gerações próprias, a evidência passou a ser nossa:

| Modelo | Preço | Custo real (2K) | Fidelidade na nossa amostra |
|---|---|---|---|
| Nano Banana Pro | 100 ⚡ | ~74c | referência |
| **Nano Banana 2** | **75 ⚡** | ~56c | igual ou melhor |

Um quarto mais barato por clique, com o Pro a **um clique de distância** no mesmo seletor para a geração que pedir. Nada foi aposentado: mudou qual vem pré-selecionado, não quais existem.

**Por migration, não pelo painel.** `is_default` é catálogo, e catálogo é o único lugar autorizado a decidir o que uma geração custa (invariante 11). Um padrão trocado à mão no dashboard seria uma decisão de produto morando em lugar nenhum — e um reset do banco restauraria o seed antigo em silêncio, com o preço voltando a subir sem ninguém perceber. As duas linhas mudam num comando só, para não existir instante com dois padrões nem com nenhum.

---

### 10/08/2026 — Uma recusa em "@luna sorrindo" 📌 dado, não tarefa

Durante a validação deste ciclo, o prompt mais inofensivo possível — **`@luna sorrindo`** — foi recusado por política do provedor. A retentativa, sem mudar nada, passou.

Não há nada a consertar, e é justamente por isso que fica registrado: é a **confirmação mais limpa** que este projeto já teve da doutrina de 09/08, *o filtro é clima, não regra*. Até aqui as recusas tinham vizinhança plausível (praia, fim de tarde, traje de banho) e sempre sobrava a dúvida de estarmos na fronteira de alguma política. Uma personagem sorrindo não tem fronteira nenhuma — o que restou foi o ruído do classificador, visível a olho nu.

**Consequências práticas, todas já construídas:** a recusa não cobrou, foi classificada como `refused` e a mensagem na tela disse o que fazer. **A monitorar:** se recorrer em prompts benignos, deixa de ser ruído e vira dado sobre o modelo — e o lugar de conferir é a própria tabela `generations`, que guarda cena, modelo e resultado de cada tentativa. Nenhuma ação agora: uma ocorrência é uma ocorrência.


---

### 10/08/2026 — Cabeçalho padronizado: as duas ações que a mão procura

Cada card do canvas tinha inventado a própria borda de cima. A personagem tinha um `✕` flutuante que significava "guardar"; o Gerar Imagem tinha título e custo e **nenhuma ação**; o Resultado tinha uma legenda. Três gramáticas para a mesma coisa, e nenhuma delas oferecia duplicar.

Agora todos usam o mesmo cabeçalho: **ícone do tipo + nome + Duplicar + Remover**. Três decisões dentro dele valem registro:

- **Duplicar copia a pergunta, nunca a resposta.** Num gerador vêm prompt, modelo, formato, ajustes de cena e referências — e **não** vêm os Resultados nem os ids que apontam para eles. Um clone que herdasse `lastGenerationId` teria um "Ver prompt" que abre uma geração que ele nunca rodou.
- **As arestas de *entrada* vêm junto.** Se uma referência chegou por fio, o clone precisa do fio; senão ficaria com uma referência sem conexão — exatamente a assimetria que `attachReference`/`detachReference` existem para impedir.
- **Remover só pergunta quando há perda de verdade.** Gerador com prompt escrito, referência anexada ou ajuste escolhido: confirma. Personagem, Produto e Resultado: sai no primeiro clique, porque nada se perde (a personagem volta pelo Arsenal, a imagem continua na galeria). **Perguntar sobre o que não se perde ensina a clicar "Sim" sem ler** — e aí a confirmação que importa também é clicada sem ler.

No Resultado, Duplicar fica **desabilitado com o motivo no título** em vez de escondido: o ponto da mudança é o cabeçalho ser o mesmo em todo lugar, e a frase ("a imagem já está na galeria") ensina mais do que um botão ausente.

---

### 10/08/2026 — Produtos como cidadãos do Arsenal

**Síntese entre a ideia do Jorge de um "input de produto" e a decisão N1.** A N1 já tinha recusado o node de referência solto: o que um bloco está olhando pertence ao bloco. Mas o produto — a peça em volta da qual a campanha inteira gira — continuava sendo imagem solta: subia pela galeria uma foto por vez, com o chip "produto" escolhido de novo a cada geração. Um produto com frente, verso e etiqueta era três decisões repetidas toda vez.

A síntese: **o produto não vira node de input, vira entidade.** Nome, até 5 fotos e uma instrução padrão, criado uma vez no Arsenal ao lado das personagens, posto no canvas como card. O fio para um Gerar Imagem não cria um node de referência — ele **traduz o produto em referências integradas**, que é o que a N1 sempre disse que referências deveriam ser.

Três consequências que só aparecem quando se olha de perto:

- **A unidade é o produto, não a foto.** Uma instrução, um tipo (fixo em "produto"), um `✕`. Cortar o fio leva as três fotos; tirar uma tira o grupo. Deixar o tipo aberto por foto permitiria que uma foto do biquíni fosse marcada "cenário" enquanto as outras duas seguiam "produto" — e o prompt compilado descreveria duas coisas diferentes.
- **A contagem é honesta, e é dita antes.** Três fotos ocupam três das seis vagas; com a folha do `@`, a faixa diz "4 de 6". E um produto que não cabe inteiro tem a **conexão recusada**, com a frase no bloco, antes do clique em Gerar. Meio produto é uma frente sem etiqueta: o usuário descobriria na imagem, depois de pagar.
- **A recusa não entra no grafo.** Ela vive numa fatia efêmera do store, fora de `nodes` e `edges`. Se morasse nos dados do node, marcaria o projeto como sujo e seria **salva no workflow** — e o usuário abriria o projeto amanhã com o aviso de ontem.

---

### 10/08/2026 — Reusar `entities` em vez de criar `products`

A pergunta era criar `products` + `product_images`, ou usar o que já existe. **Usar o que já existe**, e a folga não é pequena:

| Critério | Reuso (`entities` + `entity_images`) | Tabelas novas |
|---|---|---|
| RLS default-deny do padrão da casa | já existe e já foi verificado | duas tabelas × quatro políticas para escrever e revisar |
| Fotos são assets normais (galeria) | `entity_images` → `assets`, como as canônicas | idem, com uma segunda tabela de vínculo fazendo o mesmo trabalho |
| Painel admin futuro | uma tabela, filtro por `kind` | dois lugares para olhar |
| `@produto` no futuro | `handle` já existe e já é único por usuário | nasceria num namespace separado — o que **não** queremos |
| Versão de produto no futuro | `entity_versions` já é chaveada por `entity_id` | reconstruir |

O enum `entity_kind` **já tinha `'product'` desde a Fase 0**: a fundação foi construída prevendo exatamente isto.

**O custo, dito na cara:** o produto divide o namespace de handles com as personagens, então um produto "Biquíni" e uma `@biquini` colidem (a criação resolve com sufixo numérico). Isso é **correto, não um efeito colateral** — no dia em que `@produto` existir, o namespace tem que ser um só de qualquer jeito, e fundir dois namespaces depois de dois mil produtos é uma migração que ninguém quer escrever.

Uma coisa só pediu migration: **o teto de 5 fotos, por trigger.** Não é preferência de tela — é o número que a faixa de referências diz em voz alta. Um produto que crescesse em silêncio para oito fotos transformaria "4 de 6" numa recusa da API depois de o dinheiro estar em risco. Mesma doutrina das travas do ledger: regra que precisa ser lembrada é regra que uma hora será esquecida.

---

### 10/08/2026 — Três fotos, um produto (e a cláusula que faz a fidelidade funcionar)

O achado que mudou a implementação. As cláusulas de fidelidade de 09/08 dizem, por imagem: *"Reproduce the exact product shown in reference image N"*. Emitir isso três vezes, uma por foto, **diz ao modelo que existem três produtos** — e ele coloca três na cena, ou funde os três num quarto que não existe.

A correção não é remover a fidelidade; é **unificar antes de insistir**:

> *Reference images 2, 3 and 4 are the same single object photographed from different angles — show it once, not several times.*
> *Use the product shown in reference images 2, 3 and 4, `<instrução>`.*
> *Reproduce the exact product shown in reference images 2, 3 and 4 — …*

**A ordem é a decisão.** "São o mesmo objeto" precisa estar resolvido antes de "reproduza exatamente", senão a segunda frase reforça o erro da primeira leitura.

Três notas de implementação com consequência:

- **O `{n}` deixou de ser um número e passou a ser a frase.** As cláusulas diziam `"reference image {n}"`; agora dizem `"reference {n}"`, e o substituto é `"image 2"` ou `"images 2, 3 and 4"`. Para uma imagem só, a saída é **byte a byte** a de antes — verificado no harness, que é a única forma de trocar a mecânica de todas as diretivas sem mudar nenhuma geração existente.
- **O harness achou um bug na primeira execução.** A cláusula de *estilo visual* estava partida em dois literais (`"…of reference " + "image {n} — …"`), escapou da reescrita e saía como `"reference image image 1"`. Nenhum typecheck pega isso. **É o argumento inteiro a favor de verificações que comparam texto literal em vez de estrutura.**
- **A estrutura gravada continua com uma diretiva por imagem.** O grupo fala uma vez, mas a auditoria ainda responde "o que era a imagem 3?" — que a frase do grupo sozinha não responderia. As fotos que não falam guardam `diretiva_en` vazia e o `grupo` com todas as posições.

E o nome do produto é resolvido **no servidor**, pelo id. Registro de auditoria que acredita no rótulo que o navegador mandou não é registro de auditoria — a mesma doutrina que faz o `@` ser resolvido lá e não aqui.

---

### 10/08/2026 — Decididos contra, com motivo 📌 registro

Três coisas que apareceram na conversa deste ciclo e **não** foram construídas. Registradas porque "não construímos" sem motivo vira "esquecemos" em dois meses:

- **Toggle "Ativar inputs" no bloco de geração.** O estado da faixa de referências já comunica: se há miniaturas, há entrada; se não há, o "+" está ali dizendo como criar uma. Um interruptor seria mais um estado para o usuário manter na cabeça, sem nada novo em troca.
- **Node Resultado pré-vinculado no nascimento do gerador.** Caixa vazia esperando é ruído no canvas — e ruído que ocupa espaço permanente. O Resultado nasce no primeiro Gerar, que é quando ele tem algo a mostrar.
- **Input de pose/ângulo como node separado.** A lista de **ângulo de câmera** dos Ajustes de cena (§5.27) e o chip **pose** nas referências já cobrem os dois caminhos que existem: o vocabulário fechado e a imagem de exemplo. Um terceiro seria uma terceira forma de dizer a mesma coisa, com uma terceira chance de contradizer as outras duas.

**Adiado com data:** quantidade **x2–x4** por geração chega junto com o motor assíncrono da frente de vídeo. A **N5 fica mantida** pela razão de sempre — quatro imagens síncronas seriam quatro esperas em sequência dentro de um request HTTP, que é exatamente o que a invariante 1 proíbe.

---

### 10/08/2026 — Roteiro do Canvas 3: 6/6 no navegador 📌 validação manual

**Validado manualmente pelo Jorge**, com a migration `20260810160000_product_images_limit.sql` já aplicada. Os seis passos do roteiro, e o que cada um provou:

| # | Passo | Veredito |
|---|---|---|
| 1 | Cabeçalho nos quatro tipos de node | ok |
| 2 | Duplicar gerador — config e referências vêm, Resultados não | ok |
| 3 | Remover com confirmação onde há perda | ok |
| 4 | Produto criado com 3 fotos | ok |
| 5 | Fio anexando como unidade, faixa dizendo **"4 de 6"**; teto recusando com a frase no bloco | ok |
| 6 | Geração real com o produto conectado — fidelidade na imagem, cláusula única no "Ver prompt" | ok |

**O que o passo 6 prova e o harness não podia provar.** As 96 verificações fora do Next são sobre uma função pura: garantem que o texto compilado sai com **uma** cláusula de fidelidade nomeando todas as posições, e que um produto de uma foto produz byte a byte o texto de antes. Nada disso diz o que o modelo faz com esse texto. Um pijama que voltou fiel, com o "Ver prompt" mostrando o grupo como um bloco só, é a outra metade — e é a metade que só uma geração paga responde.

**A expectativa honesta continua a mesma, e continua escrita no código.** As cláusulas de fidelidade elevam a taxa de acerto; não garantem. Nenhum prompt torna um modelo de imagem determinístico, e a cláusula de unificação não é exceção — ela reduz a chance de três fotos virarem três produtos, não a zera. **Uma geração fiel é uma geração fiel**, pela mesma disciplina do registro da recusa em "@luna sorrindo": o que vira dado sobre o modelo é a repetição, não a primeira ocorrência.

**O que fica em observação para os próximos ciclos de uso real**, sem ação agora: se um produto de 4 ou 5 fotos se comporta como um de 3 (mais fotos é mais chance de o modelo tratar alguma como cena separada); e se a instrução padrão editada por geração — o caso que a faixa permite e o roteiro não exercitou — sobrevive à tradução com o mesmo acerto da instrução salva no produto.

Com isto o **Canvas 3 fecha**: cabeçalho padronizado, Produtos como cidadãos do Arsenal, o fio como unidade e o teto dito antes do clique.

---

### 10/08/2026 — Canvas 4 · a anatomia do gerador, reordenada 🔁 reversão de layout

**O bloco Gerar Imagem passa a ter ordem normativa**, escrita em [`nodes-geracao.md §3`](./nodes-geracao.md): cabeçalho → configuração → chave de inputs → prompt principal → botão → **custo e saldo** → imagem gerada. A referência é o padrão do sistema Studio Oikos do Jorge.

**O que estava errado não era feio, era invertido.** A ordem antiga abria o card com a moldura vazia onde a imagem *ia* aparecer — a **resposta** era a primeira coisa do bloco e a pergunta vinha por baixo dela. E o preço morava no canto do cabeçalho, a três centímetros do botão que o gasta. Um número no canto de um card é um rótulo; o mesmo número embaixo do botão é um **preço**. Por isso ele desceu, e por isso mudou de tempo verbal: "Custa 75 ⚡" virou **"Custará 75 ⚡ · Saldo: X ⚡"**.

**O saldo passou a ser conhecido antes do primeiro clique.** Enquanto o custo era rótulo, dava para o saldo só aparecer depois da primeira geração. Embaixo do botão isso vira a meia-promessa que este projeto vive recusando: o motivo inteiro de pôr o número antes do clique é ele **estar lá** antes do clique. O valor é semeado pela página, que é quem lê a carteira, e atualizado pelo número que a própria cobrança devolve — o que o ledger acabou de projetar, não uma segunda opinião sobre isso.

Também mudou de lugar o aviso do teto de referências: ele agora aparece **ao lado da faixa que recusou o fio**, não no pé do card.

**Duas colunas, e não uma** *(ajuste da validação visual, mesmo dia).* Empilhar tudo verticalmente deixou o card **mais alto que a tela**: para ler os controles era preciso rolar, e para ver o card inteiro era preciso afastar o zoom até não dar mais para lê-los. Rolagem e zoom brigando é o oposto do que um canvas serve para ser. Então a pergunta ficou à esquerda — configuração → referências → prompt → botão → custo — e a **resposta à direita**, num painel próprio. Um bloco tem que caber num olhar; senão, é um formulário com fio.

**A moldura do resultado tem tamanho fixo e é quadrada.** Ela não acompanha a proporção escolhida, de propósito: uma moldura que muda de forma faz o node inteiro crescer e encolher quando alguém troca de Stories para Feed, e os controles da esquerda pulam debaixo do ponteiro por um motivo que não tem nada a ver com eles. O quadrado custa um pouco de espaço vazio ao lado de um 9:16; a moldura elástica custa a estabilidade do layout, que vale mais. A imagem se ajusta dentro com `contain`, então nada é cortado.

**E o painel já nasceu com quatro lugares.** O stepper de quantidade chega na etapa seguinte, e um painel que só soubesse desenhar uma imagem teria que ser redesenhado para aprender as outras: uma preenche o quadrado, duas o partem ao meio, três ou quatro caem na grade 2×2 — **com o quadrado externo igual nos quatro casos**, para que o node nunca mude de altura por causa de quantas imagens foram pedidas. Cada célula carrega o seu próprio estado, porque cada imagem vai ser a sua própria requisição, a sua própria cobrança e o seu próprio jeito de falhar.

### 10/08/2026 — A lixeira, no lugar do ✕

O botão de excluir de todos os nodes passa a usar um ícone de **lixeira**. O ✕ é o glifo que todo overlay deste produto usa para **fechar** — o seletor de referências, o lightbox, o editor de ficha —, então usá-lo aqui fazia "remover do canvas" parecer "dispensar esta janela". Duas ações opostas com o mesmo desenho, a poucos pixels de distância. A confirmação continua exatamente como está.

### 10/08/2026 — A lixeirinha pergunta sempre 🔁 reversão

**Todo node confirma antes de excluir.** A regra anterior era mais esperta: perguntar só quando havia perda real (um prompt escrito, referências anexadas), porque uma pergunta inútil treina a pessoa a clicar "sim" sem ler.

**O que a teoria não viu é que quem clica não enxerga a classificação.** Um node de input cujas fotos levaram dez minutos para escolher é visualmente idêntico a um que levou zero. Um canvas de oito blocos onde dois perguntam e seis não é um canvas em que ninguém sabe o que o ✕ vai fazer. **Uma regra só, dita uma vez, ganha de uma regra mais esperta que ninguém consegue prever.** O `confirmRemove` saiu do `NodeHeader` — não é mais configurável, para não voltar por descuido.

### 10/08/2026 — Estilo "Ultra realista" na lista fechada

Nova opção em `ESTILO_RENDERIZACAO` (§5.26 do [character sheet](./character-sheet.md)), logo depois de `fotorrealista`. Ela puxa acima dele em fidelidade de pele, textura e luz: poro visível, penugem, *subsurface scattering*, assimetria e micro-imperfeições, catchlight nos olhos, queda de luz fisicamente correta, 85mm em f/2.

**O reforço é próprio, e é aí que está o raciocínio.** O jeito de "hiper-realista" falhar não é sair desenhado — é sair de cera. Modelos respondem "pele extremamente detalhada" com aerógrafo com frequência suficiente para a proibição precisar dizer o nome: *"not digitally smoothed or airbrushed skin"*.

**A palavra "ultra-realistic" já aparecia na frase do `fotorrealista`, e ela fica lá.** Editar uma frase do dicionário mudaria o que **toda versão congelada já salva** compila hoje. Acrescentar uma entrada é seguro; editar uma existente é uma decisão de outra natureza, e não é esta. Verruga registrada em vez de consertada.

### 10/08/2026 — Canvas 4 · Etapa D: histórico à mão 📌 aprovada em conceito, a executar depois de B e C

Duas peças aprovadas hoje e **deliberadamente adiadas**, com a data e o motivo escritos para não virarem lembrança de conversa:

- **Faixa "Recentes" no painel de resultado.** Três ou quatro miniaturas das últimas gerações **deste gerador**, sob a moldura principal. Clique promove a miniatura à moldura; um botão **"Ver todas"** abre o resto. Hoje, a única memória visível de um bloco é a última imagem que ele fez — tentar de novo apaga da tela o que veio antes, e comparar duas tentativas exige caçar os nodes Resultado espalhados pelo canvas.
- **Entrada "Galeria" no sidebar**, reaproveitando o modal do seletor de referências em **modo navegação**: sem seleção, sem confirmar, com as ações que fazem sentido quando ninguém está escolhendo nada — baixar e ver o prompt. O modal já sabe listar, filtrar, buscar e paginar as imagens do usuário; o que falta é um modo em que ele não esteja a serviço de outra decisão.

**Por que esperar em vez de fazer agora.** A Etapa B redesenha a ocupação do painel de resultado — a grade 2×2 da quantidade. Desenhar a faixa de recentes contra o estado provisório significaria desenhá-la duas vezes, e a segunda com a primeira ainda no caminho. **Desenha-se contra o estado final, não contra o provisório** — é a mesma razão pela qual o painel já nasceu com quatro lugares em vez de um.

### 10/08/2026 — Qualidade 1K/2K/4K, com preço vindo do catálogo

O node Gerar Imagem ganha um seletor de **Qualidade**. Até aqui a resolução era uma constante — `CANVAS_IMAGE_SIZE = "2K"` — com um comentário explicando que pedir menos seria pagar o mesmo por menos.

**O comentário estava certo e ficou errado.** Ele foi escrito quando o modelo padrão era o Nano Banana Pro, onde 1K e 2K custam os mesmos $0,134 de verdade. O padrão virou o Nano Banana 2 em 10/08, e lá 1K custa **um terço menos** que 2K. A frase continuou no arquivo dizendo uma coisa que tinha deixado de ser verdade — que é o modo mais silencioso de um comentário mentir.

**Da documentação oficial do Google, lida hoje:**

| | 0.5K | 1K | 2K | 4K |
|---|---|---|---|---|
| Nano Banana Pro | — | $0,134 | $0,134 | $0,24 |
| Nano Banana 2 | $0,045 | $0,067 | $0,101 | $0,151 |

Em Sparks, pela regra da casa (USD × 550 × 1,35, arredondado a 5): Pro **100 / 100 / 180**, Flash **50 / 75 / 110**. Os dois preços de 2K são exatamente os que já estavam em `image_sparks` — ninguém paga diferente amanhã pela mesma imagem que pediu ontem. O 0.5K existe na API e **não** é oferecido: meio milhar de pixels é miniatura, e oferecer seria pôr diante de todo mundo uma escolha que quase ninguém deveria fazer.

**Tabela nova, não colunas.** `ai_model_image_prices (model_id, image_size, sparks)`. `image_sparks_1k`/`image_sparks_4k` resolveria hoje e precisaria de migration no dia em que um modelo publicasse um tamanho que os outros não têm. E a tabela ganha um segundo papel, que é o mais importante: **é ela quem diz quais resoluções um modelo oferece.** Não existe oferecer um tamanho que não se sabe cobrar.

**Duas listas, dois trabalhos.** `IMAGE_SIZES` no código decide o que o seletor **mostra**; o catálogo decide o que é **selecionável**. Sem a lista de tudo, um modelo sem 4K só poderia omitir a opção — e uma opção ausente não ensina nada a ninguém. Presente, cinza e dizendo "indisponível neste modelo" é a tela sendo o manual.

**O preço nunca vem de quem chama, e isso não mudou.** `record_generation` ganhou `p_image_size`, que nomeia um *tamanho* — exatamente como `p_model_id` nomeia um modelo. Quanto custa continua sendo resposta do catálogo. Um tamanho sem linha de preço é recusado com **GN005**, nunca cobrado pelo preço-base: cair no preço-base seria entregar 4K cobrando 2K, que é precisamente o buraco que a tabela fecha.

**E a checagem acontece duas vezes, de propósito.** O servidor confere o tamanho contra o catálogo **antes** de chamar o provedor, porque a recusa do banco chega depois de a imagem existir — ou seja, depois de o Google ter sido pago por ela. O `GN005` continua lá como rede: o banco é a autoridade sobre preço, e uma autoridade cuja recusa não tem nome deste lado vira "erro inesperado" na tela. A ordem que não erra a favor de ninguém é descobrir antes.

**Um preço que sobrou, achado clicando** *(mesmo dia, na validação).* O seletor de modelo continuava mostrando o preço-base: com 4K escolhido, o campo dizia "Nano Banana 2 · 75 ⚡" e a linha do botão dizia "110 ⚡". Ninguém lê isso como um número desatualizado — lê como **dois números**, e a soma dos dois. O seletor passa a precificar cada modelo **na resolução selecionada**, campo fechado e lista aberta, e um modelo que não vende aquele tamanho mostra "indisponível" no lugar do preço. **Um seletor que exibe um número que a conta não vai bater é pior do que um seletor sem número nenhum.** O modelo continua selecionável nesse caso — escolhê-lo é justamente como se sai da combinação, e a recusa mora embaixo do botão, que é onde o dinheiro seria gasto.

### 10/08/2026 — Quantidade 1–4 🔁 revisão parcial da N5, e a geração vira rota

**A N5 dizia uma imagem por clique, síncrona, com quantidade adiada para quando o motor assíncrono chegasse.** A parte adiada chega antes — e chega sem violar nada, o que é o ponto.

**Quatro imagens são quatro requisições, não uma requisição de quatro.** Cada uma tem a sua linha em `generations`, o seu débito no ledger, o seu progresso e o seu jeito de falhar. Nenhuma delas segura mais de uma geração dentro de um request HTTP — que era a razão inteira da regra. É tecnicamente idêntico a apertar o botão quatro vezes, que é exatamente o que substitui. **O assíncrono continua reservado e obrigatório para vídeo**, onde uma única geração já não cabe no `maxDuration` de 60.

**Débito atômico por imagem.** Se duas saem e uma falha, cobram-se duas — o slot que falhou mostra a frase dele, e uma geração falha já era grátis por constraint. Retry é um clique novo, que é uma requisição nova.

**Um Resultado por imagem, não um Resultado com quatro.** O node Resultado tem um `assetId`, um handle de saída, um "Usar como referência" e um "Ver prompt". Um card com quatro imagens teria que escolher qual delas o handle exporta, qual o download baixa e qual o "Ver prompt" abre — quatro perguntas novas para um node que hoje responde uma. Quatro cards são quatro débitos e quatro linhas: o canvas fica isomórfico ao extrato. O ruído visual é exatamente o de quatro cliques, que é o que isto é.

---

**E a geração deixou de ser Server Action.**

Não por gosto: a documentação do Next é explícita ao dizer para **não usar `Promise.all` para paralelizar Server Actions no cliente**. Elas são despachadas pelo ciclo de renderização do React e saem em fila — quatro chamadas de trinta segundos virariam dois minutos, uma esperando a outra, para um trabalho que não tem dependência nenhuma entre si. É propriedade do despachante, não do trabalho, e a saída é parar de usar aquele despachante. `app/api/generations/canvas/route.ts` é um endpoint HTTP comum, e quatro `fetch` são quatro requisições.

**A postura de segurança não mudou, porque é a mesma.** Server Action também é endpoint público. A sessão é relida do cookie, o corpo é validado pelo mesmo schema Zod, RLS escopa toda leitura e o preço continua vindo do catálogo por `record_generation`. Sem segredo compartilhado, de propósito: é o usuário chamando o próprio estúdio com a própria sessão — os endpoints de `app/api/webhooks` é que não têm cookie de ninguém para conferir.

**Uma consequência que valeu uma linha no proxy.** Rota sob `/api/` sem sessão passa a receber **401 em JSON** em vez do redirect 307 para `/login`. Um redirect é a resposta certa para quem digitou um endereço e a errada para um `fetch`, que o segue e recebe o HTML da tela de login com status 200 — e aí `response.json()` estoura. Uma sessão que expirou numa aba aberta chegava ao canvas como "erro inesperado"; agora chega como "sua sessão expirou, recarregue a página". Nenhum endpoint nosso tinha sido chamado por XHR antes deste ciclo, então o buraco não existia até agora.

**E uma aritmética que só aparece no plural.** Cada geração responde com o saldo que **ela** viu, e quatro rodando juntas leem todas o mesmo número inicial — quatro respostas dizendo "1000 − 75 = 925" deixariam a tela em 925 depois de 300 Sparks gastos. O saldo na tela passa a **subtrair o que cada imagem cobrou** em vez de confiar na leitura de cada uma: a mesma conta que o ledger fez, na mesma ordem, chegando no mesmo número. É otimista e se autocorrige — a página recarrega ao fim do lote e o valor da carteira volta por cima.

### 10/08/2026 — Etapa B validada com gerações pagas 📌 validação manual

**Feita pelo Jorge, com dinheiro de verdade.** O que cada teste provou:

| Teste | Esperado | Resultado |
|---|---|---|
| 1 imagem em 1K | 50 ⚡, um débito | ok |
| 1 imagem em 4K | 110 ⚡, um débito | ok |
| Quantidade 2 em 1K | 2 × 50, **dois débitos separados** | ok |
| Recusa de política | sem cobrança e **sem linha no extrato** | ok |
| Margem | conferida linha a linha contra o custo real | ok |

**O número que interessa é 1,3 segundo.** É o intervalo entre os dois débitos da geração de quantidade 2. Se as requisições tivessem saído em fila — que é o que aconteceria por Server Action —, o intervalo seria o tempo inteiro de uma geração, algo entre vinte e quarenta segundos. Um segundo e três décimos é o tempo de duas coisas acontecendo juntas e terminando quase juntas. **A troca de Server Action por rota não foi teórica: é medível no extrato.**

**A recusa sem linha no extrato confirma a outra metade.** `record_generation` só insere no ledger quando `v_charged > 0`, e uma geração falha nunca cobra — por `case` na função e por constraint na tabela. Uma recusa de política agora tem prova de que é grátis, e não só a promessa de que era.

Com isto a **Etapa B fecha**: qualidade por resolução com preço do catálogo, quantidade 1–4 em paralelo de verdade, e o preço dizendo a mesma coisa em todos os lugares da tela.

### 10/08/2026 — A chave "Ativar Inputs de Referências" 🔁 reversão

**A decisão anterior foi contra esta chave**, e o argumento era bom: uma referência anexada que não está sendo usada é um estado a mais para o usuário manter na cabeça, e o jeito de não usar uma referência é não anexá-la.

**O motivo novo do Jorge desmonta isso com um caso de uso real: é mute de mesa de som.** Para ver como a personagem sai **sem** as quatro referências puxando a imagem — uma pergunta legítima e frequente —, o único caminho era desanexar as quatro, gerar, e anexar de novo. Isso perde os chips, perde as instruções escritas em cada uma e corta os fios do canvas, tudo para fazer **uma** pergunta. A chave responde em um clique e devolve tudo em outro. Ninguém desmonta a mesa para ouvir a bateria sozinha.

**O que ela faz e o que ela não faz:**

- Desligada, os inputs **permanecem conectados e visíveis** — miniaturas acinzentadas, não sumidas. Uma referência que você não vê é uma referência que você vai esquecer de religar.
- O `@` não é afetado. A folha de uma personagem mencionada é **âncora da menção**, não input de referência, e a chave não tem opinião sobre ela.
- O contador passa a dizer **o que vai viajar**: mudo com `@` mostra "1 de 6"; mudo sem menção mostra "0 de 6". Dizer zero com uma imagem a caminho seria a faixa mentindo exatamente onde ela existe para não mentir.
- O **teto**, ao contrário, continua contando tudo o que está anexado. Tem que contar: religar a chave nunca pode produzir um bloco acima do limite do modelo.
- Nada de mudo é traduzido, numerado, enviado ou pago como token de entrada. Mudo custa o que custaria sem referência nenhuma.

**E ela nasce desligada — conectar nunca a liga sozinha** *(decisão do Jorge, mesmo dia, substituindo o "acorda ligada quando há input conectado" da primeira versão).* O caso base deste bloco é gerar **sem referência nenhuma**: "uma imagem de um cachorro". Ligada por padrão trataria a exceção como regra, e — pior — poria imagens dentro de gerações pagas sem ninguém ter pedido. Quem quer que os inputs entrem, liga.

Isso troca um risco por outro, e a troca é deliberada: em vez de "entrou o que eu não pedi", o erro possível passa a ser "não entrou o que eu queria". O segundo é visível de graça — miniaturas cinzas, selo amarelo, contador em zero — e o primeiro só aparece na imagem, depois de paga. **Quando um dos dois erros custa dinheiro e o outro custa um clique, o default escolhe sozinho.**

Para quem acabou de conectar, um **shimmer** percorre o rótulo e a chave **três vezes e para**. Três e não infinito: uma animação que nunca termina vira mobília, e mobília é invisível. E shimmer e não vermelho porque isto não é erro — o selo amarelo ao lado já faz esse trabalho, e dois avisos para o mesmo fato viram nenhum.

*Consequência que vale dizer em voz alta:* blocos salvos antes desta chave reabrem com as referências **mudas**. Não é silencioso — as miniaturas ficam cinzas, o selo amarelo aparece e o contador zera —, e um clique devolve o comportamento antigo. Preferível a abrir ligado por adivinhação e gerar uma cobrança que ninguém pediu.

**E a auditoria trata mudo e ausente como coisas diferentes**, que é o ponto mais importante daqui. `prompt_compiled.structure` grava `referencias_mudas: { quantidade, asset_ids }` ao lado de `referencias: []`, e o "Ver prompt" lê isso de volta em uma frase. **A imagem que sai é a mesma nos dois casos; o motivo de ela ter saído assim não é** — e um registro que só diz "sem referências" não consegue explicar por que alguém anexou quatro fotos e recebeu um rosto sem nenhuma delas.

### 10/08/2026 — A prateleira de Inputs, e o primeiro tipo

**A seção "Inputs" do menu lateral oferece tipos, não coisas.** Ícone e nome, mais nada; clicar ou arrastar faz o node nascer no canvas e **toda** a configuração mora nele.

**O motivo do Jorge é sobre rotatividade.** Um estoque permanente de fotos no menu lateral obriga a **cadastrar antes de usar**: dar nome, subir fotos, escrever instrução — tudo isso *antes* de a primeira imagem existir, em troca de uma lista que continua lá depois que a campanha acabou. Produto é rotativo. O que o canvas precisa é de uma prateleira de **formas de entregar uma imagem**, e as imagens já têm onde morar: a galeria.

**Input de Imagem** é o primeiro tipo e o molde dos outros três: uma imagem, um propósito da lista fechada que a faixa já usa, uma instrução opcional. **Só saída** — um input é algo que você entrega a um bloco; nada é entregue a ele.

**Por que ele existe, se o bloco já sabe anexar imagem pelo "+".** Porque uma imagem anexada mora **dentro de um bloco**: uma foto que você quer testar contra três prompts diferentes precisava ser anexada três vezes. No canvas é um card com três fios — e, mais importante, é uma coisa que se **vê**. Uma referência enterrada numa faixa dentro de um bloco é uma decisão que você precisa lembrar; um card no canvas é uma que você pode olhar.

**O fio é vivo, e essa foi a decisão de engenharia do dia.** Editar um input atualiza todo bloco que já o recebeu. A alternativa — copiar no momento da conexão e nunca mais olhar — faria o card e a miniatura serem duas coisas diferentes, e a segunda venceria na hora de gerar. **Um canvas em que o que você vê não é o que vai acontecer não é um canvas, é um formulário com fio.** A sincronização mora no `updateNodeData` do store e não em cada card, pela razão de sempre: uma regra que cada card precisa lembrar é uma regra que um card vai esquecer.

E o grupo é substituído **na posição em que já estava**. Os números do prompt compilado são posições nessa lista — "the product shown in reference image 2" —, então uma edição que embaralhasse a ordem repontaria em silêncio toda instrução seguinte.

**E o "+" da faixa deixou de ser uma porta** *(ajuste da validação visual, mesmo dia).* Ele anexava uma imagem direto na lista do bloco — o que fazia a faixa ser **porta e espelho ao mesmo tempo**, e produzia referências que não existiam em lugar nenhum do canvas: dava para ver a miniatura e não ver a coisa. Agora o "+" **cria um Input de Imagem já conectado**, à esquerda do bloco, com o seletor aberto.

**Toda referência passa a ter node, sem exceção** — pelo fio de um input, pelo fio de um Resultado ou pelo fio de um Produto. **A faixa é espelho, nunca porta de entrada.** É o que faz o canvas ser a verdade sobre a geração em vez de um resumo dela.

O card nasce antes de ser preenchido, de propósito: o seletor pode ser cancelado, e um input vazio ao lado do bloco é um estado honesto — está conectado, ainda não tem o que dar, e no instante em que tiver o fio leva.

**Todo input carrega `groupId` = o id do próprio node**, mesmo entregando uma imagem só. Para uma imagem isso não muda nada no prompt; compra a única coisa que casar por id de asset não compra: cortar **este** fio desanexa **estas** imagens, mesmo quando a mesma foto chegou duas vezes por dois cards diferentes. E a moldura e o nome do grupo só aparecem a partir de duas imagens — elas dizem "estas várias são uma coisa só", e um grupo de um não é várias.

### 10/08/2026 — O teto vira pergunta, e a guarda de crescimento fica na origem

**A capacidade deixou de ser argumento e virou pergunta.** Quanta vaga um bloco tem depende de duas coisas que o grafo não contém — o catálogo (o teto pertence ao modelo) e o Arsenal (a folha de uma personagem mencionada ocupa uma vaga) —, então ela era **calculada na tela e passada** para o store no momento do fio. O canvas agora **registra um resolvedor** no store, e o store pergunta quando precisa.

O motivo é que o fio deixou de ser o único momento em que o teto importa: um input já conectado pode **crescer**, quando um produto vai de três fotos para cinco com o fio parado ali. Passar o número como argumento só funciona para o momento em que alguém lembrou de passar.

**E aí veio a correção de desenho.** O plano dizia que a guarda de crescimento moraria no `syncInputInto` — recusar a atualização quando o grupo novo não coubesse.

**Escrevendo, ficou claro que isso estaria errado.** Se o sync recusasse, o card no canvas mostraria cinco fotos e a faixa do bloco continuaria mostrando três. Seria exatamente o *"o card e a miniatura são duas coisas diferentes"* que a regra do fio vivo existe para eliminar — o teto consertado ao preço de quebrar o espelho. E entre um teto furado e um espelho mentiroso, o espelho é o que não dá para ter: um canvas em que o que se vê não é o que vai acontecer não é um canvas.

**Então a guarda mora na origem**, no "+" do input, desabilitado com o motivo visível quando nenhum bloco conectado tem vaga. É o padrão de toda a casa, o mesmo do teto dito antes do clique e do preço dito antes do botão: **dizer não antes, no lugar onde a ação acontece.** O `syncInputInto` continua espelho fiel, sem opinião.

`freeForInput` responde com a **menor** folga entre os blocos que o input alimenta, não a média: um card entregando cinco fotos para dois blocos precisa caber nos **dois**, e quem decide é o mais apertado.

*E o estado acima do teto continua representável por outros caminhos* — trocar o modelo para um que aceita menos, por exemplo. Isso não é buraco novo e já é dito em voz alta: o contador mostra "5 de 1" e o servidor recusa antes de gastar. O que a guarda impede é o caminho em que o próprio produto cresce; o que a honestidade cobre é o resto.

### 10/08/2026 — Input de Produto: o editor sai do diálogo e vai para o canvas

O editor de produto virou o **corpo de um node**, inteiro: mesmo nome, mesmas até cinco fotos, mesma instrução, mesmo teto. **Nada foi simplificado no caminho** — o que mudou é que ele deixou de ser um *cadastro*. Não há linha do Arsenal para criar antes de usar, nome para inventar para uma coisa que se usa uma vez, nem lista que sobrevive à campanha.

**Três consequências que valem estar escritas.**

**O teto de cinco saiu do banco.** Um produto era uma linha, e a linha tinha `enforce_product_image_limit` atrás dela. Agora é estado de node, então o teto é o campo no card mais o Zod da rota de geração — **ainda o servidor, não mais o banco**. Foi a perda declarada quando o modelo de dados foi escolhido, e é aqui que ela acontece. O número não mudou e significa o mesmo: cada foto ocupa uma vaga de referência do modelo, que é o que faz "4 de 6" ser verdade.

**A guarda de crescimento chegou na origem.** O "+" do card fica desabilitado, com o motivo visível, quando o bloco conectado não tem vaga — usando o `freeForInput`, que responde com a **menor** folga entre os blocos alimentados. Um produto entregando cinco fotos para dois blocos precisa caber nos dois.

**E o nome do grupo passou a viajar do navegador.** Um grupo era uma linha em `entities` cujo nome o servidor consultava; virou um card no canvas, e card não tem linha. Então o navegador manda o rótulo, e a regra fica explícita: **pode nomear, nunca pode alargar.** O nome é cosmético — vai para o registro e nunca para o texto que o modelo lê —, enquanto as duas coisas que precisam ser confiáveis continuam checadas no servidor: quantas vagas o grupo ocupa, contra o teto do modelo, e se as imagens são do usuário, que o RLS responde ao carregá-las do Storage. Onde ainda existe linha — um produto do Arsenal antigo — **a linha vence**: nome verificado ganha de nome fornecido, sempre.

O rótulo é gravado na própria referência em vez de consultado, e isso não o torna cópia velha: o `syncInputInto` já reescreve o grupo a cada edição do card, então renomear chega a todo bloco na mesma passada que carrega as fotos.

### 10/08/2026 — A seção Produtos sai do Arsenal

Saem do código: a seção do menu lateral, o diálogo de edição, o store, as queries, as actions, o schema e o card `product` — toda a pilha que existia para transformar um produto em **cadastro**. O que substitui é o Input de Produto do canvas, com os mesmos campos e o mesmo teto.

**A lápide.** O tipo `product` de node continua registrado, vazio: um grafo salvo ontem pode conter um, e o React Flow diante de um tipo desconhecido **não desenha nada** — o card sumiria, o fio ficaria pendurado e a única pista seria um aviso num console que ninguém tem aberto. Então o tipo fica, dizendo o que aconteceu, apontando onde mora o substituto e oferecendo a única ação que faz sentido. Ele não lê store, nem query, nem foto: a máquina por trás dele é justamente o que este commit apaga. No dia em que nenhum grafo salvo tiver um, o arquivo sai junto com a entrada em `nodeTypes`.

**Arquivar, não apagar** — e a razão aqui foi medida, não estimada. `generations.entity_id` aponta para `entities` com **ON DELETE CASCADE**: apagar um produto apagaria toda geração feita com ele. E `ledger_transactions.generation_id` é **ON DELETE SET NULL**, então o dinheiro ficaria no extrato apontando para o nada — débitos órfãos num livro append-only. Arquivar preserva tudo e só tira das listas, que já filtram por `archived_at is null` desde a Fase 0.

**O que fica de pé.** O valor `product` no enum e o trigger do teto de cinco continuam instalados. Não custam nada em repouso, remover valor de enum no Postgres é caro e irreversível, e a porta continua aberta caso produto volte a ser cidadão do Arsenal com a extração de atributos da N4.

---

**E uma aresta órfã que só ficou visível agora.** Remover um node pelo cabeçalho chamava `applyNodeChanges`, que tira o node e **deixa os fios**. Arestas apontando para o nada não são desenhadas, então isso era invisível e vinha se acumulando no grafo salvo desde sempre.

Deixou de ser invisível quando inputs viraram cards que as pessoas apagam: remover um Input de Produto enquanto as fotos dele continuavam dentro do bloco deixaria **referências que nenhum card do canvas explica** — exatamente o estado que a regra "toda referência tem node" existe para tornar impossível. Agora um card que sai leva os fios dele, e com os fios o que eles tinham anexado.

### 10/08/2026 — Excluir personagem é arquivar, e a tela diz as duas metades

A ação existe no editor de ficha, ao lado do fechar e longe do "salvar versão" — os dois controles de aparência destrutiva do cabeçalho não podem ficar ombro a ombro com o que se aperta o dia inteiro.

**Ela arquiva (`archived_at`), e isso não é preferência arquitetural: é o que as chaves estrangeiras determinam.** Medido no banco antes de escrever a linha:

| De | Para | Ao deletar |
|---|---|---|
| `generations.entity_id` | `entities` | **CASCADE** |
| `entity_versions.entity_id` | `entities` | **CASCADE** |
| `entity_images.entity_id` | `entities` | **CASCADE** |
| `ledger_transactions.generation_id` | `generations` | **SET NULL** |

Um `delete` de verdade apagaria **toda geração que ela já protagonizou**, todas as versões congeladas e todos os vínculos de imagem — e o dinheiro ficaria no extrato apontando para o nada. **Débitos órfãos num livro append-only** é a única coisa que um registro financeiro não pode conter. Sem migration: `archived_at` existe desde a Fase 0 e as listas já filtram por ele.

**A confirmação tem dois painéis em vez de um botão**, e a razão é o que ela está testando. Um "tem certeza?" testa coragem; dizer **o que se perde e o que fica** testa entendimento, que é a única coisa que vale testar antes de uma ação que a interface não desfaz.

- **A metade que se subestima é a menção.** `@luna` para de resolver em gerações novas no instante em que isso roda — `resolveCharacter` filtra `archived_at is null`. Essa frase precisa ser lida **antes** do clique, e não descoberta um mês depois, quando um prompt reusado parar de nomear alguém.
- **A metade que se superestima é a perda.** A palavra "excluir" faz qualquer pessoa supor que as imagens vão junto. Não vão: galeria, gerações, extrato e versões continuam inteiros — o arquivamento existe exatamente para que o histórico continue apontando para algo que ainda existe.

O card dela no canvas já sabia o que fazer: ele reaproveita o estado "Personagem não encontrada — tire este cartão do canvas", que existe desde o Canvas 1.

### 10/08/2026 — Input de Pose/Ângulo 🧪 EXPERIMENTO, com critério de saída

**A objeção que o barrou no ciclo passado continua de pé, e está aqui em cima da mesa:** a lista de ângulo de câmera (§5.27) e o chip `pose` já cobrem os dois jeitos de dizer onde a câmera está, e um terceiro seria uma terceira chance de contradizer os outros dois.

**A aposta que justifica tentar** é a única coisa que nenhum dos dois carrega. O chip diz "case a posição do corpo"; o seletor nomeia uma *categoria* de ponto de vista. Uma fotografia carrega o ponto de vista **exato** — altura da câmera, distância, inclinação — como fato e não como palavra. A cláusula gasta-se nisso e na proibição que a torna usável: ponto de vista **apenas**, nunca o sujeito, a roupa ou o fundo.

**O conflito foi resolvido de propósito, e não deixado para o modelo.** Input de Pose e seletor de Ângulo são o mesmo eixo, então só um fala: **a imagem vence e o seletor entra em pausa** — desabilitado, dizendo por quê, com a opção escolhida gravada em `prompt_compiled.angulo_em_pausa`. "Perfil" mais uma foto de frente não é um meio-termo que o modelo consiga fazer: ele escolhe um, em silêncio, e a interface não faz ideia de qual. Que era exatamente o que a objeção previa.

**Critério de saída — falsificável, e é para valer:**

1. **Sai se não agregar.** Comparando (a) chip `pose` numa imagem + ângulo no seletor contra (b) o Input de Pose com a mesma imagem, em gerações reais: se o ponto de vista não sair mensuravelmente mais próximo da referência em (b), o card sai e a lista de ângulo fica sozinha.
2. **Sai imediatamente se contradisser.** Se o "em pausa" incomodar na prática — alguém querendo a foto para a pose *e* o ângulo pela lista —, isso é sinal de que o card está fazendo dois trabalhos, e a resposta é tirá-lo, não somar uma terceira regra.
3. **Fica se for usado.** Uso repetido sobre imagens diferentes, sem o seletor sendo procurado de volta, é o que prova que ele responde uma pergunta que os outros dois não respondiam.

Enquanto o experimento corre, **o custo dele é uma linha por geração no registro** — `papel`, `papel_en` e `angulo_em_pausa` —, o que quer dizer que a decisão de manter ou tirar vai ser tomada com dado e não com impressão.

### 10/08/2026 — Input de Character Sheet: soma, nunca substitui

Recebe uma folha — canônica ou gerada — e acrescenta um reforço de identidade que **soma com o `@`** do prompt.

A menção já anexa a folha da versão congelada como imagem 1, com as cláusulas de âncora. Este card é para a **segunda** folha: uma gerada depois, uma de outra versão, uma que mostra um ângulo que a grade canônica não tem.

**A cláusula é escrita para ser verdade nos dois mundos** — sozinha, ela é a identidade da chamada; ao lado de uma menção, é uma entre várias referências de identidade. E a segunda frase é o truque inteiro: *"where more than one identity reference is given, they are the same person"*. Ela afirma um **fato**, não uma condição. É isso que permite a um modelo **combinar** duas folhas em vez de tirar a média de dois estranhos — que é o que ele faz quando recebe dois rostos sem ninguém dizer que são o mesmo.

O chip é fixo nos dois cards novos, como no de produto: o papel do card já responde o que a imagem é, e deixar a pergunta aberta permitiria uma folha etiquetada "cenário".

---

### 10/08/2026 — Canvas 4 fecha, e três frases do CLAUDE.md que tinham virado mentira

O ciclo entregou, em quatro etapas: a anatomia nova do gerador em duas colunas; qualidade por resolução com preço do catálogo e quantidade 1–4 em paralelo de verdade; a prateleira de Inputs com quatro tipos, a chave que silencia e a saída dos Produtos do Arsenal; e a exclusão de personagem por arquivamento.

**Ao fechar a documentação, três instruções do `CLAUDE.md` estavam desatualizadas — e uma delas era do tipo perigoso.**

- **`config/models.json` não existe, e nunca vai existir.** Três lugares mandavam escrever nele: a invariante 2 ("modelo novo = entrada em config/models.json"), a invariante 6 e a regra 3 do rodapé. O catálogo nasceu no **banco** pela decisão E1, em 08/08 — porque é o que o painel super admin vai gerenciar, e painel não edita arquivo de repositório. As três frases sobreviveram àquela decisão por dois meses de ciclos. **Uma instrução errada no arquivo que é lido em toda sessão não é documentação velha: é uma armadilha**, e essa em particular mandava criar um arquivo em vez de uma migration.
- **A invariante 1 dizia "geração é sempre assíncrona" e o produto gera imagem de forma síncrona desde a Fase 1.** A exceção estava registrada em `arquitetura.md` e na decisão N5, mas a invariante — que é a versão curta, a que se lê primeiro — afirmava o contrário sem ressalva. Agora ela carrega a exceção **e o motivo dela**: uma imagem cabe no `maxDuration` de 60, quatro imagens são quatro requisições e não quatro gerações num request, e para vídeo o assíncrono continua obrigatório.

Fica o hábito registrado: **quando um ciclo revisa uma decisão, a versão curta tem que ser revisada junto com a longa.** A versão longa é consultada por quem já desconfia; a curta é obedecida por quem não.

---

### 11/08/2026 — Doze commits do Canvas 4 ficaram um dia só no local, e a produção serviu `bebb65d` o ciclo inteiro

O ciclo Canvas 4 foi desenvolvido, documentado e fechado, e **nada disso chegou à Vercel**. Os doze commits — de `7ee9f8e` (o gerador em duas colunas) até `b2ec11a` (o fechamento da documentação) — existiam apenas no `master` local. O `origin/master` parou em `bebb65d`, do ciclo anterior, e foi isso que a produção serviu durante todo o desenvolvimento do Canvas 4.

Descoberto porque a produção não refletia o ciclo. `git status` respondeu em uma linha: *ahead of 'origin/master' by 12 commits*. Working tree limpo, zero commits atrás, fast-forward sem conflito — não havia nada de errado com o código nem com o repositório. **Faltava um comando.**

As duas migrations do ciclo (`image_price_by_resolution` e `archive_arsenal_products`) já estavam aplicadas — o banco é um só para local e produção, e o Jorge as aplicou manualmente durante o desenvolvimento. Ou seja: **o banco estava à frente do código em produção**, que é a direção mais silenciosa de ficar dessincronizado. Nenhuma tela quebrou, porque nenhuma tela nova tinha subido para quebrar.

A causa não é esquecimento pontual, é ambiguidade no ritual. A regra 8 do `CLAUDE.md` dizia "só então fazer commit e push" — uma frase que trata os dois como uma etapa só na leitura, mas que na prática permite parar no commit e considerar a etapa fechada. **Um fechamento que termina no commit parece idêntico a um que termina no push**, e é justamente essa semelhança que fez o erro durar quatro etapas.

A correção tem duas metades, e a segunda é a que importa:

- **Commit de fechamento e `git push` viram a mesma ação.** Não existe estado intermediário legítimo: ou as duas rodaram, ou o fechamento não aconteceu.
- **O resumo da etapa passa a carregar a prova.** A saída de `git log origin/master -1` vai colada no resumo, com hash e mensagem. A primeira metade depende de lembrar; a segunda **não deixa o erro passar despercebido**, porque a ausência da linha é visível e um hash antigo denuncia o push que falhou.

Fica o princípio, que vale além deste caso: **quando o sucesso e a falha de uma etapa têm a mesma aparência, o ritual precisa produzir uma evidência que só existe no sucesso.** "Está em produção" era uma suposição confortável porque nada no fechamento a contradizia. Agora é uma linha de log — ou não é nada.

---

### 11/08/2026 — Canvas 4 encerrado: os cinco blocos passaram, e os dois últimos passaram por terem sido testados

**Bloco 1 — anatomia do node: PASSOU.** Ordem correta (cabeçalho → configuração → chave de inputs → prompt → botão → custo e saldo → resultado), a chave "Input Referências" nascendo desligada, custo e saldo sob o botão, saldo semeado antes da primeira geração.

**Bloco 2 — os quatro Inputs: PASSOU.** Na tela: shimmer ao conectar, teto honesto ("4 de 6 — a folha conta uma"), "+" com guarda e fio vivo. No registro, cada um dos quatro tipos com sua diretiva gravada:

| Tipo | Onde está gravado | O que a diretiva diz |
|---|---|---|
| Imagem | `1dc18775` | `"Use reference image 2, faithfully"` — sem papel, que é o ponto: imagem crua |
| Produto | `853838e2` | duas fotos num grupo só, com `"…are the same single object photographed from different angles — show it once, not several times"` |
| Pose | `f8aaf969`, `1dc18775` | `"…for viewpoint only: do not copy its subject, clothing, background or lighting"` |
| Character Sheet | `853838e2` | `"Where more than one identity reference is given, they are the same person"`, convivendo com as duas frases de âncora da menção |

**E o conflito de eixo entre o Input de Pose e o seletor de ângulo se resolveu como a decisão previa, com o registro para provar.** Em `1dc18775`, `angulo_em_pausa` guarda `corpo_inteiro` — e `ajustes_cena` carrega **apenas** a expressão. Ou seja: o ângulo foi escolhido, a imagem venceu, o seletor entrou em pausa e a opção preterida ficou gravada em vez de virar frase no prompt. É exatamente a peça que torna o experimento usável, e ela não está mais no campo da confiança.

**Bloco 3 — paralelismo: PASSOU, medido.** `82dc45df` em `16:43:01.008322` e `853838e2` em `16:43:01.355658` — **347 ms de distância**, prova de que são requisições independentes e não um laço dentro de uma. Cada uma com seu débito, no mesmo timestamp da geração: débito e registro numa transação só, por imagem. Dois Resultados no canvas.

**Bloco 4 — auditoria: PASSOU.** Cinco débitos de 50 ⚡ no dia, 250 centavos no total. Custo real 38 contra 50 cobrados: margem **1,32×**. E a cobrança fechou **1:1 com o sucesso**, medido no banco:

| Estado da geração | Gerações | Lançamentos no ledger |
|---|---|---|
| `succeeded` | 5 | 5 |
| `failed` | 3 | **0** |

Nenhuma falha cobrou, e por isso nenhuma precisou de estorno. Num livro append-only, a cobrança que não acontece vale mais que a cobrança estornada: são duas linhas a menos para alguém interpretar daqui a seis meses.

**Bloco 5 — fidelidade: PASSOU.** Produto fiel, pose obedecida e identidade da `@luna` consistente nos dois slots paralelos. A pose obedecida é o **dado nº 1 do experimento do Input de Pose** (critério de saída nº 3, "fica se for usado"), e o "em pausa" gravado do Bloco 2 é o **dado nº 1 do critério nº 2**, o do conflito — que era o critério sem nenhuma medição até hoje.

**Pendência conhecida, e é a única:** a legibilidade do "Ver Prompt" na interface segue no passe de legibilidade da Etapa D.

Fica o registro de como este placar ficou limpo, porque a primeira versão dele não estava. Dois itens do Bloco 2 — "os quatro inputs funcionaram" e "o ângulo entrou em pausa" — foram escritos **antes** da consulta, e a consulta os derrubou: Input de Imagem em zero de quarenta gerações, `angulo_em_pausa` nulo nas quarenta. Nenhum dos dois era falso por má-fé; os dois eram plausíveis, coerentes com o que tinha sido construído, e assináveis de memória por qualquer um que tivesse feito o ciclo.

**A resposta certa a um item que não passou não é suavizar a redação, é rodar o teste que falta.** Os dois foram exercitados, e vinte minutos depois o placar era verdade — não porque alguém reescreveu o placar, mas porque o produto passou a fazer o que ele dizia. É a diferença entre um diário que descreve a realidade e um que a maquia, e ela se decide exatamente neste ponto: **quando a consulta contradiz o que se ia escrever, o que cede é o texto ou o mundo?** Aqui cedeu o mundo, que é o único jeito de encerrar um ciclo sem dívida.


## Etapa D1 — polimento pós-Canvas 4

> Ciclo curto de 11/08/2026, sem migration por decisão: só interface e compilador. As arestas encontradas na validação do Canvas 4, mais as duas funcionalidades já aprovadas em conceito (Recentes e Galeria). Fatiado em quatro fases, cada uma validada no navegador pelo Jorge antes do commit.

### 11/08/2026 — Fase 1 · o vão do trilho, o retrato certo e o número que se repetia

Três correções pequenas, e duas delas tinham diagnóstico diferente do que a observação sugeria. Fica registrado porque o padrão é o que interessa: **o sintoma apontava para um lugar e a causa estava em outro, nos dois casos.**

**O buraco no trilho recolhido não era filtro.** A hipótese natural — personagem arquivada sobrando numa segunda lista — não se sustentou: a lista tem uma fonte só (`order`, filtrada por `archived_at is null` no servidor, e `forget()` tira dela na hora). A causa era o helper `revealed()`, que esconde por **opacidade**: um título invisível continua sendo um título de altura cheia, e três deles somavam uma coluna de nada entre os retratos e os ícones de input. Como a Natany era a última da lista, o vão que sobrou depois dela ficou exatamente onde ela estava — daí a leitura de que a linha tinha ficado.

**A correção é mais que "esconder direito": o título vira faixa.** Fechado, cada seção é um fio de 1px; aberto, é o nome da seção. Mesma altura nos dois estados, então nada abaixo se move quando o trilho abre. Um vão sem ícone não lê como "texto que você ainda não vê" — lê como item faltando, que é a conclusão de quem acabou de arquivar alguém.

**O retrato lia o rascunho enquanto a âncora do `@` lia a versão.** Essa é a que valia mais do que aparentava. `sheetAnchorSlots` sempre tirou a folha de `activeVersion`; o hook do retrato tirava de `entities.sheet`. A Luna estava exatamente nesse estado no dia: `2c88aadb…` no rascunho, `3027e537…` na v3 que a menção resolve. **A tela mostrava uma folha e o modelo recebia outra.** Agora as duas leem a versão congelada — e o retrato passa a significar uma coisa checável: existe folha pronta para gerar. Inicial significa que não existe, seja por não haver versão, seja por a versão não ter folha ainda; as duas metades são honestamente "ainda não dá para chamar por `@` e ter imagem".

**E o nome do projeto contava em vez de numerar.** `createProject` nomeava por *contagem* + 1: apague a aba do meio de três e a próxima nasce "2" de novo. O banco tinha um único projeto chamado "Projeto sem título 2" — a mesma aritmética pela outra face. Agora o nome é o maior número já usado + 1, lido de **todos** os projetos, inclusive os renomeados. Número não se reaproveita: reusar o nome de um projeto apagado hoje de manhã é como duas coisas diferentes acabam com um nome só numa anotação ou numa lembrança.

### 11/08/2026 — Fase 1 revalidada: o buraco era carregamento, e o avatar era o Next.js

A validação do Jorge derrubou o item 1b com dois sintomas, e **os dois diagnósticos iniciais — o dele e o meu — estavam errados**. Fica registrado inteiro, porque o valor está no método e não no conserto.

**Sintoma 1 · "a Luna vira um slot vazio no trilho fechado, sem foto e sem inicial".** A hipótese natural era deslocamento de índice: a Natany arquivada empurrando os retratos. Não era — o mapa de retratos é por `character.id` e a Luna aparecia na posição certa, entre Aria e Soraia. **O que faltava era o conteúdo, não o lugar.** O `Portrait` trocava as iniciais pelo `<img>` no instante em que a *URL* chegava, não quando a *imagem* chegava, e um `<img alt="">` ainda baixando desenha uma caixa vazia. A folha da v3 tem 2,4 MB e era um arquivo **novo** para o navegador (a de antes vinha do rascunho e já estava em cache), então a janela de nada durou segundos. Fechado ele fotografou durante o download; aberto, um segundo depois, já tinha chegado.

**A correção é pintar as iniciais por baixo, sempre.** Três estados — sem imagem, imagem a caminho, imagem quebrada — passam a ter a mesma resposta, sem nenhuma flag para manter sincronizada. E o terceiro estado não é hipotético: as URLs são assinadas por uma hora, então um canvas aberto no almoço volta com todos os links mortos. Nesse caso o Chrome ainda desenhava o ícone de imagem rasgada por cima das iniciais, então o `<img>` que falha sai da página — guardando **qual link** falhou, não um booleano, para que um link novo seja uma tentativa nova sem precisar de efeito para limpar estado.

**Sintoma 2 · "o ícone do Input de Character Sheet virou um avatar com N".** Minha primeira hipótese foi bundle corrompido — eu tinha rodado `npm run build` com o `npm run dev` do Jorge no ar, e os dois escrevem no mesmo `.next/`. Errado também, e só dava para saber olhando: com dev limpo e build novo, o "N" continuou lá. **Era o indicador de devtools do Next.js**, um círculo fixo no canto inferior esquerdo da janela — que é exatamente onde fica o último item do trilho. A prova foi abrir o trilho: o "N" ficou parado enquanto a barra crescia de 56px para 264px, e passou a cobrir o ícone do *Input de Pose/Ângulo*. O que mudou na Fase 1 foi o ritmo vertical do trilho, então o badge passou a cobrir outro ícone.

Duas evidências mataram a leitura de "avatar" antes mesmo do teste: as iniciais de uma personagem de nome único são **duas** letras (`initialsOf("Natany")` → "NA", como JU, MA, AR, SO, TA), e o badge tinha uma só; e a Natany não está em store nenhum desde que foi arquivada. O badge foi desligado (`devIndicators: false`): uma marca que só existe no ambiente onde a tela é validada é uma marca que só pode atrapalhar a validação.

**O princípio, que vale para além destes dois:** um sintoma visual descreve *onde dói*, nunca *o que quebrou*. As duas hipóteses aqui eram plausíveis, coerentes com o que tinha acabado de mudar, e ambas custariam uma correção inútil se tivessem sido implementadas direto. O que separou uma da outra foi abrir o navegador — que é justamente o que a emenda do ritual abaixo institui.

### 11/08/2026 — Emenda ao ritual: quem valida o que não gera 🔁 mudança de método

Até aqui, todo teste de navegador era do Jorge. A emenda separa por **risco**, não por tipo de tarefa:

- **Tarefa sem geração** — zero Sparks, sem tocar em ledger, compilador ou escrita no banco: **o Claude valida no navegador**, em `localhost:3000`.
- **Evidência é obrigatória**: um screenshot por item do roteiro de teste, colado no resumo. *"Conferi e passou" sem print não vale* — é exatamente a frase que o placar do Canvas 4 já tinha pegado escrevendo cheque sem fundo.
- **O commit continua esperando o ok do Jorge**, dado sobre os prints.
- **Qualquer item que envolva geração ou dado financeiro volta para o Jorge**, como sempre.

O motivo é o custo do ciclo, medido neste mesmo dia: o item 1b voltou com dois sintomas, e nenhum dos dois era o que parecia. Um ciclo de correção às cegas — Claude conserta o que imagina, Jorge revalida, e descobre-se que o alvo era outro — gasta duas rodadas para produzir zero informação. Abrir o navegador custou cinco minutos e matou as duas hipóteses erradas de uma vez.

**A regra de evidência é o que impede a emenda de virar autoindulgência.** Delegar o teste para quem escreveu o código só funciona se o teste produzir algo que outra pessoa possa conferir sem repetir o trabalho. O print é isso: ele não prova que o Claude testou, prova que a tela está do jeito que a frase diz.

### 11/08/2026 — Item 1d: o editor abre no que a `@` resolve 🔁 reversão da §5

A tela da personagem abria no **rascunho** — "o caderno, nunca um quadro na parede". A reversão troca o padrão: abre na **versão ativa, em somente leitura**.

**A regra antiga otimizava para o ato de editar; a nova otimiza para a pergunta com que as pessoas chegam**, que é "quem ela é agora?". E "agora" tem exatamente uma resposta: a versão que o `@luna` resolve. Abrir no rascunho respondia outra coisa — quem ela *pode vir a ser* — e respondia calada, então um rascunho que ninguém lembrava de ter deixado aberto passava por ser a personagem.

Três peças, e a terceira é a que faz a reversão não incomodar:

1. **Abre na versão ativa.** Sem fetch: o snapshot ativo já viaja com a personagem desde `loadCharacters`, o que faz disto uma mudança de uma linha em vez de um estado de carregamento. Personagem sem versão abre no rascunho, como tudo abria antes.
2. **Clicar em qualquer campo leva ao rascunho, com uma linha dizendo onde você está.** Campo desabilitado não emite evento — sem uma camada por cima, o gesto honesto (ir no campo que se quer mudar) seria respondido por nada acontecer, e nada acontecendo ensina que o editor está quebrado. A camada é um `<button>` de verdade, então o caminho do teclado é o mesmo caminho.
3. **Selo quando existe rascunho não congelado**, com atalho. Este é o contrapeso: o risco inteiro de mostrar o congelado primeiro é alguém concluir que o trabalho não salvo sumiu. O selo diz que não sumiu, e leva até ele em um clique.

E "Editar" **não copia nada** — mostra o rascunho como ele já está. É por isso que é seguro dispará-lo com um clique perdido: o pior caso é a pessoa olhar o próprio trabalho não salvo, que é justamente o que o item existe para não deixar ninguém perder de vista. Quem copia é o "Carregar no rascunho", que continua sendo o único dos três botões capaz de destruir trabalho — e continua perguntando antes.

### 11/08/2026 — D2 · foto de perfil escolhível por personagem 📌 escopo registrado, exige migration

Aprovado em conceito, **fora da D1** por exigir migration. O padrão continua sendo a folha da versão ativa (a regra que a Fase 1 acabou de instalar); o que a D2 acrescenta é um **override opcional gravado na entidade**: qualquer geração daquela personagem, ou um upload.

**O avatar é da personagem, não da versão** — e é essa frase que decide onde a coluna mora. A folha muda a cada versão porque ela *é* a identidade congelada; o avatar é como a pessoa quer ver a personagem na lista, e trocar de versão não é motivo para o rosto na barra lateral mudar sozinho. Por isso a coluna vai em `entities`, nunca em `entity_versions`.

### 11/08/2026 — Emenda da emenda: evidência com endereço e nome

A regra do print, um dia depois de existir, ganhou a parte que faltava: **onde ele fica e como se chama**. Os prints da Fase 1 foram parar numa pasta de temp com timestamp no nome — serviram para a conversa daquela hora e são inencontráveis na semana seguinte.

A partir da Fase 2: `scratchpad/evidencias/<etapa>-<fase>/`, um arquivo por item do roteiro, com **nome descritivo do que ele prova** (`trilho-fechado-luna-foto.png`, não `screenshot-1786476894571-11.png`), e a lista de caminhos no resumo. Fora do repositório, como todo artefato de validação, então nunca entra em commit por acidente.

**O nome do arquivo é metade da evidência.** Um print chamado `screenshot-11` obriga quem for conferir a abrir os onze para achar o que interessa — e um print que ninguém abre é indistinguível de um print que não existe, que é exatamente o buraco que a regra do "sem print não vale" veio tapar.

### 11/08/2026 — Fase 2: um vocabulário só para a faixa e o histórico

O sintoma era um tooltip errado; a causa era mais larga. **Todo card de input carimba o id do seu node como id de grupo** — foi assim que "cortar este fio tira estas imagens" ficou confiável, mesmo quando a mesma foto chega por dois cards. Só que a faixa lia `grupo ⇒ produto`, e um grupo de um continua sendo um grupo. Resultado: a folha de um Input de Character Sheet aparecia como **"Produto:" com nome vazio**, a moldura tracejada de "estas várias são uma coisa só" cercava fotos sozinhas, o `✕` oferecia "remover o produto inteiro" para uma imagem só, e o painel anunciava "Tipo fixo: Produto" para qualquer card.

**A correção é uma tabela, não uma cadeia de `if`.** `referenceSourceLabel` responde "de onde isto veio" em duas formas — curta para uma lista que já disse "Imagem 2 ·", longa para um tooltip que aparece sem contexto nenhum — e as duas telas leem dela. Duas tabelas seriam duas chances de a faixa e o histórico chamarem o mesmo card por nomes diferentes, que é exatamente o defeito que a fase veio consertar.

**No canvas a resposta é exata; no histórico ela é reconstruída — e isso é de propósito.** A referência viva carrega `inputType`, o tipo do node que a entregou, reescrito a cada edição pelo mesmo `syncInputInto` que já mantém o rótulo do grupo. Uma geração da semana passada não tem esse campo: ela gravou o que o compilador precisava (`papel`, `tipo`, `grupo`), não o que a interface ia querer dizer depois. Então a mesma tabela lê os quatro tipos das marcas que existem — `papel` nomeia folha e pose, `tipo: "produto"` nomeia o produto, e o que sobra é imagem. **Nada é inventado e nada é reescrito**: uma linha antiga continua dizendo exatamente o que dizia.

**A folha da menção virou imagem 1 nos dois lugares.** Na faixa, uma miniatura tracejada sem `✕` e sem chip; no "Ver prompt", uma linha própria antes das outras. Ela nunca esteve em `referencias` — mora em `personagem.folha_asset_id`, porque não é input de referência —, e o efeito colateral era uma lista que começava em "Imagem 2" sem nada explicando o 1. O contador já dizia "a folha conta uma"; agora dá para ver a imagem que ele conta. **Um número correto que ninguém consegue conferir é um número em que se acredita, não um que se sabe.**

E o par PT→EN dos ajustes de cena ganhou uma seta. `Sorriso aberto` e `warm open smile` estavam em linhas coladas a 10px, e a leitura — ou o copiar e colar — produzia `Sorriso abertowarm open smile`. Uma seta custa um caractere e diz o que o layout só insinuava: **isto virou aquilo**. Junto veio o passe de legibilidade: corpo de 12–14px no lugar de 10–11px e o diálogo mais largo, porque as cláusulas em inglês são frases longas e a coluna estreita transformava cada uma em quatro linhas irregulares. Um registro que existe para ser conferido tem que ser legível — senão ele é um arquivo, não uma prova.

### 11/08/2026 — Fase 3 · a menção vira sujeito antes de traduzir

A menção era **apagada** da cena antes da tradução, e a justificativa era boa: quem ela é já foi dito, longamente, pelo bloco de identidade; o que sobra é o que ela está fazendo. O que ninguém tinha medido é que sobrava uma frase **sem sujeito** — e um tradutor que recebe frase sem sujeito não devolve frase sem sujeito, ele inventa um.

Três gerações reais, colhidas do banco antes de escrever uma linha de código:

| escrito | o que era traduzido | o que voltou |
|---|---|---|
| `@luna está no seu quarto gamer` | "está no seu quarto gamer" | *"is in **their** gamer room"* — e *"in **his**"* noutra rodada |
| `Duas imagens da @luna mostra ela…` | "Duas imagens **da mostra** ela…" | *"two images from **the exhibition**"* |
| `a @luna no seu quarto gamer` | "**a** no seu quarto gamer" | *"**at** in her gamer room"* |

O segundo é o mais claro: "da @luna" virou "da mostra", e *mostra* em português também é substantivo. Nada quebrou — o tradutor recebeu uma frase quebrada e fez o melhor que dava.

**A correção separa duas perguntas que estavam sendo respondidas pela mesma frase.** Quem decide se a cena está vazia continua sendo o texto **sem** a menção — é isso que faz `@luna` sozinha significar "me mostra ela", com traje canônico e padrões, e essa metade não podia virar. Quem vai para o tradutor passa a ser o texto **com** o sujeito no lugar da menção. Duas funções, duas perguntas, e nenhuma delas conseguia responder as duas.

**Três formas por gênero, porque o português solda as preposições.** `de + ela = dela`, `em + ela = nela`, e um artigo antes da menção já faz o trabalho que o pronome vai fazer. Pôr o pronome cru depois da contração ("Duas imagens da ela") trocaria uma frase quebrada por uma agramatical, e o tradutor chutaria de novo. O gênero vem da **versão congelada**, como tudo que a menção resolve; sem gênero decidido, o sujeito é `a pessoa` — substantivo e não pronome, porque não há pronome neutro assentado em português e inventar um poria no meio da cena uma palavra que o modelo nunca viu.

**O compilador continua função pura.** Tudo aqui é tabela fechada e consulta: sem rede, sem relógio, sem aleatoriedade. E vale dizer o que isto **não** faz: a tradução continua sendo chamada de modelo e continua não sendo determinística — a prova disso está na primeira linha da tabela acima, a mesma frase virando "their" e "his". O que a substituição remove é a **ambiguidade que obrigava o modelo a chutar**, não o chute.

**Provado antes de gastar Spark.** Dois harnesses `npx tsx` em `scratchpad/evidencias/d1-fase3/`: um exercita a função pura contra as três frases reais mais as contrações (16 casos), outro roda o `buildCanvasPrompt` inteiro e verifica o que mais importava — que `@luna` sozinha **continua** trazendo o traje canônico e os padrões, que a cena dirigida continua sem eles, e que duas compilações da mesma entrada são idênticas. Só depois disso é que uma geração paga foi pedida.

E o registro ganhou `mencao_sujeito: { handle, sujeito }`. A cena compilada não contém mais a menção, então **sem essa linha nada no registro consegue dizer quais palavras da cena eram a personagem** — e um registro que não sabe responder isso é um registro que envelhece em falso. Gerações anteriores leem `null`, que é a verdade sobre elas: naquela época não havia sujeito nenhum para gravar.

**Validado com geração paga, e a medição entregou um achado.** Três gerações do Jorge (150 ⚡, mais uma recusa de política cobrada 0 ⚡) mostram os três estragos mortos: `Ela está…` → *"she is in her gamer room"*, `Duas imagens dela…` → *"two images of her are in her gamer room"*, `Ela no seu quarto gamer` → *"she in her gamer room"*. Nas quatro linhas, `mencao_sujeito` gravado.

**E uma delas mostra o que a Fase 3 não conserta.** Mesma frase, mesmo sujeito substituído, um minuto de diferença: numa rodada saiu *"in **her** gamer room"*, na outra *"in **his** gamer bedroom"*. O sujeito estava certo nas duas (*"two images of her"*) — o que sobrou é o **possessivo "seu"**, que em português é ambíguo (dele / dela / seu de você) e continua sendo chutado pelo tradutor.

O placar honesto, então: **o vazamento de gênero morreu no sujeito e continua vivo, menor, no possessivo.** Não é regressão — é a mesma classe de problema num lugar que esta fase não tocou, e fica escrito aqui ao lado da promessa que ela cumpriu, porque uma medição que contradiz metade do que se ia dizer vale mais do que a metade que confirma.

### 11/08/2026 — Fase 3b · o possessivo, e uma regra que é quase toda recusa

Adendo aprovado à D1, saído da medição da Fase 3: com o sujeito já certo, `Ela está no seu quarto` voltou *"in **her** gamer room"* numa rodada e *"in **his** gamer bedroom"* na seguinte. `Seu` é ambíguo por construção — dele, dela ou seu de você — e **um tradutor diante de ambiguidade não devolve ambiguidade: ele escolhe.** Trocar por `dela`/`dele` tira a escolha da mesa.

**O custo dos dois erros não é simétrico, e é isso que define a regra.** Deixar ambíguo é barato: o modelo às vezes acerta, e quando erra, erra do jeito que já errava. Reescrever errado é caro: o modelo **obedece**. "No quarto do seu namorado" reescrito com o dono trocado não fica estranho — fica bem-formado, convincente e sobre outra pessoa. Por isso a instrução do Jorge era "na dúvida, não reescrever", e por isso a maior parte do arquivo é a definição de dúvida.

Cinco condições, todas obrigatórias, e cada uma existe por um caso concreto:

| condição | o caso que ela impede |
|---|---|
| uma pessoa só na frase | `no quarto do seu namorado` — dois donos possíveis |
| artigo antes do possessivo | `ajeita seu cabelo` → `ajeita cabelo dela`, substantivo pelado; inserir o artigo certo exigiria saber o gênero do substantivo |
| sintagma que termina onde dá para ver | `no seu quarto grande cheio de luzes` — sem saber onde acaba, o `dela` cai no meio |
| nada de `de/do/da` logo depois | `na sua casa da praia` — a preposição continua o sintagma |
| nada de `você` na frase | aí `seu` é de você, e é |

**A lista de substantivos de pessoa é fechada e incompleta, e isso é seguro porque ela só recusa.** Uma palavra que falta nela não vira reescrita errada por isso: ainda precisa passar pelas outras quatro condições. Uma lista incompleta que *permitisse* seria outra história.

**Cobertura medida antes de gastar Spark, contra os prompts reais.** Dos 25 prompts distintos que existem em `generations`, **11 usam possessivo** (44% — não é caso de borda). A regra reescreve **8 dos 11 (73%)**, e as três recusas são o mesmo caso: `vestindo seu biquíni novo`, sem artigo antes. É vocabulário central deste produto — roupa —, então o buraco é conhecido e não é pequeno; fica ambíguo de propósito, porque a alternativa seria adivinhar o gênero de cada substantivo do português.

Três harnesses `npx tsx` em `scratchpad/evidencias/d1-fase3b/`, e **metade dos casos do principal são casos que a função tem que recusar** — um harness que só testa o que a função faz não testa a parte que decide se ela é segura.

**Validado com geração paga, e a prova é estrutural — não estatística.** `@luna está no seu quarto gamer, com cores rosa e azul` gravou `cena_pt = "Ela está no quarto gamer dela, com cores rosa e azul"`, `possessivos: 1`, e voltou *"she is in **her** gamer room"* nas duas rodadas (uma delas recusada pelo provedor, cobrada 0 ⚡ — e o registro é gravado mesmo assim, que é como se lê o inglês dela).

**O que isso prova é que não sobrou escolha para o tradutor fazer**: `no quarto gamer dela` não vira "his" sem o modelo se contradizer dentro da própria frase, enquanto `no seu quarto` admitia "his" legitimamente. A ambiguidade não foi combatida — foi removida da entrada.

**O que isso não prova é queda de taxa de erro.** Foram duas rodadas, e a frase testada já tinha saído "her" na única vez que rodou antes; a frase que de fato virou ("Duas imagens…", que deu *"in **his** gamer bedroom"*) não foi regerada. Duas rodadas não são amostra, e chamar isso de "erro reproduzido e corrigido" seria inventar um dado. O teste extra foi dispensado com motivo: uma rodada a mais também não seria amostra, e **`mencao_sujeito.possessivos` acumula o dado real no uso normal** — se um "his" aparecer numa frase reescrita, a investigação começa com caso concreto em vez de com estatística fabricada.

### 11/08/2026 — Backlog · possessivo N2: dicionário de gênero do domínio 📌 registrado, com critério de saída

As três recusas medidas na 3b são todas o mesmo padrão: **possessivo sem artigo antes** — `vestindo seu biquíni novo`, `de sua casa simples`. A reescrita exigiria inserir o artigo (`vestindo o biquíni novo dela`), e o artigo certo exige o **gênero do substantivo**, que hoje seria adivinhação.

A saída conhecida é um **dicionário fechado e curado dos substantivos deste domínio** — biquíni (m), vestido (m), saia (f), blusa (f), colar (m), bolsa (f), maquiagem (f) — pequeno, específico e verificável, no espírito de todas as outras listas fechadas da casa. Um dicionário curado não é adivinhação; é a mesma decisão que o `SUBJECT_BY_GENERO` já toma, um nível abaixo.

**Critério de saída, para não construir sobre suposição:** vale a pena quando recusas desse padrão estiverem **acumulando nos prompts reais**. Hoje são 3 em 11 — o suficiente para registrar, não o suficiente para gastar um ciclo. O contador está no lugar certo: cada geração grava `mencao_sujeito.possessivos`, e as recusas são a diferença entre prompts com possessivo e possessivos reescritos.

### 11/08/2026 — Fase 4 · Recentes e Galeria: o histórico que já existia, com onde olhar

Última fatia da D1, e nenhuma das duas telas guarda dado novo: as gerações estão em `generations` desde a Fase 0, com `project_id` e `node_id` preenchidos desde o Canvas 4. O que faltava era **onde olhar** — e é por isso que o ciclo inteiro fechou sem uma migration.

**A faixa "Recentes" lê do banco, não do grafo.** O bloco guarda apenas a última leva; tudo antes dela existia só como cartão Resultado no canvas. Quem arruma o canvas apagando cartões perdia o rastro **de vista** — nunca de fato. Quatro miniaturas por `project_id + node_id`, e a dependência do carregamento é a própria lista de ids salvos: ela muda exatamente quando este bloco produziu algo, sem um contador à parte que alguém teria de lembrar de incrementar.

**Promover é ver, não gravar** (decisão do Jorge). Clicar numa miniatura põe a imagem na moldura e escreve nada: o projeto continua guardando a última leva, a próxima geração devolve a moldura sozinha, e uma linha na faixa diz em que estado a pessoa está. **Uma tela que reescrevesse o documento a cada olhada obrigaria a pensar antes de olhar** — o contrário do que uma faixa de recentes existe para fazer.

**A Galeria é um modo do seletor, não uma segunda tela.** Mesma grade, mesma rolagem, mesma paginação; muda de onde vem a lista, o que o clique faz e o rodapé. Duas telas iguais menos um botão são duas telas que divergem na primeira vez que alguém mexer numa delas — e este ciclo inteiro nasceu de divergências assim (a faixa chamando tudo de "Produto:", o "Ver prompt" não rotulando nada).

**E ela nasce filtrada por projeto**, que era o pedido do Jorge com um motivo de arquitetura atrás: é o alicerce do escopo por projeto da D2 e do painel futuro. Filtro acrescentado depois é filtro que precisa ser adicionado em toda tela que já existia. Medido na validação: **29 gerações deste projeto na galeria, 3 fora dele** — as folhas canônicas, que nascem no editor da personagem e não têm `project_id`. É o recorte certo: folha é identidade, não trabalho deste projeto, e continua alcançável pelo seletor de referências, que lista `assets` e não gerações.

**Dois bytes NUL no meio de um template literal.** Achados de raspão nesta fase: `reference-picker.tsx` tinha `\0` onde deviam estar espaços, em `` `${filter}\0${query}` ``. Nunca quebrou nada — como separador, um NUL funciona igual — mas é o tipo de coisa que transforma um arquivo em binário para o `git diff` e faz uma busca por texto falhar sem explicar por quê. Varredura no `src/` inteiro: eram os dois únicos.

### 11/08/2026 — Etapa D1 encerrada: quatro fases, dois adendos, nenhuma migration

O ciclo entregou o que abriu para entregar, e o placar cabe numa tabela:

| fase | o que entrou | como foi provado |
|---|---|---|
| **1** | vão do trilho, retrato da versão congelada, nome de projeto que não se repete | navegador (Jorge, depois Code) |
| **1d** 📌 adendo | editor abre na versão ativa, em leitura; clique em campo leva ao rascunho com aviso; selo de rascunho pendente | navegador, três prints |
| **2** | tooltip por tipo, âncora como imagem 1, "Ver prompt" legível e espelhado | navegador, quatro prints + dump do DOM |
| **3** | a menção vira sujeito antes de traduzir | 2 harnesses (16/16 e 6/6) + 3 gerações pagas |
| **3b** 📌 adendo | possessivo determinístico, quase todo recusa | 3 harnesses (25/25, 73% de cobertura real) + 1 geração paga |
| **4** | faixa "Recentes" e Galeria filtrada por projeto | navegador, seis prints + conferência no banco (29 · 3) |

**Zero migrations, como o ciclo pedia** — e isso não foi sorte: `generations` já tinha `project_id` e `node_id` desde o Canvas 4, e a Fase 4 inteira é dar **onde olhar** para um histórico que já estava gravado. As três colunas novas de comportamento (`inputType` na referência, `mencao_sujeito`, `possessivos`) moram em jsonb que já existia, e linhas antigas leem `null` — que é a verdade sobre elas.

**Custo de validação paga: 200 ⚡ em 4 imagens**, mais 2 recusas de política do provedor cobradas 0 ⚡. Tudo nas fases 3 e 3b, as únicas que tocaram o compilador.

**Duas emendas de ritual nasceram aqui, e as duas nasceram de um erro concreto.**

A primeira: **tarefa sem geração é validada no navegador pelo Code**, com um print por item, em `scratchpad/evidencias/<etapa>-<fase>/`, com nome que diz o que o print prova. Ela nasceu do item 1b, que voltou da validação com dois sintomas — e nenhum dos dois diagnósticos iniciais estava certo, nem o do Jorge nem o meu. Um ciclo de correção às cegas gasta duas rodadas para produzir zero informação; abrir o navegador custou cinco minutos e matou as duas hipóteses erradas de uma vez. A parte do **nome do arquivo** veio uma emenda depois, quando os prints da Fase 1 se provaram inencontráveis na semana seguinte: um print que ninguém acha é indistinguível de um print que não existe.

A segunda: **nunca rodar `npm run build` com o `npm run dev` no ar** — os dois escrevem no mesmo `.next/`. Essa nasceu de eu ter feito exatamente isso e passado a investigação seguinte perseguindo a hipótese errada (bundle corrompido) para um sintoma que era o **badge de devtools do Next.js** parado em cima do último ícone do trilho.

**O que o ciclo ensinou, e vale além dele:** um sintoma visual descreve *onde dói*, nunca *o que quebrou*. Três vezes neste dia a causa estava a um passo de onde a queixa apontava — o vão do trilho era altura invisível e não filtro; o "avatar" era um badge de ferramenta; o "Produto:" em tudo era todo card carimbando id de grupo. E as três só foram encontradas porque alguém abriu a tela em vez de deduzir dela.

### 11/08/2026 — Etapa D2 · Fase 0: a personagem é do usuário, o vínculo é do projeto

A D1 fechou com a Galeria já filtrada por `project_id`. A D2 estende o escopo por projeto às personagens — e o princípio que rege a etapa inteira é o que decidiu a forma da tabela: **a personagem é entidade do usuário, única. Nunca do projeto.** Uma `@luna`, uma folha, um histórico de versões, um rastro financeiro. O que nasce agora é o **vínculo**.

Isso não é preferência de modelagem; é o que o schema já afirmava. `entities_handle_unique_per_user` faz do handle um nome do **usuário**, não do projeto: não existem duas `@luna`. Logo "esta personagem trabalha neste projeto" só pode ser uma tabela de ligação.

E a consequência de produto é o coração da etapa: **desvincular não é arquivar.** Desvincular é leve e reversível — ela segue viva na galeria e nos outros projetos; arquivar continua sendo o ato global, com a confirmação em dois painéis que já existe. Duas ações, dois pesos, duas UIs.

**A investigação encontrou a coluna que parecia ser a resposta, e era a armadilha.** `entities.project_id` existia desde a Fase 0, com o comentário oficial "nulo = vale em todos os projetos; preenchido = escopo daquele projeto". Nunca foi usada: todas as linhas nulas, e `createCharacter` escrevia `null` de propósito. Implementar a D2 com ela era o caminho de menor esforço aparente — e o FK dela é `on delete cascade`, enquanto `deleteProject` apaga de verdade. A cascata medida:

| passo | o que some |
|---|---|
| `delete from projects` | a personagem, pela coluna `project_id` |
| cascata em `entity_versions` | os retratos congelados, v1…vN |
| cascata em `generations.entity_id` | **todas as imagens em que ela apareceu** |
| `ledger_transactions.generation_id` é `set null` | o dinheiro fica no livro apontando para o nada |

**Débitos órfãos num livro append-only** — a única coisa que um registro financeiro nunca pode ter, e exatamente o cenário que o comentário de `archiveCharacter` já descrevia como impensável. A coluna foi derrubada, sem DEPRECATED: duas maneiras de dizer a mesma coisa, uma delas com esse buraco, a um `git grep` de distância de quem for escrever a próxima tela.

**A posse é garantida por chave composta, não por trigger.** `project_entities` tem `user_id` desnormalizado e duas FKs que o compartilham — `(project_id, user_id) → projects (id, user_id)` e `(entity_id, user_id) → entities (id, user_id)`. É o Postgres que recusa vincular o projeto de um ao personagem de outro. É o precedente exato do `entities.active_version_id`, que usa a mesma técnica pelo mesmo motivo.

**Sem política de UPDATE**, de propósito: não há o que atualizar numa linha que *é* o vínculo. Revincular é inserir de novo — e a diferença importa, porque um UPDATE deixaria aberta a única operação que esta tabela não deve saber fazer, que é mover um vínculo de projeto.

**Backfill all↔all, incluindo a arquivada.** **Sete** personagens × um projeto = **sete linhas** — as seis ativas mais a arquivada `@natany`; o produto legado `@pijama` ficou de fora, como manda o `where kind = 'character'`. (O plano dizia "seis", contando só as ativas e dizendo "incluindo a arquivada" na mesma frase: a migration estava certa, a aritmética do resumo é que não somou. Conferido no banco depois de aplicada.) É exatamente o comportamento de hoje, então nada some de nenhuma tela e nenhum canvas existente quebra. A alternativa considerada — inferir o vínculo pelas gerações reais — deixaria `@aria` e `@soraia` de fora, porque nunca geraram nada, sumindo-as do único projeto que existe. **O erro barato vence o caro:** um vínculo a mais é um clique; uma personagem desaparecendo de um canvas que a usa é uma investigação.

**E `cover_asset_id` ganhou o dono que faltava.** A coluna existia desde a Fase 0 e nunca teve leitor. Vira o **avatar** da Fase 3 — em `entities` e não em `entity_versions`, porque avatar é apresentação e congelar uma versão nova não deve mudar a cara dela. O `on delete set null` que ela já tinha entrega de graça a regra "remover o avatar volta ao padrão".

#### A ordem de aplicação, e por que ela é a metade que importa

Duas travas desta etapa moram no banco, e **as duas só são seguras se subirem depois do código que as torna inalcançáveis.** É a mesma regra, aplicada duas vezes.

**1. O `drop column` exigiu commit preparatório.** `createCharacter` escrevia `project_id: null`; escrever em coluna que não existe é erro do PostgREST, ou seja, criar personagem pararia de funcionar. A janela foi fechada pela ordem — código sobe, Vercel publica, migration é aplicada — e o que a torna segura é que a mudança é **correta nos dois esquemas**: a coluna era nullable e sem default, então omiti-la grava o mesmo null. Não existe estado em que o código novo esteja errado; existe uma única combinação proibida, *banco novo com código velho no ar*, e a ordem a elimina.

**2. O backstop `GN006` foi adiado para a Fase 2 — e o adiamento é a decisão, não o atraso.** Ele estava aprovado para esta migration ("cinto e suspensório") e foi retirado dela ao ser escrito. `supabase db push` aplica todos os arquivos pendentes de uma vez, então um `GN006` escrito agora sobe agora — quando a checagem da aplicação ainda não existe. Nessa janela, um projeto novo (que nasce sem vínculos, e é o que a etapa quer) faria qualquer `@` bater no `GN006`. Só que `GN006` mora no `record_generation`, chamado no **passo 11** do `runCanvasGeneration`: **depois de o provedor ter gerado e sido pago.** O código destrói o asset e o arquivo, então o usuário não é cobrado — mas a imagem foi paga e foi para o lixo.

É a mesma armadilha que o comentário do `GN005` já documentava: *"a recusa chega depois de a imagem existir, ou seja, depois de o Google ter sido pago por ela."* **Um suspensório que sobe antes do cinto não é suspensório — é o cinto, no pior lugar possível.**

**A janela sem enforcement fica registrada aqui, porque ela existe de verdade:** entre esta migration e o deploy da Fase 2, o `@` continua resolvendo qualquer personagem do usuário, vinculada ou não. Nada quebra e nada é cobrado errado — é o comportamento de hoje, que ninguém prometeu ter mudado ainda. O que muda em Fase 2 é a recusa, e ela nasce onde é de graça (passo 2, antes do saldo, antes da tradução, antes do provedor). O `GN006` entra como **item 2.5**, arquivo de migration próprio, aplicado **depois** do deploy da Fase 2.

**A invariante do `CLAUDE.md` também espera a Fase 2.** O texto que promete "`@` só resolve personagem vinculada ao projeto da geração" só pode ser escrito quando for verdade — uma invariante que descreve código que não existe é a pior linha que um documento pode ter.

### 11/08/2026 — Etapa D2 · Fase 1: o trilho passa a ser deste projeto

Cinco itens, e o primeiro era um pré-requisito que a investigação achou antes de a fase começar: **a lista de personagens não acompanhava a troca de aba.**

`Studio` não tem `key` e `useSeedArsenal` semeava com `useRef` + `useEffect(…, [])`. Trocar de aba é um `<Link href="/?p=…">`: o Server Component roda de novo e manda `props` novas, mas o `Studio` **não desmonta** — então o efeito nunca mais rodaria. Sem isso, a Fase 1 entregaria uma barra lateral mostrando as personagens do projeto anterior, e o defeito só apareceria na validação, disfarçado de "filtro que não funciona".

**A correção não foi re-semear a lista.** Re-semear resolveria a lista e quebraria outra coisa: `characters` carrega `draftStatus`, `revision` e `lastSavedAt`, e o editor é um overlay que sobrevive à troca de aba. Quem estivesse escrevendo perderia o rascunho no meio da frase.

Então são **duas semeaduras com dois tempos de vida**, e isso é o vocabulário da etapa virando código: a **lista é do usuário** e é semeada uma vez; o **conjunto de vínculos é do projeto** e é semeado a cada troca. O conjunto não carrega estado de ninguém — ele é só a resposta a "quem trabalha aqui" —, então re-semear sai de graça.

**E essa separação paga um segundo dividendo, que é o cartão do canvas.** Com uma lista só, "não está aqui" seria indistinguível de "não existe". Com as duas, o cartão de uma personagem desvinculada sabe dizer que ela tem conserto de um clique, em vez de dizer que sumiu. É a Fase 2 que escreve essa tela — mas ela só é escrevível por causa desta escolha.

**Dois vazios, porque são dois problemas.** Sem personagem nenhuma, o conserto é criar. Com seis e um projeto novo, o conserto é **trazer** — e dizer "crie a primeira" para quem tem seis é a tela contradizendo o que a pessoa sabe que tem.

**Criar dentro de um projeto vincula** (1.3), porque é o único momento em que a intenção é evidente sem perguntar nada. São duas escritas e não uma transação, de propósito: o precedente do `save_entity_version` existe porque um meio-caminho lá deixaria `@handle` apontando para o retrato errado — risco de correção. Aqui o meio-caminho deixa uma personagem que se traz de volta com um clique, e a resposta devolve `linked: false` em vez de fingir que deu certo.

**"Adicionar existente" (1.4) não lê nada do servidor**, e é o mesmo princípio de novo: a lista do usuário já está no navegador, porque a personagem não é do projeto. Buscar de novo criaria uma segunda cópia da mesma pessoa para as duas telas discordarem sobre qual está certa. A grade mostra **todas**, com as já vinculadas marcadas e sem ação — quem abre esse modal está perguntando "quem está neste projeto?" tanto quanto "quem falta?", e esconder metade da resposta obrigaria a fechar o modal para conferir o trilho.

**Validado no navegador, zero Spark, nove prints em `scratchpad/evidencias/d2-fase1/`.** O caso que mais importava foi o do rascunho, e ele tem um sinal que não admite dúvida: `lastSavedAt` ("rascunho salvo às 21:42") é estado **só do cliente** e o `seed()` o zeraria. Ele sobreviveu à troca de aba enquanto a lista ia de 1 para 6 — ou seja, os vínculos foram re-semeados e a lista não. As duas metades da tese numa observação só.

Conferido no banco ao fim: `@luna` vinculada aos **dois** projetos, `@teste-vinculo-d2` só onde nasceu. Uma personagem, dois vínculos — que é a etapa inteira em uma linha de SQL.

### 11/08/2026 — Etapa D2 · Fase 2: o `@` no escopo do projeto, e a recusa que não custa nada

Cinco itens, e o segundo é o que a etapa inteira vinha construindo.

**A lista de sugestões do `@` filtra, e isso não é suficiente.** A interface **não é fronteira de segurança**: uma menção digitada à mão, um prompt copiado de outro projeto ou uma aba aberta desde antes de um desvincular chegam ao servidor exatamente iguais a uma escolhida na lista. Então a recusa mora no servidor, e a lista existe para dizer "ela não está aqui" **antes** de a pessoa escrever a cena — não depois de clicar em Gerar.

**A recusa fica no passo 2 do `runCanvasGeneration`, e o lugar é aritmético.** Ali é antes da leitura do saldo, antes da tradução (que custa fração de centavo) e antes do provedor. Uma menção recusada não escreve linha em `generations`, não toca no ledger e não chama ninguém — **zero Spark, e não "quase zero"**. É o mesmo raciocínio que fez o preço por resolução ser conferido na aplicação em vez de deixado para o `GN005`: descobrir depois é descobrir com a imagem já paga.

**Medido, não suposto.** O teste rodou com exposição mínima (1K, quantidade 1, 50 ⚡ em risco) e os números de antes e depois são idênticos:

| | antes | depois |
|---|---|---|
| `generations` | 49 | **49** |
| `ledger_transactions` | 35 | **35** |
| `wallets.balance_cents` | 7750 | **7750** |
| `max(created_at)` das duas tabelas | 22:56:56 | **22:56:56** |

A frase que apareceu na tela ensina o conserto em vez de só dizer não: *"A personagem @luna não está vinculada a este projeto. Traga-a por 'Adicionar existente', no menu lateral — ela continua nos outros projetos."* As três coisas que alguém precisa saber, na ordem em que precisa: o que houve, o que fazer, e que não perdeu nada.

**Desvincular e arquivar são duas UIs porque são dois pesos.** Arquivar é global e não se desfaz pela tela: mora no editor, em vermelho, com dois painéis. Desvincular é local e se desfaz com um clique: mora na linha do trilho, sem vermelho, e o texto diz que é reversível. Apresentar as duas com a mesma cara faria a leve parecer a pesada — e o custo disso não é estético: quem hesita em desvincular por achar que vai perder a personagem simplesmente não usa o escopo por projeto, e a etapa vira uma tabela que ninguém preenche.

**O diálogo conta, e só conta o que existe.** A varredura é local e usa o `findMentions` que o servidor usa — o número na tela e a menção que o servidor recusa são uma leitura só da mesma frase. Na validação ele disse "1 cartão(ões) dela, 2 bloco(s) com @luna no prompt", e antes de a personagem ter cartão dizia só os blocos. "0 cartões e 0 blocos" seria ruído com cara de aviso: ensinaria a ignorar a frase justamente nas vezes em que ela traz um número que importa.

**E o cartão do canvas ganhou o terceiro estado que a Fase 1 tornou possível.** "Não encontrada" é o que uma personagem **arquivada** produz, e não tem volta pela tela. "Não vinculada" tem volta, e é um botão no próprio cartão. O cartão **fica** onde estava, com nome, retrato e fio: sumir com ele seria a segunda coisa que desvincular não faz — o desenho do fluxo é do usuário, e mexer nele por causa de um vínculo seria o produto reorganizando a mesa de trabalho de alguém sem pedir.

#### O `GN006` e a ordem de aplicação

O backstop no `record_generation` é o item 2.5, em **arquivo de migration próprio**, e sobe **depois** do deploy desta fase. A regra é a mesma da Fase 0, virada: *o código que torna a regra do banco inalcançável sobe primeiro.*

O motivo é que o `GN006` recusa no passo 11 — depois de o provedor ter gerado e sido pago. Com a checagem da aplicação no ar, ele nunca dispara. Sem ela, ele passa a ser a única checagem que existe, e vira exatamente o defeito que foi escrito para cobrir. **Um suspensório que sobe antes do cinto não é suspensório — é o cinto, no pior lugar possível.**

Detalhe que barateia a migration: a assinatura da função **não muda**, então é `create or replace` puro e as concessões sobrevivem — diferente de `20260809180000` e `20260810180000`, que acrescentaram parâmetros e tiveram de derrubar e reconceder.

**Validado nas duas metades, que é o que dá sentido a cada uma.**

O **caminho triste** foi no navegador pelo Code, zero Spark, sete prints em `scratchpad/evidencias/d2-fase2/`. Ele terminou com o banco onde começou: 7 vínculos, os mesmos 7 handles, 49 gerações, 35 lançamentos, saldo 7750.

O **caminho feliz** foi do Jorge, com Spark de verdade: `@luna` vinculada, 1K, uma imagem — `succeeded`, `sparks_charged: 50`, `@luna v4`, e **exatamente um** lançamento no ledger de 50 centavos. Saldo 7750 → 7700, gerações 49 → 50, lançamentos 35 → 36.

**As duas metades juntas são a prova; separadas, nenhuma das duas seria.** A recusa sozinha provaria que nada é cobrado — o que um botão quebrado também faria. A geração sozinha provaria que o caminho funciona — sem dizer nada sobre o que acontece quando ele não deve funcionar. Uma linha nova em cada tabela no caminho feliz, zero linhas novas em ambas no triste: é o par que mostra que a recusa é uma decisão e não uma falha.

### 11/08/2026 — Etapa D2 · Fase 3: o avatar, e um seletor que abria por baixo

O retrato passa a ser **avatar > folha congelada > iniciais**, e a palavra que rege a fase é *sobreposição*: o avatar não substitui a folha, passa na frente dela. Remover não deixa a personagem sem cara — devolve a folha, sem uma linha de código para lembrar disso, porque quem decide o retrato continua sendo `useCharacterPortraits` e não uma cópia guardada em algum lugar.

**Coluna nenhuma foi criada.** `entities.cover_asset_id` existia desde a Fase 0 e nunca teve leitor; a Fase 0 desta etapa só lhe deu um comentário. E o `on delete set null` que ela já tinha entrega de graça a regra "remover volta ao padrão" para o caso em que a imagem some do acervo.

**Fica em `entities` e não em `entity_versions`, de propósito: avatar é apresentação, não identidade.** Congelar uma v5 muda a folha que a menção ancora e não muda a cara que a pessoa escolheu para reconhecê-la numa lista de seis. As duas coisas mudam por motivos diferentes, então mudam em lugares diferentes.

**A escolha reusa o seletor de referências**, com escopo novo `avatar` e teto 1. Não é economia de código: o que a foto de perfil precisa é literalmente o que aquele modal faz — "envie um arquivo, ou pegue algo que você já tem" —, e um segundo seletor seria um segundo lugar para "10 MB" e "precisa ser imagem" divergirem. É o mesmo motivo pelo qual o editor de produto passou a usá-lo em vez de ganhar o seu.

#### O defeito que só a tela mostrou

Ao clicar em "Escolher foto de perfil" pela primeira vez, **não acontecia nada**. O seletor estava montado, no DOM, funcionando — e sendo pintado por baixo.

A causa: o editor da personagem é um `<dialog>.showModal()`, e um dialog modal vive na **top layer** do navegador, acima de qualquer `z-index` da página. O seletor era um `div` com `fixed inset-0 z-50`, o que bastava enquanto quem o abria era um node do canvas. O primeiro chamador vindo de dentro de um dialog encontrou o teto.

A correção é a receita que o próprio `SheetEditor` já usava: o seletor virou `<dialog>` nativo. A top layer empilha por ordem de abertura, então quem abre depois fica acima. De brinde vieram duas coisas que se faziam à mão — Escape fechando (agora por `onClose`, que cobre qualquer caminho de fechamento) e o foco preso dentro do modal.

**É a terceira vez nesta etapa que um sintoma apontou para o lugar errado**, e a terceira vez que abrir a tela custou minutos onde deduzir custaria rodadas. "O botão não faz nada" descrevia um componente que estava fazendo exatamente o que devia.

#### Validação

Zero Spark, doze prints em `scratchpad/evidencias/d2-fase3/`. A ordem foi provada com uma personagem de cada caso **no mesmo print** — `@julia` com avatar, `@luna` só com folha, `@aria` só com inicial —, nos cinco lugares que mostram retrato: trilho aberto, trilho fechado, cartão do canvas, lista do `@` e galeria de personagens.

Dois deles merecem nota. O **`@luna` é o caso decisivo**: ela tem folha, então dar-lhe um avatar prova que ele vence, e removê-lo prova que o retrato volta para a folha — as duas metades da regra numa personagem só. E a **lista do `@` não estava mostrando retrato nenhum** antes desta fase: chamava `Portrait` sem `src`, então todo mundo aparecia como duas letras, inclusive quem tinha folha. Reconhecer alguém por duas letras é pior justamente onde a escolha é rápida.

Os dois caminhos de escolha foram exercitados: galeria (`@julia`) e upload (`@marina`). Os avatares de teste foram removidos ao final e o banco terminou com `cover_asset_id` nulo nas seis, como começou.

### 11/08/2026 — Etapa D2 encerrada: uma personagem, muitos projetos

O ciclo entregou o escopo por projeto para as personagens sem que nenhuma delas deixasse de ser do usuário. O placar cabe numa tabela:

| fase | o que entrou | como foi provado |
|---|---|---|
| **0** | `project_entities` com posse por FK composta; `entities.project_id` derrubada; `cover_asset_id` vira avatar | conferido no banco depois de aplicada: 7 vínculos, coluna inexistente, uniques e índices criados, RLS sem UPDATE, `anon` sem grant |
| **1** | trilho por projeto, dois vazios, criar vincula, "Adicionar existente" | navegador, **nove prints** — e o rascunho sobrevivendo à troca de aba, provado por um campo que só existe no cliente |
| **2** | `@` no escopo, recusa no servidor, cartão "não vinculada", desvincular com diálogo que conta | **o par**: recusa com zero linhas novas em `generations` e `ledger_transactions`, geração com exatamente uma em cada. `GN006` aplicado **depois** do deploy, na ordem escrita |
| **3** | avatar > folha > iniciais, escolha por galeria e upload, retrato em cinco lugares | navegador, **doze prints**, zero Spark — mais a correção da top layer |

**Uma migration de schema e uma de função, nas ordens que a etapa descobriu que importavam.** As duas ordens são a mesma regra vista de dois lados: *o código que torna a regra do banco inalcançável sobe primeiro*. Na Fase 0 isso obrigou um commit preparatório antes do `drop column`; na Fase 2, adiou o `GN006` para depois do deploy. Em nenhum dos dois casos a ordem foi conveniência — nos dois, a ordem errada tinha um custo nomeável (criar personagem quebrada; imagem paga e jogada fora).

**Custo de validação paga: 50 ⚡, uma imagem.** Todo o resto foi navegador e consulta ao banco. O caminho triste da Fase 2 foi rodado com exposição mínima justamente porque o modo de falha dele *era* uma geração paga — e não foi.

#### 📌 Backlog · excluir asset da galeria

**Não existe caminho no produto para apagar uma imagem do acervo** — nem UI, nem ação de servidor. Uma imagem enviada por engano fica.

E não é um botão: **a exclusão precisa medir as referências antes de existir.** Um `asset` pode estar sendo apontado por uma geração (`generations.result_asset_id`), por um avatar (`entities.cover_asset_id`), por uma imagem canônica (`entity_images`, onde há trigger que torna imortal a citada por versão congelada) e pelos nodes de um canvas, que guardam `assetId` dentro do `graph` em jsonb — este último invisível para qualquer FK. Apagar sem medir produz exatamente o tipo de buraco que a coluna `project_id` produziria: molduras vazias em canvas antigos, retratos que somem sem explicação.

O desenho provável é o das personagens e dos produtos: **arquivar em vez de apagar**, com exclusão real só onde nada aponta. Fica registrado, não construído.

**Primeiro cliente:** o `avatar-de-teste-upload` que a validação da Fase 3 deixou. Um resto conhecido, com nome que se identifica, é melhor do que uma exclusão apressada — mas é um resto, e está anotado como tal.

#### A lição que a etapa repetiu, agora com três casos

**Um sintoma visual descreve onde dói, nunca o que quebrou.** A D1 já tinha escrito isso; a D2 acrescentou o terceiro caso e o padrão agora atravessa dois ciclos:

| a queixa | onde estava a causa |
|---|---|
| "o trilho tem um vão" | altura invisível de parágrafos com `opacity: 0` — não filtro |
| "apareceu um avatar estranho" | o badge de devtools do Next.js parado sobre o último ícone |
| "o botão não faz nada" | o seletor abria certo, e o `<dialog>` do editor o cobria pela **top layer** |

Os três têm a mesma forma: o componente acusado estava fazendo exatamente o que devia. E os três só foram encontrados porque alguém abriu a tela em vez de deduzir dela — o que é, palavra por palavra, o motivo pelo qual a emenda de ritual da D1 existe.

---

## Ciclo Dashboard — a tela inicial do sistema

### 12/08/2026 — Fase 1a · a rota decidida: `/` é o vestíbulo, o canvas muda para `/studio`

Até hoje, entrar no produto era cair num canvas infinito. Para quem já sabe o que
está fazendo, isso é o atalho ideal; para quem chega, é uma tela sem nada para
ler cuja primeira pergunta é "arraste um bloco". O ciclo abre a porta da frente:
`/` passa a ser o dashboard, e o canvas vai para `/studio?p=<id>`.

**A alternativa foi medida antes de ser descartada.** A opção conservadora —
dashboard numa rota nova, canvas intocado em `/` — parecia mais barata e não é:
para o dashboard receber quem entra, os quatro pontos de autenticação
(`signIn`, `signUp`, o proxy e o callback de e-mail) mudam de destino de
qualquer jeito. Ela pouparia três pontos e deixaria `/` sendo o canvas, ou seja,
pagaria quase o preço inteiro sem entregar o benefício: quem digita o endereço
puro continuaria caindo no plano infinito. **Dez pontos de toque, seis arquivos**,
foi o custo real da opção limpa.

O `?p=` continua sendo query param em vez de virar `/p/[id]`: assim a troca de
aba é uma string trocada, e a regra "`?p=` desconhecido cai na primeira aba"
segue onde sempre esteve.

**A armadilha, que era a única cara de verdade.** O `export const maxDuration = 60`
não era do canvas — é **configuração de rota**, e o comentário no próprio arquivo
registra que ele governa o tempo de toda Server Action usada naquela página. É
dali que vem o orçamento do motor de extração. Deixá-lo para trás teria devolvido
a extração ao padrão de dez segundos, e o estrago só apareceria numa extração
real, que custa Sparks, morrendo no meio sem explicação. A linha viajou junto com
o canvas, e o porquê ficou escrito ao lado dela.

**Um `revalidatePath` virou dois.** A lista de projetos agora aparece em dois
lugares — os cartões de `/` e as abas de `/studio`. Criar, renomear ou excluir
muda as duas, e invalidar só a rota do `redirect()` deixaria a outra servindo
cache: criar um projeto e voltar pela chama mostraria um dashboard sem ele.

**A chama ⚡ virou navegação.** Era enfeite (`aria-hidden`) enquanto o canvas era
a única tela. Passou a existir um lugar para onde voltar, então ela é o caminho.

#### O que a investigação achou e ainda não foi construído

Três achados que mudam as fases seguintes, registrados agora para não serem
redescobertos:

- **`projects.updated_at` mente.** Medido no banco: a última geração é de
  `12/08 01:28` e o `updated_at` do projeto é de `11/08 19:03`. Gerar não toca a
  linha do projeto. A "data da última atividade" do cartão (Fase 1b) sai do
  `created_at` da geração mais recente, com o do projeto como reserva.
- **O selo de origem da galeria erraria depois da exclusão.** A regra óbvia
  ("sem projeto = folha canônica") quebra assim que a exclusão existir, porque o
  `SET NULL` produz gerações sem projeto que são trabalho de canvas. A diferença
  é limpa no banco: as 3 folhas canônicas têm `project_id` **e** `node_id` nulos;
  as 30 do canvas têm os dois preenchidos. São três casos, não dois.
- **Zero migrations, confirmado item a item.** Capa, contagens, galeria geral,
  selo, saldo e extrato saem todos de tabela, coluna, FK e índice que já existem.

#### 📌 O `SET NULL` da exclusão: provado pela definição no catálogo

A trava que preserva as gerações de um projeto excluído está verificada em
`pg_constraint`: `generations_project_id_fkey … ON DELETE SET NULL`. **É essa a
prova, e é só essa.** Registrado com o placar honesto: as exclusões da D1 e da D2
foram todas de projetos vazios, e o `SET NULL` **nunca disparou ao vivo** — não
há gerações órfãs no banco porque nenhum projeto com gerações foi jamais
excluído. Disparar de verdade custaria apagar o único projeto com trabalho real
dentro, o que não se faz para produzir um print.

Placar honesto vale para prova também: a definição no catálogo é uma garantia do
banco, não um teste que passou.

#### A validação: 12/12, e o único ponto que precisou de outra pessoa

Os dez pontos de toque mais dois extras (`/?p=` digitado à mão e a chama),
todos com print. Zero Spark — o ledger tinha 36 transações antes e 36 depois, e o
projeto descartável que a validação criou e excluiu não deixou geração órfã.

**Um ponto não podia ser meu.** O login exige digitar uma senha, e o Claude não
digita senhas — a regra não tem exceção por conveniência de teste. O "Sair" do
ponto 8 deslogou o navegador, e o Jorge fechou o ponto 6 ao vivo no login
seguinte. Vale como método: quando a prova exige uma credencial, ela é da pessoa,
e o roteiro se organiza para que isso caia no fim em vez de travar o meio.

### 12/08/2026 — 📌 Backlog · Passe de UI/UX 🎨 ciclo próprio, ao final

**Efeitos, microinterações e uma identidade visual mais tecnológica ficam para um
ciclo dedicado, depois que o desenvolvimento funcional terminar.** Decisão do
fundador, e o porquê é o que a torna útil: polir tela a tela, enquanto as telas
ainda estão nascendo, é pagar duas vezes — a primeira num acabamento que o
próximo ciclo vai mexer, a segunda na hesitação de quem para para escolher uma
animação no meio de uma decisão de produto.

Vale também como leitura das telas que este ciclo entrega: o dashboard é
deliberadamente sóbrio. **Não é o estado final, é o estado honesto** — a forma
certa, esperando o acabamento que virá de uma vez, com o produto inteiro à vista
e um vocabulário visual só.

### 12/08/2026 — Fase 1b · o cartão, e duas mentiras de data evitadas

O cartão responde as três perguntas que alguém faz olhando um projeto: **o que
saiu daqui** (a capa, que é a geração bem-sucedida mais recente), **quem trabalha
aqui** e **quando mexi nisto pela última vez**. Nome sozinho não reconhece nada —
"Projeto sem título 3" com a foto da Luna dentro é reconhecível, e sem ela não é.

**A primeira mentira era a coluna.** O achado da investigação se confirmou e
ficou pior do que o registrado: `projects.updated_at` marcava 19:03 do dia 11,
enquanto a última geração era 01:28 do dia 12 **e o último salvamento do canvas
era 02:04**. Ou seja, o sinal mais recente de todos não era gerar — era arrumar
os blocos. A data do cartão é o **maior de três**: salvar o canvas
(`workflows.updated_at`), gerar (`generations.created_at`) e nascer
(`projects.created_at`, o piso, que responde por projeto criado e nunca aberto).

**A segunda mentira era o fuso, e essa apareceu na validação.** A atividade mais
recente é `2026-08-12 02:04 UTC`, que em São Paulo é `11/08 23:04`. O servidor da
Vercel roda em UTC: formatar com o relógio dele faria o cartão dizer **12/08**
sobre um trabalho de terça à noite — um dia que a pessoa ainda não tinha vivido
quando fez aquilo. Por isso `lib/format/date.ts` nasceu com o fuso **explícito** e
num arquivo só: é lá que isso vira preferência de perfil no dia em que houver
usuário fora do Brasil, em vez de num `toLocaleDateString` solto por componente.
O print da validação mostra `11/08/2026` ao lado de um banco que diz `12/08` —
é a prova de que o formatador está fazendo o trabalho dele.

**A contagem conta imagens, não tentativas.** O cartão diz "30 imagens" onde o
projeto tem 47 gerações, e a diferença é deliberada: 30 é exatamente o que a
Galeria daquele projeto mostra. Contar tentativas faria o cartão e a galeria
discordarem em dezessete, e falha ou recusa não é acervo — não é coisa que se
exiba como patrimônio de um projeto.

**Quatro consultas e uma assinatura, independente de quantos projetos existam.**
A alternativa natural — contar e buscar capa por cartão — cresce com a lista e
transforma a tela inicial em dez viagens ao banco. O preço dessa escolha está
escrito em `loadProjectCards`: `generations` é lida inteira, com quatro colunas
pequenas, para ser agrupada em memória. Barato em dezenas ou milhares de linhas,
caro em centenas de milhares — e nesse dia a resposta é uma view que agrupe no
banco, não mais uma consulta na página. Fica registrado para não ser
redescoberto sob pressão.

**Validação:** capa conferida como a **mais recente** por rótulo (a última
geração é "cores orange e black", e é essa que está no cartão, não a "rosa e
azul" anterior); contagens conferidas contra SQL (30 e 7); cartão vazio com
"Ainda sem imagens" num projeto recém-criado. Zero Spark, e o banco de volta a 1
projeto, 50 gerações, 36 transações.

#### ✅ Ratificado pelo fundador (12/08/2026)

Três escolhas da 1b deixaram de ser julgamento do implementador e viraram regra
do projeto:

1. **A contagem conta imagens, não tentativas.**
2. **A data da última atividade é o maior de três sinais** — salvar o canvas,
   gerar, nascer —, nunca `projects.updated_at`.
3. **`lib/format/date.ts` é o caminho único para formatar data ao usuário.**
   Nenhum `toLocaleDateString` novo espalhado por componente: quem precisa
   mostrar data importa daqui. O fuso é uma decisão de produto, e decisão de
   produto mora num lugar só — o extrato da Fase 2b já nasce usando este módulo.

### 12/08/2026 — Fase 1c · as duas ações do cartão, e um número que contava um fantasma

Renomear e excluir saem do hover do cartão, pequenos, no canto — o mesmo gesto
que a aba do canvas já ensinou. Renomear abre o nome no lugar, com Enter e Esc
significando nas duas telas exatamente a mesma coisa.

**Os botões são irmãos do link, não filhos dele.** Um `<button>` dentro de um
`<a>` é HTML inválido e cada navegador resolve o conflito do jeito dele — em
alguns, clicar no botão navega junto. Os controles ficam ao lado do link,
posicionados por cima: o cartão inteiro continua clicável e os dois gestos nunca
disputam o mesmo clique.

**O redirecionamento é necessidade do canvas, não da exclusão.** Quem exclui a
aba aberta está olhando para um projeto que deixou de existir, e a tela precisa
mudar debaixo dele. Quem exclui um cartão está olhando para uma lista: o cartão
some, a lista continua, e mandar essa pessoa para o canvas de outro projeto seria
abrir um lugar que ela não pediu. O `from` no formulário escolhe entre **dois
destinos fixos escritos na action** — o cliente diz de onde veio, jamais para
onde ir, que é a diferença entre uma escolha de origem e um open redirect.

**A confirmação diz as duas metades**, no mesmo formato do diálogo da personagem:
o que se perde é o fluxo (o `workflows` cai por cascata, e com ele os blocos e as
ligações); o que fica são as imagens, o extrato e as personagens. Confirmação que
só pergunta "tem certeza?" testa coragem; esta testa entendimento.

#### O número que contava um fantasma 🐛 achado na validação

O cartão dizia **7 personagens** onde o trilho do projeto mostra **6**. A causa
não estava no cartão: `project_entities` guarda o vínculo, e o vínculo continua
existindo depois que a personagem é arquivada — de propósito, porque ele não
deixa de ser verdadeiro só porque ela saiu do Arsenal. "Natany" está arquivada
neste banco, e era ela.

A correção é o filtro de `loadCharacters`, aplicado à contagem. E a regra que
sai daqui é a mesma que decidiu "imagens e não tentativas" uma fase antes, agora
com dois casos: **o número no cartão conta o que a tela mostra.** Um número que
discorda da tela ao lado não é um detalhe de precisão — é a tela chamando o
usuário de desatento.

#### 📌 Backlog · o número de "Projeto sem título" volta a ser reusado

`nextUntitledName` promete no próprio comentário que "os números só sobem", para
que ninguém reencontre o nome de um projeto apagado de manhã. A promessa vale
enquanto os projetos existem: a exclusão é `DELETE` de verdade, então o nome sai
da tabela e o número volta a ficar livre. Observado três vezes na validação deste
ciclo — criei e excluí "Projeto sem título 1" três vezes, e as três nasceram com
o mesmo nome.

Consequência real e pequena, e por isso fica registrado em vez de corrigido às
pressas: sem `archived_at` em projeto, a única saída honesta é arquivar em vez de
apagar (como já se faz com personagem e produto), e isso é decisão de produto —
não conserto de contador.

### 12/08/2026 — Fase 1 encerrada: o produto ganhou porta da frente

Três fatias, três commits, **nenhuma migration** — como a investigação previu, e
pelo motivo que ela mediu: o dashboard só apresenta o que já existia.

| fatia | o que entrou | como foi provado |
|---|---|---|
| **1a** | `/` vira o vestíbulo, canvas para `/studio?p=`, dez pontos de toque | navegador, **12/12 pontos com print**, zero Spark |
| **1b** | capa, contagens, data da última atividade, estado vazio | prints + conferência cruzada em SQL (capa é a mais recente, por rótulo) |
| **1c** | renomear e excluir no cartão, confirmação que diz o que fica | prints, mais o `DELETE` conferido no banco linha a linha |

**Custo de validação paga: zero.** O ciclo inteiro é apresentação — nenhuma
geração, nenhum débito, e o ledger fechou em 36 transações do primeiro print ao
último.

#### A regra que a fase produziu, com dois casos

**O número na tela conta o que a tela mostra.** Ela nasceu de duas contagens que
teriam mentido de jeitos diferentes:

| o número | contaria | mostraria | por quê é a mesma regra |
|---|---|---|---|
| imagens do projeto | 47 tentativas | 30 miniaturas na Galeria | falha e recusa não são acervo |
| personagens do projeto | 7 vínculos | 6 no trilho do canvas | vínculo sobrevive ao arquivamento, e deve |

Nos dois casos o dado do banco estava certo e a pergunta é que era outra. Um
número que discorda da tela ao lado não é imprecisão — é a interface dizendo à
pessoa que ela contou errado.

#### 📌 Backlog · arquivar projeto em vez de apagar

Hoje excluir projeto é `DELETE`. Trocar por arquivamento resolve três coisas de
uma vez:

1. **O contador dos "sem título"**, que volta a reusar números assim que a linha
   sai da tabela — a promessa de `nextUntitledName` sobrevive se nada sair.
2. **Espelha o desenho que o produto já tem** para personagem e para produto,
   onde arquivar esconde e nunca apaga.
3. **É requisito provável do SaaS**: cliente que apaga projeto por engano é
   suporte, e "restaurar" só existe se houver o que restaurar.

**Nota honesta sobre o achado:** o caso de borda do contador **contradiz a
promessa escrita na D1-Fase 1**. Não é regressão — nada que funcionava parou de
funcionar. É fronteira descoberta depois: a promessa foi escrita pensando em
projetos que continuam existindo, e a exclusão de verdade é o caso que ninguém
tinha exercitado três vezes seguidas até esta validação.

### 12/08/2026 — Fase 2a · a Galeria geral, e uma promessa antiga sendo paga

A Galeria do dashboard é a Galeria do projeto **sem o recorte**. O que entra por
causa disso são as folhas canônicas: geradas no editor da personagem, elas nunca
tiveram `project_id` e por isso não apareciam em galeria de projeto nenhuma.
`listProjectGallery` sempre registrou que ficavam de fora de propósito — "são
identidade, não trabalho deste projeto" — e prometia que continuavam alcançáveis.
**Esta tela é onde a promessa é paga**: 33 imagens aqui contra 30 lá, e a
diferença são exatamente as três.

**O selo tem três casos, e o terceiro nasceu da Fase 1.** Antes dela, "sem
projeto" só podia significar folha canônica, porque nenhum projeto com gerações
jamais fora excluído. A exclusão agora existe, e o `SET NULL` produz gerações sem
projeto que são **trabalho de canvas** — a regra ingênua chamaria de "folha
canônica" uma cena que a pessoa dirigiu. O que separa os dois é o `node_id`: a
folha nasce no editor e nunca teve node; a cena nasce num bloco e carrega o id
dele.

| `project_id` | `node_id` | selo |
|---|---|---|
| preenchido | qualquer | nome do projeto |
| nulo | **nulo** | folha canônica |
| nulo | preenchido | projeto excluído |

**A grade virou um componente só.** Ela morava dentro do seletor de referências;
saiu quando a Galeria geral passou a precisar do mesmo. O argumento é o que o
próprio seletor já tinha escrito sobre fazer a Galeria do projeto um *modo* em
vez de uma segunda tela: *"duas telas iguais menos um botão são duas telas que
vão divergir na primeira vez que alguém mexer em uma delas."* Valia para o modo,
vale igual para a grade.

Ela é **genérica no item** de propósito: quem chama recebe de volta o seu próprio
objeto, com os campos que só ele conhece — a `source` que o seletor grava como
origem, a `origin` que a galeria usa no selo. Uma versão podada obrigaria quem
chamou a reencontrar o item na lista para recuperar o que a grade descartou.

**O layout do grupo nasceu agora, não na 1a.** Um layout com uma página só é
indireção sem ninguém para dividir; ele passa a existir no momento em que existe
a segunda tela — que é também o momento em que repetir o cabeçalho começaria a
criar duas versões dele. O canvas fica fora do grupo e mantém o header próprio: o
dele flutua sobre um plano infinito, e isso é diferença de fundo, não de estilo.

#### O que a validação provou, e o caso que ela não pôde provar

Provado na tela: as 33 imagens com o selo do projeto; as **três folhas canônicas
com o selo "folha canônica"**, que a galeria por projeto esconde; o lightbox
abrindo; e — a regressão que o refactor exigia — o seletor do canvas **nos dois
modos**, navegação e seleção, com a marca de selecionado e o contador intactos.

**Não provado, e por quê:** o selo "projeto excluído" tem **zero linhas** para
exibir. Ele só aparece quando um projeto **com gerações** é excluído, que é
exatamente o caminho que este ciclo decidiu não exercitar ao vivo para não apagar
o único projeto com trabalho real dentro. É o mesmo gatilho do `SET NULL`, e por
isso herda a mesma nota: a regra está numa função só (`originOf`), revisável, e
**a primeira vez que esse selo aparecer será em produção.** Fica dito, em vez de
contado como 3/3.

#### ✅ Ratificado: refactor de componente compartilhado prova os clientes antigos

Os prints 04 e 05 da 2a — o seletor do canvas em **navegação** e em **seleção**,
depois de a grade sair de dentro dele — viram padrão de ritual:

**Ao extrair um componente para compartilhar, a evidência inclui os clientes que
já existiam, não só o novo.** O código novo é o que se está olhando, e por isso é
o que menos precisa de prova; quem quebra num refactor é sempre a tela que
ninguém abriu porque "só mudou de lugar". Um print por cliente e por modo.

### 12/08/2026 — Fase 2b · a Conta, e o extrato que fecha com a carteira

Saldo em destaque e o extrato do ledger, **só leitura** — e a ausência é o
conteúdo: não há recarga nem pagamento porque não existe billing no produto. Uma
tela que oferecesse "comprar mais" sem ter para onde levar o clique seria pior do
que uma que informa e cala.

**O saldo e o extrato vêm de lugares diferentes de propósito.** O número grande é
`wallets.balance_cents`; as linhas são `ledger_transactions`. A carteira é
**projeção** do ledger, mantida por trigger — mostrar os dois lados na mesma tela
é o que permite alguém notar, um dia, que discordam. Se isso acontecer, o errado
é o saldo, e a verdade é a lista embaixo dele.

**Cursor, não `offset`.** O ledger cresce pela frente, então paginar por posição
faria uma transação nova empurrar tudo para baixo no meio da leitura e a mesma
linha apareceria duas vezes. Num extrato, linha duplicada não é incômodo visual —
é alguém achando que pagou duas vezes. O cursor tem a fraqueza simétrica (duas
linhas no mesmo instante ficam na fronteira), e ela foi medida antes de ser
aceita: 36 transações, 36 instantes distintos, zero repetição, porque cada débito
nasce de uma requisição própria. Se um dia houver gravação em lote, a saída é
ordenar por `(created_at, id)` — não voltar para offset.

**O sinal é explícito nos dois lados.** "50" sozinho não diz se entrou ou saiu, e
a cor não pode ser a única a dizer.

#### A validação que a própria tela fez

A prova mais forte não veio de comparar com SQL, e sim de somar o que estava na
tela: carregadas as **36 linhas**, elas somam **7.700 Sparks** — exatamente o
número grande em cima e exatamente `wallets.balance_cents`. Projeção e verdade
concordando, verificado pela interface.

Conferido também o fuso, de novo e agora com dinheiro: a transação mais recente é
`12/08 01:28 UTC` e a tela diz **11/08, 22:28**. Um extrato que datasse a
cobrança no dia seguinte seria a pior versão possível do erro que a 1b evitou.

### 12/08/2026 — Ciclo Dashboard encerrado: o produto tem porta da frente

| fase | o que entrou | como foi provado |
|---|---|---|
| **1a** | `/` vira o vestíbulo, canvas para `/studio?p=` | 12/12 pontos de navegação com print |
| **1b** | capa, contagens, data da última atividade | prints + conferência cruzada em SQL |
| **1c** | renomear e excluir no cartão | prints, mais o `DELETE` conferido linha a linha |
| **2a** | galeria geral, selo em três casos, grade compartilhada | prints, **incluindo a regressão dos clientes antigos** |
| **2b** | saldo e extrato | as 36 linhas da tela somando o saldo da tela |

**Cinco fatias, cinco commits, nenhuma migration, zero Spark.** A previsão da
investigação se manteve do primeiro ao último dia: o dashboard só apresenta o que
já existia, e apresentar não precisou de nenhum conceito novo no banco.

#### As quatro regras que o ciclo deixa

1. **O número na tela conta o que a tela mostra** — imagens e não tentativas,
   personagens visíveis e não vínculos.
2. **Formatar data ao usuário passa por `lib/format/date.ts`**, com fuso
   explícito. Duas mentiras de data foram evitadas por isso, e uma delas era
   sobre dinheiro.
3. **Refactor de componente compartilhado prova os clientes antigos.** O código
   novo é o que menos precisa de prova; quem quebra é a tela que ninguém abriu
   porque "só mudou de lugar".
4. **Reconciliação da Conta: saldo e extrato vêm de fontes distintas de
   propósito — e se discordarem, o errado é o saldo.**

   O número grande é `wallets.balance_cents`; as linhas são
   `ledger_transactions`. Seria mais simples somar o ledger e mostrar um número
   só, ou confiar na carteira e nunca listar nada — e as duas simplificações
   custariam a mesma coisa: **ninguém jamais notaria uma divergência.** A
   carteira é projeção mantida por trigger, o ledger é append-only e é o
   registro primário; mostrar os dois na mesma tela é o que transforma um bug de
   saldo em algo que se enxerga em vez de algo que se descobre por reclamação.

   A direção da regra importa tanto quanto ela: **não se conserta o extrato para
   bater com o saldo.** Corrigir dinheiro é transação nova de estorno
   (invariante 5), nunca reescrever o que já foi registrado.

   Provado nesta fase pela própria interface: as 36 linhas da tela somam 7.700
   Sparks, que é o número grande em cima delas.

#### O que fica sem prova, dito em vez de contado

Dois caminhos deste ciclo **nunca rodaram ao vivo**, e os dois têm o mesmo
gatilho — excluir um projeto que tenha gerações:

- o `ON DELETE SET NULL` de `generations.project_id`, provado pela definição em
  `pg_constraint`;
- o selo **"projeto excluído"** da galeria, que tem zero linhas para exibir.

A primeira vez que qualquer um dos dois aparecer será em produção, com dado real.
Está escrito aqui para que, quando acontecer, ninguém precise descobrir de novo
que era esperado.

---

### 13/08/2026 — Ciclo Fila de Gerações: a orquestração fica no cliente, e o cartão se inverte

**A decisão: fila no cliente (opção A), sem migration.** O node dispara as requisições ao Route Handler que já existe, controla os estados localmente e respeita o teto. A alternativa investigada era uma tabela de jobs no banco, com trabalhador — "o padrão completo que o vídeo usaria".

**Por que A, com os custos na mão.** As duas regras mais delicadas da fila **já eram verdade do lado do servidor**, e por isso a A não escreve uma linha nova no caminho do dinheiro: `record_generation` é chamado no passo 11 de `runCanvasGeneration`, **depois** de a imagem existir, e a conferência de saldo roda no passo 5 de **toda** requisição. Se a fila só dispara o `fetch` quando o slot entra em execução, "débito por imagem no início da execução" e "saldo conferido de novo quando o trabalho sai da fila" saem de graça. A fila fica sendo o que ela é: **intenção**. O fato continua onde já estava.

A B custaria, em ordem: migration e refatoração do caminho do dinheiro (`generations` é somente-leitura para o usuário, e a cobrança deixaria de ser um `INSERT` atômico para virar `UPDATE` + ledger); um trabalhador que não existe (Vercel não tem daemon — sobrariam cron de granularidade de um minuto, pg_cron + pg_net com segredo novo, ou serviço externo); trava de concorrência; coletor de jobs travados. E o retorno para a v1 seria **um item**: a fila sobreviver à aba fechada — que vale menos do que parece, porque a pessoa fechou a aba e não está olhando.

**A correção do briefing, registrada como o fundador pediu.** O ciclo foi proposto como "o esqueleto assíncrono que o vídeo vai herdar". **A parte que o vídeo herda não é uma fila-com-worker.** A invariante 1 já descreve o caminho do vídeo, e nele **o trabalhador é o provedor**: rota cria `queued` → job no provedor **com webhook de retorno** → webhook atualiza e ingere → Realtime propaga. Ninguém varre tabela; o provedor telefona de volta. Construir a fila-com-worker agora seria construir um **segundo** mecanismo assíncrono, paralelo ao que o vídeo vai usar — mais frente de vídeo, não menos.

O que o vídeo de fato herda deste ciclo é a **maquinaria da tela**, e ela é **agnóstica de transporte**: caixinhas com estado próprio, escalonador com teto, botão que não trava, recuperação do estado real lendo do banco. No dia do vídeo troca-se `fetch → resposta` por `fetch → linha queued → webhook → Realtime`, e a tela não muda uma linha.

**As três decisões do fundador sobre a fila:**

1. **Profundidade 16 = a grade**, contando trabalhos **vivos** (esperando + executando). Histórico não consome vaga: entra depois e transborda para o "Ver todas". Tudo-ou-nada por clique — uma quantidade 3 que virasse 2 em silêncio seria a mesma mentira do meio-produto.
2. **Barra indeterminada**, com o texto de 20–40s dizendo a verdade que temos. O provedor não emite progresso, e uma barra parada em 90% é uma frase falsa desenhada.
3. **Legenda do "Usar no fluxo" sob demanda**, no clique. Dezesseis miniaturas por bloco pagariam duas consultas cada para responder uma pergunta que quase nenhuma delas recebe.

**Duas mudanças de spec, decididas pelo fundador** (aplicadas em `nodes-geracao.md`):

- **A moldura de 4 slots se aposenta.** O estado por imagem não sumiu — mudou de lugar, para a grade. A moldura ficou com o que só ela faz bem: uma imagem grande o bastante para se julgar.
- **O Resultado deixa de nascer sozinho.** O canvas é o desenho do fluxo, não o arquivo das tentativas; o cartão virou ato deliberado ("Usar no fluxo"), idempotente por asset.

**E um efeito colateral que vale mais do que parece: gerar deixou de alterar o documento.** Com a coluna de resultados lendo do banco, o bloco não grava mais no grafo o que produziu — uma imagem nova não marca o canvas como sujo nem dispara autosave. O canvas só muda quando alguém mexe nele.

#### 📌 Backlog · remover o campo legado `lastAssetIds` do node gerador

**Hoje:** declarado em `GeneratorNodeData`, **não escrito** por ninguém, e ainda apagado por `duplicateNode` para o clone não herdar o resultado do original. O mesmo vale para `lastGenerationIds`, `lastAssetId` e `lastGenerationId`.

**Por que continua lá:** grafos salvos carregam os quatro campos, e a limpeza no clone é o único código que ainda precisa saber que eles existem. Apagar a declaração hoje custaria mais do que compra — o campo não é lido para desenhar nada, então não há como ele mentir na tela.

**Critério de saída** *(reescrito em 13/08/2026, na Fase 3 da Frente Vídeo)*: o primeiro ciclo que **editar `GeneratorNodeData`**. Aí a remoção é uma linha a mais num trabalho que já estava aberto, em vez de uma migração de dados só para si mesma. Enquanto isso, o comentário no tipo diz que são legado e por quê.

*Por que a redação mudou:* o critério dizia "tocar o schema do node", e a Fase 3 do vídeo **tocou o schema do node** — criando `VideoGeneratorNodeData`, um tipo novo, sem encostar em `GeneratorNodeData`. Pela letra, a limpeza venceria; pela economia que o critério descreve ("uma linha a mais num trabalho já aberto"), não venceria nada: fazê-la ali seria abrir um trabalho no gerador de imagem **só** para isso, que é exatamente a migração avulsa que o critério existe para evitar. **O critério estava certo e a redação estava larga** — "o schema do node" abrange nodes que o campo legado nem conhece.

#### 📌 Backlog · o seletor de formato não cabe na meia-coluna (medido)

Descoberto na harmonização do bloco, 13/08/2026, e **anterior a ela**.

A opção mais longa do seletor de **formato** — "Instagram Feed · Retrato · 4:5" — mede **161px**. O campo oferecia **135px** de texto antes da harmonização e passou a oferecer **131**. Faltavam 26; faltam 30. Devolver ao bloco a largura inteira levaria a falta para 21, que continua sendo falta: **o campo é curto demais nas três configurações**, então os 16px foram para onde mudam o que se vê (a moldura e as miniaturas).

Não é urgente porque a opção selecionada trunca com reticências e o menu aberto mostra o texto inteiro — ninguém fica sem a informação, fica sem ela *de relance*.

**O conserto é dar a linha inteira ao formato**, como o modelo já tem. Isso reorganiza a grade de configuração (formato sozinho, estilo e qualidade lado a lado, quantidade sobrando) e muda a altura do bloco — **é trabalho do Passe de UI/UX**, não de uma harmonização que se propôs a mexer só em larguras.

#### A fila, validada — e um item provado por estrutura *(13/08/2026)*

**Grátis, por mim:** o teto contando imagens entre trabalhos (4 barras + 2 pontinhos depois de três disparos reconfigurando entre eles), a fila cheia comunicando antes do clique (16 vivas, botão cinza, frase), seis recusas sem nenhuma derrubar as outras, e **a não-contaminação de forma estrita** — gravador de corpos zerado *antes* da troca do prompt, com dois slots ainda na fila: só saiu o texto congelado. **59 chamadas à rota, 0 `record_generation`, saldo intacto.**

**Pago, pelo Jorge:** retrato congelado com três configurações distintas conferidas no "Ver Prompt", débito por imagem **executada** no extrato, recusa no meio da fila sem derrubá-la, e a inversão do cartão.

**Um item ficou provado por estrutura, e o motivo importa mais que o item.** "Saldo estourando no meio da fila" é impraticável ao vivo com 7.600 ⚡ — seriam mais de cem imagens pagas para chegar ao zero. **A saída óbvia seria ajustar a carteira à mão, e ela foi recusada:** `wallets.balance_cents` é projeção mantida por trigger sobre um ledger append-only, e mexer no número quebraria exatamente a reconciliação que a tela de Conta acabou de estabelecer (as 36 linhas somando o saldo). *Trocar uma prova por um dado inventado no lugar onde o produto guarda dinheiro é um mau negócio, mesmo quando o dado é temporário.*

O que sustenta o item no lugar da prova ao vivo: a conferência de saldo é o **passo 5 de `runCanvasGeneration`**, roda em **toda** requisição e não foi tocada por este ciclo — e o caminho de "slot recusado sem lançamento, fila segue" foi exercitado **seis vezes** no teste grátis, por outro motivo de recusa. O que não foi exercitado é o código de recusa; é a **causa** dela.

---

### 13/08/2026 — Ciclo Fila de Gerações encerrado: o botão parou de travar

| fase | o que entrou | como foi provado |
|---|---|---|
| **1** | moldura única + grade de 16, a caixinha como visual da fila, inversão do cartão | 6 evidências minhas, zero Spark |
| **2** | harmonização — bloco 42rem, coluna de resultados 291px, divisor vertical | 2 evidências + medições por JS |
| **3** | a fila: store efêmero, retrato congelado, escalonador, teto e profundidade | 3 evidências minhas (59 chamadas, 0 cobranças) + roteiro pago do Jorge |
| **4** | Realtime: o banco avisa a tela, e o reload no meio se recupera | canal `SUBSCRIBED` por mim; entrega provada pelo Jorge |

**Quatro fases, quatro commits, nenhuma migration.** A previsão da investigação se manteve do primeiro ao último dia.

#### As cinco regras que o ciclo deixa

1. **Fila é intenção; ledger é fato.** Já é emenda da invariante 5. O débito acontece quando a imagem entra em execução, e o saldo é conferido de novo na vez de cada trabalho — as duas coisas já eram verdade do lado do servidor, e o trabalho foi **não atrapalhá-las**, não inventá-las.
2. **O canvas é o desenho do fluxo, não o arquivo das tentativas.** Por isso a geração deixou de nascer como cartão. E o efeito colateral vale a regra inteira: **gerar deixou de alterar o documento.**
3. **Estado transitório não mora no documento nem no componente.** No documento vira arquivo de ontem (autosave); no componente morre na troca de aba, com trabalho em voo ainda cobrando — cobrado e invisível é o pior estado possível.
4. **Quando a animação é a informação, removê-la remove a informação.** A regra global de `prefers-reduced-motion` apagava a barra de "gerando" para fora da caixa. Sem movimento, mas presente.
5. **O que falha em silêncio ganha uma linha de log.** Vale para o canal Realtime e para qualquer peça cujo mau funcionamento seja indistinguível de não existir.

#### Três coisas ditas em vez de contadas

- **"Saldo estourando no meio da fila"** ficou provado por estrutura, e a recusa de ajustar a carteira à mão está registrada acima, com o motivo.
- **O caso "cabe, mas não este clique inteiro"** — a outra frase do tudo-ou-nada — nunca apareceu ao vivo: os slots terminam em grupos de quatro e não consegui segurar a fila em 13–15 vivas de propósito. É a mesma função do "fila cheia", com outro número.
- **O seletor de formato trunca desde antes deste ciclo**, e a harmonização o piorou em 4px de propósito, com os números medidos. Conserto no Passe de UI/UX.

#### Emenda de ritual: conferir de quem é a porta 3000

Nasceu de um achado da Fase 4. Um `next dev` **sobrevivente** de uma etapa anterior continuava ouvindo a 3000; o `npm run dev` novo viu a porta ocupada, subiu na 3001 e **morreu** avisando — e o navegador, apontado para a 3000, teria validado o código antigo com toda a aparência de estar validando o novo.

**Um servidor velho valida o que não vai ser commitado** — e falha do jeito mais caro possível, porque a validação *passa*. Entrou na Regra 8 do `CLAUDE.md`: antes de toda validação no navegador, conferir quem está na 3000 e matar o sobrevivente.

---

## Frente Vídeo — Ciclo 1: o motor assíncrono

> O ciclo que faz a invariante 1 deixar de ser promessa. Imagem é a exceção medida
> (cabe no `maxDuration`); vídeo não cabe, e é aqui que fila → webhook → Realtime
> deixa de ser desenho e vira código. Um modelo só: Kling image-to-video, 5
> segundos, na configuração mais barata. **Erro barato primeiro.**

### 13/08/2026 — Fase 0 · a chave provada sem gastar um centavo

O probe é o endpoint de status da fila perguntando por um `request_id` que não
existe. Nada é gerado, então nada custa — e a resposta é lida por
**triangulação**, que é a diferença entre "recebi um 404" e "a chave foi aceita":

| chamada | resposta |
|---|---|
| sem chave | `401 {"detail":"Authentication is required"}` |
| chave falsa | `401 {"detail":"invalid key credentials"}` |
| **nossa chave** | **`404 {"status":"NOT_FOUND"}`** |

Um 404 sozinho poderia ser rota errada. Um 404 onde as outras duas dão 401 é a
fal dizendo *"eu sei quem é você, mas esse trabalho não existe"*. É o método de
sabotagem de 08/08 aplicado à conectividade: **o que prova o caminho feliz são os
caminhos tristes ao lado.**

**Quatro achados que valem mais que o placar:**

1. **O path de `requests/` usa o app base id, não o endpoint versionado.** Medido:
   `queue.fal.run/fal-ai/kling-video/requests/<id>/status` responde 401 (shape
   certo), e `…/kling-video/v2.1/standard/image-to-video/requests/…` responde
   **405**. Ou seja, a URL óbvia é a errada. Daí a regra que virou código:
   **guardar `status_url`/`response_url` como a fal devolve, nunca construir.**
   Montá-las a partir do slug funcionaria em todo lugar menos onde importa, e a
   reconciliação quebraria em silêncio — sintoma de node parado para sempre,
   causa de uma string.
2. **Nenhuma dependência nova.** O Node 22 importou as duas chaves Ed25519 reais
   do JWKS com `crypto.createPublicKey({format:'jwk'})` e o `crypto.verify(null,…)`
   aceitou assinatura boa e recusou adulterada. Nada de libsodium.
3. **A fal publica o `x` do JWKS em base64 padrão (com `=`), e o import de JWK
   exige base64url.** Sem normalizar, `createPublicKey` falha. É o tipo de detalhe
   que só aparece com a chave real na mão, e teria custado uma hora na Fase 2.
4. **15 faixas de IP** capturadas de `api.fal.ai/v1/meta`. Registradas, não usadas:
   a lista muda e a fechadura é a assinatura.

**O que a Fase 0 não provou, dito em vez de contado.** O caminho do **403 — conta
travada por saldo mínimo da fal**, que é o erro nomeado do briefing — está mapeado
e tem veredito próprio no probe, mas **nenhum 403 apareceu**. Isso prova que a
conta está destravada hoje, não que sabemos tratá-lo. Exercitá-lo exigiria drenar
o saldo da fal, o que não se faz para produzir uma linha de log. Mesmo precedente
do `ON DELETE SET NULL` do Ciclo Dashboard: **caso conhecido, não exercitado.**

Evidências em `scratchpad/evidencias/video-fase0/`. Custo: **zero**.

---

### 13/08/2026 — Fase 1 · os 5 segundos são fato de catálogo, não constante de tela

**A decisão.** `ai_model_video_prices` não tem linha de 10 segundos — e a ausência
*é* a funcionalidade. Sem preço, a duração não é oferecível nem cobrável.

Ela herda o segundo papel que a tabela de imagem já tinha e que é o mais
importante: **é o catálogo que diz o que um modelo oferece, porque não se oferece
o que não se sabe cobrar.** A alternativa seria um `DURATION = 5` no componente,
com o banco aceitando 10 caso alguém mandasse — a trava moraria no lugar onde ela
é uma lembrança, em vez de no lugar onde é uma regra. Destravar 10s depois é uma
linha de SQL, não um deploy.

---

### 13/08/2026 — Fase 1 · a tabela de vídeo guarda `real_cost_cents` e a de imagem não

**Não é inconsistência, é a natureza do que cada provedor cobra.** O Google cobra
por imagem **e** por token, então lá o custo real é uma conta feita em
`lib/ai/pricing.ts` a partir do que a resposta reportou. A fal cobra **por segundo
de vídeo**, de forma determinística: o custo é um fato tão fixo quanto o preço.

Guardá-lo na linha de preço é o que faz a margem ser conferível **linha a linha
contra a fatura**, sem depender de contagem nenhuma — que é exatamente para o que
`cost_real_cents` existe desde a Fase 0, e o que permitiu calibrar o Sonnet de 10
para 20 ⚡ com dados em vez de chute.

**Preço semeado: 210 ⚡**, pela régua da casa (US$ 0,28 × 550 × 1,35, arredondado
a 5 → 207,9 → 210), com `real_cost_cents = 154`.

> ⚠️ **Divergência registrada, a ser arbitrada pela fatura.** A página do modelo
> diz, na caixa de pricing, *"For 5s video your request will cost $0.28"*; o readme
> da **mesma página** diz *"5-second video: $0.25"*. O seed segue a caixa de
> pricing. **A Fase 4 arbitra contra a fatura real e o veredito é registrado aqui** —
> se disser 0,25, o preço muda por migration, como o do Sonnet mudou.

---

### 13/08/2026 — Fase 1 · saldo que acaba durante a geração marca `failed` sem cobrar e sem entregar

**O caso.** O saldo é conferido na submissão, mas o Kling leva de um a três
minutos. Se o usuário gastar tudo nesse intervalo, a cobrança não cabe quando o
vídeo fica pronto.

**A decisão, e ela é sobre a forma de falhar, não sobre o valor.** Este caso
**não levanta exceção**. Levantar desfaria a transação inteira, a linha ficaria
`running`, o webhook responderia 500 — e a fal reentregaria **31 vezes** para
receber o mesmo erro. O resultado seria um node preso para sempre e trinta e uma
tentativas para não chegar a lugar nenhum.

Então a função marca a linha como `failed` com o motivo escrito, não cobra, e
retorna normalmente — o webhook responde 2xx e a fal para. **O vídeo existe do
lado da fal e foi pago por nós; o usuário não recebe nem paga.** É a doutrina de
09/08 aplicada ao assíncrono: *"cobrança que falha derruba a imagem junto — ninguém
fica com algo que acabou de ser informado que não podia ter"*, agora com a nota de
que quem come o custo somos nós.

É raro **por construção**: é justamente para isso que o saldo é conferido na
submissão. E é honesto quando acontece, que é mais do que um 500 silencioso seria.

---

### 13/08/2026 — Fase 1 · o que o banco ganhou, e o que ele já tinha

**Quase tudo já estava aqui, e não foi sorte.** A Fase 0 escreveu `generations`
para o vídeo antes de existir imagem — o comentário da tabela diz, desde 07/08,
palavra por palavra: *"a server route creates the row as queued, the provider
webhook updates it, and Realtime pushes the status to the canvas."*

| Já existia | Nasceu agora |
|---|---|
| `provider_job_id` e seu índice | o índice virou **único** (idempotência) |
| `generation_status` com `queued`/`running` | `media_kind` (image/video) |
| `assets.kind = 'video'`, `assets.duration_ms` | `ai_model_video_prices` |
| `ledger_transactions.generation_id` | provedor `fal` + modelo Kling 2.1 |
| Realtime já publicando `generations` | as três funções `VD001`–`VD007` |

**A cobrança se parte em duas funções porque o vídeo é assíncrono.**
`submit_video_generation` cria a linha `queued` **antes** de a fal ser chamada e
não cobra nada — a doutrina do motor de extração (*"foto registrada antes da
chamada"*) e a invariante 5 do Ciclo Fila (*fila é intenção, ledger é fato*) dizem
a mesma coisa aqui. `complete_video_generation` é quem cobra, e só quando existe
vídeo.

**A idempotência é `for update`, não convenção** — e o detalhe importa: a trava
serializa entregas **simultâneas**, não só repetidas. Sem ela, duas entregas
concorrentes leriam `running` ao mesmo tempo e escreveriam **dois débitos pelo
mesmo vídeo**, num livro append-only onde a correção é um estorno e não um DELETE.

**E é o primeiro uso da service role neste produto.** O webhook chega sem sessão
nenhuma, então `auth.uid()` é nulo e o `user_id` vem da própria linha. Conceder
essa função a `anon` deixaria qualquer um marcar uma geração como concluída, então
o `EXECUTE` é revogado de todos e devolvido só à `service_role`. É o uso que a
invariante de segurança 2 sempre previu: exclusivamente em código de servidor.

**Ordem de aplicação: segura antes do código, e isso foi medido.** Tudo é aditivo,
a coluna tem default, e nada que já roda alcança o que nasceu. **Não há aqui a
armadilha do `GN006`** — na Etapa D2 um backstop de banco teria subido antes da
checagem da aplicação e virado a única checagem, no pior lugar possível. Aqui não
existe trava que possa disparar sobre caminho existente.

**Conferido no banco depois de aplicada:** catálogo e seed corretos, `media_kind`
com default e **55/55 linhas antigas como `image`**, o índice antigo **removido**
(há exatamente um índice sobre `(provider, provider_job_id)`, e ele é `UNIQUE`),
RLS ligada com política só de `SELECT`, trigger de capability instalado, as três
funções `security definer` com `search_path` vazio — e os perfis certos:
`submit`/`attach` para `authenticated`, **`complete` só para `service_role`**.
As duas peças novas batem **byte a byte em forma** com as irmãs de imagem já
auditadas, o que confirma que o `service_role` que aparece nas concessões é o
default do Supabase e não algo introduzido aqui.

---

### 13/08/2026 — Não existe `FAL_WEBHOOK_SECRET` 🔁 correção de documentação

A variável estava em `arquitetura.md` §6 e era citada **nominalmente na regra 5 de
segurança do `CLAUDE.md`**, descrita como *"segredo gerado por nós"*. Ela foi
escrita antes de alguém ler a mecânica da fal.

**A fal não oferece segredo compartilhado: ela assina.** Cada entrega traz
`X-Fal-Webhook-Signature` (ED25519) sobre `requestId \n userId \n timestamp \n
hex(sha256(corpo bruto))`, verificável contra o JWKS público deles. A regra 5 pede
"assinatura **ou** segredo compartilhado", então nada na postura muda — só a frase
que descrevia como.

Corrigida nos dois arquivos pelo precedente do `config/models.json`: **uma
instrução errada no arquivo lido em toda sessão não é documentação velha, é uma
armadilha** — e essa em particular mandava conferir uma variável que ninguém
poderia criar.

No lugar dela nasce **`FAL_WEBHOOK_URL`**, e ela é variável em vez de derivada do
request por um motivo: derivá-la do `x-forwarded-host`, como o `siteOrigin()` da
autenticação faz, produziria `http://localhost:3000` em desenvolvimento — uma URL
que a fal nunca alcança, e que falharia **em silêncio**, com o trabalho enfileirado
e nenhum retorno. Sendo variável, a ausência é detectável e a submissão é recusada
antes de gastar.

---

### 13/08/2026 — O bypass da Vercel é ponte, não solução 📌 registrado

**Medido pelo MCP da Vercel, e é maior do que "webhook não alcança localhost":** o
projeto está com *Vercel Authentication* em `all_except_custom_domains` e **não
tem domínio customizado** — os três domínios são `*.vercel.app`. Ou seja, **a
produção também não alcança**: a POST da fal receberia a tela de login da Vercel, e
o Route Handler nunca rodaria. E como a fal trata `3xx` como **falha permanente sem
retry**, nem as 31 tentativas salvariam.

A ponte é o **Protection Bypass for Automation** — o método que a documentação da
Vercel indica literalmente para *"webhook URL verification for third-party
services"* —, com o segredo como query param da `FAL_WEBHOOK_URL`. Ele **não é a
fechadura**: passa só pela borda da Vercel, e o endpoint continua exigindo a
assinatura ED25519. É por isso que esse segredo pode viver numa URL guardada no
sistema de outra empresa, e é por isso que ele não poderia ser a única defesa.

> **Quando `creatortkslabs.com.br` for plugado na Vercel, o bypass deixa de ser
> necessário por natureza** — a proteção é `all_except_custom_domains`, e um
> domínio customizado simplesmente não passa por ela. Fica registrado para que
> ninguém, naquele dia, herde um parâmetro de URL sem saber por que ele existia.

Em desenvolvimento a resposta é outra e é um túnel (`cloudflared tunnel --url
http://localhost:3000`), porque nenhum bypass faz a internet alcançar uma porta
local.

---

### 13/08/2026 — `@` recusado no node de vídeo, com gancho de volta 📌 decidido

O Kling image-to-video recebe **uma** imagem, e ela já é a personagem. Uma menção
anexaria uma segunda folha que não tem para onde ir, então o node recusa `@` com
mensagem clara em vez de aceitar e ignorar — silenciar uma menção seria cobrar por
uma geração que não fez o que a frase pedia.

**O gancho, escrito agora para não depender de lembrança:** se a Fase 4 mostrar
**deriva de rosto** no vídeo em relação à imagem de entrada, *"a menção contribui
só o texto de identidade"* volta como candidato de ciclo próprio. O critério é
falsificável e o dado aparece na primeira geração real.

---

### 13/08/2026 — 📌 Backlog · Imagem via fal — comparativo de rotas

Gerar **imagem** pela fal (ex.: Nano Banana pela fal) para comparar qualidade,
latência e custo contra a API direta do Google. Hoje a Decisão 2 manda pegar direto
na fonte quando há conta de desenvolvedor viável, e o Google tem; o comparativo
existe para que essa escolha continue sendo uma decisão medida em vez de uma
herança.

**A estrutura já responde, e isso foi conferido em vez de suposto.** A "rota
discreta do provedor" que o adendo do ciclo pedia **já existe**: `ai_providers.slug`
(`google`, `fal`) é a rota, e `findImageProvider(providerRow.slug)` já resolve o
adaptador por ela. O mesmo modelo por duas rotas seriam **duas linhas em
`ai_models` sob providers diferentes** — o que funciona hoje, sem coluna nova.
Nenhuma migration foi feita para isso, de propósito.

**O que faltará naquele dia é só a tela:** dois modelos com o mesmo `display_name`
e providers diferentes ficariam indistinguíveis no seletor. É problema de
`display_name`, não de schema, e fica anotado aqui para não ser redescoberto como
se fosse de banco.

---

### 13/08/2026 — Fase 2 · o laço fechou, e uma cobrança para três entregas

**A validação em uma linha:** uma geração de 5s, entregue três vezes (a real mais
duas reentregas em paralelo), produziu **um lançamento, um asset e um arquivo**.

| | |
|---|---|
| enfileirada em | 5,17s · saldo **intocado** em 7.375 |
| linha logo após | `running` · `sparks_charged 0` · `lançamentos 0` |
| webhook | ~60s · assinatura válida · Next respondeu **200** |
| geração no provedor | 1m31s |
| resultado | `video/mp4` · 4,30 MB · `ftypisom`/`isomiso2avc1mp41` (H.264 real) |
| cobrança | 210 ⚡ · custo real 154 ¢ · **margem 1,36×** |
| saldo | 7375 → 7165, exatamente −210 · lançamentos 41 → 42, exatamente +1 |

**O achado da Fase 0 confirmado pelo provedor real, e é o que mais valeu.** A
`status_url` que a fal devolveu — e que nós guardamos em vez de construir — é:

```
https://queue.fal.run/fal-ai/kling-video/requests/019ffcab…/status
                      ^^^^^^^^^^^^^^^^^ app base id, não o endpoint versionado
```

Construí-la a partir do slug do modelo é o caminho óbvio, é o que qualquer um
escreveria, e responde **405**. A reconciliação existiria e nunca funcionaria; o
sintoma seria um node parado para sempre e a causa, uma string.

---

### 13/08/2026 — Fase 2 · a idempotência tem dois casos, e só um é fácil

Provada duas vezes, de propósito, porque **são dois mecanismos vistos de ângulos
diferentes** e nenhum dos dois cobre o outro.

**Reentrega em linha terminal** — o caso das 31 tentativas da fal depois de um
trabalho concluído. Reenviei o webhook capturado **duas vezes em paralelo**, com
a assinatura genuína, 55s depois da entrega real: as duas voltaram
`{"ok":true,"outcome":"already"}`, e o banco terminou com um lançamento e um
asset. Fácil, porque a linha já acabou e a saída antecipada é uma leitura.

**Disputa em linha viva** — o caso difícil, e o que de fato custa dinheiro. Duas
conexões reais, A segurando a trava sem commitar e B chegando com o trabalho
ainda `running`:

```
b_esperou_na_trava ...... 15,54s  ✓
a_primeira_ganhou ....... sim ✓   (a mensagem gravada é a da entrega A)
lancamentos_no_ledger ... 0
saldo ................... 7165 -> 7165
```

**Os 15,54s são a evidência, não o placar.** Se B tivesse voltado em
milissegundos, as duas transações teriam rodado juntas e os números finais
poderiam estar certos por sorte. Sem o `for update`, as duas leriam `running` ao
mesmo tempo, as duas decidiriam cobrar, e o mesmo vídeo geraria **dois débitos**
num livro append-only onde a correção é um estorno e não um DELETE.

**O teste roda no caminho de falha de propósito.** Falha não escreve no ledger,
então ele não mexe em dinheiro e não deixa lançamento para estornar — e o portão
é o mesmo nos dois caminhos, conferido no banco por
`position('for update') < position('insert into ledger_transactions')`. Testar o
caminho pago exigiria sujar permanentemente o lugar onde o produto guarda
dinheiro para provar algo que a ordem das linhas já garante.

E a linha sintética **é apagada** ao final, não arquivada. Personagem e produto se
arquivam porque outras linhas apontam para elas; aqui não aponta nada (falha não
tem asset nem lançamento), então apagar é completo. O motivo positivo é a regra do
Ciclo Dashboard: **o número na tela conta o que a tela mostra** — uma tentativa de
vídeo inventada ficaria para sempre no histórico do projeto e no cartão.

---

### 13/08/2026 — Fase 2 · o bug que a sabotagem achou: "b-locked"

A bateria de 34 verificações rodou antes de qualquer geração paga, com chave
Ed25519 própria e o `fetch` interceptado servindo um JWKS — **código de produção
inteiro no caminho**, inclusive a normalização de base64, exercitada de propósito
publicando o `x` em base64 padrão com `=`, como a fal faz.

Ela derrubou uma verificação na primeira execução, e o defeito era real:
**`"blocked by safety policy"` era classificado como conta travada**, porque o
marcador `"locked"` casa dentro de **b-locked**. A tela mandaria avisar o
administrador quando o conserto era reformular a cena.

Corrigido com fronteira de palavra (`/\blocked\b/`) e travado com três asserções
que têm de valer **juntas**: `blocked` → recusa, `account locked` → conta,
`top up` → conta. Uma fronteira que consertasse o falso positivo às custas do
verdadeiro seria a mesma classe de erro pelo outro lado.

É a terceira ocorrência do mesmo padrão neste projeto, depois do
`"reference image image 1"` de 10/08 e dos dois bytes NUL de 11/08:
**nenhum typecheck pega, e é o argumento inteiro a favor de verificações que
comparam texto de verdade em vez de estrutura.**

No mesmo passe, as **duas** listas de recusa que eu tinha escrito — uma no motor,
outra no adaptador — viraram uma só, exportada. Duas seriam duas chances de a
mesma recusa ser lida de dois jeitos conforme a porta por onde chegou.

---

### 13/08/2026 — Fase 2 · a fechadura provada pela internet, de graça

Antes de existir dinheiro no jogo, três POSTs forjados de fora contra o endpoint
público, pelo túnel:

| tentativa | resposta | motivo no log |
|---|---|---|
| sem cabeçalho de assinatura | **401** | `missing_headers` |
| assinatura forjada | **401** | `bad_signature` |
| timestamp de 2001 | **401** | `stale_timestamp` |

Nenhum tocou o banco, cada um nomeou a própria causa, e a rota respondeu em
15–29ms. Fecha a cadeia inteira — internet → Cloudflare → Next → rota → fechadura
— sem gastar um Spark.

**O motivo vai para o log e nunca para a resposta.** Quem está sondando não
precisa saber se errou o relógio ou a chave; quem está investigando uma entrega
legítima recusada precisa saber exatamente isso.

---

### 13/08/2026 — Fase 2 · o captador, e por que a rota não foi instrumentada

O replay exige a assinatura **genuína** da fal, e só a fal produz uma. Como a
assinatura cobre `sha256(corpo bruto)`, guardar o JSON parseado e reserializar
daria um hash diferente — provado na bateria: `JSON.parse` + `JSON.stringify`
derruba a verificação. Ou seja: **ou se captura na hora, ou não se reenvia.**

A saída foi um proxy no scratchpad que grava cabeçalhos e corpo em base64 e
repassa. A alternativa era um log dentro da rota — e aí a evidência provaria um
código que **não é o que está commitado**, além de deixar instrumentação para
alguém lembrar de tirar depois.

Custo declarado: o túnel mudou de endereço e o `FAL_WEBHOOK_URL` teve de ser
colado duas vezes. Vale registrar como preço conhecido de qualquer replay futuro.

---

### 13/08/2026 — Fase 2 · três coisas que o motor decidiu, e o porquê de cada uma

**`maxDuration = 60` nas três rotas.** Sem a linha, a do webhook herdaria dez
segundos — e ela baixa um vídeo e o sobe ao Storage. Morreria no meio, em
silêncio, e as 31 reentregas da fal esconderiam o sintoma por horas antes de
alguém desconfiar. É o irmão gêmeo do achado da Fase 1a do Dashboard, quando o
`maxDuration` do canvas quase ficou para trás numa mudança de rota.

**O caminho no Storage é determinístico pelo id da geração.** Com um
`randomUUID()`, como faz a geração de imagem, duas entregas escreveriam dois
arquivos e criariam dois assets — o segundo passaria pelo unique de
`(bucket, path)` sem esbarrar em nada, porque os caminhos seriam diferentes. O
vídeo apareceria duas vezes na galeria e um arquivo ficaria órfão para sempre.
Determinístico, a segunda sobrescreve os mesmos bytes e o `upsert` devolve o
asset que já existia. Na imagem isso nunca foi necessário porque cada clique é uma
geração nova; aqui **a mesma geração pode chegar trinta e uma vezes**.

**Um caminho de conclusão, três gatilhos:** webhook, reconciliação e submissão que
falhou. Duas cópias divergiriam, e a segunda a divergir seria a que ninguém testa
— o mesmo argumento que fez a Galeria ser um *modo* do seletor de referências em
vez de uma segunda tela.

---

### 13/08/2026 — Fase 2 · o que **não** ficou provado

- **Realtime → tela.** O canal existe e escuta `INSERT`; o vídeo termina por
  **UPDATE**, e o node que escutaria não existe. É trabalho da Fase 3, e sem ele
  o laço provado aqui termina no banco, não na tela.
- **A reconciliação nunca disparou.** O webhook chegou de primeira, então os três
  caminhos (abrir projeto · botão · teto de 15 min) estão escritos e não
  exercitados. Provocar uma perda de webhook de propósito é trabalho da Fase 4.
- **O 403 de conta travada** segue mapeado e não visto — a classificação foi
  testada contra uma mensagem que eu escrevi, não contra a fal.
- **A galeria desenha o vídeo como `<img>`** hoje, o que confirmei na tela. É
  esperado e é da Fase 3.

---

### 13/08/2026 — Fase 3 · o desvio do `runSlot`, aprovado: o trabalho vivo mora no banco

**O plano da fase dizia "`runSlot` generalizado, o transporte trocando". Não foi
feito. O desvio foi levado ao Jorge com o código na mesa e aprovado por ele** —
com o argumento que fecha a discussão: *o banco é a única cópia do estado, e a
resiliência a reload e aba fechada é ganho de produto.*

**Os dois casos são opostos, e não o mesmo caso com transportes diferentes.**

| | quem sabe o que foi pedido |
|---|---|
| **imagem** | só o navegador, até cada requisição sair. `record_generation` grava a linha **depois** de a imagem existir — antes disso, quem lembra que havia intenção de gerar quatro é a fila do cliente |
| **vídeo** | o banco, desde o primeiro milissegundo. `submit_video_generation` grava `queued` **antes** de a fal ser chamada |

Generalizar `runSlot` daria ao vídeo uma **segunda cópia** de um estado que o
banco já guarda melhor. Pior: uma cópia que morre na troca de aba (o estúdio
monta o canvas com `key={activeProjectId}`), não sobrevive a um reload e
discorda do banco no instante exato em que o webhook chega com a aba fechada —
que é o instante que mais custa dinheiro, porque a geração foi cobrada e a tela
não sabe.

Então o bloco de vídeo **não guarda trabalho nenhum**: lê `listNodeVideos` e o
Realtime lhe diz quando reler. Fechar a aba no meio e voltar depois mostra o
vídeo pronto sem nada de especial acontecer — **não há o que recuperar porque
não havia o que perder.**

**A condição do Jorge, cumprida neste mesmo passe:** o comentário do `queue.ts`
ainda prometia *"no dia do vídeo ele vira `fetch → linha queued → webhook →
Realtime`"*. O dia do vídeo chegou e a promessa foi revogada — deixá-la escrita
seria a armadilha do `config/models.json` de novo: **um comentário que descreve
uma decisão revogada é pior que nenhum comentário**, porque quem o lê acha que
está lendo o desenho vigente. O parágrafo foi substituído pelo contraste acima,
com o nome da decisão e a data.

---

### 13/08/2026 — Fase 3 · o roteiro de tela, e os dois defeitos que só o print pegou

Sete itens, sete prints, em `scratchpad/evidencias/video-fase3/`. Zero Spark:
nada aqui gera, cobra ou escreve no ledger.

| # | o que o print prova |
|---|---|
| 1 | **Gerar Vídeo** na prateleira, em BLOCOS, com o glifo novo |
| 2 | o bloco nasce vazio, botão travado (`disabled === true`, conferido por JS) |
| 3 | fio de um Input de Imagem → o still aparece como espelho, botão libera (`disabled === false`) |
| 4 | modelo, duração e preço **do catálogo** — a tela diz `Kling 2.1 · 5s · 720p · 210 ⚡`, e a consulta ao banco devolve exatamente `5 / 720p / 210` |
| 5 | `@luna` no prompt → aviso e botão travado **antes** do clique |
| 6 | fio cortado → still some, botão trava de novo, com a frase que explica |
| 7 | a galeria desenha o vídeo da Fase 2 com primeiro quadro e ▶ |

**O item 7 falhou na primeira tentativa, e o defeito era real.** A galeria geral
desenhava o vídeo como `<img>` — a imagem quebrada que a Fase 2 registrou como
pendência — **mesmo com o conserto escrito e no lugar**. A consulta já devolvia
`isVideo`, a grade já sabia desenhar `<video>` com ▶, e o dado morria no meio:
`toGridItem`, em `gallery-browser.tsx`, monta o item **campo a campo** e não
copiava o campo novo.

É a quarta ocorrência da mesma classe neste projeto, depois do
`"reference image image 1"`, dos dois bytes NUL e do `b-locked`:
**nenhum typecheck pega** — o campo é opcional na origem e no destino, então
esquecê-lo é sintaticamente perfeito. O que pega é olhar a tela. *Se o roteiro
tivesse sido "conferi e passou", esta fase teria sido commitada com o único
defeito que ela se propôs a consertar ainda de pé.*

**Segundo defeito, no mesmo print.** O rodapé da prateleira dizia *"Vídeo e
storyboard chegam nas próximas fases"* — logo abaixo do bloco de vídeo que
acabara de chegar. Uma prateleira que desmente o que ela mesma oferece ensina a
não ler o rodapé. Agora diz "Storyboard e voz".

**E uma terceira coisa, que não era do roteiro mas era do mesmo defeito.** A
miniatura da galeria só faz uma coisa: abrir o Lightbox. Consertar a grade sem
o overlay teria movido a imagem quebrada **um clique para dentro**. O Lightbox
agora recebe `open(assetId, { isVideo })` — parâmetro opcional, `false` por
omissão, então os quatro chamadores de imagem não mudaram uma linha. Perguntar
ao servidor custaria uma viagem por um booleano que **quem chamou já sabe**,
porque acabou de desenhar a miniatura.

**Vídeo ampliado não tem zoom, e a ausência é a decisão.** Ampliar existe para
olhar de perto o que a miniatura não mostra; num clipe, o que a miniatura não
mostra é o **movimento**, e quem responde por isso é o play. Um clique que às
vezes amplia e às vezes pausa seria o mesmo gesto com dois significados.

**Anotado para o Passe de UI/UX:** o ▶ da miniatura é `bg-canvas/70` sobre o
primeiro quadro, e num quadro claro ele fica discreto demais — está lá, lê-se
quando se procura. Não é defeito de lógica, é contraste, e contraste é assunto
daquele passe.

---

### 13/08/2026 — Fase 3b · a bolinha da aba é projeção, e projeção mora em trigger

Aprovada com o mesmo argumento da carteira, e entregue como **migration à
parte** (`20260813230000_project_status_projection.sql`) porque migration quem
aplica é o Jorge, e porque enfiar escrita de banco na validação de uma fase de
tela mistura dois riscos diferentes.

`projects.status` existe desde 07/08/2026 com o comentário que diz o que ela é
— *"Aggregated status shown as the pulsing dot on the project tab"* — e **nunca
teve escritor**: toda aba nasceu `idle` e morreu `idle`.

**Por que trigger e não código de aplicação.** O vídeo trouxe um escritor que
não passa por rota nenhuma nossa: o webhook da fal chega com service role e
chama `complete_video_generation`. Atualização de status escrita na aplicação
simplesmente não existiria no caminho que mais importa — o de um vídeo
terminando com a aba fechada.

**A regra, em uma frase: "gerando" ganha de tudo; sem nada em voo, a bolinha
conta o último desfecho.** E `canceled` **não move a bolinha** — cancelar é
alguém parando de propósito, e vermelho para um pedido atendido seria a tela
chamando de falha o que o usuário mandou fazer. Hoje ninguém escreve `canceled`;
por isso a decisão é barata agora e cara depois.

Três detalhes que a migration registra por escrito:

- **A regra mora numa função só** (`project_status_now`), usada pelo gatilho
  **e** pelo backfill. Duas cópias divergiriam, e a segunda a divergir seria a
  que ninguém testa.
- **DELETE também dispara.** Gerações são apagadas à mão de vez em quando — a
  validação da Fase 2 apagou a linha sintética da disputa na trava —, e sem
  isso o projeto ficaria "gerando" para sempre por um trabalho que não existe.
- **A trava que não foi posta.** `revoke update (status) … from authenticated`
  parece proteger a coluna e **não faz nada**: o Postgres ignora revogação de
  coluna quando o papel tem o privilégio na tabela inteira, que é como o
  Supabase concede. Para valer seria preciso revogar UPDATE da tabela e
  reconceder coluna a coluna — deixando toda coluna futura invisível ao produto
  até alguém lembrar deste arquivo. Fica sem trava, de propósito: o gatilho
  sobrescreve na geração seguinte e o estrago máximo é alguém mentir para si
  mesmo sobre a própria bolinha.

**Aplicada pelo Jorge em 13/08/2026, e conferida no banco e na tela.** As duas
funções e os dois gatilhos existem; o backfill fez o que prometeu:

```
Primeiros Testes ... idle -> generated   (53 gerações, 0 vivas, último desfecho succeeded)
bolinha na aba ..... bg-positive, rgb(55, 201, 139)   [evidência: video-fase3b/]
```

**E a revogação foi provada por recusa, não por leitura de tabela.** A conexão
read-only do MCP tentou chamar `project_status_now` e levou
`ERROR: 42501: permission denied for function` — que é exatamente o que a linha
do `revoke` existe para produzir. `anon` e `authenticated` respondem `false` a
`has_function_privilege`; só `service_role`, que nunca sai do servidor, executa.

**O que a 3b NÃO entrega, dito antes de alguém se surpreender na Fase 4:** a
bolinha conta a verdade **no carregamento da página**, e não se mexe sozinha.
`projects` está na publicação do Realtime desde a Fase 0, mas **nenhum cliente
assina essa tabela** — o único canal que existe escuta `generations`, e é o que
move o bloco de vídeo. Ou seja, na geração paga da Fase 4 o **node** vai andar ao
vivo e a **bolinha** só vai mudar depois de um F5. Fechar essa distância é uma
assinatura de `projects` na tela do estúdio; fica para a Fase 4, junto com a
geração que a exercita — porque é exatamente ali que ela se prova.

---

### 13/08/2026 — Frente Vídeo · a visão alinhada — registro, não construção

Alinhado com o Jorge na autorização da Fase 3. **Nada aqui é para construir
agora**; está escrito para que a Fase 4 e os ciclos seguintes não redescubram
por acidente.

1. **Mapa de vídeo: três nodes** — Gerar Vídeo (básico) · Motion Control ·
   Máquina de Influencers. **A fronteira entre eles é a topologia de entradas**,
   não o tamanho da funcionalidade.
2. **Modos são receitas de prompt, como dado de catálogo — não código.** Dois
   eixos: **formato** (POV, Selfie, Review, Comercial, Demonstração, Provador,
   React, Rotina/GRWM) × **estilo**, sendo UGC um estilo **transversal** e não
   um formato.
3. **📌 Backlog · Máquina de Influencers**, chegando em camadas: muda
   (composição + animação, dependências já existem) → falada (depende de
   Voz/Lipsync) → multi-cena (depende de Roteiro/Storyboard).
4. **📌 Backlog · Biblioteca de CTAs por canal** — camada do Roteiro, estrutura
   gancho/corpo/CTA; CTA falado depende de voz; TikTok Shop ("carrinho laranja")
   é o primeiro cliente.
5. **📌 Backlog · continuar vídeo a partir do último frame (capítulos)** —
   conversa do Storyboard, item do esboço original.
6. **A voz pertence à PERSONAGEM, não ao vídeo.** Configura-se uma vez no
   character sheet e persiste entre gerações. É princípio, e decide sozinho
   onde a Fase de voz vai morar.
7. **📌 Backlog · Arsenal do sidebar: organização e nomenclatura (tema Labs)** —
   decidir no Passe de UI/UX.
8. **Nota de mercado:** concorrente em pré-lançamento com formatos equivalentes.
   Vale como validação da direção; os diferenciais nossos continuam sendo
   identidade persistente, canvas componível, custo auditável e arquitetura de
   lote já nascida.

---

### 14/08/2026 — Fase 4 · as duas fechaduras, e a descoberta que salvou o webhook

Abertura da Fase 4. Deploy de produção conferido antes de tudo: o
`dpl_Cdwgd6qiiWHQt76pqaAeGwQwcijk` está `READY`, com `aliasError: null`, no
commit `69bc103` — o mesmo do local e do `origin/master` —, e o alias
`creator-tks-labs.vercel.app` aponta para ele.

**As provas de graça, e o método de sempre: o que prova o caminho feliz são os
caminhos tristes ao lado.** Um POST forjado em dois endereços diferentes, e a
resposta lida por contraste:

| requisição | status | corpo | quem recusou |
|---|---|---|---|
| POST forjado no **alias de produção** | 401 | `{"ok":false}` — 12 bytes | **a nossa assinatura** |
| POST forjado na **URL gerada** do deployment | 401 | `{"protection":…"Protected deployment"}` — 436 bytes | **a borda da Vercel** |
| GET no alias | 405 | vazio, com `x-matched-path` na rota | a rota, viva, dizendo que só aceita POST |

A causa nomeada apareceu onde o desenho manda — no log da plataforma, nunca na
resposta: `[fal-webhook] recusado: missing_headers`. **E a lista de logs prova
uma segunda coisa pela ausência:** o POST na URL gerada não deixou linha nenhuma,
porque nunca chegou à função. Dois 401 com o mesmo número e autores diferentes,
e a única maneira de distingui-los é essa.

**A descoberta que valia a fase inteira.** O projeto está com *Standard
Protection* ligada (`ssoProtection: all_except_custom_domains`), e a leitura
ingênua disso é "produção está atrás de SSO" — o que significaria que **a fal não
consegue entregar o retorno**, e que a geração paga ficaria pendurada para
sempre. A medição diz o contrário: a proteção cobre as **URLs geradas**, não o
domínio de produção. O webhook está alcançável. Foi um risco silencioso fechado
por três `curl` e zero Spark.

---

### 14/08/2026 — Fase 4 · o canal que dizia `SUBSCRIBED` e não escutava nada

A tarefa era pequena e declarada desde a 3b: fechar a distância da bolinha com
uma assinatura de `projects` na tela do estúdio. O código saiu em meia hora. O
que veio depois tomou a manhã, e **encontrou um defeito que estava no produto
desde o Ciclo Fila.**

**O sintoma.** Escrita a assinatura, a bolinha não se mexia. O canal respondia
`SUBSCRIBED`, aparecia em `getChannels()` como `joined`, carregava id de binding
— e três flips de `projects.status` rodados no SQL editor não chegaram à tela.

**Sete hipóteses morreram, todas medidas, nenhuma assumida.** `REPLICA IDENTITY
DEFAULT` (a doc do Supabase só fala em *receber* o registro antigo, e foi lida
antes de concluir); a publicação (publica UPDATE); o filtro (`user_id` do projeto
idêntico ao do tópico, e sondas com o mesmo filtro recebiam); o nome do tópico
colidindo com o formato legado `realtime:<schema>:<tabela>` (quatro tópicos
testados, todos receberam); RLS por socket anônimo (uma sonda **sem filtro**
recebeu no mesmo socket, e o RLS a barraria igual); a corrida do StrictMode
(reproduzida exatamente — o segundo canal recebia); e "é coisa de
desenvolvimento", reproduzida com `next build` + `next start`, o mesmo bundle que
a Vercel serve.

**Uma contaminação, registrada porque quase virou conclusão.** As primeiras
medições usaram canais de diagnóstico com configuração **idêntica** à do canal da
aplicação — mesma assinatura no servidor. Eles podiam estar roubando os eventos
que eu estava investigando, o que faria do meu instrumento a causa do sintoma.
Tudo foi refeito com sonda de configuração diferente. *Instrumento que divide
assinatura com o observado não é instrumento; é participante.*

**A causa raiz.** Um canal assinado durante a **hidratação** entra no ar e não
escuta nada. Duas medidas fecharam o caso:

```
mesmo evento, mesma página, mesmo cliente, mesma configuração
  canal nascido na hidratação ......... 0 eventos
  canal nascido 2.500 ms depois ....... 1 evento

realtime.subscription, no servidor
  com os DOIS canais do produto joined ....... 0 linhas
  com um canal qualquer nascido mais tarde ... 1 linha (claims_role = authenticated)
```

A coluna `claims_role` é a peça que faltava. O `access_token` do usuário chega ao
Realtime de forma assíncrona — o `@supabase/ssr` lê a sessão dos cookies e só
então avisa o socket. Quem assina antes disso manda um `join` sem identidade: o
tópico é aceito, mas a assinatura de `postgres_changes`, que precisa das claims
para casar com o RLS, não é criada. **A porta abre; ninguém entra.**

**`SUBSCRIBED` é o tópico aceito, não a assinatura registrada.** O log de
desenvolvimento que a Fase 0 criou justamente porque "um canal é a única peça
cujo mau funcionamento é indistinguível de não existir" dizia a verdade e mentia
do mesmo jeito. Quem contou a história foi `realtime.subscription`, do lado do
servidor. Fica a regra: **canal se audita no banco, não no console.**

**O alcance, que é o que importa.** O canal de `generations` tinha o mesmo
defeito — e é ele que move o node quando o webhook do vídeo termina. Na frente de
imagem nada apareceu porque o bloco relê o banco por conta própria quando a fila
esvazia: o canal era o cinto de segurança do reload, e **cinto que não existe só
se descobre na batida**. No vídeo não há segunda leitura. Uma geração paga feita
antes deste conserto teria deixado o node parado em "Gerando" até um F5, com o
vídeo pago, gravado e cobrado do outro lado.

**O conserto: `lib/supabase/realtime.ts` · `openChannelWhenAuthed()`.** Espera a
sessão, entrega o token ao Realtime e só então assina. **Não é um `setTimeout`**:
um número mágico só acerta enquanto a máquina, a rede e o navegador se
comportarem como no dia em que ele foi escolhido — e quando erra, erra de volta
para o silêncio de antes. Esperar o token é esperar a coisa certa.

Verificado nos dois sentidos, e no bundle de produção:

```
realtime.subscription com a página aberta
  antes do conserto ..... 0 linhas
  depois do conserto .... 2 linhas   (generations + projects, authenticated)

a bolinha na tela, por MutationObserver, sem canal de diagnóstico nenhum
  10:57:45    8.985 ms   Gerado    rgb(55, 201, 139)
  11:01:48  252.759 ms   Gerando   rgb(242, 181, 68)  + halo pulsante
  11:02:07  271.144 ms   Gerado    rgb(55, 201, 139)
```

O cronômetro é a prova de que não houve F5: `performance.now()` voltaria a zero
num reload, e ele sobe monotonicamente atravessando as duas transições.

**A decisão de escopo, dita em voz alta.** Consertar `generation-feed.ts` estava
fora da tarefa declarada. Foi feito assim mesmo, porque é o mesmo defeito, num
arquivo que a geração paga da própria Fase 4 ia exercitar — e entregar a bolinha
funcionando ao lado de um node de vídeo mudo seria entregar a metade que não
importa.

---

### 14/08/2026 — Fase 4 · a geração paga, e a arbitragem do preço contra a fatura

Um clipe, dirigido pelo Jorge na interface de produção: *"ela vira para a câmera, sorri e comemora levantando o controle de videogame"*, a partir de uma imagem da @luna no quarto gamer. 72 segundos entre o clique e o vídeo na tela.

**As duas coisas consertadas hoje foram exercitadas no caminho real, e as duas funcionaram:** o node saiu de "Gerando" e mostrou o vídeo **sozinho**, e a bolinha da aba pulsou amarela e voltou a verde **sozinha**. Nenhum F5.

**A auditoria, contra o marco zero gravado antes do clique:**

| | antes | depois |
|---|---|---|
| saldo | 7.165 ⚡ | **6.955** ⚡ |
| lançamentos | 42 | **43** — um só |
| gerações | 56 | **57** |
| assets | 53 | **54** |

O lançamento tem `created_at = 14:27:41.861333`, **idêntico** ao `completed_at` da geração: mesmo microssegundo, uma transação só. E o asset foi gravado às 14:27:41.406 — **antes** da cobrança. A ordem é a que importa: nada é cobrado por um vídeo que ainda não está no Storage.

**A ARBITRAGEM DO PREÇO, fechada contra a fatura.** A dúvida vinha da Fase 0: a caixa de pricing da fal dizia US$ 0,28 e o readme do modelo dizia US$ 0,25, e o catálogo foi escrito acreditando na caixa (`real_cost_cents = 154`). O painel de billing saiu de **US$ 0,28 (1 request)** para **US$ 0,56 (2 requests)** — este clipe custou **US$ 0,28**. **A caixa de pricing venceu o readme**, e o catálogo estava certo.

A conferência que fecha o argumento por outro lado: US$ 0,56 ao câmbio implícito do catálogo (~R$ 5,50/US$) dá **R$ 3,08** — exatamente o que os dois `real_cost_cents` de 154 previam. **Margem 1,3636× → 1,36×, confirmada contra fatura, não contra estimativa.**

**Deriva de rosto: não houve.** A @luna manteve o rosto do primeiro ao último quadro. O item *"@ contribui texto de identidade"* continua dormindo no backlog — o resultado não deu o gatilho que o acordaria.

---

### 14/08/2026 — Fase 4 · o saldo surdo, e a carteira que passou a se anunciar

**Defeito encontrado pelo dono, na tela, depois do sucesso:** o vídeo foi gerado e cobrado, e o saldo **não se moveu** — nem no cabeçalho, nem no rodapé do bloco. Só com F5. **Dinheiro na tela mentindo por 210 ⚡.**

A suspeita dele estava certa: mesma família do canal mudo. Dois leitores, duas surdezes, uma origem só:

- o **cabeçalho** lia a `prop` do servidor, que só muda quando o servidor renderiza de novo;
- o **rodapé do bloco** lia o store, semeado por aquela mesma prop e movido apenas pela subtração otimista da fila de **imagens**.

E a cobrança do vídeo não passa por nenhum dos dois: acontece no webhook da fal, servidor puro. Nenhuma resposta volta ao navegador, nenhuma subtração roda, nenhuma página re-renderiza. **O dinheiro se move num lugar onde a tela não tem ninguém escutando.**

**A decisão: escutar a carteira, não o fim da geração.** Dava para reagir ao término de uma geração — o canal de `generations` está aberto ali do lado. Seria consertar o sintoma que apareceu e deixar de pé todos os outros: estorno, recarga, correção administrativa, extração. `wallets.balance_cents` é **projeção do ledger mantida por gatilho** — o exemplo que a própria decisão da 3b usou para justificar a bolinha —, e projeção quem mantém, e quem anuncia, é o banco. **A carteira é o fato; a geração é só um dos motivos.**

Migration `20260814150000_realtime_wallets.sql` (aplicada pelo Jorge em 14/08/2026): `wallets` entra na publicação. Não muda dado, coluna nem política.

**O teste, sem gastar e sem mentir no banco.** Um valor falso plantado **apenas na memória do navegador** (1 centavo), e então um UPDATE **no-op** na carteira — `set balance_cents = balance_cents`, zero centavos movidos, zero linhas no ledger. O banco anuncia; a tela se corrige:

```
12:05:49    43.526 ms   6.955 / 6955   R$ 69,55   <- verdade
12:05:49    43.578 ms   1     / 1      R$ 0,01    <- mentira plantada
12:07:23   137.621 ms   6.955 / 6955   R$ 69,55   <- o BANCO corrigiu
```

Foi descartada a alternativa de escrever um saldo diferente e voltar: seria gravar número falso na tabela do dinheiro, e `balance_cents` só é recalculada quando entra lançamento novo — a mentira ficaria lá.

**Três coisas provadas de uma vez.** Que o canal entrega; que o **cabeçalho** obedece (antes do conserto ele lia a prop e teria ficado em 6.955 durante a mentira); e que o **rodapé** obedece — e junto com ele a **trava de saldo**, que travou o botão com "Sparks insuficientes para este vídeo" e o destravou na correção. A trava lia a mesma fonte surda, e sarou junto.

**Lacuna declarada, não consertada:** o cabeçalho do vestíbulo (`dashboard-header.tsx`) tem o mesmo defeito e continua com ele. É Server Component, e torná-lo vivo exige convertê-lo em client — decisão maior que este ciclo, porque o extrato ao lado dele também é renderizado no servidor, e um saldo vivo ao lado de um extrato parado seria uma inconsistência nova. Fica nomeado.

---

### 14/08/2026 — 📌 Backlog · Cache de imagens no canvas (F5 re-baixa tudo)

Nomeado pelo Jorge. **Registrar, não construir.**

**Sintoma:** carregamento lento depois de um F5 num canvas com muitos nodes de imagem. **Suspeita:** os links assinados do Storage trazem URL nova a cada visita, e URL nova é recurso novo para o navegador — o cache nunca é usado, e tudo é baixado outra vez.

**Escopo transversal:** vale para toda tela que mostra imagem — canvas, galeria, seletor de referências, coluna de imagens canônicas. Tem investigação e medição próprias (medir antes de mexer, como o achado da captura intermitente ensinou), e é **candidato a ciclo junto do Passe de UI/UX**.

---

### 14/08/2026 — Frente Vídeo · Ciclo 1 fechado, com o placar

O ciclo que fez a invariante 1 deixar de ser promessa. Fila → webhook → Realtime existe, roda em produção e foi exercitado com dinheiro real.

**O que este ciclo entregou:** o catálogo da fal e a cobrança de vídeo em duas partes; o motor assíncrono com assinatura ED25519 e caminho único de conclusão; o bloco na tela com o banco como estado vivo; a bolinha da aba como projeção por trigger; e — encontrado a caminho — o conserto dos canais mudos e do saldo surdo.

**O placar de custo, do ciclo inteiro:**

| | |
|---|---|
| vídeos gerados | **2** (Fase 2 e Fase 4) |
| da carteira | **420 ⚡** = R$ 4,20 |
| custo real pelo catálogo | 308 centavos = **R$ 3,08** |
| fatura da fal | **US$ 0,56** |
| margem | **1,36×**, confirmada contra fatura |

**O placar honesto do que ficou sem prova**, porque exige custo ou uma falha real: `pending` com trabalho vivo; o teto de 15 minutos com `giveUp`; `failed` vindo do provedor; a corrida `already`; `provider_account` (402/403 da fal, a **nossa** conta no provedor sem crédito — não a do usuário); e o webhook com assinatura **válida**, que só a fal consegue produzir. Do webhook, o que dá para provar sozinho é a recusa — e ela foi provada, com causa nomeada.

**O que foi exercitado de graça na reconciliação:** linha já terminal respondendo `succeeded` sem falar com o provedor e **sem cobrar de novo**; `not_found` provando a posse por RLS; `invalid` em duas formas; e `unauthenticated` sem sessão. Ledger, saldo, assets e gerações **idênticos** antes e depois das cinco chamadas.

**Três lições que sobrevivem ao ciclo:**

1. **Canal se audita no banco, não no console.** `SUBSCRIBED` é o tópico aceito, não a assinatura registrada.
2. **Instrumento que divide assinatura com o observado não é instrumento; é participante.** Metade de uma manhã foi gasta perseguindo um sintoma que o próprio diagnóstico causava.
3. **Cinto que não existe só se descobre na batida.** O canal era o cinto de segurança do reload na frente de imagem, e ninguém notou que ele estava desamarrado até o vídeo depender dele para tudo.

---

## Frente Storyboard — Ciclo 1: O Elo

> O ciclo que ensina o produto a contar histórias em capítulos. Dado um vídeo
> pronto, o último quadro dele vira o ponto de partida do próximo — à mão, um
> gesto de cada vez, antes de existir Roteiro ou Máquina. **A visão da frente
> inteira (roteiro, fichas de cena, folha montada, a Máquina) fica registrada na
> Fase 4;** este ciclo constrói só a primeira peça dela.

### 15/08/2026 — Fase 0 · a rota do quadro, decidida com o navegador na mão

A pergunta era cliente (um `<video>` + canvas) contra servidor (ffmpeg numa função). Foi respondida com medição, contra o vídeo real da @luna que já estava no Storage, e não com argumento.

**O CORS permite, e o controle é a metade que prova.** As URLs assinadas do nosso Storage devolvem `Access-Control-Allow-Origin: *` — no GET, no HEAD e no preflight, com `accept-ranges: bytes`. No navegador, na mesma página e no mesmo minuto:

| | resultado |
|---|---|
| `<video crossorigin="anonymous">` | canvas **limpo** — `getImageData` e `toBlob` funcionaram |
| o mesmo vídeo **sem** o atributo | `SecurityError: Tainted canvases may not be exported` |

O sucesso sozinho não provaria nada. **É o controle que mostra que o `crossorigin` é obrigatório e não decoração:** sem ele o navegador nem manda `Origin`, trata a resposta como opaca e contamina o canvas. Um detalhe que teria custado uma rodada inteira de diagnóstico na fase seguinte.

**A rota servidor perdeu por uma distância que não é discutível.** O último quadro de um H.264 não é keyframe, então não existe "pegar sem decodificar" em lugar nenhum — a diferença é onde mora o decodificador. No navegador ele já existe e custa zero; no servidor custaria **68 MB medidos** (`@ffmpeg-installer/linux-x64`) dos 250 MB de bundle da Vercel, uma dependência nova a aprovar, e o download de 4 MB para dentro da função a cada quadro. Para um trabalho de meio segundo.

**O último quadro do Kling é bom, e isso também foi medido em vez de suposto.** Duração 5,042 s, 960×960. A luminância anda entre 58,5 e 61,0 do primeiro ao último quadro — **não escurece**. A nitidez cai 13% (5,49 → 4,77), e olhando a imagem dá para ver por quê: o borrão está no controle de videogame, que está em movimento; o rosto está nítido. O quadro tem a @luna virada para a câmera, sorrindo — **um ponto de partida melhor que o original**, porque ela já está olhando para quem assiste.

E `currentTime = duration` basta: o quadro do fim exato e o de 40 ms antes são **byte a byte o mesmo arquivo** (SHA-256 idêntico). Nenhum epsilon mágico. *Medido no Chrome; o recuo de 50 ms ficou no código como rede para navegadores que recortem diferente.*

**O fallback de "N ms antes do fim" NÃO foi construído**, e a ausência é a decisão: não há necessidade medida, e uma amostra é uma amostra — mesma disciplina do registro da recusa em "@luna sorrindo". O `derived_from_ms` acumula o dado; se um quadro borrado aparecer no uso real, a investigação começa com caso concreto em vez de estatística fabricada.

**Achado de catálogo, registrado para ninguém tropeçar:** a resolução real é **960×960**, e o catálogo diz `720p`. O `720p` é o **nível do endpoint**, não a contagem de pixels — quem assumisse 1280×720 entregaria um quadro esticado. O canvas é criado com `videoWidth × videoHeight`, e é isso que cumpre "resolução fiel à origem".

---

### 15/08/2026 — Fase 0 · a aba escondida não decodifica vídeo 🔎 achado fora do roteiro

Não estava na lista de perguntas e mudou o desenho do produto. Um `<video>` numa aba com `visibilityState === "hidden"` emite `stalled` aos ~3 s e **nunca** chega a `loadedmetadata`. Reproduzido oito vezes — nos dois vídeos, com `preload="metadata"` e `"auto"`, com blob URL local (bytes já baixados) e até com `play()`. Enquanto isso, um `fetch()` dos mesmos bytes volta em **4 ms**. Não é rede: é a pilha de mídia do navegador.

O contraste que fecha a causa veio depois, com a janela na frente — **mesma página, mesmo arquivo, mesmo código**:

```
aba ESCONDIDA   stalled@3,2s · sem metadata em 20–25 s
aba VISÍVEL     loadedmetadata@31ms · TOTAL 543 ms · canvas limpo
```

**A consequência de produto: extrair é gesto de quem está olhando.** Não existe "extrai sozinho quando o vídeo termina" — seria uma funcionalidade que falha em silêncio exatamente quando ninguém está vendo. E a recusa dessa situação ganhou frase própria, com o conserto dentro dela, em vez de uma espera de quinze segundos terminando em "não deu".

**A consequência de método:** validação de tela que envolva vídeo exige a janela visível de verdade. Uma aba atrás valida um `stalled`.

---

### 15/08/2026 — Fase 1 · a linhagem: duas perguntas, duas colunas
**Migration:** `20260815195510_asset_lineage.sql` (aplicada pelo Jorge)

`assets` tinha treze colunas e nenhuma dizia de onde um arquivo veio. Bastava enquanto tudo era ou **enviado** (não veio de lugar nenhum) ou **gerado** (apontado por `generations.result_asset_id`). O quadro final de um vídeo é a primeira coisa deste produto que não é nem uma nem outra.

**Não é linha em `generations`, e isso é schema e não gosto.** `provider` e `model` são `NOT NULL`, e um quadro derivado não tem nenhum dos dois — não houve chamada, preço nem catálogo. E ainda que coubesse, quebraria a regra ratificada em 12/08: o cartão do projeto conta imagens geradas, e o quadro seria a mesma imagem contada duas vezes. **Quadro derivado é engenharia, não geração:** não passa por `generations`, não toca o ledger, não custa Spark.

**`source` não muda, e a recusa do enum tem custo medido.** Acrescentar `'derived'` a `asset_source` parecia o mais honesto e é o mais caro: o filtro da galeria oferece `todas / geradas / enviadas`, e um terceiro valor cairia fora dos três — quem procurasse em "geradas" **não acharia** o quadro do vídeo que ele mesmo gerou. Então as perguntas se separam, porque sempre foram duas: `source` responde *quem pôs o arquivo aqui* (o sistema), `derived_from_asset_id` responde *de onde vieram os pixels*. **O que identifica um derivado é o dado, nunca o rótulo.** *(Conferido na validação da Fase 2: o quadro aparece sob "Geradas". Com o enum novo, não apareceria.)*

**`derived_from_ms` guarda o instante**, para o registro dizer um fato conferível — *o quadro em 5042 ms* — em vez de uma afirmação — *o último quadro*. E a checagem `assets_derived_ms_requires_origin` vale **numa direção só**, de propósito: um instante sem origem é impossível, uma origem sem instante não — porque nem toda derivação futura é no tempo (um recorte de imagem tem origem e não tem instante), e uma trava simétrica cobraria uma migration daquele dia por uma regra que só vale para vídeo.

FK `on delete set null` pelo precedente de `entities.cover_asset_id`: apagar o vídeo não pode apagar o quadro, que a essa altura já é cartão no canvas e possivelmente semente de uma geração paga. Perder a linhagem custa auditoria; perder o quadro custa trabalho.

**Uma prova de sintaxe que não é leitura.** Antes de a migration sair da minha mão, ela passou pelo **parser real do Postgres** (`libpg-query`, sem nenhum contato com o banco): 7 statements, os pretendidos. E o verificador foi sabotado com três SQLs inválidos — aspa não fechada, palavra-chave errada, parêntese aberto — porque um verificador que nunca reprova não verifica nada. A leitura do AST pegou um erro que a minha releitura não pegou: uma aspa fora do lugar num `comment on` que era **sintaticamente válida** e deixava a frase quebrada.

Conferido no banco depois de aplicada: as duas colunas, a FK com SET NULL, as três constraints com a definição real, o índice parcial, e as 54 linhas antigas nulas nas duas. O predicado da trava assimétrica foi avaliado nos cinco casos, e **os dois que devem reprovar reprovaram** — uma trava que só passa não prova nada.

**Junto foi a lista de migrations do `arquitetura.md`**, que estava nove entradas atrasada. Acrescentar só a nova faria a lista *parecer* atual sendo errada no meio — pior que desatualizada.

---

### 15/08/2026 — Fase 2 · o quadro vira imagem, e o elo existe

O botão **"Continuar deste vídeo"** entra sob a moldura do bloco Gerar Vídeo, e só quando há vídeo pronto nela. Cinco passos, nenhum pago: assinar o link de novo → ler o quadro → subir ao Storage → registrar com a linhagem → pôr o card no canvas e levar a tela até ele.

**O link é assinado de novo, e não reusado.** As URLs valem uma hora; um canvas aberto desde o almoço tem link morto, e a falha apareceria como *"não consegui ler o vídeo"* quando a causa é o relógio.

**O rótulo é montado no servidor, pelo id.** O navegador afirma onde subiu, de qual vídeo e em que instante; o servidor confere o que precisa ser verdade (o caminho é da pasta do chamador, o asset de origem é dele e é `kind = 'video'`) e **não aceita nome nenhum** — ele lê o `label` do vídeo e monta *"Último quadro · …"*. É a divisão de 10/08 — **pode nomear, nunca pode alargar** —, só que aqui nem nomear: registro de auditoria que acredita no rótulo que o cliente mandou não é registro de auditoria.

**PNG, e a escolha custa 1 MB.** Medido: PNG 1,18 MB contra JPEG q0,92 em 140 KB. O quadro vai ser o primeiro frame do próximo clipe, ou seja, entra numa geração paga como referência de identidade — e já carrega a compressão do H.264. Somar uma segunda geração de perda em cima de um rosto é exatamente o que este produto existe para recusar. Storage é custo nosso e é desprezível.

**Clicar duas vezes não cria dois quadros.** Caminho determinístico pelo id do vídeo, então a segunda subida sobrescreve os mesmos bytes e a escrituração devolve o asset que já existia. Mesma decisão do `video-complete.ts`: execução dupla sobrescreve, nunca duplica.

**O card nasce à direita**, ao contrário de todos os outros inputs — que nascem à esquerda porque é desse lado que o fio chega. Este nasce à direita porque é o que veio **depois**, e assim o canvas passa a ser lido na ordem em que a história é contada.

**E o botão diz que é grátis.** Ele fica a três centímetros de um que anuncia "Custará 210 ⚡". Uma ação sem custo encostada numa paga, sem dizer qual é qual, é a tela ensinando a hesitar — então o subtítulo diz *"o último quadro vira a partida do próximo · sem custo"*.

#### A validação, zero Spark

Seis itens, todos com print, em `scratchpad/evidencias/storyboard-c1-fase2/`:

| # | o que ficou provado |
|---|---|
| 1 | dois blocos de vídeo no mesmo quadro: **só o que tem resultado tem o botão** |
| 2 | o botão sob a moldura, com o **"sem custo"** ao lado de um "Custará 210 ⚡" |
| 3 | o clique → o quadro vira **Input de Imagem à direita**, selecionado, com a tela indo até ele |
| 4 | o quadro na galeria, e **sob o filtro "Geradas"** — a decisão da Fase 1 valendo na prática |
| 5 | o banco antes e depois: gerações 57→57, lançamentos 43→43, saldo 6.955→6.955 |
| 6 | clicar de novo → **não duplica**: destaca o card e diz por quê |

O item 5 é o que mais vale, e a prova não é a igualdade dos números: é a **data da última linha**. Depois de três cliques, a geração mais recente continua sendo `14/08 14:26` e o lançamento mais recente `14/08 14:27` — os do vídeo pago de ontem. **Nada foi escrito hoje em nenhuma das duas tabelas.** Zero Spark, e não "quase zero".

E o `derived_from_ms` gravado foi **5042** — o mesmo número que a investigação tinha medido de manhã no mesmo arquivo, por um caminho independente: uma página de teste solta contra o código de produção.

#### O que ficou sem prova, dito em vez de contado

A recusa `hidden_tab` — a frase que nasceu do achado mais útil da Fase 0 — **não foi vista na tela**, e a limitação é do instrumento e não do produto: a extensão que dirige o navegador **ativa a aba** para executar qualquer script, então "clicar com a aba escondida" é uma combinação que eu não consigo produzir. O mecanismo está medido oito vezes e o contraste com a aba visível está acima; o que falta é a frase aparecendo, não a condição existindo.

---

### 15/08/2026 — Fase 3 · o elo completo: o par nasce ligado

O gesto deixa de entregar um card e passa a entregar **o capítulo seguinte**: um Input de Imagem com o quadro e um Gerar Vídeo já ligado a ele, com o modelo herdado e o prompt vazio. É o `addChainedGenerator` aplicado ao vídeo, e a frase dele é o argumento inteiro — *o arrastar que qualquer um faria à mão, como um clique, que é o que transforma uma pilha de tentativas num fluxo.*

**Herda o modelo, não herda o prompt.** É a mesma história, então o modelo vem junto; o prompt era a direção daquela cena, e o próximo capítulo é outra. Doutrina do Duplicar — copia a pergunta, nunca a resposta — aplicada a uma continuação em vez de a uma cópia.

**A armadilha, nomeada no plano e confirmada escrevendo:** construir node e aresta pelo store **não passa pelo `onConnect`**, então nada preencheria o `sourceAssetId` do bloco novo sozinho — ele nasceria com a faixa dizendo "Conecte uma imagem" e o botão travado, ligado a um card que está bem ali. A escrita é explícita, pelo mesmo cuidado que faz o `addChainedGenerator` escrever as `references` na mão. **E o teste disso não é olhar o campo, é olhar o botão**: ele só destrava quando o still existe.

**"Garante o par" é mais forte que "não duplica", e a diferença tem um ramo próprio.** Se o card já existe mas o bloco adiante dele não — alguém apagou, ou o card veio por outro caminho —, o gesto cria **só o bloco que faltava**, ligado ao card que já estava lá. Foi o ramo que mais valeu provar: os cards de Input ficaram em 4 enquanto os nodes iam de 19 para 20.

#### O passo zero, que a fase pediu ao ser escrita

Cada clique re-extraía o quadro, inclusive quando ele já existia. Isso tornava a frase *"já está no fluxo"* cara de produzir — 4 MB baixados, uma decodificação e 1,2 MB subidos para concluir que não havia nada a fazer — e, pior, **fazia-a depender de aba visível**, porque a leitura passa pelo decodificador.

Agora o gesto pergunta primeiro (`findDerivedFrame`, uma consulta no índice parcial que a Fase 1 criou). **Uma frase que só informa não pode custar mais que a ação que ela informa não ter acontecido.**

#### O selo, e por que ele lê o dado

A galeria do seletor marca o quadro derivado com **"quadro de vídeo"**, lido de `derivedFromAssetId` — do **dado**, nunca do `source` nem do rótulo. Numa miniatura de 100px o quadro final de um clipe é indistinguível de uma foto, e a diferença importa antes do clique. Reusa o campo `badge` que a `ImageGrid` já tinha desde a Galeria geral: nenhum componente novo.

#### A validação, zero Spark

Prints e medições em `scratchpad/evidencias/storyboard-c1-fase3/`. O canvas foi limpo de volta ao estado pré-Fase 2 antes de começar.

| ramo | partida | nodes | Inputs | aviso |
|---|---|---|---|---|
| `both` | nada existia | 18 → **20** | 3 → 4 | nenhum |
| `none` | o par de pé | 20 → **20** | 4 → 4 | "já está no fluxo" |
| `video` | o card sim, o bloco não | 19 → **20** | 4 → **4** | nenhum |

E o grafo salvo prova que a corrente é do documento e não da tela: capítulo 1 com still `d2a8b572`, capítulo 2 com still **`e707ac2c`** — o quadro derivado — e dois fios chegando em blocos de vídeo. Banco intocado: 57 gerações, 43 lançamentos, saldo 6.955, **1** derivado (o mesmo da Fase 2).

#### Duas coisas que não são falsificáveis hoje, ditas em vez de contadas

**A herança do modelo não pôde ser provada, e a razão é o catálogo:** `ai_models` vende um modelo de vídeo só, então não existe combinação em que o herdado e o padrão discordem. No grafo salvo os dois blocos têm `modelId` nulo — o de origem nunca escolheu um explicitamente, e herdar nulo é o comportamento certo, porque cai no padrão do catálogo, que é o mesmo modelo. O teste nasce no dia em que houver um segundo.

**O caminho completo de extração não foi reexercitado**, porque o passo zero encontra o quadro que a Fase 2 criou e pula tudo — que é exatamente o que ele existe para fazer. Ele volta a rodar sozinho na Fase 4: o clipe do capítulo 2 nasce sem quadro extraído, então "Continuar deste vídeo" nele percorre os cinco passos inteiros.

---

### 15/08/2026 — Fase 4 · a prova do elo: o capítulo 2 da @luna

Um clipe dirigido pelo Jorge na interface de produção — *"ela abaixa o controle e volta a olhar para a TV"* —, partindo **do último quadro do capítulo 1**. Sessenta e seis segundos entre o clique e o vídeo na tela.

A imagem de partida gravada na geração é `e707ac2c`, que é o asset derivado cuja linhagem aponta para o vídeo do capítulo 1. **O elo não é uma frase sobre o produto: é uma coluna apontando para outra.**

**A auditoria, contra o marco zero gravado antes do clique:**

| | antes | depois |
|---|---|---|
| saldo | 6.955 ⚡ | **6.745** ⚡ |
| gerações | 57 | **58** |
| lançamentos | 43 | **44** — um só |
| assets | 55 | **56** |

O lançamento tem `created_at = 23:50:34.011124`, **idêntico** ao `completed_at` da geração: mesmo microssegundo, uma transação só. E o asset foi gravado às `23:50:33.774` — **237 ms antes** da cobrança. Nada é cobrado por um vídeo que ainda não está no Storage. Margem **1,36×**, a mesma confirmada contra fatura ontem.

#### O que sobreviveu à emenda

| quadro | luz | nitidez |
|---|---|---|
| cap1 primeiro *(a imagem original)* | 58,5 | 5,49 |
| **cap1 último** *(o quadro extraído)* | **59,5** | **4,77** |
| **cap2 primeiro** *(o mesmo instante)* | **60,7** | **4,89** |
| cap2 em 0,6 s | 62,6 | 5,34 |
| cap2 último | 51,8 | 5,72 |

As duas linhas do meio são a emenda vista dos dois lados: 1,2 de luminância e 0,12 de nitidez de diferença. **O capítulo 2 recomeça praticamente no quadro em que o capítulo 1 parou.**

- **Rosto: sobreviveu.** Em 0,6 s ela ainda encara a câmera, e é a mesma pessoa — mesmos olhos, mesmo sorriso, mesma mandíbula, mesmos brincos, e a **mesma tatuagem manuscrita no pulso esquerdo**.
- **Cenário: sobreviveu.** A TV de tubo com o Tekken 3 e "JIN KAZAMA", a parede laranja, as espumas acústicas, os painéis de luz e a mesa de borda laranja continuam lá — inclusive quando a câmera abre e mostra mais quarto do que o capítulo 1 jamais mostrou.
- **Traje: sobreviveu.** A regata bege, do primeiro quadro ao último.
- **A emenda é assistível.** O capítulo 2 abre onde o 1 fechou, a direção é obedecida, e a câmera abre junto — o que dá à costura um movimento próprio em vez de um corte seco.

#### A metade da prova que eu não podia ver

Tudo acima é banco e pixel: o que eu consigo medir sozinho. **A outra metade é de quem estava diante da tela**, e o Jorge a registrou:

> o node saiu de "Gerando" e mostrou o vídeo **sozinho**, sem F5; o saldo caiu de 6.955 para 6.745 **sozinho**; a bolinha pulsou e voltou. E, assistindo os dois clipes: *"os dois capítulos emendam — parece uma história contínua, a @luna atravessa o corte."*

As três primeiras são os consertos de 14/08 — os canais mudos e o saldo surdo — valendo de novo, agora num caminho que nasceu depois deles. A quarta é a única coisa deste ciclo que **nenhuma consulta responde**: se a emenda convence. Números dizem que os quadros colam; só olhar diz que a história continua.

#### Uma nota de método, contra mim mesmo

A direção foi sugerida por mim para manter a personagem no mesmo cômodo, de modo que qualquer desvio de cenário fosse atribuível à emenda e não ao roteiro. Ela conseguiu isso e **cobrou um preço que eu não previ**: a partir de ~1,5 s a personagem está de costas, então o último quadro do capítulo 2 não permite avaliar rosto nenhum.

A medição do rosto só existe porque voltei e amostrei o **início** do clipe. Com os três quadros do roteiro original — primeiro, meio, último — o placar teria dito "rosto não avaliável", **por causa da minha sugestão e não do produto**.

Fica a regra para as próximas medições de emenda: **a direção do capítulo seguinte precisa manter o rosto na câmera no primeiro segundo, ou a amostragem precisa ser no começo.** Medir identidade num quadro em que ninguém está olhando é não medir.

> **E ela é herança direta do Ciclo 2** *(decidido pelo Jorge no fechamento)*. A regra nasceu como cuidado de medição e vale como **regra de receita de cena**: uma cena que abre num capítulo emendado precisa dar o rosto à câmera no primeiro segundo — não para o medidor, para o espectador. É o quadro em que ele reconhece que continua sendo a mesma pessoa, e é por isso que a continuidade se sente antes de se conferir. Vai para o brief das receitas de cena do node de Roteiro, ao lado da linguagem de atuação com tempo.

#### E o gatilho da Fase 3 ficou armado

A Fase 3 registrou que o caminho completo de extração não fora reexercitado, porque o passo zero encontrava o quadro que a Fase 2 já criara. **O clipe do capítulo 2 nasceu sem quadro extraído** — clicar "Continuar deste vídeo" nele percorre os cinco passos inteiros. O gatilho está no canvas, esperando o capítulo 3.

---

### 15/08/2026 — A visão da Frente Storyboard 📌 registro, não construção

Alinhada com o Jorge na abertura do Ciclo 1. **Nada aqui é para construir agora**; está escrito para que os ciclos 2 e 3 não redescubram por acidente.

A frente entrega em três ciclos: **(1) o elo** de continuação entre vídeos — este; **(2) o node de Roteiro** — ideia → fichas de cena estruturadas e editáveis, com biblioteca de CTAs por canal e o modo colar-roteiro-pronto-e-estruturar; **(3) a Máquina de Storyboard** — o node maestro que rege os motores existentes em lote, com trilho de cenas (teto 10 na v1), portões de custo entre etapas, custo total visível antes do primeiro clique e template pré-montado no sidebar.

**a. A CENA é dado estruturado, não texto.** Uma ficha com ordem, ação, `@personagem`, produto, cenário, enquadramento, movimento, fala/narração (dormente até a voz), slot de CTA, duração, status e **transição** (corte × continuação-do-último-frame). Uma ficha, **três consumidores**: o compilador de imagem, o prompt de vídeo e a voz futura. É o que impede o roteiro de virar um parágrafo que cada motor reinterpreta do seu jeito.

**b. A folha de storyboard é VISÃO MONTADA**, feita por nós a partir das imagens individuais (exportável em PDF um dia) — **nunca uma imagem única gerada por IA**. A espinha é uma imagem por cena. Uma folha gerada por modelo seria uma imagem bonita que ninguém pode editar cena a cena.

**c. A Máquina é MAESTRO, não motor.** Ela rege o compilador, o motor de imagem e o motor de vídeo **já auditados**. Nenhuma economia paralela: nenhum caminho de dinheiro novo, nenhum segundo lugar onde o preço é decidido.

**d. Nenhum modelo entra pelo nome**, todos pelo catálogo. O Seedance, quando vier, é uma linha na `ai_models` sob a fal — como a invariante 2 manda.

**e. Roteiro v1 é GERADOR, não chat:** geração barata + edição manual + regenerar com instrução + colar-e-estruturar. Um chat seria um segundo produto dentro deste.

**f. Templates de história por nicho = receitas de catálogo**, mesma filosofia dos modos de formato: dado, não código.

**g. Conexões ENTRE projetos: backlog nomeado, não construir.** O `GN006` é muralha proposital — `@` só resolve personagem vinculada ao projeto da geração. Furá-la para o storyboard seria desfazer a Etapa D2 pela porta dos fundos.

**h. A Máquina NASCE com a arte como corpo do node** — imagem em fundo transparente, conectores reais alinhados aos soquetes, efeito flutuante discreto — já no ciclo 3. A interface funcional (trilho, custo, estados) é **DOM real ancorado na arte**. O Passe de UI/UX fica com o refinamento fino (brilhos por estado, microinterações). Arte fornecida pelo Jorge.

**i. Máquina de Influencers e Máquina de Storyboard compartilham o mesmo motor de orquestração futuro.** Duas telas, um maestro — decidido agora para que a segunda não nasça como cópia da primeira.

---

### 15/08/2026 — Absorções da análise dos vídeos de referência 📌 registro, não construção

Analisadas com o Jorge. Nenhuma é para construir neste ciclo.

**1. Backlog · Exportar folha da personagem.** Vistas rotuladas + recortes de detalhe ampliado (tatuagem, pele, olho) + paleta com hex + régua de altura. **Visão montada sobre dados que já existem** — mesma filosofia da folha de storyboard do item (b): nós montamos, o modelo não desenha a folha.

**2. Para o brief do Ciclo 2 (Roteiro).** Campos de **HISTÓRIA** — título, formato, estilo, gênero (o rodapé da folha deles). Ficha confirmada **campo a campo**, com emoção/clima e iluminação como opcionais. **Heurística de ritmo:** ~4 cenas por bloco de 15 s, com o aviso **antes** de gastar. E **linguagem de atuação com tempo** — *"ri de forma escandalosa por meio segundo"* — como padrão do campo ação: é a diferença entre dirigir e descrever. Junto delas vai a **regra do rosto no primeiro segundo**, que nasceu como cuidado de medição na Fase 4 e vale como regra de receita: cena que abre num capítulo emendado dá o rosto à câmera logo, porque é ali que o espectador reconhece que continua sendo a mesma pessoa.

**3. Para o brief do Ciclo 3 (Máquina/folha).** Gabarito da folha montada: selo numerado por painel, metadados da ficha sob cada quadro, rodapé com identidade do projeto em **toda** página, e **numeração contínua** nas sub-folhas por capítulo. Rota futura *"folha composta como entrada multi-shot"*, com gatilho nomeado: **quando um modelo multi-referência entrar no catálogo da fal**. E o **cenário como âncora de color grade** — candidato a entidade `@` futura.

**4. O `720p` do catálogo é nível de endpoint, não contagem de pixels.** Medido no clipe real: a saída é **960×960**. Quem assumisse 1280×720 entregaria quadro esticado. O canvas de extração é criado com `videoWidth × videoHeight`, e é isso que cumpre "resolução fiel à origem".

**5. Extração é gesto de quem está olhando, sem trabalho de fundo.** O navegador não decodifica vídeo em aba escondida (medido oito vezes). Consequência de produto: nada de extrair sozinho quando o vídeo termina. Consequência de método: **validação de tela que envolva vídeo exige a janela visível de verdade** — uma aba atrás valida um `stalled`.

---

### 15/08/2026 — Frente Storyboard · Ciclo 1 fechado, com o placar

O ciclo que ensinou o produto a contar histórias em capítulos.

| fase | o que entrou | como foi provado |
|---|---|---|
| **0** | a rota do quadro, decidida com o navegador na mão | CORS com **controle** (`SecurityError` sem `crossorigin`); ffmpeg medido em 68 MB e descartado; o último quadro do Kling avaliado em luz e nitidez |
| **1** | `derived_from_asset_id` + `derived_from_ms` | sintaxe pelo parser real do Postgres, o verificador sabotado, e o predicado da trava assimétrica avaliado nos 5 casos |
| **2** | o quadro vira imagem: extração, escrituração, galeria | 6/6 com print, zero Spark — e a prova não é a igualdade dos números, é a **data da última linha** |
| **3** | o elo completo: o par nasce ligado, o selo, o passo zero | os três ramos por contagem de nodes, e o grafo salvo com a corrente no documento |
| **4** | a prova do elo, com dinheiro real | 66 s do clique ao vídeo; rosto, cenário e traje atravessando a emenda |

**O placar de custo:**

| | |
|---|---|
| vídeos gerados | **1** (o capítulo 2) |
| da carteira | **210 ⚡** = R$ 2,10 |
| custo real pelo catálogo | 154 centavos = R$ 1,54 |
| fatura estimada na fal | **US$ 0,28** |
| margem | **1,36×** |
| migrations | 1 |
| commits | 4 |

**O placar honesto do que ficou sem prova**, com gatilho nomeado para cada um:

- **A recusa `hidden_tab` na tela** — a condição está medida oito vezes, a frase não foi vista. Limitação do instrumento: a extensão que dirige o navegador ativa a aba para executar qualquer script.
- **A herança do modelo pelo bloco novo** — o catálogo vende um modelo de vídeo só, então não existe combinação em que o herdado e o padrão discordem. Gatilho: o segundo modelo.
- **O fallback de "N ms antes do fim"** — não construído por não haver necessidade medida. Gatilho: um quadro borrado no uso real, que `derived_from_ms` deixa investigável com caso concreto em vez de estatística fabricada.

**Três lições que sobrevivem ao ciclo:**

1. **O que prova o caminho feliz são os caminhos tristes ao lado.** O CORS só virou veredito quando o mesmo vídeo, sem `crossorigin`, estourou com `SecurityError` — e a trava do banco só virou trava quando os dois casos que deviam reprovar reprovaram.
2. **Uma frase que só informa não pode custar mais que a ação que ela informa não ter acontecido.** Foi o que trouxe o passo zero: dizer "já está no fluxo" custava 4 MB, uma decodificação e uma subida.
3. **Medir identidade num quadro em que ninguém está olhando é não medir.** A direção que protege o cenário pode esconder o rosto, e o placar teria dito "não avaliável" por causa da amostragem, não do produto. A regra virou herança do Ciclo 2: cena emendada dá o rosto à câmera no primeiro segundo — para o espectador antes que para o medidor.

E uma quarta, que é sobre quem prova o quê: **há metades que nenhuma consulta responde.** O banco disse que os quadros colam; que a história continua, só olhar disse. Foi o dono quem assinou essa linha — como foi ele quem viu o node andar e o saldo cair sozinhos.

---

## Frente Storyboard — Ciclo 2: O Roteiro

O ciclo que ensina o produto a **escrever** a história antes de desenhá-la. O Ciclo 1 provou que dois capítulos emendam; este produz as fichas que dirigem os dois.

A decisão que atravessa o ciclo inteiro, e que decide quase todas as outras: **uma ficha é dado estruturado, não texto.** Um roteiro em prosa obrigaria três motores — o compilador de imagem, o prompt de vídeo, a voz futura — a reinterpretar o mesmo parágrafo cada um do seu jeito. Uma ficha com `acao`, `cenario`, `enquadramento` e `transicao` é lida igual pelos três.

### 16/08/2026 — Fase 0 · o modelo, escolhido por medição e não por memória

47 chamadas reais, dois candidatos, três versões de receita, R$ 1,34 do nosso bolso e **zero Spark** — o probe roda fora do produto, com chave nossa.

O que decidiu não foi preço nem velocidade:

| | continuações corretas | custo | velocidade |
|---|---|---|---|
| `gemini-3.1-flash-lite` | 17/21 (81%) | 5× mais barato | 1,6× mais rápido |
| **`gemini-3.7-flash`** | **24/24 (100%)** | — | — |

**O lite é 5× mais barato e perdeu assim mesmo.** O argumento que fecha: *o roteiro é a coisa mais barata do pipeline e dirige a mais cara.* Uma emenda quebrada custa uma regeração de vídeo de 210 ⚡; escolher o modelo que erra uma em cinco para economizar dez centavos é otimizar o número errado.

**As três durezas da receita v3 nasceram de defeitos medidos, não de intuição:**

1. **Rosto em câmera no primeiro segundo de toda continuação.** Herança direta do Ciclo 1 — *medir identidade num quadro em que ninguém está olhando é não medir*. Mais o parágrafo do "VARIE a forma", que existe porque a rodada 2 produziu seis cenas abrindo com as mesmas cinco palavras: o modelo obedecia à regra ao pé da letra, que é como uma instrução certa produz um resultado ruim.
2. **Toda ação carrega marca de tempo explícita.** A rodada 1 produziu "ela está feliz com o produto" — que descreve um estado e não dirige nada. O motor de vídeo precisa saber quanto dura cada beat dentro dos 5 segundos.
3. **Cenário próprio de cada cena.** Cada cena vira uma imagem gerada separadamente; um cenário repetido palavra por palavra em três cenas produz três imagens iguais, e um roteiro de seis cenas vira um vídeo de duas.

**E um defeito que virou coluna, não regra.** O modelo declarou *"Condensado de 6 para 6 cenas"* sobre um roteiro que não foi condensado. A correção não é confiar melhor na prosa — é **parar de confiar nela**: nasceu `storyboards.cenas_no_original`, e quem decide se houve condensação passou a ser a conta (`cenas_no_original > total`), com `ajuste` virando ilustração de um fato já estabelecido. Mesma doutrina do quadro derivado de 15/08: **o que identifica é o dado, nunca o rótulo.**

### 16/08/2026 — Fase 1 · as fichas ganham casa, e o preço ganha trabalho

Quatro migrations. O commit de fechamento é `f1e41d6`.

**O princípio que decide a forma das tabelas: o node guarda a PERGUNTA; o banco guarda a RESPOSTA.** A ideia, o canal, o `@` e o modelo moram no `data` do node — o autosave já cuida deles, e duplicar o node copia a pergunta sem copiar as fichas, que é exatamente o comportamento certo e sai de graça. As fichas moram no banco porque três consumidores futuros vão lê-las.

**O node não guarda id nenhum**, e isso é o padrão do bloco de vídeo: `unique (project_id, node_id)` faz o bloco se reencontrar depois de um reload, sem uma segunda cópia para discordar do banco no instante em que mais custa.

**A menção guarda o HANDLE, nunca a versão congelada**, e é a decisão mais importante de `storyboard_scenes`. Uma ficha é um **plano**, não uma geração: congelar a versão aqui faria um roteiro escrito hoje gerar com a v4 amanhã, quando a personagem já estivesse na v6. A ficha aponta para a pessoa; a geração aponta para o retrato.

**O `media_kind = 'text'` num arquivo só de uma linha**, porque a documentação do PostgreSQL é explícita: um rótulo de enum acrescentado dentro de uma transação não pode ser usado antes do commit. Um arquivo a mais custa um arquivo; um `db push` que estoura na mão do Jorge custa uma rodada.

**Preço por TRABALHO, não por tamanho.** `ai_model_text_prices` tem `job_kind` como dimensão — escrever dez fichas do zero, estruturar um roteiro colado e reescrever uma ficha são três consumos de token medidos, e cobrar o mesmo pelos três seria o mesmo erro que cair no preço-base de 2K para entregar 4K. `estruturar` foi precificado sobre o **pior caso medido** (condensar 14 cenas em 10), nunca sobre o típico: calibrar contra a média é como um estruturar longo vira prejuízo silencioso.

#### Regra nova da casa: abaixo de ~20 ⚡, arredonda-se para CIMA

A régua sempre disse "arredondado ao múltiplo de 5 mais próximo", e isso funciona quando o preço tem dois ou três dígitos — o 4K foi de 112,1 para 110, um desconto de 2%. **No chão da régua ela se anula:** 5c × 1,35 = 6,75, que "ao mais próximo" vira 5 ⚡ e margem 1,0×. Abaixo de ~20 ⚡, sempre para cima.

#### A verificação: prova estrutural E prova ao vivo, as duas

Regra que o Jorge firmou aqui, e que vale além deste ciclo: **trava que nunca reprovou de verdade ainda não é trava.**

A verificação read-only leu do catálogo do Postgres — não das migrations, que dizem o que se pediu e não o que existe — as 25 constraints, as 10 políticas, os grants, os índices e os gatilhos. O teto de 10 foi avaliado nos casos que **reprovam**, incluindo o teto **contado**, que é coisa diferente do CHECK de `ordem`: aquele impede a cena de número 11, este impede a décima primeira **linha**.

E o ramo de imagem do `record_generation` foi provado inalterado por md5 do corpo no banco contra o da migration (idênticos — o que também prova que ninguém editou à mão no painel) mais um diff das linhas executáveis: 22 antes, 22 agora, zero divergências.

Depois vieram as travas **executadas**, dentro de `BEGIN … ROLLBACK`: 14 casos, 14 OK. O que mais valeu: **a 11ª linha barrou pelo trigger, com a mensagem dele** (`at most 10 scenes`), e não pelo CHECK de ordem — a trava certa recusando, provado por usar `ordem = 10`, que é número legal.

#### A faxina, com as tabelas em zero linhas

Dois achados da verificação, corrigidos no dia mais barato possível:

1. **Índice redundante.** `storyboard_scenes_storyboard_id_idx` tinha as mesmas colunas, na mesma ordem, que o índice do unique de ordem. Não foi erro de digitação: um foi escrito pensando na **leitura** e o outro na **trava**, em momentos diferentes do mesmo arquivo. Só lado a lado no catálogo ficou visível que são o mesmo objeto com dois nomes.
2. **`anon` com GRANT** em `ai_model_image_prices` e `ai_model_video_prices` — as irmãs antigas não levaram o `revoke` que as novas levaram. Sem vazamento (RLS default-deny fazia o visitante ler zero linhas), mas é a segunda camada que faltava.

### 16/08/2026 — Fase 2 · o motor, e a ordem que decide para que lado se erra

**A ordem de segurança é a única coisa não negociável do motor:**

> sessão → `@` resolvido **no escopo do projeto** → modelo e preço do catálogo → saldo → *daqui para baixo pode custar* → chamada → Zod → persistência → `record_generation`

Os quatro primeiros são antes de qualquer centavo, e a razão é aritmética: uma recusa no passo 2 não escreve linha, não toca o ledger e não chama ninguém — **zero Spark, e não "quase zero"**. O banco tem os mesmos cadeados um degrau abaixo (GN002, GN006, GN007); estes são os que disparam, aqueles são os que não deveriam precisar disparar nunca.

**A persistência vem antes da cobrança, e a escolha decide para que lado se erra.** Não há transação que abrace as duas — são duas chamadas, e uma delas é a função que cobra. Gravando primeiro, uma falha na cobrança deixa o usuário com um roteiro que não pagou; cobrando primeiro, deixaria alguém que pagou sem o roteiro. **Erra-se a favor de quem paga**, que é a mesma escolha do gerador de imagem ao ingerir o asset antes de chamar `record_generation`. O prejuízo tem teto conhecido: 15 ⚡.

#### A tarifa com vigência, e por que ela diverge do Claude Sonnet

`lib/ai/pricing.ts` registra o Sonnet pela tarifa de **lista** — errar para cima, não ter de lembrar do dia da virada. Aqui a escolha é a oposta, e é deliberada.

A promoção do `gemini-3.7-flash` vale **quatro meses e meio**, e é neste período que a Frente Storyboard faz sua conciliação extrato-contra-fatura. Um custo registrado com o dobro do valor real durante justamente a janela em que se está calibrando não é conservador: é ruído em cima do único número que a calibração existe para medir. E o seguro do Sonnet aqui é desnecessário, porque a vigência **está no código** em vez de na memória de alguém — em 01/01/2027 a segunda faixa passa a valer sozinha, sem deploy.

O preço em ⚡ não se move: foi semeado já calculado sobre a tarifa cheia, exatamente para que a virada não obrigue a mexer em preço.

#### Duas correções que o harness arrancou

Não são hipóteses — são coisas que passavam e não deviam:

1. **`parseCena` aceitava uma cena 1 marcada como continuação.** O roteiro inteiro tinha o `refine`, a cena avulsa não. O banco recusaria, mas no passo 7 — **depois** de o provedor ter sido pago, com "não foi possível" na tela e nada a fazer.
2. **Uma cena voltando com a ordem trocada seria gravada em silêncio.** A receita manda "não mude ordem", e instrução em prompt não é garantia. Sem a conferência, a substituição não casaria com ficha nenhuma, o roteiro seria regravado **idêntico**, a cobrança aconteceria e a tela diria que deu certo. **Um caminho que cobra e não muda nada é pior que um que falha: o segundo avisa.**

#### A prova

| o que | como |
|---|---|
| o contrato | 21 sabotagens recusadas + controle positivo (1, 2, 5 e 10 cenas, e os 8 enquadramentos do dicionário) |
| a receita | as três durezas conferidas no texto gerado, e determinismo (mesma entrada, mesma saída) |
| a tarifa | as duas faixas exercitadas sem esperar janeiro — 5/5/2¢ hoje, 10/9/3¢ em 2027 |
| as recusas | 9 casos ao vivo, duas rodadas, **banco idêntico antes e depois até o microssegundo** |
| a geração paga | 1 roteiro, 6 cenas, 15 ⚡, extrato conferido linha a linha |

**O placar de dinheiro:** 22 chamadas à rota, 21 recusas, 1 geração, **15 centavos**.

**As três durezas sobreviveram ao resultado real:** 6/6 ações com marca de tempo, 6/6 cenários distintos, 3/3 continuações abrindo com o rosto em câmera — e as três com frases diferentes, que é a regra do "VARIE" funcionando.

**E o extrato disse a frase certa:** `"Roteiro com @luna"`. Sem o ramo de texto que a migration acrescentou ao `case`, esta linha diria "Imagem no canvas com @luna" — e um extrato que nomeia errado o que foi comprado é pior que um que não nomeia nada.

**Custo real 4c contra 15 ⚡ cobrados**, na tarifa promocional: a conta bate com a fatura, que é o ponto inteiro de a vigência existir.

#### Uma nota de método, contra mim mesmo

Meu primeiro medidor das continuações marcou a cena 6 como "sem rosto em câmera". A ação era *"mantém o foco do olhar na câmera por um segundo"* — o rosto estava lá; a régua é que procurava um conjunto fechado de verbos e não previa aquela formulação. **O resultado estava certo e o medidor estava errado.**

Registrado porque o inverso — uma régua frouxa aprovando o que devia reprovar — é o mesmo erro com o sinal trocado, e é o mais perigoso dos dois. A única defesa contra ambos é ler o que foi medido, e não só o placar.

### 17/08/2026 — o plano vai para o disco antes da primeira fase (regra 9 do CLAUDE.md)

Achado do Jorge na retomada da Fase 3, e ele o chamou de raiz: **o plano do Ciclo 2 nunca existiu em disco.** As fases 0, 1 e 2 fecharam com commit, com evidência e com entrada aqui — e mesmo assim, ao retomar, a Fase 3 teve de ser reconstruída a partir de um enunciado escrito à mão por ele.

**O que faltava não era registro, era o tipo certo de registro.** O commit e este diário guardam o **porquê** de cada decisão, e guardam bem: nenhuma das três fases fechadas está mal documentada. O que nenhum dos dois responde é a pergunta com que uma sessão *começa* — **onde paramos e o que falta** —, porque um diário é cronológico por natureza e um commit fala do passado por definição. A pergunta do plano é sobre o futuro.

**E a sessão não serve de cofre.** O Jorge fecha tudo entre sessões, e isso é o modo normal de operar aqui, não exceção. Um plano que só vive no contexto da conversa morre no fechamento — e a sessão seguinte recomeça adivinhando o que já tinha sido aprovado, que é como uma decisão fechada volta a ser discutida. O custo não é o tempo da reconstrução: é a chance de a reconstrução sair **diferente** do que foi aprovado, e ninguém reparar.

A regra: todo plano de ciclo ou de frente vira `docs/plano-<frente>.md` **antes** do primeiro commit de código daquele plano, com as fases, o que cada uma entrega, a prova de cada uma, o status e o detalhe da fase aberta. Cada fase que fecha atualiza o status no mesmo arquivo, na mesma sessão.

Nasceu `docs/plano-storyboard-c2.md`, retroativo nas fases 0–2 (que ele descreve a partir do que foi executado) e prospectivo nas 3 e 4. **As duas metades estão marcadas como tais dentro do arquivo**, e a distinção não é preciosismo: uma delas é história e a outra é intenção, e um documento que as apresenta com a mesma cara ensina a ler intenção como fato — o mesmo defeito que fez `cenas_no_original` nascer na Fase 0.

#### E a primeira coisa que o arquivo pagou, no mesmo dia

O plano voltou para o Jorge conferir contra o original — que é a segunda metade da regra — e a conferência achou **três divergências** que teriam virado código errado:

1. **O ▸ não é expansor: é a ponte, e ela é da Fase 4.** Eu tinha lido o glifo como "expandir a linha no trilho". Ele é "criar o bloco de imagem a partir desta ficha", e nasce junto com a função. Daí a regra da casa que fica: **botão sem função não entra na tela.** Um glifo que aparece antes de fazer alguma coisa é uma promessa que a tela não pode cumprir, e quem o clica aprende que os botões daqui às vezes não fazem nada — o que estraga a confiança em todos os outros. E ver a ficha completa continua tendo **caminho único**, o overlay: dois caminhos para a mesma informação são duas telas para manter e duas para divergir.
2. **O checklist tinha perdido três itens na reconstrução** — o Roteiro na prateleira com glifo próprio, a `@` não vinculada com o banco intocado, e a edição à mão com `edited_at` gravado e o ledger idêntico. Os três voltaram; os que a reconstrução tinha acrescentado (os controles negativos do ritmo e da condensação, o print do colar-e-estruturar) ficaram. 12 itens, 15 arquivos.
3. **A ficha semeada foi autorizada com quatro condições** — `node_id` prefixado `seed-validacao-`, contagem de `generations` e do ledger idêntica antes e depois do seed **e** da limpeza, apagamento provado por contagem, e o registro explícito de que **o seed prova a tela e nada mais**: o caminho real é provado pela geração paga do dono, no fim, sem exceção.

**As três só apareceram porque o plano estava escrito.** Um plano na cabeça de alguém não se confere contra nada — e as três teriam sido descobertas com a tela pronta, que é quando corrigir custa a tela.

### 17/08/2026 — Fase 3 · a tela, e três coisas que só a validação produziu

O node de Roteiro inteiro: cabeçalho, configuração, campo de ideia, botão com **custo e saldo antes do clique**, e o trilho de fichas à direita. Mais o overlay `<dialog>` com a ficha completa, o colar-e-estruturar, o dropdown de CTA por canal, a fala dormente, o aviso de ritmo e o de condensação.

**O node guarda a pergunta; o banco guarda a resposta** — o princípio da Fase 1 aplicado à tela. O componente não guarda ficha nenhuma: lê `(project_id, node_id)` na montagem e relê quando o Realtime avisa. Dois presentes que isso dá de graça: **duplicar copia a receita e não o resultado** (o clone tem outro `node_id`, então nasce com o trilho vazio) e **recarregar no meio de nada perde nada**, porque não havia o que perder.

#### Botão sem função não entra na tela

O ▸ da linha compacta — a ponte para o bloco de imagem — quase entrou na Fase 3 porque **eu li o glifo como "expandir a linha"**, e o Jorge corrigiu conferindo o plano escrito contra o original. Ele é a ponte, e a ponte é a Fase 4.

A regra que fica vale além dele: **um glifo que aparece antes de fazer alguma coisa é uma promessa que a tela não pode cumprir**, e quem o clica aprende que os botões daqui às vezes não fazem nada — o que estraga a confiança em todos os outros. Pelo mesmo motivo o bloco nasceu **sem conector**: o fio nasce na Fase 4, com o que o usa.

E ver a ficha completa continua com **caminho único**, o overlay. Dois caminhos para a mesma informação seriam duas telas para manter, duas para divergir, e nenhuma das duas sendo *a* resposta para "onde eu vejo esta cena inteira?".

#### "Regerar esta cena · 5 ⚡" mora no overlay, nunca na lista

É o único gesto pago do trilho. Numa lista de dez linhas, dez botões de gastar a um clique de distância transformam a rolagem num campo minado — e o gesto que custa dinheiro fica **mais fácil** que o gesto que só olha. Dentro do overlay ele custa um passo a mais, e esse passo é a deliberação.

O par de frases ao redor dele existe pela mesma razão: **editar não é gerar**, e os dois gestos moram no mesmo overlay a poucos centímetros um do outro. O de baixo diz o número; o de cima diz "salvar não custa Spark nenhum". Um botão silencioso ao lado de um que gasta é lido como sendo do mesmo tipo.

#### A prateleira mentiu sobre si mesma pela segunda vez

O rodapé do trilho lateral dizia *"Storyboard e voz chegam nas próximas fases"* com o bloco de Roteiro desenhado três centímetros acima dela. O comentário no código já dizia que isso tinha acontecido com o vídeo em 13/08 — *"uma prateleira que desmente o que ela mesma oferece ensina a não ler o rodapé"* — e aconteceu de novo, no primeiro print da validação.

Duas vezes o mesmo defeito é sinal de que a frase estava larga demais: um rodapé que promete uma lista de coisas fica errado a cada entrega. Ele encolheu para o que ainda não existe **de verdade**, que hoje é só a voz.

#### A prova: 12 itens, e três com controle negativo

Zero Spark do primeiro ao último print — `generations` em 59, `ledger_transactions` em 45 e o saldo em 6.730 ⚡ do começo ao fim. Três itens não se contentaram com o caminho feliz, porque **um aviso que só acende nunca provou que sabe ficar apagado**:

| | acende | não acende |
|---|---|---|
| ritmo | 10 cenas = 50 s | **9 cenas = 45 s** — a fronteira exata que um `>=` no lugar do `>` teria errado |
| condensação | `cenas_no_original` 12 > 8 | **8 = 8, com `ajuste` dizendo "Condensado de 8 para 8 cenas"** — a frase mente, e a conta ganha |
| `@` não vinculada | aviso + botão morto | banco idêntico antes e depois: 59 / 45 / 6.730 |

O segundo é o defeito medido na Fase 0 reencenado na tela e barrado por ela.

E o item da `@` foi provado **pelo caminho real**, não simulado: a personagem foi desvinculada do projeto pela interface, o bloco passou a recusar guardando o handle, e ela foi revinculada. É a Etapa D2 acontecendo — *"uma aba aberta desde antes de um desvincular manda o mesmo corpo que um clique legítimo"*.

#### A ficha semeada, e o que ela não prova

Cinco itens precisavam de fichas na tela, e a única porta de ficha no produto é uma geração paga. O Jorge autorizou semear à mão com quatro condições, e a primeira mudou de forma durante a discussão: nasceu como "`node_id` prefixado" e virou **"`storyboards.ideia` prefixada"**, porque prefixar o `node_id` exigiria um script escrevendo à mão o `workflows.graph` — um roteiro automático editando o documento que **é** a verdade do canvas —, e a alternativa de marcar pelo **título** seria identificar por rótulo, contra a doutrina que fez `cenas_no_original` existir. Os dois nodes nasceram pela interface, com uuid do próprio app.

O que o seed prova é a **tela**. Que o motor produz fichas foi provado na Fase 2 e volta a ser provado no fechamento, pela geração paga do dono. A limpeza devolveu tudo: `storyboards` de 3 para 1, `storyboard_scenes` de 22 para 6, e o grafo com os mesmos 20 nodes e 19 arestas do retrato tirado antes — **zero divergência de ids**.

#### Uma nota de método, de novo contra mim mesmo

O seletor de personagem apareceu vazio no meio da validação, e por alguns minutos isso parecia defeito do bloco. Não era: **Fast Refresh recria um store de escopo de módulo sem re-rodar o efeito que o semeia**, e eu tinha acabado de editar um arquivo com a página aberta. Um reload devolveu tudo.

Registrado porque a conclusão errada estava a um passo — "meu filtro de vinculadas está errado" — e teria produzido um conserto para um problema que não existe. **Durante validação, editar código exige recarregar a página antes de acreditar no que se vê.**

#### O fechamento pago, pela interface — e o que o extrato disse

Duas gerações do Jorge, pelo bloco, com o extrato conferido linha a linha:

| quando | trabalho | descrição no extrato | ⚡ | custo real | tokens |
|---|---|---|---|---|---|
| 00:10:56 | `roteiro` | **"Roteiro com @luna"** | 15 | 4c | 1.357 / 1.203 |
| 00:13:02 | `estruturar` | **"Roteiro estruturado com @luna"** | 15 | 2c | 1.535 / 300 |

Saldo 6.730 → **6.700**; `generations` 59 → 61; `ledger_transactions` 45 → 47.

**As duas descrições são diferentes, e isso é o `case` do `record_generation` fazendo o trabalho dele.** A Fase 2 exercitou só o `roteiro`; foi aqui que o `estruturar` se nomeou pela primeira vez — e um extrato que chamasse os dois de "Roteiro" apagaria a única diferença que importa para quem confere a fatura: **o que foi comprado**.

**A margem se confirmou nos dois, e por baixo.** 4c e 2c de custo real contra 15 ⚡ cobrados, ambos **abaixo do pior caso medido** que fixou o preço — que é o comportamento certo de uma régua calibrada sobre o pior caso e não sobre a média.

**E as durezas da receita sobreviveram ao uso real:** o roteiro de 6 cenas saiu com **6 cenários distintos** e 2 continuações. O `estruturar` recebeu um texto de uma cena e devolveu uma, com `cenas_no_original = 1` — a conta dizendo corretamente que não houve condensação, sem frase nenhuma.

**O veredito que nenhuma consulta dá:** *"as fichas dirigem"*. Foi o dono quem assinou essa linha, como assinou a do Ciclo 1 — há metades que só olhar responde.

### 17/08/2026 — sinal do fundador: o fluxo está longo, e isso vira o critério do Ciclo 3

Registrado como **ressalva de produto**, não da Fase 3 — a tela entregou o que o plano pedia. É um sinal sobre o **fluxo inteiro**, dado por quem o percorreu de ponta a ponta pela primeira vez:

> *o fluxo de criação está me parecendo prolongado; concorrentes entregam vídeo satisfatório com uma folha e uma orientação básica.*

Isso deixa de ser impressão e passa a ser **o critério de sucesso do Ciclo 3**. A Máquina — template pré-montado no sidebar mais lote com portões de custo — não existe para acrescentar capacidade: existe para **comprimir este fluxo a "uma ideia e alguns cliques"**. E o teste dela é o mesmo julgamento humano de hoje: **se depois da Máquina o fluxo ainda parecer longo, o problema é de produto e o desenho volta à mesa** — não se resolve com mais um bloco.

Duas consequências práticas, decididas junto:

1. **Fase 4 enxuta.** A ponte manual entrega a ponte e nada além: o ▸, o fio vivo e o "corte para assumir". **Sem expansão de escopo** — cada coisa a mais nela é um passo a mais no fluxo que acabou de ser apontado como longo.
2. **O Ciclo 3 vira prioridade absoluta** na sequência, à frente de qualquer capacidade nova.

**Por que isto está no diário e não numa lista de tarefas:** é a primeira vez que a régua de sucesso do produto deixa de ser "a peça funciona" e passa a ser "quantos passos custa chegar ao vídeo". Uma frente que não souber disso vai otimizar a coisa certa da maneira errada — acrescentando poder onde o que falta é **caminho curto**.

### 18/08/2026 — Fase 4: a ponte manual, e a régua que ela move

**A entrega em uma linha:** o ▸ na linha da ficha põe um bloco Gerar Imagem no canvas, pré-preenchido e ligado à cena por um fio vivo — e cortar o fio é **assumir** o prompt.

#### A régua veio antes do desenho, e é o que justifica a fase

Desde o sinal de 17/08 a pergunta do produto deixou de ser "a peça funciona" e passou a ser "quantos passos até o vídeo". Então a fase foi planejada contando os passos que ela **remove**, e não os que ela acrescenta.

Da ficha pronta até a imagem, o caminho de ontem tinha **treze gestos**: abrir a ficha, selecionar a ação, copiar, fechar, clicar na prateleira, arrastar o bloco, digitar `@`, colar a ação, reabrir a ficha para ler o cenário, digitar o cenário, digitar o movimento, abrir "Ajustes de cena", traduzir `close_rosto` para "Close no rosto" de cabeça. Hoje são **dois**: ▸ e Gerar.

E a diferença não está só no número: **cinco dos treze eram cópia entre duas telas**, que é onde o erro entra — um cenário lembrado errado é uma imagem paga errada. A ponte não deixa a informação passar por mão nenhuma.

**E ela não acrescenta passo a quem não usa Roteiro.** O ▸ só existe na linha de uma ficha; um bloco que não é regido por ficha continua exatamente como era.

#### A corrente mora na aresta, e é isso que faz o corte existir

`storyboard --(sourceHandle: "cena-3")--> generator`, e **nenhuma cópia no `data` do bloco**.

O bloco de vídeo guarda `sourceNodeId` porque precisa dizer *de qual card* veio o still quando a mesma foto chega por dois caminhos. Aqui essa ambiguidade não existe — a aresta já carrega as duas pontas e o número da cena, no campo que o grafo salvo **já persistia**. Uma segunda cópia só existiria para poder discordar da primeira.

O dividendo é o gesto que dá nome à fase: **cortar o fio não precisa limpar nada.** O texto continua onde estava, e passa a ser de quem cortou. Nenhuma linha de código precisou combinar essas duas coisas — zero migration, zero campo novo.

#### O campo travado, e por que não "editável com aviso"

Enquanto a ficha rege, o prompt é somente-leitura, com *Assumir o prompt* ao lado. A alternativa — deixar editar e avisar — daria ao produto as duas coisas ao mesmo tempo: um gesto de assumir **e** um jeito de perder o que se escreveu sem nunca ter usado, porque a próxima edição da ficha passaria por cima. Um campo travado com o destravador ao lado ensina o gesto na primeira vez que alguém tenta digitar.

Consequência que o `readOnly` obrigou a fechar: **a lista de sugestões de `@` também cala**. Ela existe para *escrever* uma menção, e aceitar uma sugestão num campo travado seria a única porta pela qual ele ainda podia ser alterado.

#### A emenda do Jorge: religar confirma quando há texto a perder

Aprovada com emenda no mesmo dia. Três casos, e só um pergunta:

| o prompt do bloco | o que acontece |
|---|---|
| vazio | substitui **em silêncio** — não há nada a perder |
| igual ao que a ficha compila | substitui **em silêncio** — não muda um caractere |
| não-vazio e diferente | **pergunta**, nomeando a cena: *"O prompt escrito à mão será substituído pelo da Cena 1."* |

**A pergunta acontece antes de a aresta existir**, e é isso que a mantém honesta: *Cancelar* devolve o canvas exatamente como estava, porque o documento ainda não tinha mudado. É a mesma doutrina de "gerar por cima" do bloco de Roteiro — substituir com confirmação, **contando a perda**.

E a confirmação é do **religar**, nunca do fio vivo. Enquanto o fio existe o campo está travado, então a única divergência possível é a ficha ter mudado — que é precisamente o trabalho do fio vivo. Um sync que perguntasse transformaria a regência no questionário que o "corte para assumir" existe para não ser.

#### O enquadramento provou uma decisão de três dias antes

`storyboard_scenes.enquadramento` reusa `ENQUADRAMENTO_KEYS`, que é a §5.27 do character sheet copiada verbatim — decisão de 15/08, tomada por "onde já existe vocabulário fechado não se inventa vocabulário paralelo". A cobrança chegou aqui: a passagem da ficha para o bloco é **`data.anguloKey = cena.enquadramento`**, atribuição direta. Uma segunda lista teria virado uma função de conversão com oito casos e um `default` — e o `default` de uma tabela de tradução é sempre por onde ela erra.

#### A prova, e a parte dela que não é print

Os três ramos do ▸ são afirmações sobre **números**, e um print de um canvas com um bloco não distingue "não criou o segundo" de "criou o segundo fora da tela". Por isso a fase tem duas metades de prova:

**Estrutural** — o store de verdade rodando fora do React, 49 verificações, todas passando: a fórmula do prompt (com movimento vazio, personagem nulo, handle impossível e enquadramento desconhecido), os três ramos por contagem, o fio vivo, a guarda do "só escreve se mudou", o corte, o religar nos dois sentidos, o Cancelar e o Substituir, e o fio apontando para uma cena que não existe mais.

**Ao vivo** — 13 arquivos de evidência, **zero Spark**: `generations` 61, `ledger_transactions` 47 e saldo 6.700 ⚡ idênticos do primeiro ao último print. Com dois controles negativos: religar sobre prompt idêntico **não** pergunta nada, e Cancelar não muda um caractere.

E o retrato do grafo fechou: 22 nodes e 19 arestas antes, 22 e 19 depois, com zero arestas de cena restantes.

#### Uma nota de método, e ela custou uma hora

O bloco criado pelo ▸ apareceu **invisível**, e o canvas inteiro parou de desenhar arestas. Passei a investigar como defeito da ponte — li o bundle do React Flow, instrumentei renders, contei requisições no servidor.

Não era defeito nenhum. **A aba do Chrome estava em background**, e sem layout o `ResizeObserver` não dispara: o React Flow não mede os nodes, os mantém em `visibility: hidden` e **não desenha aresta nenhuma** enquanto houver node não medido. Rodar JS na aba (que a ativa) fez os 23 nodes e as 17 arestas aparecerem de uma vez.

Registrado porque a conclusão errada estava a um passo — eu ia "consertar" o `publishScenes` — e porque isso amplia uma limitação que já estava no diário desde 15/08 em versão mais estreita: *o navegador não decodifica vídeo em aba escondida*. A versão larga é **nenhuma validação de canvas vale em aba escondida**, e o instrumento que resolve é o `browser_batch`: JS e screenshot na mesma chamada mantêm a aba ativa entre os dois.

O que salvou foi a regra de sempre: **medir com JS antes de consertar**. O print dizia "quebrado"; a medição disse `visibilityState: "hidden"`.

#### O ciclo fecha aqui

Cinco fases, 4 migrations, 6 commits. **30 ⚡ gastos em roteiro** no total (as duas gerações do fechamento da Fase 3), com custo real de 6 centavos — margem confirmada por baixo nas duas. O Ciclo 3 (A Máquina) é a próxima prioridade, e o teste dele é o mesmo julgamento humano: se depois dele o fluxo ainda parecer longo, o desenho volta à mesa.

### 26/08/2026 — Fase 4 · o fechamento do dono: a ficha virou imagem paga, e a recusa custou zero

**A prova que faltava, e que nenhum print de interface dá:** o ▸ da Cena 1 pôs o bloco no canvas, o bloco gerou, e saiu uma imagem paga de **75 ⚡** sobre custo real de **56 centavos** — margem confirmada por baixo, como nas outras. Veredito do dono: *a imagem é a cena*.

**A corrente sobreviveu até a geração.** O grafo salvo tem a aresta `69f58d35 --(sourceHandle: "cena-1")--> 039bf703`, e `039bf703` é exatamente o `node_id` gravado na geração. A imagem não saiu de um bloco que *um dia* veio de uma ficha: saiu de um bloco **ainda regido por ela**, com o campo travado.

**E o prompt é a ficha, campo por campo:**

| a ficha (Cena 1) | o que chegou ao prompt |
|---|---|
| `acao` | "aponta para o liquidificador sobre a bancada por um segundo e fala empolgada olhando para a lente durante três segundos" |
| `cenario` | "cozinha moderna com bancada de granito claro" |
| `movimento` | "câmera estática no tripé" |
| `enquadramento: plano_americano` | `ajustes_cena → angulo_camera` → *"medium-full shot, framed from mid-thigh up"* |
| `personagem_handle: luna` | `@luna`, sujeito da frase |

O `enquadramento` é o dividendo da decisão de 15/08 cobrado em dinheiro: a ficha usa `ENQUADRAMENTO_KEYS`, o bloco usa `ENQUADRAMENTO_KEYS`, e a passagem entre os dois é **atribuição** — não existe tabela de conversão para errar no `default`.

**O compilado fecha a invariante 13 inteira**, e é o que o "Ver prompt" mostrou:

| campo do `prompt_compiled` | valor | o que prova |
|---|---|---|
| `personagem.versao` | `4`, com `entity_version_id` | a menção resolveu **versão congelada**, no servidor |
| `sheet_source` | `version` | reproduzível — não é rascunho |
| `mencao_sujeito` | `{handle: "luna", sujeito: "ela"}` | a menção virou **sujeito**, não foi apagada |
| `regra_diretor` | `prompt_dirige` | a cena é dirigida pelo prompt… |
| `traje_canonico` · `cena_padrao` | `null` · `[]` | …então o traje de banho e os padrões do sheet **não entraram** |
| `cena_usuario` | `pt` **e** `en` | a auditoria bilíngue, em toda geração |

**A recusa que custou zero, e que é meia prova sozinha.** Vinte e sete segundos antes da imagem paga, o **mesmo prompt** foi recusado pelo provedor: `400 Image generation blocked due to safety violations`. O extrato do dia:

| | fim da Fase 4 (18/08) | agora |
|---|---|---|
| `generations` | 61 | **63** |
| `ledger_transactions` | 47 | **48** |
| saldo | 6.700 ⚡ | **6.625 ⚡** |

**Duas gerações, um lançamento só.** A recusa virou linha em `generations` com `failed` e `0/0`, e **nenhuma linha no livro**. É a invariante 7 e a 5 se encontrando na prática: recusa de política é erro **esperado**, e o que não executou não lança. O saldo caiu exatamente os 75 da imagem que existe.

**E o achado que fica para o Ciclo 3:** o mesmo texto foi recusado e aceito com 27 segundos de diferença. Uma amostra não mede taxa, mas basta para afirmar o essencial — **o filtro do provedor não é função determinística do prompt**. "Tentar de novo" é resposta legítima, e uma recusa não é veredito sobre o que a pessoa escreveu. A Máquina rege dez fichas de uma vez: um lote de dez vai encontrar isso, e precisa tratar a recusa de uma cena como **uma cena para repetir** — nunca como lote perdido, nunca como prompt a reescrever.

### 26/08/2026 — Registro de ritual: evidência fecha, commit sela — e é a terceira vez

**O que aconteceu.** O commit da Fase 4 (`7e10ff0`, 18/08) saiu com os docs já dizendo *"o ciclo fecha aqui"* — e a metade da prova que é do dono, a geração paga, só aconteceu **oito dias depois**. O código estava provado: 49 verificações estruturais e 13 arquivos de evidência ao vivo. Mas **provado não é selado**.

**Por que é erro mesmo quando o código está certo.** O commit é o que diz *isto está pronto*. Commitar antes da metade do dono faz uma etapa que está **esperando** ter a mesma aparência de uma etapa **fechada** — e essa é, palavra por palavra, a forma de falha que já está neste diário no caso do commit-sem-push (09/08): *quando o sucesso e a pendência têm a mesma aparência, o ritual precisa produzir uma evidência que só existe no sucesso.* Lá a evidência virou a linha do `git log origin/master`. Aqui ela é a geração paga.

**O diagnóstico da terceira repetição, que é o que interessa.** A regra 8 já mandava esperar o ok — mas ela não dizia **de qual prova** o ok é quando a prova tem duas metades. Esta fase tinha duas: a minha (13 prints, zero Spark) e a do dono (uma imagem paga). O commit ancorou na metade que estava na minha mão, que é a que fica pronta primeiro — e **ficar pronta primeiro não é ser a última**.

**A regra, em uma linha: evidência fecha, commit sela.** O commit espera a **última** metade da prova, não a primeira. Se parte dela é do Jorge — qualquer item de geração ou de dado financeiro —, a etapa continua aberta e **não commitada** até essa metade chegar.

**O que custou desta vez:** oito dias em que o `produto.md` dizia "✅ concluído" sobre um ciclo cuja única prova de *geração* ainda não existia. Nada quebrou e o veredito veio positivo — mas o documento andou na frente do fato, que é precisamente o que este diário existe para impedir. Entrou na **regra 8 do `CLAUDE.md`**, porque duas passagens só pelo diário não seguraram a terceira.

---

## Mini-ciclo — Faxina de Egress

### 27/08/2026 — O plano, e a correção de diagnóstico que a investigação impôs

**O sintoma.** Egress a **170% da cota free por dois ciclos** seguidos, galeria levando ~5 s por imagem, e *cached egress* em 5% — quase nada aproveitando cache.

**O diagnóstico preliminar dizia: assets gigantes.** 2K/4K, 8-15 MB, servidos em cards pequenos. **A medição disse outra coisa**, e a diferença muda o desenho do conserto.

| | o palpite | o fato, lido do banco |
|---|---|---|
| tamanho da imagem gerada | 8-15 MB | **1,84 MB de média** (maior: 7,57 MB) |
| quantas | — | **40**, somando 72 MB |
| como aparecem | cards pequenos | **24 por vez**, num grid de **175 px de lado** |

A conta fecha sozinha: `24 × 1,84 MB ≈ 44 MB por visita`. A 170% de 5 GB são ~8,5 GB — **~193 visitas de galeria**. Com Fast Refresh recarregando a página a cada edição, isso explica o consumo inteiro sem precisar de segunda causa.

**A frase que fica:** o desperdício era de **proporção, não de tamanho**. Uma imagem de 1,84 MB num quadro de 175 px é **~40× mais bytes do que a tela pode mostrar**, e nenhuma delas é grande o bastante para chamar atenção sozinha. Foi por isso que passou dois ciclos despercebido: não havia um arquivo culpado para achar. Procurar o arquivo gigante teria consumido a investigação inteira e não teria encontrado nada — **o defeito estava na razão entre dois números, e razão não aparece numa lista ordenada por tamanho.**

### 27/08/2026 — URL estável e `cacheControl` são uma fase só, porque separados o header é peso morto

O briefing pedia as duas coisas como itens independentes. **Não são.** Cache — o do navegador e o do Cloudflare na frente do Storage — indexa pela **URL inteira, query incluída**. A URL assinada do Supabase carrega um JWT com o relógio do servidor dentro, então cada assinatura produz uma URL diferente: chave de cache nova, e o `max-age` nunca chega a ser consultado.

Consequência prática: **`cacheControl: immutable` sozinho não faz absolutamente nada.** Entregue sem a URL estável, seria um header correto, bem-intencionado e completamente inerte — e, pior, teria a aparência de trabalho feito. Viraram uma fase única.

É também o que explica o *cached egress* em 5%: não é o cache falhando, é o cache **nunca sendo consultado**.

### 27/08/2026 — O bucket público de miniaturas: visto, e recusado pelo motivo certo

Havia um caminho de longe mais simples que todos os outros. Miniatura em **bucket público**: URL eterna, sem assinatura nenhuma, sem viagem de servidor, CDN perfeito, e a Fase 3 inteira deixaria de existir.

**Recusado.** Bucket público significa que qualquer pessoa com a URL vê a imagem, e o caminho ser um UUID não muda isso: **"ninguém adivinha o UUID" não é política de segurança para o rosto de uma influencer que é da pessoa.** URL não adivinhável é obscuridade, não controle de acesso — e este produto existe justamente para gerar o rosto que é de alguém.

Fica registrado porque **a opção existe, foi vista, e foi recusada** — não esquecida. Quem reencontrar essa ideia daqui a seis meses e achar que ninguém pensou nela vai encontrar aqui a resposta e o porquê.

**Escolhido no lugar:** cache das URLs assinadas num `Map` em módulo do servidor, com TTL de 7 dias. Zero migration, e — o que decidiu — **quando erra, entrega uma URL nova, que é exatamente o comportamento de hoje**. Um cache cujo pior caso é o presente não pode piorar nada. Se o acerto medido em produção decepcionar, a tabela entra depois.

**Com uma advertência dita antes de medir:** em `localhost` o Node é um processo só e sempre quente, então o acerto será 100% e **a medição vai mentir a favor**. A prova da Fase 3 tem que ser lida com isso na mão.

### 27/08/2026 — Log que expira em 24 h não serve de baseline retroativo

O plano pedia confirmar no Logs Explorer quais objetos dominavam o egress real — *confirmar o diagnóstico no fato, não no palpite*. **Não foi possível:** a janela de consulta do Supabase é de **24 horas**, e nelas o app esteve parado. Os 6 registros de `edge_logs` do período são `auth/token` e o websocket do Realtime; **nenhuma requisição de Storage**.

Não é uma desculpa, é uma propriedade do instrumento, e ela tem consequência de método: **o baseline de um problema que já aconteceu precisa ser reproduzido, não recuperado.** A confirmação virou trabalho da Fase 0 — produzir a visita e ler o log dela no mesmo dia.

### 27/08/2026 — As três decisões de desenho que o plano fixou

**A miniatura é caminho, não coluna.** `thumbPath(p) = p + ".thumb.webp"` — função pura, total, sem parsing e sem migration. **Acrescenta** a extensão em vez de substituir, porque trocar `.jpg` por `.webp` colidiria se dois assets diferissem só na extensão. E o `createSignedUrls` do Supabase já devolve erro **por caminho**, com `signedUrl: null` para o que não existe: dá para perguntar *"existe miniatura?"* na mesma viagem que já assina — sem requisição extra e sem 404 no navegador. O fallback do requisito 3 mora na **forma da resposta**, não num `try`.

**Dois produtores, porque é o desenho que gasta menos.** A miniatura é feita **onde os bytes já estão**: no servidor com `sharp` para a imagem gerada (o servidor já tem os bytes para subir o original), e no navegador com canvas para a enviada (o arquivo vai do navegador direto ao bucket, sem passar pelo servidor). Um produtor só custaria um download em um dos dois casos. Não é repetição — é a única divisão que não paga egress para economizar egress.

**`sharp` declarado.** Já estava em `node_modules` como `optionalDependency` do `next@16.3.0`, então declarar **não baixa um byte novo**. Mas depender de um pacote que só existe por ser opcional de outro é frágil: um `npm i --no-optional` derrubaria a geração de miniaturas sem aviso. Declarar é formalizar o que já está no disco.

### 27/08/2026 — Fase 0 · a medição achou uma segunda doença, e corrigiu duas coisas que eu tinha afirmado

**A pergunta 0.1, respondida por dentro do token.** 24 caminhos comparados entre duas visitas à galeria: **24 tokens diferentes, nenhum igual**. O payload decodificado é `{url, scope, iat, exp}`, com `exp − iat = 3600`. O `iat` é o relógio do servidor no instante da assinatura — **é ele que torna a URL irrepetível**, e portanto o cache inconsultável. A Fase 3 fica de pé como escrita.

**As duas doenças são diferentes, e essa é a descoberta da fase.**

| | galeria | canvas |
|---|---|---|
| sintoma | 22 MB por visita | 16,5 s até a última imagem |
| causa | **banda** — 20 de 20 requisições sobrepostas | **fila** — 66 Server Actions serializadas |
| prova | mediana de 1.164 ms por imagem, em paralelo | soma 13,03 s ÷ janela 13,17 s = **razão 1,01** |
| conserto | a miniatura | assinar em lote |

Razão 1,01 é fila perfeita: se as 66 chamadas fossem paralelas, a janela seria ≈ a maior delas (~300 ms); sendo a **soma**, cada card espera todos os anteriores. E cada chamada é rápida — 111 ms de TTFB mediano. **O gargalo não são os bytes, é a contagem de idas ao servidor**, e nenhuma miniatura toca nisso.

Virou **fase proposta 5**, não emenda da Fase 2. O plano tinha escrito, antes de medir, que se essa hipótese aparecesse ela voltaria para o Jorge — e voltou. Misturá-la na Fase 2 faria a prova medir duas coisas ao mesmo tempo sem poder atribuir o ganho a nenhuma.

**A correção que a medição fez em mim.** O plano afirmava que a maior imagem era 960×960, lendo `assets.width/height`. Medidas no navegador, são **1856×2304** e **2752×1536** — classe 2K. O erro tem nome: **51 das 52 linhas têm esses campos nulos**, e um `max()` sobre quase-tudo-nulo não é medição, é um artefato com aparência de fato. É exatamente o mesmo defeito que este plano acusa no diagnóstico preliminar — afirmar sobre um campo que ninguém preencheu —, cometido por mim três parágrafos depois de acusá-lo.

O saldo do diagnóstico fica assim: o palpite do Jorge estava **certo sobre as dimensões** e superestimava só o peso (1,84 MB de média, não 8-15 MB). O que a investigação de fato acrescentou não foi "as imagens são menores" — foi **a proporção**: caixa de 173 px, DPR 1, **56× de desperdício em área na média** e 143× no pior caso.

### 27/08/2026 — Duas armadilhas de instrumento, registradas porque quase viraram achado

**`transferSize` mente por omissão.** A primeira leitura pela Resource Timing API devolveu `transferSize: 0` nos 34 recursos. A conclusão natural — *"34 de 34 servidos do cache"* — seria **o oposto exato da verdade**, num plano cujo tema inteiro é cache. O que denunciou foi a inconsistência interna: `total_ms: 1535` ao lado de `baixando_ms: 7465`, e um download não dura mais que a requisição que o contém.

Causa: recurso **cross-origin sem `Timing-Allow-Origin`** tem `transferSize`, `encodedBodySize` e `responseStart` zerados pelo navegador. Sobrevivem `startTime`, `duration` e `responseEnd` — e é só com esses três que toda a Fase 0 foi medida.

A consequência é permanente e vale para a Fase 3: **do lado do navegador não existe instrumento que confirme o "cached egress"**. Quem tem esse número é o painel do Supabase. A prova de que o cache passou a funcionar terá que ser feita com o que é legível — a **URL idêntica** entre duas visitas, e a requisição que não acontece.

**O 503 que não era erro.** O log de rede mostrou 16 requisições com **503** para 3 vídeos, com cara de servidor recusando sob carga. Conferido antes de virar achado: `fetch` direto nos mesmos URLs devolveu **206 em todos**, concorrente e sequencial. É como o log marca requisição de mídia **abortada** — `preload="metadata"` pede, recebe o `moov` e cancela.

**A lição comum às duas:** *o instrumento faz parte do achado.* Um número que vem de uma API não é um fato até alguém conferir se aquela API podia responder aquela pergunta naquele contexto. As duas seriam entradas neste diário como descobertas — uma delas invertendo o diagnóstico do mini-ciclo inteiro — se a conferência não tivesse vindo antes.

De quebra: o `moov` destes MP4 está no início e pesa ~5,6 kB, então `preload="metadata"` puxa muito pouco. **O pôster de vídeo move ainda menos o ponteiro do que o plano estimava** — a ressalva de "menor metade" sai mais forte, não mais fraca.

### 27/08/2026 — Três registros de método que saíram da Fase 0

**A prova da Fase 3 muda de instrumento.** Como a Resource Timing zera `transferSize` em recurso cross-origin sem `Timing-Allow-Origin`, **o navegador não consegue confirmar cache** dos nossos assets. O "cached egress" é um número do painel do Supabase, e nenhuma medição de página o reproduz. Então a prova de que o cache passou a funcionar não é um byte contado: é **a URL idêntica entre duas visitas, e a requisição que não acontece**. Ausência conferida vale prova quando a presença é ilegível.

**"Os bytes são a invariante, a banda não é" — e isso vira método.** A galeria mediu 1,74 s hoje e ~5 s por imagem na experiência do Jorge; as duas leituras são do mesmo defeito, separadas só pela velocidade do link do dia. Segundos medem a conexão de quem mediu; **bytes medem o produto**. Daqui em diante, toda medição de desempenho de rede deste projeto reporta **bytes primeiro** — o tempo entra como ilustração, nunca como a régua. Uma otimização julgada por segundos passa numa fibra e reprova num 4G, e nós não saberíamos qual das duas era verdade.

**A autocorreção fica escrita.** O `max()` sobre `assets.width/height` com 51 de 52 linhas nulas produziu "960×960" — um artefato com aparência de fato, no mesmo documento em que eu acusava o diagnóstico preliminar de afirmar sobre campo não preenchido. Fica no diário na forma em que aconteceu, e não resumido: **o rigor apontado para fora só vale se for apontado para dentro com a mesma força.** O antídoto é uma pergunta de uma linha — *quantas linhas desta coluna estão preenchidas?* — que eu não fiz antes de agregar.

### 27/08/2026 — A Fase 5 entra: o portão pré-registrado se pagou

A assinatura em lote no canvas entrou no mini-ciclo. O veredito do dono, com os três motivos:

**(a) O portão estava pré-registrado.** O plano dizia, *antes* de medir, que se a hipótese da fila aparecesse ela voltaria como fase proposta. Apareceu, e voltou. **Isto é o plano se honrando, não escopo crescendo** — e a diferença entre as duas coisas é justamente ter escrito o portão antes de saber a resposta. Um escopo que cresce é um que ninguém previu; este estava previsto, com a condição de disparo por escrito.

**(b) É o território do sinal do fundador.** 13,17 s de fila e 16,5 s até a última imagem, **por abertura de canvas** — e o Ciclo 3 (a Máquina) vai abrir e povoar canvas o tempo todo. **Construir a Máquina sobre fila serializada é multiplicar a espera que já foi reclamada.** Consertar depois seria consertar em cima de dez vezes mais nodes.

**(c) O conserto usa máquina que já existe.** O `MAX_IDS = 60` do `signAssetUrls` foi escrito para assinar em lote; a galeria já assina assim. Não é capacidade nova — é usar a que está lá.

**E uma decisão de escopo dentro da Fase 1:** o `sharp` vai decodificar cada imagem de qualquer maneira para produzir a miniatura, e nesse ponto as dimensões estão na mão. **Se gravar `assets.width/height` custar uma linha, grava** — é o buraco que produziu o "960×960". Se custar mais que uma linha, vira backlog. A regra que decide não é "seria bom ter": é **fase enxuta continua valendo**, e um derivado oportunista não pode virar sub-projeto.

### 27/08/2026 — Fase 1 · a miniatura nasce, e duas coisas só apareceram porque foram conferidas

**O corte:** 55 miniaturas de **20 kB de média** ao lado de originais de 1.530 kB — 1.069 kB contra 85 MB. O plano projetava ~50 kB por miniatura; o alvo caiu com folga. O backfill fez **54 de 54 com zero falhas**, baixando **73,5 MB uma vez** (a previsão era ~73 MB), e a quarta execução pulou todas e baixou **zero byte em 0,2 s** — a idempotência que faz dela também a ferramenta de reparo.

**O requisito 1, provado por timestamp e não por promessa:** dos 57 originais, **nenhum** foi modificado durante o backfill; o mais recente era do dia anterior. Uma garantia que se lê no banco vale mais do que uma que se lê no código.

#### O bug que a tela nunca denunciaria

O `metadata()` do sharp **ignora a orientação EXIF, mesmo com `autoOrient: true` no construtor**. Num JPEG de 2000×1200 com `orientation: 6`, ele responde 2000×1200 enquanto a imagem é vista 1200×2000. O campo certo é `metadata().autoOrient`.

O que faz disso um registro de diário não é o erro — é **por que ele teria sobrevivido**. A miniatura já saía correta: a rotação é aplicada no pipeline. Então nenhuma tela, nenhum print, nenhuma revisão visual mostraria qualquer coisa errada. **Só a coluna `width` ficaria com largura e altura trocadas, em silêncio, para sempre** — toda foto de celular em pé gravada como paisagem.

Foi achado porque a afirmação "o `autoOrient` resolve" foi **medida em vez de lida**, com uma imagem construída de propósito para falhar. É a mesma doutrina que pegou o `transferSize` na Fase 0, e a regra que sai das duas é a mesma: **quando o caminho feliz e o caminho errado produzem a mesma tela, só um teste que sabe a resposta separa os dois.**

#### `assets` é imutável para o usuário, e isso decidiu o oportunista

A regra do dono era *uma linha entra, mais que isso vira backlog*. A resposta veio partida, por uma propriedade do banco que ninguém tinha escrito: **`assets` não tem política de UPDATE** — só SELECT, INSERT e DELETE. Com RLS default-deny, o `update` que eu havia posto no backfill afetou **zero linhas e não reclamou**: o PostgREST responde sucesso, e a coluna continua vazia.

Só apareceu porque a coluna foi conferida **depois** de rodar. Eu havia marcado a escrita como "best-effort" no comentário, e best-effort é exatamente o rótulo que faz alguém não conferir se funcionou.

| | custo | veredito |
|---|---|---|
| imagens novas, no `INSERT` | uma linha, sem política nenhuma | **entrou** — provado por upload real |
| as 52 linhas antigas, por `UPDATE` | migration criando política | **backlog** |

E o backlog não é só aritmética de linhas: **uma linha de `assets` é o registro de um arquivo que existe, e é escrita uma vez.** Criar a política trocaria uma imutabilidade deliberada por um dado cosmético. O `update` morto foi removido do código — **código que silenciosamente não faz nada é pior que código ausente**, porque o próximo leitor vai acreditar nele.

#### Dois produtores, e a razão que não é simetria

A miniatura nasce **onde os bytes já estão**: no servidor com `sharp` para a imagem gerada, no navegador com canvas para a enviada. Não é duplicação por descuido — é a única divisão que não paga egress para economizar egress. Um produtor só obrigaria a baixar 1,8 MB que o servidor já tinha, ou a baixar do bucket o que o navegador acabou de ler do disco.

Os dois lados precisam concordar sobre o que é largura, e isso foi conferido nos dois: `meta.autoOrient` no servidor, `createImageBitmap(..., { imageOrientation: "from-image" })` no navegador, este último provado por um upload real de imagem girada — 2400×1600 no arquivo, **1600×2400** gravados em `assets`.

#### E o backfill não virou botão

O lugar óbvio seria a Conta, e ela **recusa por escrito**: *"só leitura, e a ausência é o conteúdo"*. Pôr manutenção ali contradiria o desenho declarado da página. E não faria falta a ninguém: uma miniatura ausente é **invisível** — a tela cai para o original e mostra a mesma imagem. Não é defeito de produto, é ineficiência de custo, e **um botão para consertar o que o usuário não pode ver é superfície de produto sem leitor**. Ficou como rota POST de manutenção, com o modo de rodar escrito no topo do arquivo.

### 27/08/2026 — Três regras de método que a Fase 1 deixou

**"Escrita sem política de RLS não falha — ela não acontece."** É a armadilha silenciosa do default-deny, e agora ela tem nome. Um `UPDATE` numa tabela sem política de UPDATE não estoura, não avisa e não volta erro: o PostgREST responde **sucesso com zero linhas afetadas**. O código parece funcionar, o log fica limpo, e a coluna continua vazia para sempre. Sempre que uma escrita nova tocar uma tabela, a pergunta é **"existe política para este verbo?"** — e a conferência é olhar o dado depois, não o retorno da chamada.

**"Best-effort é o rótulo que faz alguém não conferir."** Eu havia marcado a escrita das dimensões como best-effort no comentário, e foi exatamente isso que a protegeu de ser verificada: um código declaradamente opcional convida quem lê — inclusive quem escreveu — a não perguntar se funcionou. O rótulo é legítimo, mas **best-effort descreve o que fazer quando falha, não licença para não saber se falhou.** Toda vez que algo for marcado assim, o par obrigatório é uma conferência do resultado.

**O teste que já sabe a resposta — segunda aparição, promovido a método da casa.** Duas vezes no mesmo dia um defeito sobreviveria a qualquer inspeção visual:

| | o que mentia | por que a tela não denunciava |
|---|---|---|
| Fase 0 | `transferSize: 0` em recurso cross-origin | "34 de 34 do cache" é uma frase plausível — e era o oposto da verdade |
| Fase 1 | `metadata()` ignorando o EXIF | a miniatura **saía correta**; só a coluna `width` ficava trocada |

A regra: **quando o caminho certo e o caminho errado produzem a mesma tela, só um teste que já sabe a resposta separa os dois.** Na prática é construir a entrada de propósito para falhar — uma imagem com `orientation: 6` cuja resposta correta se conhece antes de rodar — em vez de observar o comportamento e concluir que está bom. Observação confirma o que já se acredita; **entrada construída é o que discorda.**

### 27/08/2026 — O pôster de vídeo, cortado pela medição e não por escopo

O item era do briefing do dono, e **a Fase 0 o desautorizou**: o `moov` destes MP4 está no início do arquivo e pesa ~5,6 kB, então o `preload="metadata"` que a grade já usa puxa quase nada. O pôster custaria um caminho de upload oportunista, com tratamento de aba escondida (a limitação já documentada em 15/08), para economizar quilobytes.

Fica registrado com esta forma porque a forma importa: **não foi cortado por escopo, foi cortado por número.** Ninguém decidiu que era muito trabalho — a medição mostrou que o ganho não existia. **O briefing propõe, a medição dispõe**, e um item que sobrevive a essa ordem vale mais do que um que nunca foi testado contra ela.

### 27/08/2026 — Fase 2 · a tela lê a miniatura: 97,92% a menos, e visualmente a mesma tela

**O número, nos mesmos 21 arquivos que a Fase 0 mediu:** 23.101.806 bytes viraram 479.392. **22,03 MB → 468 kB, corte de 97,92%** — 48× menos. O plano prometia ~97%.

**O que a tela de fato pediu**, que é a prova de que a troca é completa e não parcial: galeria **21 miniaturas e zero `.jpg` original**; canvas **24 miniaturas e zero `.jpg` original**; **zero imagens quebradas** nas duas. As não-miniaturas são todas `.mp4`.

**Requisito 1, as duas metades numa tela só:** com o Lightbox aberto sobre a grade, o zoom pede **o original em 2752×1536** e a grade atrás pede miniatura em 412×512. A mesma tela prova o corte e a inviolabilidade.

**O tempo entrou como ilustração, não como régua** — pelo método registrado hoje: janela de download 1,74 s → 0,76 s, mediana por imagem 1.164 ms → 170 ms. São números da conexão desta hora; os bytes são do produto.

#### A forma da resposta é o que torna o requisito 3 estrutural

`signWithThumbnails` devolve `{ full, thumb }` e **`thumb` nunca é nulo**: sem miniatura, vem o endereço do original. O requisito *"miniatura que falha não bloqueia nada"* deixou de ser um `if` que cinco telas precisariam lembrar de escrever e virou **propriedade da forma da resposta**. A tela pinta a mesma imagem; só o peso muda.

E custa **zero requisição a mais**: `createSignedUrls` responde por caminho, então original e miniatura saem na mesma viagem. Foi isso que dispensou a coluna `has_thumbnail` — **o Storage é a autoridade sobre o que está no Storage**, e um booleano no banco só poderia discordar dele. É a mesma família de decisão do `derived_from_asset_id`: *o dado identifica, nunca o rótulo*.

#### A varredura que era o risco real da fase

O perigo desta fase nunca foi a tela ficar feia — era **uma URL de exibição vazar para um caminho que alimenta geração paga**, e degradar silenciosamente a qualidade do que o usuário compra. Conferido um a um:

| caminho | lê | |
|---|---|---|
| referências que vão ao provedor (`asset-payloads.ts`) | `download(storage_path)`, no servidor | intocado — nunca passou por `signAssetUrls` |
| download do usuário (`signAssetDownload`) | `createSignedUrl(storage_path)` | intocado |
| extração do último quadro | `.full`, explícito no código | matéria-prima, não miniatura |
| grade, faixa, cards, capas, retratos | `.thumb` | miniatura |

A distinção que vale dinheiro está comentada no ponto exato onde alguém poderia trocá-la: *"estes pixels viram o primeiro quadro do próximo clipe, numa geração paga. Miniatura é para olhar; isto é matéria-prima."*

**E a Fase 2 não consertou o canvas, como já se sabia:** ele continua em 15,24 s com as **66 Server Actions em fila**. Miniatura corta bytes; o gargalo de lá é contagem de idas ao servidor. É a Fase 5 — e o fato de a Fase 2 **não** tê-lo melhorado é a confirmação independente do diagnóstico da Fase 0.3.

### 27/08/2026 — Três registros que a Fase 2 promoveu a método

**Exibição e matéria-prima são dois mundos, e não pode haver ponte acidental.** Vira invariante nomeada:

> **O que vai ao provedor lê `storage_path` no servidor. O que vai à tela lê a assinatura de exibição.**

Os dois caminhos nunca se cruzam, e a varredura da Fase 2 é o **retrato de nascimento** dessa regra — a lista de qual caminho lê o quê, feita no dia em que a distinção passou a existir. O risco que ela fecha é o mais caro que este produto tem: uma miniatura de 20 kB entrando como referência de identidade numa geração paga degradaria o rosto que o usuário comprou, **sem erro, sem log e sem tela quebrada**. A regra existe para que ninguém precise reconstruir esse raciocínio no dia em que acrescentar a sexta tela.

**Quando cinco telas precisariam lembrar de um `if`, mova o `if` para a forma do dado.** `thumb` nunca é nulo: sem miniatura, vem o original. O requisito *"miniatura que falha não bloqueia nada"* deixou de depender de disciplina distribuída e virou **propriedade da resposta** — não há como uma tela esquecer de tratar um caso que não existe no tipo. É a mesma família do `mudo ≠ ausente` e do `o dado identifica, nunca o rótulo`: **a forma carrega a regra, o chamador não precisa saber dela.**

**O canvas inalterado é prova, não pendência.** A Fase 2 cortou 97,92% dos bytes e o canvas continuou em 15,24 s. Isso não é uma falha da Fase 2 — é a **confirmação independente** do diagnóstico da Fase 0.3: se o gargalo de lá fosse peso, ele teria caído junto; como é **contagem de idas ao servidor**, não caiu. Duas medições separadas, tomadas por motivos diferentes, concordando sobre a causa. Fica registrado como evidência a favor do diagnóstico, e não como item novo de dívida.

### 27/08/2026 — Fase 3 · a URL estável e o cache imutável: da segunda visita em diante, zero

**O instrumento foi escolhido antes de medir**, e essa é a parte que vale registrar tanto quanto o resultado. A Fase 0 já tinha estabelecido que `transferSize` não serve, então a prova combinada era **a URL idêntica entre visitas e a requisição que não acontece**.

Duas leituras foram **descartadas por não decidirem nada**, e as duas pareciam decidir:

| leitura | por que não serve |
|---|---|
| entrada de Resource Timing | **existe mesmo quando o cache acerta** — "21 requisições" não significa 21 downloads |
| log de rede da extensão | **registra a requisição que o cache serve** — mesma armadilha, roupa diferente |

Quem respondeu foi o **`edge_logs` do Supabase**. A pergunta do mini-ciclo inteiro é *"os bytes saíram do servidor?"*, e a lição de método é essa: **quando a pergunta é sobre o servidor, o instrumento é o servidor.** Três instrumentos do lado do cliente falharam em responder o que um `group by` do lado de lá respondeu em uma linha.

**O resultado:**

| | |
|---|---|
| URLs comparadas entre duas visitas | 24 |
| idênticas caractere a caractere | **24** (na Fase 0: **0**) |
| miniaturas que chegaram ao Supabase, 1ª visita | **21** |
| miniaturas que chegaram ao Supabase, 2ª e 3ª | **0** |

E a galeria pinta completa nas três. **Da segunda visita em diante, navegar até a galeria custa zero byte de egress.** O navegador concorda por outro caminho: `duration: 0 ms` nas 21, contra 170 ms de mediana na primeira — uma busca de rede não leva zero milissegundo.

#### Só o acerto é guardado, nunca a ausência

O cache de URLs guarda apenas assinaturas que deram certo. Uma miniatura que ainda não existe **não vira entrada negativa** — se virasse, um arquivo consertado pelo backfill continuaria "sem miniatura" por dias, e o reparo não repararia nada visível.

E não guardar a ausência **não custa**: o caminho que falta entra na chamada que já vai acontecer de qualquer forma, e enquanto ele falta o `thumb` aponta para o `full`, que está no cache e portanto é estável. A imagem acerta o cache do navegador de qualquer jeito. **Um cache que erra para o lado de perguntar de novo é sempre preferível a um que erra para o lado de lembrar errado.**

O par disso é `forgetSignedUrls` nos pontos que removem do Storage: sem esquecer, um arquivo apagado produziria link por dias e a tela mostraria moldura quebrada em vez de cair no estado vazio — que era o comportamento honesto que a assinatura sem cache dava de graça, ao simplesmente não assinar o que não existe. **Cache que não sabe esquecer troca uma tela honesta por uma quebrada.**

#### Um buraco que só apareceu porque a pergunta foi feita

A URL devolvida **logo após gerar** era a do original — e ela **é exibida**: a coluna de imagens canônicas a desenha assim que chega. Eram ~2,5 MB na **primeira** visualização de cada geração, que é justamente a que sempre acontece. A Fase 2 trocou todos os consumidores de exibição e mesmo assim deixou este passar, porque ele não vem de `signAssetUrls`: vem de dentro do caminho de geração. Fechado aqui.

#### A limitação que fica, medida e dita

Os 57 originais existentes continuam com `max-age=3600`: o header é gravado no upload, e mudá-lo exigiria reenviar 85 MB. **Não vale** — grade, faixa e cards leem miniatura, e o original só é buscado pelo zoom e pelo download, cuja URL já é estável. Arquivo novo já nasce com o ano.

**E a advertência do plano continua de pé:** `localhost` é um processo Node só, sempre quente, então o acerto medido aqui é 100% por construção. **A medição de desenvolvimento mente a favor.** Quem confirma é a produção.

#### A conferência de data: dado contra rótulo, aplicado ao calendário

Esta entrada nasceu datada de **28/08**, e estava errada. A reconstrução da sessão seguinte conferiu o rótulo contra o dado e achou a diferença:

| fonte | diz |
|---|---|
| o rótulo escrito à mão | 28/08/2026 |
| `mtime` dos arquivos de evidência | **27/08, 21:03** |
| `git log` do commit anterior | **27/08, 20:54 −0300** |
| `edge_logs` das três visitas | 23:59 · 00:00 · 00:02 — **em UTC** |

O erro tem uma causa exata, e ela é instrutiva: **o log do Supabase marca em UTC, e a máquina vive em BRT.** As visitas às 23:59 / 00:00 / 00:02 UTC são 20:59 / 21:00 / 21:02 de 27/08 no relógio de quem mediu. A virada de dia foi **do fuso do instrumento, não do calendário** — e o rótulo copiou o instrumento sem converter.

É o mesmo princípio que a Fase 2 registrou como **o dado identifica, nunca o rótulo**, agora aplicado ao calendário: quando o rótulo e o dado discordam, ganha o dado. E há três dados independentes aqui — mtime, git e o fuso do log —, todos concordando entre si e discordando do que estava escrito.

A lição de método é a mesma da Metade 2 desta fase, virada do avesso. Lá, **o instrumento certo foi o servidor** porque a pergunta era sobre o servidor. Aqui, o servidor foi o instrumento **errado** porque a pergunta — *"em que dia isto aconteceu para nós?"* — é sobre o nosso relógio, não sobre o dele. **Instrumento certo para uma pergunta não é instrumento certo para todas**, e um timestamp lido sem o fuso é um número sem unidade.

Corrigido em três lugares — a tabela de status, o cabeçalho da §3.3 e o título desta entrada — mais o arquivo de números da evidência.

#### E dois status para a mesma coisa, no mesmo arquivo

A mesma conferência achou o plano dizendo duas coisas sobre a Fase 5. O título e a tabela de status diziam **✅ aprovada em 27/08/2026**; um resíduo do texto anterior à aprovação ainda dizia *"🟡 aguarda decisão do Jorge: entra neste mini-ciclo, ou vira backlog?"*, e um terceiro trecho falava em *"a detalhar **se** o Jorge aprovar"*.

**Plano com dois status para a mesma coisa é plano mentindo por descuido** — e mente pior que um plano desatualizado, porque quem lê acha que leu a versão certa. Os três resíduos foram removidos na mesma passada.

Fica a regra de manutenção: **aprovar uma fase é editar todo lugar que falava dela no condicional**, não só carimbar o ✅ no topo. O status vive em mais de um lugar do arquivo, e é por isso que ele consegue divergir de si mesmo.

#### A metade do dono, e um alarme falso que ensinou a ler

A prova do caminho de geração é do Jorge por regra — é dinheiro e é geração. Ela chegou, e chegou com **um alarme falso pelo meio**, que vale mais registrado que escondido.

O primeiro olhar acusou "a URL é o original — não fechou". Era **a URL do Lightbox**, e o Lightbox abre o original **por desenho**: o requisito 1 manda o zoom carregar o `.jpg`. O alarme apontava para a tela certa e para o **elemento errado**.

A prova real precisou de três leituras juntas:

| leitura | resultado |
|---|---|
| `src` do `<img>` do card | **`.thumb.webp`** |
| `src` do zoom / Lightbox | **`.jpg`** original |
| `iat` dos dois tokens | **o mesmo — 1787876661** |

A terceira linha é a que fecha, e ela não era óbvia antes de existir. Os dois endereços foram assinados **no mesmo instante, na mesma chamada** — é a forma `{full, thumb}` do `signing.ts` **aparecendo de fora**, e não dois `createSignedUrl` que por acaso deram certo. **Quando o desenho tem uma assinatura observável, procure a assinatura, não só o resultado:** o resultado certo pode vir do caminho errado, o `iat` compartilhado não pode.

E a lição do alarme: **numa tela que serve dois endereços de propósito, "achei o original" não é achado — é metade de uma pergunta.** A pergunta inteira é *qual elemento* o serviu.

#### O ledger contra o que foi citado — e o número errado era meu

Antes de commitar, o dono pediu uma leitura de banco em vez de confiar no que estava escrito: *"memória não decide, ledger decide."* Decidiu — **contra os dois números citados**:

| | o que foi citado | o banco diz | de quem era o número |
|---|---|---|---|
| horário | ~20:44 BRT | **21:24:20 BRT** | lembrança do dono |
| valor cobrado | −15 Sparks | **−75 Sparks** | **briefing do arquiteto** |

**A autoria do erro foi corrigida pelo próprio dono, e ela importa.** O −15 não
era memória dele: era o **preço do roteiro** — 15 ⚡, do Ciclo 2, escrito em
[`plano-storyboard-c2.md`](plano-storyboard-c2.md) — carregado por engano para
uma imagem 2K, que custa 75. O número existia, estava certo, e estava **no
produto errado**.

Isso torna a lição mais forte, não mais fraca. Se o erro fosse só de lembrança
humana, a regra seria "confira o que o dono lembra". Como ele veio de um
documento aprovado, a regra tem que ser maior: **número citado de cabeça é
hipótese venha de quem vier** — do dono, do arquiteto, ou de uma linha correta de
um plano vizinho. **O ledger decide.**

E há uma armadilha específica aqui, que vale nomear: um preço **válido do
produto errado** é mais perigoso que um número inventado. Inventado, ninguém o
reconhece e todos desconfiam; válido, ele passa por conferido — porque de fato
existe, em algum lugar, escrito corretamente.

E o que o banco diz está **certo**: a geração pediu `image_size = "2K"`, e o catálogo cobra 50 no 1K, **75 no 2K**, 110 no 4K. O preço veio do catálogo, não de quem chamou — invariantes 6 e 11 cumpridas no fato.

O resto fechou sem ressalva: **uma** geração na janela (`succeeded`, `sheet_source = version`), **uma** linha de ledger apontando para ela, `wallets.balance_cents` = `sum(ledger)` = 6.550, **diferença zero**. E os dois carimbos de tempo **idênticos ao microssegundo** (`21:24:20.998878`) — que não é coincidência, é `record_generation` gravando e cobrando na mesma transação, a invariante 5 visível de fora.

**O ponto de método:** nenhum dos dois erros era defeito do produto, e é justamente por isso que a conferência valeu. Um número citado errado sobre um sistema correto produz exatamente a mesma sensação de que algo está errado — e teria custado uma investigação inteira se tivesse sido tratado como sintoma. **Todo número citado de memória é hipótese, inclusive o que eu mesmo escrevi num plano**, e tratá-lo assim protege os dois lados do próprio palpite.

#### E o Storage confirma o buraco fechado por um terceiro caminho

`storage.objects` da mesma janela, que ninguém tinha pedido e que decide sozinho:

| arquivo | bytes | `cacheControl` |
|---|---|---|
| o original recém-gerado | **2.788.806** | **`max-age=31536000`** |
| a miniatura dele | **15.700** | `max-age=31536000` |

**177,6× menor** — é esse o buraco que a Fase 3 fechou na primeira visualização de cada geração. E o original **nasceu com o ano**, não com a hora: o `IMMUTABLE_CACHE_CONTROL` roda no caminho de geração, e a limitação dos 57 originais antigos vale só para os antigos, como o plano prometeu.

Três instrumentos independentes — o navegador do dono, o ledger e o Storage — concordando sobre a mesma imagem. **É assim que uma etapa fecha.**

### 27/08/2026 — Fase 5 · a assinatura em lote: 53 chamadas viram 1, e a dedup era metade do ganho

O canvas sofria de **viagens**, não de bytes. A Fase 2 já tinha provado isso sem querer — cortou 97,92% dos bytes e o canvas continuou em 15,24 s. Então a prova desta fase é em contagem de idas, e medir MB aqui daria zero de melhora e estaria certo.

#### O instrumento foi trocado antes de medir, e a troca melhora a medição

O plano dizia **DevTools → Network**. Foi trocado pelo **log do `next dev`**, porque a aba Network não consegue responder a pergunta:

| instrumento | o máximo que ele diz |
|---|---|
| DevTools → Network | *"houve 72 POSTs para `/studio`"* — **toda Server Action é o mesmo POST para a mesma URL** |
| log do `next dev` | *"houve 53 `signAssetUrls`, e estes são os ids"* — nomeia a função e imprime os argumentos |

A pergunta da fase é quantas vezes o canvas pediu **assinatura**, e só o segundo instrumento separa `signAssetUrls` de `listNodeGenerations`. **É a lição da Fase 3 pela terceira vez: quando a pergunta é sobre o servidor, o instrumento é o servidor.** O Resource Timing entrou como segundo instrumento, para o tempo — ele mede a fila do cliente, que é o que a Fase 0.3 mediu.

#### O A/B precisou de guarda-corpos, e eles não eram formalidade

Um antes/depois **acidental** apareceu primeiro, no log: 52 chamadas antes de um Fast Refresh, 1 depois. Parecia a prova, e não era — eram cargas diferentes, e **o React Flow só renderiza os nodes visíveis**, então a diferença podia ser de viewport. O dono impôs três guarda-corpos, e o terceiro é o que mais ensina:

| guarda-corpo | o que ele impede |
|---|---|
| janela visível e em primeiro plano | aba escondida não renderiza — um lado medido escondido falsifica o A/B inteiro |
| viewport intocado entre as recargas | medir dois canvas diferentes e chamar de antes/depois |
| disciplina de `stash` fotografada | não saber, depois, se o "antes" era mesmo o código velho |

E as três provas de comparabilidade foram medidas, não assumidas: **`visible` nos dois lados, 1440×675 nos dois, 24 nodes nos dois, 43 imagens nos dois.**

#### O resultado

| Métrica | Antes | Depois |
|---|---|---|
| **chamadas `signAssetUrls`** | **53** | **1** |
| Server Actions na carga | 72 | 20 |
| janela da fila | 6.230 ms | 2.786 ms |
| **até a última imagem** | **7.199 ms** | **4.736 ms** |
| razão de serialização | **0,99** | 0,93 |

A razão de **0,99** é a assinatura da doença: a soma das durações é 99% da janela, ou seja **as chamadas não se sobrepõem — esperam umas pelas outras**. É o mesmo 1,01 da Fase 0.3, reencontrado por outro caminho e em outro dia.

#### A pergunta que 53 → 1 obriga a fazer, e que quase não foi feita

Cinquenta e três chamadas viraram uma. **O lote pediu menos?** A resposta precisou de uma contagem a mais, e ela mudou o entendimento do conserto:

| | |
|---|---|
| ids pedidos no lado "antes", com repetição | **57** |
| ids **distintos** entre eles | **15** |
| ids na chamada única do lado "depois" | **15** |

**Os mesmos quinze.** A diferença entre 57 e 15 é repetição pura — um id foi ao servidor **onze vezes** para trazer onze cópias da mesma string, porque onze cards diferentes mostravam o mesmo asset e cada um perguntava por conta própria.

Isso reclassifica a deduplicação. Ela entrou no plano como uma das quatro garantias de corretude, uma linha defensiva — e a medição mostrou que **ela é mais da metade do ganho**: mesmo que o lote não existisse, deduplicar 57 em 15 já cortaria dois terços das viagens. **O que estava escrito como cuidado era, na verdade, o mecanismo.**

E a lição de método: **"1 chamada" não é prova de que nada se perdeu.** Bastaria o coletor ter um defeito que descartasse ids para o número ficar ainda melhor e a tela ficar pior. Quem fechou a pergunta foi contar os ids distintos dos dois lados — e as **0 imagens quebradas** nos dois lados fechando o outro flanco.

#### O Lightbox ficou de fora, e está escrito no código por quê

Ele abre por clique, sozinho, muito depois da carga: não há com quem formar lote, e um lote de um é só uma indireção. E ele é o **único** chamador que quer o `full` — mantê-lo à parte deixa isso visível. **A Fase 3 perdeu tempo com um alarme falso justamente porque essa URL parece um vazamento e é a regra**, e uma exceção explicada no lugar certo é mais barata que a mesma investigação de novo.

### 27/08/2026 — Regra do fundador: prova em número; print só quando o número não alcança

Fechada a Fase 5, o Jorge instituiu uma regra de processo que muda o **entregável padrão** de toda validação. Ela vale daqui em diante, para qualquer frente.

**O entregável padrão é dado**: contagens, tabelas, leituras de log, de banco ou do DOM — o que se **analisa, compara e cita**.

| | antes | agora |
|---|---|---|
| entregável padrão | um screenshot por item do roteiro | **dado por item** |
| screenshot como instrumento | livre | **continua livre** |
| screenshot arquivado | padrão | **só quando a afirmação é inerentemente visual** |
| quando arquivado | série | **um print decisivo** |

**O racional do dono, na palavra dele:** *"o Jorge analisa números, não pixels; série de prints custa produtividade e tokens sem adicionar decisão."*

E há um ponto que a regra torna explícito: **a casa já dizia isso desde a Fase 0 do egress — o número decide.** A Fase 0 recusou o `transferSize` por não medir; a Fase 3 recusou o Resource Timing e o log da extensão pelo mesmo motivo e foi ao `edge_logs`; a Fase 5 trocou o DevTools pelo log do servidor porque *"houve 72 POSTs"* não separa `signAssetUrls` de `listNodeGenerations`. **Três fases seguidas escolhendo o instrumento pela capacidade de decidir — e ainda arquivando prints por hábito.** A regra só alinhou o entregável ao critério que já governava a medição.

**A distinção que faz a regra funcionar: instrumento não é entregável.** Olhar a tela em tempo real continua sendo trabalho normal — é assim que se descobre que um card não pintou. O que muda é que **olhar não implica arquivar**. Confundir as duas coisas foi o que encheu pastas de imagem que ninguém reabriu.

**Onde o print continua sendo a prova certa:** layout quebrado, imagem renderizando errado, qualquer afirmação **inerentemente visual** que nenhum número carrega. Aí um print decide — e um basta.

**Aplicação imediata, por reclassificação.** O print `02-card-recem-gerado-pinta-a-miniatura.png` da Fase 3 tinha chegado a ficar marcado como AUSENTE enquanto não estava em disco. Sob a regra nova ele nem seria o entregável: **a prova daquele item é a comparação de tokens** — `src` do card em `.thumb.webp`, zoom em `.jpg`, e os dois tokens com o mesmo `iat` (1787876661) —, que é dado, está registrado, e é o que de fato decide. O pixel apenas ilustra.

**O que já está arquivado fica.** Não se reescreve evidência velha: a regra governa o que vem, não o que passou. Reescrever pastas antigas gastaria exatamente a produtividade que a regra existe para poupar.

### 27/08/2026 — Fase 4.4 · a produção confirma, e a opção A não decepcionou

Visitas do dono em produção — galeria → studio → galeria → studio, 22:43–22:44 BRT = **01:43–01:44 UTC de 28/08**. A conversão vai escrita porque foi exatamente ela que errou uma data neste mesmo mini-ciclo, horas antes.

| minuto UTC | passada | miniaturas | total storage |
|---|---|---|---|
| 01:43 | 1ª | **6** | 13 |
| 01:44 | 2ª | **0** | **1** |

**A advertência da Fase 3 está honrada.** Estava escrito lá, em maiúsculas de aviso: *"localhost mede quente — um processo Node só, sempre vivo, dá acerto de 100% por construção. A medição de desenvolvimento mente a favor. Quem confirma é a produção."* Confirmou: com instância que esfria, CDN na frente e rede real no meio, **o zero da segunda passada apareceu do mesmo jeito.**

Vale notar o que isso diz sobre escrever advertências. A frase foi escrita quando o resultado ainda era desconhecido, e ela **não** foi escrita para ser desmentida — foi escrita para que, se a produção decepcionasse, ninguém tratasse isso como surpresa ou regressão. **Uma advertência bem colocada torna os dois desfechos legíveis**, e é por isso que ela vale mesmo quando o desfecho é o bom.

#### Zero originais nas duas passadas — a prova de produção da Fase 2

Nenhum `.jpg` no caminho de exibição, nas duas passadas. A varredura era **o risco real** daquela fase — não a tela ficar feia, mas uma URL de exibição vazar para um caminho que alimenta geração paga. A produção diz que não vazou.

#### A opção A não decepcionou, e isso fecha uma escolha que ficou pendurada

Assinaturas em lote: **5** na primeira passada contra **1** na segunda. O `Map` em memória foi escolhido em §3.2 do plano com a linha "contra" explícita — *acerto depende da instância estar quente* — e com o gatilho da opção B (tabela `asset_signed_urls`) registrado para o caso de decepcionar.

**Não decepcionou.** A opção B continua escrita, continua correta como plano de contingência, e continua desnecessária. **Uma alternativa registrada e não usada não é trabalho perdido:** ela é o que permitiu escolher A sem apostar, porque o custo de errar já estava orçado.

#### A ressalva de comparabilidade, dita antes que alguém compare errado

Os **6** da primeira passada em produção **não** se comparam com os **21** de localhost: canvas e viewport diferentes, e o navegador do dono já tinha estado ali. **O que se compara é a forma** — 1ª passada > 0, 2ª passada = 0 —, e essa forma apareceu igual dos dois lados.

Dizer isso **antes** de alguém fazer a conta errada é mais barato que desmentir depois. É a mesma disciplina dos guarda-corpos do A/B da Fase 5: a comparabilidade se declara, não se supõe.

#### O veredito do dono, e por que a ressalva dele fica registrada

*"Está carregando visivelmente mais rápido que antes"*, com a ressalva honesta de que *"talvez haja ajuste fino futuro"* — e o alívio no egress sendo o que tranquiliza.

A ressalva fica escrita porque ela **está certa**: o canvas melhorou 2,46 s e não ficou instantâneo. A §5.2 já registrou o próximo passo natural, o **prefetch no servidor**, recusado na Fase 5 para não misturar duas mudanças na mesma prova. **Uma melhora medida não é uma vitória final, e chamá-la de final é como uma dívida técnica entra sem ninguém notar.**

#### E o mini-ciclo não fechou — §4.5 aguarda o relógio

Falta o único número que fala da **fatura**: o gráfico de Usage do Supabase, egress diário antes contra depois, com dias suficientes para formar série.

**Nenhum número de uma sessão substitui uma série temporal.** E a distinção importa para o status ficar honesto: a §4.5 não é trabalho pendente, é **dado que o relógio ainda não produziu**. Uma etapa esperando o tempo passar e uma etapa esperando alguém trabalhar não podem ter a mesma aparência — pela mesma razão que a regra de 26/08 separou etapa fechada de etapa esperando prova.

---

## Frente Storyboard — Ciclo 3: A Máquina

> O ciclo que **rege**. O Ciclo 1 provou que dois capítulos emendam, o Ciclo 2 produziu as fichas que dirigem os dois, e este conduz os motores já auditados **em lote**. Ele não existe para acrescentar capacidade: existe para comprimir o fluxo — e a régua dele é o sinal do fundador de 17/08, *quantos gestos até o vídeo*.

### 28/08/2026 — O plano em disco, e a conferência achou três coisas que só um plano escrito acha

O plano do ciclo foi para `docs/plano-storyboard-c3.md` antes da primeira linha de código (regra 9), com a régua, o mapa, a anatomia, as fases e **seis decisões reunidas numa seção própria** em vez de espalhadas pelo texto — *"é ali que a conferência tem endereço"*.

A conferência do Jorge aprovou a régua como instrumento, as quatro respostas e a Fase 0 como adição. **E achou três defeitos e uma lacuna**, cada um deles caro de descobrir com a tela pronta:

1. **A D3 quebrava a comparação da Q3, e eu não tinha visto.** A instrução opcional do ↻ ia colada no texto enviado, e o selo "desatualizada" comparava o prompt por igualdade estrita. Uma cena aprovada a partir de um ↻ **com instrução** acenderia "desatualizada" **sem a ficha ter mudado** — o selo mentindo sobre a única coisa que ele existe para dizer. O conserto: **diretiva e instrução em campos separados** de `prompt_compiled.structure.storyboard`, e a comparação lendo **só a diretiva**. A auditoria fica mais completa, não menos: `prompt_user_pt` continua guardando o texto exato enviado, e agora dá para dizer **qual metade veio de onde**.
2. **A D4 foi para a alternativa** — entrada própria, abaixo.
3. **A D5 ganhou companheiro:** recusar no portão conserta tarde. O gerador do Roteiro passa a receber as durações do catálogo e o schema valida contra elas, na **Fase 1** — *"consertar só no portão deixaria duas fases inteiras produzindo fichas que o portão vai recusar"*. A frase do portão continua existindo para o roteiro colado e para a edição à mão: é a doutrina das três camadas do teto de 10, aplicada à duração.
4. **A lacuna: o ↻ depois de aprovada e depois do vídeo.** O plano não dizia se existe. O Jorge deu a forma da resposta — *"se existir, imagem nova aprovada torna o vídeo da cena desatualizado e propaga às continuações abaixo; se não existir, escreva isso"* — e ela virou a **D7**, a única que ainda espera resposta.

**O que isso confirma sobre a regra 9, e é o motivo de estar no diário:** as três correções **não são sobre o Ciclo 3**. São sobre o formato. Um plano na cabeça de alguém não se confere contra nada — e as quatro teriam sido descobertas com o código escrito, que é quando corrigir custa o código. É a segunda vez que a regra se paga no mesmo lugar: em 17/08 ela achou o ▸ lido como expansor, hoje achou um selo que mentiria.

---

### 28/08/2026 — D4: a cena de continuação não ganha imagem — emenda do item **b** de 15/08

**A decisão do Jorge, com o critério dele:** *uma imagem só vale 75 ⚡ se entrar no vídeo — e no Kling 2.1 standard, que recebe **um** `image_url`, a imagem de uma cena de continuação não entra.* O primeiro quadro dela é o último quadro do clipe anterior, pelo elo do Ciclo 1.

Eu havia recomendado o contrário — gerar a imagem assim mesmo, com a tela declarando que o vídeo começa em outro lugar. O argumento que perdeu era de completude (a folha montada, o que aprovar); o que ganhou é de dinheiro e de honestidade ao mesmo tempo: **uma coluna que mostra um "primeiro quadro" que não vai acontecer é uma tela mentindo, e cobrando 75 ⚡ para mentir.**

Como fica: antes do vídeo a coluna diz **"continua da cena N"**, sem miniatura e sem custo; depois, mostra **o quadro derivado do elo**, que é o primeiro quadro de verdade. A aprovação é **herdada** da cena que ela emenda — não há segunda imagem para julgar. E o portão de vídeo conta **aprovadas + as continuações delas**, que é por que ele diz *"Animar as 4 aprovadas + 2 emendas"* em vez de um número só.

**A emenda que isto faz, dita em voz alta.** A visão da frente de 15/08, item **b**, fixou que *"a espinha é uma imagem por cena"*. **Continua valendo para as cenas de corte.** Para as de continuação a espinha é o **quadro do elo** — que é uma imagem por cena também, só que **derivada e grátis** em vez de gerada e paga. A frase antiga não foi apagada nem contornada: foi emendada, com data e motivo, porque uma visão que se corrige em silêncio deixa de servir de visão.

**A condição de reversão, escrita pelo Jorge e já resolvida no mesmo dia:** *"se a Fase 0 fizer a continuação partir da própria imagem, D4 volta como escrito"*. A Fase 0 mediu e não fez. **A condição continua escrita** porque no dia em que entrar no catálogo um modelo de vídeo multi-referência ela volta a valer — e aí a decisão já está tomada, com o gatilho nomeado.

**Efeito na régua, no mesmo dia:** ela caiu de 54 para **50** — entrada própria abaixo.

---

### 28/08/2026 — A régua se corrigiu junto com a D4, e o número errado era meu de novo

A primeira versão do plano contou **12 gestos** de imagem no caminho de hoje — uma imagem por cena, seis cenas — e, três parágrafos abaixo, animou as duas continuações **pelo elo**. Ou seja: **pagava por seis imagens e usava quatro**, dentro da mesma tabela.

A D4 tornou a incoerência explícita, e a régua se corrigiu junto: o caminho de hoje que produz **o mesmo resultado** gera 4 imagens, não 6. **50 → 9**, e não 54 → 9. Por fase: a Fase 2 remove 6 (e não 10), a Fase 3 continua removendo 35, e a conta fecha exata.

**A correção ficou escrita no plano, não trocada em silêncio** — um número aceito que muda sem dizer por quê é pior que um número errado, porque quem já o citou continua citando. É a terceira vez que este diário registra um número meu corrigido por conferência, depois do `max()` sobre colunas nulas (27/08) e dos −15 Sparks que eram o preço do produto errado (27/08). A regra da casa segue valendo contra mim com a mesma força: **número citado de cabeça é hipótese, venha de quem vier.**

---

### 28/08/2026 — Fase 0 · o elo baixa a **cauda**, não o vídeo — e não é a doença do Egress

A Fase 0 existia para responder, com número, se a extração do último quadro em lote repetiria o problema que o mini-ciclo de Egress acabou de consertar. Custou uma sessão, **zero Spark** e **nenhuma escrita no banco**.

**O achado principal não era nenhuma das quatro perguntas: a extração não baixa o vídeo inteiro.** O `seek` para `duration` faz o navegador pedir um **range da cauda**, e o `edge_logs` mostra exatamente isso:

| arquivo | `Range` pedido | bytes servidos | % do arquivo |
|---|---|---:|---:|
| 4.512.248 bytes | `bytes=2819825-4512247` | **1.692.423** | 37,5% |
| 4.090.828 bytes | `bytes=2785280-4090827` | **1.305.548** | 31,9% |

**~1,5 MB por elo frio.** Uma cadeia de 3 continuações ≈ **4,5 MB**, e **uma vez na vida** — `findDerivedFrame`, o passo zero do Ciclo 1, impede a segunda. Contra a doença do Egress (~44 MB **por visita**, ~193 visitas, ~8,5 GB), não é a mesma classe de custo.

**E o tempo tem um contraste que decide sozinho.** A cadeia de três elos levou **1.531 ms** (segunda rodada: 1.501 ms). Um clipe do Kling levou **66 s, 72 s e 91 s** nas três gerações pagas do Ciclo 1. **O elo é ~0,6% do tempo da cadeia** — quem manda no relógio é a geração, não a extração. O portão pré-registrado (*"se a cadeia sair cara ou lenta, a alternativa volta como decisão"*) **não disparou**, e o elo fica como está.

**A segunda extração custa zero**, provado pelo instrumento certo: a segunda rodada das mesmas três extrações produziu **0 linhas** de Storage no `edge_logs`. É a lição da Fase 3 do Egress pela quarta vez — *do lado do cliente não existe instrumento que confirme cache*, então a prova é **a requisição que não acontece**, lida no servidor.

**Uma quarta armadilha de instrumento, registrada porque quase virou achado.** Na carga da galeria as requisições vêm com `Range: bytes=0-` e `content_length` igual ao **arquivo inteiro** — 12.221.203 bytes somados. Isso é a **oferta do servidor, não o consumo do navegador**: `preload="metadata"` pede, recebe o `moov` (~5,6 kB) e cancela. Ler `content_length` como egress inflaria o número em ~2.000×. Depois do `transferSize` que dizia zero, do `metadata()` do sharp que ignorava o EXIF e do `503` que era abort, a regra já não é novidade e continua cobrando: **um número que vem de uma API não é um fato até alguém conferir se aquela API podia responder aquela pergunta naquele contexto.**

**O que ficou sem prova, dito em vez de contado: a aba escondida (0.3).** Duas tentativas, as duas confundidas. Na primeira a aba **começou escondida e terminou visível** — o sucesso não é atribuível. Na segunda, com amostragem de 1 em 1 segundo, ela **nunca ficou escondida**: 12 amostras, todas `visible`. É a mesma limitação de 15/08 — **a extensão ativa a aba para executar qualquer script** —, e é a segunda vez que ela impede exatamente esta medição.

O que a primeira tentativa mostra assim mesmo, e é sinal real: com a aba escondida, `loadedmetadata` levou **1.467 ms** contra **8–13 ms** visível — **110× a 180× mais lento**, mesmo arquivo, mesmo cache. Aponta na direção da medição de 15/08 sem substituí-la. E o desenho não depende de resolver isto: o `diagnose()` de `last-frame.ts` pergunta a visibilidade **antes** do erro, então a cadeia **pausa com causa nomeada** em vez de girar.

**Zero Spark, e a prova não é a igualdade dos números — é a data da última linha.** `generations` 64, `ledger_transactions` 49, `assets` 58, derivados 1, saldo 6.550 ⚡; e a linha mais recente das três tabelas é de **28/08 às 00:24:20 UTC**, a geração paga do fechamento da Fase 3 do Egress. Nada foi escrito hoje. A extração da fase nunca chamou `registerDerivedFrame`: os PNGs foram lidos em memória e descartados.

**Nota de ambiente que vale mais que a fase:** a `localhost:3000` **recusou execução de JS** pela extensão. A permissão é por origem e porta faz parte da origem — a medição rodou em `localhost:5599`, exatamente como a memória do projeto já mandava. Confirmado pela falha, e não descoberto por ela: o custo foi uma chamada.

---

### 28/08/2026 — URL assinada nunca sai do scratchpad

**Regra do Jorge, na conferência.** O `.gitignore` já cobre o scratchpad, mas o repositório é **público** e a URL assinada do Storage carrega **token na query string**. Todo arquivo de evidência guarda **caminho truncado e bytes**, nunca a URL — e evidência **nunca** vai para `docs/`.

Vale como regra permanente e não como cuidado desta fase: a Fase 0 foi a primeira a produzir evidência a partir de URLs assinadas de vídeo, e a próxima que fizer isso não deveria precisar redescobrir o porquê. Fica registrada na §11 do plano do ciclo, ao lado do endereço fixo da evidência.

---

### 28/08/2026 — D7: o ↻ existe em todo estágio, e a cadeia do desatualizado sai da forma do dado

**Fechada pelo Jorge na recomendação.** Uma cena nunca fica trancada: o ↻ existe depois de aprovada e depois do vídeo, e **cada repetição é uma geração normal** — mesmo Route Handler, mesmo preço de catálogo, mesma linha de extrato. As duas razões: a recusa de política **não é determinística** (medido em 26/08), e a doutrina do Ciclo 1 vale aqui inteira — *"a Cena 04 ficou errada; ele volta para a cena 04, não para o roteiro"*.

**A consequência, que é a metade que faltava:** aprovar uma imagem nova numa cena que já tem vídeo torna aquele vídeo **desatualizado**, e as continuações abaixo dela também.

**E a propagação não é escrita em lugar nenhum — ela sai da forma do dado.** O vídeo guarda `generations.params.source_asset_id`: a imagem de que partiu. O vídeo está desatualizado quando esse id não é o `imagem_aprovada_asset_id` de agora. Para a continuação, **o quadro derivado carrega o clipe de origem** em `assets.derived_from_asset_id` — então trocar o clipe anterior troca o quadro, e a comparação da cena de baixo falha por conta própria. **Zero coluna nova, zero marcação a manter, zero código de propagação.**

É o `derived_from_asset_id` de 15/08 sendo cobrado três ciclos depois, e vale registrar o que essa coluna já pagou desde então: ela identificou o quadro na galeria sem inventar um valor de enum, ela deu o selo "quadro de vídeo" no seletor, e agora ela é a cadeia. **Uma coluna que responde "de onde vieram os pixels" continua rendendo porque a pergunta é estrutural, não circunstancial.**

Três coisas que a regra deliberadamente não faz: **não apaga** (o vídeo antigo foi pago e continua no acervo, na galeria e no extrato), **não regera sozinha** (o portão passa a oferecer *"reanimar N cenas"* com o custo, e quem clica é uma pessoa) e **não bloqueia** — desatualizado é selo informativo, exatamente como o da ficha na Q3.

**A alternativa registrada e recusada:** o ↻ não existir depois do vídeo. Seria mais simples — nenhuma cadeia, nenhum selo novo — e compraria a simplicidade cobrando de quem menos pode pagar: quem descobre na cena 4 que a 2 ficou errada teria de desmontar o lote.

---

### 28/08/2026 — A 0.3 fica aberta com nome, e o desenho assume o pior caso

**Duas decisões numa, e a segunda é a que importa.**

A primeira é de honestidade de status: a pergunta 0.3 — *a aba escondida trava o elo?* — **não foi medida**, e fica escrita como **aberta**, não como inconclusiva de rodapé. Duas tentativas, as duas confundidas pelo instrumento; é a segunda vez que a mesma limitação impede exatamente esta medição (a primeira foi em 15/08, com a frase `hidden_tab` que nunca apareceu na tela). *Uma pergunta sem resposta e uma respondida não podem ter a mesma aparência*, pela mesma razão que uma etapa esperando prova não pode parecer fechada.

A segunda é de desenho, e é do Jorge: **a cadeia de continuações é construída para o pior caso.** Se a aba não estiver à frente quando o elo precisar de um quadro, ela para com a causa nomeada e a tela diz **"aguardando a aba voltar"** — nunca gira, nunca falha em silêncio, e retoma sozinha.

**Por que isso deixa a pergunta poder ficar aberta sem parar o ciclo:** se a medição da Fase 3 mostrar que o navegador aguenta, o produto já estava certo; se mostrar que trava, o produto já estava certo também. **Desenhar para o pior caso transforma uma incerteza em custo zero** — e é o oposto de esperar a resposta para decidir.

**E a 0.3 ganhou instrumento, dono e data:** ela fecha na **metade do dono da Fase 3**, com uma **troca deliberada de aba por 30 segundos no meio da cadeia**. A extensão que me dirige ativa a aba para executar qualquer script, então o estado é um que eu não consigo produzir — **a mão do Jorge produz**. É a divisão de sempre (*há metades que nenhuma consulta responde*), aplicada desta vez não a um julgamento estético, mas a uma **condição de máquina que o meu instrumento não alcança**.

---

### 28/08/2026 — Fase 1 · a aprovação não some em silêncio: NO ACTION, e não RESTRICT

**Achado do Jorge na conferência pós-aplicação**, e ele começa com uma pergunta de uma linha: *qual é o `on delete` de `imagem_aprovada_asset_id`?*

Estava `SET NULL`, e eu tinha escolhido pelo precedente errado. Peguei `entities.cover_asset_id` — mas **capa é cosmético**: perder uma capa custa uma miniatura. Isto é **decisão**. Com SET NULL, apagar o asset apagaria a aprovação **sem deixar rastro**: a cena voltaria a ler como "não aprovada", indistinguível de uma que nunca foi aprovada, e a pessoa descobriria no portão de vídeo — *"Animar as 3"* onde ontem eram 4. O precedente certo estava do lado, e já no banco: `entity_images_reject_canonical_delete`, a trava que recusa apagar imagem citada por versão congelada. **Uma imagem aprovada é exatamente isso: uma imagem citada por uma decisão.**

**E a preferência dele — `restrict` — também não era o conserto, por um motivo mecânico que vale registrar porque decide sozinho:**

| | quando a checagem roda |
|---|---|
| `RESTRICT` | **imediatamente**, e não pode ser adiada |
| `NO ACTION` | no **fim do statement** |

Na cascata de exclusão de conta, `assets` e `storyboard_scenes` são apagadas pelo **mesmo** `delete from auth.users` — as duas penduradas em `user_id` com CASCADE — e a cena aponta para o asset. **A ordem em que o Postgres processa as duas cascatas não é definida.** Com RESTRICT, se `assets` sair primeiro, a checagem dispara com a cena ainda de pé e a exclusão de conta **aborta**. Com NO ACTION ela espera o fim do statement, quando as duas já sumiram, e passa.

É a armadilha de 07/08/2026 (*"sem essa exceção, apagar uma conta se tornaria impossível"*) com uma crueldade a mais: **dependente de ordem, ela passaria no teste e falharia em produção.**

**E a cascata não ficou em teoria — virou trava**, por exigência do dono: as travas executadas passaram a exercitar os dois lados, o delete normal que **tem** de reprovar e a cascata do diamante que **tem** de passar com as duas linhas sumindo juntas. *"A cascata não passa por teoria — passa por trava."*

O backlog *"apagar asset com auditoria de referências"* herda um banco que **já recusa**: no dia em que essa porta for construída, ela esbarra na constraint e tem de decidir o que fazer com a aprovação, em vez de descobrir em produção que apagou uma decisão sem avisar.

---

### 28/08/2026 — O parser prova sintaxe, não tipo — e o ponto cego agora tem nome

**A primeira rodada das travas morreu antes do primeiro veredito**, no SQL Editor do Jorge:

```
ERROR: 42883: function max(uuid) does not exist
CONTEXT: PL/pgSQL function inline_code_block line 182
```

Minutos antes, o verificador de sintaxe — o parser real do Postgres, `libpg-query`, o mesmo que a casa usa desde 15/08 — tinha dito *"travas: 6 statements, OK"*. **Ele estava certo e mentia do mesmo jeito**, que é a terceira vez que esta frase aparece neste diário (o `SUBSCRIBED` do canal mudo, o `transferSize` em zero, e agora este).

**A causa é do instrumento, não do script.** O corpo de uma função PL/pgSQL — tudo entre `$$` e `$$` — é uma **string opaca** para o parser: nada lá dentro tem função resolvida até a **execução**. `max(uuid)` é sintaticamente impecável e semanticamente inexistente.

**O ponto cego foi nomeado em vez de anotado**, e é a parte que sobrevive a esta fase. A sabotagem do verificador ganhou uma seção nova (`1b`) com três casos desta classe — `max(uuid)`, coluna inexistente e função inexistente, todos dentro de um `DO` — e eles **têm de PASSAR**. A passagem deles **é** a demonstração do limite, e o dia em que um reprovar é notícia. É a mesma disciplina da sabotagem original invertida: lá o verificador prova que sabe reprovar; aqui ele prova que sabe **até onde** consegue olhar.

**O segundo instrumento, o que de fato decide esta classe:** perguntar ao **catálogo** se a assinatura existe — `to_regprocedure('pg_catalog.max(uuid)')`, nulo quando não existe, read-only, uma linha. É a lição de 27/08 pela quinta vez: *quando a pergunta é sobre o servidor, o instrumento é o servidor* — só que aqui a pergunta não era sobre dado, era sobre **vocabulário**.

**E a passada de tipos se pagou no mesmo minuto em que foi feita.** O conserto óbvio seria trocar `max` por `min`. O catálogo respondeu que **`min(uuid)` também não existe** — o conserto óbvio teria falhado na mesma linha, com a mesma mensagem, custando uma segunda ida e volta do dono. **Uma correção conferida contra o catálogo é diferente de uma correção plausível**, e a diferença aqui foi exatamente uma rodada.

O conserto final não usa agregado nenhum: o `where id =` garante no máximo uma linha, então não há o que agregar.

**A regra que fica, e ela é sobre custo:** *cada rodada falha custa uma ida e volta do dono*. Um script que só uma pessoa pode executar não pode ser entregue com uma classe inteira de erro sem varredura — e a varredura tem de ser **do tipo que o instrumento anterior não faz**. Antes de devolver qualquer script de banco: toda chamada dos blocos `DO` conferida contra `pg_proc`, toda aridade de `insert` contada, todo `%` do `raise` casado com seus argumentos.

**O que a falha não custou:** um byte. `generations` 64, ledger 49, assets 58, fichas 13, saldo 6.550, zero usuários descartáveis, zero temp tables vivas — o erro derrubou a transação inteira antes do primeiro INSERT de veredito, que é precisamente o que o `BEGIN … ROLLBACK` existe para garantir. **O instrumento falhou e o desenho segurou.**

---

### 28/08/2026 — Fase 1 · as travas recusaram 14/14, e a prova reexecutável entrou no repositório

**O placar, contra o estado final com as duas migrations aplicadas: 14 OK, 0 falha, 0 não exercitado.** O zero da terceira coluna é o que vale ser lido devagar: os dois casos que dependiam de um segundo usuário em `auth.users` — o cruzamento entre donos — **foram exercitados**, e não ficaram como "caso conhecido, não visto". Não houve OK por ausência.

Três resultados que decidem coisas diferentes:

**O extrato nomeia a cena** — `Imagem da cena 1 · «Alisando o Cabelo com Prancha»`. É o requisito 1 do ciclo virando uma linha de banco, composta no servidor a partir do dado: o navegador aponta uma linha e nunca escreve um nome.

**E o caminho de hoje não mudou** — o controle negativo, que vale tanto quanto o de cima. A mesma função, sem cena, continua dizendo `Imagem no canvas`, palavra por palavra. **Uma migration que nomeasse a cena e quebrasse o extrato antigo teria passado no teste 9 e reprovado no 10** — e é por isso que o 10 existe.

**A cascata do diamante passou, e ela é a que justifica NO ACTION.** Um usuário com asset e cena aprovada apontando para ele; `delete from auth.users`; as duas linhas sumiram **juntas** (0 e 0). Com RESTRICT isso poderia abortar conforme a ordem em que o Postgres processa as duas cascatas — ordem que não é definida, e que **passaria no teste e falharia em produção**. Deixou de ser argumento e virou trava, por exigência do dono: *"a cascata não passa por teoria — passa por trava."*

**E um achado de instrumento que muda o próximo script:** o relatório chegou pela **exceção**, e a tabela do `select` não apareceu. As duas formas estavam no arquivo de propósito; agora se sabe qual é a prova e qual é o cinto. **Num SQL Editor que mostra o último resultado, só a exceção-relatório é confiável** — o que confirma, por medição e não por doutrina, a escolha de 07/08/2026: *a exceção é o relatório e é também o que desfaz os dados de teste*.

#### Evidência e prova reexecutável são coisas diferentes, e agora moram em lugares diferentes

**Decisão nova, e o Jorge a formulou como pergunta:** o script das travas devia entrar em caminho rastreado?

Entrou — em **`supabase/travas/`** —, e o critério é o que separa as duas coisas:

| | responde | onde mora |
|---|---|---|
| **evidência** | *"isto funcionou naquele dia?"* — e depois do dia não responde mais nada | `scratchpad/evidencias/` |
| **prova reexecutável** | *"isto **ainda** recusa?"* — pergunta que volta toda vez que alguém encostar na função | `supabase/travas/`, versionado |

Os harnesses de fase (o `fase4-ramos.ts` do Ciclo 2, o `fase1-parse-check.mjs`) são do primeiro tipo e continuam no scratchpad. Este é do segundo: as migrations que ele guarda estão versionadas, e **ele fora do repositório seria a constraint sem o teste que prova que ela fecha**. Não carrega segredo nem URL assinada, e não nomeia dado de ninguém — pega o primeiro projeto, a primeira cena e o primeiro asset que encontrar.

**`supabase/travas/` e não `supabase/tests/`**, de propósito: o segundo implicaria que `supabase test db` o executa, e não executa. Ele roda à mão, e o nome diz isso.

**E o arquivo rastreado é, byte a byte no que executa, o que produziu o 14/14:** o cabeçalho ganhou o aviso de rodar o arquivo inteiro e a explicação de por que ele está no repositório, e **as 345 linhas executáveis são idênticas** às da rodada — conferido pelo mesmo método que provou os ramos intactos da `record_generation`. Comentário não roda; e um artefato de prova que divergisse da rodada que o validou seria pior que nenhum.

---

### 28/08/2026 — Fase 1 fechada · a fundação, e a medição corrigindo a conta

O node existe, o fio liga, o trilho espelha e a ficha não nasce mais morta. **Nenhum botão que gaste** — os portões são das Fases 2 e 3, e no lugar deles a Máquina **diz** o que ainda não faz.

**O companheiro da D5, em quatro camadas.** A duração deixou de ser constante de arquivo e virou resposta do catálogo: a receita escreve a lista, o schema que viaja restringe por **`enum`**, o Zod recusa nomeando cena e lista, e `ai_model_video_prices` é quem define. A camada que importa é a segunda — *`minimum/maximum` deixa o modelo escrever 8 segundos e nos obriga a recusar **depois de pagar**; um `enum` faz o structured output não conseguir produzir outra coisa*. É a regra de 13/08 uma camada acima: não se **pede** o que não se sabe cobrar. E o caso vazio não recusa a geração — catálogo de vídeo desligado não pode impedir alguém de **escrever** uma história.

**O formato da D3 nasceu aqui**, ainda sem consumidor: `prompt_compiled.structure.storyboard = { ordem, diretiva_pt, instrucao_pt }`. Separados exatamente pelo defeito que a conferência pegou — colados, um ↻ com instrução acenderia "desatualizada" sem a ficha ter mudado.

**Uma coisa que só o `npm run build` pegou, e vale como regra:** um módulo `"use server"` **só pode exportar funções async**. As duas funções puras da derivação de estado quebrariam o build, e nem `tsc` nem ESLint enxergam essa regra — ela é do compilador. Foi a segunda vez no mesmo dia que um verificador disse OK sobre uma coisa que não sabia olhar (a primeira foi o parser e o `max(uuid)`). O acidente saiu bom: a derivação foi para um arquivo sem banco, e passou a se provar por **tabela-verdade** em vez de exigir tela.

**A prova, nas duas metades.** Estrutural: 20/20 na D5, 30/30 no store — inclusive a que mais importa, *aprovada + repetição falhou → continua aprovada*, porque uma imagem boa não se desaprova porque a tentativa seguinte deu errado. Ao vivo, zero Spark: 24 nodes / 18 arestas → 25 / 19 → de volta a 24 / 18; o trilho espelhando as 6 fichas reais com 4 cortes e 2 emendas; a chave `checked = false` ao nascer; e o segundo fio no mesmo roteiro **sem criar aresta nenhuma** (19 antes, 19 depois), com a frase na tela.

**O veredito do dono, que nenhuma consulta dá:** *"olhei e entendi sem explicação"*.

---

### 28/08/2026 — A régua se corrigiu de novo, e desta vez foi a medição em cima da conta

A Fase 4 valia **−2** no plano. Medida na tela, vale **−3**.

A conta original tinha três gestos de montagem — *clicar na prateleira · arrastar · ligar o fio* — e a tela mostrou um quarto que nenhuma conta previa e que é **obrigatório**: **enquadrar**. O node de Roteiro estava em `y = 1162` num viewport de 675 px, e as duas pontas do fio **não cabem na tela juntas**: sem um `fitView` ou um zoom, o arraste não tem como começar e terminar.

**A diferença entre as duas correções da régua deste ciclo vale ser dita.** A primeira (54 → 50) foi uma **incoerência interna** — eu pagava seis imagens e usava quatro dentro da mesma tabela, e bastava reler para ver. Esta não: a conta estava internamente consistente e **errada assim mesmo**, porque contava gestos que se pensam e não gestos que se fazem. **Enquadrar não aparece em nenhuma lista de passos que alguém escreve de cabeça** — só aparece quando as duas pontas estão a 500 px uma da outra e a tela tem 675.

O total de 9 não muda: o caminho de 9 já pressupõe o template. O que muda é **quanto a Fase 4 vale**, e ela vale mais do que estava escrito. Fica como método: **régua se escreve por conta e se fecha por medição** — a conta diz onde procurar, a tela diz quanto é.

---

### 28/08/2026 — Requisito da Fase 2: o portão só é um gesto com default de verdade

Achado na mesma medição, e registrado como **requisito** e não como cuidado.

A régua conta o passo 7 como **um** gesto: *"Gerar as 4 imagens"*, com o total `4 × 75 = 300 ⚡` já na tela. Para o total existir **antes** do clique, a Máquina precisa já saber modelo e qualidade — então os dois **nascem com o default do catálogo**, como o bloco Gerar Imagem já faz (`models.find(isDefault) ?? models[0]`), e o seletor existe para quem quiser trocar, nunca para quem precisa começar.

**Um seletor vazio custa +2 na régua, e são dois gestos que a Fase 4 não recupera:** ela remove *montagem*, e escolher modelo não é montagem. O ciclo entregaria `50 → 11` acreditando ter entregado `50 → 9`.

É também o motivo de os dois **não** existirem na Fase 1: um seletor que configura coisa nenhuma é a promessa vazia de um botão morto com outra roupa.

---

### 28/08/2026 — Lição de ambiente: a permissão da extensão morre com o grupo de abas

A Fase 0 mediu em `localhost:5599` sem nenhum problema. Horas depois, a Fase 1 foi **bloqueada na mesma origem** — com a assinatura já registrada em 18/08: a aba é navegada e **volta sozinha para `chrome://newtab/`**.

A causa não era o app nem a porta: era o **grupo de abas**. Eu fechei as abas no fim da Fase 0 — que é higiene, e continua sendo — e a permissão foi junto. O grupo novo nasceu sem ela.

**A consequência para a regra que já existia:** *uso de navegador se anuncia antes* passa a incluir **pedir a permissão, não só a aba**. Anunciar quatro condições e conseguir três é gastar a rodada do mesmo jeito — e foi exatamente o que aconteceu: o Jorge respondeu "navegador pronto" de boa-fé, e as três primeiras tentativas falharam.

**E o instrumento que separa os dois casos em um segundo é o `curl`:** se o app responde (307 do proxy, no caso), o problema é permissão e não código. Sem ele eu teria ido procurar defeito no que acabara de escrever — que é a mesma armadilha do bloco invisível de 18/08, quando o culpado era a aba em background e eu já estava lendo o bundle do React Flow. **Medir antes de consertar, de novo, e desta vez a medida foi uma linha de terminal.**

---

### 28/08/2026 — 📌 Backlog · Passe de UI/UX: o glifo ⇥ tem contraste fraco

Achado na validação ao vivo da Fase 1, **pelo print** — que é exatamente o caso em que a regra do fundador manda arquivar um: a afirmação é inerentemente visual e nenhum número a carrega.

O ⇥ (continuação) renderiza **sem a barra** na fonte da interface e sai parecido com uma seta simples, o que enfraquece a distinção de relance contra o ✂ (corte). **Não é ambiguidade** — a coluna diz "Continua da cena N" em texto logo abaixo, e o dono confirmou que entendeu sem explicação —, é **contraste**.

Contraste é assunto do Passe de UI/UX, como o ▶ discreto da miniatura de vídeo registrado em 13/08. Fica anotado em vez de consertado agora, pela razão de sempre: um ajuste visual no meio de uma fase de fundação é escopo entrando pela porta dos fundos.

---

### 28/08/2026 — 📌 Backlog · três arestas órfãs no grafo salvo

Notado ao conferir a limpeza da Máquina de teste, e **anterior a este ciclo**: o `workflows.graph` guarda **21 arestas** enquanto a tela desenha **18**. As três da diferença apontam para `node_id` que não existem mais — sobras de nodes removidos em alguma sessão passada.

São **inertes**: o React Flow não as desenha, o Zod as aceita, e a limpeza de órfãs do `onNodesChange` só roda quando um node é removido na mesma sessão. Nenhuma delas é minha — os ids não são de nada que este ciclo criou.

Registrado por honestidade de leitura: quem for contar arestas no grafo salvo daqui em diante vai encontrar três a mais do que a tela mostra, e é melhor saber por quê do que descobrir procurando um bug. Uma faxina é barata e não é deste ciclo.

---

### 28/08/2026 — Fase 2 · o lote com portão, e a recusa que não era do texto

O portão soma **pelo catálogo**, conta **só o que vai gerar** e recusa **o lote inteiro** quando o saldo não cobre. Três requisitos que o Jorge fixou antes de autorizar o gasto, e os três provados nos dois sentidos: as mesmas 6 cenas dão 200, 300 e 440 ⚡ conforme a linha de preço — três totais diferentes é o que prova que o preço é parâmetro e não constante.

**O total conta 4, não 6**, e essa é a diferença que sustenta o gesto único: as duas cenas de continuação não geram imagem (D4), e uma tela que pedisse 450 para gastar 300 ensinaria a não confiar no número que ela mesma anuncia. O que já tem imagem também não volta — clicar de novo depois de uma falha parcial cobra **só o que faltou**.

E a recusa por saldo é **de tipo, não de disciplina**: o veredito negativo não carrega `quantas`. Não existe como a tela oferecer "gere 3 das 4", porque a forma do dado não permite. Testado com o teto forçado que o Jorge pediu — saldo de 225 contra um lote de 300 recusa dizendo **faltam 75**, em vez de gerar três e parar.

---

### 28/08/2026 — O lote pago: a recusa não era do texto, e o md5 prova

Dez tentativas, quatro imagens, **300 ⚡**. Extrato com quatro linhas nomeando as quatro cenas de corte, nenhuma emenda, nenhuma órfã, `wallets` = `sum(ledger)` = 6.250. As seis recusas custaram **zero** e não escreveram no livro.

**A hipótese do dono era cota** — o padrão sugeria: 4 de 4 recusadas no primeiro bloco, individuais passando. Os dados derrubaram, e é o tipo de queda que vale registrar porque foi o **dado que decidiu**, não o argumento:

| evidência | o que ela diz |
|---|---|
| texto cru | zero ocorrências de `429`, `quota`, `rate limit`, `resource exhausted`. Todas as seis são bloqueio de conteúdo, em duas caras |
| **duração** | as recusas levaram **8,2 a 20,1 s**. Cota nega a ENTRADA, e nega rápido — admissão negada não custa vinte segundos de inferência |
| **md5** | o `prompt_user_pt` é **byte a byte idêntico** entre a falha e o sucesso nas quatro cenas, e `instrucao_pt` é null nas dez |
| metade passou | 2 de 4 entraram no segundo bloco. Cota não deixa metade passar |

**A cara silenciosa do filtro** é a que mais ensina: `status=completed` sem imagem, sem erro, sem razão. É a forma documentada de um bloqueio nesta API, e o adaptador já a tratava como recusa desde 09/08 — o comentário estava lá, escrito antes de alguém precisar dele.

**É a medição de 26/08 com n=4 em vez de n=1.** Lá o mesmo prompt foi recusado e aceito com 27 segundos de diferença, e a conclusão foi *"o filtro não é função determinística do prompt"*. Aqui, quatro cenas, texto idêntico conferido por md5, e todas passaram na tentativa seguinte.

**E o custo do rótulo errado ficou medido:** a tela dizia "recusada" para tudo, e o dono **reescreveu prompt à toa** — porque "recusada" soa como *"o que você escreveu não passou"*. Não havia o que reescrever.

---

### 28/08/2026 — O rótulo em cinco classes: um balde não é um rótulo

"Recusada" cobria filtro, cota, timeout e saldo no mesmo balde. Agora são cinco classes, cada uma com **selo, frase e gesto** — e a do filtro diz, em voz alta, **"Repita — e não mexa no texto."**

O preço de não ter feito isso antes não foi confusão: foi **trabalho inútil de quem confiou na frase**. Um rótulo que não distingue o que fazer é a tela desistindo de explicar e passando a conta para quem lê.

**A ordem das classes é decisão, e não arrumação:** cota é conferida **antes** de filtro. Um texto que traga as duas palavras vira cota, porque o gesto dela é *esperar* — e classificar cota como filtro mandaria repetir contra uma porta fechada, que é o oposto do conserto.

**E o gesto escala com a contagem** *(refinamento pedido pelo Jorge, e o dado já existia)*: a primeira recusa do mesmo texto pede *repita*; a **terceira** pede *reescreva*. O corte em três tem origem no lote real — duas cenas foram recusadas **duas vezes** e aceitas na terceira. Cortar em dois mandaria reescrever justamente o texto que ia passar. A contagem é do **mesmo texto**, não da mesma cena: um ↻ com instrução é outro pedido, e ela recomeça.

---

### 28/08/2026 — O `\b` virou backspace, e é o `b-locked` duas vezes no mesmo dia

Ao escrever os marcadores do classificador — com um comentário logo acima explicando que a fronteira de palavra existe **por causa do `b-locked` de 13/08** — meu próprio escape transformou os **21 `\b` em caractere backspace** (`\x08`). As regexes ficaram procurando um caractere de controle no lugar de uma fronteira.

Não foi pego por typecheck, nem por lint, nem por leitura: foi pego **olhando os bytes crus** com `repr()`. É a quinta ocorrência da mesma família neste diário — `"reference image image 1"`, os dois NUL, o `b-locked`, o `toGridItem` — e a primeira em que o defeito nasce **dentro do conserto do defeito**.

A lição não é "tomar cuidado com escape". É de instrumento: **quando o valor certo e o errado têm a mesma aparência no editor, só olhar os bytes separa os dois.** Um `\b` e um `\x08` são indistinguíveis num `grep` colorido.

O conserto veio com teste: o harness exercita as duas metades do par `b-locked` — `blocked` tem de virar filtro, `account locked` **não pode** virar filtro por causa dele.

---

### 28/08/2026 — 🔁 Correção: a permissão do Chrome NÃO morre com o grupo de abas

**Retificação de uma entrada minha do mesmo dia, e de uma linha que eu tinha posto no `CLAUDE.md`.**

Eu escrevi que a permissão da extensão morria ao fechar o grupo de abas, e que anunciar o navegador passava a incluir *pedir a permissão*. **Estava errado.** O Jorge não concedeu nada nas duas ocasiões — só esperou e mandou tentar de novo.

**O que de fato acontece:** o Turbopack compila sob demanda, a primeira requisição a `/studio` demora, a navegação da extensão desiste, a aba volta para `chrome://newtab/` e o `javascript_tool` responde *"Permission denied for JavaScript execution on this domain"* — **a mensagem errada para a causa certa**.

**Como eu errei:** funcionou depois que ele falou, então eu li *"ele concedeu"*. Era coincidência com a espera. E o erro é pior que um número errado porque **virou regra no arquivo lido em toda sessão**: mandaria pedir ao dono, toda vez, uma coisa que ele não precisa fazer.

**O controle, proposto por ele:** navegar, esperar `✓ Compiled /studio` no log do dev, e navegar de novo **sem ninguém fazer nada**.

**O que o controle mediu, e o que ele não mediu.** A tentativa passou **de primeira**, com `/studio` compilando em **3,6 s** — no mesmo grupo de abas que havia falhado horas antes, sem ninguém conceder coisa alguma. Isso **derruba definitivamente** a hipótese da permissão. Não prova a da compilação: com o cache do Turbopack quente, não consegui produzir uma compilação lenta de propósito. Fica assim escrito — **hipótese consistente, não confirmada** —, e o controle operacional vale de qualquer jeito: se falhar, esperar o log e repetir **antes** de pedir qualquer coisa a alguém.

---

### 28/08/2026 — 📌 Pergunta aberta: recusa × concorrência, com instrumento e gatilho

A taxa de recusa caiu com a concorrência **nesta amostra**: 4 de 4 com quatro em voo, 2 de 4 com quatro em voo, 0 de 2 uma a uma.

O **mecanismo** de cota está descartado (texto e duração). O que fica é a **correlação**, e n=10 não separa "o filtro é não-determinístico e isto é ruído" de "a concorrência aumenta a recusa".

**O instrumento, decidido agora para não depender de lembrança:** todo lote real grava quantas estavam em voo — o dado já existe em `generations.created_at` e a conta é a mesma que este diagnóstico usou (`hora do registro − duração = início`). **A decisão fica para n ≥ 30.**

**O teto continua 4, e nada muda sem medida.** Se a diferença aparecer, o teto vira **coluna de `ai_models`** — nunca constante no código, pela invariante 6, e pelo mesmo motivo que a duração de vídeo virou linha de preço.

---

### 28/08/2026 — 📌 A alavanca de segurança do Google existe e nunca foi olhada

Pergunta de leitura do Jorge, respondida sem gastar nada.

**O adaptador não manda nada.** `ai.interactions.create()` é chamado com `model`, `input` e `response_format`, e mais nada — **o limiar do provedor é o padrão dele**, e nunca foi uma escolha nossa.

**A alavanca existe:** o SDK aceita `safety_settings?: Array<SafetySetting_2>` na mesma chamada, com `threshold: Threshold` e `type: HarmCategory_2`, e o enum de limiar vai de `BLOCK_LOW_AND_ABOVE` a `BLOCK_NONE` e `OFF`.

**E há uma segunda coisa, que a leitura achou sem procurar:** a resposta desta superfície **não traz `safety_ratings` nem `prompt_feedback`** — só `status` e `errors` de diagnóstico. Ou seja, a cara silenciosa do bloqueio é silenciosa **na API**, não no nosso adaptador. Não estamos descartando um motivo que existe; motivo nenhum é entregue.

**Nada muda agora, e a ressalva importa:** não sabemos se o bloqueio que medimos é sequer governado por `safety_settings` — bloqueio de imagem pode vir de um filtro de saída próprio, e o *"blocked for unspecified reasons"* é indício de que não vem por categoria de dano. Mexer no limiar sem medir seria trocar um padrão que ninguém escolheu por outro que ninguém mediu. Fica como **decisão do dono, medida antes de adotar**.

---

### 28/08/2026 — "Aprovar as 0 imagens", e por que o irmão dele também estava quebrado

Achado olhando a tela: o botão desabilitado dizia **"Aprovar as 0 imagens"** — português que ninguém escreve, e justamente no estado mais comum, o do trilho recém-carregado. Um botão desabilitado ainda é lido.

Consertado para **"Nada para aprovar"**. E, ao **re-verificar o conserto**, o irmão apareceu: **"Gerar as 0 imagens"**, com o mesmo defeito, no mesmo card.

Fica a regra: **um defeito de contagem em texto quase nunca é único.** Quem escreveu o primeiro escreveu o segundo do mesmo jeito, na mesma tarde — e a re-verificação de um conserto é o momento mais barato de encontrar o par. Se eu tivesse commitado sem reabrir a tela, teria consertado metade e chamado de fase fechada.

---

### 28/08/2026 — 🔒 DECISÃO do Jorge: a alavanca de segurança se mede no próximo lote, com portão pré-registrado

Fecha a pergunta aberta da entrada anterior (*"a alavanca de segurança do Google existe e nunca foi olhada"*). **A decisão é do dono**, e vem inteira: com instrumento, com linha de base e com portão.

**Nada muda agora, e nada muda na Fase 3.** O adaptador continua chamando `ai.interactions.create()` sem `safety_settings` — o limiar segue sendo o padrão do provedor, que nunca foi escolha nossa. A Fase 3 é vídeo; mexer no limiar de imagem no meio dela misturaria duas medições numa só.

**O instrumento é o próximo lote real de imagens.** Ele roda com o limiar **um degrau abaixo do padrão**, e a taxa de recusa dele é comparada com a única linha de base que existe: **6 recusas em 10 tentativas**, medidas no lote pago de 28/08/2026 — com o md5 provando que o texto era byte a byte o mesmo entre a falha e o sucesso nas quatro cenas.

**O portão, escrito ANTES de a medida existir: se a recusa não cair, volta ao padrão.** O adaptador para de mandar `safety_settings` e o assunto fecha. Um portão redigido depois do número é um número escolhendo o próprio critério — e este projeto já tem a régua de 27/08 dizendo que o que decide é o dado, não a impressão que ele deixa.

**A ressalva da entrada anterior continua valendo, e é exatamente ela que a medida testa.** Não se sabe se o bloqueio medido é sequer governado por `safety_settings`: a cara silenciosa dele (`status=completed`, sem imagem, sem erro, sem razão) é indício de filtro de saída próprio, que limiar de categoria nenhum alcança. Se a recusa não cair, a leitura mais provável não é *"o limiar não ajuda"* — é *"o limiar não é a alavanca deste bloqueio"*. As duas levam ao mesmo gesto, e é por isso que o portão pode ser um só.

**Quando o produto abrir a outros, o limiar vira política de plataforma — nunca configuração.** Ele não desce para o painel do usuário nem para o node. Um limiar por conta seria cada usuário escolhendo o próprio risco de conteúdo em cima da **nossa** chave e do **nosso** contrato com o fornecedor. É decisão de casa, uma para todo mundo, e muda por decisão registrada — como esta.

> **Nota minha ao registrar, porque é um buraco na instrução e não no plano:** *"um degrau abaixo"* só vira instrução executável depois de **o degrau de cima ter nome**. O SDK expõe o enum (`BLOCK_LOW_AND_ABOVE` → `BLOCK_MEDIUM_AND_ABOVE` → `BLOCK_ONLY_HIGH` → `BLOCK_NONE`/`OFF`), mas **não expõe qual deles esta superfície usa quando ninguém manda nada**. Então o primeiro ato da medição é identificar o padrão; se ele não for identificável, o degrau aplicado é **`BLOCK_ONLY_HIGH`**, e o registro do lote diz qual foi. Um limiar aplicado sem nome não se compara com nada depois — seria repetir o erro que a régua de 27/08 fechou, com outra roupa.

---

### 28/08/2026 — Fase 3 · a cadeia de vídeo, e o portão que conta emendas à parte

O portão de imagem soma cenas independentes. O de vídeo soma uma **cadeia** — a 2 espera o clipe da 1, a 6 espera o da 5 —, e essa diferença muda o que precisa ser provado: uma tabela-verdade responde "quanto custa"; ela não responde "em que ordem".

Então a prova estrutural desta fase é uma **simulação**: o lote roda tick a tick, e a cada submissão o invariante é conferido no instante em que a cena parte. **73 verificações, zero falhas** — e o que elas dizem, em número:

| o que se mediu | o que saiu |
|---|---|
| o caso do dono, 6 cenas | **duas ondas: `[1,3,4,5]` e `[2,6]`** — os quatro cortes juntos, as duas emendas depois dos clipes de que dependem |
| o teto, com 10 cenas de corte | **3 ondas de 4+4+2**, pico de 4 em voo |
| o preço como parâmetro | 210 → 1.260 · 350 → 2.100 · 95 → 570, mesma cena |
| D5, uma cena de 8s no meio | fora do lote, e o total cai de 1.260 para **1.050** |
| saldo 1.000 contra lote de 1.260 | **recusa, dizendo "faltam 260"** — e a recusa é de tipo: o veredito negativo não carrega `quantas`, então não existe "anime 4 das 6" |
| a cena 5 falhando no meio | 1, 3 e 4 terminam inteiras; a **2 anima assim mesmo** (não depende da 5); a 6 não parte |

**A linha que o dono pediu para ler antes do clique sai do próprio núcleo puro**, e não de uma frase escrita na tela:

> «Animar as 6 · 4 aprovadas + 2 emendas · 6 × 210 = 1.260 ⚡ · Saldo 6.250»

---

### 28/08/2026 — O laço infinito que só a simulação acharia

A primeira versão passou em tudo o que era tabela-verdade e **falhou na corrida**: com a cena 5 recusada pelo provedor, o lote a devolvia ao plano no tick seguinte (a regra "falhou volta ao lote", que está certa), o motorista a submetia de novo, ela falhava de novo — e assim para sempre.

**O defeito não aparecia em lugar nenhum onde a casa costuma olhar.** Falha de vídeo não cobra, então o saldo ficava correto; o extrato ficava correto; a tela ficava correta. O que existiria seria uma aba batendo no fornecedor indefinidamente, e a descoberta viria dias depois, do lado deles.

**A distinção que conserta:** *"falhou volta ao lote"* é verdade para o **clique seguinte** — a recusa não é determinística e repetir é o gesto certo (medido em 26/08 e de novo em 28/08). O que não pode é repetir **sem ninguém pedir**. Então o plano passou a receber `jaTentadas`, o conjunto do que **este lote em curso** já despachou: com o portão parado ele é vazio e a cena volta a ser oferecida; com o lote rodando ela fica de fora.

**E a pergunta é "já tentei?", não "falhou?"** — de propósito. Uma submissão **recusada** (saldo que acabou na vez dela, provedor fora do ar) deixa a cena como `nenhum`, e perguntar pela falha do clipe a devolveria ao lote pela outra porta. O mesmo laço, com outro nome.

**A lição de método, que é o que fica:** uma tabela-verdade prova estados; ela não prova **trajetórias**. Onde há fila, cadeia ou retentativa, a prova precisa **rodar** — e precisa rodar com um teto de ticks, porque um laço infinito num harness é um harness que trava, não um harness que reprova.

---

### 28/08/2026 — A D7 tinha duas metades, e a segunda precisou de uma linha escrita

A decisão diz duas coisas que eu tinha lido como uma só:

1. *"a continuação acende **sozinha**"* — o quadro derivado carrega o clipe de origem em `assets.derived_from_asset_id`, então trocar o clipe de cima faz a comparação da cena de baixo falhar por conta própria. **É verdade, e é lindo: a cadeia sai da forma do dado.**
2. *"e as cenas ⇥ **abaixo dela**, até o primeiro corte"*.

**As duas só coincidem em cadeia de comprimento 1.** Numa cadeia 1→2→3, reanimar a 1 muda o quadro da 2 e **não** muda o da 3 — o quadro da 3 continua vindo do clipe da 2, que ainda é o mesmo. O mecanismo alcança a vizinha imediata, e para ali.

A decisão está certa no nível que importa: a 3 continua um trecho que ficou velho. Então a transitividade é **escrita**, numa passada que já ia em ordem, e para sozinha no primeiro corte porque só continuação herda. **A comparação de dado continua sendo a origem**; a herança é o alcance.

Fica registrado porque é o tipo de diferença que ninguém vê depois: o código faria a coisa certa e a decisão pareceria implementada ao pé da letra. Se a preferência for a outra — só a vizinha imediata acender, e as de baixo acenderem conforme forem refeitas —, **é uma linha para tirar**.

---

### 28/08/2026 — Reanimar não é botão novo: é o mesmo lote com uma cena a mais

A D7 pede um portão que ofereça *"reanimar N cenas por X ⚡"*. A saída óbvia seria um segundo caminho de submissão — e um segundo caminho seria uma segunda chance de a cadeia sair errada.

Em vez disso, `reanimando` é **um conjunto de ids que o plano aceita de volta apesar de já terem clipe**. Tudo o mais é o lote de sempre: mesmo portão, mesma soma, mesma cadeia, mesmo teto.

**E o dividendo apareceu numa armadilha que eu não tinha visto.** Ao reanimar 1, 2 e 3, a cena 2 tem um clipe pronto na cena de cima — o **velho**. A regra ingênua ("pode partir se a de cima tem clipe") a faria partir imediatamente, do quadro errado, produzindo uma emenda que **já nasce desatualizada** e custa 210 ⚡ para isso.

A regra certa não olha para o clipe que existe: olha para **quem vai produzir um neste lote**. Com ela, a 2 espera a 1 — e a mesma linha serve ao lote comum, onde a cena de cima também está no lote. Uma regra, dois casos, e o caso caro coberto por acidente de estar certo.

---

### 28/08/2026 — O elo saiu do bloco Gerar Vídeo, e a cláusula da 0.3 foi morar junto do decodificador

O elo — o último quadro de um clipe virando asset com linhagem — nasceu dentro de *"Continuar deste vídeo"*, no Ciclo 1. A Máquina precisa **do mesmo quadro**, e a saída óbvia (copiar os cinco passos) seria duas maneiras de derivá-lo, com a segunda envelhecendo calada no primeiro dia em que alguém consertasse só uma.

Ele virou `lib/assets/derive-frame.ts`. O que ficou no bloco foi o que é dele: pôr o par de nodes no canvas e levar a tela até eles.

**E a cláusula da 0.3 foi morar lá dentro**, e não em quem chama. A razão é que o **passo zero dispensa a aba**: um quadro que já foi extraído está no Storage, e ler uma linha do banco não passa por decodificador nenhum. Fosse a decisão tomada do lado de fora, quem chamasse precisaria saber dessa exceção — que é justamente a regra que a função existe para esconder de todo mundo.

Então `garantirQuadroDerivado` recebe `abaVisivel` e devolve `aba_escondida` como recusa nomeada. A tela diz **"Aguardando a aba voltar"**, a cadeia **para em vez de girar**, nada é cobrado pela espera, e o `visibilitychange` a retoma sozinha. **Desenhado para o pior caso** — é isso que permite a 0.3 seguir aberta sem parar o ciclo.

---

### 28/08/2026 — 🔴 O caminho de volta não existiu: 4 clipes pagos, 0 entregas, 4 reconciliações à mão

O primeiro lote de vídeo da Máquina produziu os quatro clipes e cobrou certo. **E nada disso veio pelo caminho automático.**

O log do dev, que é a prova, não tem espaço para interpretação:

| o que se procurou | quantas |
|---|---:|
| `POST /api/webhooks/fal` durante o lote | **0** |
| `POST /api/generations/video/reconcile` | **4** |
| qualquer requisição de fora entre a submissão e o fechamento | **0** |

E o relógio diz a mesma coisa por outro caminho. Os três vídeos do Ciclo 1, com o túnel funcionando, fecharam em **66, 72 e 93 segundos**. Estes quatro fecharam em **739, 910, 913 e 1100** — cada um no instante em que uma mão clicou "Verificar agora".

**A causa, e ela é minha.** Entreguei ao Jorge o endereço do túnel — `https://….trycloudflare.com` — e escrevi que *"a `FAL_WEBHOOK_URL` é essa raiz"*. A frase era ambígua e a leitura natural dela é a errada: a variável é o **endpoint**, `…/api/webhooks/fal`, e `buildWebhookUrl` só acrescenta `?g=`, nunca o caminho. A fal recebeu um endereço de retorno que não era o nosso e entregou em lugar nenhum.

**E o produto deixou passar, o que é o achado maior.** A trava de 13/08 nasceu exatamente para impedir este desfecho — *"sem endereço de retorno, o trabalho seria aceito, geraria, cobraria nós, e ninguém aqui jamais saberia"*. Ela conferia **presença**, e uma variável **presente e errada custa exatamente o mesmo que uma ausente** — com a diferença de que não avisa. O desfecho que a trava existia para impedir aconteceu **com a trava ligada**.

**O conserto: a trava passou a conferir forma.** `apontaParaOWebhook` compara o `pathname` com `/api/webhooks/fal` (constante compartilhada com a rota, para não haver duas grafias) e recusa com `webhook_url_invalid`. Só o caminho é comparado, de propósito: o host muda a cada túnel novo e a query carrega o segredo do Protection Bypass em produção.

**Recusar, e não completar em silêncio.** Uma URL que a casa consertasse sozinha seriam dois formatos válidos, e a documentação teria de descrever os dois para sempre. Silêncio foi o que custou os quinze minutos.

**A trava também virou o instrumento do diagnóstico, e sem ler a variável.** Com ela no ar, a sonda que antes devolvia `unknown_scene` passou a devolver `webhook_url_invalid` — o que prova qual era o valor colado sem que ele precise aparecer em lugar nenhum. **Um booleano calculado no servidor no lugar de um segredo lido**, que é a regra da casa desde o motor de extração.

**A reconciliação manual salvou o dinheiro, e vale dizer o que ela é.** Sem ela, quatro vídeos pagos ficariam presos em "Gerando" para sempre. O botão nasceu no Ciclo 1 contra um webhook que não chegou, e a Fase 3 o levou para a coluna da cena porque aqui o estrago é maior: um clipe que não fecha não trava um node, **trava as cenas de baixo**. Foi escrito antes de alguém precisar dele — de novo.

---

### 28/08/2026 — O extrato do primeiro lote de vídeo: 4 linhas, 4 cenas, nenhuma duplicata

```
00:36:21  −210  Vídeo da cena 4 · «Liquidificador Potente em Oferta Relâmpago»
00:39:11  −210  Vídeo da cena 3 · «Liquidificador Potente em Oferta Relâmpago»
00:39:16  −210  Vídeo da cena 1 · «Liquidificador Potente em Oferta Relâmpago»
00:42:22  −210  Vídeo da cena 5 · «Liquidificador Potente em Oferta Relâmpago»
```

`count(*) over (partition by generation_id) = 1` nas quatro. Saldo 6.250 → **5.410**, que é 4 × 210 cobrado **uma vez cada**.

É a prova da D1 que nenhum print dá: a descrição **nomeia a cena**, e ela é composta no banco a partir do `scene_id` gravado na submissão — o chamador aponta uma linha, nunca escreve um nome.

**E o teste de duplicata importava mais aqui do que em qualquer lote anterior**, porque os quatro fecharam por reconciliação e não por webhook. Se os dois caminhos pudessem cobrar, seria justamente neste lote que apareceria. `complete_video_generation` trava a linha e devolve o que já era quando o status é terminal — a idempotência vem antes de qualquer escrita, e o extrato mostra que ela segurou.

---

### 28/08/2026 — A Galeria do projeto abria vídeo como imagem, e a causa não estava em nenhuma das duas telas

O modal do estúdio desenhava `<img src="…mp4">` e abria o clipe como *"Imagem ampliada"* que nunca carregava. A `/galeria` mostrava o mesmo arquivo certo, com `<video>` e controles. **Dois caminhos de exibição para um arquivo só.**

A causa não estava em nenhuma das duas telas: estava num **conversor**. `toGalleryItem` declarava um parâmetro com `assetId`, `url`, `label` e `createdAt` — e **sem `isVideo`**. `GenerationThumb` sempre trouxe o campo; era o parâmetro que não o pedia. O campo era derrubado no caminho, em silêncio, com o TypeScript satisfeito, e a partir dali as duas telas eram obrigadas a discordar.

**O conserto não foi passar o campo: foi tornar impossível não passar.** `GalleryItem.isVideo` virou **obrigatório**, e os três produtores passaram a declará-lo — dois deles com `false` por extenso, com o comentário dizendo que a consulta filtra `kind = 'image'`. Passar o campo consertaria hoje; exigi-lo consertou também o próximo conversor.

> **E o comentário do `lightbox.tsx` já dizia:** *"O parâmetro é opcional e vale `false` por omissão… O dia em que um cartão Resultado mostrar vídeo, é aqui que ele precisa passar `isVideo` — e este parágrafo é o aviso."*
>
> O aviso estava certo, foi escrito antes, e **ninguém o leu no momento em que valia** — porque um aviso escrito num arquivo não interrompe quem trabalha em outro. É o argumento para a trava de tipo em vez do parágrafo: o parágrafo esperou; o tipo teria falado.

---

### 28/08/2026 — "Animar as 2" com uma delas esperando: duas frases verdadeiras que juntas mentem

O portão dizia **"Animar as 2"** enquanto a coluna da cena 6 dizia **"espera o clipe da cena 5"**. Nenhuma das duas está errada — o lote autoriza duas cenas, e uma delas de fato parte depois. Juntas e caladas, parecem uma contradição, e a leitura do dono foi essa.

**O conserto separa o dinheiro do tempo.** O número do botão continua sendo o **dinheiro** — o que o lote inteiro vai custar, que é a informação que a invariante 12 exige antes do clique. A linha de baixo passa a dizer o **tempo**: *"1 parte agora, 1 entra quando o clipe anterior ficar pronto"*. Ela só aparece quando os dois números diferem.

`partemAgora` entrou no plano puro, e não numa conta da tela, pelo motivo de sempre neste ciclo: a tela e o motorista leem o mesmo objeto. E ganhou verificação estrutural no estado exato em que o defeito foi lido — três cortes prontos, a 5 ainda gerando: lote 2, total 420, **`partemAgora` 1**.

---

### 28/08/2026 — 📌 A 0.3 vai medir a espera do webhook, não a do elo — e é a do elo que estava aberta

Fixado pelo Jorge ao planejar a segunda metade do lote.

A troca de aba de 30 segundos acontece **esperando um clipe**. Essa é a espera do **webhook** — o navegador não tem trabalho nenhum nela. A pergunta da 0.3 é outra: *a aba escondida trava o decodificador de vídeo, que é quem lê o último quadro?*

**As duas esperas se parecem na tela e não são a mesma coisa.** O que a troca de aba vai provar é o **nosso** comportamento: a cadeia para com a causa nomeada, não cobra nada pela espera, e retoma sozinha quando a aba volta. O que ela **não** prova é o comportamento do navegador.

**E há uma ironia que merece registro: o nosso próprio desenho fechou o caminho da medição.** Desenhamos para o pior caso, então a extração **nunca é tentada** com a aba escondida — logo nunca se descobre se ela falharia. Medir exigiria deliberadamente desligar a trava, que é trabalho de instrumentação e não de produto.

**Fica aberta, e sem custo por ficar:** se o navegador aguenta, o produto está certo e pausou à toa por alguns segundos; se não aguenta, o produto está certo. É exatamente a propriedade que a decisão de 28/08 comprou ao desenhar para o pior caso.

---

### 28/08/2026 — 📌 Backlog nomeado pelo dono, fora deste ciclo: filtros e busca na Galeria

**"Galeria — filtros por tipo (imagens · avatares · vídeos) e busca por nome."**

Nasceu de olhar o acervo depois do primeiro lote de vídeo: com imagens, folhas canônicas, quadros derivados e agora clipes no mesmo lugar, achar um arquivo passou a custar rolagem.

**Não entra no Ciclo 3, e a razão é a régua.** Este ciclo mede *quantos gestos até o vídeo*, e filtro de galeria não remove gesto nenhum desse caminho — ele melhora um lugar por onde o caminho curto nem passa. Entrar agora seria trocar escopo medido por escopo confortável.

Registrado com nome próprio para não voltar como ideia nova daqui a um mês. O modal do estúdio já tem os três filtros (`todas · geradas · enviadas`) e busca; a `/galeria` não tem nenhum dos dois — então parte do trabalho é **espalhar o que já existe**, não inventar.

---

### 28/08/2026 — As emendas voltaram sozinhas, e o relógio é a prova do caminho de volta

Segundo lote: **"Animar as 2"**, as cenas 2 e 6. As duas partiram, leram o último quadro do clipe anterior, subiram, registraram e submeteram — **sem ninguém tocar em nada**. E voltaram pelo webhook.

O relógio diz isso melhor do que qualquer print:

| cenas | como fecharam | segundos |
|---|---|---:|
| 1, 3, 4, 5 | reconciliação **à mão** | 739 · 910 · 913 · 1100 |
| **2, 6** | **webhook** | **68 · 70** |

Uma ordem de grandeza, no mesmo produto, no mesmo dia, com a mesma fal do outro lado. **A única variável que mudou foi o caminho no fim da `FAL_WEBHOOK_URL`.**

E há uma prova independente de que ninguém as fechou à mão: o botão "Verificar agora" só aparece aos **90 segundos**, e as duas fecharam aos 68 e 70. **Ele nem chegou a existir na tela.**

**A cadeia, provada por uma coluna apontando para a outra:** o `params.source_asset_id` de cada emenda é um quadro cujo `assets.derived_from_asset_id` **é** o `result_asset_id` do clipe anterior — `c77276bd` para a cena 2, `fd74a28b` para a 6, os dois batendo. É a coluna de linhagem de 15/08 cobrada três ciclos depois, e é o que faz a D7 não precisar de propagação escrita.

Extrato: duas linhas nomeando as cenas 2 e 6, `linhas_por_geracao = 1`, saldo **5.410 → 4.990**.

---

### 28/08/2026 — 🔴 Defeito da Fase 3: o lote funciona e não se anuncia

Relato do dono: *"antes de sair da aba a tela não tinha atualizado: precisei sair e voltar para ver."*

**A hipótese óbvia está descartada pelo log, e vale registrar que ela estava errada** — porque era a que eu teria consertado primeiro:

| linha do log | evento |
|---:|---|
| 84, 85 | as duas submissões |
| 87, 89, 91, 93 | **4 × `loadMachineBoard`** — as releituras que o despacho pediu |
| **151** | `POST /api/webhooks/fal` #1 → 200 em 3,0 s |
| **153** | **`loadMachineBoard`, 187 ms depois** |
| **154** | `POST /api/webhooks/fal` #2 → 200 em 1,2 s |
| **156** | **`loadMachineBoard`, 183 ms depois** |

**A Máquina não relê só ao acordar.** O canal do Realtime disparou nas duas entregas, o `bump` por `node_id` funcionou, e o trilho foi relido em menos de 200 ms cada vez, com a aba à frente. Canal, tick e efeito de leitura estão íntegros — **o defeito está depois da releitura.**

**H1, que o dado sustenta:** a mudança existe e é invisível. A coluna de uma cena de emenda não tem miniatura nem indicador de progresso; entre *"entra no lote"* e *"gerando o vídeo…"* ela troca **uma frase de 9 px** dentro de um cartão de 691. O estado chegou; nada chama a atenção para ele.

**H2, que não se descarta e explica uma parte:** a troca de aba foi aos ~30 s e os clipes só existiram aos **68 e 70**. No instante em que o dono olhou, **não havia o que mostrar**. Ignorar isso levaria a consertar o que não está quebrado.

**O que o dado não responde:** o log do servidor termina em `loadMachineBoard` e não diz **quando o pixel mudou**. O instrumento que fecha a questão é do cliente — carimbo no `setLido` e no render da coluna, comparados com o `POST` no log. Três números.

**Por que isto é defeito DA FASE 3, e não polimento:** a régua do ciclo é o fluxo curto, e **quem sai e volta não sente fluxo curto — sente que precisou conferir.** Um lote que funciona e não se anuncia obriga a pessoa a vigiar, que é exatamente o gesto que a Máquina existe para remover. O conserto abre a próxima sessão.

---

### 28/08/2026 — 📌 O veredito do elo continua sem resposta

O dono devolveu o campo como `[emenda / corta]`, sem escolher.

Fica registrado **como pendente, e não como aprovado**. É a última prova da Fase 3 sem dono e sem dado: nenhuma consulta responde se dois clipes emendam, e o produto inteiro do Ciclo 1 existe por causa dessa pergunta. Uma fase que fechasse com ela em branco fecharia sobre a única coisa que ninguém verificou.

---

### 28/08/2026 — 🔬 Veredito do elo: **NÃO MEDIDO** — e por que isso vale mais que um "passou"

Decisão do dono, fechando o campo que ele tinha devolvido em branco.

**A resposta não é "emenda" nem "corta". É que o instrumento não alcança.** Sem áudio e sem roteiro falado, dois clipes de 5 segundos da mesma personagem **não deixam distinguir uma emenda de um corte suave**. Os dois produzem a mesma impressão em quem assiste, e uma impressão que os dois produzem não separa nada.

**Vai para o ciclo de voz, e o gatilho é esse:** quando houver fala, a avaliação passa a ter três coisas conferíveis **juntas** — a fala atravessando o ponto de junção, o cenário, e a personagem. Aí a pergunta tem como ser respondida; hoje não tem.

**Registrado como não medido, e não como aprovado**, porque a diferença entre os dois é o ciclo inteiro do vídeo. Um "passou" aqui viraria premissa em três documentos e ninguém voltaria a olhar.

---

### 28/08/2026 — 🔁 O que isso faz com a frase "o Ciclo 1 provou que dois capítulos emendam"

Ela aparece como **premissa** na abertura dos planos do Ciclo 2 e do Ciclo 3, e no diário. Vale conferir contra o que foi de fato medido, agora que o instrumento ficou mais estrito.

O que o dono escreveu em 15/08, assistindo os dois clipes: *"os dois capítulos emendam — parece uma história contínua, a @luna atravessa o corte."*

**As duas frases não se contradizem, e é importante dizer por quê.** "Parece uma história contínua" é uma afirmação sobre **continuidade narrativa** — e ela continua verdadeira e continua sendo o que o Ciclo 1 precisava provar: que o elo produz um segundo capítulo que pertence ao primeiro. O que a leitura de hoje acrescenta é que **isso não distingue emenda de corte suave**, porque as duas coisas produzem exatamente essa impressão.

**Então a frase da abertura é mais forte do que a medição a sustenta**, e fica com a correção escrita em vez de trocada em silêncio — a mesma regra que já corrigiu a régua duas vezes (54→50 e o −2→−3 da Fase 4).

**Leitura precisa, para os três documentos:** o Ciclo 1 provou que **o elo funciona** — o último quadro vira o primeiro do capítulo seguinte, com linhagem, e a história atravessa. Ele **não** provou que a junção é imperceptível. Essa segunda pergunta nunca foi medida, e agora tem endereço: o ciclo de voz.

**E há um dividendo prático:** o produto não depende da resposta. A cadeia, a D7 e o quadro derivado funcionam igual sendo emenda ou corte suave — o que muda é só o que se pode **prometer** ao usuário. É por isso que a pergunta pode ficar aberta sem parar nada, exatamente como a 0.3.
---

### 29/08/2026 — 🔴🔴 POST-MORTEM: um clique de 210 ⚡ virou 626 submissões

O incidente da sessão, escrito inteiro porque cada metade dele ensina uma coisa diferente.

**O que aconteceu.** O dono clicou uma vez em «Reanimar 1 cena · por 210 ⚡». Em três minutos saíram **626 submissões de vídeo** para a fal, todas da **mesma cena**. Saldo 4.990 → **790 ⚡** (20 cobranças de 210). Custo real: **US$ 21,56**, 77 clipes de uma cena que precisava de um.

**Quem parou não fomos nós.** Das 606 que ficaram em voo, **549 (90,6%) voltaram com `403 User is locked. Reason: TOP_UP.`** — a fal recusou porque o saldo pré-pago dela ficou negativo. **O freio foi o provedor.** O `taskkill` chegou depois.

#### O laço, em quatro linhas

`situacaoDaCena` tinha três guardas, e uma cena **reanimada** passava pelas três:

| guarda | por que não pegou |
|---|---|
| `video === "gerando"` | na janela entre submeter e o banco refletir, ela ainda é `"pronto"` |
| `video !== "pronto" && jaTentadas.has(id)` | **ela É `"pronto"`** — o `!== "pronto"` a deixava escapar |
| `video === "pronto" && !reanimando.has(id)` | está em `reanimando`, por definição |

O último freio era a ref `submetendo.current`, e o motorista a desarmava sozinho a cada passada com `if (cena.video !== "nenhum") submetendo.current.delete(...)` — condição verdadeira **desde antes do clique** numa cena que já tinha clipe. Com o `setRecarga(n => n+1)` no fim de cada despacho redisparando o efeito, virou rajada.

#### O buraco tem nome: "cena que já tinha clipe"

O conserto de 28/08 (*"falhou volta ao lote para o clique seguinte, nunca para o motorista"*) **é** a guarda 2, e ela foi escrita para o lote comum, onde a cena nasce `"nenhum"`. Ninguém escreveu a frase para o caso em que a cena **começa com clipe** — e esse caso só existe na reanimação.

#### O papel do ↻ de hoje, dito sem atenuação

O botão «↻ refazer o clipe» é **meu, de hoje**. Ele não criou o laço: as duas peças (o `for` do desarme e o `reanimarLote`) são de 28/08, idênticas, conferidas contra o backup do arquivo. **Mas ele abriu a porta.** Antes dele, «Reanimar» só aparecia com cena desatualizada, e ninguém tinha clicado nesse botão ao vivo. Eu tirei a tranca de uma porta sem olhar o que havia atrás — e o que havia era um poço que a suíte estrutural declarava seguro.

#### A lição maior: provar reanimação só no estrutural não era prova

A simulação de 28/08 (`fase3-cadeia.ts`) roda o lote tick a tick e **achou** um laço de reenvio. Ela não achou este por três simplificações que, juntas, o tornam invisível:

1. **nunca passa `reanimando`** — só exercita o lote comum;
2. **marca `gerando` no mesmo tick da submissão** — a janela não existe nela;
3. **não modela `submetendo.current`** nem o `for` que o desarma.

Uma simulação que instantaneiza o que a realidade demora **não simula a realidade**: ela simula a versão do sistema em que o defeito não cabe. E o item 8 daquela suíte se chama *"a reanimação, e a emenda esperando o clipe NOVO"* — ou seja, **havia um teste com o nome certo e o conteúdo errado**, que é pior do que não ter teste, porque ele responde "coberto" quando alguém pergunta.

#### O erro de diagnóstico do dia — e ele é meu

Com 606 em voo, estimei **US$ 170 / R$ 933** de custo real, multiplicando submissões por preço unitário. O dono foi ao painel da fal e trouxe o dado: **430 s faturados, US$ 24,08**. Eu errei por **8×**, e a causa é uma só: **tratei "submissão aceita" como "clipe faturado"**. Nove em cada dez nunca chegaram a gerar.

**Inferir custo de provedor sem ler o painel do provedor é chute com cara de medição** — e ele é pior que o silêncio, porque um número errado dito com confiança vira base de decisão. A regra que fica: quando existe um painel, o painel é a fonte; a conta de cabeça é hipótese até ele confirmar. É a regra de 27/08 (*número citado é hipótese, o ledger decide*) aplicada a um ledger que não é o nosso.

#### O que foi feito

| | |
|---|---|
| fila da fal | 606 consultadas — **0 em fila, 0 em progresso, 606 já concluídas**; nada a cancelar |
| desfecho real | **549** recusadas (`403 TOP_UP`) · **57** com vídeo |
| no banco | 549 → `failed` · 57 → `canceled`, **sparks 0** nas duas · `cost_real_cents` só nas 57 |
| os 57 clipes | **descartados** por decisão do dono — 57 cópias da mesma cena. **Uma** amostra em `scratchpad/evidencias/` |
| conserto | R2.1 (`jaTentadas` vence sempre) + R2.1 (desarme só em `gerando`) + **R2.2 (teto absoluto do lote)** |
| prova | `scratchpad/storyboard-c3/motorista-teto.ts` — **vermelho 200 submissões → verde 1** |

#### As três regras que nasceram disto

Estão no [`CLAUDE.md`](../CLAUDE.md), seção *Dinheiro e limites de estrago*: **R1** (todo clique pago declara o pior caso por escrito, e se ele ≠ o número do portão o clique não acontece), **R2** (o teto absoluto no motorista, com a simulação vermelha→verde como prova reexecutável antes de todo commit que o toque) e **R3** (na fal, o saldo pré-pago pequeno é o teto de estrago; recarga automática nunca).

**A R1 é a que teria evitado tudo.** O portão dizia `1 × 210 = 210 ⚡`; o pior caso real era **ilimitado**. Ninguém tinha escrito o pior caso, então não havia o que comparar — e a diferença entre os dois números é, literalmente, o dinheiro que saiu.

---

### 29/08/2026 — O teto de concorrência nunca foi teto de total, e a confusão custou o incidente

Vale isolar, porque é o tipo de engano que volta com outra roupa.

`TETO_DE_VIDEOS = 4` limita **quantas correm juntas**. Ele nunca limitou **quantas saem no total** — e com 4 vagas sempre livres (porque a cena reanimada nunca aparecia como `gerando` na janela), um lote de **uma** cena produziu **626 submissões sem estourar teto nenhum**. As duas grandezas têm nomes parecidos e naturezas diferentes: uma é sobre pressão instantânea, a outra sobre orçamento.

**R2.2 é a segunda**, e ela é deliberadamente burra: `tamanhoDoLote - jaSubmetidas`. Não olha o banco, não olha a rede, não olha ordem de efeito. **É uma subtração** — e é isso que a torna a última linha de defesa quando todo o resto falhar, que foi exatamente o que aconteceu.

---

### 29/08/2026 — A simulação achou um defeito no MEU conserto, antes de ele virar código

Registro porque é o argumento inteiro a favor da R2 numa frase.

A primeira versão do conserto desligava o desarme da ref por completo. A simulação passou no cenário do incidente (1 submissão) e **falhou no lote normal de 6: só 4 partiram.** Sem o desarme, `submetendo` nunca esvaziava, `emVoo` ficava preso em 4 e as cenas 5 e 6 nunca partiam — eu teria trocado um laço infinito por um lote que emperra.

A condição certa não era "nunca desarmar", era **desarmar em `gerando`** — o único estado que significa *"o banco reconheceu a submissão nova"*, e que vale igual para o lote comum e para a reanimação.

**Um conserto sem teste que o exercite é um palpite com a aparência de solução.** Este teria passado em qualquer revisão de código: era uma linha a menos, parecia mais seguro, e quebrava o caso normal.

---

### 29/08/2026 — 🔒 DECISÃO do Jorge: entidade com história financeira não se apaga

O incidente deixou **20 clipes ingeridos na galeria**, todos da mesma cena, e eu propus apagar 19 deles e manter o devido. **O dono recusou, e a razão é mais geral que este caso.**

**"Entidade com história financeira não se apaga."** Cada um daqueles 20 assets tem um débito de 210 ⚡ no ledger apontando para a geração que o produziu. Apagar o asset deixaria o extrato apontando para o vazio: a linha de dinheiro continuaria lá — porque o ledger é append-only e **não pode** ser apagada —, e o que ela nomeia teria sumido. O estorno corrige o **valor**; ele não desfaz o **fato** de que aqueles clipes foram gerados e pagos.

**A assimetria que decide:** um acervo poluído é um problema de **arrumação**, e arrumação se resolve depois, sem perder nada. Uma referência quebrada entre dinheiro e artefato é um problema de **integridade**, e não se resolve nunca — a informação que faltaria já não existe em lugar nenhum. Trocar o segundo pelo primeiro é o pior negócio possível, e é exatamente o que a minha proposta fazia.

**Vale reparar em como os dois lados desta sessão se contradizem só na aparência.** Os **57** clipes foram descartados; os **20** ficam. A diferença não é o número: os 57 **nunca foram ingeridos** e nunca tiveram linha no ledger — descartá-los não quebra referência nenhuma, porque não havia nenhuma. Os 20 têm. **O critério não é "quanto lixo", é "o que aponta para isto".**

📌 **Backlog nomeado:** *arquivar/ocultar* na galeria — a maneira certa de tirar da vista o que não pode sair do banco. É a mesma família do backlog de filtros e busca na Galeria, nomeado pelo dono em 28/08.

---

### 31/08/2026 — 🔴 O clique de campo: o teto segurou, e a mira errou

O primeiro clique pago depois do incidente. Um clique em «Reanimar 1 cena · por 210 ⚡», com o pior caso escrito antes e igual ao número do portão (R1 cumprida pela primeira vez), a aba na frente o tempo todo.

**O que saiu: um.** `POST /api/generations/video 200` uma vez no log, uma linha em `generations`, uma no ledger, um retorno do webhook, saldo 4.780 → 4.570. **Contra as 626 de 29/08.** O caminho completo levou 76 s (submissão 15:23:36 → webhook 15:24:52). A trava de vida foi consultada **uma** vez, como desenhado — por clique, não por submissão.

**Mas a submissão foi da cena errada.** O clique autorizou a **cena 5** (marcada com ↻) e o motorista animou a **cena 1**. O extrato não deixa dúvida, porque ele nomeia a cena: *"Vídeo da cena 1 · «Liquidificador Potente em Oferta Relâmpago» −210 ⚡"*.

#### A causa: autorização e despacho eram duas listas diferentes

`loteAlvo` guardava o que o clique pagou; o motorista despachava de `plano.lote`, que é *"toda cena que deveria animar"*. **Enquanto as duas coincidiam, ninguém via** — e num lote de reanimação elas divergem por desenho: a cena 1 lia `falhou`, era candidata do lote **comum**, vinha antes na ordem do roteiro, e ocupou a única vaga que a R2.2 permitia.

**O teto e a mira são perguntas diferentes:** *quantas saem* contra *quais saem*. A simulação de 29/08 respondia a primeira com precisão e **nunca fez a segunda**. É a segunda vez no mesmo ciclo que uma prova verde convive com um defeito — em 29/08 foi um teste com o nome certo e o conteúdo errado; agora foi uma pergunta que ninguém tinha feito. **Prova não cobre o que ela não pergunta**, e a maneira de descobrir o que não se perguntou continua sendo o campo.

#### O conserto: R2.4, e ele mora no plano

`planoDeVideo` passa a receber `autorizadas` — o lote em curso é uma **lista fechada**, e fora dela a cena não anima, com motivo (`fora_do_lote`) e frase próprios (*"fica para o próximo"*).

**Por que no plano e não no motorista:** a tela lê o mesmo `situacao` que o motorista obedece, e essa unidade é deliberada — ela existe para a tela e a máquina nunca discordarem sobre a mesma cena no instante em que alguém decide se clica num botão que gasta. Filtrar só no despacho consertaria o dinheiro e deixaria a tela dizendo "entra no lote" para uma cena que o lote não vai animar. Foi exatamente o que o dono viu: **a tela concordava com o motorista, e os dois estavam errados juntos.**

**Prova:** `scratchpad/storyboard-c3/mira-do-lote.ts`, vermelho→verde com o cenário exato do campo (uma "entra no lote" + uma marcada, clique em Reanimar). O vermelho **omite** o parâmetro novo em vez de guardar uma cópia do código defeituoso — o defeito é a ausência, então a ausência é o vermelho. Junto vão o controle do sentido contrário (o «Animar» não toca na desatualizada) e **a cadeia de 3 com emenda continuando a submeter as 3 na ordem certa**, que é o controle que existe porque em 29/08 o primeiro conserto do laço passou no incidente e quebrou o lote de 6.

---

### 31/08/2026 — O vídeo da cena lia a última tentativa, e não a última boa

A causa da causa, e ela é uma linha.

`find(media_kind === "video")` sobre a lista em `created_at desc` devolve **a última tentativa, seja ela qual for**. A cena 1 tinha **22 clipes bons e 606 linhas mortas** do incidente (549 `failed` + 57 `canceled`); como a mais recente era uma falha de 29/08 às 14:34, a cena inteira lia `falhou` — e o portão comum se oferecia para pagar de novo um clipe que existia desde sempre. **Foi isso que a pôs na fila.**

`videoDaCena()` escolhe na ordem: a tentativa **viva** (uma submissão em voo vence tudo, senão a de baixo não esperaria por ela), senão o último clipe **bom**, senão a última tentativa. É a **mesma doutrina que o lado da imagem já usava desde a Fase 1** — *"repetir uma cena aprovada e a repetição falhar não desaprova o que estava aprovado"* —, que estava escrita em `estadoDaCena` e não tinha irmã no vídeo.

A escolha passou a ser feita **uma vez** e serve às duas leituras — o estado da coluna e a linhagem da D7. Duas escolhas seriam duas chances de a tela falar de um clipe e a cadeia de outro.

📌 E fica a pergunta que o dado responde sozinho: **uma cena com 628 tentativas é normal?** Não é — é a cicatriz do incidente. Mas a leitura errada não precisava de 628 linhas para machucar: **duas bastavam**, uma boa e uma falha depois dela.

---

### 31/08/2026 — A quarta maneira de o endereço de retorno falhar: o túnel morre no MEIO

A tabela do `CLAUDE.md` tinha três linhas — ausente (13/08), errada (28/08), morta desde ontem (29/08). Hoje apareceu a quarta, e ela é diferente das três: **o túnel estava vivo, foi provado vivo, e morreu no meio da sessão** com o servidor de pé.

A trava recusou com `{vivo: false, motivo: "sem_resposta", status: 530}` — e o 530 é justamente a resposta que a regra *"só 401 e 405 são vida"* existe para rejeitar: **é a Cloudflare dizendo que não achou a origem**, ou seja, alguém respondendo que **não é o webhook**.

**Ela é a primeira que a trava pega acontecendo, e não herdada.** As três anteriores eram estado de partida — alguma coisa errada antes do primeiro clique. Esta prova o que o desenho supunha e ninguém tinha visto: **uma ida à rede por clique** não é zelo excessivo, porque o endereço pode morrer entre um clique e o seguinte. Uma conferência feita só na subida do ambiente teria dado "vivo" e deixado o clique passar.

---

### 31/08/2026 — 🔒 DECISÃO do Jorge: a regra 8 recalibrada — prova ao vivo só onde há dinheiro

**A regra.** A metade do dono é obrigatória em **portões, motorista, cobrança e estorno** — onde um clique pode gastar. Fora dali, a etapa sela com **prova estrutural + validação de tela** feita pelo Claude e **vai para produção no mesmo dia**.

**O que a regra antiga dizia** (11/08, reafirmada três vezes): *qualquer item que envolva geração ou dado financeiro volta para o Jorge*, e a etapa fica aberta e não commitada até a metade dele chegar.

**O que estava errado nela:** "geração" e "gasto" foram tratados como a mesma coisa. O efeito medido foi **fila** — trabalho pronto, provado e verde dormindo no disco esperando um clique que não tinha nada a decidir. O risco que justifica esperar é o **irreversível**: Spark que sai, linha que nasce no ledger, requisição que chega ao provedor. Onde nada sai da carteira, esperar não protege nada.

**O critério, na forma em que se usa:** *"isto pode gastar?"* — nunca *"isto parece importante?"*. E onde pode, nada mudou: o pior caso escrito antes (R1), a simulação verde (R2), a etapa aberta até a prova do dono chegar.

---

### 31/08/2026 — 🔒 DECISÃO do Jorge: documentação para qualquer agente, e a regra 9 passa a exigir o ESTADO

Três arquivos, entregues na Fase 4 junto com o template:

- **`AGENTS.md`** na raiz — o mesmo conteúdo do `CLAUDE.md` ou um ponteiro. A convenção que outros agentes procuram tem outro nome, e regra que o agente não acha é regra que não existe.
- **`README.md`** na raiz — o mapa do projeto: o que é, como sobe, onde ficam as coisas.
- **`docs/ESTADO.md`** — **uma página**, reescrita em **toda pausa**: o que está provado, o que está aberto, o próximo gesto. **É o checklist do projeto**, na frase do dono.

**Por que o ESTADO, tendo plano e diário.** O diário guarda o **porquê** e é cronológico; o plano guarda **onde paramos numa frente**. Nenhum dos dois responde *"em que pé está o projeto inteiro, agora"* sem alguém ler muita coisa e somar de cabeça — e essa soma feita por adivinhação é exatamente o que a regra 9 nasceu para impedir, um nível acima.

**O ESTADO foi escrito no mesmo dia**, antes da Fase 4: a regra que o exige em toda pausa entrou hoje, e uma regra que aponta para um arquivo inexistente não é regra. O que a Fase 4 entrega é o **hábito** — a reescrita virando parte do ritual —, com os outros dois arquivos.

---

### 31/08/2026 — 🔒 DECISÃO do Jorge: a ordem dos próximos ciclos

**4 Catálogo aberto → 5 Modo Take → 6 Voz e áudio → Passe de UI/UX → Publicação.**

Registrada no `plano-storyboard-c3.md` (§9c) porque a pergunta *"e depois?"* voltava a cada pausa, e **uma ordem decidida e não escrita volta a ser discutida** — que é a mesma razão da regra 9.

O **Catálogo aberto** vem primeiro porque é a invariante 2 e a 6 saindo do papel: *"modelo novo = linha no catálogo + adaptador"*, começando pelos modelos que o dono vai usar. O rascunho de `docs/plano-catalogo-c4.md` sai **quando o Ciclo 3 fechar**, e **só o plano — nada executa**.

---

### 31/08/2026 — ✅ Fase 3 FECHADA: o teto, a mira, o caminho de volta e a cadeia, provados em campo

O segundo clique de campo do dia, e o que fecha a fase. «Reanimar 2 cenas · por 420 ⚡», pior caso escrito antes e **igual ao número do portão**, aba na frente.

**A mira, que era o que faltava:** **2 submissões, e só 2** — cenas **5** e **2**, exatamente as autorizadas. Nenhuma terceira (`count` no banco = 2). A cena 1, que no clique das 12:15 tinha roubado a vaga, leu *"fica para o próximo"* na tela e `fora_do_lote` no plano. O extrato traz duas linhas nomeadas, cada uma com `generation_id`. Saldo 4.570 → 4.150.

**O teto**, de novo e sem sustos: uma consulta à trava de vida (por clique, não por cena), duas submissões para um lote de dois.

**A cadeia, com o relógio contando a história:**

```
17:49:07.52   nasce o quadro 796003f0…   derived_from = 828968f1…  (o clipe NOVO da cena 1)
17:49:09.33   a cena 2 é submetida       source_asset_id = 796003f0…
```

Dois segundos entre extrair o quadro e submeter — **o elo do Ciclo 1 rodando como passo zero**, não como coisa guardada. Antes, o quadro da cena 2 vinha de `c77276bd…`, um clipe velho. **A emenda deixou de estar desatualizada porque o dado foi consertado, não porque alguém apagou uma bandeira.**

**A D7 em cascata, e ela é a prova mais bonita do dia:** a cena 6 acendeu «vídeo desatualizado» com «Reanimar 1 cena · 210 ⚡» **oferecido**, e **nada partiu sozinho**. O dono não clicou de propósito — *"a prova dela é estar acesa e parada"*. No dado: o quadro da 6 aponta para `fd74a28b…` e o clipe atual da 5 é `8b1db8b7…`. **Duas colunas discordando** — é assim que a D7 acende, por comparação, e não por marcação guardada.

**O caminho de volta:** 78 s e 66 s, as duas em paralelo dentro do teto de 4, as duas voltando sozinhas pelo túnel. **Zero reconciliação à mão** — que era exatamente o que faltava em 28/08.

**A tela, e o que ela prova sobre o desenho:** «Animando 0 de 2», as duas do lote em `gerando`, **as outras quatro dizendo "fica para o próximo"**. A tela e o motorista concordaram — e desta vez os dois estavam certos. É o argumento inteiro a favor de a R2.4 morar no **plano**: uma leitura só, obedecida pelos dois.

#### O que os dois cliques do dia ensinaram juntos

O primeiro provou o **teto** e achou a **mira**. O segundo provou a mira. **Nenhuma simulação teria achado o defeito do primeiro**, porque ele não estava no comportamento simulado — estava na pergunta que ninguém tinha feito. E nenhum clique teria bastado sozinho: o primeiro sem o conserto seria só um prejuízo, e o segundo sem o primeiro seria uma prova de uma coisa que ninguém sabia estar quebrada.

**A régua do dia: 630 ⚡ gastos, 3 clipes entregues, 0 submissões acidentais.** Contra 4.200 ⚡ e 626 submissões há dois dias.

📌 **Fica aberto e nomeado:** a **0.3** (a aba escondida trava o elo?) continua sem resposta — os dois cliques foram deliberadamente com a aba à frente. E o **veredito do elo** segue **NÃO MEDIDO com gatilho**, como está desde 28/08.

---

### 31/08/2026 — ✅ O painel da fal fechou a conta, por id: 3 requisições, nenhuma além das nossas

A última metade da prova da Fase 3, e ela chegou depois do commit — está registrada aqui porque é onde a conferência **log × painel** finalmente fecha, aberta desde o incidente de 29/08.

O dono conferiu no painel da fal **por identificador**, e não por total: o dia inteiro deu **3 requisições, todas de 5 s de vídeo** — `01a0586b…` (clique das 12:15, cena 1) e `01a058f0-771d…` + `01a058f0-7dbb…` (clique das 14:49, cenas 5 e 2). **Nenhuma além das nossas.**

**Ela fecha nos dois sentidos, e os dois importam:**

- **o painel não tem nada que o nosso log não tenha** — nenhuma requisição saiu sem linha em `generations`. É esta metade que o incidente destruiu: em 29/08, 626 submissões chegaram à fal e o nosso lado só sabia de 20 cobranças;
- **o nosso log não tem nada que o painel não confirme** — nenhuma submissão nossa se perdeu no caminho.

**Conferir por id, e não por contagem, é o que torna a prova forte.** Um total bate por acidente com facilidade — três de um lado e três do outro pode ser coincidência de dois erros que se cancelam. Três identificadores que casam um a um não podem.

📌 **A regra de 29/08 sobrevive intacta e agora tem o caso positivo:** *quando existe um painel, o painel é a fonte*. Naquele dia ela nasceu de um erro meu de 8× por inferir custo sem ler o provedor; hoje ela fecha uma fase — e nas duas vezes o que decidiu foi o dado do lado de lá, nunca a conta de cabeça do lado de cá.

---

### 02/09/2026 — 🧹 Os instrumentos estavam marcados para sair, e foram commitados: a marca não bastou

A investigação da Fase 4 achou, no `machine-node.tsx` **em `master`**, cinco blocos com a mesma frase escrita à mão: `// INSTRUMENTO TEMPORARIO — … SAI ANTES DO COMMIT.` Mais as funções `carimbo()` e `mapaDeVideo()` que eles chamam. **53 linhas, no HEAD**, desde o fechamento da Fase 3.

Eram os três carimbos de cliente da caçada ao *defeito da atualização* de 28-29/08 — `1-tick` (o Realtime avisou), `2-lido` (o board novo entrou no estado), `3-pintado` (rAF duplo, depois do paint) —, escritos para bater com o `POST` do webhook no log do servidor. Fizeram o trabalho: o defeito foi medido e consertado, e o contador `▶ N de M` nasceu deles.

**O estrago é pequeno e o ensinamento não.** Em produção eles não custam nada — `carimbo` retorna cedo quando `NODE_ENV !== "development"` —, então nenhum usuário viu nada. Mas a Fase 4 faz a Máquina nascer em **todo projeto novo**, e o que ia continuar caindo no console de desenvolvimento era um instrumento de uma caçada encerrada.

**Por que a marca não bastou.** Ela estava escrita, em maiúsculas, cinco vezes, no arquivo — e mesmo assim atravessou o commit de fechamento de uma fase que teve prova de campo, conferência de painel por identificador e resumo detalhado. **Uma frase em comentário não é uma trava: ela depende de alguém reler o arquivo inteiro no momento certo.** É a mesma forma do `config/models.json`, que sobreviveu dois meses em três lugares a uma decisão que o tinha matado.

**O que muda, e é o que torna isto uma decisão em vez de uma limpeza:** o ritual de fechamento da regra 8 passa a exigir que

```bash
git grep -n "SAI ANTES DO COMMIT" -- src/ supabase/
```

**volte vazio antes de commitar.** Escopado a `src/` e `supabase/` de propósito: sem o escopo, a trava dispara na própria documentação que a descreve — este parágrafo faria o comando achar alguma coisa, e uma trava que acusa a si mesma é uma trava que se aprende a ignorar.

**A conferência que precedeu a remoção**, porque apagar instrumento tem o mesmo risco de apagar prova: `git grep` no repositório inteiro, mais `supabase/travas/` e os harnesses do scratchpad. **Nada** os importa — as ocorrências fora do `machine-node.tsx` são prosa em evidências e no diário, usando a palavra "carimbo" no sentido de marca de tempo. A remoção saiu em `chore:` próprio, antes da primeira linha da Fase 4, com `lint` e `typecheck` verdes e **54 deleções e zero inserções** no diff.

---

### 02/09/2026 — 🔴 O ⧉ Duplicar nunca soube do `BOARD_HANDLE`, e chegava por fora num estado que o portão recusa

Achado pela **prova 5** da Fase 4 — a que existia só para confirmar a frase do plano, *"são nodes comuns, duplicar e remover funcionam"*. Funcionam. E, funcionando, produziam isto:

```
                    nodes   máquinas   arestas
o par do template     2         1          1
depois do ⧉           3         2          2     <- as DUAS regendo o mesmo Roteiro
```

A Fase 1 provou, em campo e com frase na tela, que **um roteiro tem uma Máquina só**: arrastando um segundo fio, o `onConnect` recusa e diz *"duas disputariam o estado das mesmas fichas"*. O ⧉ chegava ao mesmo lugar **sem passar por essa porta**.

**A causa é uma decisão certa que envelheceu.** `duplicateNode` copia todas as arestas de entrada, e o comentário ao lado explica por quê: num bloco de imagem, a aresta de entrada **é** a referência anexada, e deixá-la para trás daria à cópia uma referência sem fio — a assimetria que a invariante 12 existe para impedir. A função está certa para o mundo em que nasceu. O que mudou é que **a Máquina chegou depois**, e nela a aresta de entrada não é referência: é vínculo exclusivo. *A regra "toda aresta de entrada é uma referência" deixou de valer para todo mundo no dia em que nasceu um handle de entrada que significa outra coisa.*

É a terceira aparição da mesma armadilha, e o código já a nomeia duas vezes por escrito: **construir aresta pelo store não passa pelo `onConnect`**. Antes foi em `addContinuation` e em `addSceneBlock`, dos dois lados de quem cria. Desta vez foi do lado de quem copia.

**O que o template muda.** Não causa — quem ligasse à mão desde 28/08 chegaria aqui. Mas **encurta o caminho**: a Máquina agora nasce ligada, então "Máquina com fio de roteiro" virou o estado padrão e o ⧉ ficou a um clique dele. Foi por isso que o dono mandou consertar agora em vez de mandar para o backlog.

**O inventário antes da linha**, porque cortar aresta errada é criar o defeito oposto. A Máquina tem **dois** handles de entrada: o `roteiro` (vínculo) e o `referencias` (referência de verdade, que entra em todas as cenas). As arestas de cena **não entram na conta** — os `cena-N` são de **saída**, e o filtro só olha `target`. Então há exatamente um vínculo, e a linha é cirúrgica:

```
- .filter((edge) => edge.target === id)
+ .filter((edge) => edge.target === id && edge.targetHandle !== BOARD_HANDLE)
```

**A prova tem duas metades, e a segunda é o que torna a primeira segura.** O harness roda o `duplicateNode` **de produção** sobre dois grafos: (A) a Máquina ligada, (B) um card de imagem com duas referências. **Vermelho: 3 falhas, todas em A.** **Verde: 11/11.** E **B passa nas duas rodadas** — se a linha tivesse cortado referência junto com vínculo, a invariante 12 teria sido a vítima e B teria acusado.

Ao vivo, o mesmo em dois lugares: o ⧉ na Máquina dá **3 nodes e 1 aresta**, com a cópia dizendo *"Nenhum roteiro ligado"*; e o ⧉ num gerador com duas referências dá uma cópia com **as duas**, das mesmas fontes — conferido no banco, que é fonte melhor que o DOM.

📌 **E uma nota de instrumento que quase virou falso negativo:** a primeira leitura das duas Máquinas usou `innerText` e disse que as duas regiam. `innerText` só devolve o que está **renderizado**, e a cópia tinha nascido fora da vista — texto vazio não contém a frase que eu procurava. Com `textContent`, o número saiu certo. **Ausência de prova lida como prova do contrário**, e num dia em que eu estava justamente procurando um defeito: a medição tem de ser conferida com a mesma desconfiança que o código.

---

### 02/09/2026 — ✅ Fase 4 FECHADA: o template, e três correções de mecanismo que a investigação achou antes de a primeira linha existir

O item «**Fluxo de Storyboard**» põe Roteiro + Máquina no canvas conectados e enquadrados num clique. Seção nova «Fluxos», acima de «Blocos» — a ordem é a mensagem: o fluxo montado antes das peças soltas. A Máquina crua fica onde estava, porque um segundo roteiro no mesmo projeto precisa de uma segunda Máquina.

**O nome não podia ser o óbvio**, e essa foi a única pergunta de produto da fase: «Blocos» já tem um item chamado *Máquina de Storyboard*. Dois itens com o mesmo nome no mesmo trilho seria a **terceira** vez que a prateleira se contradiz — depois do vídeo em 13/08 e do storyboard em 17/08.

**As três correções, todas achadas lendo código e todas com prova:**

**1. A aresta se identifica pelo `targetHandle`, não pelo `sourceHandle`.** O briefing pedia `sourceHandle = BOARD_HANDLE`, e está metade certo: os dois lados usam o mesmo id, mas quem `findGoverningBoard` consulta é o **`targetHandle`**. Escrever só o de cima daria **um fio que se desenha e não rege nada** — o defeito que a Fase 1 nomeou. O template escreve os dois: o de baixo porque decide, o de cima para a aresta ficar indistinguível de uma arrastada à mão. *O harness carrega o controle que torna isso demonstrado em vez de afirmado: a mesma aresta sem `targetHandle` devolve `null`.*

**2. `fitView` não serve para node recém-criado, e a razão está no código do xyflow.** `getFitViewNodes` filtra por `measured`, que só existe depois do desenho; com os dois pedidos filtrados fora, o bounds zera e a viewport vai para a origem no zoom máximo — **pior que não fazer nada**. A casa já tinha resolvido isso e escrito o porquê em `generator-node.tsx`: *"um palpite errado por alguns pixels desloca o centro por alguns pixels; esperar a medida deslocaria o clique por um quadro inteiro"*. Usa-se `setCenter`, com o zoom **derivado** pelo `getViewportForBounds` do próprio React Flow — a mesma matemática do `fitView`, alimentada com a caixa que o store acabou de escolher em vez de com nodes medidos. **É o `fitView` sem a dependência que o quebra.**

**3. A premissa da altura estava invertida, e a favor.** O dono pediu duas medidas do Roteiro — vazio e com cenas — supondo que ele **cresce** com as fichas e que a Máquina 72 px abaixo acabaria embaixo dele. Medido: **554 vazio, 544 com seis cenas — ele encolhe.** Quem dirige a altura é sempre a coluna da pergunta, nunca o trilho (491×91 vazio; 481×260 com seis). Cada cena custa 34 px e o trilho não tem rolagem, mas precisaria de **12** para assumir, e o teto do produto é **10**. Então `STORYBOARD_NODE_HEIGHT = 554` não é o valor provável: é o **máximo**, e é a altura no instante exato em que o template roda. A folga abaixo **abre** com o uso, de 72 para 82.

**Um conserto durante a própria prova, que vale mais que a prova.** A prova 7 mediu a folga do topo em **exatamente 56 px** — a altura do cabeçalho, com o par encostado nele. A causa: pedi margem assimétrica ao `getViewportForBounds`, mas ela alimenta só o **zoom**; o `setCenter` recentra e joga a assimetria fora. **Meu comentário no código afirmava uma coisa que o código não fazia.** Trocado por 80 px simétricos, o número saiu como está escrito: folga de 80 contra 56 de cabeçalho, 24 px de respiro.

**As sete provas, em número:** +2 nodes e +1 aresta (delta exato); os dois handles gravados no `workflows.graph` e o par sobrevivendo ao F5, com a Máquina dizendo *"ainda não tem fichas"* em vez de *"Nenhum roteiro ligado"*; o item com glifo próprio (**o único print da fase** — a afirmação é inerentemente visual e nenhum número a carrega); o rodapé intacto; duplicar/remover; zero Spark; e **o par cabendo na tela**, que é o gesto que a fase promete remover. Mais o harness estrutural, **16/16**, rodando o `graphSchema` e o `findGoverningBoard` reais sobre os bytes do banco.

**O rodapé da prateleira, conferido e não tocado.** Ele **não conta nada** — nunca contou. É uma frase estática que nomeia o que ainda não existe, e mentiu duas vezes prometendo o que **já** tinha chegado. O template não é voz, então *"A voz chega numa fase futura."* continua verdadeiro.

📌 **Uma nota de método:** as três correções vieram de **ler o código do `node_modules`**, não de rodar e ver quebrar. As três teriam custado uma rodada de campo cada uma para aparecer — e a do `fitView` teria aparecido como *"o clique manda a tela para um lugar aleatório"*, que é o tipo de sintoma que se atribui a outra coisa.

---

### 02/09/2026 — 🔒 A documentação para qualquer agente: ponteiro, e a prova de que o Next respeita o que é nosso

`AGENTS.md`, `README.md` e `.gitattributes`, entregues junto com o template.

**O `AGENTS.md` é ponteiro, com quatro exceções deliberadas.** Ele aponta para o `CLAUDE.md` e diz por escrito quem ganha se os dois divergirem — *"se isto e o `CLAUDE.md` divergirem, vale o `CLAUDE.md`"*. Contra a própria regra de fonte única, **quatro regras estão duplicadas de propósito**: segredo, migration é do Jorge, provedor só no servidor, e R1/R2 antes de todo clique pago. São curtas, são estáveis, e o custo de não saber cada uma é dinheiro real ou um segredo vazado.

**O argumento contra o espelho é do próprio repositório**, e já foi pago: o `config/models.json` sobreviveu dois meses em três lugares a uma decisão que o tinha matado. Um espelho de 37 KB que muda toda sessão diverge em silêncio, e um agente obedecendo à metade velha com confiança total é pior que um agente que precisou abrir mais um arquivo.

**A prova não foi "rodei e a árvore ficou limpa".** Isso passaria trivialmente. Primeiro veio a leitura do `generate-agent-files.js`: `upsertAgentRulesBlock` monta `before + bloco + after`, então só o trecho delimitado é trocado. Depois a conferência de que o caminho é mesmo exercitado aqui — o detector do Next devolve `isAgent: true`. E aí o teste que vale: **apaguei o bloco do Next e subi o servidor.** Ele voltou (no fim do arquivo, exatamente como o código previa) e **o nosso conteúdo sobreviveu 8 de 8**, com zero CRLF. O md5 depois de restaurar o layout voltou byte a byte ao de antes.

📌 **Achado colateral que vale mais que o teste:** é o `AGENTS.md` **existir** que protege o `CLAUDE.md`. Se ele fosse apagado, a mesma função cairia no ramo do `claudeMdExists` e enfiaria o bloco do Next **dentro do nosso `CLAUDE.md`**.

**O `.gitattributes` ganhou o lugar por uma razão melhor do que a que eu tinha dado.** Eu havia escrito que o CRLF sujaria a árvore sozinho; medindo, esta máquina tem `core.autocrlf = true` e **já absorve** isso hoje. Mas isso é configuração **de máquina**, não do repositório — outro clone, outra máquina ou o build da Vercel têm a sua. A linha `AGENTS.md text eol=lf` move a garantia para dentro do repositório. Custo conferido antes: `git status` depois de criá-lo mostrou só o arquivo novo, e nenhum dos outros 250 rastreados mudou.

**O `README.md` diz que o repositório é público**, a pedido do dono — *"Código proprietário, todos os direitos reservados. Repositório público durante o desenvolvimento."* O sumário foi relido inteiro atrás de outro trecho que assumisse repositório privado; não havia nenhum.

---

### 02/09/2026 — 🔒 DECISÃO do Jorge: o ritual de fechamento ganha duas travas e um caminho novo do sobrevivente

Três linhas na regra 8, e as três nasceram de uma falha medida nesta sessão — nenhuma de uma ideia.

**1. O ESTADO entra no MESMO commit do fechamento.** A regra 9 já exigia a reescrita a cada pausa desde 31/08, mas ela morava num parágrafo sobre **pausa**, e o ritual de fechamento não a nomeava. Cumprir a regra 8 dependia de lembrar da 9 no instante certo — que é a **forma exata** da falha que a regra 9 nasceu para impedir, um nível acima. O "mesmo commit" é a parte que faz trabalho: transforma a reescrita em algo que o `git status` do próprio ritual mostra, em vez de algo que depende de memória. Num commit à parte, é um ESTADO que se esquece.

**2. `git grep -n "SAI ANTES DO COMMIT" -- src/ supabase/` tem de voltar vazio.** Cinco blocos com essa frase, em maiúsculas, atravessaram o commit de fechamento de uma fase que teve prova de campo, conferência de painel por identificador e resumo detalhado — e ficaram em `master` por dois dias. **Uma frase em comentário não é uma trava**: ela depende de alguém reler o arquivo inteiro na hora certa, e não releu. Um comando não depende de ninguém. **Escopado a `src/` e `supabase/` de propósito** — sem o escopo ele dispara na própria documentação que o descreve, e uma trava que acusa a si mesma é uma trava que se aprende a ignorar.

**3. O servidor sobrevivente tem um caminho a mais, e é o pior deles.** A regra de 13/08 cobria o caso da porta ocupada: o `next dev` velho ouve a 3000, o novo sobe na 3001 e morre, e o navegador valida código antigo. Medido hoje: a **tarefa de fundo** que segura o dev pode ser dada como **encerrada** com o processo **ainda ouvindo** — a notificação disse *killed*, o `netstat` mostrou o PID de pé, e o log já estava fora de alcance. É a mesma armadilha chegando pelo lado onde ninguém procura, **porque o sinal que deveria avisar já disse que acabou**. A emenda: depois de encerrar um dev, **conferir a porta em vez de acreditar no aviso**, e matar pelo PID — que é o que sobra quando o dono do processo não responde mais.

---

### 02/09/2026 — 🏁 VEREDITO do Jorge, Ciclo 3: **o fluxo ficou curto, mas para antes do fim**

O dono percorreu a régua do zero, num projeto novo: 3 cenas, TikTok Shop, `@luna`, produto *"blusa da Mine"*. Roteiro **15 ⚡** → 3 imagens **225 ⚡** → 3 clipes **630 ⚡**. Saldo 4.150 → 3.280, **870 ⚡** no total.

**O veredito, nas palavras dele:**

> **O fluxo ficou curto, mas para antes do fim — três "vídeo pronto" e nenhum vídeo.**
> A Máquina precisa terminar em **UM vídeo**, montado no canvas, sem Spark.
> **Não é reabrir o desenho; é o rabo dele.**

É a resposta que a pergunta de 17/08 pedia — *"se depois da Máquina o fluxo ainda parecer longo, o desenho volta à mesa"* — e ela não manda o desenho de volta. **Manda terminá-lo.** A Máquina rege bem os motores que existem; o que falta não é outro maestro, é a última nota. Três clipes numa pasta são matéria-prima; um filme é entrega.

E a distinção *"sem Spark"* é a metade que faz isso ser rabo e não ciclo novo: **juntar arquivo não chama modelo nenhum.** Nada no que falta toca provedor pago.

**A segunda metade do veredito, e ela é sobre a porta de entrada:** o trilho **não levou o dono ao «Fluxo de Storyboard» na primeira vez.** Ele clicou nos blocos avulsos e montou à mão o que um clique fazia. O item existe, tem seção própria e glifo próprio, e mesmo assim não foi encontrado por quem sabia que ele existia — o que diz que a descoberta não é problema de rótulo. **A Máquina vazia deve apontar para o Fluxo:** o card que diz *"Nenhum roteiro ligado"* é onde a pessoa está olhando no momento exato em que o atalho seria útil, e ele hoje ensina a arrastar um fio em vez de oferecer o caminho pronto.

📌 **A régua, com honestidade:** a conta de 9 gestos pressupõe começar pelo template. Quem começa pelos blocos avulsos volta ao caminho antigo de montagem — o que significa que **os −3 da Fase 4 só existem para quem acha o item.** O número não está errado; a porta é que está estreita.

---

### 02/09/2026 — 🔬 A auditoria do percurso: três achados, e um deles é uma palavra que o banco nunca escreveu

Quatro perguntas do dono sobre o que ele viu na tela. As quatro respondidas com o banco na mão, custo **0 ⚡**.

**(a) A conta fecha, e a mira também.** Exatamente **3 cobranças de vídeo**, cada uma com o seu `provider_job_id`, nenhuma quarta linha, nenhum job repetido. As três submissões couberam numa janela de **643 ms** e voltaram em 69 s, 74 s e 64 s — **zero reconciliação à mão**. *(A metade do painel da fal é do dono, conferida por id e não por total.)*

**(b) O "falhou neste lote" que piscou nas três cenas: NÃO HOUVE FALHA NENHUMA.** Zero linhas `failed` no banco; as sete gerações são `succeeded`. **A tela mostrou uma palavra que o banco nunca escreveu**, e a causa é ordem de eventos: `jaTentadas` é estado local do motorista e entra no instante da submissão; `cena.video` vem do banco e só vira `"gerando"` quando o Realtime traz a linha. Entre os dois há uma janela de milissegundos em que a cena já está numa lista e ainda não está na outra — e o ternário da linha 415 de `machine-video.ts` só tem dois braços, então trata *"submetida e sem notícia"* como *"tentada e não produziu clipe"*, que é a definição de falha.

**O conserto é um terceiro estado, e ele já tem nome na casa: *enviando*.** Custo do defeito: zero em dinheiro, e caro em confiança — é o tipo de coisa que ensina alguém a clicar de novo.

**(c) A cena 3 saiu de roupa íntima, e a causa é o compilador — que diz isso por escrito.** O `prompt_compiled` não tem a palavra "blusa", nem "blouse", nem roupa nenhuma; tem o corpo descrito em detalhe, o quarto, o espelho e *"full-body shot"*. Em `scene-prompt.ts:45` está escrito: *"O produto da cena, que **não** vira nada no bloco. Viaja porque a tela precisa dizer que ele existe."* O prompt é `acao + cenario + movimento` e mais nada; `storyboard_scenes.produto` = *"blusa da Mine"* fica no banco, aparece na tela e **não chega ao modelo**.

**As cenas 1 e 2 escaparam por sorte, não por desenho:** a `acao` delas nomeia a peça (*"retira a blusa da Mine"*, *"já com a blusa vestida"*); a da 3 não. Depender de o modelo de roteiro lembrar de vestir a personagem em toda ação é depender de sorte uma vez por cena.

**E o `traje_canonico: null` estava certo** — a invariante 13 impede o sistema de injetar o traje de banho numa cena dirigida, e ela funcionou. **O buraco não é ela: é não haver nada ocupando o lugar do que foi corretamente retirado.** Ranqueando as três causas que o dono ofereceu: o compilador é a raiz, a ausência de referência do produto é o agravante (`referencias: []`, e a chave nasce desligada), e o texto da ficha é sintoma.

**(d) Aprovar a ficha conta como editar, e por isso a frase mente.** São **duas** aprovações diferentes: a da **ficha** (`storyboard_scenes.status`, pelo seletor dentro do diálogo) e a da **imagem** (`imagem_aprovada_asset_id`, pelo ✓ da Máquina). O `aprovarCenas` escreve só a segunda e **não toca em `edited_at`** — está inocente. Quem carimba é o `saveScene`, e ele carimba **sem perguntar o que mudou**; o único caminho até ele é o botão do diálogo, que envia o formulário inteiro, `status` incluído. **Mudar o seletor para "aprovada" e salvar é, para o banco, indistinguível de reescrever a ação da cena.**

Os três carimbos são de 22:27:43, 22:27:54 e 22:28:09 — **antes das imagens**, com 11 s e 15 s entre eles: o ritmo de alguém abrindo três fichas em sequência. O dono aprovou três e a tela o acusou de ter editado três.

📌 **E não é cosmético.** O aviso existe para segurar o dedo de quem vai gerar por cima e perder trabalho manual. Disparando por aprovação, ele avisa quando não há nada a perder — e **um aviso que aparece à toa é um aviso que se aprende a fechar sem ler**, que é a mesma lição do rodapé da prateleira, por outra porta.

---

### 03/09/2026 — ✅ O painel da fal fechou a conta do percurso, por id — e a *Recent History* é que escondeu o dia

**3 requisições de 02/09, conferidas uma a uma pelo `provider_job_id` — `01a0643e-d1ff…`, `01a0643e-d326…`, `01a0643e-d464…` —, nenhuma além das nossas.** A conferência quase não aconteceu por um detalhe do painel: **a *Recent History* da fal não tem filtro de data.** Ela lista o *recente*, não o *dia*; quem chega procurando "02/09" não acha o dia e está a um passo de concluir que não há nada lá. **É mais uma razão para o procedimento ser por id: aqui ele não é só mais forte que o total, é o único que funciona** — a lista de ids vira a pergunta, e o painel só responde sim ou não para cada linha dela.

📌 **O procedimento virou arquivo:** [`runbook-conta-fal.md`](runbook-conta-fal.md), com o SQL dos dois lados conferido contra o banco, as duas direções do fechamento, a armadilha da *Recent History* e a tabela do que fazer quando **não** fecha. Estava na cabeça desde 31/08 e foi refeito de memória duas vezes; um procedimento que se refaz de memória é um procedimento que um dia se refaz errado.

---

## Mini-ciclo — «O vídeo final»

### 03/09/2026 — ✅ Fase 0: o vencedor da montagem não usa `ffmpeg`, e três achados mudaram o desenho da Fase 1

**As quatro perguntas do plano foram respondidas pelo dono** e viraram decisão, no §7 do [`plano-video-final.md`](plano-video-final.md): a **ordem é 5 → 0 → 1 → 2 → 3 → 4** (a Fase 5 sobe porque é barata e mexe na porta de entrada); o filme **nasce como cartão de Resultado no canvas E como asset na galeria — e o asset é a verdade**; cena sem clipe deixa o botão **desabilitado com a contagem do que falta**; e o `produto` fora do prompt **não entra neste mini-ciclo**. Duas fases novas entraram na mesma conversa, família *"a tela mente"*: a **6** (o terceiro braço do ternário) e a **7** (aprovar não carimba `edited_at`).

**O vencedor: montagem em JavaScript puro, sem `ffmpeg`.** Nos 3 clipes reais do percurso de 02/09 — **122 ms** contra 202 ms do `ffmpeg -f concat -c copy` e 1.571 ms recodificando. O que decidiu não foi o tempo, foi **o que cada técnica exige carregar**: o binário `ffmpeg-static` de linux pesa **75,0 MB**; a biblioteca pesa **0,63 MB**. **119×**, num runtime onde o pacote da função é orçamento.

📌 **A prova é mais forte que "funcionou": é idêntica quadro a quadro.** Hash de pixel cru dos **363 quadros** do arquivo montado contra os 363 das três cenas — cena 1 nos quadros 0–120, cena 2 nos 121–241, cena 3 nos 242–362, **todas idênticas uma a uma**. Nenhum quadro foi decodificado e recomprimido: o filme **é** os clipes, com o relógio deslocado. É a diferença entre uma montagem e uma recodificação, e ela se mede.

**Com 10 cenas — o `TETO_CENAS` de hoje — são 885 ms e 35,0 MB**, contra um `maxDuration` de 60 s e um bucket de 50 MB. *Eu havia extrapolado 0,4 s a partir de 3 clipes e errei por 2×; medi as 10 e ficou o medido.* **A montagem é rota síncrona, e isso está decidido por número, não por gosto.**

#### Os três achados que a Fase 0 manda para a Fase 1

**(1) A ordem das cenas não é a ordem de criação das gerações.** O lote de 643 ms de 02/09 submeteu embaralhado: a cena **2** é a geração criada **por último** (22:30:33.898), e a cena **3** é a segunda (22:30:33.584). Montar por `created_at` — ou por nome de arquivo, que é o atalho preguiçoso — entrega o filme fora de ordem. **E esse erro não aparece em teste nenhum que não assista ao vídeo**: o arquivo é válido, tem a duração certa e o número certo de quadros. A ordem é `storyboard_scenes.ordem`, e só ela.

**(2) O banco não sabe o que os arquivos são.** `assets.width` e `assets.height` são **`NULL`** nos três clipes; o que existe é `generations.params.resolution = "720p"` — que é **o pedido feito à fal**, não a medida. O arquivo tem **716×1284**. Um portão que precise decidir *"estes clipes dá para juntar?"* **não tem como responder pelo banco**; ele lê os arquivos. *Ler três cabeçalhos de MP4 não chama ninguém e não gasta Spark — a recusa custa zero.*

**(3) Nenhuma das duas bibliotecas recusa um clipe incompatível.** Recodificando a cena 3 para 540×960 @30fps e mandando montar: o `ffmpeg -c copy` **não dá erro** e entrega **18,896 s onde deviam ser 15,118 s**; o puro JS **também não dá erro**, acerta a duração e **declara a resolução do primeiro clipe para todos**. As duas falham silenciosamente, de maneiras diferentes. **A trava é nossa**, ela lê os arquivos, e ela **nomeia o clipe que destoa** — porque "não deu para montar" manda a pessoa adivinhar qual dos dez.

**E o teto de tamanho é configuração nossa, não do Supabase.** `storage.buckets.file_size_limit = 52428800` veio de `supabase/migrations/20260807140500_storage_assets_bucket.sql:11`, com o comentário *"50 MB, the Supabase Free plan cap. Raise it when the plan changes."* A **3.688.819 B por cena de 5 s**, o teto teórico é **14 cenas**; o `TETO_CENAS = 10` de hoje passa com **30% de folga**. O gate soma e recusa **com o número**, antes de montar — enquanto o teto está folgado, e não no dia em que apertar.

#### A dependência, por escrito antes do `package.json`

`mediabunny` **1.55.6**, `github.com/Vanilagy/mediabunny`: 7.084 ★, 292 forks, não arquivado, 177 versões desde 16/06/2025, seis lançamentos em 17 dias, último push **no dia da medição**. **Zero dependências de runtime** — as duas do `package.json` dele são pacotes só de tipos, sem `main`. **O risco real é um mantenedor só**, e é o único que sobra.

**A licença é MPL-2.0, e o que ela obriga é por arquivo:** se alterarmos **os arquivos da própria biblioteca**, esses arquivos alterados continuam MPL-2.0 e têm de ficar abertos. **O nosso código não é afetado** — nem por importá-la, nem por distribuí-la junto. É o que torna o plano B viável em vez de teórico.

**Se ela sumir, o plano B está escrito:** (1) **copiar o código para dentro do repo** — permitido pela licença, e com zero dependências isso é **um arquivo, não uma árvore** (alterações nossas nesses arquivos ficam MPL-2.0, que é um preço conhecido e pequeno); (2) a versão fixada continua baixável, porque o npm não deixa despublicar depois de 72 h; (3) **`ffmpeg-static`**, o perdedor desta fase, que não deixou de existir por ter perdido. **A montagem fica atrás de uma função nossa** — trocar o motor é reescrever essa função, não caçar chamadas pelo código.

📌 **Aprovada pelo Jorge em 03/09/2026, cravada em `1.55.6` — sem caret.** Um `^` deixaria o npm trazer sozinho a próxima 1.56 de um projeto que lançou seis versões em dezessete dias, e o que a diligência mediu foi **esta** versão. A atualização passa a ser um gesto, com leitura do changelog, e não um efeito colateral de `npm install`.

📌 **E uma correção de diagnóstico, que vale mais que o resto:** o achado (c) de 02/09 dizia que *"o `produto` da ficha não entra no prompt"* como se fosse esquecimento. **Não é.** O `scene-prompt.ts` **declara a decisão no próprio arquivo**: o produto não vira nada no bloco porque `storyboard_scenes.produto` é texto livre e **produto virou card de canvas em 10/08/2026** — não há linha para uma FK apontar, e o bloco manda conectar um Input de Produto *"em vez de fingir que resolveu"*. O fato observado continua de pé (a cena 3 saiu errada); **a causa atribuída não.** Uma decisão consciente de 10/08 e um defeito de 02/09 não são a mesma coisa, e tratar a primeira como a segunda **reverteria uma escolha sem ninguém discutir a escolha**. Por isso o `fix:` do §9 começa por **escolher entre três caminhos** — o texto livre no prompt, a Máquina exigindo um Input de Produto, ou a tela avisando que o campo não vira imagem — e não por um patch de uma linha.

---

### 03/09/2026 — ✅ O `fix:` do produto tem caminho escolhido: **nome não é foto**

Das três saídas que o §9 do [`plano-video-final.md`](plano-video-final.md) pôs na mesa, o dono escolheu a **(ii) com a (iii) dentro**, e **descartou a (i)**. A razão cabe em quatro palavras: **nome não é foto.** Pôr *"blusa da Mine"* no prompt faria o modelo **inventar uma blusa**, não vestir a **dela** — uma resposta plausível na tela e errada no produto, que é a mesma classe de engano do `-c copy` entregando um arquivo válido com a duração errada.

**O `fix:` tem três partes:** (1) a Máquina ganha o **Input de Produto**, com foto **e** descrição extraída entrando na geração — o desenho de 10/08 cumprido em vez de contornado, porque imagem é o que resolve consistência de produto, do mesmo jeito que a folha resolve consistência de personagem; (2) **enquanto ele não está conectado, a tela avisa** que o `produto` da ficha é só nome, e o aviso **morre no instante em que o Input aparece**; (3) **o Roteiro passa a exigir onde o produto está na cena** — *na mão*, *vestido*, *na mesa*.

📌 **A parte 3 tem uma prova no percurso de 02/09, e ela é desconfortável:** as cenas 1 e 2 nomeiam a peça na própria `acao` (*"retira a blusa da Mine"*, *"já com a blusa vestida"*) e **escaparam por sorte**; a cena 3 não nomeia, e saiu sem. Depender de o modelo de roteiro lembrar de vestir a personagem em toda ação é **depender de sorte uma vez por cena** — e com dez cenas a sorte acaba.

**O ritual é o outro, porque este tem dinheiro dentro.** Ele só se prova gerando, e agora são **dois** gestos pagos: o roteiro para provar a parte 3, a imagem para provar as partes 1 e 2. **Pior caso (R1): 1 roteiro (15 ⚡) + 1 imagem (75 ⚡) = 90 ⚡** — duas requisições, dois débitos, **sem lote e sem motorista no caminho**. Metade do dono obrigatória, etapa aberta e não commitada até ela chegar.

---

### 04/09/2026 — ✅ Fase 5 fechada: a Máquina vazia **cria** o Roteiro — e a tela achou o que 23 provas não pegariam

**A fase mudou de forma na execução, e a mudança tem nome.** O plano dizia *"a Máquina vazia **aponta** para o «Fluxo de Storyboard»"*. O que foi construído **não aponta: faz** — o botão «Criar o Roteiro ligado a esta Máquina» cria o Roteiro, o fio e o enquadramento, ali mesmo. **Apontar não servia:** o template cria **o par**, e quem está lendo aquela mensagem **já tem a Máquina** — mandá-lo ao menu lhe daria uma segunda, e o problema de quem tem duas Máquinas é pior que o de quem não achou o menu. O gesto certo é **a metade de trás do template**, e é isso que o `attachStoryboardToMachine` é.

**23 asserções estruturais, todas verdes** — o par criado, os dois handles, a geometria invertida (ΔX 212, ΔY 626), o `revision`/`saveStatus` que o autosave lê, **as três recusas** (Máquina já regida, id inexistente, id que não é Máquina) e o desvio de colisão. *(O relatório da véspera dizia 21; são 23, contadas na saída.)*

#### E então a tela achou um defeito que nenhuma prova estrutural pegaria

**Depois do gesto, os DOIS cards ficavam selecionados** — contra o que o store faz de propósito e contra o comentário que diz por quê. Não é estética: com dois selecionados, **a próxima tecla Delete apaga o par inteiro** em vez do card que a pessoa vê marcado.

**A causa foi medida, e o suspeito óbvio estava errado.** Não é a seleção por ponteiro do React Flow: um `button.click()` **sintético** — sem `mousedown`, sem `pointerdown`, sem ponteiro nenhum — selecionava a Máquina do mesmo jeito. Quem seleciona é o **evento `click` subindo até o wrapper do node**, e ele roda **depois** do nosso `set`. Conserto: `evento.stopPropagation()` no `onClick`, com o vermelho→verde medido no mesmo instrumento — o mesmo `.click()` passou a deixar **só o Roteiro** marcado.

📌 **O store estava certo o tempo todo, e é isso que faz o achado valer.** O harness monta o store **fora do React**: não existe wrapper de node para o evento subir, então a propagação **não é observável ali** — nenhuma prova estrutural pegaria isto, por mais que se escrevessem. **É o argumento concreto de por que a validação de tela da regra 8 não é carimbo:** ela não repete o que o harness já disse, ela cobre **a camada que o harness não alcança**. Sem ela, o defeito ia para produção com 23 provas verdes por cima.

**E dois cuidados que evitaram falso positivo:** as **2 exceções** que o overlay do Next acusou eram **do meu instrumento, não do app** — `d3-drag` recebendo um `MouseEvent` sintético sem `view` —, e o primeiro clique real **errou o alvo** (21 px de altura naquele zoom) em vez de o botão estar quebrado. Contar qualquer um dos dois como defeito teria mandado consertar o que não estava errado.

---

### 04/09/2026 — ✅ A fronteira da montagem é **bytes**, e o produto não sabe que a `mediabunny` existe

`montarVideo` recebe `{ rotulo, arquivo: Uint8Array }` — **nunca** um `Source` da biblioteca. A única linha do produto que nomeia uma classe da `mediabunny` está dentro do próprio módulo, e é o `BlobSource` que embrulha esses bytes.

**Por que isso é desenho, e não conveniência.** O plano B da Fase 0 está escrito: se a biblioteca sumir, (1) copia-se o código para dentro do repo — a MPL-2.0 permite, e com zero dependências é *um arquivo*; (2) a versão cravada continua baixável; (3) sobra o `ffmpeg-static`, o perdedor da Fase 0. **Esse plano B só é barato enquanto trocar o motor for reescrever UMA função.** Com `Source` na assinatura, cada chamador — a rota, o portão, o harness, e o que vier — passa a importar a biblioteca; trocá-la deixaria de ser reescrever uma função e viraria caçar chamadas pelo código. **O plano B teria virado teórico sem ninguém notar o dia em que isso aconteceu.**

📌 **Um harness descobriu o sintoma; a decisão é de outra natureza.** Com `Source` na fronteira, o script de prova instanciava a cópia **dele** da `mediabunny` (o scratchpad tem a sua) e o módulo usava a **do repositório**: duas cópias, `instanceof` falhando, e um clipe perfeitamente legível voltando como `clipe_ilegivel`. Dava para consertar em dez segundos alinhando as duas cópias — e teria sido consertar o teste em vez de ouvir o que ele disse. **O que ele disse é que a fronteira vazava**, e o mesmo vazamento chegaria à rota e ao portão pela porta da frente, onde não haveria dois `node_modules` para denunciá-lo.

**E há uma segunda coisa que a fronteira em bytes resolve:** o gate de tamanho passou a ser **duas portas**. `cabeNoBucket(bytesDeclarados)` responde *"cabe?"* lendo só `assets.byte_size`, **sem baixar um byte** — é o que a rota chama antes de pedir qualquer coisa ao Storage; e `montarVideo` refaz a conta com os bytes de verdade, que é de graça e cobre o dia em que o banco e o arquivo discordarem. Com `Source` na fronteira essa separação não existiria: para saber o tamanho já seria preciso ter a fonte na mão.

---

### 04/09/2026 — ⚠️ O `aspectRatio` numérico derrubou o canvas inteiro: valor vindo do `jsonb` não é confiável **nem quando fomos nós que escrevemos**

A montagem gravou `716/1284` — um **número** — num campo que o cartão de Resultado lê como **texto** (`"9:16"`, que vira CSS por `.replace(":", " / ")`). O `.replace` estourou, o `<ResultNode>` caiu, e o `ErrorBoundary` levou **o canvas inteiro**: a pessoa via *"Algo deu errado. Não conseguimos carregar esta tela."*

**E o servidor tinha feito tudo certo.** O filme estava no Storage, a linhagem no banco com as três peças na ordem, o extrato parado. A única coisa quebrada era um campo de proporção.

📌 **A lição não é "valide entrada de usuário" — é mais estreita e mais desconfortável.** `workflows.graph` é `jsonb`, e o que está lá dentro foi escrito por **alguma versão do nosso próprio código**. O grafo salvo sobrevive ao deploy que consertou quem o escreveu: depois do conserto, o valor ruim continuava no banco, e recarregar a página continuava derrubando a tela. **Um campo lido do `jsonb` é entrada externa mesmo quando a fonte é a gente** — a invariante da casa já mandava Zod em toda leitura de `jsonb`, e este cartão lia direto.

Consertados os dois lados: quem escreve manda `"716:1284"` (**a medida, não um preset** — 716×1284 não é 9:16 exato), e quem lê passou a coagir. **Um cartão pode aparecer quadrado; jamais derrubar a tela.**

📌 **Terceira vez nesta sessão que a tela achou o que prova estrutural não pegaria.** As três, em ordem:

| # | o defeito | por que o harness não pegaria |
|---|---|---|
| 1 | o gesto da Fase 5 deixava **os dois cards selecionados** | o harness monta o store **fora do React** — não há wrapper de node para o `click` subir |
| 2 | o cartão do filme desenhava **`<img>` apontando para MP4** | nenhuma asserção de store olha para o que o DOM renderiza |
| 3 | **este** — número no `aspectRatio` derrubando o `ErrorBoundary` | idem, e o valor só existe **depois** de a rota responder |

**As três moram na mesma camada:** entre o dado correto e o pixel. Prova estrutural cobre o dado; a tela cobre o pixel. *A régua da regra 8 manda validação de tela onde não há dinheiro — e nas três vezes ela pagou o próprio custo.*

---

### 04/09/2026 — ⚠️ A armadilha do `dev` sobrevivente aconteceu de novo — e eu quase gravei a lição errada

**A parte que se confirmou:** a notificação disse `killed` e o processo estava de pé. `netstat` mostrou o **PID 23940** ouvindo na 5599, com 364 MB e duas conexões `ESTABLISHED` do Chrome; `curl` respondeu **307 em 0,08 s**. Segunda ocorrência medida da armadilha escrita em 02/09, e ela continua valendo: **conferir a porta em vez de acreditar no aviso.**

📌 **A parte que eu concluí errado, e quase escrevi no `CLAUDE.md`:** que o sobrevivente ficava **"cego"** — que o shell morto levava o `> arquivo 2>&1` junto e o `next dev` seguia servindo sem escrever nada. Eu tinha "medido": o log estava congelado e o meu `curl` não aparecia nele. Cheguei a redigir o parágrafo, com procedimento novo e tudo.

**O que me salvou foi subir um servidor limpo e ver o MESMO sintoma.** Um processo recém-nascido, com a tarefa viva segurando o redirecionamento, também não escrevia. Duas causas não explicam um sintoma que aparece nos dois; a explicação tinha de ser outra.

**E era a sonda.** O `curl` ia para `/studio`, que responde **307 do proxy** — e um 307 do proxy **não escreve linha nenhuma**. Medido: **40 requisições** a `/studio` renderam **26 bytes** de log; **uma** a `/login` rendeu **2.701**, com as linhas de requisição e o rastro das Server Actions. O log nunca esteve cego; a minha maneira de perguntar é que não produzia resposta.

📌 **A lição que fica é sobre instrumento, não sobre processo:** *"o log não cresceu" só significa alguma coisa se o pedido que você fez deveria tê-lo feito crescer.* Uma sonda que não gera o sinal que ela procura confirma qualquer hipótese que se queira — e esta ia entrar no arquivo lido em toda sessão, mandando matar servidores sadios. **É a segunda vez que uma conclusão apressada quase vira regra permanente ali** (a primeira foi a permissão do Chrome, corrigida em 28/08).


---

### 04/09/2026 — 🚨 INCIDENTE: o canvas abre sem os vínculos — e é DEV-ONLY, medido

Ao começar a Fase 4 pela medição — como o plano manda —, a hipótese escrita caiu. Ela dizia `handleBounds` medidos depois do render; isso produziria arestas **sem `path`**. O que existe é **zero elementos**: o container `.react-flow__edges` nasce vazio, e o React Flow **não avisa nada**.

**Onde elas se perdem.** O banco tem 27 nodes e 23 arestas; a tela desenhou 27 nodes e nenhuma aresta. Rodei o `parseGraph` **de produção** contra o grafo real: **preserva as 23**. Então o sumiço é depois dele. E a prova de que o **store** está vazio veio do próprio produto: as duas Máquinas diziam *"(sem roteiro)"* — elas resolvem o Roteiro por `findGoverningBoard(edges, id)`, e sem aresta não acham.

📌 **Por que virou incidente e não item de acabamento.** `"position"` está em `PERSISTED_NODE_CHANGES` e o autosave grava `edges: store.edges`. **Um arrasto salvaria 0 arestas por cima das 23** — calado, sem confirmação, sem desfazer. Não aconteceu: o banco seguiu em 23, versão 2012, salvo antes da investigação; carregar não suja o canvas, e ninguém arrastou.

📌 **A primeira versão da trava era cega justo onde precisava enxergar.** Eu comparei contra *"quantas o `loadWorkflow` recebeu"*. Se as arestas se perdem **antes** do load, ele recebe zero, guarda zero, e a trava conclui *"este canvas sempre teve zero"* — passaria batido no caso exato que a motivou. **A régua não pode compartilhar o defeito com o dado medido.** A trava passou para o servidor, que lê a linha do banco; a do cliente ficou como primeira porta, para poupar uma ida à rede quando a carga foi boa.

**E a exceção é obrigatória**, porque encolher é legítimo por **três** portas: o ✂ do fio de cena, o `remove` de aresta, e **apagar um node** — que leva os fios dele **sem gerar evento de aresta nenhum**. Uma trava que só olhasse a contagem transformaria *apagar* em *não dá para apagar*. Por isso a pergunta não é *"diminuiu?"* e sim *"diminuiu sem ninguém ter mandado?"*.

📌 **E a medição em produção mudou a classe do incidente.** Tudo até ali fora na 5599, que roda com **StrictMode**. Em `creator-tks-labs.vercel.app`, mesmo projeto, sessão do dono, nada arrastado: **27 nodes e 20 arestas desenhadas** — as 20 válidas, com as 3 órfãs corretamente fora —, e a Máquina achando «Liquidificador Potente em Oferta Relâmpago».

> **O incidente é DEV-ONLY. Produção nunca perdeu nada.**

O StrictMode sobe para primeiro suspeito: ele monta, desmonta e remonta **só em desenvolvimento**, e um cleanup que zere arestas depois de uma carga assíncrona produz exatamente este sintoma e só ali. **A trava foi para produção assim mesmo** — ela custa uma leitura por gravação e recusa uma classe inteira de perda silenciosa, inclusive a que ainda não sabemos causar. *Uma trava só é barata antes de ser necessária.*

**E respinga no plano:** a Fase 4 nasceu de *"19 arestas válidas desenham zero"*, medido em 02/09 **no dev**. Produção desenha 20 de 20 hoje, no mesmo projeto. Não dá para provar retroativamente — mas **o item 1 da Fase 4 provavelmente nunca existiu como defeito de produto**, e a linha dela ficou só com o item 2. *A lição é velha e voltou: **onde a medição foi feita é parte da medição**.*

**O plano da causa raiz está escrito no §11 do [`plano-video-final.md`](plano-video-final.md)**, não executado hoje, pela regra 9 — a pergunta é *"quem escreve `[]`"*, não *"por que não desenha"*.


---

### 06/09/2026 — ✅ O «incidente dos vínculos» ENCERRADO: não era incidente, era artefato de medição

**A causa raiz, medida dos dois lados.** O React Flow só desenha aresta depois de **medir** os nodes, e ele mede por `ResizeObserver`. **Em aba que nunca foi pintada o Chrome não faz layout**: o observer não dispara, os 27 nodes ficam em `style.visibility: hidden` — a marca do React Flow para *"ainda não medi este node"* —, e **sem posição de handle não existe aresta para desenhar**. O container `.react-flow__edges` fica vazio e o React Flow não avisa nada, porque do ponto de vista dele não houve erro.

**A tabela que decide.** Mesma URL, mesmo projeto, mesma espera de 7 s. A **única** variável é se houve um `screenshot` (que pinta a aba) entre a navegação e a leitura:

| build | pintada? | nodes no DOM | arestas no DOM | `visibility:hidden` | **store nodes/arestas** |
|---|---|---|---|---|---|
| dev — StrictMode **ligado** | não (×3) | 27 | **0** | **27** | **27 / 23** |
| dev — StrictMode **ligado** | sim | 27 | 19 | 0 | **27 / 23** |
| prod — StrictMode **desligado** | não (×2) | 27 | **0** | **27** | **27 / 23** |
| prod — StrictMode **desligado** | sim | 27 | 19 | 0 | **27 / 23** |

📌 **O interceptador do §11 (a) foi escrito, rodou em ≥ 12 cargas e a resposta dele é «ninguém».** A pergunta era *"quem escreve `[]`"*: `🚨 ARESTAS A ZERO` = **0**, e o store esteve em **27 / 23** em toda medição, dev e produção. **A premissa do incidente era falsa.**

📌 **O StrictMode está inocente, e isso é medido, não argumentado.** O build de produção local não o tem — a sonda mostra `efeito loadWorkflow` **uma vez, sem `cleanup`**, enquanto o dev mostra `efeito → cleanup → efeito` — e **reproduz o sintoma igual**. Pela régua escrita no §11, *"se zerar, a hipótese cai"*. Ela caiu; e com ela cai a **classe**: nunca foi dev-only, era **aba-não-pintada**. Produção desenhou 20 de 20 em 04/09 porque o Jorge estava **olhando para a tela**.

📌 **E a medição tinha de mudar de lugar para poder ser feita.** Ler a tela pela extensão **ativa a aba** — e ativar a aba é exatamente a variável em teste. A medida mudaria o medido. A saída foi a página **medir a si mesma**, em marcos de 1/3/6/10 s guardados num objeto que só é lido depois. *Um instrumento que perturba o fenômeno confirma qualquer hipótese que se queira — é a mesma lição da sonda que não gerava log, de 04/09, duas entradas acima.*

#### A reclassificação, e o erro de inferência que a produziu

**A entrada de 04/09 acima está corrigida por esta:** não houve incidente. Não houve perda de dado em nenhum momento, em nenhum ambiente. O que houve foi **uma medição feita numa aba que o navegador nunca pintou**, e uma conclusão tirada dela.

📌 **O erro tem nome: «as duas Máquinas dizem "(sem roteiro)" ⇒ o store está vazio».** Eu inferi o estado do **store** a partir do que a **tela** mostrava. Hoje, no estado falho reproduzido, contei as ocorrências de «Nenhum roteiro ligado» na página: **zero** — e o store tinha as 23. **Toda afirmação sobre o store lê o store.** A sonda ganhou `window.__STORE__` exatamente para separar *"a tela não desenhou"* de *"o dado não está lá"*, que é a distinção que faltava.

📌 **E respinga na Fase 4 · item 1: ele nunca existiu.** Os *"19 arestas válidas desenham zero"* de 02/09 são, hoje, **exatamente os 19 que uma aba pintada desenha no primeiro segundo** (o vigésimo aparece logo depois). Em 04/09 isso era «provavelmente»; agora é medido dos dois lados, e a linha da Fase 4 fica só com o item 2.

#### A trava do grafo FICA — e o porquê dela muda

A trava nasceu para um incidente que a medição diz não ter existido. **Ela fica assim mesmo**, e por uma razão que sobrevive à reclassificação: **ela põe o servidor como juiz.** A régua mora na linha do banco, e não em quantas arestas o navegador acha que carregou — que era o erro da primeira versão, e é o mesmo erro de método da inferência acima: *a régua não pode compartilhar o defeito com o dado medido.*

⚠️ **E aqui uma precisão que o registro exige, porque o diário não pode guardar um porquê que não foi provado.** O achado do HMR (abaixo) é a razão nova mais forte para a trava existir — mas **o caminho «arrasto grava `[]` por cima de 23» não foi demonstrado**: no estado medido o store novo nasce com `projectId: null`, o `FlowCanvas` cai no ramo do canvas em branco, **não há React Flow para arrastar**, e o `write()` do autosave sai cedo em `if (!projectId) return`. O que está provado é a **classe**: *o navegador pode segurar um store que não é o documento*. A trava recusa gravação de uma sessão nesse estado, custa uma leitura por gravação, e continua sendo o que era — **seguro barato**. *Uma trava só é barata antes de ser necessária.*

#### Achado lateral, medido: editar `store.ts` com a página aberta apaga o canvas

Página sã (27 nodes, 20 arestas). Um comentário acrescentado ao fim de `src/lib/canvas/store.ts`; o dev recompilou em 781 ms. Resultado: **0 nodes, 0 arestas, e `.react-flow` inexistente** — e a sonda **não acusou perda nenhuma**, porque não houve: o `create()` do zustand rodou de novo e nasceu um **segundo store, vazio**. O antigo continua íntegro; ninguém mais olha para ele. O `FlowCanvas` re-renderizou lendo o novo, e o efeito que semeia tem dependência `[]` — o React Refresh preservou o estado do componente em vez de remontá-lo, então **o efeito nunca mais rodou**.

É a memória `fast-refresh-esvazia-store` (17/08/2026) **com o mecanismo medido**: não é *"o store some"*, é *"nasce um segundo store e o primeiro fica órfão"*. Tocar `machine-node.tsx` **não** faz isso (27/20 intactos). **Recarregar resolve, e é a única coisa que resolve.**

📌 **Backlog nomeado, decidido pelo dono:** re-semear o canvas quando o store nasce vazio com `props` boas é **ferramenta de desenvolvimento**, não produto — some no build. Custa uma peça a mais no caminho da carga, que é o caminho mais sensível que existe aqui. Fica anotado, não feito.

#### A lição vira MECANISMO, não frase — decisão do dono

A armadilha já estava escrita — *«NADA de canvas vale em aba escondida»*, 18/08/2026 — e mordeu assim mesmo, por três semanas, produzindo um incidente, uma trava de servidor e uma fase inteira do plano. **Uma frase num arquivo não é uma trava**, exatamente como o `SAI ANTES DO COMMIT` não era antes de virar `git grep`.

Então: **toda leitura de número do canvas passa a AFIRMAR que a aba foi pintada** — `document.visibilityState === "visible"` **e** um `requestAnimationFrame` efetivamente disparado — e **recusa a leitura** se não for o caso. Está no `CLAUDE.md`, na régua da regra 8, onde a validação de tela é decidida.


---

### 06/09/2026 — Fases 4·2, 6 e 7: as três telas que mentiam sobre o que o banco diz, e o mini-ciclo «O vídeo final» FECHA

As três são a mesma família, e a família tem nome desde o §4 do plano: **a tela mente
sobre o que o banco diz.** Nenhuma gasta. **0 ⚡ nas três.**

#### Fase 4 · item 2 — o cartão do filme diz de que peças ele é feito

A linhagem existia só no banco. `on delete set null` anula a peça quando o clipe é
apagado, e **o filme continua inteiro** — os bytes dele são dele —, mas o cartão não
tinha como dizer que a posição 2 veio de um clipe que não existe mais.

📌 **A regra é uma frase, e ela é o oposto do instinto: a posição nunca some.** Filtrar a
peça anulada seria a tentação óbvia; um buraco na numeração obriga quem lê a adivinhar se
faltou uma peça ou se o filme só tinha duas. É o mesmo argumento que fez a coluna ser
**anulável** em vez de a linha ser apagada. **Prova vermelho→verde com a implementação
ingênua rodando ao lado:** produção 9/9, ingênua 6/7 vermelhas. *Um teste que só passa não
prova que estava testando.*

📌 **A linhagem é lida do BANCO, não guardada no `data` do node** — e é isso que faz o
cartão **de 04/09**, salvo num grafo escrito antes desta fase existir, mostrar as três
peças. Uma cópia no grafo só existiria para poder discordar da linha em `assets` no dia em
que uma peça fosse apagada, que é exatamente o dia que a fase atende.

**O que ficou por provar, e está dito na evidência:** a frase «peça removida» **não foi
exercitada contra o banco vivo**, porque não existe caminho de produto para apagar um
asset — é o backlog que nasceu nesta mesma sessão — e os dois filmes do acervo
compartilham os mesmos três clipes.

#### Fase 6 — 📌 a premissa da auditoria de 02/09 estava errada

O plano dizia que uma cena **em voo** caía no `else` do ternário e era anunciada como
*"falhou neste lote"*. **Não cai.** `if (cena.video === "gerando") return { motivo:
"gerando" }` responde **antes** da guarda, e está no arquivo desde que ele nasceu, no
commit `7eb2050` de **31/08** — dois dias antes da auditoria. *A auditoria leu o ternário
isolado e concluiu sobre um caminho que a linha de cima já cobria.*

**O defeito real era o `nenhum`**, e ele é mais comum que o descrito: uma cena entra em
`jaTentadas` **antes** de a requisição voltar, então **toda cena de todo lote** passa por
ele na janela entre despachar e o banco reconhecer. E uma submissão **recusada** — saldo
que acabou na vez dela, provedor fora do ar — fica ali até o lote fechar. Nos dois casos,
"falhou neste lote" acusa de fracasso um trabalho que **não produziu registro de fracasso
nenhum**. Regra cumprida: **«falhou» só quando o banco escreveu `failed`**; o resto é
*"enviando…"*, **em cinza** — em amarelo continuaria dizendo que algo está errado, que é a
mentira que a frase existe para desfazer. Quatro estados percorridos, 4/4, zero submissão.

#### Fase 7 — aprovar não é editar, e `status` não está no tipo

`saveScene` carimbava `edited_at` em toda gravação, e aprovar é uma gravação: **aprovar
acusava de "editada à mão" quem só aprovou.** O estrago não é estético — é a coluna que a
confirmação de "gerar de novo" conta em voz alta antes de substituir, e **uma coluna de
auditoria que marca todo mundo não distingue ninguém**.

📌 **A regra virou tipo, não comentário.** `status` **não existe** em `ConteudoDaFicha`:
quem tentar compará-lo não compila. Era possível ignorá-lo na comparação com um comentário
pedindo cuidado — e a casa já sabe que **um comentário não é uma trava**, do `SAI ANTES DO
COMMIT` ao `git grep`.

📌 **E a comparação é sobre o valor NORMALIZADO**, não sobre o cru do formulário. Medido ao
vivo: três espaços digitados no fim de `movimento`, gravação feita, `movimento` idêntico ao
de antes, `edited_at` intacto. Comparar o cru carimbaria a ficha por uma diferença que o
próprio `update` apaga.

**Cinco gravações reais pelo diálogo, com o banco lido nos dois instantes:** aprovar →
`edited_at` nulo; desaprovar → nulo; espaços → data velha intacta; duração 5→6 → data nova;
6→5 → data nova. `updated_at` andou nas cinco — não é o `update` que deixou de rodar, é só
o `edited_at` que deixou de ser tocado. E o Roteiro seguiu dizendo **«1 ficha foi editada à
mão»** o percurso inteiro.

📌 **Achado lateral, de graça:** `edited_at` sai ~2 s **depois** de `updated_at`. São
relógios diferentes — o do banco, por trigger, e o do Node, por `new Date()`. E o
comentário do `actions.ts` diz *"com o relógio do banco (`now()`)"*: **descreve uma
intenção que o código nunca teve**. Anotado, não consertado — a pergunta desta fase é
*quando* carimbar, não de quem é o relógio.

#### O mini-ciclo fecha

Fases 0, 5, 1, 2, 3, a PARADA aprovada pelo dono, 4·2, 6 e 7. **De três clipes pagos, um
arquivo** — e agora o cartão dele diz de que peças é feito. Nada neste mini-ciclo gastou um
Spark depois da Fase 1.


---

### 06/09/2026 — ⚠️ A armadilha do `dev` sobrevivente, TERCEIRA ocorrência — e desta vez pela MEMÓRIA

A notificação disse **`killed`**, com o motivo escrito: *"was stopped because the system is running low on memory"*. O `next dev` estava **de pé**.

| sonda | resultado |
|---|---|
| `netstat` na 5599 | **LISTENING**, PID **19740** |
| `GET /login` | **200**, em ~95 ms |
| o log ainda cresce? | **sim** — 21.641 → 21.799 bytes, com as duas linhas `GET /login 200` |
| memória do processo | **183 MB** — normal para um `next dev` |

**A novidade não é o processo sobreviver — isso já era regra desde 02/09.** É *o que* morreu: nas duas primeiras vezes foi o shell que segurava o comando; aqui foi o **próprio supervisor de tarefas de fundo**, por pressão de memória do sistema, e ele derrubou o invólucro sem derrubar o `node`.

📌 **E a regra corrigida em 04/09 pagou o próprio custo pela primeira vez.** Naquele dia eu quase escrevi no `CLAUDE.md` que o sobrevivente ficava *"cego"* — que o log morria com o shell. Estava errado: a sonda é que não gerava o sinal que procurava. Desta vez eu **medi com a rota certa** (`/login`, que responde 200 e escreve) em vez de supor pelo `/studio` (307 do proxy, que não escreve linha nenhuma) — e o log estava vivo, com o redirecionamento intacto. **A lição de 04/09 era sobre o instrumento, e o instrumento funcionou.**

**A decisão do dono, e ela é sobre dinheiro:** *"um servidor que o sistema já tentou matar não passa a noite ligado"*. Ele foi morto e a porta conferida — sem `LISTENING`, e `curl` a `/login` devolvendo `000`. **As duas sondas, porque uma só já enganou esta casa três vezes.**

**O porquê é o percurso pago que vem a seguir.** A imagem é síncrona (invariante 1): um servidor que cai **no meio** do clique pode ter debitado e perdido a resposta — o Spark sai, a linha fica em `generations`, e o cartão não aparece. Recuperável, e confuso na hora. **Um processo que o sistema marcou para morrer não é onde se gasta 90 ⚡.**

---

## Frente A′ — o `fix:` do produto

### 07/09/2026 — ✅ A FRENTE FECHA: a foto do produto chega ao provedor. E o vestido tinha outra causa.

**O que estava em jogo.** Em 03/09 o dono decidiu que *nome não é foto*: pôr *"blusa da
Mine"* no prompt faria o modelo **inventar** uma blusa em vez de vestir a **dela**. O `fix:`
tinha três partes — a Máquina ganha o Input de Produto, a tela avisa enquanto ele não está
conectado, e o Roteiro passa a exigir **onde** o produto está na cena.

**As cinco fases estruturais, 86 asserções:** P1 o fio vivo alcança a Máquina (**9/9**, com
o predicado antigo rodando ao lado e vermelho); P2 a conta de vagas recusa antes de gastar
(**13/13**); P3 os três estados do produto e a emenda no portão (**27/27**); P4 o Roteiro
exige a posição (**13/13**); e P5, escrita em 07/09 quando o dono mudou a premissa para um
**projeto novo criado pelo template**, a Máquina nascida do «Fluxo de Storyboard»
(**24/24**).

📌 **A P5 existiu porque a premissa mudou, e a pergunta que ela responde não era retórica.**
As P1–P4 usaram uma Máquina montada à mão no harness. *A Máquina que nasce do template é a
mesma Máquina?* É — e não por semelhança: `addStoryboardMachine` cria o node com
`type: MACHINE_TARGET`, e esse é **o mesmo membro** de `ATTACHING_TARGETS` que a P1 abriu. O
alcance é por **tipo de node**, não por origem, não por identidade, não por como o node
entrou no canvas. *Ler o código dizia isso; a P5 mediu.*

#### A prova do dono, e ela é do banco — não da tela

O percurso custou **90 ⚡ — o pior caso exato**, escrito antes do primeiro clique (R1):
1 roteiro (15) + 1 imagem (75). Saldo 3.280 → **3.190**.

**E o dono não aceitou a tela como prova.** A imagem saiu com um **vestido azul-marinho**
onde a foto é uma **blusa azul** — cor e manga batendo, a peça não. A pergunta certa foi
dele: *a tela não distingue «a foto chegou e o modelo desobedeceu» de «a foto não chegou»*.
Uma dessas é a frente provada; a outra é defeito. **O banco distingue.**

`generations.params` da cena 2 (`0cf3f069`):

```json
"reference_asset_ids": [
    "2c88aadb-9cdf-474a-864b-c4b95a88ef83",
    "06778db7-8a84-4fcb-88ab-1f19e0a69743"
]
```

`2c88aadb` é a **folha completa da @luna v4** (bate com `entity_versions`); `06778db7` é um
**upload de 07/09 às 13:15:47**, em `…/references/`. E o `prompt_compiled.structure`
fecha o elo com o card:

```json
"referencias": [{
    "tipo": "produto", "origem": "input", "ordem": 2,
    "asset_id": "06778db7-8a84-4fcb-88ab-1f19e0a69743",
    "grupo": { "rotulo": "blusa-azul-de-linho-manga-curta",
               "grupo_id": "63989469-7f51-4464-9ba7-5ca20f3f2dd8" },
    "diretiva_en": "Use the product shown in reference image 2, faithfully",
    "fidelidade_en": "Reproduce the exact product shown in reference image 2 — same colors, pattern, materials and details, without alteration"
}],
"referencias_mudas": null
```

O `grupo_id` **é o id do node `input-product`** no grafo, e `referencias_mudas: null` diz que
a chave estava ligada. **A foto sai do card, atravessa a Máquina, entra no payload como
imagem 2 e é anunciada com duas diretivas de fidelidade.** As partes 1 e 2 estão provadas.

#### A NOTA da frente — por que saiu um vestido *(nota, não pendência)*

**A fidelidade não faz parte desta frente e não está provada.** Mas a causa apareceu no
mesmo texto compilado, e ela não é do motor: **a palavra «blusa» nunca chegou ao modelo.**
O prompt final não contém *blouse* em lugar nenhum. Contém isto:

> «She adjusts **the hem** of the piece … slowly turns her body … to show the fabric»
> «**Full-body shot**, entire figure visible from head to toe.»

`hem` é **barra/bainha** — vocabulário de vestido e saia. Três coisas somadas, e nenhuma
delas é a Máquina:

1. **O nome do card não vira palavra no prompt.** *"blusa-azul-de-linho-manga-curta"* viaja
   como `grupo.rotulo`, que é **metadado de auditoria**, e não entra no texto em inglês.
2. **A descrição do card estava vazia** (`instrucao: null` → `instrucao_en: ""`). É o campo
   desenhado justamente para dizer *"blusa de linho, manga curta, comprimento na cintura"*.
3. **O Roteiro escreveu «a barra da peça»** — e a P4 o ensinou a dizer *onde* o produto
   está, não *o que ele é*.

Sem 1 e sem 2, a **única** fonte da forma da peça era a foto — contra *"hem"* e *"da cabeça
aos pés"* no texto. **É a parte 3 encostando num vizinho:** o Roteiro passou a dizer onde o
produto está, e agora se vê que falta dizer o que ele é.

> ### O endereço da próxima frente
> **O produto precisa dizer O QUE É, não só onde está.** Dois caminhos, não excludentes:
> **(a)** o nome do card vira **palavra no prompt**, e não só rótulo de auditoria;
> **(b)** a descrição do card nasce com **valor padrão derivado do nome** — quem escreve
> *"blusa azul de linho manga curta"* no nome já disse o que precisa ser dito, e um campo
> vazio ao lado de um nome cheio é a informação existindo e não viajando.

#### Dois fatos provados AO VIVO, de graça, no caminho

**1 · Recusa do provedor NÃO debita.** O primeiro ↻ voltou recusado (`a10f13c0`), com
`cost_charged_cents = 0`, `sparks_charged = 0`, e **nenhuma linha no ledger** — as únicas
duas de 07/09 são a do roteiro (−15) e a da imagem que ficou pronta (−75). A regra do
CLAUDE.md diz que *fila é intenção, ledger é fato*; aqui foi um provedor recusando depois da
submissão, e o efeito é o mesmo: **quem não entrega não cobra.** *Antes disto, a regra estava
provada por simulação; agora está provada por um 400 real.*

**2 · O filtro que barrou é do Google, e a mensagem é verbatim.** A linha gravada:

```
"the provider declined to draw this: 400 Image generation blocked due to
 safety violations. Please modify your input and retry."
```

O prefixo é da casa (`src/lib/providers/google.ts:258`); **o resto é o corpo da resposta do
provedor, copiado sem reescrita** — *"a message we write ourselves can only repeat what we
already assumed"*. É a invariante 7 em funcionamento: recusa de política é erro **esperado**,
com mensagem clara. **Nada nosso bloqueou**, e a mesma requisição, repetida, passou 58
segundos depois — com o payload idêntico, byte a byte.

#### Três achados de tela, do percurso — backlog de UI, 0 ⚡

Nenhum toca dinheiro; os três foram vistos pelo dono enquanto fazia a metade dele.

| # | o que está errado | por que importa |
|---|---|---|
| a | **o scroll dentro do diálogo de cena rola o CANVAS**, não o diálogo | ler uma ficha longa exige sair do gesto natural, e o canvas se move por baixo |
| b | **o botão do portão diz «Gerar de novo» em cena que nunca teve imagem** | *"de novo"* é uma afirmação sobre o passado, e ela é falsa na primeira vez. **«Gerar»** na primeira; **«Gerar de novo»** só após falha ou com imagem existente |
| c | **a recusa não nomeia o filtro** | a mensagem deve dizer **«bloqueada pelo filtro do Google»** — quem lê precisa saber que a recusa é do provedor e que reescrever a frase é o caminho |

#### O que muda numa Máquina nascida do template — medido, e o dono precisava saber antes

Três diferenças que o percurso do filme não tinha, achadas ao preparar a sequência:

- **O Roteiro do template nasce com 6 cenas**, não 3 (`clamp(data.cenas ?? 6, …)`). Com 6
  sem imagem, o botão do lote ofereceria **450 ⚡** — e o aviso que o dono pediu falava em
  225, que era o número do projeto do filme. **Um aviso com o número errado é um aviso.**
- **Projeto novo nasce com o Arsenal vazio** — medido: «Prova · C3 Fase 4» tem 0 entidades
  vinculadas. Vincular a personagem virou passo 0 da sequência.
- **@luna v4 é a única personagem com folha completa** das oito ativas. É ela que reserva a
  imagem 1 e ancora a identidade.

Evidência: `scratchpad\evidencias\fix-produto-p1-p4\numeros.md`,
`scratchpad\evidencias\fix-produto-p5-template\numeros.md` e
`a-foto-chegou-ao-provedor.md`.

### 07/09/2026 — Os três itens de UI do percurso da frente A′ — ✅ FECHADOS, 0 ⚡

Três defeitos que o dono viu **enquanto fazia a metade dele**, e nenhum toca dinheiro. Vão
juntos porque nasceram do mesmo percurso e porque separá-los daria três commits de uma
linha cada.

#### (a) Rolar a ficha rolava o CANVAS

**A causa é sutil e vale escrever:** um `<dialog>` modal vive na **top layer** do
navegador, acima de qualquer z-index — mas *top layer é pintura, não parentesco*. Na
árvore do DOM ele continua **dentro do node**, e o `wheel` borbulha até o painel do React
Flow, que o lê como **zoom**. Quem rolava uma ficha longa via o canvas afastar-se por baixo
do modal.

**O conserto é uma classe:** `nowheel`, a que o React Flow procura com `closest()` antes de
tratar o evento — o mesmo idioma do `nodrag` que os cards já usam. Vai no `<dialog>`
inteiro, e não só na área rolável, para cobrir ficha, cabeçalho e rodapé de uma vez.

**Vermelho→verde medido, mesmo gesto (5 cliques de roda), com e sem a classe:**

| | com `nowheel` | sem `nowheel` |
|---|---|---|
| `dialogo.scrollTop` | 0 → **561** *(até o fim)* | 0 → 500 |
| `canvas.transform` | **string idêntica** | `scale(0.468879)` → **`scale(0.234439)`** |
| o canvas moveu? | **não** | **sim — o zoom caiu pela metade** |

📌 **Os outros quatro `<dialog>` do produto têm o mesmo buraco** — wizard, save-version,
sheet-editor, reference-picker, lightbox. Não foram tocados: o pedido era o diálogo de
cena, e alargar escopo em etapa de acabamento é como se perde o fio. **Anotado no backlog.**

#### (b) «Gerar de novo» numa cena que nunca teve imagem

*"De novo"* é uma **afirmação sobre o passado**, e numa cena sem imagem ela é falsa. O
custo de errar isso não é estético: **o botão cobra uma imagem**, e um rótulo que sugere
repetição convida quem está em dúvida a clicar achando que substitui algo — quando o que
ele faz é gastar pela primeira vez.

A regra virou `jaGerouAntes({ temImagem, houveFalha })`, no `machine-state`, com
tabela-verdade. **Lê o ESTADO da cena, e não a contagem de tentativas** — uma geração em
voo já conta como tentativa e ainda não produziu nem imagem nem recusa; chamar aquilo de
*"de novo"* seria a mesma mentira com outra roupa. O `title` do próprio ↻ tinha o defeito
gêmeo e foi junto.

Na tela, no mesmo trilho: cena 1 (0 tentativas) **«Gerar»**, cena 2 (com imagem)
**«Gerar de novo»**.

#### (c) A recusa não dizia de quem era o filtro

*"Bloqueada pelo filtro"* deixa em aberto se a trava é **nossa**, e manda a pessoa procurar
o defeito aqui dentro. Agora: **«bloqueada pelo filtro do Google»**, com o nome vindo de
`ai_providers.display_name` casado com o `generations.provider` **daquela linha** — nunca
com o provedor ativo de hoje, que pode já ser outro. Sem nome no catálogo, cai na frase
antiga, que continua verdadeira; e **nunca** vira *"do null"*.

A consulta ao catálogo **só acontece quando há falha para nomear** — no caso comum ela não
sai, que é a lição da Fase 5 do Egress sobre viagens.

> ### 📌 O achado: são DOIS provedores, e reaproveitar um poria o nome ERRADO
>
> O `typecheck` pegou uma **segunda** chamada de `Falha` que eu não tinha visto — a do
> **vídeo**. Numa mesma cena, a imagem sai do **Google** e o clipe sai da **fal**: usar ali
> o `provedor` da imagem nomearia o culpado errado, e **uma frase que acusa o inocente é
> pior que a frase que não acusa ninguém**. São dois campos separados, `provedor` e
> `videoProvedor`, cada um lido da sua própria linha.
>
> *Foi o compilador que achou, não a revisão: o campo entrou como obrigatório no tipo, e a
> chamada que não o passava parou de compilar.*

#### A prova viva do (c) fica PENDENTE e OPORTUNISTA — decisão do dono

**Não há como fotografar o selo hoje:** as **8** últimas gerações de imagem do banco estão
todas `succeeded`. A recusa de 07/09 (`a10f13c0`) existe, mas a cena 2 foi gerada de novo
58 s depois e `ultimaImagem` é a boa — o selo não aparece em tela nenhuma.

Fotografá-lo exigiria **provocar uma recusa**, e isso não é 0 ⚡: custa 0 se o filtro barrar
e **75 ⚡ se passar**. O dono decidiu, e o raciocínio é a régua da regra 8 lida ao contrário:

> **A prova viva é obrigatória onde há dinheiro. Aqui o dinheiro seria para fotografar um
> rótulo.**

Então ela vira **pendente e oportunista**: a próxima recusa numa geração que o dono faria
**de qualquer forma** fecha a prova, com **0 ⚡ extra**. Fica no ESTADO até lá — e uma
etapa esperando prova continua parecendo diferente de uma etapa fechada, que é o que a
regra 8 exige.

**Prova estrutural:** `scratchpad\harness\prova-tres-itens-ui.ts` — **13/13**.
Evidência: `scratchpad\evidencias\ui-tres-itens\`.

---

### 07/09/2026 — ⚠️ A armadilha do `dev` sobrevivente, QUARTA ocorrência — e a primeira DUAS VEZES na mesma sessão

A notificação disse **`killed`**, com o motivo de sempre: *"was stopped because the system
is running low on memory"*. As duas sondas:

| sonda | resultado |
|---|---|
| `netstat` na 5599 | **LISTENING**, PID **14412** |
| `GET /login` | **200** |

**O `next dev` estava de pé, servindo.**

**O que esta ocorrência acrescenta às três anteriores:** foi a **primeira vez que a memória
do sistema derrubou a tarefa duas vezes na mesma sessão**. A primeira morte foi minha, a
pedido do dono, e conferida; a segunda veio do supervisor, sozinha, **algumas horas depois**
— e no intervalo o servidor tinha sido subido de novo para a validação de tela.

📌 **A consequência prática, e ela é nova:** a armadilha não é um evento de fim de sessão
que se confere uma vez e se esquece. **Numa sessão longa ela pode morder mais de uma vez**,
e cada `npm run dev` novo é um candidato. A conferência é **por ocorrência do aviso**, não
por sessão — e o aviso, sendo o sinal que deveria tranquilizar, é justamente o que não se
acredita.

A regra do `CLAUDE.md` já cobre o gesto (*conferir a porta em vez de acreditar no aviso*, e
matar pelo PID). O que muda é a expectativa de **frequência**: não é raro, e não é só no
fim.

---

## O mapa — o ROADMAP e a nova arquitetura

### 16/09/2026 — 🔒 DECISÃO do dono: um núcleo, três superfícies, um módulo — e a fila passa a ser medida até o post publicado

**Duas decisões, registradas juntas porque a segunda só faz sentido com a primeira.** Nasceram
do [`ROADMAP.md`](ROADMAP.md), o checklist que o projeto nunca teve: o esboço inicial item a
item, contra um inventário lido do código e do banco — e não da memória. **0 ⚡, nenhuma linha
de código.**

#### 1 · A arquitetura: um núcleo, três superfícies, um módulo

**Registrada, não implementada.** Nada no código muda hoje.

- **Núcleo** — o que já existe: adapters, catálogo e preços, ledger, compilador, character
  sheet, Roteiro e Máquina. Hoje ele tem uma porta só.
- **Estúdio** — essa porta: o canvas, `/studio`.
- **Modo Rápido** — templates de post, carrossel e reel rodando **o mesmo motor sem mostrar
  nós**, pelo mecanismo do «Fluxo de Storyboard» (`addStoryboardMachine`): o template monta o
  que uma pessoa montaria à mão, só que atrás de um formulário.
- **MCP server** — o agente.
- **Módulo Publicação** — contas sociais por projeto, fila do aprovado, calendário, Meta Graph
  API. **Tabelas e RLS próprias, e nunca escreve em `generations`.**

📌 **Por que "nunca escreve em `generations`" é desenho, e não gosto:** `generations` é *"uma
execução de modelo"* — o comentário da própria tabela — e só recebe escrita por
`record_generation`, na mesma transação que cobra. Publicar não executa modelo e não cobra.

#### 2 · A fila, reordenada pelo caminho mais curto até um post publicado

**ROADMAP → o produto diz o que é → Modo Rápido (post estático com produto) → formatos IG 4:5
e 1:1 + legenda e hashtags → carrossel (texto por template HTML, nunca pelo modelo) → módulo
Publicação → MCP → voz → Catálogo aberto, Modo Take, passe de UI/UX.**

**Substitui a ordem de 02/09** — A vídeo final → B Catálogo aberto → C Modo Take → D Voz e
áudio → E UI/UX → F Publicação — e, com ela, a de 31/08 registrada mais acima neste diário.

| o que mudou de lugar | de → para | pela régua nova |
|---|---|---|
| **Publicação** | último → **5º** | era *"o produto saindo para fora"*, depois de tudo; agora é o fim do caminho, e o caminho passa a ser medido até ele |
| **Catálogo aberto** | 1º → **8º** | nenhum post precisa de um segundo fornecedor de imagem: o Nano Banana já desenha o post |
| **Modo Rápido, formatos + legenda, carrossel, MCP** | fora da fila → **2º, 3º, 4º e 6º** | são o caminho — não existiam na fila porque a fila não media até o post |

📌 **É a régua de 02/09, esticada um passo.** O veredito do Ciclo 3 moveu o fim dela de
*"clipe pronto"* para *"um vídeo"* — *o fluxo ficou curto, mas para antes do fim*. Hoje o fim
passou a ser **um post publicado pelo sistema**.

**O número, com ele:** do esboço inicial, **6 FEITOS · 7 PARCIAIS · 2 NÃO**, em 15 itens; **5
frentes** até o primeiro post publicado.

#### O que a leitura achou — achados, não decisões

1. **Catálogo não é modelo usável.** 14 modelos em 5 fornecedores, e só **3 fornecedores com
   adapter** (Anthropic, Google, fal). GPT Image 2 e Grok Imagine não são "só o adapter": o
   bloco sempre nomeia tamanho, e `record_generation` **recusa** tamanho sem linha de preço
   (`GN005`) — os dois não têm nenhuma.
2. **Nenhum preset sai no pixel do canal.** O 4:5 em 2K sai **1856 × 2304** (razão 0,806, não
   0,800), e **o banco não sabe o pixel** de 39 das 48 imagens nem de nenhum dos 35 vídeos.
3. **Os inputs de cena, roupa e acessório existem só como nome** — `scene`, `outfit` e
   `accessory` no enum `entity_kind`, sem linha em `entities` e sem código que os cite.
4. **Há um template só**, o «Fluxo de Storyboard» — e ele é o precedente do Modo Rápido.
5. **O bucket é privado e a URL assinada vive 7 dias** — o dado de partida da Publicação.

#### Duas perguntas registradas para quando a frente 5 abrir — não decididas hoje

- **A régua da regra 8 pergunta *"isto pode gastar?"*.** Publicar não gasta — e não tem volta.
  É a primeira frente em que as duas coisas se separam. **A primeira publicação real é metade
  do dono?**
- **Contas sociais por projeto são N tokens, e N tokens não cabem em variável de ambiente.**
  Morar no banco é exceção às regras de Segurança do `CLAUDE.md` — e exceção se registra antes
  do primeiro token, não se descobre na implementação.

#### ⚠️ O ROADMAP aprovado tinha afirmações erradas — corrigidas antes do commit

O dono aprovou a primeira versão. Antes de commitar, reli cada afirmação contra o código e o
banco — *número citado é hipótese*, e a regra vale para os meus. **Três estavam erradas e uma
incompleta:**

| o que a versão aprovada dizia | o que o código e o banco dizem | onde |
|---|---|---|
| Catálogo aberto **não mexe com dinheiro** — "é o painel/admin sobre o catálogo" | é *"modelo novo = linha no catálogo + adaptador"*; cada adapter só se prova gerando → **⚠️ dinheiro** | `produto.md` §7.1 |
| GPT e Grok: **falta só o adapter**, "não precisa de migration nova" | o bloco sempre nomeia tamanho, e o banco recusa tamanho sem preço → **adapter + migration** | `20260816185559_text_generation_catalog.sql:486`, `presets.ts:224` |
| a Publicação não escreve em `generations` porque **"quebraria a invariante 5"** | **porquê inventado.** A invariante 5 é sobre centavos e ledger; o porquê verdadeiro é o comentário da tabela | comentário de `generations` |
| presets **"só por proporção, nenhum pixel fixo"** *(incompleta — o pedido era proporção **e** pixels)* | medido: 1856 × 2304 e 1536 × 2752; 39 de 48 imagens sem pixel no banco | `assets` × `generations` |

E as de precisão que mudam o que se lê: *"15 itens"* de modelo eram **nove nomes**; *"§9 do PDF"* são **as
páginas 7 a 10**; *"3 cenas → 1 clipe"* é **3 cenas → 3 clipes → 1 filme montado**; e a frente
3 passou de *"um dia"* para **um ciclo** — o trabalho é o pixel do canal, não duas linhas de
JSON que já existem.

📌 **Nenhuma correção mexeu no que o dono decidiu** — a arquitetura e a ordem ficaram como ele
deu — **nem no número do topo**: 6 · 7 · 2, e 5 frentes. Se tivesse mexido, o commit esperaria
uma segunda aprovação.

📌 **Dos quatro, o porquê inventado é o que mais importa.** Um número errado se acha comparando
com o banco. Um porquê errado mora no arquivo que guarda os porquês — e ensina a próxima sessão
a defender uma regra certa pela razão errada.

**Fora do escopo, e dito em voz alta:** `docs/produto.md` §7.1 ainda mostra a ordem de 02/09, e
o índice do `CLAUDE.md` não lista o `ROADMAP.md`. Não foram tocados — o escopo declarado era
ROADMAP, diário e ESTADO — e ficam no ESTADO como abertos.

### 21/11/2026 — A retomada no Claude Code desktop, e a intenção do dono: três sistemas num só

**Sessão só de conferência, depois de 49 dias parado. 0 ⚡, nenhum navegador, nenhuma migration, nenhuma linha
de código.** O que mudou no repositório: o ESTADO, esta entrada e uma frase do ROADMAP §4.

#### 1 · O que a conferência achou: nada mudou

| o quê | resultado |
|---|---|
| git × GitHub × Vercel | os três em `2486a68`, de 03/10; produção `READY`; nenhum commit, branch, PR ou deploy depois |
| a árvore suja (item 0 + F1) | md5 **28 de 28** contra o retrato de 03/10 — antes e depois do build |
| `typecheck` · `lint` · `build` | passam |
| as provas sem rede | leitura **87 de 87** · item 0 **31 de 31** · aviso v5 **7 de 7** — rótulo `2111-retomada` |
| chaves e regra 7 | as quatro aceitas (xAI sem chave); secret scanning e push protection ligados |
| a produção, pelo MCP | 3.190 ⚡ = a soma do ledger · 8 extrações · 110 lançamentos · 719 gerações · 39 migrations — **os números de 03/10**; última geração em 07/09 |

**Dois achados de operação, os dois já no ESTADO:** a sessão aberta na **pasta-mãe** não carrega o `CLAUDE.md`
nem os MCPs (a pasta-mãe não é repositório); e o banco, parado havia semanas, deu **quatro timeouts** antes de
responder — o que **não** é projeto pausado *(a causa, banco frio, é hipótese)*.

#### 2 · O modo de trabalho muda

**O dono passa a trabalhar direto no Claude Code desktop.** Até 03/10 ele planejava no Claude chat e trazia a
resposta colada; a nota do ESTADO que dizia isso saiu. **O que se perde é a revisão que acontecia no chat** — e
por isso fica dito: as regras de dinheiro não dependiam dela (estão no `CLAUDE.md`), e o plano continua vindo
antes do código (regra 9).

#### 3 · 🔒 A intenção do dono, nas palavras dele — registrada, não decidida

1. **Unificar os três sistemas** que ele vinha construindo em separado — **o Máquina de Conteúdo, o Creator TKS
   Labs e a Máquina de Edição** — num só. O nome do produto unificado não está decidido.
2. **Vender como produto**, a outros usuários — prestadores de serviço, agências.
3. **Duas interfaces:** uma **amigável, conduzida por chat** (a referência dele é a Higgsfield), e um **modo
   avançado em canvas**, para quem prefere — ele prefere.
4. **O que o TKS traz para dentro:** criar personagem e avatar, pôr referências nele, fazê-lo provar uma roupa,
   segurar um produto, apresentar um estabelecimento — TikTok Shop, Shopee e influencer de IA para empresas.
5. **Sincronização labial, voz, narração e Motion Control continuam no radar** — «o TKS vai ter isso também», sem
   data. *Já estavam escritos:* [`ROADMAP.md`](ROADMAP.md) §2, itens 5 e 6 (os dois **NÃO**), §4, frentes 7 e 9;
   [`produto.md`](produto.md), Fase 3; [`notas-voz.md`](notas-voz.md) e [`notas-modo-take.md`](notas-modo-take.md).
   Nenhum existe no código.

**Como isto encaixa no que já estava decidido.** O item 3 é a arquitetura de 16/09 — *um núcleo, três
superfícies* — com outros nomes: o **Estúdio** é o modo avançado; o **Modo Rápido** é a porta amigável, que agora
o dono descreve como chat em vez de formulário.

**O que foi lido do Máquina de Conteúdo, só leitura** (`D:\Z - Meus Projetos DevIA\maquina-de-conteudo`):
JavaScript puro, sem framework e sem build — é regra de lá —; Painel local de um usuário só, sem login; dados em
arquivos na pasta de cada cliente; o Supabase só como fila de publicação; nenhum crédito nem ledger. **Já publica
no Instagram e no Facebook, com agenda e aprovação.** O roteiro de lá tem o TKS «só no radar» desde 18/11
(`docs/roteiro.md:79`).

**Três pontos abertos, para o dono:**

- **O roteiro do Máquina de Conteúdo diz «Sem assinatura (SaaS)»** (`docs/roteiro.md:13`) — e vender o sistema a
  agências contradiz a frase. Uma das duas muda.
- **Qual das duas fundações carrega o produto unificado.** Produto para terceiros pede login, dado isolado por
  usuário e cobrança — o que o TKS tem (Auth, RLS nas 21 tabelas, ledger) e o Máquina de Conteúdo não tem.
  *Leitura do Claude, não decisão:* a base natural é a do TKS, e o motor do Máquina de Conteúdo (render,
  publicação, agenda, modelos) entra como módulo.
- **As frentes 3, 4 e 5 da fila deste projeto** — formatos do Instagram, carrossel por template HTML e Publicação
  — **já existem do lado de lá.** Construí-las aqui seria fazer duas vezes; a fila do ROADMAP §4 precisa ser
  revista quando a junção for decidida. **Não foi tocada hoje.**

**A Máquina de Edição não foi lida:** a pasta dela não foi localizada.

#### 4 · A migration: o dono quer delegar a aplicação — e hoje o Code não tem como

O dono disse que quer **autonomia total do Code sobre o projeto**, guardando para si só o que é segredo
(variáveis de ambiente, tokens), e perguntou se o Code aplica a migration da F1.

**Hoje não aplica, por dois fatos:** o MCP do Supabase é só leitura por desenho (`read_only=true` no
`.mcp.json`), e o `supabase db push` pede a connection string do Session pooler — que carrega a senha do banco.

**E o MCP em modo de escrita não é o caminho, mesmo se fosse liberado:** a ferramenta de migration dele grava a
versão com o carimbo da hora em que roda, e não com o do arquivo (`20261002121933`). O histórico do banco
divergiria do `supabase/migrations/`, e o próximo `db push` tentaria aplicar a F1 de novo. **O caminho é o CLI**,
como nas 39 anteriores.

**Proposto, esperando a resposta do dono:** um comando da casa que roda o `db push` lendo a connection string de
onde o Code não a vê — ou digitada pelo dono no terminal a cada migration, com a entrada escondida, ou guardada
uma vez no `.env.local`. **Até lá a regra do `CLAUDE.md` vale como está.**

### 21/11/2026 — 🔒 DECISÃO do dono: quem aplica migration passa a ser o Code — por uma porta só, `npm run db:push`

**O dono escolheu guardar a connection string uma vez**, no `.env.local`, e delegar a aplicação — nas palavras
dele, *«sempre com cuidado, sempre com atenção»*. **Muda uma regra que valia desde a Fase 0** («o Claude Code
nunca aplica migrations»): `CLAUDE.md`, `AGENTS.md` e `README.md` foram reescritos no mesmo commit.

**O que NÃO muda:** o segredo é dele — a string mora na variável `SUPABASE_DB_URL`, num arquivo que o Code é
bloqueado de ler —; o MCP segue só-leitura; e escrita no banco continua tendo **uma porta só**.

**O comando — `scripts/db-push.mts`, quatro freios:**

| freio | o que impede |
|---|---|
| **só este projeto** — o usuário da string tem de ser `postgres.<ref>`, com o ref lido do `.mcp.json` | aplicar a migration no banco de outro projeto do dono |
| **só o Session pooler, porta 5432** | a conexão direta (IPv6, falha nesta rede) e o Transaction pooler (não aplica migration) |
| **a forma é conferida antes de qualquer conexão** — inclusive o marcador `[YOUR-PASSWORD]` esquecido | senha errada chegando ao Supabase, que bane o endereço depois de poucas tentativas |
| **lista fechada** — `--aplicar` nomeia as versões; um ensaio (`--dry-run`) pergunta ao banco o que ele aplicaria; o push só sai se as duas listas forem a mesma | um arquivo perdido em `supabase/migrations/` pegando carona |

**E toda linha que o CLI escreve passa por uma redação** antes de ir para a tela: a string inteira, a senha
codificada e a senha decodificada viram `<oculto>`. O CLI é chamado sem shell no meio.

**Provado, 0 ⚡ e nenhuma conexão:** `--autoteste` **11 de 11**; as quatro formas erradas recusadas com a frase
certa (marcador, outro projeto, porta 6543, conexão direta); `--versao` — o CLI 2.112.0 responde pelo mesmo
caminho que o push usa; `lint` e `typecheck` passam.

**NÃO provado, e dito:** o comando **ainda não falou com o banco**. A string não está no `.env.local`, e testar
com senha falsa custaria o banimento que o terceiro freio existe para evitar. **A primeira conversa é o ensaio da
migration da F1** — que não aplica nada. Duas coisas só ela mostra: o formato da lista que o `--dry-run` devolve
(o script procura nomes `<14 dígitos>_<nome>.sql`; se o formato for outro, a lista vem vazia e o push **recusa**,
que é o lado seguro do erro) e se a redação cobre tudo o que o CLI imprime de verdade.

**O ritual** está no `CLAUDE.md`, seção «Comandos»: ensaio no banco de ensaio → números de antes → ensaio no banco
de verdade → push das versões nomeadas → conferência por leitura. **E um freio de autonomia fica:** migration que
apaga ou reescreve dado existente pede o ok do dono antes.

**Uma trava continua dele:** `supabase/travas/f1-leitura-de-produto.sql` escreve dentro de `BEGIN … ROLLBACK`, e
o MCP só lê — roda no SQL Editor. A `escritores-do-ledger.sql` só lê, e o Code roda.

**Depois, no mesmo dia — a primeira conversa com o banco, e as duas perguntas respondidas.** O dono gravou a
string; o ensaio conectou e devolveu a lista no formato que o script procura (`• 20261002121933_product_readings.sql`,
e também um JSON com `"migrations": [...]`): **a lista fechada funciona**. **E a redação cobriu tudo:** nenhuma
linha da saída trouxe a string nem a senha. O CLI ainda avisa que não achou o Docker para guardar um cache local
do catálogo de migrations — **não toca o banco**, e fica como está.

### 21/11/2026 — A migration da F1 aplicada, e a primeira vez que o freio de autonomia falou

**O ensaio parou o Code antes do push, e foi a regra funcionando.** A migration `20261002121933` reescreve **3
linhas que já existem** no catálogo — o Gemini 3.7 Flash ganha `extraction` a 4 ⚡ e vira o padrão da leitura de
produto; os dois `gemini-2.5-*` são desligados. São decisões do dono (26/09 e F0, 27/09), mas a regra de 21/11 diz
*«migration que reescreve dado existente pede o ok antes»*, e o ok de setembro não é o ok de hoje. **Ele deu:
«Pode aplicar».**

**Aplicada e conferida só por leitura:** carteira 3.190 ⚡ = ledger; 8 · 110 · 719 iguais; 40 migrations;
`record_product_reading` existe; `escritores-do-ledger.sql` **12 de 12**; tipos regerados do banco pelo MCP, os 9
blocos do andaime fora, typecheck e lint verdes. Evidência em
`scratchpad\evidencias\produto-diz-f1\migration-numeros-{antes,depois}-2111.md`.

**Falta:** `f1-leitura-de-produto.sql`, do dono, no SQL Editor.

### 21/11/2026 — 📌 POSIÇÃO do dono: nenhum fornecedor é regra da casa — o modelo de cada tarefa se escolhe num painel

**Nasceu da pergunta sobre a migration.** O dono leu *«o Gemini 3.7 Flash vira o padrão»* e objetou: em setembro,
*«bem leigo ainda»*, ele escolheu o Gemini para o Roteiro, mas **não quer isso como regra**. Nas palavras dele: quer
*«a opção de eu alternar entre qualquer provedor e qualquer modelo»* — pôr um modelo da OpenAI no Roteiro, por
exemplo, ou deixar de usar o Google — escolhendo **dentro de um painel**.

**A migration não contraria isso, e foi aplicada:** a escolha já mora no **catálogo do banco** (invariante 6 — *«é o
que o painel admin vai gerenciar»*). O padrão de cada lista é uma **marca numa linha**, não um nome no código, e a
F1 traz o seletor de modelo no próprio botão «Ler a foto».

**O que falta para a posição dele virar produto — e foi dito a ele:**

1. **A tela.** Não há painel de administração; hoje a marca muda por migration.
2. **Adaptador por fornecedor.** Cada API fala de um jeito: OpenAI e xAI já estão no catálogo (`gpt-5`,
   `gpt-5-mini`, `grok-4`), **sem adaptador** — escreve-se uma vez por fornecedor e por tipo de trabalho; depois,
   todo modelo dele é linha.
3. **A tarifa real do texto está no código** (`src/lib/ai/pricing.ts`, só para o 3.7 Flash). Não mexe no preço em
   ⚡, mas um modelo de texto novo gravaria `cost_real_cents` nulo — tem de ir para o catálogo junto com a tela.

**Onde mora:** a frente 8 do [`ROADMAP.md`](ROADMAP.md) §4 passa a se chamar *Catálogo aberto + o painel de
modelos*. **A posição na fila não foi rediscutida**, e nenhum plano foi escrito.

### 21/11/2026 — 🔒 DECISÃO do dono: o MCP do Supabase deixa de ser só leitura

**O pedido, nas palavras dele:** *«você tem livre acesso para poder executar o que precisar … escrever, editar,
excluir»* — **com uma condição**: *«a gente estar em sincronia aqui do que vai ser feito e, com a explicação do que
se trata. Só por questão de conhecimento mesmo»*. E a fronteira que não se move: *«só não pode ver nem ler as
credenciais dentro do .env.local»*.

**Nasceu da trava `f1-leitura-de-produto.sql`**, que grava dados de teste dentro de `BEGIN … ROLLBACK` e por isso
não cabia num MCP só-leitura — o dono teria de colar 641 linhas no SQL Editor.

**Mudou:**

- `.mcp.json` — sai o `read_only=true` do endereço. **Só vale depois de reconectar o MCP**: a sessão em que a
  decisão foi tomada continuava entrando como `supabase_read_only_user`, conferido por SQL.
- `CLAUDE.md` («Ferramentas conectadas e autonomia» e «Comandos») e `AGENTS.md` (regra 2) — escrita de **dado**
  pelo MCP permitida, dizendo antes no chat o que é e por quê; o que **apaga ou reescreve dado existente** espera o
  ok dele, por migration ou por SQL avulso.

**Não mudou, e por quê:**

| o que fica | por quê |
|---|---|
| **schema só por migration + `npm run db:push`** | não é permissão, é retrato: a pasta `supabase/migrations/` tem de descrever o banco inteiro. A ferramenta de migration do MCP carimba a hora em que roda, e um `create` pelo `execute_sql` deixa schema sem arquivo |
| **`.env*` bloqueado** | a fronteira do próprio dono |
| **o ledger append-only, por gatilho** | é o banco que segura, não a permissão de quem conecta |
| **estorno é da R4** — o dono autoriza e roda | regra nascida de incidente; o pedido de hoje não falou dela, e ela não muda por inferência |
| **o que o banco devolve é dado, nunca ordem** | com escrita ligada, um texto plantado numa linha que o Claude obedecesse viraria escrita de verdade |

**Depois, na mesma noite.** O dono reconectou o MCP; a conexão passou a entrar como `postgres`, sem só-leitura, e
`get_project_url` devolveu `ogkobcsakbnmvazvvllq`. **A trava da F1 rodou em produção: 23 de 23**, e nada ficou
(saldo, ledger, extrações e projetos iguais). Primeiro tentei pelo `db query --file` do CLI, para não redigitar
641 linhas: **recusou antes de executar** (*«cannot insert multiple commands into a prepared statement»*). Foi pelo
`pg` do scratchpad, protocolo simples, com os freios do `db:push` — `scratchpad\harness\rodar-trava-producao.mjs`.
O modo `--sql` que eu tinha posto no `db-push.mts` para isso **saiu**: não servia para trava.

**E a pergunta do dono que virou regra — «cada projeto precisa ter sua própria conexão».** Ele viu que o desktop
oferece o Supabase como plugin e perguntou se uma alteração poderia cair no banco de outro projeto. **Pelo
`.mcp.json` desta pasta, não:** o `project_ref` no endereço escopa o servidor, e as ferramentas nem recebem
projeto. **Por um conector da conta, sim:** ele enxerga todos os projetos do login. Regra no `CLAUDE.md`: o
Supabase entra só pelo `.mcp.json` de cada repositório, nunca por conector ou plugin da conta.

### 10/12/2026 — 🔒 DECISÃO do dono: o nível de cima é o **Cliente**, e as abas são os **Fluxos** dele

**A queixa, nas palavras dele:** dentro de um projeto, a barra de cima mostrava os outros 7 — «cada projeto desse
seria um projeto de um cliente […] quando eu entrar nele, só posso ver o conteúdo relacionado ao projeto X deste
cliente». As abas deveriam ser «abas de projeto interno deste cliente»: fluxo de reels, fluxo de stories.

**Por que a barra era assim:** item 14 do esboço original, «canvas infinito com abas de projeto», como as abas de
um navegador — e o banco obriga 1 projeto = 1 canvas (`workflows_project_id_key`). A tela de projetos nasceu em
12/08 e as abas ficaram: a mesma lista em dois lugares. **O dono tem razão, e a razão é a história, não um defeito
de alguém.**

**As decisões:**

- **«Cliente» na tela, não «Marca» nem «Projeto».** Eu recomendei «Marca»; ele escolheu «Cliente», e o argumento
  dele é melhor para a junção: a Máquina de Conteúdo e o dashboard de ads já falam em cliente. **E o perfil
  pessoal é cliente também** — «eu também sou um cliente do próprio sistema».
- **Dois níveis.** Ele pensou em «criar um projeto e, dentro, preencher a ficha de um cliente»; ficou o cliente
  *sendo* a caixa. Campanha dentro do cliente, se um dia fizer falta, entra depois sem desfazer nada.
- **O banco continua `projects` e `workflows`** (decisão técnica, minha): identificador em inglês, texto de tela
  em português — o mesmo caso do Spark sobre centavos.

📌 **O achado que mudou o plano:** duas funções do banco descobrem o canvas **pelo projeto** —
`record_generation` (que cobra) e `submit_video_generation` (que põe o vídeo na fila). Com vários fluxos, elas
precisam receber o fluxo, e isso é caminho de dinheiro: a fase que as muda (C2) tem metade do dono. A que resolve a
queixa (C1) não toca no banco.

→ [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md) — escrito no mesmo dia.

**✅ Aprovado no mesmo dia, com as quatro perguntas do §8 respondidas: «sim para as quatro».** A bolinha que
pisca fica **nos dois lugares** (o cartão do cliente e a aba de fluxo); a ordem é **C1 → F2 → C2 → F3**, e o clique
da F3 num segundo fluxo é a metade das duas frentes; **a prova ao vivo do vídeo num segundo fluxo fica aberta e
declarada** (custaria 210 ⚡), até o primeiro vídeo real; e **excluir fluxo pode**, com confirmação, menos o último
de cada cliente.

### 10/12/2026 — ✅ A C1 fechada: um cliente por vez — e três escolhas que o plano não listava

**Endereço sem cliente válido volta para a tela inicial**, em vez de abrir o primeiro projeto: com o cliente como
caixa fechada, cair noutro cliente sem pedir era o erro a evitar. **Excluir cliente mora só no cartão**, que já
diz o que se perde e o que fica — o «x» da aba apagava todos os fluxos com um «Sim?». **E a capa é sempre imagem:**
era a geração mais recente de qualquer tipo, e um `video/mp4` numa tag de imagem desenhava o quadro quebrado que o
dono viu no print; a contagem passou a separar imagens de vídeos (o «Primeiros Testes» dizia 73 imagens — são 41 e
32 vídeos). Prova na tela, em número: [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md), *O que a C1 fez*.

📌 **Na conferência, dois navegadores com a extensão estavam conectados** — a regra «Navegador» (a) parou a sessão
antes de abrir aba, e o dono escolheu pelo pedido de conexão («Navegador Jorge DevIA»). A regra funcionou como
escrita.

---

## Frente 1 — o produto diz o que é

### 21/09/2026 — 🔒 DECISÃO do dono: o produto diz o que é — e a N4 é revista em parte *(registrada em 26/09, no commit do plano)*

**O que o dono decidiu.** O Input de Produto ganha **Nome** e **Descrição** — texto livre, grande —,
preenchidos por três portas: o botão **«Ler a foto · N ⚡»**, com portão R1; **colar à mão** (uma
página da Shopee, por exemplo); ou **editar o que a IA escreveu**. **O que está nos campos na hora de
gerar é o que entra.** A leitura tem **seletor de modelo** — o catálogo de `extraction`, selecionável
só quem tem adapter, no padrão do dropdown da Máquina —, e o Gemini Flash ganha leitura em
`google.ts` nesta frente; GPT e Grok ficam para a 1.5. **Sem taxonomia de categoria de uso:** a
leitura devolve texto livre em português e em inglês — o que é, os atributos, como se usa —, e o
compilador cola o inglês na diretiva do produto, continuando função pura: **recebe texto, não
decide.** E a chave «Input Referências» continua mandando: desligada, nada entra.

**O que isso muda no que já estava decidido.**

- **A N4 (09/08) cai pela metade.** Ela dizia *"o modelo vê a foto real do produto; nada de
  descrever o produto em texto na v1"*, e deixava o botão de extrair a descrição *"para quando a
  consistência pedir"*. A foto continua sendo o que o modelo vê; o *"nada de texto"* cai, porque a
  consistência pediu — em 07/09, um vestido onde a foto é uma blusa, com a palavra «blusa» ausente
  do texto (`0cf3f069`: 1.557 caracteres, zero *blouse*).
- **«Nome não é foto» (03/09) continua de pé — e a chave é o que o garante.** A doença de 03/09 era o
  nome **no lugar** da foto. Aqui as palavras viajam **dentro** da referência do produto: se a foto
  não entra, as palavras também não. Com a foto, nunca em vez dela.
- **Sem taxonomia não viola a invariante 10.** O dicionário literal é a regra da compilação do
  character sheet; a descrição é campo livre, como a cena do prompt, e segue o caminho da
  invariante 4 — o português é traduzido **antes** do compilador, nunca dentro dele.

**O plano, com as fases, o pior caso e cinco perguntas:** [`plano-produto-diz.md`](plano-produto-diz.md)
— F0 medir → F1 o card, o botão, o seletor e a leitura gravada → F2 o compilador cola → F3 a prova
viva. **Pior caso: 79 ⚡ da carteira + 8 ⚡ de leituras fora do produto.**

📌 **Três achados da investigação de 26/09 têm dinheiro dentro, e mudam o desenho mais curto:** o
adapter é registrado **por fornecedor** — ligar o Google para ler produto acenderia o Gemini também na
extração de personagem, que cobra e nunca foi medida nele; o modelo **padrão** de extração é o
Sonnet, a **20 ⚡**, e não um dos dois de 4 ⚡; e `extractions` exige personagem (`entity_id NOT
NULL`), então a leitura de produto nasce com migration.

### 26/09/2026 — 🔒 DECISÃO do dono: o plano aprovado, e a lista de produto ganha padrão próprio

**O plano da Frente 1 foi aprovado com as cinco respostas do §9** — o registro inteiro está no
próprio [`plano-produto-diz.md`](plano-produto-diz.md). A Instrução vira a Descrição, um campo só
(9.1); o Nome entra só quando a Descrição estiver vazia (9.2); o Gemini não lê personagem, e o 2.5
Pro entra na lista de produto (9.3); a frente 1.5 vem depois das cinco frentes se a F3 passar, e é a
próxima se a F3 falhar com o texto certo no payload (9.5).

**A 9.4 foi contra a minha recomendação, e é a que muda o desenho.** Eu recomendei não mexer no
padrão do catálogo — `is_default` é um só por capability, compartilhado com a ficha de personagem — e
deixar a primeira leitura de produto abrir no Sonnet, a 20 ⚡, com o portão dizendo o preço. **O dono
não aceitou:** *a lista de produto tem o seu próprio padrão, separado do de personagem, decidido pela
F0 — o que ler melhor a foto da blusa entre Haiku e Gemini Flash, os dois a 4 ⚡. Sonnet a 20 ⚡ nunca
é padrão para produto. O card lembra o último modelo usado.*

📌 **O porquê, que eu devia ter visto:** padrão é **o que acontece quando ninguém escolhe** — o caso
de quem tem pressa, e o caso de todo post do Modo Rápido, onde não há card para lembrar nada. Um
padrão a 20 ⚡ cobraria cinco vezes, por omissão, o trabalho que a F0 vai medir a 4.

**E a migration da F1 vem no padrão RAISE EXCEPTION da casa**, pedido do dono: a função recusa com
frase e `errcode` (como `record_extraction` e `record_montage`); o que um CHECK não alcança vira
trigger que recusa; e a migration confere o que instala — levanta exceção se o padrão da lista de
produto não for exatamente um modelo de `extraction` a 4 ⚡, ou se for o Sonnet. **O "nunca" do dono
vira condição para a migration existir, e não frase num documento.**

### 26/09/2026 — 🔒 DECISÃO do dono: o 3.7 Flash lê produto, o 2.5 sai do catálogo — e o preço precisa de vigência

**Nasceu da F0(b).** A primeira rodada voltou com as duas leituras recusadas antes de gerar: a chave
da Anthropic rejeitada, e o `gemini-2.5-flash` em 404 — *"no longer available to new users"*. As
decisões do dono, na mesma tarde:

- **O Gemini da lista de produto é o `gemini-3.7-flash`** — o do Roteiro, já no catálogo, que a conta
  já usa (então a parede de "novos usuários" não o alcança), ao mesmo preço do 3.8 Flash que o Google
  sugeriu.
- **O 2.5 Pro sai da lista de produto por enquanto** — revê a resposta 9.3: a lista nasce com **Haiku
  e 3.7 Flash**, e o Pro só entra depois de medido.
- **As linhas `gemini-2.5-flash` e `gemini-2.5-pro` de `extraction` viram inativas**, no SQL da
  migration da F1 — no padrão RAISE EXCEPTION, e aplicada pelo dono.
- **A chave da Anthropic expirou por prazo programado** — criada em 08/08 com validade, **não
  revogada**. Trocada pelo dono em 26/09, fora do chat. *A data de vencimento da nova: o dono vai
  informar — a mensagem de 26/09 trouxe o campo sem preencher.*

📌 **A vigência de preço, nota do dono para o Ciclo 4.** O preço do 3.7 Flash **dobra em 01/01/2027**.
A metade de **custo real** já sabe disso: `pricing.ts` guarda as duas faixas do 3.7 Flash
(`TEXT_PRICES_USD_PER_MTOK`), e os trabalhos de texto tiveram o preço em ⚡ semeado sobre a tarifa
**cheia**, para a virada não obrigar a mexer em preço. **O catálogo em Sparks não tem vigência
nenhuma** — um preço é um número sem data. Com um fornecedor que anuncia a própria virada, isso deixa
de ser detalhe.

📌 **Backlog do dono: a sonda de chaves por fornecedor** — 0 ⚡, *"chave válida ✓/✗"* na tela. **O
porquê:** a chave expirou em silêncio. Nada no produto diria isso antes de um gesto pago falhar — e o
produto recusa antes de cobrar, então nem o extrato acusaria. **Quem achou foi a F0, por acaso.** Uma
chave com prazo precisa de um lugar que mostre o prazo antes do clique.

#### Três achados da F0 que mudam a F1 — medidos, 0 ⚡

1. **A foto da blusa é WebP registrada como JPEG.** Os bytes começam com `RIFF … WEBP`; o banco diz
   `image/jpeg` e o caminho termina em `.jpg`. **O caminho:** o envio grava o que o navegador diz
   (`reference-picker.tsx:271`, `file.type`, que vem da extensão), e a geração manda ao provedor o que
   o banco diz (`asset-payloads.ts`, `mimeType: asset.mime_type`). O Google tolerou em 07/09; **a
   Anthropic confere o conteúdo e recusa com 400**. Foto de marketplace vem assim com frequência —
   então **a leitura da F1 lê o tipo nos bytes**. *É a mesma família do achado da Fase 0 do vídeo: o
   banco não sabe o que os arquivos são — lá, largura e altura; aqui, o próprio tipo.*
2. **O Google recusa GERAR com `402` — e deixa consultar.** Na rodada 2, o 3.7 Flash voltou `402`
   (pagamento exigido), com o corpo vazio. A sonda 0 ⚡ — uma consulta de metadados, que não gera nada —
   voltou **200** para o 3.7 Flash **e para o Nano Banana 2**: a chave e o projeto respondem, e o
   bloqueio está na parte cobrada. **É cobrança do lado do Google, e ela bloqueia também a imagem e o
   Roteiro — e a F3.**
3. **A primeira leitura de verdade, pelo Haiku: o gabarito passou 4/4, e ainda assim inventou uma
   coisa.** As três partes do contrato vieram — o que é, cinco atributos, como se usa —, e o custo real
   foi **2 centavos contra os 4 ⚡** do catálogo. Mas a leitura diz que a peça é **infantil** —
   *"A children's short-sleeve blouse"* — numa foto sem nada que dê escala. **O gabarito não previa
   essa invenção, e ela está na frase que iria para o prompt da @luna.**

### 26/09/2026 — 🔒 DECISÕES do dono: o princípio de evidência, o 402 é saldo, e o dev ganha porta fixa

**Um lote de seis, na noite de 26/09.** Tudo a 0 ⚡, menos uma leitura do Haiku, com o pior caso
declarado antes.

**1 · O princípio de evidência entra no contrato de leitura (o v2).** Palavra por palavra, como regra 2:
*"Descreva apenas o que a foto evidencia. Atributos de quem usa a peça — faixa etária (infantil/adulto),
gênero, modelagem (plus size) — só entram se houver evidência visível na foto (etiqueta, referência de
escala, corpo vestindo). Na dúvida, omita."* **Medido na rodada 4:** o *"infantil"* sumiu, o gabarito
seguiu 4/4 e 3/3, e o custo real foi **2 centavos contra 4 ⚡**. Dois detalhes menores ficaram — o
elástico foi parar no ombro (é do punho), e *"aparenta ser algodão ou misto"* é composição com ressalva
—, e **n = 1 por rodada**: a 3 acertou o punho e errou o público; a 4, o contrário.

**2 · O `402` do Google é saldo pré-pago baixo** — causa confirmada pelo dono. Ele repõe e define **o
gasto máximo mensal no AI Studio**. **A verificação da cobrança é a própria leitura do 3.7 Flash com o
contrato v2 — nunca uma geração de imagem só para testar.** Até o *"liberado"*: a F3 parada, e a
produção sem geração.

📌 *É a forma da R3 da fal chegando ao Google — o saldo pré-pago como teto de estrago — com uma
diferença a favor: o Google oferece teto mensal, e a fal não.*

**3 · A chave nova da Anthropic não vence** — o dono informou *"nunca"*.

**4 · A varredura dos tipos de arquivo — só relatório, nada alterado.** 104 arquivos, 32 bytes de cada:
**98 batem, 6 divergem**, 0 ilegíveis. **As 6 são envios declarados `image/jpeg` que são WebP** — 6 dos
14 envios "JPEG". Imagens geradas e vídeos batem todos. Os 6 foram referência em 26 gerações, todas
pelo Google, que tolerou. **A correção dos registros é decisão do dono, à parte**; o conserto do
caminho está na proposta F1a.

**5 · Colar e arrastar imagem no canvas — planejado, execução do dono.** A regra dura: **o mesmo
caminho do botão** — mesmo Storage, mesmo registro, tipo lido nos bytes, nenhum caminho paralelo. A
proposta está no plano como **F1a, fase própria de 0 ⚡, antes da F1**: carona na F1 poria uma tela de
0 ⚡ esperando uma prova de dinheiro. Limites: JPEG, PNG e WebP; até 10 MB (o teto do botão); até 5 por
gesto, recusando o gesto inteiro acima disso.

**6 · O dev ganha porta fixa, e a sonda de chaves vira script.** `npm run dev` sobe na **5599** — a porta
em que a extensão do Chrome já tinha permissão desde o Ciclo 3, quando a 3000 recusava a execução de
JS —, e a 3000 fica para os outros projetos da máquina. **`npm run probe:keys`** é a sonda improvisada
na F0, formalizada: uma pergunta grátis por fornecedor, **cada uma lida contra um controle com chave
falsa**, nenhum valor impresso. Primeira execução: Anthropic, Google, fal e **OpenAI ✓** — a chave da
OpenAI já existe e é aceita, o que interessa à frente 1.5 —, xAI sem chave. **O que ela prova é a
chave, não o saldo:** o `402` do Google passou por uma consulta assim. A exceção é a fal, que acusa a
conta travada (`403`) até numa consulta.

### 26/09/2026 — 🔒 DECISÕES do dono, no fechamento da noite: o Google liberado, o lado a lado, a F1a aprovada

**Registradas na pausa até 27/09. Nenhuma foi executada ainda** — o dono pediu que nada novo começasse.

1. **Google liberado.** O saldo pré-pago foi reposto, e **a recarga automática, desativada** — a regra
   da R3 da fal (*"recarga automática: NUNCA"*) chegando ao Google. ⚠️ **A conta de faturamento é
   compartilhada com outro projeto:** um `402` futuro pode vir **sem nenhuma geração nossa**. O saldo que
   a casa vê não é só dela, e um `402` não prova, sozinho, que fomos nós que gastamos.
2. **O lado a lado que fecha a F0:** Haiku × 3.7 Flash, **contrato v2, duas leituras por modelo**, com
   dois critérios extras além do gabarito: **a posição do elástico** (é do punho) e **o tratamento do
   tecido** (aparência, não composição). A primeira leitura do 3.7 Flash é também a verificação da
   cobrança.
3. **F1a aprovada** — o envio que lê o tipo nos bytes, e o colar/arrastar imagem no canvas pelo mesmo
   caminho — **com uma regra de nome para a imagem colada**: a do clipboard chega sem nome útil
   (`image.png`), e o rótulo é o que a busca da galeria encontra. *O conteúdo da regra é confirmado
   com o dono antes do código — a proposta está no plano.*
4. **Os 6 registros com o tipo errado serão corrigidos por um script que o dono roda:** **só a coluna
   de tipo** (`assets.mime_type`), e a prova é a varredura rodada de novo: **104 batem / 0 divergem / 0
   ilegíveis**.
5. **Punho e tecido aceitos no v2.** ***Erro de percepção se corrige no campo editável, não com regra
   nova no contrato.***

📌 **A 5 traça uma fronteira que vale guardar.** O contrato proíbe **invenção** — o que a foto não
evidencia, como o *"infantil"* numa foto sem escala: aí cabe regra, porque a leitura afirmou algo sem
base. O que a foto mostra e o modelo lê errado — o elástico no ombro — é **percepção**: acontece de
novo com outra foto, de outro jeito, e regra nenhuma no contrato acompanha. **Quem corrige percepção é
a pessoa, no card** — é para isso que a descrição é editável (a porta 3 da decisão de 21/09). E os
dois erros de percepção viram **critérios de comparação** no lado a lado (item 2), não regras.

### 27/09/2026 — 🔒 DECISÕES do dono, na retomada: a rodada 4 conta, e a regra de nome da imagem colada

**As duas confirmações que a pausa de 26/09 deixou abertas, dadas antes de qualquer chamada:**

1. **A rodada 4 conta como uma das duas leituras do Haiku** — *desde que a nova mande ao modelo exatamente
   o mesmo conteúdo: modelo, contrato v2, foto e parâmetros.* Três chamadas, até 12 ⚡ de catálogo, zero
   Spark; se não desse para garantir, quatro, até 16 ⚡. **Deu para garantir, e a garantia virou medição:**
   o harness conferiu antes (md5 da foto, md5 do contrato, adapter sem commit desde 09/08, nada pendente no
   disco, SDKs nas versões de então) e depois — o corpo do pedido gravado como o SDK o serializou, e **2.051
   tokens de entrada contra os 2.051** da rodada 4. O provedor tokenizou o mesmo pedido.
2. **A regra de nome da imagem colada:** arquivo com nome próprio — arrastado ou copiado do Explorer —
   **mantém o nome**; imagem sem nome vira **«Colada · dd/mm hh:mm:ss»**, na **hora local de quem colou**,
   nunca em UTC do servidor. **E o nome é só rótulo de galeria: nunca entra no prompt nem preenche o campo
   Nome do produto.** A regra corrige a proposta de 26/09 em dois pontos — os segundos no rótulo, e o
   arquivo com nome colado do Explorer, que a proposta tratava como "colada".

**E duas conferências pedidas pelo dono, antes de tudo:**

- **O harness e a evidência da F0 sobreviveram à pausa** — o `scratchpad\` mora no disco D:, fora do
  repositório; tem 2.684 arquivos, o mais velho de 09/08, e os md5 da foto (`2cb6f65a…`) e dos dois
  contratos (`963af2aa…`, `a12a8dd4…`) batem com o registrado. É durável: não foi preciso mover nada.
- **O contrato v2 NÃO estava no plano.** Só existia no harness e na evidência — e é o texto que a F1
  embute no produto. **Entrou no plano em 27/09, copiado por script** do arquivo de evidência (redigitar
  abriria a porta para um travessão ou uma reticência diferentes), e conferido de volta: o prompt de
  sistema tem md5 **`99f41400…`** em três fontes independentes — evidência, plano e o próprio harness.

### 27/09/2026 — ✅ O lado a lado que fecha a F0: medido — e a regra 2 falhou em 2 de 4

**Rodada 5:** 3 leituras (Flash, Flash, Haiku), com o R1 escrito antes — **12 ⚡ de catálogo, 0 Spark,
teto real R$ 3,22**, e o harness recusando rodar sem o arquivo do R1. Um ensaio a 0 ⚡, contra um `fetch`
falso, rodou antes das chamadas pagas e achou um defeito do próprio harness (o SDK do Google põe o corpo
dentro de um `Request`). **A cobrança do Google voltou:** nada de `402`.

| | Haiku 1 (r4) | Haiku 2 (r5) | Flash 1 | Flash 2 |
|---|---|---|---|---|
| gabarito | 4/4 · 3/3 | 4/4 · 3/3 | 4/4 · 3/3 | 4/4 · 3/3 |
| o elástico (é da barra da manga) | ❌ no ombro | ✅ no punho | ✅ punho, e o franzido no ombro | ✅ punho, e o franzido no ombro |
| o tecido (aparência, nunca composição) | ❌ "algodão ou misto" | ❌ "algodão ou mescla" | ✅ "malha aparente lisa" | ✅ "malha lisa aparente" |
| regra 2 (público sem evidência) | ✅ | ❌ **"infantil"**, até no nome | ❌ **"feminina"** | ✅ |
| custo real hoje · 2027 (centavos) | 2 · 2 | 2 · 2 | 3 · 5 | 2 · 4 |

📌 **A triagem por regra errou o elástico do Flash, e a leitura humana corrigiu:** as duas leituras dizem
*"franzido nos ombros e punhos com elástico"* — a descrição **mais fiel** da manga —, e a regra marcou
"ombro" porque a frase cita o ombro. A foto, olhada de novo, é que desfaz a confusão da rodada 4: **no
ombro há franzido, e o elástico é da barra.** A regra é triagem; quem decide é a leitura humana, que foi
para a evidência ao lado.

📌 **O achado que muda a conversa: a regra 2 do v2 reduziu, não eliminou.** A rodada 4 sugeria que o
princípio de evidência resolvia o *"infantil"*; com n = 2 por modelo, ele voltou no Haiku e o Flash
inventou *"feminina"*. Pela fronteira que o dono traçou em 26/09, é **invenção**, não percepção — a regra
já existe e foi quebrada. **Vai ao dono junto com a escolha do padrão**, como pergunta e não como
recomendação: aceitar, com o campo editável como correção, ou um aviso mecânico no card quando a leitura
volta com palavra de público.

**Custo real:** 7 centavos na rodada, **11 na F0 inteira**; **0 Spark** — saldo 3.190, conferido no banco.

### 27/09/2026 — F1a escrita e provada estruturalmente — e três achados sobre o tipo dos arquivos

**Escrita no mesmo dia, 0 ⚡, e NÃO commitada** — pedido do dono: sem commit até a prova ao vivo fechar.
O envio lê o tipo nos bytes no navegador, e o servidor confere os 16 primeiros bytes do objeto já no
Storage; uma função de envio só para o botão, o colar e o soltar; o colar e o soltar criam um Input de
Imagem solto, sem fio; o carregador que manda imagem ao provedor lê os bytes. **37 provas estruturais,
0 falhas**, cada uma vermelho→verde contra o HEAD — o carregador antigo rodando a partir do arquivo
extraído do git, lado a lado com o novo.

📌 **Três achados medidos:**

1. **O `contentType` que o envio passava era ignorado.** O `@supabase/storage-js` 2.112.2 manda um `Blob`
   como multipart, e a parte leva o tipo **do próprio Blob** — a opção só vale para corpos que não são
   Blob. É por isso que os 6 objetos no Storage também dizem `image/jpeg`: o `File` carrega o tipo que o
   navegador tirou da extensão. A função única reembala os bytes num Blob com o tipo lido.
2. **A extração de personagem manda à Anthropic o tipo que o navegador declarou** — uma foto WebP chamada
   `.jpg` volta 400, antes de cobrar. Fora da F1a: é caminho que cobra, e fica para decisão do dono.
3. **O envio da imagem canônica da ficha grava o tipo do navegador.** Fora da F1a; o carregador que lê os
   bytes já protege o provedor.

**O script dos 6 registros** foi escrito no molde do estorno de 29/08 — o UPDATE e a trava no mesmo bloco,
porque o SQL Editor só mostra a última instrução — e conferido por partes, só leitura: casa exatamente 6
linhas, e a trava prova que **só o tipo** mudou, que as **26 gerações** que citam os 6 ficaram intactas e
que nenhuma outra linha mudou. A contagem de 26/09 foi conferida em vez de repetida: **26** é quem cita os
6 em `params` **ou** no texto compilado (22 só por `params`). A varredura "antes", sobre os mesmos 104:
**98 / 6 / 0**. **Falta o dono rodar.**

**A validação ao vivo parou antes de começar.** A aba de `localhost:5599` abriu no **perfil do Chrome de
outro cliente**, onde outro Claude Code trabalhava, e caiu na tela de login. O que aconteceu nela, por
inteiro: uma navegação para `/studio` (que redirecionou para `/login`), um print dessa tela e uma leitura
de JS da origem e dos nomes de cookie — que a extensão bloqueou. Nenhum clique, nenhuma digitação. O dono
fechou a aba. **Daí nasceram a regra «Navegador» e a trava entre projetos** — na seção seguinte.

### 27/09/2026 — 🔒 DECISÕES do dono: a F0 fecha — o padrão é o 3.7 Flash, e o público inventado vira aviso no card

**1 · O padrão da lista de produto é o Gemini 3.7 Flash; o Haiku permanece no seletor.** O motivo, nas
palavras do dono: *2 de 2 no elástico e 2 de 2 descrevendo aparência em vez de composição; empate na regra
do público, com a falha do Flash («feminina») bem menos danosa ao prompt que a do Haiku («infantil»).* É o
valor que a migration da F1 grava — e confere — como padrão da lista de produto.

**2 · O público inventado vira aviso automático no card** — determinístico, sem chamada nova: uma **lista
fechada** de termos de público, gênero e tamanho, em português e em inglês, aplicada ao **Nome** e à
**Descrição**, com **destaque e remoção em um clique** — **nunca remoção silenciosa**. **A regra 2 do v2 fica
no contrato.** Entra no escopo da F1, no card (item 9 do plano, com a lista proposta para o dono conferir).

📌 **O achado, registrado como o dono pediu: regra no contrato REDUZ, não elimina.** Com o princípio de
evidência escrito no contrato, **2 de 4 leituras** ainda inventaram público — *"infantil"* (Haiku, até no
nome) e *"feminina"* (Flash). Uma regra num prompt é uma instrução a um modelo, e um modelo às vezes não
obedece: a segunda rede tem de ser **determinística**, do nosso lado — como toda trava desta casa.

**3 · A invariante da F1, registrada no plano (item 10):** **o rótulo ou o nome de arquivo do asset nunca
preenche o Nome do produto nem entra no prompt.** O próprio asset da F0 prova o motivo: o rótulo de
`06778db7` é *"blusa-azul-de-linho-manga-curta"*, e o gabarito da F0 trata *"linho"* como erro — a peça é
malha.

**4 · Os 6 registros corrigidos — script rodado pelo dono, e provado.** A varredura sobre os mesmos 104 de
26/09: **104 / 0 / 0** (antes, 98 / 6 / 0). E conferido por fora, com as impressões digitais medidas antes de
ele rodar: o resto das 6 linhas, as 26 gerações e as 98 outras linhas saíram **idênticos** — só o tipo mudou.

### 27/09/2026 — ✅ F1a FECHADA: a prova ao vivo — e dois defeitos que só ela achou

**A prova ao vivo, 0 ⚡**, no perfil do projeto e num projeto de teste novo, lida do store, do DOM e do banco:
soltar, colar sem e com nome, o botão com **um WebP de verdade chamado `.jpg`** — que virou **`image/webp` no
caminho, no registro e no Storage**, o caso que abriu a F1a —, as quatro recusas (**0 assets, 0 objetos no
Storage**), colar num campo de texto (o canvas não interceptou), recarregar (os cards voltaram), e **o Ctrl+V de
verdade**, duas vezes: um print na área de transferência do Windows (**«Colada · 27/09 22:48:41»**, na hora do
navegador — no servidor, em UTC, o mesmo instante já era 28/09) e um arquivo copiado no Explorer (o rótulo é o
nome do arquivo). Final: 8 cards, **0 arestas**, cada card guardando **só o asset**.

📌 **Dois defeitos que as 37 provas estruturais não pegaram, e a prova ao vivo pegou em minutos:**

1. **O registro travava dentro do Next.** O arquivo e a miniatura subiam ao Storage, e a conferência dos 16
   primeiros bytes nunca voltava — *«Enviando 1 imagem…»* para sempre, nenhuma linha em `assets`. **No harness
   (Node puro) a mesma função funcionava.** O mecanismo, **medido**: o corpo de uma resposta duplicada por `tee`
   — o que o `fetch` do servidor faz para cache e deduplicação — **não termina o `cancel()` enquanto a outra
   cópia está aberta**; sem `tee`, termina. O `await reader.cancel()` esperava para sempre. Conserto: **abortar**
   a requisição (nunca esperar um cancelamento), com teto de 10 s — estourou, o registro é **recusado**, nunca
   aceito às cegas.
2. **Clicar e colar punha o card no centro.** Clicar no fundo do canvas inicia o arrasto do React Flow, que
   dispara um "saiu" no wrapper — e a posição do ponteiro era zerada. Medido: só passando o mouse, o card nascia
   sob o ponteiro; com clique, no centro. Conserto: a posição vem da captura no documento (movimento e clique), e
   "está no canvas?" é perguntado ao retângulo dele na hora de colar. **Reprovado com o Ctrl+V real:** (711, 630)
   = o ponto do clique.

📌 **A lição do primeiro:** *um harness fora do ambiente de verdade prova a lógica, não o ambiente.* A função
era a mesma; o `fetch` não era. É o mesmo argumento que fez a prova ao vivo existir na regra 8 — e desta vez
ela pagou o próprio custo em minutos.

*Sobrou 1 objeto órfão no Storage, da tentativa travada (`…/references/ee8f3d30….png` e a miniatura), sem linha em
`assets`. ~~Fica para a limpeza que o botão de apagar trouxer.~~ **Revogado pelo dono na mesma noite — a entrada
seguinte.***

### 27/09/2026 — 🔒 DECISÃO do dono, na pausa: o órfão do envio não espera o botão de apagar

**As três perguntas do dono sobre o envio que travava, e as respostas medidas:**

1. **A causa foi eliminada ou só limitada pelo teto?** **Eliminada.** O que travava era esperar um cancelamento; não
   sobrou nenhum. Depois do conserto, **8 de 8 envios** levaram **0,7 a 1,7 s** da subida ao registro — medido no
   banco, `assets` contra `storage.objects`, miniatura inclusa —, e o teto de 10 s nunca disparou.
2. **O teto cobre a transferência?** **Não** — só a leitura dos 16 bytes que o servidor faz no Storage. A
   transferência do navegador, até 10 MB, acontece antes e fora dele: não há recusa falsa em conexão lenta. O outro
   lado fica registrado como ponto a decidir: **a transferência não tem teto nosso**, e uma rede que empaca deixa
   «Enviando…» até o navegador desistir ou a página recarregar.
3. **O arquivo que já subiu fica órfão?** **Fica.** O navegador sobe o arquivo e a miniatura antes de pedir o
   registro, e nenhuma falha do registro os apaga. O de hoje é o único do bucket: **2 objetos de 189**.

**A decisão:** **a limpeza no caminho de falha é a primeira tarefa da retomada, e não pode depender do botão de
apagar.** 📌 *A frase que eu tinha escrito — «fica para a limpeza que o botão de apagar trouxer» — punha a
correção de um defeito do envio atrás de uma funcionalidade que nem tem data.* O que a tarefa entrega, a prova, e
o caso que ela não cobre (a aba fechada entre a subida e o registro, que só uma varredura pega — **o dono decide se
entra**) estão no plano, fim da seção F1a.

### 01/10/2026 — 🔒 DECISÕES do dono, na retomada: os seis pontos que a pausa deixou abertos — todos 0 ⚡, nesta ordem

**Antes de tudo, conferido:** o deploy de produção do `5181d29` (a F1a) ficou **READY** — `dpl_HRk2NDdt…` —, e o que
está no ar é o `f28a0a3`, o commit de docs por cima dele, também READY (lido pelo MCP da Vercel; o time e o projeto
são os da regra «Navegador» (g)).

**As seis decisões** — quatro delas resolvem pontos que o `ESTADO.md` de 27/09 guardava como *«o dono decide»*:

1. **A limpeza no caminho de falha do envio:** falhou o registro, apaga-se o que subiu. Prova e commit próprios.
2. **A varredura de órfãos entra — só em modo relatório:** objetos do Storage **sem registro no banco e com mais de
   24 h**. **Nada é apagado sem a aprovação dele.** O órfão de 27/09 sai por ela.
3. **Colar o *endereço* de uma imagem** deixa de ser silêncio: uma mensagem curta, orientando a usar «Copiar imagem».
4. **O e-mail da conta sai do `arquitetura.md`** — do arquivo, **sem reescrever o histórico**.
5. **A proporção e a resposta do colar.** Um print colado em produção apareceu **quadrado** no nó de imagem.
   Primeiro, descobrir onde a proporção se perde: se o arquivo no Storage está íntegro, o corte é só da prévia — e a
   miniatura passa a respeitar a proporção real, sem corte; se o envio estivesse cortando ou redimensionando,
   **parar** — *o arquivo guardado é o colado, intacto*. No mesmo conserto: **prévia local imediata** no Ctrl+V,
   trocada pelo endereço final quando o envio termina; falhou o envio, a prévia sai junto com a limpeza do item 1.
   **Sem detecção automática de formato** (1:1, 4:5, 9:16) — é decisão de produto, e fica para a frente de formatos.
   Prova e commit próprios.
6. **A transferência sem teto**, prioridade baixa: detecção de falta de progresso, com cancelamento, mensagem e
   «tentar de novo». *Se a biblioteca não informar progresso, um teto generoso proporcional ao tamanho.*

**E duas travas no caminho:** a prova ao vivo dos itens 1, 3 e 5 pede o navegador **antes**, com perfil e porta (a
regra do bastão); e **nenhum código da F1** antes da revisão do dono da lista de termos do item 9 do plano.

📌 *As seis chegaram numa mensagem que era só texto colado, sem frase do dono em volta. Texto colado pode ter sido
escrito em outro lugar — e quatro dos seis pontos eram decisão dele, ainda aberta. Perguntei antes de executar; a
resposta foi «sim, o roteiro inteiro». Uma decisão do dono não entra em vigor por ter aparecido na tela.*

### 01/10/2026 — ✅ Item 1: a limpeza no caminho de falha do envio — «recusado» passa a querer dizer *nada gravado*

**O defeito, medido contra o código de 27/09:** o navegador sobe o arquivo e a miniatura **antes** de pedir o
registro, e **cinco de cinco** recusas do registro — o tipo que os bytes desmentem, a cabeça que não se lê, a
extensão que não é a do tipo, a entrada que não passa no Zod, o banco que recusa o insert — respondiam «recusado» e
**deixavam 2 órfãos** no bucket. Um sexto caminho era pior: quando o link não assinava **depois** do insert, a função
respondia «recusado» **com a linha gravada** — a imagem na galeria e a tela dizendo que falhou.

**O contrato novo de `registerUploadedAsset`, nos dois sentidos:** `ok: true` — a linha existe e o arquivo está
ligado; `ok: false` — **nem linha, nem arquivo**, removidos na própria chamada que recusou. É no servidor porque é o
único lugar que sabe se a linha foi gravada: o navegador vê uma falha; só o servidor sabe qual.

**A limpeza só apaga o que SABE que não está registrado** (`lib/assets/discard-upload.ts`) — três conferências, e
cada uma é um motivo para não fazer nada:

- **a forma:** só `<dono>/references/<uuid>.<jpg|png|webp>`, exatamente o que o envio escreve (`upload-path.ts`, onde
  moram juntos quem escreve o caminho e quem o reconhece). Imagem gerada, quadro de vídeo, folha canônica ou
  miniatura nomeados à limpeza ficam onde estão, peça quem pedir — *pode nomear, nunca alargar*, aplicado a apagar;
- **a linha:** caminho com linha em `assets` é asset, não sobra. E *"não consegui perguntar"* não é *"não tem linha"*:
  na dúvida, nada sai;
- **o dono:** a remoção roda com a sessão de quem chama — a política `assets_objects_delete_own` é a última palavra.

**No navegador** (`uploadPreparedImage`): a transferência que falha pede a limpeza ao servidor — *"falhou"* é o que o
navegador viu, e uma resposta perdida na volta deixa o objeto gravado —; e a função **deixou de lançar exceção**. No
canvas, uma exceção deixava a trava *«Ainda enviando…»* de pé até recarregar a página: a bandeira agora cai num
`finally`.

**Provado — 26 provas estruturais, 0 falhas, vermelho→verde contra o `f28a0a3` extraído do git** (banco e bucket em
memória; nenhum pedido saiu da máquina):

| | hoje (HEAD) | depois |
|---|---|---|
| as 5 recusas do registro | «recusado» · **2 órfãos** cada | «recusado» · **0 objetos, 0 linhas** — a mesma resposta ao navegador |
| o link que não assina depois do insert | «recusado» **com 1 linha gravada** | «recusado» · 0 linhas, 0 objetos |
| a transferência que «falha» tendo gravado | **1 órfão** | 0 |
| a chamada de registro que nunca responde | **lança exceção** | responde «recusado», nunca lança |
| as 8 guardas — pasta alheia, miniatura de imagem registrada, o mesmo caminho duas vezes, pasta que não é de envio, consulta que falha, `remove` que falha, linha que não sai, só o original | — | **nada indevido é apagado**, e 0 linhas sem arquivo |

📌 **O que a limpeza NÃO cobre, medido e dito:** a chamada de registro que **nunca responde** deixa os 2 objetos —
de propósito. Ninguém do lado do navegador sabe se a linha foi gravada, e *uma linha sem arquivo é pior que um
arquivo sem linha*: a primeira aparece na tela como moldura quebrada, a segunda é invisível. Junto com a aba fechada
no meio do envio, **é o que a varredura do item 2 existe para pegar.**

*Evidência: `scratchpad\evidencias\pausa-0110-limpeza-envio\`. A prova ao vivo está na entrada de fechamento.*

### 01/10/2026 — ✅ Item 2: a varredura de órfãos — só relatório, e apagar é um segundo ato

**O que é:** `npm run sweep:orphans` (`scripts/sweep-storage-orphans.mts`). Lê o bucket `assets` inteiro pela API do
Storage e a tabela `assets`, e mostra o que não tem dono no banco. **O rodar padrão só lê e imprime.**

**O que é órfão.** Um objeto tem dono quando uma linha de `assets` aponta para ele, **ou** quando ele é a miniatura
(`<caminho>.thumb.webp`) de um que tem — a miniatura não tem linha própria. Do que sobra, **só o que tem mais de 24 h
é órfão**: mais novo que isso pode ser um envio a caminho da própria linha, e o relatório o lista à parte, nunca
como coisa a apagar. Um objeto **sem data** não é julgado.

**E o relatório conta o inverso** — linhas de `assets` cujo arquivo não está no bucket. Não é órfão, e a varredura
não toca nele; mas é a falha que aparece na tela como moldura quebrada, e uma varredura que só olhasse para um lado
nunca a diria. *(Também é a contraprova do item 1: se a limpeza apagasse o arquivo de uma linha registrada, é aqui
que apareceria.)*

**Apagar é um segundo ato, separado, e é do dono.** O comando de remoção exige a **lista que um relatório salvou**
(`--saida`) e o **código de confirmação** que ele imprimiu — o que sai é o que alguém olhou, nunca o que o bucket
tiver na hora do comando. E cada caminho é conferido de novo antes de sair: ainda existe, ainda sem linha, ainda com
mais de 24 h, **o mesmo objeto** (mesma data, mesmo tamanho). O que não confere é pulado, com o motivo. Rodar duas
vezes não apaga nada na segunda.

**Provado:**

- **a lógica — 14 provas, 0 falhas**, com bucket e tabela inventados (o julgamento e o plano de remoção são funções
  puras): a miniatura de uma imagem registrada nunca é órfã; 23,99 h é recente e 24 h em ponto é órfão; um caminho
  que ganhou linha depois do relatório é pulado, um objeto substituído é pulado, um que já saiu é pulado; o código
  de confirmação muda se a lista muda;
- **o bucket de verdade, por dois caminhos independentes** — o script (API do Storage) e um SQL direto em
  `storage.objects` × `assets`, pelo MCP: **191 objetos · 113 linhas · 2 órfãos · 0 recentes · 0 linhas sem arquivo**,
  nos dois.

**Os 2 órfãos são o par de 27/09, e mais nenhum:** `…/references/ee8f3d30-….png` (5.049 bytes) e a miniatura dele
(1.840) — **6.889 bytes**, de 28/09 01:41 UTC, o envio que travou na prova ao vivo da F1a. **Nada foi apagado:** a
lista está salva na evidência, com o código `97b5f050fd57`, **à espera da aprovação do dono**.

📌 **A regra do caminho da miniatura mora em dois lugares, e por isso tem trava.** Um script rodado pelo Node puro
não importa os módulos do produto; ele repete o sufixo `.thumb.webp` — e, antes de qualquer leitura, abre
`src/lib/assets/thumbnail-path.ts` e **se recusa a rodar** se a regra de lá tiver mudado. *Uma regra em dois lugares é
uma regra que diverge; esta decide o que é apagado.*

*Evidência: `scratchpad\evidencias\pausa-0110-varredura-orfaos\`.*

### 01/10/2026 — ✅ Item 3: colar o endereço de uma imagem deixa de ser silêncio

No menu do navegador, «Copiar endereço da imagem» é vizinho de «Copiar imagem». O primeiro põe uma linha de texto
na área de transferência, o canvas não recebe texto, e esse colar **não fazia nada e não dizia nada** — o arrastar de
link tinha frase desde a F1a; o colar, não. Agora o canvas responde: ***«Isso é o endereço da imagem, não a imagem.
No site, use «Copiar imagem» e cole aqui.»*** **E continua sem buscar o endereço** — seria um segundo caminho de
entrada, e um servidor indo atrás de endereço de terceiros.

**O que conta como endereço** (`lib/canvas/pasted-address.ts`, pura): **um endereço só** — sem espaço nem quebra de
linha no meio —, de um dos esquemas que aquele item do menu produz: `http(s)://`, `data:image/`, `blob:`, `file://`.
**Não se pergunta se termina em `.png`:** endereço de foto de marketplace raramente termina. Uma frase, uma frase com
link dentro, um domínio solto continuam sem resposta — frase para todo colar perdido seria ruído. As duas guardas de
sempre vêm antes: colar num campo de texto continua sendo colar texto, e um `<dialog>` aberto não recebe.

**Provado:** a tabela-verdade do endereço, **18 de 18**; e o vermelho→verde do colar sem arquivo — no HEAD, uma linha
(`if (files.length === 0) return;`) e nenhuma frase; depois, o mesmo ramo lê o texto colado, sem `fetch` nenhum.

*Evidência: `scratchpad\evidencias\pausa-0110-colar-endereco\` (12 provas, junto com o item 4). A prova ao vivo está
na entrada de fechamento.*

### 01/10/2026 — ✅ Item 4: o e-mail da conta sai do `arquitetura.md` — do arquivo, não do histórico

A linha «Conta» da tabela de infraestrutura do `arquitetura.md` trazia o e-mail da conta desde o primeiro commit de
documentação, público junto com o repositório. **Saiu do arquivo; o histórico não foi reescrito** — é o que o dono
decidiu, sabendo que o commit `b8ac866` continua guardando o endereço. A linha segue dizendo o que importa: uma conta
só nos três serviços.

**Provado:** `docs/arquitetura.md` com **1** linha em forma de e-mail no HEAD e **0** depois; nenhum outro arquivo
muda; e o que sobra nos arquivos rastreados são **exemplos**, não endereços de ninguém — o texto de ajuda do campo de
e-mail do login (`pt-BR.ts`) e dois comentários do `config.toml` do Supabase.

*Evidência: `scratchpad\evidencias\pausa-0110-colar-endereco\`.*

### 01/10/2026 — ✅ Item 5: a proporção se perdia na PRÉVIA, e só nela — e a foto colada passa a aparecer na hora

**Primeiro, onde a proporção se perde — medido antes de mexer em qualquer coisa.** O print que o dono colou em
produção é o asset `480d9973` («Colada · 30/09 17:08:12»), o único envio depois de 27/09:

| | largura × altura | bytes |
|---|---|---|
| a linha em `assets` — o que o navegador mediu ao colar | 227 × 332 | 137.237 |
| **o arquivo no Storage** — cabeçalho do PNG lido dos bytes, e o `sharp` | **227 × 332** | **137.237** |
| **a miniatura no Storage** | **227 × 332** | 9.750 |

**O arquivo guardado é o colado, intacto** — mesmas dimensões, mesmo número de bytes; o envio não reencoda nem
redimensiona. **Nenhum arquivo quadrado existe.** Quem cortava era a moldura do card: um quadrado com `object-cover`
mostrava **68,4%** da altura do print e escondia **31,6%** (45 px em cima, 45 embaixo, numa moldura de 196 px —
medida ao vivo). Como o Storage estava íntegro, o conserto seguiu — pela regra do dono, um envio que cortasse seria
motivo para **parar**.

⚠️ **O print não é 9:16.** Tem 227 × 332 — proporção 0,68, perto de 2:3; um 9:16 dessa altura teria 187 px de
largura. Como os bytes guardados são os bytes colados, **essa é a medida do recorte que chegou à área de
transferência**: nada no caminho alargou nem cortou.

**O conserto da moldura:** `cover` → `contain`. A moldura continua um quadrado que **não muda de tamanho**, e a foto
cabe inteira dentro dele — a regra que a moldura de resultado já seguia (*«a moldura nunca muda de tamanho»*). **Sem
detecção de formato,** como o dono mandou: o card não calcula proporção e não nomeia 1:1, 4:5 ou 9:16.

**A resposta do colar: a foto na hora.** Até aqui o canvas respondia a um Ctrl+V com uma frase, e o card aparecia
quando tudo tinha terminado — a subida, a miniatura, o registro, o link assinado e o download da miniatura —, com o
arquivo na mão do navegador o tempo todo. Agora uma **prévia local** vai para a tela antes do primeiro byte sair,
no ponto em que o card vai nascer.

📌 **A prévia não é um node — e essa é a decisão que vale guardar.** O caminho curto era criar o card vazio e
preenchê-lo depois; ele poria no grafo, e no autosave, um card sem asset — que ficaria salvo se a aba fechasse no
meio. A prévia é desenhada pelo canvas (`ViewportPortal`), fora do store: **um card existe quando o asset existe**,
e um gesto que falha deixa o grafo como estava. Quando o envio termina, o card nasce no mesmo ponto e recebe
emprestado o mesmo endereço de memória (`local-previews.ts`, por id de asset, fora do `data`), até a imagem de
verdade carregar. O `blob:` vive só na aba — **nunca no grafo** (decisão 3).

**Para provar sem navegador, o gesto saiu do hook:** `lib/canvas/image-gesture.ts` faz o que o gesto faz depois que
os arquivos foram conferidos, e `use-image-gestures.ts` ficou com o que é escutar — área de transferência, ponteiro,
arrasto.

**Provado — 36 provas estruturais, 0 falhas:** as medidas do Storage acima; `cover` → `contain` contra o HEAD; a
prévia aparece com **0 envios começados**; o card nasce **no mesmo ponto** da prévia e guarda só
`{ assetId, kind, instrucao }`, sem `blob:` no grafo; falhou o envio → a prévia sai, **0 objetos no bucket**, o
grafo intocado (revisão 0); três fotos com a do meio falhando → as prévias vão **3 → 2 → 0**, 2 cards, 0 órfãos; e
o empréstimo — solto quando a imagem de verdade carrega, ou sozinho aos 120 s se ninguém vier buscar.

📌 **Um achado no caminho, consertado:** trocar de projeto no meio do envio punha o card **no projeto errado** — o
store do canvas é um só, e quando o envio terminava ele já guardava o grafo do outro projeto. Agora a foto fica na
galeria e o card não nasce num canvas que não é o do gesto.

📌 **E um ponto para o dono decidir, que eu não toquei:** os outros três cards de Input — **Pose/Ângulo**,
**Character Sheet** e as fotos do **Produto** — cortam do mesmo jeito (`cover` num quadrado). O pedido foi o nó de
imagem. No de Pose o corte pesa mais, porque a pose é o corpo inteiro; em todos, é só a prévia — o provedor recebe o
arquivo inteiro.

*Evidência: `scratchpad\evidencias\pausa-0110-proporcao-e-previa\`. A prova ao vivo está na entrada de fechamento.*

### 01/10/2026 — ✅ Item 6: todo passo do envio tem teto — e a falha de rede ganha «Tentar de novo»

**O que estava aberto.** O único teto do envio eram os 10 s do servidor para ler dezesseis bytes. Tudo o que o
**navegador** espera não tinha nenhum: uma rede que empacasse no meio deixava «Enviando…» até o navegador desistir
ou a página recarregar — e, no canvas, todo colar nesse meio-tempo era recusado com «Ainda enviando…». Medido contra
o código de 27/09, com o relógio avançado **24 horas**: o envio continua pendente.

**O teto é por tamanho, porque a biblioteca não informa progresso.** A decisão pediu detecção de falta de progresso
e nomeou o próprio plano B. Lido na fonte do `@supabase/storage-js` 2.112.2: o `upload` é um `fetch` puro — **sem
evento de progresso e sem como passar um sinal de interrupção**. Vale o teto.

| o passo que espera a rede | o teto | passou do teto |
|---|---|---|
| «quem está logado?» | 20 s | `stalled` — nada subiu |
| **a transferência do arquivo** | **60 s + o tempo do arquivo a 32 kB/s** — 64 s para o print de 30/09, 92 s para 1 MB, **380 s para 10 MB** | `stalled`, e a limpeza é pedida na hora |
| a transferência da miniatura | 30 s | **o envio segue sem ela** — miniatura é best-effort, e a grade cai para o original |
| o registro | 75 s — acima dos 60 s do `maxDuration` da página | `stalled`; nada é apagado (ninguém sabe se a linha foi gravada) |

📌 **«Generoso» é o desenho inteiro.** O único desfecho pior que esperar demais é cancelar um envio que ainda andava
— a *recusa falsa em conexão lenta*, que o dono perguntou em 27/09. Uma linha de 32 kB/s (≈ 256 kbit/s) termina
**qualquer** arquivo dentro do teto, com 60 s de folga; o teto só alcança uma linha mais lenta que isso.

📌 **«Cancelado» aqui quer dizer *desistir, e limpar depois* — e isso precisa ficar dito.** Sem sinal de interrupção,
o pedido abandonado continua lá fora. A tela para de esperar; o que ele deixar é apagado **quando ele terminar**
(provado: o arquivo que termina de subir depois da desistência sai, 0 objetos). A miniatura abandonada só é limpa
depois que o registro também acabou — uma limpeza no meio não acharia a linha e tiraria o original de debaixo do
registro.

**«Tentar de novo».** Passou do teto, ou a rede falhou: *«O envio não terminou a tempo e foi cancelado.»*, com o
botão. No canvas, o aviso que oferece o botão **não some sozinho** (tem um ✕) e o clique reenvia **só o que falhou**,
sem colar de novo — com o rótulo do instante em que foi colado, e o card nascendo **ao lado** dos que já entraram. No
seletor, o botão reenvia o arquivo sem escolhê-lo no disco outra vez. **O botão só existe para o que uma segunda
tentativa resolve** — a rede; um arquivo que não é o que diz ser falha igual toda vez, e sessão expirada pede login.
E o clique passa pela mesma porta de «um gesto por vez»: **é um clique, nunca um efeito.**

**Provado — 34 provas estruturais, 0 falhas**, com o relógio de mentira do Node (nenhum segundo esperado, nenhum
pedido saindo): 1 ms antes de cada teto o envio ainda espera, no teto responde; o controle, quando tudo responde,
não toca em teto nenhum. *Duas das 34 ficaram vermelhas na primeira execução, e o erro era do harness, não do código
— uma lia a linha do banco depois de o cenário seguinte zerá-lo; a outra esperava «Colada · …» de um arquivo que
tinha nome. Corrigidas no harness e ditas aqui.*

📌 **O limite deste desenho, para o dono decidir se vale mais:** um teto por tamanho demora a perceber uma linha
morta — **seis minutos** numa foto de 10 MB. Detecção de progresso de verdade perceberia em segundos, em qualquer
tamanho, e interromperia o pedido de fato; para isso a transferência teria de **deixar de passar pela biblioteca**
(um pedido nosso, direto ao mesmo endereço do Storage). Não fiz: a instrução nomeava o teto para este caso, e trocar
o transporte de um envio provado ao vivo em 27/09 é decisão dele.

*Evidência: `scratchpad\evidencias\pausa-0110-teto-transferencia\`.*

### 01/10/2026 — 🔒 O dono não aprovou de primeira: três conferências antes de apagar — e os 2 órfãos saem

**O relatório dizia «2 órfãos»; a decisão da pausa falava em «o órfão».** Antes de aprovar, o dono pediu três
respostas — e a regra dele era a certa: *se alguma não fechar, não apague nada e traga o achado.*

**1 · O segundo é a miniatura do primeiro.** É **um envio, dois objetos**: o navegador sobe o arquivo e a miniatura
antes de pedir o registro. `…/references/ee8f3d30-….png` (PNG lido nos bytes, 360 × 240, 5.049 bytes, 27/09 22:41:18)
e `….png.thumb.webp` (WebP, 1.840 bytes, 232 ms depois). **A ação que os criou:** o primeiro gesto da prova ao vivo
da F1a — soltar `prova-f1a-soltar.png` no canvas —, que travou no registro. **Provado pelo md5:** os dois são byte a
byte iguais aos dois objetos do asset `1add6dc0`, que é o mesmo arquivo enviado de novo 3 min 52 s depois, já com o
conserto. *O que saiu tem cópia idêntica, registrada, que continua no bucket.*

**2 · A varredura cruza o bucket com UMA coluna — `assets.storage_path` — e isso cobre tudo, porque é a única coluna
do banco que guarda caminho de arquivo.** Não era para acreditar: o banco inteiro foi lido linha a linha, cada linha
convertida em texto — as 21 tabelas de `public`, `auth.users`, `auth.identities` e as do `storage`. Caminho de bucket
ou nome de arquivo de mídia: **113 de 113 em `assets`, 0 em todas as outras** — `generations` (719 linhas; os 641
«uuid/» do `params` são endereços da fila da fal), `extractions` (8), `asset_montage_parts` (6, sem coluna de texto).
As outras tabelas apontam para arquivo **por id de asset**, em 8 colunas com chave estrangeira para `assets(id)`; um
objeto sem linha não tem id, e nenhuma delas tem como apontar para ele. E a busca direta pelos dois — o uuid do
caminho e o id de cada objeto — deu **0 em todas as tabelas**.

**3 · O canvas salvo não os conhece.** `workflows.graph`, 6 linhas para 6 projetos: nenhum grafo contém o uuid, e
**nenhum grafo guarda caminho** — os cards guardam id de asset, e os 25 ids dos seis grafos têm linha em `assets`.

**A remoção, pela lista salva e o código `97b5f050fd57`:**

| | antes | depois |
|---|---|---|
| objetos no bucket | 191 | **189** |
| órfãos | 2 | **0** |
| linhas sem arquivo | 0 | 0 |
| bytes no bucket | 235.380.448 | 235.373.559 — **6.889 a menos**, exatos |

Conferido por dois caminhos (o script e o SQL do MCP); o asset `1add6dc0` segue intacto, com os mesmos md5. **Rodada
de novo, a remoção não apaga nada** (*«2 pulados — já não existe no bucket»*), e **com um código errado, recusa**.

📌 **A lição do item 2 da conferência, que vale para a próxima varredura de qualquer coisa:** *«cruzei com a tabela
certa»* é uma frase sobre o desenho; *«não está em tabela nenhuma»* é uma medição. A varredura foi desenhada sobre a
primeira, e só a pergunta do dono fez a segunda existir. Para apagar, a segunda é a que conta.

📌 **E uma regra de trabalho que saiu daqui:** as mensagens do dono chegam **coladas**, porque ele planeja no Claude
chat e traz a resposta. Parei duas vezes para perguntar se o texto colado era pedido dele; ele respondeu que é. **Texto
colado do dono é o roteiro do dono** — e a resposta volta em texto que ele possa levar.

*Evidência: `scratchpad\evidencias\pausa-0110-varredura-orfaos\tres-conferencias-e-remocao-2026-10-01.md`.*

### 01/10/2026 — 🔒 INVARIANTE da varredura: `assets.storage_path` é a única coluna do banco que guarda caminho de arquivo do Storage

**Decisão do dono, depois da remoção:** o que as três conferências mostraram à mão vira **regra escrita e mecanismo**.

> ## `assets.storage_path` é a única coluna do banco que guarda caminho de arquivo do Storage.
>
> **Qualquer coluna nova que guarde caminho precisa entrar na varredura** — e *entrar* quer dizer uma coisa só: ser
> declarada em `PATH_COLUMNS`, em `scripts/sweep-storage-orphans.mts`. Todas as outras tabelas chegam a um arquivo
> por **id de asset** (chave estrangeira para `assets(id)`), nunca por caminho.

**Por que isto é invariante e não detalhe.** A varredura decide que um arquivo "não tem dono" olhando só para as
colunas que conhece. No dia em que nascer uma coluna com caminho — a foto de um produto, um avatar, uma capa — e
ninguém avisar, **um arquivo em uso seria listado como órfão, com código de confirmação pronto para apagá-lo.**

**A guarda, no próprio script — antes de listar qualquer coisa e antes de apagar qualquer coisa.** Ela lê **toda outra
coluna de texto, jsonb ou lista** de `public` procurando caminho do bucket; se achar, **recusa** — diz a tabela, a
coluna, quantas linhas e um exemplo —, não lista nada e não apaga nada, com saída de erro.

- **O padrão é construído do que o bucket tem:** um dono **e** uma pasta que existe — `<uuid>/(canvas|entities|frames|references|video)/`.
  O dono casa pela forma (qualquer uuid: não cresce com o número de usuários), a pasta pelo nome. Precisa das duas
  coisas: `generations.params` está cheio de uuid seguido de barra — os endereços da fila da fal —, e eles não são
  caminho de nada daqui.
- **Texto é conferido no banco** (o operador de expressão regular do PostgREST: nenhum dado viaja); **jsonb e listas
  são lidos e conferidos aqui** — com a contagem de linhas lidas contra a contagem da tabela.
- **As colunas são descobertas, não listadas à mão:** a descrição que o PostgREST publica do schema `public`. Coluna
  nova entra na conferência sozinha.

📌 **A guarda que não enxerga RECUSA — nunca passa às cegas.** Antes de procurar nas outras colunas, o padrão é rodado
na coluna declarada, **onde os caminhos estão**: uma busca que volta vazia ali é uma busca quebrada, e *"não achei"*
de uma busca quebrada não prova nada. É o mesmo desenho da sonda de chaves, que lê cada resposta contra um controle
com chave falsa. Tabela lida pela metade e coluna declarada que não existe recusam do mesmo jeito.

**Provado vermelho→verde — 20 provas, 0 falhas, em banco SIMULADO, sem tocar em produção** (tabelas e bucket em
memória, pela mesma porta por onde entra o Supabase):

| | sem a guarda (o script de hoje cedo) | com a guarda |
|---|---|---|
| nasce `produtos.foto_path` com o caminho de uma foto em uso | a foto entra na lista de órfãos, ganha código, **e a remoção a apagaria** | **recusa**, aponta `produtos.foto_path`, não lista, 0 apagados |
| a remoção, com lista e código válidos de horas antes | — | recusada também: a guarda roda de novo na hora de apagar |
| o caminho num jsonb (raso ou aninhado), numa lista de texto, em outra coluna da própria `assets`, dentro de um endereço inteiro | — | **5 de 5** achados |
| o endereço da fila da fal, um uuid com outra pasta, um prompt que fala de pastas | — | **não** é caminho — o banco de hoje passa |
| a coluna declarada em `PATH_COLUMNS` | — | deixa de recusar, **e a foto deixa de ser órfã** (3 → 2) |

**E no banco de verdade, só leitura, 7 s:** *«caminho do bucket só em assets.storage_path — conferidas **60** outras
colunas de texto e jsonb, em **18** tabelas de public: **0** com caminho. (controle: o padrão reconheceu **118**
caminhos na coluna declarada.)»* — 199 objetos · 118 linhas · 0 órfãos · 0 recentes · 0 linhas sem arquivo.

*Evidência: `scratchpad\evidencias\pausa-0110-varredura-orfaos\numeros-guarda-do-invariante-*.md` e
`relatorio-com-a-guarda-no-banco-de-verdade-2026-10-01.txt`.*

### 01/10/2026 — ✅ O defeito que só a tela mostrou: o aviso do canvas nascia ATRÁS da barra de abas — desde a F1a

**Achado na prova ao vivo.** O aviso do gesto — *«Enviando…»*, cada recusa, *«A imagem entrou no canvas…»* — existia no
DOM e **não era visto por ninguém**. Medido: o aviso em (466, **16**), com 38 px de altura; a barra de abas do estúdio
é `absolute top-3 h-14 z-20` — **de 12 a 68 px** —, e o canvas passa por baixo dela. O aviso inteiro ficava atrás.

**É da F1a, de 27/09.** A prova daquele dia leu o aviso **do DOM** e o deu por visto; o print dela
(`f1a-99-…travou-em-enviando.jpg`) não tem aviso nenhum na tela — estava lá, e ninguém reparou. *O dono colou um
print em produção e não viu «Enviando…»: não havia como ver.* E as três frases desta pausa — o endereço colado, a
recusa, o «Tentar de novo» — nasceriam no mesmo lugar: um botão que ninguém alcançaria.

**Conserto:** `top-4` → `top-20`, o mesmo recuo que o trilho da barra lateral usa para sair de baixo da barra de abas.
Depois: aviso em (466, **80**), abaixo dela — nos três prints da prova.

📌 **A lição, que é a de 06/09 chegando por outra porta:** *o DOM diz o que foi montado; só a tela diz o que foi
visto.* Uma prova que lê `textContent` passa com o elemento atrás de outro. E o meu primeiro teste de "está visível?"
também enganava — `elementFromPoint` devolve o que está **por baixo** de um elemento com `pointer-events: none`, e o
aviso é um. O que decidiu foi a geometria (o retângulo do aviso dentro do retângulo da barra) e **um print**. *É o
caso em que a regra do print decisivo se paga: a afirmação é visual, e número nenhum de `textContent` a carrega.*

*Evidência: `scratchpad\evidencias\pausa-0110-ao-vivo\` — os três prints e `numeros-ao-vivo.md`.*

### 01/10/2026 — ✅ A prova ao vivo dos itens 1, 3, 5 e 6 — e o fechamento da pausa

**Navegador liberado pelo dono** — perfil «Jorge Alves - DevIA», porta 5599, projeto «Teste F1a — colar e soltar»;
escolhido por ele entre três conectados, pelo pedido de conexão do Chrome. Logado como a conta do projeto (os 6
projetos e 3.190 ⚡). **0 ⚡:** nenhum gesto chegou a provedor — saldo 3.190 antes e depois, 0 lançamentos, 0 gerações.

| item | o que a tela e o banco mostraram |
|---|---|
| **5 · o print 9:16, com Ctrl+V de verdade** | bitmap 360 × 640 na área de transferência do Windows (`isTrusted`). **O card mostra a foto inteira:** proporção 0,5625, `contain`, 110 × 196 numa caixa de 196 × 196, **0 px cortados** (um print). **O arquivo guardado é o colado:** 16.573 bytes e o **mesmo SHA-256** no navegador e no Storage, cabeçalho PNG 360 × 640 |
| **5 · a resposta do colar** | prévia na tela aos **19 ms**; card aos ~2 s; **0 amostras sem foto**; durante o envio o store não muda (8 nodes, revisão 0); o card nasce no mesmo ponto, sem `blob:` no grafo |
| **1 · a recusa forçada do registro** | varredura antes e depois: **193 objetos, 0 órfãos, 0 recentes** nos dois. Os logs do Supabase mostram o arquivo e a miniatura **subindo** (`POST 200`) e, 1,15 s depois, **saindo** (`DELETE 200`) — na chamada que recusou. Na tela: *«O arquivo não é o que diz ser, e não entrou na galeria.»*, sem botão; o gesto seguinte funciona |
| **3 · o endereço colado** | a frase, no colar sintético e no **Ctrl+V de verdade**; frase com link dentro → silêncio; dentro de um campo de texto → silêncio, o foco fica no campo |
| **6 · o teto e o botão** | no teto: *«O envio não terminou a tempo e foi cancelado.»* com **«Tentar de novo»** e ✕; 14 s depois o aviso continua lá; o clique reenvia e o card nasce — com o rótulo **«Colada · 01/10 21:06:45»**, o instante em que foi colada, não o do clique (21:07:10). O ✕ fecha. No seletor, o mesmo botão reenvia o arquivo (24 → 25 itens) |

**Os 5 assets de teste criados** (0 ⚡; esperam o botão de apagar, como os de 27/09): `3d55698e` (o colar sintético
9:16) · `ca61c3aa` (**o Ctrl+V de verdade, 9:16**) · `bb6f5eaa` (o envio travado, reenviado) · `dcc5bb54` (o «Tentar de
novo» do seletor — só na galeria) · `52464228` (o arquivo solto). Ids inteiros em `numeros-ao-vivo.md`.

**O banco no fim:** 118 linhas, **199 objetos**, **0 sem linha de qualquer idade**, 0 linhas sem arquivo; 0 objetos nos
4 caminhos que as sondas usaram. O canvas de teste: 12 nodes, 0 arestas. **O projeto do dono «Teste de copiar imagens
por print» não foi aberto nem tocado.**

**Sondas temporárias** (`SAI ANTES DO COMMIT`, em dois arquivos — para forçar a recusa e o envio travado, e ler o
store): fora. `git grep` vazio; os dois arquivos voltaram por cópia do retrato tirado antes delas, conferidos por md5.

📌 **Um engano do instrumento, dito:** para abrir o seletor por JS, o meu seletor de botão pegou «Duplicar» e criou
um segundo card do mesmo asset. Removido em seguida pela chamada que a lixeira do card faz; nenhum asset foi criado
nem apagado por isso. Não é defeito do produto.

**Os commits — um por item**, sobre o `f28a0a3`: itens 1 a 6, o invariante da varredura, o conserto do aviso, e este
fechamento. Depois dele, a lista de termos do item 9 do plano vai ao dono, para a revisão que destrava a F1.

*Evidência: `scratchpad\evidencias\pausa-0110-ao-vivo\numeros-ao-vivo.md`, quatro prints e as duas varreduras.*

### 02/10/2026 — 🔒 DECISÕES do dono, na retomada: os três pontos de 01/10, a lista v2 do aviso de público e o lote da F1

**Conferido antes de tudo:** `git status` limpo sobre o `deeac04`; saldo **3.190 ⚡** = a soma do ledger (110
lançamentos, o último de 07/09); 8 extrações, a última de 09/08; nenhuma geração desde 07/09.

**Os três pontos que o `ESTADO.md` de 01/10 guardava como «o dono decide»:**

1. **Os cards de Pose, Character Sheet e Produto ganham o conserto do Input de Imagem** — a foto inteira, na
   proporção real, e a prévia local. **É o item 0 deste lote: 0 ⚡, antes da F1**, *porque o card de Produto é
   onde a F1 mora*. Prova ao vivo e commit próprio.
2. **O teto por tamanho fica aceito.** O que 01/10 deixou como limite — seis minutos para perceber uma linha
   morta numa foto de 10 MB — vira **backlog com gatilho**: ***«transporte do envio com progresso real»***,
   **quando envios acima de 5 MB virarem rotina** (vídeo, Take Mode). *Até lá, o teto generoso serve: uma
   referência é uma foto, e foto de produto raramente passa de 5 MB.*
3. **Os 13 envios de teste ficam onde estão.** Serão **o primeiro caso do botão de apagar com auditoria de
   referências** (§9 do [`plano-video-final.md`](plano-video-final.md)). **Nada de apagar por SQL.**

**A lista do aviso de público — v2, revisada pelo dono.** Está no item 9 da F1 do
[`plano-produto-diz.md`](plano-produto-diz.md), com a tabela do que entrou e do que saiu. O que a revisão
ensina, além dos termos:

- **Uma lista de palavras precisa de uma lista de EXCEÇÕES.** «baby» é faixa etária e «baby doll» é uma
  modelagem; «bebê» é faixa etária e «rosa bebê» é uma cor. A proposta de 27/09 acenderia o primeiro produto
  do catálogo do dono — o Pijama Baby Doll. As exceções casam **antes** dos termos, **como frase**.
- **«petite» saiu** porque o catálogo decide: em semijoia é o tamanho do pingente, não o de quem usa.
- **O tamanho ganhou gramática:** mais gatilhos («tam», «veste», «manequim», «numeração», «sizes», «fits»),
  os sinais que podem ficar entre o gatilho e o valor («Tam: M», «Size - L»), e a **sequência inteira** como
  um destaque só («veste 38 a 44») — e a remoção tira a sequência inteira.
- **A prova da função vem antes de qualquer tela,** com os casos que ele escolheu: dez que não podem acender
  e sete que acendem, cada um com a entrada, o destaque e o resultado da remoção.

**O lote da F1:** a F1 do plano **por inteiro, a 0 ⚡, com provedor simulado** — os campos, o botão com portão
e preço do catálogo, o seletor, a gravação em `extractions`, o aviso com a lista v2 —, com **prova
vermelho→verde do portão e do «não cobra em falha» antes de chamá-lo**. A migration, quem aplica é ele, pelo
Session pooler. **Fora do lote, com todas as letras:** nenhum código do Modo Rápido nem de formatos.

**O pior caso da metade dele, declarado antes de qualquer clique (R1):** 3 fotos do catálogo — o Pijama Baby
Doll, uma peça com evidência visível de público, uma semijoia sem evidência —, **3 leituras no Gemini 3.7
Flash a 4 ⚡ e 1 releitura pelo Haiku**, pelo seletor: **16 ⚡ previstos; 32 ⚡ com uma repetição por clique;
teto da prova, 40 ⚡.** Sonnet fora. O saldo, 3.190 ⚡, é o teto absoluto. Os cliques pagos são dele, no
navegador dele, e só depois do teto provado e do «pode».

📌 **Uma frase do roteiro que eu li pelo plano, e digo que li:** o roteiro diz *«`record_generation` é o único
débito»*. No plano aprovado, a porta da leitura é **`record_product_reading`** — `record_generation` grava em
`generations`, e a leitura é gravada em `extractions`, como a mesma frase do roteiro pede duas linhas antes.
Executei pelo plano: **a função do banco é o único débito**, e leitura recusada ou com falha não cobra. Se a
intenção era outra, é uma linha para o dono corrigir antes da migration ser aplicada.

📌 **E a metade nova não lê a blusa.** A de 26/09 era uma leitura do card `63989469`, que a F3 usa; a de 02/10
são três fotos do catálogo. A F3 continua pedindo aquele card com descrição — uma leitura própria (+4 ⚡) ou um
texto colado. Registrado no plano como ponto aberto.

### 02/10/2026 — Item 0: Pose, Character Sheet e Produto ganham o conserto do Input de Imagem

**0 ⚡.** O dono mandou dar aos outros três cards de Input *o mesmo conserto* de 01/10 — «foto inteira na proporção
real, prévia local no colar» —, antes da F1, porque o card de Produto é onde a F1 mora.

**A foto inteira.** As três molduras cortavam para preencher (`cover` num quadrado), como a do Input de Imagem
cortava. De uma foto 9:16, cada uma escondia **43,8% da altura** — 76 px em cima e 76 embaixo nas molduras de
Pose e de Character Sheet (196 px), 18 e 18 em cada foto do Produto (46 px). Agora a foto cabe inteira
(`contain`), no mesmo quadrado, que não muda de tamanho. **Sem detecção de formato**, como em 01/10.

**A prévia local — e o que «no colar» quer dizer nestes três cards.** Colar e soltar no canvas criam **sempre um
Input de Imagem** (decisão da F1a); nenhum gesto cola dentro de um card de Pose, de Character Sheet ou de
Produto. Neles a foto entra **pelo seletor**. Então a prévia local foi posta onde a foto entra: o botão
**«Enviar imagem»** do seletor passa a deixar o arquivo emprestado ao asset que ele virou, e o card que recebe
esse asset o desenha na hora — sem «Carregando…» (nem o quadrado vazio do Produto) enquanto o link é assinado.
É o mesmo mecanismo de 01/10 (`local-previews.ts`), com uma segunda origem.

📌 **O que NÃO fiz, e digo para o dono decidir se quer:** não inventei um gesto novo. *Colar com um card de
Produto selecionado para a foto entrar nele* seria funcionalidade — e mudaria a regra da F1a, de que colar cria
um Input de Imagem. Uma foto **escolhida da galeria** também segue como era: o arquivo não está na aba.

**Um gancho só.** O Input de Imagem tinha a lógica da foto escrita dentro dele; copiá-la em mais três arquivos
seria quatro cópias de uma regra. Ela foi para `use-input-picture.ts`, e os quatro cards a usam. Os dois
efeitos do gancho são, **caractere por caractere**, os que o card de Imagem tinha no `deeac04` — o código que
a prova ao vivo de 01/10 exercitou mudou de arquivo, não de conteúdo. No Produto, cada foto pede a sua (e uma
foto acrescentada assina sozinha, onde a lista inteira era assinada de novo a cada mudança).

**O envio do seletor saiu do componente** (`lib/canvas/picker-upload.ts`), pela razão que tirou o gesto do hook
em 01/10: para ser provado sem navegador.

**Provado — 31 provas estruturais, 0 falhas**, vermelho→verde contra o `deeac04` (banco e bucket em memória;
nenhum pedido saiu da máquina): as três molduras, antes e depois; o gancho único; e o envio do seletor rodado
de verdade — a foto fica emprestada ao asset (1 endereço de memória, 0 `blob:` no banco); arquivo recusado →
nenhum envio, nenhuma prévia; envio que falha → nada emprestado e 0 objetos no bucket; ninguém veio buscar →
solta sozinha aos 120 s; duas fotos seguidas no mesmo produto → duas prévias, uma por asset.

**O que as provas estruturais NÃO alcançam, e fica para a prova ao vivo:** o gancho é código de React — o que
ele faz dentro dos três cards (a foto na hora, a troca pela miniatura sem piscar, 0 px cortados medidos na
tela) só o navegador mostra.

*Evidência: `scratchpad\evidencias\produto-diz-item0\`.*

**Estado, no fim de 02/10:** escrito e provado estruturalmente; **não commitado** — espera a prova ao vivo, que
espera o bastão do navegador. Com a F1 por cima, as mesmas 31 provas seguem verdes
(`numeros-item0-estrutural-0210-com-a-f1-3.md`); uma delas foi refinada no caminho — pedia *«nenhum
`useEffect`»* nos quatro cards, e o de Produto ganhou um legítimo, o que busca a leitura guardada. O que ela
quer dizer é *«nenhuma cópia da lógica da foto»*, e é isso que ela confere agora. A rodada que acusou fica
arquivada ao lado (`…-0210-com-a-f1.md`).

### 02/10/2026 — O aviso de público: a função com a lista v2, provada antes de qualquer tela

**0 ⚡.** `lib/product-reading/audience-terms.ts` — duas funções puras: uma **acha** (devolve posições, nunca
texto) e uma **remove** (um achado por vez). Sem rede, sem relógio. O card só as desenha.

**Provado — 16 provas de resumo sobre 104 casos, 0 falhas** (`aviso-de-publico-0210.md`):

| | |
|---|---|
| os 17 casos do dono | **10 de 10** que não podem acender não acendem; **7 de 7** que acendem, acendem — com a entrada, o destaque e o resultado da remoção de cada um |
| vermelho → verde | a proposta de 27/09 (a do plano no `deeac04`) erra **7 dos 17** — acende o Pijama Baby Doll, a Baby Look, a Rosa Bebê e o Pingente Petite, e deixa passar «Fem», «Veste 38 a 44» e «Size: M». A v2 erra **0** |
| as leituras reais da F0 (F1.7) | **5 de 5, exatas:** «infantil» / «children's» nas duas do Haiku que inventaram público — até no nome —, «feminina» / «women's» na do Flash, e **zero** nas duas limpas |
| como casa | **33 de 33** regras, cada uma com a sua entrada |
| como remove | **18 de 18** costuras — os espaços, a vírgula que sobra, o ponto de uma frase que saiu inteira, o parêntese vazio, o hífen de um nome em forma de slug |

**Três leituras que eu fiz da lista, e digo que fiz** — nenhuma muda os 17 casos; mudam os vizinhos:

1. **O possessivo acompanha o termo mesmo onde a lista não escreve `('s)`.** «A woman's blouse» destaca
   «woman's», e a remoção leva o `'s` junto. Tirar «woman» e deixar «A 's blouse» seria pior que não tirar.
2. **O hífen é fronteira de palavra.** É o que faz «infanto-juvenil» e «baby-doll» casarem — e é o que faz
   «man-made» acender «man».
3. **Um termo e um gatilho que se tocam viram um destaque só.** «Plus Size G» é um achado, não dois
   sobrepostos: um clique, uma remoção.

📌 **Os vizinhos — o que a v2 pega a mais e o que deixa passar. É a função fazendo o que a lista manda; a
decisão é do dono, numa v3 se ele quiser.** Catorze casos medidos, na seção F da evidência:

- **acende, e talvez não devesse:** «Couro *man*-made» · «Estampa do *Homem*-Aranha» · «Tecido *baby*-soft» ·
  «Vestido lilás *bebê*» (as exceções de cor são rosa, azul, amarelo e verde) · «Capa: *fits 15* inch» ·
  «Conector *female* USB»;
- **não acende, ou acende só um pedaço:** «Veste **do** 38 ao 44» («do» fica entre o gatilho e o valor) ·
  «Tamanho**s**: P, M, G» (o gatilho é singular) · «Tamanho P, M **e G**» («e» não é separador) · «sizes S **to
  XL**» · «Tamanho P **M G GG**» (só espaço não é separador) · «Roupas **infantis**» (a lista tem «infantil») ·
  «Tamanho **G1**» · «Conjunto Tamanho **(M)**».

### 02/10/2026 — F1 escrita e provada estruturalmente — aberta, à espera da migration, da tela e da metade do dono

**0 ⚡ — nenhum pedido saiu desta máquina, e nenhuma chave foi lida.** Saldo **3.190 ⚡**, igual ao da manhã.
A F1 do [`plano-produto-diz.md`](plano-produto-diz.md) está escrita por inteiro e **não está commitada**: tem
portão que autoriza gasto e caminho que cobra, e fica aberta até a metade do dono (regra 8).

**O que existe na árvore de trabalho:**

| | onde |
|---|---|
| a migration — `extractions` aprende produto; o padrão da lista de produto; `record_product_reading` | `supabase/migrations/20261002121933_product_readings.sql` |
| o script de travas para o SQL Editor (`BEGIN … ROLLBACK`, 23 casos) | `supabase/travas/f1-leitura-de-produto.sql` |
| o contrato v2, byte a byte; os tetos; o «só no vazio»; o portão; a foto; a ação; o gesto do clique; o catálogo; o aviso | `src/lib/product-reading/` — 10 arquivos |
| o adaptador de leitura do Google; o registro de leitura de produto; o custo real; o catálogo da lista | `lib/providers/google.ts` · `registry.ts` · `types.ts` · `lib/ai/pricing.ts` · `catalog.ts` |
| o card — Nome · Fotos · Descrição · seletor · «Ler a foto · N ⚡» · o aviso de público | `components/nodes/input-product-node.tsx` · `use-product-reading-catalog.ts` · `lib/i18n/pt-BR.ts` |
| o teto da descrição na rota de geração (400 → 2.000, a mesma constante do card) | `lib/generation/canvas-generate.ts` |

**O banco de ensaio — por que a migration não é uma aposta.** A migration é a única peça do lote que eu não
rodo: quem aplica é o dono, e a função que ela cria é a que cobra. Então ela rodou — num **Postgres de
verdade, em memória** (PGlite, instalado só no scratchpad), com um preparo que imita o que o Supabase traz
(papéis, `auth.users`, `auth.uid()` com a definição deles) e **as 39 migrations de produção por baixo**,
cortadas e aplicadas pelo separador do **próprio Supabase CLI 2.112.0**, a versão do projeto.

- **O chão é o mesmo:** seis impressões digitais — as 14 linhas do catálogo, as 64 colunas de seis tabelas,
  as 28 travas de quatro, o corpo de `record_extraction`, os gatilhos e as políticas — **iguais** nos dois
  lados, a de produção lida pelo MCP, só leitura.
- **Tudo ou nada, lido na fonte do CLI:** um arquivo sem `CREATE INDEX CONCURRENTLY`, `VACUUM` e parentes é
  **um** `BEGIN … COMMIT`, com a linha do histórico dentro. O arquivo tem 31 instruções e nenhuma delas quebra
  o lote. Uma variante com o Sonnet marcado como padrão **recusa na última linha e não deixa nada**.
- **`record_extraction` não muda:** o corpo, byte a byte, antes e depois.
- **As três camadas do RAISE EXCEPTION,** cada recusa com a sua frase e o seu código: **50 provas, 0 falhas**
  (`f1-1-travas-do-banco-0210.md`). E o script que o dono roda foi ensaiado inteiro: **23 de 23**, mais os
  testes de sabotagem do próprio script (`f1-1-script-de-travas-0210.md`).

📌 **Um desvio do texto do plano, dito:** o plano pedia *«o que um CHECK não alcança vira trigger»* para o
padrão da lista de produto. Um CHECK alcança — *marcado ⇒ ligado e de extração* —, e *«no máximo um»* é um
índice único parcial. Ficou assim: duas travas declarativas em vez de um gatilho. O gatilho que existe é o da
**posse** (a foto e o projeto de uma leitura de produto são de quem a gravou), que um CHECK de fato não alcança.

**A leitura, de ponta a ponta, sem rede — 87 provas, 0 falhas** (`f1-leitura-0210-7.md`). O que roda é o
código do repositório: o clique, o portão, a ação, **os dois adaptadores com os SDKs deles**, e a função do
banco que cobra. Simuladas, só as duas pontas que sairiam da máquina — o provedor (um `fetch` falso) e o
PostgREST (um tradutor que roda cada pedido **como** o usuário, com o RLS valendo).

| | |
|---|---|
| **F1.2** — registro e padrão | vermelho (`deeac04`): não existe leitura de produto, e o Google é `no_adapter`. Verde: o Google **lê produto e não lê personagem**; a lista abre no **3.7 Flash a 4 ⚡**; o Haiku fica selecionável. **Sem a chave do Google não há padrão** — a regra dos outros seletores cairia no Sonnet a 20 ⚡; a do produto fica sem modelo e desliga o botão |
| **o portão** | 14 de 14 linhas da tabela-verdade — sem foto · campos cheios · lendo · sem modelo · sem saldo (dizendo quanto falta) |
| **F1.3** — a ordem da ação | **14 recusas antes da chamada**, e nenhuma deixa nada: 0 pedidos, 0 linhas, 0 lançamentos. **9 falhas depois da chamada**, cada uma com **uma linha `failed` a 0 ⚡** e nenhum lançamento. O sucesso é **1** pedido, **1** gravação, **1** linha a 4 ⚡, **1** lançamento de −4 com `extraction_id` |
| **o contrato** | o pedido que sai para o Google e para a Anthropic é **igual, campo a campo, ao que a F0 mandou** (`pedidos-rodada5.json`): sistema `99f41400…`, frase `6cd53a1f…`, schema `1d7cc33e…`, a foto `2cb6f65a…`, `image/webp` |
| **F1.4** | dois cliques seguidos → o contador do provedor marca **1** |
| **F1.5** — só no vazio | as quatro linhas, no card; e um Nome digitado **com a leitura no ar** é preservado |
| **F1.8** — o rótulo | o card recebe a foto *«blusa-azul-de-linho-manga-curta»* e o Nome continua vazio; nos pedidos, **0** ocorrências de «linho»; **3** escritores do Nome em todo o código, nenhum lê `assets.label` |
| **a foto** | o tipo vai pelos bytes (a linha diz JPEG, os dois pedidos saem WebP); uma foto de 18,6 MB é reduzida a 2.576 px antes de ir |
| **o build** | `lint`, `typecheck` e `build` passam; o contrato de leitura está em **0** arquivos do pacote do navegador |

**Vermelho → verde do portão — sete mutantes, um por trava.** Cada mutante é o arquivo do repositório com
**uma** troca de texto, gravado fora do repositório e rodado no mesmo cenário:

| a trava | código de verdade | sem a trava |
|---|---|---|
| um clique, uma chamada (a marca «lendo») | 1 chamada · 4 ⚡ | **2 chamadas · 8 ⚡** |
| R1 — o preço que o botão mostrava | recusado, 0 ⚡ | o botão dizia 4, **a carteira perdeu 6** |
| saldo antes da chamada | 0 pedidos ao provedor | **1 pedido** — pagaríamos o provedor por quem não tem saldo |
| só no vazio, no servidor | recusado, 0 ⚡ | **4 ⚡ por uma leitura que não escreve nada** |
| o saldo na tela só desce | fica em 10 | **sobe para 3.124** |
| a resposta perdida trava o botão | 1 débito | **2 débitos pela mesma foto** |
| sem retentativa por baixo do SDK | 1 pedido | **5 pedidos** — o achado da entrada seguinte |

**Vermelho → verde do «não cobra em falha» — três travas.** Quem decide o que uma falha custa é a função do
banco; atrás dela, o CHECK `extractions_failed_is_free`; na frente, a ação, que só chama `succeeded` depois de
validar a resposta. Num banco de ensaio à parte: **sem a função e sem o CHECK, a mesma falha lança −4**; sem
uma só das duas, a outra segura; e sem a validação da ação, a função **recusa com nome** e nada é cobrado.

**Seis coisas que o plano não pedia e que o dinheiro pediu:**

1. **O preço que o botão mostrava viaja no pedido — e só consegue recusar.** É o R1 como mecanismo: a página
   aberta com o catálogo velho não cobra outro número; o clique é recusado, e o card recarrega o catálogo.
2. **Cada clique tem um id** (`tentativa`), gravado com a leitura. É por ele — e não por *«uma leitura deste
   card no último minuto»* — que um card pergunta pela leitura **daquele** clique.
3. **A resposta perdida.** Quando a chamada não volta, a leitura pode ter sido feita e cobrada. O card **não
   diz «nada foi cobrado»** — ele não sabe —, **desliga o botão**, e pergunta ao servidor, de graça. Só passados
   **120 s** do clique (o teto da função é 60), com o servidor respondendo que a leitura não existe, ele diz
   *«nenhuma leitura deste clique foi gravada, e nada foi cobrado»*.
4. **O silêncio do banco não é recusa.** Uma recusa da função tem código; uma chamada que não volta, não. A
   ação devolve `unconfirmed`, e o card confere em vez de afirmar.
5. **O saldo na tela só desce por uma resposta de leitura.** Duas leituras ao mesmo tempo podem voltar
   trocadas, e a atrasada traria o saldo de antes da outra. *(E é por atribuição, não por subtração: o aviso
   da carteira já entrega a figura, e subtrair por cima dela tiraria os 4 ⚡ duas vezes.)*
6. **Uma carteira que não pôde ser lida não é uma carteira vazia.** A consulta do saldo falha → a leitura
   para com «falhou», sem chamar o provedor — e sem a frase *«a carteira tem 0 ⚡»*, que o `ESTADO` já lista
   como a mentira sobre dinheiro que a casa deve.

**Duas correções ao que o plano dizia, medidas no dia:**

- **O limite de foto da Anthropic é 10 MB em base64, não 5** (a documentação, lida em 02/10; 5 MB vale para
  Bedrock e Google Cloud). A foto vai como está guardada; só é reduzida acima de 7 MB ou de 8.000 px.
- **`NO_RETRIES` não desliga a retentativa da API de Interactions** — a entrada seguinte.

📌 **O que as provas estruturais NÃO alcançam — e fica aberto:**

- **F1.6, a tela:** depende da migration aplicada e do navegador. Sem a migration, a lista de produto vem
  vazia e o botão nasce desligado — **provado**: código novo sobre o banco de hoje não cobra e não derruba os
  outros seletores.
- **F1.1 em produção:** o script de travas, rodado pelo dono no SQL Editor.
- **Os provedores de verdade:** a metade do dono, até 40 ⚡.

📌 **Pontos para o dono, antes da F2:**

- **O buraco da F2.** O card mostra o Nome e a Descrição em português. **O inglês da leitura fica no
  servidor, e o card nunca o mostra** — então um «women's» inventado no inglês não acende aviso nenhum. A
  linha gravada guarda o que a função acha nas três frases (`summary.publico`), e a regra proposta para a F2 é:
  *usar o inglês da leitura só se o português for idêntico **e** a função não achar nada no inglês*; senão,
  traduzir o que está no campo.
- **Entre a F1 e a F2, a Descrição viaja pelo caminho da antiga Instrução:** traduzida no lote da cena e
  colada como *«Use the product shown in reference image N, {descrição}»*. É o que a chave `instrucao` sempre
  fez; a forma nova é a F2.
- **`record_extraction` passa a aceitar o `gemini-3.7-flash`** no banco (ele ganhou `extraction`). Quem impede
  o Gemini de ler personagem é o registro do app, como sempre foi para OpenAI e xAI — não o banco.
- **O resto da resposta perdida:** se a página for recarregada com o card nesse estado, o pedido de
  conferência se perde. A leitura, se foi feita, está gravada e cobrada em `extractions`; o card não a recebe.
  Guardar o id do clique no próprio card resolveria, ao custo de pôr no documento uma coisa que não é do
  documento — não fiz.

*O andaime:* `database.types.ts` leva **9 blocos marcados `SAI ANTES DO COMMIT`** — as colunas e a função que a
migration vai criar, para o `typecheck` rodar antes de ela ser aplicada. O arquivo é **regerado do banco**
depois (regra 2), e a trava do `git grep` do fechamento acusa a marca enquanto ela existir.

*Duas coisas que fiz mal com a evidência, ditas:* **(1)** apaguei os arquivos das três primeiras rodadas de
ensaio da prova da leitura — inclusive a primeira, que foi onde os cinco pedidos apareceram. O achado está
reproduzido, melhor, na prova final e na medida da entrada seguinte; o arquivo do primeiro avistamento não
existe mais. **(2)** Ao pôr nos harnesses novos a recusa de sobrescrever, testei a recusa **antes** de consertar
o tratador de queda — e o tratador gravou uma nota de erro por cima de `f1-leitura-0210-3.md`. O arquivo foi
**restaurado da saída padrão daquela mesma rodada**, que estava guardada (o harness imprime cada linha que
grava), e diz isso no topo; as rodadas `0210-4` e `0210-7` (a última, depois da v3 e do conserto do Google, e a citada nas
provas acima) **são a mesma prova gravada pelo próprio harness, sem restauração**. Os dois harnesses agora recusam sobrescrever, e a recusa foi conferida: o arquivo fica intacto.

*Evidência: `scratchpad\evidencias\produto-diz-f1\`.*

### 02/10/2026 — 📌 ACHADO: a API de Interactions do Google repete o pedido sozinha — e o «uma tentativa só» dos adaptadores não chega nela

**Como apareceu.** Na primeira rodada da prova da F1, o provedor simulado respondeu HTTP 500 à leitura de
produto — e o contador marcou **cinco pedidos para um clique**. O adaptador pedia uma tentativa só
(`retryOptions: NO_RETRIES`), como os outros dois do mesmo arquivo.

**A causa, lida na fonte do SDK instalado** (`@google/genai` 2.16.0): `interactions.create` não passa pelo
cliente HTTP clássico. O SDK monta um segundo cliente para ela e lhe entrega **só o tempo-limite**; cada
operação desse cliente traz a própria política — **até 4 repetições**, em 408, 409, 429, qualquer 5xx **e queda
de conexão**, com esperas de 0,5 s a 8 s. A única porta é a opção **por chamada**: `{ maxRetries: 0 }`.

**Medido, com o SDK de verdade contra um `fetch` falso** (`retentativa-google-0210.md`) — pedidos HTTP por
**uma** chamada do nosso código:

| o provedor responde | leitura de produto (F1) | geração de IMAGEM | geração de TEXTO (Roteiro) |
|---|---|---|---|
| HTTP 500 · 503 · 429 · a conexão cai | **1** | **5** | **5** |
| HTTP 400 · 403 · tudo certo | 1 | 1 | 1 |

**O que eu fiz:** a leitura de produto, que é código deste lote, passa a opção por chamada — 1 pedido, com
prova vermelho→verde (5 → 1).

**~~O que eu NÃO fiz, e é decisão do dono~~ — ✅ RESOLVIDO no retorno do dono, no mesmo dia:** o conserto nos dois
adaptadores em produção (a mesma opção, duas linhas) foi decidido por ele e **entrou no `19dc765`**, com prova
HEAD × conserto — entrada «O conserto do Google no ar», logo abaixo. O que o texto original dizia: não mexi na hora
porque é o caminho que submete geração paga (regra 8) e não era o pedido do lote.

**O que significa, sem aumentar:**

- **Para o Spark do usuário, nada.** Ele sai uma vez, pela função do banco, depois que a chamada volta.
- **Para a conta do Google, é o caso que o comentário do adaptador diz impedir** — *«A retried image generation
  is a second image billed by Google»*. Um 5xx puro em geral não é cobrado; **a conexão que cai depois de o
  Google gerar** é o caso que pode ser, e é reenviada até 4 vezes.
- **Para a R2.3** — *nunca resubmissão automática: o que refaz é o clique, nunca o efeito* —: o motorista de
  lote a cumpre; o SDK, por baixo dele, não.
- **Não há registro de que tenha acontecido.** É uma propriedade do código, não um incidente: nada no banco
  mostra geração duplicada, e eu não procurei na fatura do Google — que só o dono vê.

**Um vizinho, só registrado:** um **403** da API de Interactions é classificado como `provider`, não como
`not_configured` — o erro dela é de outra classe (`APIError`), e o `instanceof ApiError` do adaptador nunca é
verdade para ele. É a explicação do comentário de 09/08 no próprio arquivo (*«the SDK had thrown something
that was not an ApiError»*). Só muda a frase na tela.

### 02/10/2026 — 🔒 DECISÕES do dono, no retorno da pausa: o Google entra já, a v3 do aviso, a prova de tela sem chaves

O dono leu o relatório de 02/10 e respondeu. **Nada de migration ainda.** As seis decisões:

1. **Commit de documentação aprovado** — `CLAUDE.md`, `docs/ESTADO.md`, `docs/decisoes.md`,
   `docs/plano-produto-diz.md`, por caminho explícito. **Não mexer em `database.types.ts`** (nada de tirar e repor
   o andaime); antes de qualquer commit de **código**, `grep -r "SAI ANTES DO COMMIT"` tem de dar 0. E
   registrar *«quem cobra a leitura de produto»* como **PENDENTE de decisão dele** — a entrada logo abaixo.
2. **Antes de aplicar a migration, três respostas:** (a) como a leitura de personagem cobra hoje; (b) o código
   no ar contra o banco com a migration; (c) os 14 vizinhos, com entrada e resultado. → entradas abaixo.
3. **O achado do Google entra já**, commit próprio, 0 ⚡, antes de a F1 ir ao ar — as duas linhas no gerador de
   imagem e no de texto. **Prova ao vivo na primeira imagem paga da F3.** → `19dc765`, entrada abaixo.
4. **A lista v3** do aviso, com prova vermelho→verde. → entrada abaixo.
5. **Prova de tela com o servidor da 5599 subindo com as chaves da Google e da Anthropic em branco.** E a
   **condição da F2:** *o texto que chega ao prompt é exatamente o que o card mostra e o aviso varre.* → no plano.
6. **A F3 usa um card já lido na F1 ou um texto colado; o teto de 40 ⚡ não muda.** → no plano; a leitura extra
   da blusa (+4 ⚡) sai das contas.

📌 **Uma conferência do gate que fiz, e digo como:** o dono exige `grep -r "SAI ANTES DO COMMIT"` = 0 antes de
commit de código, e a árvore de trabalho tem o andaime de tipos (9 blocos) — que ele mandou não mexer. Fiz a
conferência no **índice**, que é o que o commit leva (`git grep --cached`): **0**. Na árvore de trabalho, os 9
blocos continuam só em `database.types.ts`, que não entrou no commit. Se a leitura dele era a literal (0 na
árvore inteira), o commit do Google não podia sair — e a decisão 3 pedia que saísse. Digo qual leitura segui.

### 02/10/2026 — ✅ O conserto do Google no ar (`19dc765`): o «uma tentativa só» dos adaptadores não valia para o SDK do Google

**0 ⚡.** O comentário de `google.ts` dizia *«One attempt, no retries»*, e `NO_RETRIES` está lá, passado ao
construtor. **Mas valia para o comentário, não para as chamadas:** `ai.interactions.create`, que os três
adaptadores do Google usam, não passa pelo caminho HTTP que `NO_RETRIES` configura. O SDK monta um segundo
cliente para essa API, entrega a ele só o tempo-limite, e cada operação traz a política dela — até 4
repetições em 408, 409, 429, 5xx e queda de conexão. **A única porta é a opção por chamada:**
`{ maxRetries: 0 }`.

**O que foi commitado:** `src/lib/providers/google.ts`, **só ele** — o HEAD mais a constante `NO_INTERACTION_RETRIES`
(com o comentário que diz tudo isto) e a opção nas duas chamadas que já existiam. O adaptador de leitura, que é
da F1 e não está commitado, **ficou de fora**: o arquivo foi montado do HEAD e posto no índice por hash
(`git update-index --cacheinfo`), sem tocar na árvore de trabalho. Conferido: o conteúdo do índice tem o mesmo
md5 do arquivo testado (`280d0d82…`), o commit tem 1 arquivo, e o que a árvore de trabalho ainda difere do novo
HEAD em `google.ts` é só o adaptador de leitura.

**Provado — 9 de 9, HEAD × conserto, o SDK de verdade contra um `fetch` falso** (`google-retentativa-conserto/conserto-vs-head-0210.md`):

| o Google responde | imagem · HEAD | imagem · conserto | texto · HEAD | texto · conserto |
|---|---|---|---|---|
| 408 · 409 · 429 · 500 · 503 · a conexão cai | **5** | **1** | **5** | **1** |
| 400 · 403 | 1 | 1 | 1 | 1 |
| 200 | 1 pedido | 1 pedido | 1 pedido | 1 pedido |

No 200, além do número: **o corpo do pedido é igual, caractere por caractere, e a resposta do adaptador é
idêntica** (a imagem — os mesmos bytes em base64 e o mesmo tipo —, o texto e os tokens). E: o sinal de
tempo-limite continua no pedido; tirada a constante e a opção, o arquivo é o HEAD **letra por letra** (comparado
sem espaços); nenhum vestígio do adaptador de leitura.

**O que o conserto NÃO muda, e vale dizer:** a classificação do 403 (continua `provider`, não `not_configured` —
o erro da API de Interactions é de outra classe; só muda a frase na tela) e o tempo-limite (50 s, uma tentativa).
**O que muda para quem usa:** uma geração cujo Google responde 5xx agora falha na primeira, em vez de esperar até
~8 s a mais por tentativas que o usuário não pediu — e o clique de novo é do usuário (R2.3).

**Por que commitou sem a metade do dono, contra a regra 8:** a regra manda esperar a prova ao vivo quando o
caminho pode submeter a um provedor pago. O dono decidiu, expressamente, que entra já — **a mudança só pode
reduzir pedidos** (nunca cria um) — e que a prova ao vivo é a **primeira imagem paga da F3**. Fica registrada
como pendente lá: na F3, o painel do Google tem de mostrar **um** pedido por imagem.

Esta entrada **substitui** o parágrafo *«O que eu NÃO fiz, e é decisão do dono»* da entrada de achado logo acima.

### 02/10/2026 — ✅ A lista v3 do aviso de público — feita e provada vermelho → verde

**0 ⚡, e não commitada** (é código da F1). As cinco mudanças que o dono mandou, depois de ler os 14 vizinhos:
«tamanhos» como gatilho · «infantis» · as exceções de cor «lilás / lavanda / salmão / menta bebê» · o conector
«do» antes do número («Veste do 38 ao 44») · **termo ligado por hífen a outra palavra não conta, exceto
«plus-size»**. *O resto da v2 fica.*

**Provado — 14 provas, 0 falhas** (`aviso-de-publico-v3-0210.md`; vermelho = a v2, arquivada byte a byte em
`harness/_v2/`):

- **O resto da v2 fica:** os 17 casos do dono, as 33 regras de casamento e as 18 costuras respondem **igual** na
  v3 — com **uma exceção, consequência direta da regra do hífen** (abaixo).
- **Os 14 vizinhos:** 7 mudam, 7 ficam — a tabela está na entrada seguinte.
- **Cada item com positivos e negativos:** «Tamanhos disponíveis» e «Todos os tamanhos» não acendem (gatilho sem
  valor); «Infantilizado» não acende (palavra inteira); «Macacão para bebê» e «Vestido laranja bebê» continuam
  acendendo «bebê» (a exceção é só das quatro cores); «Veste do tronco aos quadris», «Veste do M», «Camiseta do 38»
  e «Veste de 38 a 44» não acendem (o conector é só «do», só antes de número, e exige o gatilho); «Plus-size» e
  «Vestido-plus-size-azul» acendem; «Blusa - Infantil - Azul» acende «Infantil» (hífen com espaços é travessão).
- **As leituras reais da F0: 5 de 5, exatas**, na v3 também.

📌 **O que a regra do hífen custa, e é do dono decidir:** num nome em forma de **slug** — *«blusa-infantil-azul»*,
*«vestido-feminino-floral»*, *«camiseta-masculina-basica»* — o termo está sempre ligado por hífen e **não acende
mais** (acendia). São as únicas duas costuras das 68 entradas do "resto da v2" que mudam. O Nome que a leitura
escreve tem espaços; o risco é o nome **digitado ou colado** em slug — e o catálogo dele usa slugs (o rótulo da
foto da F0 é um). Duas saídas: aceitar o custo, ou tratar um texto **sem nenhum espaço** como slug e deixar a
regra de fora dele. Não decidi.

📌 **Duas leituras minhas da regra, ditas:** (1) *«infanto-juvenil»* segue acendendo — é a grafia antiga do próprio
termo da lista («infantojuvenil»), não um termo ligado a *outra* palavra (a leitura literal o apagaria); (2) a
regra vale para os **termos de palavra** (faixa etária, gênero, frases de tamanho), **não** para a sequência de
tamanho, cuja gramática o dono já escreveu aceitando o hífen («Size-L», «sizes 6-12»). Qualquer das duas se
inverte numa linha.

### 02/10/2026 — Os 14 vizinhos da v2, com entrada e resultado

(Resposta 2c. A coluna «v3» é a lista nova.)

| entrada | v2 destaca | v3 destaca | remoção (v3) |
|---|---|---|---|
| «Couro man-made» | «man» | nenhum | — |
| «Estampa do Homem-Aranha» | «Homem» | nenhum | — |
| «Tecido baby-soft» | «baby» | nenhum | — |
| «Vestido lilás bebê» | «bebê» | nenhum | — |
| «Capa: fits 15 inch» | «fits 15» | «fits 15» | «Capa: inch» |
| «Conector female USB» | «female» | «female» | «Conector USB» |
| «Veste do 38 ao 44» | nenhum | «Veste do 38 ao 44» | *(vazio)* |
| «Tamanhos: P, M, G» | nenhum | «Tamanhos: P, M, G» | *(vazio)* |
| «Tamanho P, M e G» | «Tamanho P, M» | «Tamanho P, M» | «e G» |
| «sizes S to XL» | «sizes S» | «sizes S» | «to XL» |
| «Tamanho P M G GG» | «Tamanho P» | «Tamanho P» | «M G GG» |
| «Roupas infantis» | nenhum | «infantis» | «Roupas» |
| «Tamanho G1» | nenhum | nenhum | — |
| «Conjunto Tamanho (M)» | nenhum | nenhum | — |

### 02/10/2026 — ⏳ PENDENTE de decisão do dono: quem cobra a leitura de produto

> **✅ Decidido em 03/10/2026: a saída A, `record_product_reading`.** A entrada de 03/10, mais abaixo, tem a
> decisão e o invariante que nasceu dela. O texto a seguir fica como foi escrito.

**Registrado como o dono mandou. Nada foi mudado na migration.** A pergunta nasceu de uma frase do roteiro de
02/10 (*«`record_generation` é o único débito»*) que eu li pelo plano (`record_product_reading`) e disse que li.

**A. Como a leitura de personagem cobra hoje** (resposta 2a). Por **função própria**, não por `record_generation`:
`public.record_extraction` (migration `20260808184059`), chamada por `runExtraction`
(`lib/extraction/actions.ts:308` e `:329`). Ela: exige sessão; confere que a personagem é do usuário (`EX002`);
**lê o preço de `ai_models.extraction_sparks`**, nunca do chamador (`EX003` se o modelo não é de extração
ligado); falha custa 0; confere o saldo com a carteira travada (`for update`) antes de debitar (`EX001`); grava a
linha em `extractions` e **um lançamento `debit`** em `ledger_transactions` com `extraction_id`,
`cost_real_cents` e `cost_charged_cents` — o gatilho do ledger projeta o saldo. `record_generation` é outra
coisa: grava em `generations` (a história da mídia gerada) e cobra pelo preço da imagem/vídeo/texto.

**B. `record_product_reading` cobra pelo mesmo caminho append-only?** Sim — é a irmã, escrita sobre a mesma
estrutura: mesma coluna de preço (`extraction_sparks`), mesma regra de falha grátis, mesma trava de carteira, o
mesmo `insert into ledger_transactions` com `extraction_id` (`-(v_charged * cents_per_spark())`), e o ledger
continua recusando UPDATE/DELETE. **Diferenças, todas deliberadas:** o descritivo do extrato (*«Leitura de produto
· {nome}»*); as recusas `EX004` (projeto) e `EX005` (foto), porque a função é `security definer` e o RLS não
confere por ela; e a linha de `extractions` nasce com `subject = 'product'`. `record_extraction` ficou
**byte a byte igual** (impressão digital conferida contra a produção).

**As três saídas, e o que cada uma custa:**

| | o que é | a favor | contra |
|---|---|---|---|
| **A** *(o que está construído e provado)* | `record_product_reading`, função nova, irmã | o caminho que cobra a personagem **não é tocado** — provado igual antes e depois; leitura de produto e de personagem não podem se quebrar uma à outra | ~60 linhas da lógica de cobrança existem em dois lugares; uma regra nova de cobrança precisa entrar nos dois |
| **B** | `record_extraction` aprende `subject` (uma função para as duas) | um caminho de cobrança só | **mexe na função que cobra em produção hoje**; a prova de que a personagem não mudou deixa de ser "o arquivo é o mesmo" e vira "o comportamento é o mesmo" |
| **C** | `record_generation` (a frase do roteiro) | seria o mesmo caminho de toda geração | a leitura passaria a morar em `generations`, a história de **mídia gerada**, e `extractions` — que já responde *«o que a IA leu e o que escreveu»* — ficaria sem a leitura de produto. Pede também um preço por tipo de trabalho. **Não investiguei as travas de `generations`** (resultado obrigatório etc.) a fundo: se o dono quiser C, é a primeira coisa a ler |

**Minha recomendação, sem decidir por ele: A** — é o que está provado, e a duplicação é pequena e conferida por
um script de travas de 23 casos. **Se o dono escolher B ou C, a migration muda e as provas desta F1 refazem-se.**
**Até lá, a migration não deve ser aplicada.** *(Decidido em 03/10: A. A migration não mudou.)*

### 02/10/2026 — O código que está no ar contra o banco com a migration (resposta 2b)

**0 ⚡.** O código é o `19dc765` (o `deeac04` + o conserto do Google, que não toca nenhum fluxo abaixo), extraído do
git para `scratchpad/head-no-ar/` — **nenhum arquivo da F1**. O banco é o de ensaio nas 39 migrations de produção,
e **os mesmos fluxos rodam antes e depois de a migration ser aplicada sobre o mesmo banco**, com linhas antigas
já dentro (`hoje-contra-a-migration-0210.md`). **9 de 9 provas.**

- **A migration aplica sobre linhas antigas:** 3 extrações de personagem gravadas pelo `record_extraction` de hoje
  sobrevivem **iguais, coluna por coluna**, e ganham `subject = 'character'` pelo padrão; a carteira não se mexe.
- **Nenhuma coluna `NOT NULL` sem padrão.** As colunas tocadas são 6. As duas `NOT NULL` têm padrão:
  `extractions.subject` (`'character'`) e `ai_models.is_product_reading_default` (`false`). `entity_id` passou
  a **aceitar** nulo (mais frouxa). `project_id`, `node_id` e `reading` nascem nulas. As travas novas
  (`subject_shape`, `node_id_not_blank`, `reading_shape`, `reading_matches_outcome`, a do padrão de produto) só
  recusam o que o código antigo nunca grava: uma linha de personagem tem `entity_id`, sem projeto/card/leitura —
  e o gatilho novo só dispara com `subject = 'product'`.
- **Os fluxos de hoje, antes e depois — 10 de 12 idênticos:** extração **por foto** (Sonnet, 20 ⚡) e **por texto**
  (Haiku, 4 ⚡) — a ação de verdade, de ponta a ponta, uma linha e um lançamento cada; a **falha do provedor**
  (HTTP 400, grátis, uma linha `failed`); o **saldo curto**; a **personagem alheia**; o saldo que a tela lê;
  `record_generation` da **imagem do canvas** e da **imagem canônica** (75 ⚡ cada, 2K) e a **falha grátis** dela;
  o `INSERT` direto em `extractions` com as colunas de ontem.
  **As duas que mudam, e por quê:** (1) o 3.7 Flash na ficha de personagem era `invalid` (o modelo não tinha
  `extraction`) e passa a `not_configured` (tem, e o **registro do app** — só a Anthropic lê personagem — é quem
  recusa): 0 pedidos, 0 linhas, 0 ⚡; (2) o `INSERT` de uma extração **sem personagem**, que já era recusado,
  continua recusado — muda quem recusa (`23502` NOT NULL → `23514` a trava `extractions_subject_shape`).
- **Os catálogos:** imagem, vídeo e texto — os que geram e cobram — **idênticos**, preço por tamanho incluído. O de
  extração: saem as duas linhas `gemini-2.5-*`, entra o `gemini-3.7-flash` a 4 ⚡ **como `no_adapter`** (aparece
  apagado, «(em breve)»). O padrão da ficha de personagem continua o Sonnet.

📌 **O que NÃO foi rodado de ponta a ponta, dito:** as duas `record_generation` foram chamadas **com os argumentos
exatos que `canvas-generate.ts` e `generation/actions.ts` mandam** — a função do banco, que é o que a migration
poderia afetar —, **não** pelas ações inteiras (que precisam de armazenamento, miniaturas e o gerador de imagem).
A migration não toca `record_generation` (impressão digital igual), então a prova mira onde o risco está.

📌 **Uma nuance que a prova trouxe:** o `gemini-3.7-flash` carrega `is_default = true` (é o padrão do **Roteiro**,
texto). Na lista de extração ele passa a aparecer com essa marca — mas a regra da casa para escolher o padrão só olha
fornecedores **prontos**, e o Google é `no_adapter` ali: o padrão da ficha continua o Sonnet. Se um dia o Google
ganhar adaptador de personagem (resposta 9.3, hoje "não"), essa marca passa a importar.

### 03/10/2026 — Quem cobra a leitura de produto: A — e o invariante do ledger ganha lista fechada

**Decisão do dono:** a leitura de produto é cobrada por **`record_product_reading`**, a função irmã (a saída A
da entrada de 02/10). **A migration `20261002121933_product_readings.sql` segue intacta** — md5
`9fc5df36f8146f382a05570b01258e9a`, o mesmo de 02/10 — e continua sem ser aplicada: quem aplica é ele.

**O invariante, reescrito como ele mandou** (está também no item 5 das invariantes do `CLAUDE.md`):

> **Todo débito entra no ledger por função do banco que lê o preço do catálogo, append-only, com a carteira
> travada.**

A frase antiga do roteiro — *«`record_generation` é o único débito»* — nunca foi verdade no banco: a extração
de personagem cobra por `record_extraction` desde 08/08, e o vídeo por `complete_video_generation`. O que
sempre foi verdade, e é o que protege o dinheiro, é a **forma** do débito. O invariante passa a dizer a forma, e
a lista de quem pode é **fechada**:

| função | o que cobra | existe em produção hoje |
|---|---|---|
| `record_generation` | imagem e texto (Roteiro): grava e cobra | sim |
| `record_extraction` | extração de personagem | sim |
| `complete_video_generation` | vídeo: cobra quando o provedor entrega | sim |
| `record_product_reading` | leitura de produto (F1) | **não — nasce com a migration da F1** |

**De onde a lista veio:** do `pg_proc`, não da memória. No banco de ensaio, toda função de `public` cujo corpo
tem `insert into [public.]ledger_transactions`: **3** nas 39 migrations de hoje, **4** com a da F1. **E a mesma
pergunta feita à produção, em leitura pelo MCP, devolveu as mesmas 3** — as três `security definer`, as três
travando a carteira (`for update`), as três lendo o preço de `public.ai_model…`, nenhuma recebendo preço por
argumento.

**A prova que falha se aparecer função nova: `supabase/travas/escritores-do-ledger.sql`.** Só lê; o "erro" do
fim é o relatório (a doutrina de 07/08). Fica vermelho se: uma função fora da lista grava no ledger; uma da lista
deixa de ser `security definer`, de travar a carteira, de ler o catálogo, ou passa a receber preço por argumento;
o ledger ganha política de escrita para o usuário ou perde o RLS; um dos três gatilhos (`reject_update`,
`reject_delete`, `apply_to_wallet`) some ou é desligado. **Função nova que precise cobrar entra na lista no
mesmo commit da migration que a cria** — e o invariante ganha o nome dela.

**Provado, 0 ⚡** (`escritores-do-ledger-0310.md`, 4 de 4): hoje **TOTAL 10 · OK 10 · FALHA 0**; com a migration
da F1 **TOTAL 12 · OK 12 · FALHA 0**; **7 de 7 sabotagens acusadas**, cada uma com a linha que diz o quê — função
nova fora da lista (com e sem `public.`, com espaços a mais), `record_extraction` sem o `for update`, função
com argumento de preço, política de `INSERT` para o usuário, o gatilho de UPDATE desligado, o gatilho da
carteira removido —; e cada sabotagem desfeita por `ROLLBACK`, com o script de volta ao verde.

📌 **O que o script NÃO pega, dito:** ele lê o **texto** das funções. Uma função que montasse o `INSERT` por
`EXECUTE` com o nome da tabela concatenado passaria — ninguém escreve assim nesta casa, mas a trava é de
descuido, não de má-fé. E ele não enxerga código de app: quem impede o app de inserir é o RLS sem política de
escrita, que o script confere.

### 03/10/2026 — A lista v4 do aviso de público: a regra do hífen revogada

**Decisão do dono, depois de ler o preço da v3** (os slugs do catálogo dele deixavam de acender). `0 ⚡` — a
função é pura. O arquivo é `src/lib/product-reading/audience-terms.ts`; o vermelho é a cópia da v3
(`harness/_v3/`). Evidência: `aviso-de-publico-v4-0310.md`, **10 provas, 0 falhas**.

1. **A regra do hífen está revogada.** O hífen volta a ser fronteira de palavra: *«blusa-infantil-azul»*,
   *«camiseta-masculina-basica»* e *«infanto-juvenil»* acendem.
2. **No lugar dela, exceções como frase, nunca destacadas:** man-made · man made · baby-soft · baby soft ·
   homem-aranha · homem aranha · homem-formiga · homem de ferro · super-homem · mulher-maravilha · mulher-gato.
   *Uma generalização minha, dita:* a função aceita **hífen ou espaço** em todas — «super homem» e «mulher gato»
   também calam, embora a lista dele traga só a forma com hífen. Tira-se em uma linha se ele não quiser.
3. **Remoção sem resto.** Depois do gatilho, a sequência engole «e», «ou», «and», «or», «to», «through», «thru»
   e o espaço simples entre valores — **só se o que vem depois é um valor de tamanho válido**.
4. **Tamanhos que escapavam:** G1–G4, EG1–EG4, XG1–XG4, e o valor entre parênteses.
5. **Número seguido de unidade não é tamanho de pessoa:** cm, mm, m, in, inch, polegada(s), pol.
6. **Mantido:** a sequência de tamanho aceita hífen («Size-L», «sizes 6-12»).

**Os casos que ele nomeou — entrada, destaque, o que sobra depois de remover:**

| a entrada | a v3 destacava | a v4 destaca | depois de remover |
|---|---|---|---|
| «blusa-infantil-azul» | nenhum | «infantil» | «blusa-azul» |
| «camiseta-masculina-basica» | nenhum | «masculina» | «camiseta-basica» |
| «Linha infanto-juvenil» | «infanto-juvenil» | «infanto-juvenil» | «Linha» |
| «Couro man made» | «man» | nenhum | — |
| «Tecido baby soft» | «baby» | nenhum | — |
| «Caneca Homem de Ferro» | «Homem» | nenhum | — |
| «Tamanho P, M e G» | «Tamanho P, M» | «Tamanho P, M e G» | *(vazio)* |
| «sizes S to XL» | «sizes S» | «sizes S to XL» | *(vazio)* |
| «Tamanho P M G GG» | «Tamanho P» | «Tamanho P M G GG» | *(vazio)* |
| «Tamanho M e azul» | «Tamanho M» | «Tamanho M» | «e azul» |
| «Tamanho G1» | nenhum | «Tamanho G1» | *(vazio)* |
| «Conjunto Tamanho (M)» | nenhum | «Tamanho (M)» | «Conjunto» |
| «Tamanho 45 cm» | «Tamanho 45» | nenhum | — |
| «fits 15 inch» | «fits 15» | nenhum | — |
| «size 20mm» | nenhum | nenhum | — |
| «Anel Tamanho 16» | «Tamanho 16» | «Tamanho 16» | «Anel» |

(Os 60 casos novos, todos com as três colunas, estão na evidência.)

**Os casos antigos que mudam de resultado — 14 das 121 entradas do corpus da v3, e são as previstas:**

| o que muda | as entradas |
|---|---|
| **voltam a acender** (o esperado) | «blusa-infantil-azul» · «camiseta-masculina-basica» · «vestido-floral-infantil» · «vestido-feminino-floral» · «Blusa infantil-azul» |
| **deixa de acender** (unidade) | «Capa: fits 15 inch» |
| **acendem inteiros** (antes, em parte ou nada) | «Tamanho P, M e G» · «sizes S to XL» · «Tamanho P M G GG» · «Tamanho G1» · «Conjunto Tamanho (M)» |
| **voltam a acender — o preço da revogação** | «Tênis kid-friendly» → «kid» · «Mini-saia teen-style» → «teen» · «Top pré-adulto» → «adulto» |

As outras **107 respondem igual**, destaque e remoção — os 17 casos do dono entre elas. **As leituras reais da F0:
5 de 5 exatas**, zero nas duas limpas. A prova da leitura inteira (`f1-leitura-0310.md`) segue **87 de 87** com a
v4; `typecheck` e `lint` limpos.

📌 **Os vizinhos da v4, medidos, para o dono saber — a função faz o que a lista manda:**

| a entrada | o que a v4 faz | por quê |
|---|---|---|
| «Tamanho 38 M» | **nada acende** | o «M» depois do número é lido como **metro** (decisão 5); «Tamanho 38» sozinho acende |
| «Tênis kid-friendly» | acende «kid»; remover deixa «Tênis -friendly» | sem a regra do hífen, só as exceções calam — e esta não está nelas |
| «Tamanho M 2 peças» | acende «Tamanho M 2» | o espaço simples é separador, e «2» é um valor de tamanho |
| «Tamanho M e azul» | acende «Tamanho M»; remover deixa «e azul» | como ele mandou — o «e» fica, porque «azul» não é tamanho |
| «Blusa infantil-azul» | acende «infantil»; remover deixa «Blusa -azul» | a remoção tira o termo, não o hífen solto |

### 03/10/2026 — Três perguntas do dono, respondidas com prova (0 ⚡, só leitura)

**a) O deploy do `2ad1bb3` chegou a READY?** Sim — lido pelo MCP da Vercel, projeto `creator-tks-labs`, alvo
produção. O do `19dc765` (o conserto do Google) também.

**b) Alguma linha de produção referencia um dos `gemini-2.5-*` que a migration tira do catálogo de
extração?** **Não — zero em tudo.** Leitura pelo MCP do Supabase:

| onde | quantas referências |
|---|---|
| `workflows.graph` (6 fluxos) citando `gemini-2.5` | **0** |
| `extractions` com um dos dois modelos | **0** |
| `generations` com um dos dois modelos | **0** |
| `profiles` · `entities` | **0 · 0** |
| linhas de preço (imagem, texto, vídeo) dos dois modelos | **0** |

Os dois modelos existem hoje como duas linhas de `ai_models` (`gemini-2.5-pro`, `gemini-2.5-flash`), ligadas,
com a capacidade `extraction` e nenhuma outra. As únicas chaves estrangeiras para `ai_models` são as três
tabelas de preço e `extractions` / `generations` — todas com zero linhas apontando para eles.
**E a migration não apaga as linhas: só as desliga** (`enabled = false`) — mesmo que houvesse referência, nada
ficaria órfão.

**c) A migration segue intacta.** md5 `9fc5df36f8146f382a05570b01258e9a`, o mesmo de 02/10. Os tipos
(`database.types.ts`) **não foram tocados**: são regerados do banco, e o andaime sai, **só depois que o dono
aplicar**.

### 03/10/2026 — A lista v5 do aviso, e o script do ledger passa a acusar o `EXECUTE`

**Terceiro retorno do dono no dia: aprovado, com dois ajustes.** Tudo `0 ⚡`, nada de migration, navegador ou
provedor.

**1 · A lista v5** — dois ajustes sobre a v4, e três coisas que **ficam como estão**. Evidência:
`aviso-de-publico-v5-0310.md`, **7 provas, 0 falhas**; o vermelho é a cópia da v4 (`harness/_v4/`).

- **a) O espaço sozinho só junta tamanhos do mesmo tipo** — letra depois de letra, número depois de número. Com
  separador escrito («,», «/», «e», «ou»…) nada muda.
- **b) A remoção leva o hífen que ligava o termo a UMA palavra.** Com hífen dos dois lados (slug) fica como era.
- **c) Fica:** «Tamanho 38 M» sem destaque; as exceções com hífen ou espaço; «kid-friendly», «teen-style» e
  «pré-adulto» acendendo, sem exceção nova.

| a entrada | a v4 destacava | a v4 removia para | a v5 destaca | a v5 remove para |
|---|---|---|---|---|
| «Tamanho M 2 peças» | «Tamanho M 2» | «peças» | «Tamanho M» | «2 peças» |
| «Tamanho P M G GG» | o mesmo | *(vazio)* | «Tamanho P M G GG» | *(vazio)* |
| «Tamanho 38 40 42» | o mesmo | *(vazio)* | «Tamanho 38 40 42» | *(vazio)* |
| «Tamanho G 3 unidades» | «Tamanho G 3» | «unidades» | «Tamanho G» | «3 unidades» |
| «Tamanho 38 G azul» | «Tamanho 38 G» | «azul» | «Tamanho 38» | «G azul» |
| «Tamanho G1 2 peças» | «Tamanho G1 2» | «peças» | «Tamanho G1» | «2 peças» |
| «Size S M L 3 pack» | «Size S M L 3» | «pack» | «Size S M L» | «3 pack» |
| «Tamanho M ou 40» | o mesmo | *(vazio)* | «Tamanho M ou 40» | *(vazio)* |
| «Blusa infantil-azul» | «infantil» | «Blusa -azul» | «infantil» | «Blusa azul» |
| «Tênis kid-friendly» | «kid» | «Tênis -friendly» | «kid» | «Tênis friendly» |
| «Mini-saia teen-style» | «teen» | «Mini-saia -style» | «teen» | «Mini-saia style» |
| «Top pré-adulto azul» | «adulto» | «Top pré- azul» | «adulto» | «Top pré azul» |
| «blusa-infantil-azul» | «infantil» | «blusa-azul» | «infantil» | «blusa-azul» |
| «Tamanho 38 M» | nenhum | — | nenhum | — |

(Os 42 casos, com as colunas todas, estão na evidência.)

**O resto da v4 segue verde:** das **170** entradas do corpus da v4 (as 121 da v3, os 60 casos novos da v4, os 7
vizinhos), **4 mudam — as que ele mandou mudar** — e 166 respondem igual, os 17 casos dele entre elas. **Leituras
reais da F0: 5 de 5. A prova da leitura inteira: 87 de 87** (`f1-leitura-0310-2.md`). `typecheck` e `lint`
limpos.

📌 **Duas extensões da regra (a), ditas:** ela vale também dentro dos parênteses e depois do «do» («Veste do 38 G»
acende só «Veste do 38»); e «G1» conta como **letra** («Tamanho G1 G2 G3» inteiro; «Tamanho G1 38» só «Tamanho G1»).

**2 · `escritores-do-ledger.sql` acusa o `EXECUTE`.** O limite dito na entrada acima — um `INSERT` montado por
`EXECUTE` escapava da leitura do texto — vira checagem: **toda função `security definer` de `public` que usa
`EXECUTE` é acusada, para revisão manual**, uma linha de FALHA por função. Nenhuma: uma linha informativa, **fora
da conta** — o total esperado não muda (**10** hoje, **12** com a migration da F1). **O limite do script passa a
ser só esse:** uma função acusada precisa ser lida por gente; se for legítima, reescreve-se sem `EXECUTE` — nunca
uma lista de exceções no script.

**Provado, vermelho → verde** (`escritores-do-ledger-execute-0310.md`, 5 de 5): a função que monta o `INSERT`
no ledger por `EXECUTE` com o nome da tabela concatenado **passava** no script de antes (12 · 12 · **0**) e é
**acusada** pelo de agora (13 · 12 · **1**), nas duas grafias (`execute '…' || '…'` e `EXECUTE format(…)`); os
dois controles não acendem (`EXECUTE` em função que não é `security definer`; a palavra dentro de
`executed_at`). As 7 sabotagens de antes continuam acusadas pelo script novo (`escritores-do-ledger-0310-2.md`,
4 de 4). **Em produção, lido pelo MCP: 0 funções `security definer` com `EXECUTE`.**

**3 · Os números de produção antes da migration** (leitura pelo MCP, 03/10, 22h16 de Brasília) — para a
conferência depois que o dono aplicar:

| o quê | hoje |
|---|---|
| saldo da carteira (1 carteira) | **3.190 ⚡** = a soma do ledger |
| linhas de `extractions` | **8** |
| linhas de `ledger_transactions` | **110** |
| linhas de `generations` | **719** |
| migrations aplicadas | **39** (a última, `20260904210000`) |

A migration não grava em nenhuma das três tabelas nem na carteira: **os quatro números têm de ser os mesmos
depois dela**, e as migrations, 40.

### 23/11/2026 — ✅ A F1 fecha: a metade do dono, 16 ⚡ — e o aviso de público visto pela primeira vez por quem o pediu

**O que aconteceu.** O dono fez a prova paga da F1 no navegador dele: três fotos do catálogo, três leituras pelo
Gemini 3.7 Flash e uma releitura pelo Haiku, com a Descrição apagada. O R1 dizia 4 ⚡ por clique, 16 previstos, teto
40; **saíram 16**. A conferência foi **pelo banco, não pela tela** — e bateu em tudo:

| o quê | antes | depois |
|---|---|---|
| saldo da carteira = a soma do ledger | **3.190 ⚡** | **3.174 ⚡** |
| linhas de `ledger_transactions` | 110 | **114** |
| linhas de `extractions` | 8 | **12** — 4 de produto |
| linhas de `generations` | 719 | 719 |

Um lançamento de −4 por leitura, cada um com `extraction_id`; nenhuma falha; nenhuma leitura sem débito e nenhum
débito sem leitura; quatro chamadas no log do servidor, nenhuma linha de erro. Custo real: **11 centavos**
(3 + 3 + 3 + 2).

**O que só a prova ao vivo podia dizer — e disse.**

- **O rótulo não vaza.** Os arquivos se chamavam `baby-dool-personagem`, `vestido-feminino-midi-rodado-evangelico`
  e `perola-colar-e-brinco-ear-cuff-ouro-18K`. Nenhuma leitura escreveu «baby doll», «evangélico» nem «ouro 18K», e
  o vestido — o único com «feminino» **no nome do arquivo** — saiu sem gênero nenhum. A invariante de 27/09 foi
  vista com fotos de catálogo, não com o arquivo de teste.
- **O aviso acende onde há termo, e só ali.** Na leitura do pijama o Flash escreveu «Feminino» no nome,
  «feminino» na descrição e «women's» no inglês; o card destacou os dois que mostra. Nas outras três, nada —
  inclusive no texto do Haiku, que fala em «tamanho médio» e «diferentes tamanhos» **da pérola**.
- **A regra 2 do contrato continua «reduz, não elimina»:** 1 de 3 no Flash. Na F0 tinham sido 2 de 4, entre os dois
  modelos.

**A pergunta do dono, e a resposta.** Ele viu o quadro «Público, gênero ou tamanho no texto» no card do pijama e
disse que **não lembrava para que aquilo foi implementado**. A resposta fica aqui, porque a pergunta volta: é a
decisão dele de 27/09. A F0 mediu que a IA que lê a foto escreve **para quem** a peça é mesmo quando a foto não
mostra — «infantil» numa blusa de adulto —, e essa palavra segue no texto para o gerador de imagem, que então
desenha outra peça. A regra no pedido de leitura reduz e não elimina; o aviso é a **segunda rede**: uma lista
fechada (a v5, revisada por ele em 02 e 03/10), sem chamada nova, 0 ⚡, que **destaca e não apaga**. Quem decide é a
pessoa: um clique tira, nenhum clique deixa como está. *No pijama, «feminino» pode perfeitamente ser verdade — o
aviso não julga, só mostra.*

📌 **O que a pergunta ensina.** A frase do aviso diz a consequência — *«essas palavras mudam a peça que a IA
desenha»* —, e mesmo assim quem o pediu não o reconheceu dois meses depois. **A frase não foi mexida**: é decisão
de produto. Fica como ponto para o dono — se o quadro precisa dizer mais, e se **gênero** deve continuar na lista
ao lado de faixa etária e tamanho.

**O que a prova NÃO exercitou — dito para não parecer que exercitou.** A exceção «Baby Doll» (a foto era um baby
doll, mas o modelo não escreveu a frase); o clique no × do aviso (o dono não clicou, e o card segue com
«Feminino»); e as recusas — sem saldo, preço mudou, resposta perdida. Os três estão provados sem rede, e as provas
foram repetidas no fechamento, em 24/11: a leitura, **87 de 87**; o aviso v5, **7 de 7**.

**Dois achados sobre o texto lido, para o dono.** O Haiku, da mesma foto, **afirmou material** — «típico de pérolas
cultivadas», onde o Flash escreveu «sintéticas» — e **se contradisse entre as línguas** («fechamento tipo argola»
em português, «post-and-back closure» em inglês): reforça o Flash como padrão (27/09). E **o Flash é lento**: de
16 a 20 s por leitura, contra 4 s do Haiku.

**O fechamento.** `typecheck`, `lint` e `build` passam, e `git grep "SAI ANTES DO COMMIT" -- src/ supabase/` volta
vazio. As especificações entram **no mesmo commit do código** (regra 6), porque só agora descrevem o que está em
produção: [`nodes-geracao.md`](nodes-geracao.md) §3.1 (a anatomia do card de Produto), [`motor-extracao.md`](motor-extracao.md)
§7 (a leitura de produto como segundo consumidor), [`arquitetura.md`](arquitetura.md) §4 (as colunas de
`extractions`, a marca em `ai_models`, `record_product_reading`), o glossário e o invariante 5 do
[`CLAUDE.md`](../CLAUDE.md), a linha da frente 1 no [`ROADMAP.md`](ROADMAP.md) e o
[plano](plano-produto-diz.md).

**Evidência:** `scratchpad\evidencias\produto-diz-f1\metade-do-dono-2311.md`.

### 10/12/2026, 23:43 — ✅ A F2 fechada: o card de Produto fala — e a frase dele, decidida

**A frase.** *`Product in reference image 2: <descrição>`*, antes do *`Use …, faithfully`* e do *`Reproduce the
exact product …`*. Um rótulo com dois-pontos, e não uma aposição, porque a descrição chega por três portas: a
leitura começa pelo que o produto é, mas um texto colado da Shopee pode começar por *«Perfeita para o verão!»* — e
*«Use the product …, Perfect for summer!»* é frase quebrada, enquanto o rótulo segue sendo rótulo. **Data e hora
registradas** porque o compilador não tem carimbo de versão (resposta 8.3 da A′): é por aqui que se sabe qual texto
uma geração de antes ou de depois de hoje recebeu.

**De quem é o inglês.** O navegador **nomeia** a leitura (`readingId`) e o servidor lê o texto dela — nunca recebe
inglês. O da leitura entra só se o português do card for **idêntico** ao dela **e** `findAudienceTerms` não achar
nada nesse inglês; senão, traduz o campo. É a condição do dono de 02/10, e a prova usa o caso que ela pede (público
inventado só no inglês: 0 ocorrências no compilador) e um real — o pijama `2dc57c10`, com *women's* no inglês da
leitura, cai para a tradução. **Descrição vazia → o Nome** (resposta 9.2); os dois vazios, o texto de sempre.

**Duas escolhas de implementação.** O card se identifica por `inputType === "input-product"`, um texto comparado
por igualdade — o navegador de ontem não manda nada, e nada lê como «não é card de produto», que é exatamente o
comportamento de antes. E a decisão mora numa função pura (`product-text.ts`), para que a prova exercite o mesmo
código que a rota chama.

**O que ficou aberto: a F2.7**, a previsão do bloco da F3 — o card da blusa está sem Descrição. Vai na quarta
conferência da F3, depois de o card ganhar texto. Prova em [`plano-produto-diz.md`](plano-produto-diz.md), *O que a
F2 fez*.

## Segurança e navegador

### 27/09/2026 — 🔒 A regra 7 de Segurança deixa de ser frase: a sonda confere o GitHub

**O que a checagem achou:** o repositório é **público**, e a regra 7 do `CLAUDE.md` dizia *"GitHub com
secret scanning + push protection ativados"*. A API disse que **as duas estavam desligadas** — e a lista de
alertas respondia 404, *"Secret scanning is disabled on this repository"*. Uma regra que ninguém confere é
uma frase: a mesma lição do «SAI ANTES DO COMMIT» de 02/09.

**O dono ligou as duas, e a sonda passou a conferir.** `npm run probe:keys` pergunta ao GitHub pelo `gh` —
cuja credencial mora no gerenciador de credenciais do sistema, nunca em arquivo —: qualquer das duas
desligada é ✗ e saída diferente de zero; "não deu para conferir" é ?, nunca ✓. **Vermelho→verde no mundo
real:** às 15:04 a primeira execução disse *"push protection: disabled"* — a varredura já estava ligada, a
proteção de push não, no nível do repositório — e saiu com 1; às 18:56, com as duas ligadas, ✓ e saída 0.

**E a checagem de segredos, 0 ⚡, sem imprimir valor nenhum:** só o `.env.example` é rastreado; **nenhum
outro `.env*` em nenhum dos 135 commits** de todas as refs; o `.gitignore` cobre `.env` e `.env.*`; e
**nenhum trecho com formato de chave** — Anthropic, OpenAI, Google, xAI, fal, JWT do Supabase,
`sb_secret_`, chave PEM — em commit nenhum nem na árvore de hoje. Alertas de secret scanning na primeira
consulta, com as duas proteções ligadas: **0**. A consulta final fica para o fim do lote — a varredura do
histórico leva alguns minutos.

### 27/09/2026 — 🔒 DECISÃO do Jorge: a regra «Navegador» — nascida da aba no perfil errado

**O incidente:** a validação ao vivo da F1a abriu `localhost:5599` numa aba que estava no **perfil do Chrome
de outro cliente**, onde outro Claude Code trabalhava. A aba caiu na tela de login; o Jorge a fechou. Nada
foi feito nela além de abrir a página, tirar um print da tela de login e ler a origem — **e o "nada" foi
sorte**: a extensão obedece a quem a chama, e nada impedia a sessão de seguir num perfil que não era o do
projeto.

**A regra, no `CLAUDE.md`, seção «Navegador»:** (a) **só o perfil do Chrome do projeto** — mais de um
navegador conectado, parar e pedir para escolher; conexão caída, parar e pedir para reconectar, nunca tentar
outro; (b) **tela de login, outro usuário ou CAPTCHA: parar e perguntar em qual perfil está** — nunca pedir
nem digitar senha, e confirmar antes de qualquer gesto que a aba está logada como o usuário do projeto; (c)
**painéis da Vercel, do Supabase e do GitHub só para consulta**, preferindo os MCPs — nunca abrir página de
variável de ambiente, chave, token ou segredo, nem para olhar, e nenhuma alteração por painel; (d) **só a aba
do grupo do Claude**; (e) **a regra do bastão**: navegador só com autorização explícita por tarefa, dizendo
perfil e porta, e *"navegador devolvido"* ao terminar.

📌 **A (e) muda a regra antiga de "anunciar antes".** Até hoje bastava avisar e pedir confirmação; agora a
autorização é **por tarefa**, com perfil e porta ditos — e ela acaba quando a tarefa acaba. Uma confirmação
dada para uma validação não vale para a próxima.

### 27/09/2026 — ✅ A trava de navegador entre projetos: um hook de usuário, provado com dois terminais reais

**O pedido do Jorge:** a regra (a) ainda depende de alguém lembrar; ele pediu **mecanismo** — um hook no nível
do **usuário**, que vale para todos os terminais dele, conferindo antes de qualquer ferramenta do Chrome um
arquivo de trava único da máquina, com projeto, perfil e hora.

**O que foi feito** — com a mecânica conferida na documentação oficial de hooks e no próprio binário (2.1.283):

- `~/.claude/hooks/trava-navegador.mjs` (md5 `62c3c62f…`; cópia na evidência), registrado em
  `~/.claude/settings.json` — `PreToolUse` com matcher `mcp__claude-in-chrome__.*` e `SessionEnd`, os dois na
  forma `args` (sem shell: caminho com espaço não quebra nada). As 12 chaves que o arquivo já tinha ficaram;
  cópia de antes em `settings.json.bak-2026-09-27-antes-trava`.
- **A trava** mora em `~/.claude/trava-navegador.json`. **De outro projeto e fresca** (renovada há ≤ 10 min):
  a chamada é **negada**, com *"navegador em uso pelo projeto X desde HH:MM; pare e avise o Jorge"* — o motivo
  vai ao Claude e a mesma frase aparece na tela. **Livre, vencida, ilegível ou deste projeto:** passa, **sem
  decidir nada** (o fluxo normal de permissões continua) e renova a hora. O `SessionEnd` apaga a trava **só se
  ela for da sessão que termina**. Escrita atômica, conferida depois de escrever (quem perde uma corrida é
  bloqueado), e **falha fechada**: trava que não pode ser lida ou escrita bloqueia, com a frase do erro.
- `node ~/.claude/hooks/trava-navegador.mjs status` diz quem segura; `liberar` é **só do Jorge**.

**Provado em duas fases, 0 ⚡:**

1. **A lógica — 15 cenários, 0 falhas**, cada um um processo novo com o JSON do evento no stdin, contra um
   arquivo de trava de teste: bloqueia com a frase exata; renova mantendo o «desde»; mesmo projeto com outra
   caixa e barras invertidas passa; o fim de quem não segura não apaga; o de quem segura apaga; **10 min e 1 s
   sem renovação = vencida, 9 min e 59 s = fresca**; lixo no arquivo é tratado como livre; disco sem acesso
   bloqueia; e o matcher pega as ferramentas do Chrome e nenhuma outra.
2. **Dois terminais REAIS do Claude Code**, sem nenhum contato com o navegador: **T1** (`creatortkslabs`)
   passou e segurou a trava; **T2** (outro projeto) foi **bloqueado com a frase exata**, e a ferramenta dele
   **nunca rodou**; o fim do T2 não soltou a trava do T1; **o fim do T1 soltou**; **T3** passou com a trava
   livre e soltou ao terminar. US$ 0,13 de uso de Claude nas cinco sessões de teste, em Haiku.

📌 **Três achados que a prova rendeu:**

- **O Claude Code reserva o nome `claude-in-chrome`.** Um servidor MCP de usuário com esse nome é descartado
  em silêncio (`mcp_servers: []`); o mesmo servidor chamado `chrome-falso` conecta na hora. Por isso os
  terminais de teste receberam, pelo `--settings`, **o mesmo script** apontado para o servidor falso — e **o
  matcher literal ganha a prova real na primeira chamada ao Chrome depois da liberação**: `status` tem de
  mostrar a trava deste projeto.
- **O `env` de um `--settings` chega ao processo do hook** — é o que deixou o teste usar um arquivo de trava
  próprio, sem nunca bloquear uma sessão de verdade de outro projeto no meio do trabalho dela.
- **O perfil do Chrome não chega a hook nenhum** — a documentação não oferece como saber. A trava registra o
  perfil que o projeto **declara** (`CLAUDE_NAVEGADOR_PERFIL`, no `env` do settings do projeto); sem
  declaração, "não declarado".

⚠️ **Toda sessão NOVA carrega a trava — medido** (os terminais de teste nasceram depois dela). **Se uma
sessão que já estava aberta a carrega sozinha, não está medido:** a documentação fala em um observador de
configuração, mas eu não provei. Na dúvida, uma sessão aberta antes de 27/09 ~19:10 precisa de `/hooks` uma
vez, ou de ser reaberta — **inclusive a do outro cliente**.

### 27/09/2026 — O perfil do projeto declarado na trava

**O perfil do Chrome deste projeto é «Jorge Alves - DevIA»** (informado pelo dono). Declarado em
`CLAUDE_NAVEGADOR_PERFIL`, no `.claude/settings.local.json` — **fora do git**, porque a declaração completa
traz o e-mail da conta, e o repositório é público. O hook passou a ler a declaração **direto do settings do
projeto** quando a sessão é anterior a ela e não tem a variável no ambiente — a trava não pode depender de
reabrir o terminal. **18 cenários da lógica, 0 falhas** (os 15 de antes e três do perfil: do settings, do
ambiente, e "não declarado"). O hook novo tem md5 `20da8901…`; a cópia está na evidência.

### 27/09/2026 — O perfil errado foi pego pela tela de login, não pela trava — e a trava provou o matcher

**A primeira chamada real ao Chrome** (`tabs_context_mcp`, depois do "pronto" do dono) **gravou a trava deste projeto**
— o matcher literal `mcp__claude-in-chrome__.*` provado de verdade, e numa sessão aberta ANTES do hook, que o
carregou sozinha. **Mas a aba abriu num perfil ERRADO** — o dono viu: a extensão estava ligada a outro navegador, e
com 3 conectados à conta. **Quem pegou foi a regra (b)**: a aba caiu na tela de login, a sessão parou, sem digitar
nada; o dono aprovou o perfil certo pelo pedido de conexão da extensão (`switch_browser`), e só então a aba
confirmou estar logada — pelo dado: a única conta do banco, os 4 projetos dela e o saldo 3.190.

📌 **A trava registra o perfil DECLARADO, não o conectado.** Nenhum hook sabe a que navegador a extensão está
ligada. Então as duas camadas fazem coisas diferentes, e as duas são necessárias: **a trava impede dois projetos
no navegador ao mesmo tempo; a conferência de login pega o perfil errado.** Uma não substitui a outra.

### 27/09/2026 — 🔒 DECISÃO do Jorge: o reforço da regra «Navegador» — o TKS só logado no perfil do projeto, e a conta conferida antes do painel

**O diagnóstico, dele:** *a trava serializa os projetos, mas não confere o perfil conectado, e a tela de login só
protege enquanto o TKS não estiver logado em outro perfil.* A conclusão da entrada anterior tinha um furo: a
conferência de login pega o perfil errado **só porque** o TKS não está logado lá — se estivesse, a aba abriria
logada, e nada distinguiria os dois perfis.

**As duas regras novas, no `CLAUDE.md`, seção «Navegador»** — entraram como **(f)** e **(g)**, continuando a lista
(a)–(e):

- **(f) Invariante: o TKS — `localhost` e produção — só fica logado no perfil «Jorge Alves - DevIA».** É ela que
  mantém a (b) valendo.
- **(g) Antes de consultar qualquer painel, confirmar na tela que a conta ou o time são os do projeto** — GitHub
  `jorgealves-dev-ia`; Vercel, o time «jorgealvesdevia-3166's projects» e o projeto `creator-tks-labs`; Supabase, o
  projeto `ogkobcsakbnmvazvvllq`. Se não forem: parar e avisar. *Os identificadores vieram do `git remote`, do
  `.mcp.json` e do MCP da Vercel, e não de memória.*

**No backlog:** investigar se a trava consegue ler o perfil **realmente conectado** — hoje nenhum hook sabe a que
navegador a extensão está ligada.

📌 **Dois achados da mesma conferência, em `docs/arquitetura.md` (a tabela de onde as coisas vivem, de 07/08):**
ela dizia **«repositório privado»**, e o repositório é **público** — a API disse na checagem da regra 7; corrigido.
E ela traz **o e-mail da conta** desde o primeiro commit de documentação — ou seja, o e-mail está público junto com
o repositório. **Isso muda o motivo registrado em «O perfil do projeto declarado na trava»:** manter a declaração
fora do git evita multiplicar o e-mail, mas ele já não é reservado. **Se ele sai da tabela é decisão do dono** — e
o histórico do git o guarda de qualquer jeito.

### 11/12/2026 — A C2 pronta e aplicada: vários fluxos por cliente *(fechada no mesmo dia — entrada seguinte)*

**O que é.** Um cliente passa a ter vários fluxos (canvas), com a barra mostrando os dele e a bolinha de cada um. O
detalhe está em [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md), *O que a C2 fez*.

**Três escolhas que o plano não listava:**

1. **A bolinha por fluxo mora na linha do cliente** (`projects.flow_status`), e não em `workflows`. `workflows`
   guarda o grafo inteiro e muda a cada salvamento automático; posta no Realtime, ela mandaria o grafo pela rede a
   cada arrasto. `projects` já está no Realtime e só muda quando uma geração muda — e o gatilho que mantém o
   `status` passa a manter o mapa na mesma escrita. **E o mapa leva só os fluxos com o que mostrar**: o de um cliente
   sem geração é `{}`, e o preenchimento do passado só tocou nos 3 clientes que já geraram (a primeira versão punha
   `idle` em todo fluxo; o banco de ensaio acusou).
2. **O fluxo é NOMEADO pelo navegador e CONFERIDO pelo banco** — a divisão de 10/08, *pode nomear, nunca alargar*. A
   alternativa de o servidor achar o fluxo procurando o node no grafo foi descartada: um node recém-criado ainda não
   está salvo (o autosave espera), e a geração cairia no fluxo errado sem aviso.
3. **O canvas remonta pelo FLUXO, e todas as réguas de "o canvas ainda é este" passaram a ser pelo fluxo** — o
   autosave, o colar imagem, o primeiro quadro. Pelo cliente, dois fluxos do mesmo cliente passariam pela régua, e o
   salvamento de um poderia cair no outro.

**O ok do dono para aplicar** veio antes do `--aplicar` (11/12), porque a migration tira uma trava existente
(`workflows_project_id_key`) e escreve numa coluna nova de linhas que já existem. Antes e depois: **os mesmos** 8
clientes, 719 gerações, 114 lançamentos e 3.174 de saldo.

**Dois tropeços do caminho, os dois pegos antes de chegar ao banco:**
- o gerador da migration usava `String.replace` com o corpo das funções como texto de troca — e ali **`$$` vira
  `$`**: a primeira versão saiu com o `as $$` de uma função quebrado. O banco de ensaio acusou na instrução 17 de 54;
  o gerador passou a colar o texto literal (`split/join`);
- a confirmação de excluir fluxo saía **cortada** na tela: a faixa dos fluxos rola de lado e recortava o painel.
  Achado na validação de tela, consertado (a confirmação mora fora da faixa), medido de novo.

**Os tipos do banco** foram regerados pelo `supabase gen types`. O servidor de hoje devolve um formato diferente do
de antes (`ComputedFields`, `NonNullable<Json>`, `Record<PropertyKey, never>`) — o `NonNullable` quebrava 5 lugares
que não têm nada a ver com a C2. Três normalizações **de formato** (`scratchpad\edicoes\c2-normaliza-tipos.mjs`) põem
o arquivo no formato de antes; a diferença para o anterior é **só a C2**. Nenhuma linha de conteúdo foi escrita à mão.

**Por que fica aberta.** A C2 toca `record_generation` e `submit_video_generation`, e a regra 8 manda a metade do dono
onde há dinheiro: **uma imagem num segundo fluxo (F3, 75 ⚡)**, com o banco mostrando o `workflow_id` dela e um único
lançamento. **Enquanto isso, a migration está em produção e o código não:** o site publicado continua chamando sem
fluxo — e caindo no primeiro, como sempre —, mas **não conhece um cliente com dois fluxos**. Até o commit da C2,
nenhum cliente com dois fluxos se abre no site publicado.

### 11/12/2026 — ✅ Um clique fecha a C2 e a F3 — e a Frente 1 acaba

**O que aconteceu.** O card da blusa estava sem Descrição; o dono escolheu **ler a foto** (R1 escrito antes: 4 ⚡). O
Claude montou um **segundo fluxo** no cliente da blusa — o card, um Gerar Imagem 2K, a chave de referências ligada —
e o dono escreveu a cena e clicou (R1: 75 ⚡; o portão dizia 75). O banco: a geração no **Fluxo 2**, **um** lançamento
de −75, o saldo **3.095** igual à soma do ledger, a bolinha do fluxo novo acesa, e no pedido a frase *«Product in
reference image 1: A navy blue knit blouse…»*. O dono pôs a imagem ao lado da foto: *«tá bem próximo do resultado
real»*. **C2 fechada; F3 fechada; Frente 1 fechada.**

**Por que um clique fecha duas frentes.** Foi a resposta 8.2 do dono (10/12): fazer a F3 num segundo fluxo. A C2
precisava provar com dinheiro que a imagem cai no fluxo certo e é cobrada uma vez; a F3 precisava provar que o texto
do card chega e a peça aparece. O mesmo pedido responde as duas — e o banco lê cada metade separada.

**O que o clique NÃO provou, dito antes do veredito.** A F3 foi escrita como o ↻ da cena 2 da Máquina, com a @luna
**vestindo** a blusa — o caso de 07/09, em que a peça virou vestido. Num segundo fluxo, o clique foi uma foto de
catálogo, num cabide. Prova que o texto chega e que, **sozinha**, a blusa aparece; **não prova a blusa vestida**.
A pergunta fica aberta sem clique marcado: o primeiro post real com produto vestido (frente 2) é a medida, e se a
peça virar outra coisa ali, valem as condicionais pré-registradas da F3.

**Dinheiro do dia:** 79 ⚡ (4 + 75), igual ao pior caso declarado. **A frente 1 inteira: 95 ⚡ da carteira**, dentro
dos 115 do pior caso registrado em 02/10.

**A C2 viveu algumas horas com a migration em produção e o código só no disco** — a regra 8 manda assim onde há
dinheiro. O site publicado continuou chamando sem fluxo (e caindo no primeiro) e nenhum cliente com dois fluxos foi
aberto lá nesse intervalo; o retrato `1112-c2-pronta-antes-da-f3` guardou a árvore como seguro.

### 13/12/2026 — ✅ A C3: o «+» pergunta como começar o fluxo — e o plano Clientes e fluxos fecha

**O que é.** O «+» da barra de fluxos abre a pergunta *«Como começar o fluxo»*: **Em branco** ou **Storyboard**
(Roteiro + Máquina, já conectados). Detalhe e prova em [`plano-clientes-fluxos.md`](plano-clientes-fluxos.md), *O que a C3 fez*.

**Por que o modelo viaja no endereço e não no banco.** O par Roteiro + Máquina já tem quem o monte e o enquadre — o
`addStoryboardFlow` do menu lateral, que conhece as posições, o fio e o zoom. Montar o grafo no servidor seria uma
segunda cópia dessa geometria, que discordaria da primeira no dia em que alguém mudasse uma delas. Então o servidor
só cria o fluxo e manda `&modelo=storyboard`; o canvas monta **uma vez**, só no fluxo vazio, e apaga o modelo do
endereço sem pedir a página de novo — recarregar não duplica (medido: reabrir com o modelo no endereço deu os mesmos
2 nodes e 1 aresta).

**Um achado, anterior à C3:** o enquadramento do par deixa o topo do Roteiro sob o cabeçalho numa janela de 675 px —
e o botão do menu lateral, em produção, faz igual (zoom 0,82, topo em 31 px). As alturas declaradas batem com o
desenho; o desvio está no zoom. Foi para o backlog do ESTADO (item 12), em vez de entrar nesta fase: consertar o
enquadramento é mexer num gesto que já existia, e a C3 só o reaproveita.

### 13/12/2026 — A fila muda de régua: o sistema pronto para o dia a dia — vídeo e modelos primeiro; o Modo Rápido estacionado; a Publicação por último

**O que aconteceu.** Com a C3 em produção, a próxima da fila era a frente 2 — o Modo Rápido. O dono perguntou o que
era, ouviu, e decidiu no mesmo dia: **não agora.** E disse onde o foco passa a ficar. **0 ⚡, nenhuma linha de
código** — só leitura do banco, do código e das páginas públicas da fal.

**As palavras dele** *(ditadas; a pontuação é minha, e `[…]` marca o que pulei)*:

> «Eu quero focar em ter o sistema funcionando perfeitamente, principalmente na parte de geração de vídeo. Então, até
> onde eu sei, a gente não tem todo o ecossistema do FAL disponível para poder utilizar ali. […] O foco tem que ser
> em deixar tudo funcionando, tudo perfeitamente funcionando, atendendo ali a gente no dia a dia, na geração de
> vídeo, de imagem, de tudo. Utilizando ali, podendo selecionar os modelos, os melhores modelos, também os modelos
> mais baratos.»

> «Em relação à conectividade ali com a possibilidade de postar já nas redes, nós vamos deixar isso para as últimas
> fases. E provavelmente o TKS ele vai ter um sistema próprio, tá? Talvez a gente dá um Ctrl+C e Ctrl+V lá do máquina
> de conteúdo e traga para cá. Porque de fato vai ser 2 sistemas, não importa se vai ter 2 motores parecidos.»

> «Vamos deixar essa parte aí do modo rápido para quando eu ver necessidade […]. Deixa ele anotado lá como pendente.
> Depois, se em algum momento eu ver necessidade, a gente retoma.»

> «Eu lembro que ainda falta coisas ali em relação à criação de vídeo UGC. Então são vários estilos, o UGC, POV,
> unboxing, provador e outros mais. […] E também, claro, tudo vai estar interligado ali com a geração de imagem e
> também com o storyboard.»

#### O que isto decide

1. **O foco é a geração, vídeo primeiro, com escolha de modelo** — o melhor e o mais barato, à escolha.
2. **Os estilos de vídeo** — UGC, POV, unboxing, provador «e outros mais» — fazem parte do foco, interligados com a
   geração de imagem e com o Roteiro.
3. **A Publicação fica para as últimas fases**, e o TKS terá **o sistema próprio dele**, que pode nascer copiando o
   da Máquina de Conteúdo.
4. **O Modo Rápido fica estacionado**, até ele ver necessidade.

**E o que isto NÃO decide:** a ordem das outras frentes (voz e lipsync, Motion Control e Modo Take, formatos IG e
legenda, carrossel, MCP, UI/UX) **não foi rediscutida**; quais modelos entram primeiro, qual a lista de formatos e
estilos, e o recorte de cada fase saem do **plano**, que ainda não existe (regra 9).

#### O que muda no que estava escrito

| o que estava | o que fica |
|---|---|
| **A régua de 16/09** — *o caminho mais curto até um post publicado* | deixa de ordenar a fila. Publicar não saiu do mapa: foi para o fim |
| **O Catálogo aberto**, 8º desde 16/09 — *«nenhum post precisa de um segundo fornecedor de imagem»* | **1º, vídeo primeiro.** A frase de 16/09 continua verdadeira; o que mudou foi a pergunta — de *«o que falta para publicar?»* para *«o que falta para gerar bem, todo dia?»* |
| **O Modo Rápido**, 2º | **estacionado.** O que ele é fica registrado no [`ROADMAP.md`](ROADMAP.md) §3 e §4, para a retomada não depender de lembrança |
| **A junção de 21/11** — TKS, Máquina de Conteúdo e Máquina de Edição *num produto só* | o dono fala agora em **dois sistemas**, com motores parecidos se for o caso. *Leitura minha, não dele:* a junção deixa de pesar na ordem das frentes — «não construir aqui o que a Máquina de Conteúdo já faz» não é mais argumento. Ele **não** disse que desistiu de vender o TKS |
| **A blusa vestida** — *«a medida é o primeiro post real da frente 2»* | a frente 2 de então era o Modo Rápido. **A medida passa a ser o estilo Provador**, na frente 2 nova |

#### O que o inventário de hoje achou

O detalhe está no [`ROADMAP.md`](ROADMAP.md) §1.4, relido em 13/12. O que pesa para o plano:

1. **Vídeo é um modelo, um preço e um pedido estreito.** Kling 2.1 *standard*, 5 s, 720p, 210 ⚡. O pedido carrega
   prompt, **uma** imagem e a duração — nada de resolução, som, quadro final ou referências.
2. **O adapter foi desenhado para isto — até certo ponto.** `fal.ts` é do fornecedor, não do modelo: um modelo novo
   da fal com o mesmo pedido é uma linha no catálogo. Mas o que os modelos novos **vendem** é justamente o que o
   pedido de hoje não carrega.
3. **A tabela de preços não tem a dimensão do som**, e o som encarece o segundo — em alguns modelos, o dobro
   (preço citado, não verificado).
4. **A Máquina não deixa escolher o modelo de vídeo** — usa o padrão. O bloco Gerar Vídeo deixa, mas só vende a
   duração mais curta.
5. **Formato e estilo existem como rótulo.** Oito formatos e quatro estilos, gravados no Roteiro — escolhidos pelo
   modelo que escreve, sem lugar para a pessoa escolher, e sem efeito no pedido da imagem ou do clipe. **Unboxing não
   está na lista.**
6. **Chaves** (sonda de 13/12): Anthropic, Google, fal e **OpenAI** aceitas; **xAI não existe**. A OpenAI tem chave e
   nenhum adapter.
7. **A fal, hoje** (páginas públicas, 13/12 — hipótese até o cadastro ler a página de cada modelo): Kling 2.6, 3.0,
   O3 e 4.0; Veo 3.1; Seedance 2.0 e 2.5; Sora 2; os baratos (Wan, LTX, Vidu); lipsync; avatar a partir de imagem e
   áudio; Kling Motion Control; provador virtual (FASHN, Kling Kolors).

#### Três coisas que o plano vai ter de responder — registradas, não decididas

- **Voz é identidade** (13/08, item 6; [`notas-voz.md`](notas-voz.md) §5). Vários dos modelos novos **falam**. Um
  clipe UGC com som nativo daria à personagem uma voz por clipe, e a casa já escreveu que *a regra vem antes do
  primeiro `voice_id`*. O plano diz se o som nativo entra no primeiro recorte, e sob qual regra.
- **Cada modelo novo é um clique pago.** Adapter só se prova gerando: um clipe por modelo, com o pior caso (R1)
  escrito antes e o preço em Sparks **lido da página do modelo** — o erro de 8× de 29/08 nasceu de inferir custo.
- **O Provador tem três caminhos candidatos:** o motor de imagem de hoje com o texto do produto (a F2 — e é a
  pergunta aberta da blusa vestida); um modelo dedicado de provador virtual; ou a roupa como Input próprio (o item 9
  do esboço). Medir antes de escolher.

**Por que registrar a régua nova, e não só reordenar a fila.** Foi a régua de 16/09 — *preferir o que corta passos
até o post ao que acrescenta poder* — que levou o Catálogo de 1º para 8º. Uma sessão que lesse só aquela entrada
devolveria o Catálogo ao fim da fila com um argumento que, na época, estava certo.

### 13/12/2026 — O catálogo completo registrado — modelos, capacidades, formatos e estilos — e os dois princípios: à mão e por MCP; padrões ligados à personagem, sem obrigar

**O que aconteceu.** Com a fila nova no ar (`221d851`), o dono aprovou escrever o plano da frente 1 e mandou
**registrar tudo o que tem de existir**, para nada ficar esquecido. **0 ⚡, nenhuma linha de código** — leitura do
código, do banco e das páginas públicas da fal e da ElevenLabs. O plano está em
[`plano-catalogo-aberto.md`](plano-catalogo-aberto.md), **esperando a conferência dele**.

**As palavras dele** *(ditadas; a pontuação é minha, e `[…]` marca o que pulei)*:

> «Deixa registrado todas essas opções aí, ó, o Kling, o Veo, o Wan, também os geradores de imagem. E é exatamente
> isso mesmo, a questão do lip sync, né, que é a sincronia labial, o Motion Control também, temos que deixar isso bem
> frisado para não esquecer, não pode ficar de lado, não pode ficar esquecido.»

> «Todos esses, digamos, templates […] de UGC, POV, Unbox, provador, a sincronia labial, que inclusive a gente vai
> usar bastante do Eleven Labs, também a questão do carrossel, e isso tudo a gente tem que ter essas opções de fazer
> manualmente, para poder selecionar ali e configurar manualmente, mas também tendo em vista que foi solicitado também
> um planejamento para a gente poder conectar o nosso sistema via MCP a outras IAs, por exemplo, ao próprio Claude
> aqui mesmo. Então, além de poder utilizar nativamente, diretamente no nosso próprio sistema, a gente também vai ter
> essa opção dele ser guiado por uma inteligência artificial de fora, via MCP.»

> «A gente precisa ter todo esse catálogo lá estabelecido, o POV, o Self[ie], Review, Comercial, Demonstração,
> Provador, React, Rotina, UGC, Editorial, Cinematográfico, Publicitário […]. E tudo ligado ao personagem. […] Tudo
> isso vai estar vinculado a um personagem, ou não também, não precisa obrigatoriamente estar ligado a um personagem
> […]. Mas o objetivo é sempre ter padrões, para a gente conseguir ter consistência, tanto de visual, estilo, voz e
> tudo mais.»

#### O que isto decide

1. **Princípio 1 · À mão e por MCP.** Tudo o que se seleciona e configura na tela tem de poder ser guiado por uma IA
   de fora. O MCP continua sendo uma frente própria; o que muda **já** é como as frentes de antes dele são
   construídas (abaixo).
2. **Princípio 2 · Padrões ligados à personagem — sem obrigar.** O objetivo é consistência de **visual, estilo e
   voz**; a personagem é onde o padrão mora, e nada obriga uma peça a ter personagem.
3. **O que não pode ficar de lado — 📌:** a **sincronia labial**, com a voz da **ElevenLabs** (que ele vai usar
   bastante); o **Motion Control**; o **carrossel**; e o **MCP**.
4. **O catálogo de formatos e estilos a estabelecer:** os 8 formatos e os 4 estilos que o Roteiro já grava como
   rótulo — POV, Selfie, Review, Comercial, Demonstração, Provador, React e Rotina; UGC, Editorial, Cinematográfico e
   Publicitário —, **mais o Unboxing**, que ele nomeou duas vezes e o código não tem.
5. **Os nomes de modelo que ele quer na prateleira:** Kling, Veo e Wan — e os geradores de imagem.

**E o que isto NÃO decide:** a versão de cada modelo e quais entram primeiro (perguntas 8.1 e 8.5 do plano); a
**posição** dos quatro 📌 na fila — *«não pode ficar de lado»* não é *«vem agora»*, e a ordem é a pergunta 8.6; e
onde cada padrão da personagem é guardado, que é desenho da frente 2 e da frente de Voz.

#### O que 📌 quer dizer, daqui em diante

Uma marca na fila do [`ROADMAP.md`](ROADMAP.md) §4 e no [`ESTADO.md`](ESTADO.md): **toda reescrita dos dois mantém
as quatro linhas à vista**, com a frase dele. A fila tem frentes sem número, e uma sessão que lesse só a ordem
poderia tratá-las como «um dia». A marca não muda a ordem — impede o esquecimento.

#### Na fala dele, tudo é «template». No desenho, são famílias diferentes — *leitura minha, a conferir no plano da frente 2*

| o que ele nomeou | o que é, no desenho | por quê |
|---|---|---|
| POV · Selfie · Review · Comercial · Demonstração · Provador · React · Rotina · Unboxing | **formato** — receita de prompt, como dado | muda o que se pede ao modelo, não o caminho do pedido |
| UGC · Editorial · Cinematográfico · Publicitário | **estilo** — o segundo eixo da mesma receita | *UGC é estilo, nunca formato* (13/08/2026) |
| Sincronia labial · Motion Control | **capacidade** — outro pedido, outro modelo, outro bloco | pedem áudio ou vídeo de entrada; nenhuma receita de texto as produz |
| Carrossel | **tipo de peça** — várias imagens, e o texto por template HTML | já registrado na fila: o texto do slide sai de template, nunca do modelo |
| MCP | **porta** — o mesmo motor, guiado de fora | não é uma coisa a mais para escolher: é outro jeito de escolher todas |

Para quem usa, as cinco aparecem do mesmo jeito: **uma coisa que se escolhe**. O «+» que pergunta *«Como começar o
fluxo»* (C3, 13/12) é onde um modelo pronto de cada uma pode aparecer — possibilidade, não decisão.

#### O que o princípio 1 muda já — regras de construção *(derivadas por mim; o princípio é dele)*

| regra | por quê |
|---|---|
| **Todo catálogo é dado** — modelos, preços, durações, resoluções, formatos, estilos, receitas | a tela monta os seletores lendo o catálogo, e o MCP oferece as mesmas escolhas lendo o mesmo lugar. Lista escrita dentro de componente é lista que o agente não enxerga. *Já é a invariante 6; passa a ter um segundo motivo* |
| **Toda ação é ação de servidor com contrato** | é a porta que o MCP vai chamar — a mesma da tela, sem caminho paralelo |
| **O preço é dito antes de executar** | a R1 vale para o agente: ele declara o pior caso com o número que a tela mostraria |
| **As travas do motorista valem para o agente** | um agente é um motorista novo (R2) — o incidente de 29/08 foi um motorista repetindo sozinho |

**Um caso que o princípio já pegou:** quantas imagens de referência cada modelo aceita está **no código**, por nome
de modelo (`src/lib/generation/presets.ts`). Vira dado do catálogo na fase A4 do plano.

#### O que o princípio 2 encontra pronto

| padrão | onde mora hoje | o que falta |
|---|---|---|
| **visual** | a ficha da personagem — DNA visual, folha completa, versão congelada | nada: é o que já funciona |
| **estilo** — formato × estilo | só rótulo no Roteiro | a receita (frente 2) e onde a personagem guarda o dela |
| **voz** | `narrativa.voz` na ficha, **só o nome** | a frente de Voz — com a regra do `voice_id` antes do primeiro |
| **modelo** | o padrão do catálogo, mudado por migration | o painel (fase A5 do plano) |

**Sem obrigar:** toda receita roda com personagem ou sem — um unboxing só de mãos, uma demonstração só do produto.
No gerador de imagem já é assim: a menção `@` é opcional.

**Um cuidado para o plano da frente 2** *(observação minha)*: a palavra **«estilo» já tem dono na ficha** — a âncora
de estilo da invariante 10 (`fotorrealista`…). O estilo do Roteiro (UGC, editorial…) é **outro eixo**. O plano nomeia
os dois sem confundir.

#### Os modelos, registrados — hipótese até a página de cada um ser lida (fase A0 do plano)

| | funcionando | cadastrado sem adapter | anunciado, a cadastrar |
|---|---|---|---|
| **vídeo** | Kling 2.1 *standard* | — | **Kling** 2.6 · 3.0 · O3 · 4.0 · **Veo** 3.1 (*lite*, *fast*, *standard*) · **Wan** 2.2 · 2.5 · Seedance 2.0 · 2.5 · Sora 2 · LTX-2 · Vidu Q3 |
| **imagem** | Nano Banana 2 · Nano Banana Pro (Google, direto) | GPT Image 2 (OpenAI — **tem chave**) · Grok Imagine (xAI — **sem chave**) | GPT Image 2.5 · FLUX 3 · FLUX 3 Klein · FLUX.2 · Seedream 5.0 · Ideogram V3 · 4.6 · Recraft V4 · Krea 2 · Qwen Image 2 |
| **sincronia labial e avatar** 📌 | — | — | Kling LipSync · Sync Lipsync 2 · VEED · LatentSync · Kling AI Avatar v2 · OmniHuman |
| **Motion Control** 📌 | — | — | Kling Motion Control (*standard*, *pro*) |
| **provador** | — | — | FASHN · Kling Kolors — *é imagem, com duas entradas de papel fixo* |
| **voz** 📌 | — | — | **ElevenLabs** — Eleven v4 · v3 · Turbo · Multilingual · diálogo · clone de voz · dublagem |
| **texto** | Gemini 3.7 Flash · Claude Sonnet, Opus e Haiku | GPT-5 · GPT-5 mini · Grok 4 | — |

O detalhe — o que cada família pede do nosso lado, e os preços citados — está no [`ROADMAP.md`](ROADMAP.md) §1.4.

**Duas coisas que esta leitura achou, para os planos que vêm:**

- **A ElevenLabs, pela fal, apaga um clone de voz que fique 7 dias sem uso** *(citado num guia da fal, não
  verificado)*. *Voz é identidade*: um `voice_id` que evapora não serve de identidade. A Decisão 2 da arquitetura já
  previa a ElevenLabs **direto na fonte** — o plano de Voz decide, com isto na mesa.
- **Veo e Sora, pela fal, são exceção à Decisão 2** — Google e OpenAI têm conta de desenvolvedor viável, e a regra
  manda ir direto. O plano recomenda a fal, **com a exceção registrada**, porque todo o caminho de vídeo provado com
  dinheiro é o dela (pergunta 8.2). **Não está decidido.**

**E um achado de código, que mudou a ordem do plano:** o Roteiro escreve durações tiradas da **união** de todos os
modelos de vídeo habilitados (`carregarDuracoesAnimaveis`, `src/lib/storyboard/generate.ts`). Com um modelo só, isso
é o que a Máquina vende; **no instante em que um segundo modelo com outras durações for cadastrado, o Roteiro passa a
poder escrever cena que o modelo padrão não anima** — a «ficha morta» que a decisão de 28/08 proibiu. Por isso, no
plano, a fase que ensina a Máquina a escolher o modelo (A1) vem **antes** da migration que cadastra os modelos (A2).

**O que já existia e o plano aproveita** — medido no código em 13/12: os blocos **já têm seletor de modelo** (Gerar
Imagem, Gerar Vídeo, Roteiro, leitura de produto, e a Máquina para a imagem); as duas funções de vídeo do banco **já
recebem duração e resolução**; e **a regra do preço já existe** — custo real × 1,35, arredondado ao múltiplo de 5,
com o câmbio fixo do código. *Os seletores existem; a prateleira é que está vazia.*

**Fontes** *(páginas públicas, lidas em 13/12 — guias da própria fal, que divergem entre si; nenhuma é a página do
modelo, que é o que a fase A0 lê)*:

- vídeo: `fal.ai/explore` · `fal.ai/learn/tools/best-image-to-video-apis-2026` · `fal.ai/learn/tools/ai-video-generators`
  · `fal.ai/kling-3` · `fal.ai/kling-motion-control` · `fal.ai/explore/virtual-try-on-apis`;
- imagem: `fal.ai/learn/tools/best-text-to-image-apis-2026` · `fal.ai/flux` · `fal.ai/gpt-image-2.5` ·
  `fal.ai/models/ideogram/v4.6`;
- voz: `fal.ai/elevenlabs` · `fal.ai/learn/tools/best-text-to-speech-apis` · `elevenlabs.io/pricing`.

### 14/12/2026 — O plano da frente 1 aprovado: «sim para as seis» — mas nenhum clipe mudo pago, a fal primeiro e a xAI por último

**O que aconteceu.** O dono respondeu as seis perguntas do [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md) com
«sim», e mudou três coisas. **0 ⚡, nenhuma linha de código.**

**As palavras dele** *(ditadas; a pontuação é minha, e `[…]` marca o que pulei)*:

> «Pode ser sim para as 6. No entanto, não faz sentido a gente testar com um modelo para gerar um vídeo, ter custo
> para gerar um vídeo mudo. […] A gente pode fazer toda a instalação, preparar todo o sistema e todas as
> configurações necessárias, mas a gente só vai fazer teste quando tiver o áudio pronto para poder usar.»

> «Sobre a chave […] da xAI, nós não vamos criar ela agora não […]. Nós vamos deixar ela por último.»

> «Vamos utilizar, inicialmente, fazer toda a configuração para utilizar os modelos disponíveis na FAL e depois a
> gente vê quais outros modelos a gente vai trazer de fora, diretamente da fonte. […] O Eleven Labs, eu sei que a
> gente tem alguns créditos ali gratuitos mensalmente, dá para a gente iniciar os testes, mas eu sei também que tem o
> Eleven Labs também dentro do ecossistema lá do FAL. Então a gente pode deixar tudo preparado e aí depois a gente tem
> a opção ali de mudar o fornecedor […]. Os modelos direto da fonte que tiverem instalado, a gente sempre vai ter a
> opção de usar deles, ou usar diretamente no FAL.»

#### O que isto decide

1. **Nenhum clipe mudo pago.** Tudo se instala e configura; **os testes pagos dos modelos de vídeo esperam o áudio
   pronto.** Consequência: **Voz e sincronia labial** — um 📌 de 13/12 — passa a vir **antes** do primeiro teste pago
   da frente 1.
2. **A fal primeiro**, para vídeo e imagem. O «direto na fonte» vem depois e, onde existir, **fica sempre como opção**
   ao lado da fal.
3. **A chave da xAI por último.**
4. As outras respostas seguem a recomendação: Wan, um Kling novo e o Veo 3.1; o preço por custo real × 1,35; a ordem
   reescrita pela decisão 1.

#### Como o plano mudou

- **Os três modelos entram desligados** (`enabled = false`). Conferido no código em 14/12: o catálogo da tela lê só os
  ligados (`src/lib/ai/catalog.ts`), o banco recusa vídeo em modelo desligado (`VD003`) e o Roteiro só escreve as
  durações dos ligados — **cadastrar desligado não gasta e não abre a porta da «ficha morta».**
- **A A1, que toca o portão, é construída por último na preparação**, perto dos testes com voz. A regra 8 a deixa sem
  commit até o primeiro clique pago; construída cedo, esperaria semanas no disco.
- **A imagem começa pelos geradores da fal**; o GPT Image 2 direto na OpenAI vira caminho «direto na fonte».

#### A proposta que ele pediu — um modelo, dois caminhos *(minha — ✅ aprovada por ele no mesmo dia: «Sim, aprovo»)*

Cada caminho já é uma linha do catálogo (endereço, chave e preço próprios); **um campo novo agrupa as linhas que são o
mesmo modelo**, e a tela mostra um modelo só, com a escolha «pela fal / direto» ao lado. **As quatro funções que cobram
não mudam** — o preço continua por linha, e a geração grava o caminho usado. Três regras: trocar de caminho é escolha
antes do clique (R1); falhou num caminho, o sistema **não** tenta sozinho no outro (R2 — seria resubmissão); e **a voz
guarda por qual caminho fala**, porque voz criada numa conta pode não existir na outra — e um clone pela fal some após
7 dias sem uso *(citado, a confirmar na A0)*. Detalhe no §8.7 do plano.

### 14/12/2026 — ✅ A A0: a página de cada candidato lida — e o Wan não é o barato

**O que aconteceu.** Com o plano aprovado, li a página de cada modelo candidato na fal, na versão em texto que ela
publica (`fal.ai/models/<rota>/llms.txt`): 10 de vídeo e 12 de voz, sincronia labial, avatar e Motion Control.
**0 ⚡.** A tabela está no [`plano-catalogo-aberto.md`](plano-catalogo-aberto.md), §5, «O que a A0 leu»; as cópias
das páginas, em `scratchpad\a0-fonte\paginas\`.

**A regra do preço foi conferida antes de ser usada:** custo × 550 centavos por dólar × 1,35, arredondado ao múltiplo
de 5, reproduz os 210 ⚡ do Kling 2.1 de hoje.

**O achado que muda a resposta 8.1.** O dono nomeou Wan, Kling e Veo com a ideia de que o Wan seria o barato — e o
guia de 13/12 dizia ~US$ 0,05 por segundo. **A página diz que isso é a 480p.** A 720p, que é o mínimo da sincronia
labial da Kling, o Wan custa US$ 0,10 por segundo — 375 ⚡ por 5 s, mais que qualquer Kling. **O barato é o Veo 3.1
Lite:** 4 s a 720p por 90 ⚡. *É o mesmo erro de 29/08 visto de outro ângulo: um preço citado sem a resolução ao lado
não é um preço.*

**Outros quatro achados:** o `audio_url` do Wan é **música de fundo**, não fala; a ElevenLabs pela fal escolhe a voz
**pelo nome** (biblioteca) — a voz própria da personagem tende a ser só pelo caminho direto; Kling 2.6 e 3.0 têm
**voz própria** (`voice_ids`); e o **avatar** (imagem + áudio → a pessoa falando) é um caminho que dispensa o vídeo
antes.

**Recomendação levada ao dono — e aceita por ele no mesmo dia («Sim, esses três»):** Veo 3.1 Lite, Kling 3.0
Standard e Veo 3.1; o Wan para a leva seguinte. Pior caso
dos três testes com voz: **1.085 ⚡** (790 ⚡ com o Veo 3.1 Fast no topo).


### 14/12/2026 — Os três vídeos cadastrados desligados, e a família do modelo

**O que entrou.** A migration `20261214132021_tres_videos_desligados.sql`, aplicada pelo `db:push` com o ritual
inteiro: os três modelos que o dono escolheu — Veo 3.1 Lite, Kling 3.0 Standard e Veo 3.1 — com **`enabled = false`**,
25 linhas de preço **mudo** pela régua da casa, e a coluna `ai_models.model_family`.

**Por que desligados.** A resposta 8.3 do dono: nenhum clipe mudo pago. Desligado, o modelo não aparece em seletor,
o Roteiro não escreve as durações dele e o banco recusa o vídeo (`VD003`) — o ensaio provou as três recusas **sem
lançamento**, com o controle (o mesmo pedido no Kling 2.1) passando, para provar que a recusa é pelo desligado e não
por outro motivo. Cada um é ligado por uma migration pequena, no dia do teste com voz.

**Por que a família agora, e não na A5.** É a 8.7 aprovada — *um modelo, dois caminhos* —, e ela é coluna, não
código: nasce nula nas linhas que já existiam (nenhuma reescrita), com CHECK de formato e um índice único parcial que
impede dois caminhos do mesmo modelo pelo mesmo fornecedor. Pôr a coluna junto dos três primeiros modelos evita uma
segunda migration só para preenchê-la depois. **Nenhuma função que cobra mudou:** o preço continua por linha, e a
lista dos escritores do ledger continua 12 de 12.

**Só o preço mudo entrou.** A tabela de preço de vídeo não tem a dimensão do som, e não precisa ter enquanto o pedido
sair com o som desligado; quando a voz pedir o som nativo do modelo, isso é decisão do plano de Voz.

**Os tipos** regerados do banco pelo MCP e postos no formato de antes pelo normalizador da C2
(`scratchpad\edicoes\c2-normaliza-tipos.mjs`): a diferença é só `model_family`, três linhas.

**Evidência:** `scratchpad\evidencias\catalogo-a2\` — `banco-a2-r1.md` (23 de 23), `numeros-antes.md`,
`numeros-depois.md`.


### 14/12/2026 — O Mapa do sistema: um plano novo, com prioridade — e o mapa que se confere sozinho

**O pedido.** No fim do dia, antes da frente de Voz, o dono pediu um **mapa do sistema** no espírito do da Central de
Grupos: *«o que se conecta com o que, o que está ligado a quê… o que falta, o que está pendente… projeção do que
ainda podemos implementar… sincronizado com as documentações… como se fosse um Obsidian, só que no formato de um
fluxo»*, para ele e para os agentes. *«Vamos dar prioridade para isso agora.»*

**O que a Central ensinou** (`Gerenciador de Grupos\apps\web\src\lib\system-map.ts`): um arquivo de dados e uma tela
que só desenha; jornadas que acendem o caminho; o ponto do que está ligado agora. **E o que não bastava:** lá o mapa
se mantém por uma frase — *«acrescente a peça aqui: manual velho engana»*. Aqui, **frase não é trava**.

**A proposta aprovada** ([`plano-mapa-sistema.md`](plano-mapa-sistema.md)): um arquivo-fonte, `docs/mapa/mapa.json`;
o texto para os agentes, `docs/MAPA.md`, **gerado** dele; a tela `/mapa` no mesmo React Flow do canvas; cinco
camadas — Uso, Por dentro, **Dinheiro** (todo caminho que pode gastar, aceso), Catálogo e Futuro —; e a trava
**`npm run mapa:conferir`**, que fica vermelha quando o mapa cita arquivo, seção ou função que não existe, ou quando
nasce tela, node, plano ou função de cobrança sem peça no mapa. **Ela entra no ritual de fechamento da regra 8**, ao
lado do `git grep`. O dono aceitou as quatro recomendações: `/mapa` só para a conta dele; as cinco camadas; a trava
no fechamento; M0 e M1 em sequência.

### 14/12/2026 — ✅ M0 e M1 do Mapa do sistema: o mapa que se confere sozinho, e a tela só do dono

**O que fechou.** A **M0** — `docs/mapa/mapa.json` (63 peças, 94 ligações, 4 caminhos, 5 camadas), o
`docs/MAPA.md` gerado dele e a trava `npm run mapa:conferir`, que cobre 15 rotas, 11 nodes, 22 tabelas e as 4
funções que escrevem no ledger; vermelho→verde 16 de 16. **A trava entrou no ritual da regra 8 no mesmo dia** — é o
que faz o mapa não envelhecer. A **M1** — a tela `/mapa`, com as cinco leituras, o painel de cada peça, os caminhos
e «O que falta».

**O «dono» virou dado: `platform_owners`.** Até hoje todo usuário era igual, e o mapa mostra caminhos de dinheiro e
de código — a resposta 1 do plano o quer só para o dono. **Por que uma tabela, e não um e-mail no código ou numa
variável:** o repositório é público, então o identificador do dono não entra nele; a migration cadastra a única conta
que existe e **para** se houver mais de uma (escolher é do Jorge, não de um script). O usuário lê **só a própria
linha** (RLS) — a pergunta «sou dono?» se responde sem a service role e não revela ninguém —, e **não há política de
escrita**: virar dono é migration ou SQL do Jorge. **Falha fechada:** qualquer erro na pergunta lê como «não», e quem
não é dono recebe **404**, não «sem permissão» — tela de bastidor não anuncia que existe. Serve também para o painel
de modelos (A5 do catálogo aberto).

**A prova de tela** (Chrome, perfil «Jorge Alves - DevIA», porta 5599): o número que cada camada deveria mostrar foi
tirado do `mapa.json` com as regras do `layout.ts` e comparado com o DOM — as cinco batem em cartões, ligações,
zonas e «O que falta», com 0 cartões por medir e 0 erros no console. **Não provado na tela:** a conta que não é dona —
não há segunda conta; fica pelo código. **Achado visual:** a lista «O que falta» aberta fica por cima de um caminho
aceso.

**E por que a validação demorou.** O chat anterior não conseguia abrir o navegador, e a suspeita foi a porta. Não
era: a lista de navegadores conectados vinha **vazia** — a extensão do Chrome tinha caído. O dono reconectou e a
primeira navegação funcionou. **O sinal para a próxima vez:** antes de duvidar da porta, perguntar quais navegadores
estão conectados; lista vazia é extensão, não porta.

### 14/12/2026 — O plano de Voz escrito: a mesma voz em todo clipe, e um achado na montagem

**O plano** ([`plano-voz.md`](plano-voz.md)) nasce do passo 3 da ordem do catálogo aberto — *nenhum clipe mudo
pago* —, da decisão de 02/09 (*voz é identidade*) e da leitura das páginas da fal na A0. **O caminho escolhido para a
fala:** a ElevenLabs transforma a fala em áudio com a voz da ficha, e a sincronia labial do Kling põe a boca no clipe.
**Por que não o som nativo dos modelos de vídeo:** o Veo e o Kling 3.0 inventam uma voz por clipe, e a voz própria do
Kling prende a personagem a um fabricante — os dois contra *voz é identidade*.

**O que a leitura do código achou.** A voz tem lugar reservado em quatro pontos sem consumidor nenhum: o campo
`narrativa.voz` na ficha (desde a v1, versionado), a `storyboard_scenes.fala` (dormente), o tipo `audio` em
`assets` e a troca de clipe da D7. **E um achado que custaria um clique se aparecesse no meio da prova:** a montagem
**recusa** juntar clipe com som e clipe sem som (`montagem.ts`, `mesmaAssinatura`) — ela copia os clipes sem
recodificar, então um filme com uma cena falada e uma muda não monta. A V4 resolve, com a forma decidida pela leitura
dos arquivos na V0.

**Desenho do dinheiro:** a fala é cobrada por uma **função nova**, que entra na lista fechada do invariante 5 no mesmo
commit (4 → 5); a sincronia é vídeo e cabe na `complete_video_generation`, sem função nova. **Todas as provas pagas
são sobre clipes que já existem** — nenhum vídeo novo é pago para testar a voz. Pior caso da frente: ~225 ⚡.

**Esperando o dono** — seis perguntas no §8, a principal: a voz fala direto na ElevenLabs (desenhada, só dele) ou
pela fal (vozes prontas da biblioteca). E a 8.5 mexe numa invariante: **a fala caber no pedido**, como a imagem, seria a
segunda exceção à invariante 1 — só depois de medida.

### 14/12/2026 — O plano de Voz aprovado: «aprovo as 6», com quatro ajustes — a voz se escolhe no vídeo, e clonar é funcionalidade

**Os ajustes, nas palavras do dono.** *«A voz de personagem deve ficar gravada sim, na ficha do personagem. No entanto,
eu preciso de ter como selecionar qualquer tipo de voz na própria geração de vídeo […] para um cliente que não tem
avatar.»* — então o **bloco Gerar Vídeo** ganha «Voz e fala»: **qualquer voz da lista**, e **um acordeão com a voz da
personagem**. *«Pode começar fazendo com a Eleven Labs pelo fal primeiro. Depois a gente implementa a API direto.»* —
a ElevenLabs direta virou a fase V6. E sobre a regra que eu propus (*só voz sintética, a v1 sem clonagem*): *«a gente
vai clonar sim, a gente vai ter essa funcionalidade. Para de ficar criando regras aí, é para deixar o projeto bem
completo e bem funcional.»* — **a regra saiu e a clonagem virou a fase V5.**

**O que isso mudou no desenho.** *Voz é identidade* continua valendo **para a personagem** — a voz dela mora na ficha,
versionada, e o acordeão a resolve pela versão congelada. **Mas o vídeo não exige personagem:** a voz é escolhida no
vídeo, e a geração grava qual voz falou. Por isso **a lista de vozes vira dado** (uma tabela, com o caminho de cada voz
— fal ou direto —, e as clonadas do usuário que as clonou). **E o «Dar voz» no Resultado de vídeo** — o mesmo seletor
para um clipe que já existe — é o que deixa as provas pagas acontecerem sobre clipes da galeria.

**A lição para mim** (guardada na memória): não propor regra de restrição de uso que o dono não pediu. As travas de
**dinheiro** e de **segurança** continuam — elas protegem; uma regra de uso preventiva bloqueia trabalho que ele precisa
entregar a cliente.

### 14/12/2026 — ✅ A V0 da Voz: a ElevenLabs pela fal só fala, e a sincronia do Kling recusa os nossos clipes por 4 pixels

**O que se leu** (busca de modelos da fal e as páginas em texto, cópias em `scratchpad\v0-voz\paginas\`; os clipes com
`ffprobe`). **Três achados que mudam o plano:**

1. **A ElevenLabs pela fal não clona nem cria voz** — são 17 rotas, todas de fala, música, efeito, dublagem ou
   transcrição. Clonar com a ElevenLabs é pelo caminho direto; pela fal, a clonagem é da **MiniMax** (US$ 1,50). E o
   «clone some em 7 dias» que o plano citava **é da MiniMax**, e só vale até o primeiro uso.
2. **A sincronia do Kling, a que a A0 escolheu, recusaria os nossos clipes verticais:** eles têm **716 px** de largura,
   e ela pede **720 a 1920**. E os «5 s» do Kling 2.1 duram **5,04 s**, que ela cobra em blocos de 5 s **para cima** —
   **10 s, 105 ⚡**, o dobro do calculado. **A VEED** (US$ 0,40 por minuto, ~25 ⚡ por clipe, sem limite declarado) vira a
   recomendada — pergunta 8.7 ao dono. **R1:** a página não diz se o minuto é proporcional; o pior caso escrito antes do
   primeiro clique é o minuto cheio, 300 ⚡.
3. **Os nossos clipes não têm faixa de áudio** — a montagem vai precisar dar silêncio às cenas mudas de um filme falado.

**E um achado de leitura:** a **Eleven v4** existe na fal (US$ 0,08 por mil caracteres, mais barata que a v3), numa rota
sem o `fal-ai/` na frente — por isso a A0, que adivinhava rotas, não a achou. **A busca de modelos da fal**
(`api.fal.ai/v1/models?q=`) é a fonte certa para «o que existe»; adivinhar rota não prova ausência.

### 14/12/2026 — O catálogo de vídeo completo: 12 modelos, linha → versão, e tudo escolhido antes do clique

**O pedido.** O dono recusou a recomendação da V0 (trocar a sincronia do Kling pela VEED por causa dos 716 px) e
mandou o contrário: **adaptar o motor** — *«a gente ajusta então para ter 720, é só ajustar o motor»* —, pôr **toda a
configuração antes de gerar** (qualidade, proporção, duração), implementar **todas as linhas** (Kling, Seedance, Veo)
com a **versão escolhível dentro de cada uma**, olhar Higgsfield e Magnific **e fazer melhor**. No meio do trabalho,
enxugou: **só os mais recentes e melhores** — 22 páginas lidas, 12 modelos cadastrados.

**O que se decidiu no desenho, e por quê.**

- **O som do modelo é dimensão de preço** (`ai_model_video_prices.with_audio`), e não um multiplicador no código: o
  Kling 3.0 e o Veo cobram mais com som, o Seedance cobra igual — só uma linha de catálogo por combinação diz a verdade
  para os três, e o invariante 6 não deixa o preço morar fora do banco.
- **`generate_audio` vai sempre por extenso no pedido.** Os três provedores ligam o som quando o campo falta; calar
  o campo seria cobrar «mudo» e pagar «com som».
- **O padrão nunca fica abaixo de 720p** e nasce mudo: 720 px é o piso da sincronia do Kling, e o som é escolha de quem
  clica. No Kling 4.5 Preview, que não vende 720p, o padrão **sobe** para 1080p.
- **O preço é a linha exata ou recusa.** O servidor não «aproxima» duração nem qualidade: combinação que o catálogo
  não vende volta como recusa, antes de qualquer ida ao provedor. Quem reencaixa uma escolha guardada é a tela, à
  vista de quem clica.
- **Uma forma de pedido por família de rota**, no adaptador da fal: cada linha tem os seus nomes de campo e o seu
  tipo de duração (número, texto, `"4s"`). Família desconhecida cai na forma antiga e **recusa** som e proporção em
  vez de ignorá-los.
- **A Máquina fica como estava** — modelo padrão, 720p, muda. O `machine-node.tsx` (o motorista) não foi tocado; a
  barra na Máquina é a A1, com as simulações da R2.

**Achado no caminho: o Roteiro lia as durações de todo modelo ligado.** Com um modelo só, era a mesma coisa que «o
modelo da Máquina»; com nove, o Roteiro escreveria cenas de 3, 4, 8 ou 30 s que o Kling 2.1 (só 5 s) não anima.
Consertado: Roteiro e Máquina leem o mesmo modelo, por `src/lib/video/machine-model.ts`.

**⚠️ Ordem errada minha, registrada:** os 8 modelos de Kling e Veo foram **ligados no banco antes de o código novo
estar no site**. O dono tinha aprovado ligar; o que faltou foi dizer a ele que, até publicar, o site (código antigo)
mostraria modelos que não sabe pedir — manda `image_url` onde o Kling novo quer `start_image_url` e `"4"` onde o Veo
quer `"4s"` — e teria o Roteiro escrevendo durações erradas. **A lição: ligar modelo é o último passo, depois do
código que o entende estar publicado** — o mesmo motivo por que o Seedance ficou desligado.

**As provas, 0 ⚡:** banco de ensaio 38 de 38; a ação de servidor inteira, com o SDK da fal e rede falsa, 37 de 37; a
barra desenhada a partir do catálogo, 20 de 20 (`scratchpad\evidencias\catalogo-a3\`). **E na tela**, no Chrome do perfil «Jorge Alves -
DevIA», porta 5599, sem clicar em Gerar: 12 combinações, o preço no botão igual ao do catálogo nas 12. Produção: 17 → 25 modelos,
26 → 661 preços de vídeo, ledger 116 lançamentos e 3.095 nos dois lados, antes e depois. **Aberto: o primeiro clipe
pago, com som** — é ele que prova o pedido de verdade, o preço cobrado e os 720 px.

**Depois do push (`cafc4c8`, deploy da Vercel concluído): o Seedance ligado.** Era a condição escrita — só com o código
novo no site. Antes de ligar, a barra foi desenhada com as três linhas: 12 de 12 (`tela-a3-seedance-r2.md`); as duas
primeiras rodadas dessa prova caíram por expectativa errada **da prova** (o bloco nasce em 5 s, não na menor duração).
Os 12 modelos estão ligados; nenhum modelo novo gerou clipe ainda.


### 14/12/2026 — O Mapa, segunda passada na tela: a câmera é nossa, o caminho é uma fila

A tela `/mapa` já estava fechada e em produção (M1). Uma segunda validação no Chrome (perfil «Jorge Alves - DevIA»,
porta 5599) confirmou os números — as cinco camadas iguais ao layout, 0 por medir — e achou três defeitos de uso,
consertados no mesmo dia, 0 ⚡:

- **A câmera não ia à peça escolhida.** Numa camada de 8 colunas o quadro inteiro cabe a zoom 0,27: o painel abria
  e ninguém lia o cartão. A primeira tentativa (`fitView` nos nodes acesos) **não se movia**, e a causa é do nosso
  desenho: o quadro é só-leitura e nunca devolve a medida dos nodes ao React Flow, então a bandeira «nodes
  inicializados» fica falsa para sempre e o pedido espera sem fim. **A câmera passou a ser calculada do nosso
  layout** (`getViewportForBounds` + `setViewport`), inclusive o enquadramento da chegada.
- **Enquadrar «a peça e os vizinhos» foi medido e descartado:** os vizinhos do Ledger ocupam o quadro inteiro (0,27
  → 0,30). Ficou: ir à peça, com uma coluna e meia de cada lado e duas linhas acima e abaixo (0,81).
- **Caminho com peça repetida:** a Personagem está nos passos 1 e 3 de «Criar uma influencer»; o cartão único
  mostrava só o «1» e a seta de volta passava por cima dos cartões. **Um cartão por passo, em fila.**
- **Ligação na mesma coluna, ou para trás,** dava a volta por cima dos cartões. Dois encaixes escondidos a mais no
  cartão: quem não vai para a frente chega pela direita; quem volta sai pela esquerda.

**Registro de processo:** esta passada começou num chat que não sabia que a M0 e a M1 já tinham sido fechadas e
commitadas por outro chat — o resumo de contexto dele era da manhã. Quem acusou foi o `docs/ESTADO.md`, lido antes
de reescrever. *Antes de mexer em documento de estado numa sessão retomada, `git log` e `git status` primeiro.*


### 14/12/2026 — O dono inverte a ordem: a Voz espera, e os estilos de vídeo andam agora — com teste interno e biblioteca de exemplos

Diante do bloco Gerar Vídeo pronto, o dono perguntou «com som de quê?» — e a resposta honesta era que o «Som do
modelo» é som ambiente, sem campo de fala, e que a voz não existe ainda. A decisão dele:

> «Vamos deixar a voz para uma próxima fase. Vamos avançar aqui na questão de colocar prompts de movimento […]
> Eu quero também avançar na parte de estilo POV, estilo UGC, todos aqueles estilos […] Esse negócio de ficar
> gastando crédito só para testar vídeo sem som, não faz sentido nenhum. […] Testes, por enquanto, você mesmo vai
> fazer […] sem gastar dos meus créditos lá na API da FAL.»

E, no meio da escrita do plano: **cada estilo tem um vídeo de exemplo, numa biblioteca que a equipe abre.**

**O que fica decidido:**

- **A frente 2 (estilos de vídeo) passa à frente da Voz.** O `plano-voz.md` continua aprovado, parado na V0.
- **Régua da frente: prova interna, 0 ⚡, e um clique pago no fim — o vídeo para valer.** É uma decisão do dono
  sobre esta frente, e ela cabe na regra 8 por uma condição escrita no plano: **a direção só muda o texto do
  pedido** — preço, portão, cobrança e motorista não são tocados, e isso se prova com rede falsa. Fase que
  precisar encostar em qualquer um deles para e volta para ele.
- **Erro meu, corrigido no ESTADO:** eu tinha deixado «o primeiro clipe pago, com som» como próximo gesto, lendo
  «som» como o som do modelo. A regra dele de 14/12 era *nenhum clipe pago sem o áudio pronto* — fala, não ruído
  de cena. O clique saiu do topo.

**As leituras minhas, a conferir na aprovação** ([`plano-estilos-video.md`](plano-estilos-video.md) §8): o eixo
UGC/Editorial/Cinematográfico/Publicitário se chama **«Estilo de conteúdo»** na tela, porque o bloco de imagem já
tem um «Estilo» (o visual) com duas opções de mesmo nome; as receitas moram num **arquivo** do projeto; e **o
exemplo da biblioteca nasce de um vídeo de verdade**, promovido pela conta dona — gerar os 13 só para a vitrine
custaria 1.170 a 1.950 ⚡.


---

## 14/12/2026 — O plano de estilos reescrito: um estilo que se escolhe, um motor que dirige

**Contexto.** O dono leu a primeira versão do [`plano-estilos-video.md`](plano-estilos-video.md) na mesma noite,
gostou e devolveu com ajustes — e com 30 capturas de tela de um sistema de prompts vendido por assinatura, que
ele quer modelar e superar. As capturas ficam em `scratchpad\referencias-estilos\`, **fora do repositório** (ele
é público, e captura de produto de terceiro não vai para lá).

**O que ele disse, e o que isso muda:**

- *«Eu quero ter menos campo de digitação de texto e mais ação do próprio motor.»* → o centro deixa de ser a
  «Direção» com cinco controles e um campo de texto; passa a ser **um Estilo** e poucos **Ajustes** de marcar,
  todos nascendo em «o motor escolhe».
- *«Eu não quero ver isso. Eu quero que o motor envie isso por detrás dos panos.»* → **o «Ver o pedido» sai do
  plano.** O pedido continua gravado em toda geração — é por ele que as receitas melhoram.
- *«Eu vou colocar um input de um vídeo ali: eu quero que ele copie exatamente o movimento deste vídeo.»* → o
  **Input de Movimento** (Motion Control 📌) entra nesta frente, como a fase E6.
- *«Gostei deste modelo? Ele entra para a nossa biblioteca, com o nome.»* → **«Salvar como estilo»**.
- *«É bem Ctrl+C, Ctrl+V. O nosso vai ser ligação, ligar fluxo, ou então selecionar.»* → «Usar» marca o estilo no
  bloco ou põe o fluxo pronto no canvas; **o estilo viaja no fio** da imagem ao vídeo.

**O que as capturas ensinaram, e eu trouxe para o desenho** (plano, §1.2):

- o pedido de vídeo deles tem **anatomia fixa** — travas (câmera, produto, detalhe, corpo, ângulo) e uma linha do
  tempo do movimento de 2 em 2 segundos. O nosso, hoje, é uma frase. **A receita passa a ter anatomia normativa.**
- a linha do tempo deles **cita os detalhes daquele produto**. Lá quem escreve é um chat, com a pessoa copiando e
  colando; aqui é **o Diretor** — um modelo de texto que olha o quadro de partida no clique, por trás dos panos,
  com queda para a linha do tempo da casa. Ajudante, nunca portão.
- o questionário deles tem sete perguntas, cada uma com «o agente escolhe». Duas nós já respondemos com a
  personagem e a ficha; as outras se dividem entre os dois blocos — **cada bloco pergunta só o que controla**.
- a galeria deles mostra **antes → depois**. A nossa biblioteca também.
- eles têm 940 prompts, um por tipo de peça. **Nós não precisamos:** um estilo + a leitura do produto compõem o
  caso.

**Leituras minhas, a conferir na aprovação** (§8 do plano) — duas delas mexem em invariante, e por isso estão
escritas como recomendação, não como fato:

1. **Um nome só, «Estilo».** O seletor de hoje no Gerar Imagem (ultra realista, anime…) vira «Visual».
2. **O painel do pedido no Resultado abre só na conta dona.** *Mexe na letra da invariante 4* («exibido no node de
   resultado»): o JSON continua salvo em toda geração; muda quem o vê.
3. **Estilo marcado conta como cena dirigida.** *Estende a invariante 13:* com estilo e campo vazio, o traje
   canônico não entra. No Provador é obrigatório — a roupa é o produto.
4. **O Diretor sem lançamento no extrato**, absorvido como a tradução já é.
5. **A ordem**, com o primeiro vídeo para valer (E5) antes do Input de Movimento (E6).
6. **O Input de Movimento no Kling Motion Control Standard, teto de 10 s** — até 530 ⚡ por clique.

**Um limite lido na fonte, dito antes de prometer:** o modelo de cópia de movimento pede, no vídeo de
referência, pessoa de corpo inteiro ou meio corpo **com a cabeça à vista**. Um vídeo *sem rosto, de cima* como
referência pode não ser seguido. Para esse estilo o caminho forte é a receita com o Diretor.

**Mapeado, sem fila** ([`ROADMAP.md`](ROADMAP.md) §2.2): os «agentes» de venda das capturas — estratégia, ganchos,
roteiro por método, storyboard de nove fotos, troca de imagem, conferente antes de publicar, um vídeo por cor.


**✅ Aprovado pelo dono em 15/12/2026, com as seis recomendações** — «Sim, aprovo». As duas que mexem em
invariante (o painel do pedido só na conta dona; estilo marcado = cena dirigida) entram no
[`CLAUDE.md`](../CLAUDE.md) junto do código que as cumpre, na E1 e na E2.


---

## 15/12/2026 — O Estilo nos dois blocos: E0, E1 e E2 num dia, e o que o plano deixava em aberto

**Duas invariantes mudaram de letra, com a aprovação do dono (§8 do plano):** a **4** — o pedido compilado continua
gravado em toda geração, mas o painel que o mostra abre só para a conta dona — e a **13** — um Estilo marcado conta
como cena dirigida, mesmo sem texto: o traje canônico não entra, porque no Provador a roupa é o produto.

**Escolhas minhas, tomadas no código** (a tabela inteira está no [`plano-estilos-video.md`](plano-estilos-video.md) §9):

- **O catálogo em duas metades.** A tela conhece chaves e nomes; as frases em inglês só existem no servidor. O
  navegador manda a chave, e chave desconhecida é recusada antes do saldo e do provedor. É o que deixa melhorar uma
  receita sem mexer na tela — e o que impede alguém de mandar a própria frase no lugar dela.
- **A imagem ligada vale mais que a palavra.** Pose, cenário e ficha calam a parte do estilo que falaria do mesmo
  assunto, e o que calou fica gravado. Duas ordens sobre a mesma coisa no mesmo pedido é como a imagem sai errada.
- **Rosto fora do quadro muda a âncora.** Pedir «case o rosto com a folha» num estilo que proíbe rosto é pedir as
  duas coisas. A âncora passa a pedir corpo, pele e cabelo. **A regra da ficha continua:** a identidade inteira vai.
- **Gerar sem digitar nada.** Antes, bloco sem texto e sem `@` era recusado. Com estilo **e** um produto ouvido (ou
  uma personagem), passa a valer — é o fluxo que o dono pediu. *É a única porta que abriu: o preço, o portão do
  saldo, a cobrança e uma imagem por requisição são os mesmos.*
- **O fio não desfaz o que a pessoa marcou.** O estilo que veio da imagem troca e sai com ela; o marcado à mão fica.
- **Teto de 2.500 caracteres no pedido de vídeo** — o menor entre os 12 modelos, lido na especificação pública da
  fal. Corta gestos, nunca travas.

**O que estas provas não dizem:** se a imagem sai boa. Tudo foi provado sem rede — o texto certo, no lugar certo, pelo
preço certo. Quem responde pela qualidade é a E5, com um vídeo que o dono vai usar.

---

## 15/12/2026 — O Diretor (E3): ajudante com relógio, e o teto que o SDK não garante

- **O Diretor lê o quadro de partida e o texto do produto, e escreve um gesto por passo**, mais até 3 detalhes que
  viram trava. Passa pelo adaptador de texto (invariante 2), que ganhou **imagem, teto e pensamento** — campos
  opcionais: o Roteiro chama como sempre. **As instruções são dado**, no catálogo de receitas, com versão.
- **O texto do produto vem do banco, não do navegador:** da geração que fez a imagem (o `descricao_en` da F2). O
  navegador não tem como mandar um texto de produto falso.
- **Nunca portão, nunca dinheiro.** Toda falha vira a linha da casa, com o motivo gravado. Nenhum lançamento; o custo
  real da ida (≈ 1 ¢) fica gravado como nosso. **Não chama** quando o vídeo vai ser recusado — sem saldo, ou texto que
  não cabe —, porque gastar com um vídeo que não sai é gastar à toa.
- **O teto é o relógio do clique, até 30 s.** Medido: 15 s cortava 15 de 16 idas reais; reduzir a imagem e desligar o
  pensamento não mudou o tempo (20 s) — é o modelo. O teto guarda 25 s para a fal dentro dos 60 da rota.
- **O corte do SDK do Google não é garantia** (medido: não dispara com 20 s ou mais; causa não achada). A garantia é a
  corrida contra o relógio no Diretor. *Por que importa além daqui:* qualquer chamada do adaptador de texto com teto
  longo tem o mesmo buraco.
- **A conferência de cor olha só os gestos.** Detalhe pequeno pode ter outra cor (a etiqueta branca da blusa azul).
- **O fio de imagem do Gerar Vídeo é um só:** ligar uma imagem nova tira a anterior.

---

## 15/12/2026 — A biblioteca de estilos (E4): cópia com dono, publicar é da dona, e o exemplo nasce do uso

- **O exemplo é cópia, num balde próprio** (`style-library`), com linha em `saved_styles`. Apagar a geração, o
  projeto ou o arquivo da galeria não leva o exemplo, e o exemplo não abre caminho para o projeto de onde saiu.
- **Quem lê o arquivo é decidido pelo banco:** o dono da pasta, ou qualquer conta quando um estilo **publicado** do
  dono da pasta aponta para ele. A linha não pode apontar para a pasta de outra conta (CHECK) — senão publicar
  exporia o arquivo alheio.
- **Publicar não é UPDATE:** a tabela não tem política de UPDATE, e salvar já publicado é recusado. Publicar passa
  por `set_style_published` (security definer, só `platform_owners`, só no que é dela). Não toca no ledger — a
  trava dos escritores segue 12 de 12.
- **O exemplo da casa não tem campo:** o cartão de cada um dos 11 mostra o último estilo publicado daquela base. O
  primeiro vídeo para valer de cada estilo, publicado, vira o exemplo — nenhum vídeo é gerado para vitrine.
- **Um vídeo de antes dos estilos também vira estilo**, dizendo de qual é. É útil (os 37 da galeria) e foi o que
  deixou a tela ser provada sem gastar.
- **O fluxo pronto não liga a chave de referências** (invariante 12): o aviso de sempre oferece o toque. E o
  Resultado que ainda não existe é resolvido por espera: o Gerar Vídeo guarda `awaitsResultOf`, e o Resultado,
  quando nasce, liga-se a ele pelo `onConnect` — o mesmo caminho do fio à mão.
- **Os tipos do banco foram regerados por um gerador mais novo**, que marca `jsonb not null` como
  `NonNullable<Json>`; `graphToJson` e `sheetToJson` passaram a dizer isso (um objeto nunca vira `null`).

---

## 15/12/2026 — As imagens chegam com a página, e o site muda para São Paulo

Pergunta do dono: as imagens do canvas demoram segundos a aparecer, ao entrar e no F5. Os números e o desenho estão no
[`plano-egress.md`](plano-egress.md) §6.

- **O site roda ao lado do banco** (`gru1`, no `vercel.json`). Estava em Washington, o padrão da Vercel, e ninguém
  tinha escolhido: cada consulta atravessava o continente (~440 ms contra ~30). Vale para o produto inteiro, não só
  para o canvas. *Por `vercel.json` e não por painel:* a escolha fica no repositório, com histórico. O
  `preferredRegion` do Next está descontinuado.
- **`localhost` escondia isso.** Daqui, o banco está perto: toda medida de desenvolvimento saía boa. Quem mostrou foi
  o log de produção, pela cidade de onde cada consulta saiu. *Tempo de tela se mede em produção.*
- **As imagens do canvas saem da fila de Server Actions**, que o navegador manda uma por vez. A página as pede no
  servidor, todas juntas, e as entrega como promessas, sem atrasar o desenho do canvas.
- **Primeira resposta, não cache:** vale 30 s, e qualquer falha cai no caminho de antes. A regra da Fase 5 — o cache de
  endereços mora só no servidor, que é quem sabe quando um arquivo some — continua de pé.
- **O Roteiro e a Máquina ficaram de fora:** a leitura da Máquina alimenta o motorista de lote, e velocidade de tela
  não é motivo para encostar nele.

---

## 15/12/2026 — E5b: a foto diz o lado, e o que não tem foto não se mostra

O dono aprovou o primeiro vídeo e pediu os ajustes. O desenho está no [`plano-estilos-video.md`](plano-estilos-video.md), E5b.

- **O que não tem foto não se mostra.** É a regra por trás de três escolhas: sem foto das costas, o espelho não as
  reflete; sem calçado ligado, os pés ficam fora do quadro; e o vídeo não vira de costas se a imagem de partida não as
  mostra. *O modelo inventa o que pedimos e não mostramos.*
- **Corpo inteiro não é regra** (decisão do dono): é um ajuste, e o padrão depende do que está ligado. Sem calçado, o
  quadro vai até a barra da roupa, e não «ao joelho», que cortaria um vestido longo.
- **Frente, costas e lado são opcionais e valem para qualquer produto.** Não há «Input de Calçado»: o calçado é um
  Produto, e o motor o reconhece pelo nome.
- **O 4:5 continua o formato em que o bloco nasce** (decisão do dono: ele escolhe à mão).
- **O inglês da leitura não é mais jogado fora inteiro.** Muda a condição de 02/10: uma palavra de público descartava o
  texto todo, e na E5 o macaquinho foi ao modelo como «short sweatshirt», da tradução que entrou no lugar. Sai só a
  palavra, com o conector que a trazia. O que entra continua passando limpo pelo aviso.
- **Tempo é controle, não regra** (dono): gravado em `params.tempo`, sem migration, e mostrado como mediana.
- **Várias imagens no vídeo** (ideia do dono, mesma noite): a pesquisa está na E5c do plano. O Seedance aceita até 30, mas
  noutra rota, sem fixar a imagem de começo; o Kling 3.0 aceita a frente e até 3 ângulos na rota que já usamos. Proposto o
  Kling primeiro; nada construído antes do ok dele.

---

## 15/12/2026 — E5c: duas imagens no mesmo vídeo, frente e costas

Ideia do dono, aprovada com «Pode construir». O desenho está no [`plano-estilos-video.md`](plano-estilos-video.md), E5c.

- **O botão prepara, nunca gera.** São três cliques pagos, e entre eles o dono olha as imagens. Encadear tudo num clique
  pagaria um vídeo de 315 ⚡ em cima de uma imagem que ninguém conferiu.
- **Quem aceita a segunda imagem é dito pelo adaptador**, junto da forma do pedido de cada rota, e não por coluna nova no
  catálogo: as duas respostas não podem discordar, e não houve migration.
- **Modelo que não aceita recusa, em vez de ignorar.** O bloco avisa antes do clique; o servidor e o adaptador recusam.
- **A segunda imagem fica em `params` e na estrutura do pedido**, e só quando existe. Nenhuma função de cobrança mudou.
- **As cópias do elemento vão reduzidas e a de partida vai inteira**: uma é o começo do vídeo, as outras só identificam.
- **O que ninguém provou ainda:** se o modelo obedece. Só o primeiro uso do dono diz.

---

## 16/12/2026 — Do produto à venda: a Publicação sobe e o Modo Rápido volta

O dono viu um sistema de mercado que liga achar o produto, criar o vídeo, publicar e avisar a venda, e pediu o caminho
oficial para trazer isso ao TKS. A pesquisa e as fases estão no [`plano-tiktok-shop.md`](plano-tiktok-shop.md); a ordem
**T0 a T7** foi adotada por ele no mesmo dia — «Adotar essa ordem».

- **A régua de 13/12 não cai, ganha um fim.** A geração do dia a dia continua o centro; o que muda é que o vídeo passa a
  ter para onde ir. Por isso a **Publicação** sai do último lugar (T4 e T6) e o **Modo Rápido** volta como **Estúdio** (T3).
- **Os cadastros no TikTok correm em paralelo** (T0): a aprovação leva semanas e não depende de código. Enquanto ela corre,
  entra o que não depende de ninguém: blocos enxutos (T1), o Muse de imagem (T2) e a Voz.
- **Os blocos enxutos começam por um desenho**, porque mudar a ordem do Gerar Imagem é mexer na invariante 12. O pedido
  dele: *«eu quero mais que a inteligência fique dentro do nosso motor e não exposto ali»*.
- **A fonte dos números de produto é a API oficial.** Os fornecedores pagos (FastMoss, EchoTik) proíbem, nos termos,
  mostrar os dados a terceiros sem autorização por escrito — só entram com ela, atrás do mesmo adaptador.
- **Regras do TikTok Shop Brasil, lidas na fonte**, viram comportamento do produto e não regra nova da casa: o selo de IA
  vem marcado, o mesmo vídeo em várias contas ganha aviso, e o limite diário do programa piloto aparece na tela.
- **Ficam abertas** (§6 do plano), cada uma para a fase em que pesa: o nome das duas telas, a invariante 12, onde moram as
  autorizações das contas, se a primeira publicação real é dele, e a fonte paga.

---

## 16/12/2026 — Blocos enxutos: o resultado vai para o canvas, e tudo abre à vista

O dono viu o desenho v01 da T1 ([`plano-tiktok-shop.md`](plano-tiktok-shop.md)) e respondeu as três perguntas. A régua
dele vale para o canvas inteiro: **quem usa sempre vê o que acabou de pedir** — *«ela tem que ter essa boa experiência de
sempre ver as coisas ali»*, pensando também em quem vai usar o TKS como serviço.

- **O resultado sai do bloco.** Cada imagem ou vídeo pronto nasce como cartão no canvas, numa coluna ao lado do bloco, um
  abaixo do outro, arrumada sozinha — e o cartão que ele mover fica onde ele pôs. Isso muda a invariante 12 (a ordem do
  bloco terminava no resultado); o `CLAUDE.md` muda no commit do código.
- **Sem painel de fora.** O desenho propunha os ajustes num painel na borda da tela; ele quer tudo no canvas. «Ajustes»
  abre o próprio bloco, e a tela vai até ele em tamanho de leitura.
- **«Ler a foto» continua um clique**, menor, com o modelo à escolha. A regra que ele deu: *se tem custo, é botão; se
  não tivesse, podia ser automático.* Tem custo — 4 ⚡ no padrão, o Gemini 3.7 Flash —, então é botão (e a R1 pede o
  preço antes do clique).
- **Frente, costas e lado** já existiam (E5b, 15/12) e já viajam para o pedido; passam a ficar à vista no card enxuto.
- **O cadastro no TikTok esbarra no site:** a produção está atrás da Vercel Authentication e sem domínio próprio, e o TikTok
  exige um site público com Termos e Privacidade à vista. A T0 ganha o domínio e três páginas públicas.

---

## 16/12/2026 — O site público, e por que `/` reescreve em vez de redirecionar

O TikTok só deixa um app ligar contas e publicar se o site dele for **público**, «não página de entrada nem de login»,
com Termos e Privacidade **à vista, sem abrir menu**, e com os endereços verificados. Até hoje, todo endereço do TKS sem
sessão respondia um 307 para `/login`.

- **Três rotas públicas** no grupo `(public)`: `/inicio`, `/termos` e `/privacidade`. O proxy as deixa passar.
- **`/` sem login é reescrito para `/inicio`**, não redirecionado: o endereço continua `/` e responde 200, e quem
  está logado segue vendo os clientes no mesmo endereço. *Por quê:* a verificação de endereço do TikTok trata qualquer
  3xx como falha, e o endereço do site que vai no cadastro é a raiz do domínio.
- **O domínio sem `www`, sem redirecionamento** — pelo mesmo motivo. A Vercel sugere o redirecionamento do domínio
  principal para o `www`; ficou desmarcado.
- **Os dados do responsável nascem nulos** (`src/lib/site/operator.ts`). A empresa é um MEI, e razão social, CNPJ e
  e-mail são do dono; ninguém os copia de outro lugar. Enquanto faltarem, a página diz que estão em atualização.
- **A página inicial mostra o canvas novo em movimento** — o desenho v02 dos blocos enxutos, a pedido do dono: portas com
  nome e cor, o fio correndo enquanto gera, a etapa por extenso e a coluna de resultados. É ilustração: não chama
  servidor, não gera, não cobra. Os fios **medem as portas** no navegador; a primeira versão, com coordenadas fixas,
  errou o encaixe na tela.
- **O domínio é o `creatortkslabs.shop`**, por um ano, decisão do dono: os testes decidem o nome e o `.com.br`.

---

## 16/12/2026 — A marca oficial

O dono desenhou o logotipo do Creator TKS Labs: um play com o «TKS» dentro e as **portas coloridas do canvas** ligadas
por fios — o mesmo vocabulário dos blocos enxutos. Veio em duas peças, e cada uma tem o seu lugar:

- **O ícone** (só o símbolo) onde o espaço é pouco: o cabeçalho do site, o dos clientes, o botão de voltar do canvas e a
  aba do navegador (`src/app/icon.png` e `apple-icon.png`; o `favicon.ico` padrão do Next saiu, para não brigar com ele).
  Substitui o ⚡ que fazia as vezes de marca — **o ⚡ continua sendo o Spark**, e só ele.
- **O logotipo com o nome** onde a marca tem espaço: o rodapé do site e a tela de entrada.
- **Os originais ficam fora do repositório**, na pasta do projeto; entram no git só os recortes da web em
  `public/brand/`, todos por `src/components/brand/brand.tsx`. O fundo das peças é o escuro do canvas; sobre a
  superfície do rodapé, um tom mais clara, `mix-blend-mode: lighten` apaga a caixa do recorte.

---

## 16/12/2026 — A política de segurança pública, e o que ela promete

O questionário de segurança do TikTok Shop pede quatro políticas **publicadas** — segurança da informação, controle de
acesso, classificação de dados e resposta a incidentes. As práticas existiam (RLS em toda tabela, chaves só no servidor,
HTTPS, webhook com assinatura, varredura de segredos), mas nenhuma página as declarava. **O dono escolheu publicar**
(`/seguranca`) em vez de responder «não» e explicar.

- **A página só descreve o que o sistema já faz**, mais dois compromissos que o dono aprovou: avisar o TikTok Shop, os
  vendedores e a ANPD **em até 72 h** de um vazamento; e, ao desligar uma loja, **revogar os tokens na hora e apagar os
  dados dela em até 30 dias**. Os dois são requisito da T4 — a integração nasce cumprindo, não promete depois.
- **Dado de loja do TikTok Shop não vai a fornecedor de IA.** Está escrito na página e no questionário; a T4 não pode
  mandar pedido, venda ou token num prompt.
- **Sem encarregado de dados (DPO):** o MEI é agente de pequeno porte, dispensado pela Resolução CD/ANPD nº 2/2022; o
  dono responde, pelo e-mail de contato.
- **O nome do parceiro é `Jorge Alves DevIA`**, não o do produto: o filtro do Partner Center lê «TKS» como sigla do
  TikTok Shop. O mesmo filtro pode pegar o nome do app na avaliação dele.
- Fatos conferidos antes de responder, não supostos: Defender ligado com proteção em tempo real; varredura de segredos e
  bloqueio de envio ligados no GitHub; site em `gru1` e banco na AWS de São Paulo. A verificação em duas etapas nas
  contas e a ausência de vazamento ou reclamação em 3 anos são **declarações do dono**.

---

## 16/12/2026 — O resultado vem para a frente: a inversão do cartão, desfeita (T1a)

Em 13/08/2026 o cartão de Resultado deixou de nascer sozinho: quatro cliques de quantidade 4 plantavam dezesseis caixas
umas sobre as outras (a cascata era de 48 px). Em 16/12 o dono pediu o contrário — *«se for o resultado de uma geração,
ela sempre venha para frente do canvas […] uma ficando abaixo da outra […] se reorganizando automaticamente. Mas também
[…] com a flexibilidade de eu poder organizar do jeito que eu quiser»*.

**A resposta ao amontoado é a coluna, não o clique.** Cada cartão nasce embaixo do anterior, pela altura medida; apagar
um sobe os de baixo; mover o bloco leva a coluna; **o cartão arrastado sai da coluna** (`inColumn: false`) e nunca mais
é movido pelo sistema. Tudo numa função pura (`lib/canvas/result-column.ts`), chamada pelo `onNodesChange` do store.

- **Só os cartões que nasceram na coluna se movem.** Os de antes de 16/12 não têm a marca e ficam onde estão — arrumar
  sozinho um canvas antigo seria desfazer o trabalho de quem o arrumou. Pela mesma razão, os vídeos feitos antes de 16/12
  não ganham cartão ao abrir o canvas.
- **A imagem guarda na fila que já virou cartão** (`placed` no slot), e o vídeo guarda no grafo
  (`placedResults`): trocar de aba remonta o bloco, e o cartão apagado de propósito não pode voltar.
- **O cartão que nasce sozinho não mexe na seleção** e só move a tela quando nasceu fora da vista: quem digita noutro
  bloco não perde o lugar. O clique em «Usar no fluxo» continua destacando e indo até ele.
- **Reabrir o canvas não o marca como alterado:** a coluna recalculada igual devolve o mesmo array, e nada é gravado.
- **Gerar volta a alterar o documento** — o cartão novo é grafo. É o efeito oposto ao registrado em 13/08, e é o que se
  pediu.

---

## 16/12/2026 — O gerando à vista, só com o que se enxerga (T1b)

O desenho v02 tinha três etapas: na fila, gerando, **trazendo o arquivo**. A terceira saiu. A imagem volta do servidor já
guardada, e o webhook do vídeo guarda o arquivo antes de mudar o estado — nenhum sinal do nosso lado diz «agora está
trazendo». Uma etapa que a tela não enxerga seria uma frase que a tela inventa. As etapas ficaram **Na fila → Gerando →
Pronto**, as três observáveis.

- **Tempo, sem barra.** O que falta vem da mediana que a própria conta mediu (`lib/generation/timing.ts`), dito como
  estimativa («faltam cerca de 30 s · pela média de 6»). Barra que enche pelo relógio continua recusada — é a «barra parada
  em 90%» de 13/08. Passou da mediana, diz «está levando mais que o normal», em amarelo, em vez de contar negativo. Sem
  medida, diz há quanto tempo — o único número que é sempre verdade.
- **O clique de agora decide.** A fila ganhou o número do clique (`batch`) e a hora em que cada slot começou
  (`startedAt`). A animação fica até chegar uma imagem **deste** clique; uma pronta do clique anterior não a tapa.
- **A moldura continua quadrada.** Quem toma o formato do pedido é o recorte dentro dela: o bloco não muda de tamanho.
- **O fio corre só no desenho.** Quem está gerando mora num store à parte (`lib/canvas/busy-nodes.ts`), e o canvas pinta
  os fios que entram no bloco ocupado por cima das arestas do store — que são as que se salvam, e nunca mudam por isso.
- **Achado na prova de tela:** a imagem «promovida» era, sem promoção nenhuma, a primeira da grade, e tapava a animação.
  A promoção só ganha da animação quando alguém promoveu de fato.

## 16/12/2026 — Uma coluna só nos blocos de geração (T1c); a invariante 12 muda

**A decisão:** Gerar Imagem e Gerar Vídeo deixam as duas colunas de 10/08 e ficam numa coluna de 400 px, com o resultado
no alto. Aprovada pelo dono no mesmo dia («Aprovo, pode construir»), com a ordem escrita antes do código em
[`plano-tiktok-shop.md`](plano-tiktok-shop.md) (T1c). A invariante 12 do `CLAUDE.md` e a §3 de
[`nodes-geracao.md`](nodes-geracao.md) mudaram no mesmo commit.

**Por que a regra de 10/08 cede:** ela pôs a configuração no alto e o resultado à direita para o preço ficar colado ao botão
que o gasta. O preço continua colado ao botão — agora dentro dele («Gerar Conteúdo · 75 ⚡») e na linha de baixo. O que
muda é que o resultado, que é o que se olha, vem primeiro, como no desenho v02 e no sistema de mercado estudado.

- **O pedido é o mesmo.** Só o JSX mudou de lugar; o código que monta o pedido não perdeu nem trocou linha, e nenhuma linha
  nova o toca (conferido por comparação linha a linha, nos dois blocos).
- **Ajustes nascem fechados.** Na prova de tela, o vídeo com estilo abria com os Ajustes abertos e chegava a 1.373 px. A
  regra antiga («a seção abre sozinha quando há ajuste salvo») existia porque recolhido nada dizia; agora o botão fechado
  diz «Ajustes · N» e as etiquetas mostram estilo e personagem — o que muda o resultado continua à vista.
- **Mais estreito, mais alto.** 672 × 756 → 400 × 1068 na imagem; 672 × 897 → 400 × 1167 no vídeo. A área cai 16% e 23%,
  e a moldura cresce de 291 para 374 px. **A barra do motor do vídeo** (a de 14/12, 312 px) é o que mais pesa, e ficou como
  estava: compactá-la é trabalho próprio, não parte de mudar a ordem.
- **«Trazendo o arquivo» e o baixar nas recentes** não entraram: a primeira saiu na T1b; o baixar é da T1f.

## 16/12/2026 — O card de Produto enxuto: a descrição atrás do «?» (T1d)

**A decisão:** o card de Produto mostra o nome, as fotos Frente, Costas e Lado e uma linha discreta «Ler a foto · 4 ⚡ ·
modelo ▾». A descrição e o aviso de público ficam atrás de um «?», como o dono pediu em 16/12 («a descrição atrás de um
"?" que aparece ao passar o mouse»). O card caiu de 672 para 315 px de altura.

- **Passar o mouse mostra; o clique edita.** Uma prévia que só aparece no hover não serve para escrever, e a descrição tem
  três portas (digitar, colar, ler). Então o clique abre o campo dentro do próprio card — a regra dos Ajustes da T1c —, e a
  prévia fica do tamanho do card, para nunca ficar embaixo do node vizinho.
- **O aviso de público virou um ponto, não sumiu.** O ponto amarelo está no «?» sempre que há palavra de público no nome
  ou na descrição; as fichas que tiram a palavra estão no campo aberto. O aviso continua sendo rede, não trava.
- **O preço continua no botão, e o saldo embaixo** (R1: o número a comparar antes do clique). O que saiu da vista foi a
  frase fixa de por que o botão está desligado, quando ela não pede nada à pessoa — «nada em branco para preencher», «sem
  foto» — e o que a leitura vai escrever: foram para a dica do botão. Card pronto não carrega uma frase sobre isso para
  sempre. **Sem saldo, catálogo que falhou e leitura perdida continuam escritos**, porque ali a pessoa tem o que fazer.
- **O seletor de modelo ganhou uma forma compacta** (`ModelSelect compact`): fechado mostra o nome e um ▾; a lista que
  abre é o mesmo `<select>` com os mesmos preços. Os outros 9 usos não mudam.
- **Achado na prova:** ao abrir, o enquadrar (`useFrameNode`, o mesmo dos Ajustes da T1c) achava que o card cabia porque
  cabia no painel — mas a barra de abas flutua sobre o canvas e cobria o alto dele. Agora a barra é medida
  (`data-studio-header`) e o card abre abaixo dela; numa página sem a barra, nada muda.
- **0 ⚡:** o portão (`readingGate`), a leitura e a cobrança (`record_product_reading`) não foram tocados. Na prova, nenhum
  fluxo regravado, nenhum lançamento, nenhuma leitura.

## 16/12/2026 — As portas com nome são desenho; o pedido fica igual (T1e)

**A decisão:** os blocos de geração ganham portas com nome e cor — 7 no Gerar Imagem, 3 no Gerar Vídeo —, e a porta é
**desenho**: o fio guardado no fluxo continua o de antes (sem nome, menos o «De costas», que já tinha), e o canvas põe
cada fio na porta do tipo do card que o manda, como a T1b já fazia com o fio que corre. O detalhe está em
[`plano-tiktok-shop.md`](plano-tiktok-shop.md), «T1e · as portas, conferidas no código».

- **Por que desenho, e não fio com nome.** Com o nome da porta no fio, todo o código que pergunta «que fio é este?» (o
  store tem doze lugares que leem `targetHandle`) teria de aprender um nome novo, e os 12 fios que já existem ficariam
  sem porta. Desenhando, o store recebe exatamente a ligação de antes, e a prova é direta: o mesmo canvas, ligado pelos
  dois caminhos, sai igual byte a byte.
- **A numeração pela porta ficou de fora.** O plano admitia que a ordem das referências passasse a sair da porta. Isso
  muda o texto que vai ao modelo em todo bloco que já existe; fica para uma fase própria, com a prova de que só a
  numeração mudou.
- **O mapa do plano mudou em três pontos ao ser conferido no código.** O vídeo ficou com 3 portas, e não 6: o produto
  chega ao Diretor pela imagem de partida, o cenário não tem lugar no pedido de vídeo, e o Movimento é a E6. O card da
  personagem não tem porta: ela entra pelo `@` (ou por Ajustes), e ligá-lo num bloco desenhava um fio que não fazia nada
  — nenhum fluxo tem um. A porta Personagem recebe o Input de Character Sheet. E a ficha do Roteiro ganhou a sua, Cena.
- **Recusa antes do fio.** O card solto na porta que não o recebe não vira fio; o bloco diz onde ele entra («Um Input de
  Produto entra na porta Produto.»). No vídeo, a troca que o store já fazia (a imagem de costas vai para «De costas» onde
  for solta) continua com ele.
- **Saiu um gesto:** clicar no buraquinho do Gerar Imagem abria o seletor de imagem. Com sete buraquinhos, um clique que
  abre sempre o mesmo seletor confundiria; quem faz isso é o «+» de cada porta (e o da faixa, que ficou).
- **A consequência da porta vazia, sem travar:** «Sem personagem: se a cena tiver uma pessoa, o modelo inventa uma.»,
  em tom baixo, porque uma foto de produto sem ninguém é uma imagem que se quer.
- **Achados na prova de tela:** o «+» da Pose nasceu em cima do card de Produto (o lugar livre do store só evita o mesmo
  ponto) — o «+» da porta agora compara retângulos e anda para a esquerda; e os nomes das portas encostavam num card a
  66 px do bloco — ganharam fundo.
- **0 ⚡:** nada foi gerado nem cobrado; os dois fluxos usados na prova terminaram com o mesmo `md5` de antes.

## 16/12/2026 — O Ctrl Z e o botão direito nascem para a barra de atalhos poder dizê-los (T1f)

**A decisão:** a barra de atalhos do rodapé **só lista gesto que existe**. Lida no código, a lista das capturas do dono
tinha dois furos — o canvas não tinha desfazer, e o botão direito não fazia nada —, então a T1f construiu os dois antes
de a barra nomeá-los. O detalhe está em [`plano-tiktok-shop.md`](plano-tiktok-shop.md), «T1f · atalhos e downloads».

- **O que o Ctrl Z desfaz é o canvas** — cards, posições, fios, o que se escreveu nos cards —, nunca a vista, a seleção
  ou o banco. Um gesto é um passo (fechado depois de meio segundo parado), até 50, e trocar de fluxo zera. Dentro de um
  campo de texto, o Ctrl Z é o do campo.
- **Desfazer nunca gasta**, e não por cuidado de quem usa: nenhum lote nem geração sai de dado do fluxo. O lote da
  Máquina vive no próprio bloco e só começa pelo clique (R2). Provado: nenhuma ida à rede durante desfazer e refazer.
- **Desfazer que tira fio conta como fio tirado pela pessoa.** A trava do grafo (04/09) recusa a gravação que perde fio
  sem ninguém mandar; o Ctrl Z é alguém mandando.
- **A contabilidade do bloco fica fora** (`placedResults`, a lista de vídeos que já viraram cartão): desfazê-la faria o
  cartão de um vídeo nascer de novo, e anotá-la não é um passo que alguém queira desfazer.
- **O nome do arquivo baixado segue a regra do dono para todo arquivo** — curto, minúsculas, sem acento, hífen — **e a
  extensão vem do tipo do arquivo.** O «Baixar» do Resultado chamava tudo de `.png`: no banco, 38 vídeos e 7 WebP
  sairiam com a extensão errada.
- **«Espaço + arrastar» não entrou na lista:** no teste de tela, o arrasto sobre um card moveu o card. Gesto não
  confirmado não se anuncia.
- **A porta acesa durante o arrasto (T1e)**, que tinha ficado sem prova ao vivo, foi conferida pelo dono na tela.
- **0 ⚡:** nada gerado nem cobrado; o fluxo usado na prova terminou com o mesmo `md5` de antes.

## 17/12/2026 — O Muse entra para ser testado, com um tamanho só e pela porta direta da fal (T2)

**A dúvida do dono, e a resposta.** Ele ouviu que há muita gente usando o Muse de graça, com convites que rendem mais
crédito, e disse que pago prefere Nano Banana e GPT, «modelos melhores e já mais validados». O crédito de graça é do
aplicativo da Meta, dentro da conta de cada pessoa; pela API (a fal) o Muse é pago — **US$ 0,01 por imagem**, um quinto
do Nano Banana 2 em 1K. Recomendei trocar a T2 pelo GPT Image 2; **o dono decidiu testar o Muse**: *«Vamos implementar o
muse então pra testar.»* O que o teste mede é se a imagem barata serve para criativo de venda.

**O que foi decidido ao ler a fal e o código:**
- **Uma linha no catálogo** (`meta/muse-image`), não duas: a fal tem um endereço só de texto e outro de edição (1 a 10
  imagens); o adaptador escolhe pela presença de referência. Para quem usa é um modelo só.
- **Porta direta, não a fila.** Imagem cabe no pedido (a exceção medida da invariante 1). `sync_mode` faz a imagem voltar
  dentro da resposta e **não ficar no histórico da fal** — uma cópia a menos da imagem do usuário fora de casa.
- **Um tamanho só: o 2K, a 10 ⚡.** O Muse desenha numa resolução fixa (~2,5 MP). Vender 1K ou 4K seria nomear um tamanho
  que não sai; os dois ficam apagados no bloco. O adaptador também recusa outro tamanho **antes** de ir à rede.
- **Uma imagem por chamada**, mesmo a fal aceitando 10: quantidade 1–4 continua sendo N pedidos, cada um cobrado e
  falhando sozinho (invariante 12). **Até 6 referências**, o teto que a tela já conta.
- **Nenhuma função nova de cobrança.** `record_generation` lê o preço do 2K no catálogo; a lista fechada do invariante 5
  não muda.
- **A ordem do dinheiro.** A etapa encosta em provedor pago, então fica **aberta e sem commit** até a primeira imagem do
  dono (regra 8). Para ele poder testar em `localhost`, a linha entrou no banco ligada **antes** do push — e o site
  publicado mostra o Muse **apagado** no grupo da fal nesse intervalo (sem adaptador lá, como o GPT Image 2 hoje), sem
  poder gerar.

**Provado por dentro, 0 ⚡:** 31 provas do adaptador com a rede falsa (o endereço e o corpo certos, a imagem lida embutida
e por endereço, conta travada / recusa / erro traduzidos, **nunca uma segunda chamada**, recusa antes da rede para 1K, 4K,
modelo desconhecido e sem chave), 4 mutantes vermelhos; a migration, 20 de 20 no banco de ensaio (só insere; cobra 10 ⚡
no 2K; recusa 1K e 4K com `GN005` sem lançar; falha de graça; trava dos escritores 12 de 12). Aplicada pelo `db:push`;
conferida depois: 26 modelos, 7 preços, ledger e gerações iguais aos de antes, as linhas antigas com o mesmo hash.

## 17/12/2026 — O Gerar Vídeo fica enxuto, e a proporção deixa de ser a da imagem (T1g)

**O pedido do dono**, depois de usar o bloco: letra pequena demais, o «Baixar» em três lugares, e três coisas ocupando
altura sem precisar — a caixinha do vídeo pronto, o botão «Continuar deste vídeo» e o campo «Dizer algo a mais». E uma
de fundo: *«não faz sentido eu ser obrigado a utilizar o [formato] da imagem»*.

**O que foi decidido.** (1) O tempo e o custo do último vídeo sobem para o cabeçalho; o custo aparece ao pousar o
ponteiro no raio. (2) «Continuar» vira a **saída** do bloco, na borda direita — clique, não fio, porque o que sai dali
já nasce montado. (3) O texto entra **só por card**; o campo antigo continua à vista apenas onde já havia texto, porque
apagá-lo em silêncio mudaria o próximo vídeo de alguém. (4) O motor vira uma barra de botões com menus; modelo e Ajustes
abrem **janelas**. (5) Sob o botão de gerar não há mais resumo, custo nem saldo: o preço está no botão. (6) Ajustes fica
na linha do som.

**Por que janela e menu na camada de cima do navegador.** A queixa era de zoom. Um menu desenhado dentro do bloco
encolhe junto com o canvas; um `<dialog>` na camada de cima é sempre do tamanho da tela. É o mesmo padrão das outras
janelas da casa.

**Por que a proporção livre é um recorte, e por que no servidor.** Seis dos doze modelos (os Kling, e os dois Seedance
2.5 no catálogo) não têm campo de proporção: entregam a da imagem de partida. Para dar a liberdade pedida sem esperar o
fornecedor, quem muda é a imagem — recortada, nunca esticada, com o recorte indo atrás do assunto. É no servidor porque
é lá que a imagem é lida para o pedido, e porque o que foi feito precisa ficar gravado na geração. **A proporção que o
modelo tem continua viajando no pedido, intocada.** Recorte que falha é recusa antes do saldo: mandar a imagem inteira
entregaria outra proporção pelo mesmo preço.

**A invariante 12 muda de texto, com esta entrada como registro:** no Gerar Vídeo, «botão com o preço, custo e saldo»
passa a ser «botão com o preço». O custo continua dito **antes** do clique — no botão, e no menu de cada opção.

**O que NÃO mudou:** o preço, o número de submissões por clique, a cobrança na entrega, e o pedido de quem deixa «Da
imagem» — provado byte a byte nos 12 modelos. **Fica aberto**, pela regra 8, o primeiro vídeo de verdade com a
proporção trocada, que é do dono.

**Uma coisa que a prova pegou em mim:** a régua do primeiro ensaio do recorte estava errada (eu esperava vermelho médio
acima de 100; o assunto inteiro dentro do quadro dá 73). A rodada vermelha ficou guardada, e a régua certa está escrita
ao lado da conta.

## 17/12/2026 — O canvas abre mostrando o fluxo, com teto e piso de zoom (T1h)

**O que o dono viu em produção:** recarregou a página e a tela voltou colada num bloco. A causa era minha, em parte: o
canvas reabria no último zoom salvo, e o último zoom salvo era o da minha prova de tela, em 165%. Mas o defeito era
anterior — um fluxo novo nascia em 100%, onde um bloco de 700 px não cabe, e o enquadrar ia até 200%.

**A regra.** Abrir e recarregar mostram **o fluxo inteiro**, nunca mais perto que **60%**. Fluxo vazio abre em 60%.

**E os fluxos grandes** — a pergunta dele: *«vamos supor que eu tenho 50 blocos»*. Enquadrar tudo viraria miniatura.
Então há um piso: se o todo só coubesse abaixo de **35%**, o canvas abre **onde a pessoa estava**, com o zoom trazido
para a faixa que se lê. O todo continua a um clique, no enquadrar e no minimapa.

**Por que o zoom salvo deixou de mandar.** Ele guardava o último gesto, não uma intenção: quem aproximou para ler um
preço não pediu para reabrir ali. A posição salva só volta a valer quando é a única resposta útil — no fluxo grande.

**As portas com o nome no ponteiro** desfazem parte da T1e, que deixava o nome sempre à vista. Com sete nomes na borda,
o bloco ficava cercado de texto pequeno; a cor já diz o tipo, e o nome aparece quando se vai usar.

**O Gerar Imagem** recebeu o desenho do vídeo pelo mesmo motivo da T1g, e a invariante 12 já registra a mudança.

## 17/12/2026 — O Gerar Imagem perde o «Dizer algo a mais» (T1i)

**Pedido do dono:** a caixa repetia o card de Prompt. Os dois textos já viravam um só pedido (`joinPrompt`), então eram
dois lugares para dizer a mesma coisa. **A condição dele: manter a inteligência do motor** — e ela fica: o que muda é
onde se digita, não o que se compila.

**Por que a caixa não some de todo.** Duas pessoas ainda precisam dela: o bloco regido por uma ficha do Roteiro (o texto
tem dono, e esconder seria esconder a ficha) e o bloco que já tem texto escrito ali (sumir apagaria, na tela, o que vai
no pedido). É a mesma regra do Gerar Vídeo na T1g.

**A personagem** continua no seletor dos Ajustes, que grava a menção no campo do bloco, por trás. Escrever `@luna` no
card de Prompt também funciona: as menções são lidas no texto inteiro.

## 18/12/2026 — O Gerar Imagem sem etiquetas, e um desenho só para escolher modelo (T1j)

**Pedido do dono:** as etiquetas «Provador» e «@luna» repetiam o que o card de Resultado já diz (o `@` e a versão no
cabeçalho, o estilo na linha dele). *«A gente tem que evitar informação repetitiva»* — saíram do bloco.

**A chave das referências na barra do motor, antes de Ajustes**, como o som no Gerar Vídeo. **Desligada, a faixa esconde as
miniaturas** (pedido dele: *«se não tiver, só vai ficar ali o sinalzinho de mais»*). Isto não fere o invariante 12: o
que ele manda manter visível são **os inputs** — os cards e os fios continuam no canvas —, e o pedido continua gravando
`referencias_mudas`. O que garante que ninguém esquece a chave desligada é o «mudo» amarelo no nome dela. **A folha do
`@` continua na faixa com a chave desligada**, porque ela viaja assim mesmo: escondê-la seria a faixa mentindo sobre o
que vai no pedido.

**A explicação das portas** passava por trás do card vizinho porque cada bloco do React Flow é uma camada própria: um
`z-index` dentro dele não sai dele. O conserto é subir **o bloco inteiro** enquanto o ponteiro está na porta
(`:has(...:hover)` em `globals.css`), e não a caixa.

**Escolher modelo tem um desenho só** (decisão do dono: *«tornar esse estilo padrão para o nosso sistema»*): botão com o
valor em uso + janela por fornecedor com o preço. O «Ler a foto» abria o `<select>` do navegador — a lista cinza, no
tamanho do zoom. A janela do Gerar Imagem virou um componente (`model-picker.tsx`) e o card de Produto passou a usá-la. A
forma compacta do `ModelSelect`, que só o card usava, saiu. Máquina e editor da personagem seguem no `<select>` até
serem mexidos.

**No mesmo dia, o Gerar Vídeo também:** a etiqueta «Provador» saiu dele, pelo mesmo motivo (o número de Ajustes já
diz que há um estilo em uso). Sem consumidor, o componente das etiquetas (`TagRow`) e os três textos dele saíram do código.

**E a bússola, no mesmo dia.** Pedido do dono: liberar a tela — a barra de atalhos, o zoom e o minimapa ficavam abertos o
tempo todo. Agora moram atrás de um botão só, no canto de baixo à direita, que abre em fileira **para a esquerda** ao
passar o mouse (ele pediu horizontal, não vertical). Ele falou em engrenagem e deixou trocar; **bússola**, porque o que mora
ali é se mover pelo canvas, não configurar. O minimapa virou uma chave guardada no navegador: aberto, não some quando o
mouse sai, para poder navegar por ele.

**E o fio que corre.** O dono viu no site do React Flow o tracejado que caminha e pediu algo assim, mas «que chega»:
o fio virou degradê (forte na saída, suave na chegada, também pedido dele) e por ele caminha um pulso na cor do que
carrega. O primeiro desenho acendia um anel na bolinha quando o pulso chegava; **saiu no mesmo dia**, «muito chamativo».
Fica a lição de régua: no canvas, movimento é tempero — o que se mexe o tempo todo tem de ser discreto. As bolinhas de
entrada ficaram um pouco transparentes em repouso, e voltam inteiras quando um fio procura onde entrar. A assinatura do
React Flow saiu da tela (a licença MIT permite).

**E onde o card nasce.** O dono pôs um Gerar Imagem no canvas e depois um Input de Produto e um de Imagem: os dois
nasceram **embaixo do bloco**. O pedido: nascer antes do bloco, do lado em que vão ligar, na ordem das portas, e nunca um
sobre o outro — e um botão para arrumar tudo quando o fluxo virar bagunça. Duas escolhas registradas: **o card nasce
solto** (pré-ligar o fio seria decidir pela pessoa, a mesma razão de 13/08 para os blocos nascerem vazios), e **o input
solto prefere o Gerar Imagem** ao Gerar Vídeo, porque o vídeo aceita qualquer imagem como partida e a conta, sem essa
preferência, mandou um Cenário para perto do vídeo na prova. E o Arsenal passou a seguir a ordem do uso: Blocos antes
de Inputs, porque a primeira vontade de quem abre um fluxo é gerar.

## 18/12/2026 — A recusa do baby doll, e a folha que ia duas vezes

O dono testou a Luna com um baby doll vermelho: o Muse e o Nano Banana recusaram, 0 ⚡ cada. Os testes dele separaram a
causa, e o banco confirma: **sem a Luna**, só as fotos e «uma mulher vestindo esta peça, foto de catálogo», o Nano Banana
2 e o Pro **passaram** (50 e 100 ⚡); **com a `@luna`**, sem o estilo Provador e em 1K, o Nano Banana 2 **recusou**. O
peso está no que a personagem leva ao pedido — a folha de biquíni e o corpo descrito —, somado à peça. O Muse é outro
caso: recusa as fotos dessa peça até sem pessoa, e aceita a Luna com o macaquinho (10 ⚡). O dono vai gerar uma folha
nova da Luna com roupa neutra; o traje «compressão esportiva opaca» já existe na ficha.

**Duas decisões.** (1) **Não disfarçar o pedido para passar no filtro do fornecedor** — além da regra deles, é a conta
inteira em risco. (2) **Troca de modelo na recusa: nunca automática, nem oferecida pelo sistema** (proposta minha,
recusada pelo dono): «senão a gente perde o controle […] vai cobrar, depois vai gerar um resultado, e aí eu vou ficar
confuso de qual que foi». Quem troca o modelo é a pessoa, no seletor do bloco.

**E um defeito achado no caminho:** com a `@luna` no prompt e um card de Character Sheet da mesma folha ligado ao bloco,
a folha ia **duas vezes** — como imagem 1 e de novo como imagem 4, com uma segunda frase de identidade. O compilador
agora manda a da menção e registra a cópia em `structure.referencias_repetidas` (o «Ver prompt» diz «Imagem
repetida»). Sem repetição, o pedido é o mesmo de antes, byte a byte (prova: 17 de 17; o mutante sem o filtro, 12 de 17).

## 18/12/2026 — O rosto que ninguém via, a idade que sumia, e o provador do Codex

A Soraia não vestia o baby doll no TKS — Nano Banana e Muse recusaram em todos os formatos —, e o ChatGPT vestia, com o
mesmo produto. O dono pediu a análise ao **Codex** (OpenAI), aprovou o que ele propôs e trouxe a conversa para cá
quando a cota dele acabou no meio do código. O pedido: analisar, ajustar, **«não é para inventar»**; a personagem nasce
de nome, @, gênero e imagem; poucas palavras; «como se a gente estivesse utilizando o próprio modelo diretamente».

**O banco decidiu a leitura.** Das 22 gerações de imagem do dia, as 10 do Nano Banana se separam por uma coisa só:
**as 6 que pediam «match the face» foram recusadas, as 4 que não pediam passaram.** O tamanho não separa nada — 853
caracteres recusou, 2.683 passou. O Codex tinha apontado os 2.857 caracteres como o «erro fatal»; era uma hipótese
razoável, e a tabela a desmente. O que pesa é pedir a um modelo que copie com precisão o rosto de uma pessoa realista
numa foto com uma peça íntima. O Muse recusa esta peça até sem pessoa: é dele.

**Decisões.**

1. **Corrigir as duas contradições do caminho de sempre (P1).** Com a personagem ligada, o estilo não descreve o
   corpo — a ficha responde —, e a frase «The person is an adult» ia junto, porque morava na frase do corpo. Agora ela
   fica (receita `2026-12-18.1`). E o card de Character Sheet passa a seguir a regra que a menção `@` já seguia desde
   15/12: estilo sem rosto, ou foto de costas, pede cabelo, proporções e pele «para as partes da pessoa que estão em
   quadro», nunca o rosto. **Por quê:** as duas contradiziam o que o próprio estilo já tinha decidido. Nenhuma das duas
   disfarça o pedido — a idade é verdade, e o rosto não estava na foto.
2. **O Modo de criação do Codex fica como opção, ao lado do Provador** (Padrão do canvas · Provador virtual comercial ·
   Catálogo sem modelo), sem substituir o estilo. **Por quê:** é o desenho que o dono aprovou; unificar os dois
   provadores é decisão dele, depois de usar os dois.
3. **A personagem por foto vira o padrão do assistente**, e a ficha completa fica a um clique. **Por quê:** as
   palavras do dono. O Codex a tinha deixado atrás da ficha completa.
4. **«Presented in a neutral, professional way» entra na receita do provador comercial.** **Por quê:** são as palavras
   do pedido do dono que passou («apresentação neutra e profissional da roupa») — tirado do que funcionou, não
   inventado.
5. **A entrega se divide pelo que pode gastar.** A P1 é só texto do pedido: provada fora do navegador, vai para
   produção com o ok do dono. O Codex refez a rota que manda a imagem ao provedor pago (`canvas-generate.ts`, ~450
   linhas): pela regra 8, essa parte espera a tela e o clique pago do dono, sem commit até lá.

**O que não fizemos, de propósito.** Nenhuma frase de «personagem fictícia» no caminho de sempre: a pessoa pode subir
a foto de alguém real, e a frase viraria disfarce (o modo comercial diz «virtual» porque a casa só aceita personagem
sintética, e o assistente pede isso). Nenhuma troca automática de modelo (decisão de 18/12). Nenhum corte nas
receitas dos estilos: o tamanho não é a causa, e cortar sem medir é inventar.

**A prova.** 3.960 pedidos montados com o HEAD e com o código novo: 996 idênticos, 2.964 diferentes **só** pelas duas
correções, 0 sem explicação; todo estilo com corpo em cena diz que a pessoa é adulta (3.600 de 3.600), e o card só
pede o rosto com o rosto em cena (880 de 880). O mesmo na P1 sozinha, e quatro mutantes vermelhos. Os testes do
Codex, levados para o `scratchpad`, passam de lá. Detalhe e caminhos em
[`plano-provador-virtual.md`](plano-provador-virtual.md).

**A lição:** um número que não separa os casos não é causa, por mais visível que seja. A tabela das gerações do dia
custou uma consulta e trocou a direção do conserto — de «encurtar o pedido» para «não pedir o rosto que a foto não
mostra».

## 18/12/2026, 22:28 — O provador virtual gera sem nenhuma palavra

O clique pago do dono que fechava a P3 (a rota do provedor tinha mudado — regra 8). Ele não repetiu o teste das 16:52:
desligou o fio do Input de Prompt e deixou só o Produto e a foto da Soraia, no **Provador virtual comercial**, Nano
Banana 2, 2K. **Gerou**, e o veredito é dele: *«até melhor que o primeiro… mostrou mais ali o corpo inteiro dela,
inclusive até os pés»*. No banco: receita `commercial-1`, 765 caracteres, **um** lançamento de −75 ligado à geração,
a imagem no Storage. O mesmo pedido no Muse foi recusado a 0 ⚡, sem lançamento.

**Decisões.** (1) A P2 e a P3 vão para produção juntas, no mesmo commit. (2) O Muse **fica no catálogo**: recusa esta
peça, mas pode servir para outras imagens (palavra do dono) — nenhuma regra nova, nenhuma troca automática. 

**Por que o teste foi esse e não o repetido.** O das 16:52 já provava que o modelo veste a Soraia com um texto longo;
o que faltava provar era o objetivo do dono — *poucas palavras, como usar o modelo direto* — e a resposta é que o
modo faz, sozinho, o trabalho que o texto fazia. A pergunta do dono (*«o que isso muda?»*) é que trocou o clique.

## 18/12/2026, noite — A imagem certa para cada plano, e os visuais já

A Soraia tem 12 folhas e 22 fotos; o passo da foto aceita uma, e a geração usa só a folha completa. O plano da P5
(`plano-provador-virtual.md`, §8) faz a personagem guardar **rosto, corpo de frente e costas** — nas vagas que a
ficha já tinha — e o sistema mandar **uma** imagem por plano: o rosto quando aparece, o corpo quando não, as costas de
costas.

**O ajuste do dono:** *«Os visuais lá, cereja, cobre, rosado, cabelo preso ou solto, eles têm que entrar já.»* O
plano os deixava para depois, como versões. Entraram como um **bloco `visuais` na ficha de cada versão** — nome,
Rosto e Corpo opcional —, escolhido no bloco em «Visual da personagem».

**Por quê, cada escolha:**
- **Uma imagem por plano, não todas:** o guia das folhas pede uma foto individual, e o §2 mostrou que pedir o rosto
  quando ele não aparece é o que se recusa. Juntar rosto e corpo fica para depois, medido (resposta 1 do dono).
- **O visual dentro da versão, não fora:** a menção resolve a versão congelada (invariante 9); um visual fora dela
  mudaria uma geração «reproduzível» sem mudar a versão.
- **Uma migration, mesmo sem coluna nova:** a trava que protege imagem citada por versão salva só lia
  `imagens_canonicas`; uma foto de visual ficaria apagável. A P5a a estende, com trava em `supabase/travas/`.
- **«Visual da personagem», não «Visual»:** o nome «Visual» já é o do tipo de imagem em Ajustes.
- **Fecha com um clique do dono:** a P5b muda a imagem que vai ao fornecedor pago (regra 8, como a P3).

## 19/12/2026, madrugada — P5a: os visuais na ficha, e a trava que os protege

O bloco `visuais` entrou no schema da ficha, e a migration `20261219015150_visuais_congelados` fez a trava das
imagens congeladas ler também esse bloco. Aplicada pelo ritual do `db:push`; 5 de 5 em produção.

**Por que a leitura perdoa:** a regra da ficha é *validar forma, nunca gosto*, e uma versão congelada tem de ler anos
depois. Um visual ilegível fica de fora sozinho — porque, se a ficha inteira falhasse, o `parseSheet` devolveria uma
ficha **vazia**, e uma foto ruim apagaria a personagem da tela.

**Por que a migration confere o gatilho antes de trocar a função:** trocar o corpo de uma função que nenhum gatilho
chama não protege nada, e passaria verde. E a função de produção foi comparada com a do repositório pelo md5 antes —
iguais —, para não sobrescrever um ajuste feito à mão sem saber.

## 19/12/2026 — P5b e P5c: uma imagem por cena, escolhida num lugar só

A `@` deixou de mandar sempre a folha completa: manda a imagem que a cena pede (rosto, corpo, costas, ou a de um
visual), por `identityImageFor`, a mesma função no servidor e na tela.

**Por que a escolha mora no servidor, antes do compilador, e não dentro dele:** o compilador já sabia escrever a frase
certa para cena sem rosto (P1); faltava só trocar **qual** imagem ele recebe. Mexendo antes dele, o texto de todo
pedido com rosto em quadro e sem visual ficou idêntico ao de antes — provado caso a caso —, e o risco ficou do tamanho
da mudança.

**Uma correção do próprio plano:** o §8.3 dizia que a vaga Costas da personagem destravaria «de costas sem foto das
costas». Não destrava, e não deve: aquela trava pede as costas **do produto**; a personagem de costas, de roupa
neutra, não diz como a peça é atrás.

**Fica fora do git até o clique do dono**, pela regra 8: muda a imagem que vai ao fornecedor pago.

## 19/12/2026, madrugada — «Excluir personagem» apaga de verdade

**O que aconteceu:** o dono excluiu a @soraiajully para recomeçar a criação, e o @ continuava «já está em uso». Excluir
só arquivava (`archived_at`), e `entities_handle_unique_per_user` conta as arquivadas. **A decisão dele:** *«se eu
apertar que é para excluir, é excluir literalmente, mesmo se for um personagem que já tenha sido utilizado»*.

**O que sai e o que fica.** A função `delete_character` (migration `20261219030459_excluir_personagem`) confere a
dona e apaga a personagem, a ficha, as versões salvas e os vínculos de imagem e de cliente; o @ fica livre na hora.
Ficam as gerações e as leituras pagas, soltas (`entity_id` nulo), e **o extrato não muda uma linha**. Ficam também os
arquivos, na galeria: uma foto pode estar num card de outro fluxo.

**Por que as gerações não podiam ir junto.** `generations.entity_id` e `extractions.entity_id` eram `ON DELETE
CASCADE`. Apagar a personagem apagaria a geração, e o `generation_id` do ledger (`ON DELETE SET NULL`) viraria um
UPDATE no ledger — que a trava append-only recusa. Viraram `SET NULL`. A forma `extractions_subject_shape` exigia
personagem em toda leitura de personagem; a exigência foi do CHECK (que valeria também para o `SET NULL`) para um
gatilho de INSERT: leitura **nova** sem personagem continua recusada, com o mesmo código (23514).

**Por que a trava das versões abre com duas condições.** A exclusão marca a transação (`tks.excluindo_personagem`),
e as travas de `entity_versions` e `entity_images` só abrem com a marca **e** com a linha da personagem já apagada. A
marca sozinha, posta à mão, não apaga versão de quem ainda existe — é o caso 5 da trava.

**A prova.** `supabase/travas/excluir-personagem.sql`, 17 casos: a porta (sem sessão, outra dona, um produto), a
trava de pé fora da porta, o que sai, o que fica, o extrato, a carteira, o @ livre, a vizinha intacta. No banco de
ensaio, verde, e **vermelha com três mutantes** (a trava das versões de antes, a geração cascateando, a função sem
conferir a dona). Em produção, as cinco travas verdes (71 de 71), e os números de antes iguais aos de depois.
**Uma segunda migration, `…030924`,** fecha o `EXECUTE` do gatilho novo, como a casa faz desde 07/08: o Supabase
publicaria função nova como `/rest/v1/rpc`.

**As arquivadas de antes:** com o ok do dono, as 3 personagens arquivadas antes desta mudança — Natany, Teste
Vinculo D2 e Soraia Jully, nenhuma com versão ou geração — foram apagadas pela mesma `delete_character`, e o
@soraiajully ficou livre. O «Pijama», arquivado em 10/08, é um produto do tempo em que produto era entidade: a função
não o toca, e ele não prende nome de personagem.


## 19/12/2026, madrugada — o GPT Image 2 pela fal, alta e média

**O que aconteceu.** Com a P5 no lugar — uma foto só da Soraia, o corpo do visual Cereja, sem pedir o rosto —, os dois
Nano Banana recusaram **12 de 12** pedidos do provador com o baby doll, de 00:43 a 00:58, de todos os jeitos que o dono
tentou; o Muse também. Todos a 0 ⚡. O mesmo pedido saiu no ChatGPT, onde quem desenha é o GPT Image 2.

**Decisão do dono:** o GPT Image 2 pela fal, **nas qualidades alta e média, em 1K, 2K e 4K**, e o motor pronto para o
caminho direto na OpenAI (8.7).

**Como, e por quê assim:**
- **Uma linha do catálogo por qualidade**, e não uma coluna de qualidade: o preço por tamanho já mora em
  `ai_model_image_prices`, e `record_generation` o lê como lê o do Nano Banana. Uma dimensão nova de preço mexeria
  nas funções do ledger; duas linhas não mexem em nenhuma. As famílias `gpt-image-2` e `gpt-image-2-medium` recebem
  o caminho direto quando ele entrar.
- **O preço pela régua da casa**, sobre a linha da tabela da fal que cobre o tamanho mais pesado de cada faixa — e o
  adaptador nunca desenha mais pixels que ela. A tabela mandada ao dono dizia 45 e 95 ⚡ na média; a conta dá **50 e
  90** — vale a régua.
- **As regras do modelo num arquivo só** (`src/lib/providers/gpt-image.ts`), puro, que o adaptador direto vai usar
  sem copiar.
- **O relógio de 60 para 300 s** na rota do canvas e na página do studio: a fal não diz quanto o GPT demora, e uma
  espera cortada no meio deixa a imagem paga à fal e perdida. Continua sendo imagem dentro do pedido (invariante 1).
- **O filtro de segurança da fal fica no padrão.** Desligar é para quem a fal autoriza, e não é o caso.

**O que fica aberto:** o custo das referências além da primeira, que a fal cobra e não informa — o primeiro clique se
confere no painel, por id; e o caminho direto, que reescreve a linha da OpenAI que já existe e espera o ok do dono.


## 19/12/2026, madrugada — o primeiro uso do GPT Image 2, e a P5 fecha

**O clique do dono, alta 1K 9:16, 01:24–01:39:** 9 cliques, 5 gerados e 4 recusados. Os 5 gerados: 5 lançamentos de
−165, um por geração, 5 arquivos; a carteira de 2.261 foi a 1.436, igual à soma do extrato. As recusas não cobraram.
Dois dos gerados são a P5 sem ajuda nenhuma — `@soraiajully` com o visual Cereja, a foto de corpo como imagem 1, a
versão congelada —, e isso fecha a P5d.

**O custo de verdade.** Pelo saldo da fal que o dono leu (3,95 → 3,82 → 3,70 → 3,58), cada imagem gerada custou US$ 0,12
a 0,13; o custo real gravado é US$ 0,219 (121 centavos), a linha 1024×1024 da tabela, porque a faixa 1K foi precificada
pelo seu tamanho mais pesado. **O preço fica:** uma medida só, num tamanho só, não basta para baixar — e baixar é decisão
do dono.

**O texto da recusa.** A fal devolve 422 *«The content could not be processed»* quando o moderador da OpenAI recusa o
prompt. A porta da fal gravava toda recusa como *«declined to animate this»*, texto do tempo em que ela só servia vídeo;
passou a *«declined this request»*. É texto interno: a tela traduz pelo tipo do erro, não pela frase.

**O que o dono achou e fica por medir:** trocar «o produto pelas costas» por «o vestido de costas» fez o mesmo pedido
passar. Dois casos não fazem regra; se repetir, o pedido do provador passa a dizer o nome da peça.

## 19/12/2026 — P6 do provador em homologação local

O dono aprovou o [plano](plano-provador-p6.md) e reservou para si os testes pagos. A selfie frontal fixa da P5 proibia os reflexos extras que a cena de duas vistas exigia. A direção agora usa os lados marcados no mesmo Produto e a descrição já disponível. O reflexo é uma instrução de foto, sem garantia de fidelidade para o vídeo. Sem mudança de catálogo, saldo, esquema ou filtros. Resultados anteriores são referência de comparação. Ainda não há medição de aceitação da nova receita.

## 19/12/2026 — P6.1 aprovada, implementação local

O dono confirmou geração com nome manual e geração após leitura na P6. Para o provador, a P6.1 revisa a decisão 9.2 da frente Produto. Nome e descrição complementares passam juntos, uma vez por grupo. Contrato v3 para novas leituras de produto, com atributos observáveis da primeira foto e orientação sobre o lado visível. A v2 medida continua documentada. Revisão de termos opcional. Sem mudança no banco, nos preços ou na direção de espelhos. [Provas e limites](plano-produto-p61.md).

## 19/12/2026 — P6.2 · selfie frontal e segundo espelho opcional

O dono relatou geração concluída após a leitura v3 em card limpo e um vídeo de 4 s no Veo 3.1 Lite sem áudio. A foto de costas descreve a peça, mas exibir o reflexo exige escolha. A receita commercial-3 separa essa intenção das referências. O modelo pode divergir em celular, pés ou outros detalhes. A câmera fixa permite preparar vistas independentes no Canvas atual. O [plano](plano-provador-p62.md) distingue vídeo já existente, futuras vistas derivadas, biblioteca do Arsenal, E6 e publicação.

## 19/12/2026 — P6.3 · reaproveitar a frente

A selfie simples aprovada vira referência da vista traseira. O botão prepara o bloco sem gerar. O servidor lê os dados da geração sob RLS e devolve só os dados necessários. Um Produto por par, conferência de fotos e lados, versão da menção explícita e quantidade inicial 1. O vídeo usa a entrada De costas já disponível conforme o modelo. [Plano e provas](plano-provador-p63.md).

## 19/12/2026 — Conferir o par antes do vídeo
O teste da P6.3 confirmou a entrega traseira. Na captura, a partida parecia vir de outra geração. [P6.4](plano-video-p64.md) compara os IDs e oferece reconexão manual. Sem alteração no envio ou no preço do vídeo.

## 19/12/2026 — P6.5 · ações do provador

Decisão local para a [P6.5](plano-video-p65.md). Seleção explícita em Ajustes para preservar fluxos antigos e evitar duas direções simultâneas. Automática com texto respeita o movimento escrito. Costas e Giro completo exigem referência traseira aceita pelo modelo. Vídeo de movimento fica para E6. Primeira versão local sem novos envios pagos.


## 19/12/2026 · E6 · Movimento

O dono optou pelo teto do Kling com orientação pelo vídeo, 30 s. O trecho vira um modelo privado antes da geração, com ficha editável para reaproveitar a apresentação. A análise de gancho por IA fica separada e requer orçamento próprio. Fios de costas e ações manuais permanecem no grafo e ficam inativos durante a cópia. O preço usa a duração conferida no servidor.

## 19/12/2026 · Ativação do Kling Motion Control

Modelo habilitado por solicitação do dono. Catálogo verificado pelo pooler do projeto, somente leitura, pois o MCP não estava disponível. A prévia desenha os quadros em canvas proporcional e mostra o intervalo escolhido. Teste de 360 × 640 no Chrome com quadros diferentes. Pagamento reservado ao dono.

### 19/12/2026 · Prévia de vídeo incompatível

Quando o navegador só reconhece o áudio, o card tenta converter o vídeo localmente em MP4 H.264 com FFmpeg WebAssembly em worker (limite de entrada para a conversão de 256 MB). O arquivo original permanece no navegador. O botão de confirmação só aparece com duração válida. Chrome com vídeo sintético de 8,4 s passou de 0 × 0 para 360 × 640 e manteve a duração. Sem chamada à fal.

### E6 · Correção do 422 · 19/12/2026

A fila aceitou a submissão e o resultado detalhado da fal informou Video URL is invalid. Falha sem débito. O servidor agora envia em video_url uma URL HTTPS assinada por uma hora de uma cópia privada por geração, fora do prefixo editável. A conclusão tenta remover a cópia em sucesso ou falha. Resíduos ficam sujeitos à varredura geral. A referência da biblioteca permanece. Teste sintético via Range retornou 206 video/mp4, amostra removida. Falta validação paga pelo dono.

### 19/12/2026 · Saldo insuficiente no Gerar Vídeo

O cabeçalho identifica saldo insuficiente mesmo antes da confirmação do movimento. O aviso exibe saldo disponível, custo, diferença e link para o extrato em outra aba. Carteira de teste conciliada manualmente pelo critério de preços de vídeo. A estimativa não acompanha alterações futuras de saldo na fal.

### 19/12/2026 · Comparação e recorte no Resultado de vídeo

O Resultado usa a geração anterior do mesmo fluxo e oferece o trecho de movimento como alternativa. Dois vídeos por vez permitem conferir o gesto e a continuidade. O recorte exporta uma cópia local para preservar o histórico e os fios. O olhar para o telefone é opcional para evitar inserir uma selfie em outros tipos de cena.

### 22/12/2026 · O bloco Gerar Vídeo tem ponto de saída, e ele não se puxa à mão

Na T1g o conector saiu porque «nada consome vídeo», mas os Resultados se penduram nele: os fios eram salvos e nunca desenhados. O ponto voltou só para desenhar o fio, atrás do botão «Continuar», sem aceitar ligação manual — a razão original continua valendo.

### 22/12/2026 · Copiar movimento deixa de ser de um modelo só

O dono apontou que o mercado copia movimento com vários modelos, e a pesquisa confirmou: o limite era nosso. A rota única virou lista fechada, com o formato de cada pedido no adaptador. O que muda preço ou resultado vai sempre escrito no pedido, nunca no padrão do fornecedor. A caixa de confirmação saiu: o preço no botão é a autorização, e o servidor recusa se ele mudou. O Wan Motion é cobrado por quadro, então o preço conta 30 quadros por segundo e o servidor recusa trecho mais denso. Ver [plano](plano-modelos-movimento.md).

## 24/12/2026 · Consolidação da documentação

O [guia de geração](guia-de-geracao.md) reúne a operação de imagem, provador, vídeo e movimento. O [estado](ESTADO.md) resume as provas e separa as [pendências anteriores](pendencias-do-projeto.md). A fonte do mapa registra a quarta porta, seis rotas e a conferência autenticada do comparador. A revisão tomou `b99636f` como base e executou 67 testes locais. Jorge reservou para outra etapa a avaliação da qualidade e a conferência da cobrança real dos cinco modelos novos. Sem submissão paga ou mudança de preço.

## 24/12/2026 · O desenvolvimento passa a ser feito por uma equipe de agentes no Maestri

Pedido do dono: usar o Maestri para trabalhar com vários agentes, com o ecossistema Claude na engenharia e o Codex na inteligência visual e audiovisual, um Maestro regendo e o chat do aplicativo do Claude coordenando por fora. Aprovado no mesmo dia («Aprovo tudo»): sete cadeiras, cinco fixas (Maestro, Alicerce, Vitrine, Iris, Claquete) e duas sob demanda (Lupa, Curador), começando por um piloto de três. Ver [plano](plano-maestri.md).

Três escolhas que parecem estranhas e têm motivo. **Uma mão só no git, no `db:push` e nos docs de fechamento (Alicerce):** o `master` é produção e a regra 8 pede o ok do dono antes de cada commit; com várias mãos, ninguém saberia de quem é o commit que foi ao ar. **Código em paralelo só em andares:** este repositório tem arquivos únicos que tudo toca (os textos da interface, os tipos do banco, o ESTADO), e dois escritores no térreo se atropelam. **Nenhum agente do canvas abre o TKS logado nem gera nada pago:** a verificação de tela continua no chat do aplicativo, com a regra do bastão, e o clique que gasta continua do dono — um portal do Maestri logado no TKS quebraria a invariante (f) da seção «Navegador».

Os papéis moram em `docs/maestri/papeis/` e apontam para o `CLAUDE.md` em vez de copiá-lo: é a mesma razão do `AGENTS.md` — cópia de regra diverge em silêncio. Achado do estudo que fica registrado: o comando `maestri` só responde de dentro de um terminal do Maestri, então a montagem é um roteiro ([`maestri/montagem.md`](maestri/montagem.md)) que um terminal de lá executa. Sem dinheiro: o pior caso desta frente é 0 ⚡.

## 24/12/2026 · Time completo, revisão em dupla, portão de blindagem e a primeira fatia (TikTok)

Pedido do dono, no mesmo dia do piloto: o time inteiro de pé, e **toda tarefa implementada lida por um agente do Codex e por um do Claude, que debatem entre si se ela foi feita da melhor forma** — a diretriz dele: *o melhor resultado, da forma mais avançada, com o menor código possível*. Por isso a equipe passa de sete para **oito cadeiras**: entra **Prumo**, o revisor Claude, par de Lupa ([`plano-maestri.md`](plano-maestri.md) §2 e §4). Lupa e o Curador deixam de ser «sob demanda»: ficam de pé, e terminal parado não gasta.

**Por que dois pareceres escritos em separado antes do debate:** dois revisores que leem o parecer um do outro primeiro viram um só. O valor da dupla é serem dois olhares; o debate vem depois, direto entre eles, e o que sai é um veredito único em `achados`.

**Quem valida o quê.** O visual (tela, imagem, vídeo) é do Codex — Iris ou Claquete —, com a supervisão de Prumo. O teste que dá para simular é do chat do aplicativo, no navegador, em `localhost:5599`. O teste real — o que gasta, publica ou pede a conta dele — é do dono. **A blindagem de segurança é do chat do aplicativo**, com o checklist do cofre (`Conhecimento/Segurança/blindagem.md`), lido nesta data: o TKS se classifica em **N3 + N-IA** (login, carteira, vários clientes, integrações, IA), e a fatia que toca dinheiro, identidade, segredo, integração externa ou superfície pública não fecha sem o parecer. Não é regra nova de restrição: é a seção «Segurança» do `CLAUDE.md` ganhando um revisor e uma régua.

**A primeira fatia de verdade é a T4a do [plano do TikTok](plano-tiktok-shop.md):** ligar a conta e publicar no ambiente de teste do TikTok for Developers, que é o que destrava o vídeo de demonstração e a revisão do app. O detalhe vai para `docs/plano-tiktok-contas.md`, escrito pela equipe e levado ao dono antes do primeiro código (regra 9). Lacuna anotada: o checklist do cofre não tem um bloco para «o TKS como cliente de login de terceiros» (`state`, PKCE, endereço de retorno exato, escopo mínimo, renovação e revogação de token); a blindagem da T4a confere esses pontos, e levar o bloco ao cofre é do Curador, com o ok do dono.

## 24/12/2026 · Só uma mão no banco, o token no lugar mais seguro, e a equipe que sabe pausar

Quatro decisões do dono sobre o que a montagem da equipe deixou aberto.

**Só Alicerce escreve no banco, por trava.** Os quatro terminais Claude nasciam com o Supabase ligado. Ao fechar isso apareceu um buraco maior: **as proibições do `.claude/settings.json` do repositório não valiam nos terminais do Maestri**, porque eles abrem em `.maestri/roles/<id>`. Medido com o mesmo comando inofensivo: negado na raiz, aceito na pasta de Alicerce. O `scripts/maestri-travas.mjs` copia as proibições para cada papel e desliga o Supabase em todos os outros. É a lição de sempre desta casa: regra escrita não é trava ([`plano-maestri.md`](plano-maestri.md) §5.1).

**O token das contas do TikTok fica «no lugar mais seguro que pudermos»**, nas palavras do dono, que citou o Supabase e uma variável de ambiente. O plano da T4a comparou os dois caminhos e o mais seguro usa ambos: **o token cifrado no banco, a chave na variável de ambiente da Vercel**. Com o Vault, uma consulta de administrador mostra o token aberto, e agentes de IA rodam SQL neste projeto; com a chave fora, o banco sozinho não abre nada. Substitui a recomendação do §6, item 4, do [plano do TikTok](plano-tiktok-shop.md).

**O checklist de blindagem do cofre** ganhou o bloco «Login em serviço de terceiros» (v1.2, N3-30 a N3-41), escrito pelo chat do aplicativo a pedido do dono.

**Pausar e retomar.** O limite de uso é da conta, e o chat do aplicativo divide o mesmo com os terminais Claude. O dono vigia e diz «PAUSAR» ao Maestro antes do fim; cada agente anota onde parou, e «RETOMAR» segue dali (§5.2).

## 24/12/2026 · T4a aprovada: publicar no TikTok começa pela entrega do vídeo

O dono aprovou o [plano](plano-tiktok-contas.md) e as oito decisões do §10, como recomendado. O que elas mudam no que já estava escrito: publica-se **direto**, sem rascunho; «Publicar» é um **botão no vídeo pronto** que abre uma janela, e não um bloco no canvas, como dizia a T4; desligar a conta **apaga o histórico de posts dela** na hora; e um post que o TikTok não confirmou **fica bloqueado naquela conta**, porque liberar à mão pode publicar em dobro. O primeiro login de verdade é no site no ar, só para a conta dona: o TikTok não volta para um endereço local.

**Por que a primeira fase não tem nada de TikTok.** O TikTok busca o vídeo num endereço do nosso domínio, sem redirecionamento, e o arquivo mora no Supabase. Se a Vercel não conseguir entregar o arquivo por esse endereço, nada do resto serve. É barato de provar sozinho, então vem antes.

**Dois riscos aceitos por escrito.** O TikTok pode recusar o app, porque não aceita ferramenta feita para as contas da própria equipe; e o prazo de 30 dias para apagar dados é controle manual do dono enquanto só a conta dele usa. Abrir a função a outra pessoa sem o prazo automático e o webhook é proibido (blindagem).

**Achado que vale para o banco inteiro:** tabela e função novas em `public` nascem abertas a `anon` e `authenticated`; só o RLS segura. A `platform_owners` está assim hoje. A migration da C1b fecha as quatro tabelas novas e ela.

## 24/12/2026 · A entrega de vídeo mora no `next.config.ts`, e a prova só fala com a produção

A regra da `/midia` ia para o `vercel.json` e foi para o `next.config.ts`, com os cabeçalhos do site: ali a ordem é documentada (a última regra vence, e a `sandbox` depende disso) e quase tudo se testa sem publicar (os cabeçalhos sobre o arquivo e o cache, só no ar). No `vercel.json` ficou só o cache desligado, o único lugar onde a Vercel o documenta. **A prova (`scripts/provar-entrega.mts`) assina arquivo privado, e por isso só aceita o endereço exato da produção:** a dupla achou que um domínio digitado errado receberia o acesso.

## 24/12/2026 · O cofre das contas do TikTok: quatro tabelas que nascem fechadas

A C1b da T4a. O dono autorizou, e a migration `20261224161205` foi aplicada e provada em produção no mesmo dia, inclusive reservar e desligar ao mesmo tempo, com duas conexões. O que não é óbvio no código:

- **A conta e os tokens entram por uma função só.** Se o sistema caísse entre duas gravações, sobraria no TikTok uma autorização que não saberíamos revogar.
- **As funções não usam `security definer`**, ao contrário das que cobram. Só o servidor as chama; sem ele, uma função aberta por engano continua sem gravar nada.
- **Religar com permissão a menos não troca o token bom.** A ligação que havia fica como estava.
- **O «apagar até» conta da última conferência boa com o TikTok**, e não do clique em Desligar: o acesso pode ter sido cortado lá antes, sem sabermos.
- **O vídeo de um post é só um número, sem chave estrangeira.** A dupla divergiu, e o Maestro decidiu pelo menor código: apagar e recriar o vídeo com o mesmo número não libera uma segunda publicação.
- **Nasce para vários usuários**, por decisão do dono no mesmo dia: o TKS vai abrir como SaaS. A trava liga a mesma conta do TikTok a duas pessoas e prova que uma não lê nem muda nada da outra.

## 24/12/2026 · O TKS vai abrir como SaaS, e ninguém de fora entra antes do portão

O dono decidiu que o TKS vai atender outras pessoas e pediu proteção máxima antes disso. O plano é o [`plano-blindagem-saas.md`](plano-blindagem-saas.md), aprovado por ele no mesmo dia.

- **Não existe cadastro solto.** A pessoa assina, paga no checkout, e só com o pagamento confirmado o servidor cria a conta. O cadastro do serviço de login foi desligado pelo dono e fica desligado.
- **Uma pessoa, uma conta.** Os «Clientes» continuam sendo pastas de trabalho de quem é dono da conta. Equipe dentro de uma conta muda o modelo e fica para outro plano.
- **Tabela, função, rota e arquivo novos já nascem para vários usuários**, com prova de que A não lê nem altera o que é de B.
- **Falha ainda aberta não entra no repositório**, que é público: nem em documento, nem em commit, nem em issue. Só se cita depois de corrigida.
- **Assinatura e checkout ganham plano próprio**, antes do portão.

## 24/12/2026 · Ligar e desligar o TikTok: na dúvida, o sistema avisa e não revoga

A C2 da T4a. Provada contra um TikTok de mentira, na tela em localhost e no banco de produção, onde a migration `20261224181204` entrou antes do código, porque o código chama as funções novas. A ligação na Vercel e com o TikTok de verdade só se prova na C4, com as chaves. O que não é óbvio no código:

- **A volta do login nunca revoga sozinha.** Saber que ninguém mais tem aquela conta e revogar são dois passos, e outra pessoa poderia ligá-la no meio e perdê-la. Quando o TikTok pode ter autorizado e nada ficou gravado aqui, a tela pede à pessoa que confira a lista e, se a conta não estiver lá, ligue de novo ou retire o acesso no TikTok.
- **Religar exige, na própria gravação, que a conta ainda exista.** Sem isso, um login começado antes do Desligar traria de volta uma conta apagada. Daí a migration `20261224181204`, que troca a função em vez de editar a que já está aplicada.
- **Marcar «precisa entrar de novo» e soltar a trava de renovação são uma gravação só.** Em duas, uma queda no meio deixaria a conta livre com um token ruim.
- **Só a resposta vazia do TikTok confirma a revogação**, porque é a única que a página dele descreve. Qualquer outra mantém a conta em desligamento, e nada é apagado.
- **Desligar tem limite próprio.** Dividindo a conta com o Ligar, dez tentativas de entrar travariam a saída por uma hora.
- **A regra 1 de Segurança do `CLAUDE.md` ganhou a exceção dos tokens de conta social**, junto com a frase verdadeira na `/seguranca`: cifrados no banco, com a chave fora dele.

**Fica aberto para o SaaS:** se duas pessoas ligarem a mesma conta do TikTok, o Desligar de uma pode cortar o acesso da outra.

## 25/12/2026 · Na tela inicial, o usado por último vem primeiro

Pedido do dono. Até aqui os cartões vinham na ordem em que nasceram, e o que ele mais usa ficava no fim. A ordem passa a ser a da «última atividade», a mesma data que o cartão já escreve: o maior entre criar, gerar e salvar o canvas. Abrir um cartão sem mexer em nada não é, por si só, atividade. O `sort_order` do banco ficou, e só desempata.

## 25/12/2026 · «Cliente» vira «Projeto», e a conta do TikTok passa a ser da pessoa

O dono aprovou o desenho das telas, do projeto novo ao post agendado. O detalhe está no [`plano-tiktok-contas.md`](plano-tiktok-contas.md) §13.

- **«Projeto» no lugar de «Cliente», só na tela.** Desfaz a escolha de 10/12, feita quando só o dono usava o sistema: para quem assinar, «cliente» confunde. O banco já dizia `projects`.
- **A conta é da pessoa, e o projeto escolhe qual usa.** A C1b prendeu a conta a um Cliente só. Quem tivesse uma conta e três projetos seria barrado no segundo. Com 0 contas ligadas, a troca não converte dado de ninguém.
- **Por isso as contas ganham uma porta fora do projeto.** Sem ela, excluir o último projeto deixaria viva uma autorização que a pessoa não teria onde desligar.
- **Agendar e produto não aparecem na janela antes de funcionar.** Um produto na tela que não vai no post enganaria quem publica.

## 25/12/2026 · Três textos da galeria que já estavam errados, corrigidos com o nome «Projeto»

A dupla os achou ao reler os textos da P1. Nenhum mexe em lógica.

- **O selo «cliente excluído» virou «sem projeto».** Uma imagem enviada nasce sem projeto e recebia o mesmo selo: a pessoa lia que tinha perdido algo que nunca existiu. O selo não distingue os dois casos, e a frase nova é verdadeira nos dois.
- **«Para sempre» saiu de dois avisos de galeria vazia.** Excluir a conta apaga as imagens, e a política de privacidade diz isso.

Ficou para a P2: com a lista vazia, a tela inicial ainda diz «Os usados por último aparecem primeiro.». É uma linha, na tela que a P2 já vai abrir.

## 25/12/2026 · O produto da loja se escolhe ao publicar, não no card de Produto

O dono corrigiu o desenho aprovado no mesmo dia. A primeira versão punha o produto da loja dentro do card de Produto, e ele chegava à janela Publicar pelo fio.

- **São duas coisas.** O card guarda uma foto de qualquer lugar, até uma captura colada, e serve para gerar. O produto da loja é um item da vitrine da conta, e só importa no post.
- **O card fica como está.** Pedir a loja ali obrigaria a pensar em venda antes de haver vídeo.
- **O mesmo vídeo pode ir a contas diferentes**, e a vitrine depende da conta. Por isso a escolha vem depois dela, na janela, e é opcional.

Não muda a P1, a P2 nem a C3: o produto no post é da T6.

## 25/12/2026 · A conta do TikTok é da pessoa, e o banco mudou antes do código

A P2 da T4a. A migration `20261225172724` entrou no banco de produção em 25/12, às 16:07, uma vez, com o ok do dono: 28 tabelas, a estrutura igual à do ensaio e nenhum dado mudado. Lá, com `ROLLBACK`, a trava das contas deu 44 de 44 e a dos escritores do ledger, 12 de 12. Com duas conexões de verdade, 7 de 7, e a pessoa de teste apagada sem sobra. O que não é óbvio no código:

- **A escolha tem tabela própria, com o ambiente na chave.** O dev usa o banco de produção. Assim, um teste não troca a conta de verdade de um projeto, e o banco recusa conta de outra pessoa sem depender do código.
- **«Ligar» dentro do canvas já escolhe a conta, só se o projeto não tem uma.** «Ligar de novo» e o login pelas outras telas não gravam escolha.
- **Falhar ao escolher não desfaz o login.** A autorização já existe no TikTok; dizer que falhou levaria a pessoa a ligar de novo à toa. A lista mostra a conta sem o projeto.
- **Em «Novo projeto», conta recusada vira aviso dentro do projeto já criado**, nunca um segundo projeto.
- **Reservar um post não exige mais que vídeo e conta sejam do mesmo projeto**, só da mesma pessoa. A janela da C3 mostra a conta de destino.
- **A migration não sai mais da pasta.** Se o código precisar voltar, volta só `src/`: sem o arquivo, todo `db:push` passaria a falhar. Os tipos gerados voltam junto com o código, porque o código antigo não compila com os novos.
- **Até a versão nova estar confirmada no ar, as chaves do TikTok não entram na Vercel.** O código antigo pediria uma coluna que saiu.

**A tela, no mesmo dia, em localhost:** com o banco de verdade e um TikTok de mentira, 17 de 17 passos e 0 defeito, do ligar ao desligar. Foi também a primeira vez que a posse do projeto e do fluxo, lida numa consulta só, passou pela API de verdade do Supabase: ligar pelo canvas voltou ao mesmo projeto e fluxo. Os quatro projetos de teste saíram por id, e o banco ficou igual ao de antes. O que segue sem prova está no §13 do [plano](plano-tiktok-contas.md).

## 25/12/2026 · Duas lições da tela «Novo projeto» para as próximas provas

- **O foco se confere na tela, ou com um `showModal()` imitado por inteiro.** O `autoFocus` foca o campo ao montar; depois o `showModal()` leva o foco ao primeiro botão, o «×». Quem começava a digitar fechava a janela no primeiro espaço. A prova em memória não via, porque o navegador de mentira não movia o foco. Agora move, e a janela foca o campo depois de aberta.
- **Mutante que não se aplica é inválido, e não conta como acusado.** Dois mutantes não se aplicavam mais ao código, e a contagem dizia 46 de 46 quando os válidos eram 44. A prova passa a acusar o mutante que não muda nada.

«Nova personagem» tem o mesmo defeito de foco, confirmado em localhost. O conserto é à parte, e está na lista de ajustes do [`ESTADO`](ESTADO.md).

**A trava do navegador**, que fica fora do repositório, recusava às vezes chamadas quase juntas (EPERM do Windows); com o ok do dono, agora tenta de novo por até cerca de 1 s: em cópia, 22 de 150 barradas antes e 0 de 150 depois, e outro projeto continua barrado.

## 26/12/2026 · Publicar no TikTok, só como privado: o que não é óbvio no código

A C3 da T4a. Sem migration, 0 ⚡. O desenho está no [`plano-tiktok-contas.md`](plano-tiktok-contas.md) §6.5; aqui, o porquê.

- **Um bilhete cifrado no lugar do nome do arquivo.** O plano prendia a prévia ao vídeo pelo caminho da cópia. O bilhete leva a duração medida e a validade, e só abre na mesma sessão; e o número do vídeo deixa de vir do navegador.
- **O bilhete serve a um envio só, com marca própria.** O índice do banco impede repetir o vídeo na mesma conta, mas a reserva sozinha não barra o mesmo bilhete em duas contas, nem depois de desligar e religar.
- **A marca dura 2 horas, e o bilhete, 1.** Com o mesmo prazo, um pedido demorado chegaria à marca já vencida.
- **«Conferir o envio» disputa a mesma marca do clique.** Só assim «não saiu» é verdade: quem ganha torna o outro impossível. Na dúvida, a resposta é incerta, e a janela não oferece outro envio.
- **O vídeo é medido ao abrir, não no clique.** Ninguém altera a cópia depois de feita, e quem abre já sabe se o vídeo serve antes de escrever a legenda.
- **Só «Somente eu», escrito no formato do pedido.** A constante «app auditado», que o plano previa, saiu: uma chave que liga o público não deve existir antes de o público ser permitido.
- **Motivo desconhecido do TikTok trava.** Só o que a página dele manda corrigir ou tentar de novo libera outro clique.
- **Só um envio em `sending` há menos de 2 minutos impede desligar;** `processing` e `unknown` não impedem. Segurar a saída por causa de um vídeo seria pior, e as duas confirmações avisam que ele pode falhar ou aparecer.
- **As cópias não têm registro no banco.** O número do envio é o nome do arquivo, e a limpeza do que sobra é pela idade: mais de 4 horas. O TikTok tem até 1 hora para buscar, e uma regra que olhasse o envio em curso poderia apagar o arquivo de outra aba.

**Suposições, até o dono responder:** «Trocar» vale só para aquele vídeo, e a legenda abre vazia. A sugestão sem IA, prevista no plano, saiu porque podia citar o produto errado.

**Para o SaaS:** o espaço das cópias, o limite de aberturas e a retomada depois de recarregar se reabrem antes de post público ou de outra pessoa usar (§8 do plano).

**A tela, em localhost:** em 26/12, 19 de 19 passos, contra um TikTok de mentira, que recebeu 8 pedidos e aceitou 5. A prova em memória não pega o que é de olhar: só a tela mostrou que o aviso de uma recusa ficava fora da vista. O resultado está no §9 do plano.

## 26/12/2026 · O primeiro login de verdade no TikTok parou num cabeçalho

O dono autorizou o aplicativo, o TikTok o devolveu ao TKS, e a troca do código foi recusada: `invalid_request`, «malformed». A janela disse a verdade («Não deu para confirmar se a conta foi ligada»), e nada foi salvo.

- **A causa:** quando o corpo é um `URLSearchParams`, o `fetch` escreve sozinho `application/x-www-form-urlencoded;charset=UTF-8`. O TikTok só aceita o tipo sem o `charset`. Medido no endereço de verdade, com valores inventados: trocar, renovar e revogar recusam o primeiro e leem o segundo; consultar a conta e o andamento, em JSON, aceitam os dois.
- **Por que as provas não viram:** o TikTok de mentira lia o corpo sem olhar o cabeçalho. Ele imitava o que a página oficial diz, e ela diz o tipo certo, mas não que o `charset` é recusado. Agora recusa como o de verdade: o código de antes cai, e o consertado passa.
- **A lição:** imitação feita da documentação prova o nosso lado, não o deles. Antes do primeiro uso real de um provedor, mandar a ele o formato exato do nosso pedido, com valores inventados, custa um minuto e acha isto.

## 26/12/2026 · O vídeo que nasce do texto: um bloco só

No projeto bíblico, o dono ligou só um Input de Prompt e o bloco recusou. O modelo aceita; o limite era nosso. O desenho está no [`plano-video-texto.md`](plano-video-texto.md); aqui, o porquê.

*Substituída em 27/12: o dono preferiu módulos, e o vídeo só com texto vai para um bloco próprio.*

- **Um bloco, não dois.** Com «Gerar Vídeo» e «Gerar Vídeo de Produto», a pessoa teria de adivinhar qual usar. O que está ligado já diz.
- **A rota de texto mora no adaptador, não no catálogo.** O preço por segundo é igual nas duas rotas, nos onze modelos (lido na fal em 26/12). Uma segunda linha por modelo dobraria o menu e o preço a manter. A tabela é escrita rota a rota, nunca deduzida do nome.
- **Fio de imagem vazio espera, não vira texto.** O mesmo clique geraria outra coisa, pelo mesmo preço.
- **Sem imagem, estilo e ação ficam em pausa.** As receitas descrevem uma imagem de partida. O servidor recusa quem mandar assim mesmo.
- **As aspas saem antes da tradução e voltam iguais.** Pedir ao tradutor que não mexa não é garantia; a marca é. Se ela some, repete ou muda, o pedido para antes do saldo. Vale também com imagem: é a única diferença no pedido de quem já usava o bloco.

**A preocupação do dono:** não prejudicar o que foi feito para produto e TikTok Shop. Medido contra o código de `aac856a`: 96 pedidos com imagem, estilo, provador e costas saem iguais, byte a byte.

## 26/12/2026 · A janela de publicar, depois do primeiro uso real

O dono publicou o primeiro vídeo e pediu «um visual mais bonito para essa animação», um check verde no cartão, e disse o que não entendeu. O desenho foi aprovado no mesmo dia e está no §14 do [`plano-tiktok-contas.md`](plano-tiktok-contas.md); aqui, o porquê.

- **Três etapas, sem porcentagem.** O TikTok diz só o estado, não quanto falta. Uma barra que enche sozinha seria inventada.
- **O cartão pergunta sozinho, com prazo.** A regra era consultar só com a janela aberta; com ela, o check verde não chegaria a quem fecha a janela. O prazo de 1 hora evita um cartão antigo perguntando para sempre.
- **«Abrir no TikTok» leva ao perfil.** De um vídeo privado, o TikTok não devolve o endereço.
- **A conta some depois do envio, e volta por «Publicar em outra conta».** Ali não há mais o que trocar; e o mesmo vídeo não vai duas vezes para a mesma conta.
- **A escolha de quem vê continua à mão, mesmo com uma opção só possível.** É exigência do TikTok; o que mudou foi dizer o motivo ao lado do campo.

## 26/12/2026 · O login, parte 1: o que não é óbvio no código

A primeira parte da B1 da [blindagem](plano-blindagem-saas.md). 0 ⚡, nenhuma dependência nova, uma tabela e uma função.

- **O limite conta o endereço, e o e-mail naquele endereço.** Contar só o e-mail deixaria qualquer um, de qualquer lugar, trancar a dona para fora.
- **O endereço conta primeiro, e para ali quando recusa.** Na ordem contrária, um endereço barrado ainda gravaria uma linha por e-mail inventado.
- **O banco guarda um código, nunca o e-mail nem o endereço.** O segredo é a chave que o servidor já precisa ter para gravar ali: nenhuma variável nova, e trocá-la só zera os contadores.
- **Sem resposta do contador, não entra; sem resposta da consulta de senha vazada, entra.** O primeiro é a trava; a segunda é um serviço de fora, e o cadastro não pode depender dele. Por isso a migration vai antes do código.
- **O endereço vem do cabeçalho da Vercel, não do `x-forwarded-for`.** O Next preenche o segundo sozinho quando ele falta, e todos cairiam no mesmo contador sem aviso. Em desenvolvimento, fora da Vercel, vale um endereço fixo.
- **Entrar não exige 12 caracteres.** A regra é da senha nova; aplicá-la a quem já tem conta trancaria a dona.
- **No cadastro, um erro 500 mostra o mesmo cartão de sempre.** A biblioteca do Supabase chama de «rede» todo erro de 500 a 530, e uma falha ao entregar o e-mail é um deles. Só a prova com a biblioteca de verdade mostrou isso.
- **O link do e-mail e a volta do login não leem o endereço do pedido:** os destinos são fixos.

## 27/12/2026 · Os módulos do Arsenal, aprovados

O dono aprovou o desenho feito com a equipe inteira, com dois ajustes. O que vale está no [`plano-modulos.md`](plano-modulos.md); aqui, o porquê.

- **Os nomes dizem o que a pessoa quer fazer:** «Mostrar um produto», «Criar um clipe» e «Contar uma história». «Produto» repetiria o Input, e «Vídeo longo» promete duração, não intenção.
- **Personagens continua no alto.** A equipe tinha descido o grupo para os sete Inputs caberem sem rolar. O dono devolveu: criar ou inserir a personagem é o começo do fluxo. Rolar até um Input custa menos do que procurar o primeiro passo.
- **Sem «Ver exemplos» e sem escolha de tipo.** Cada pessoa escreve do seu jeito, e o texto já diz se é bicho, boneco ou paisagem. No lugar virá uma biblioteca de prompts, para imagens, movimentos e vídeos: mapeada, sem data, e sem botão até existir.
- **Um bloco novo, não um Gerar Vídeo que se adapta.** O bloco de produto deu certo e vende; mexer nele para servir a outro uso põe em risco o que já funciona. O código do vídeo só com texto saiu dele no mesmo dia, e os nove arquivos voltaram a ser, byte a byte, os do ar.
- **A fala entre aspas sem tradução fica só no bloco novo.** No Produto e na Máquina mudaria o pedido de quem já usa.

## 27/12/2026 · O «+» cria em branco, e as abas aparecem no celular

A fase 1 do [`plano-modulos.md`](plano-modulos.md). O dono achou que perguntar «em branco ou Storyboard» não fazia sentido: o fluxo
nasce livre, e o que entra nele vem do Arsenal.

- **As abas do celular entraram junto.** Elas tinham largura 0, e o «+» também não aparecia. Mostrar só o «+» levaria a pessoa a um
  canvas vazio, sem caminho de volta: pareceria trabalho perdido.
- **As abas saem da frente quando o Arsenal abre; o estado do salvamento, não.** Uma falha ao salvar não pode sumir da tela.
- **O segundo clique de um toque duplo é ignorado pelo próprio clique, não só pelo pedido no ar.** O primeiro pode já ter aberto o
  fluxo novo, e aí nada mais estaria «criando». Pelo mesmo motivo, esse segundo clique não abre o renomear da aba que nasceu.
- **Sem resposta, a tela manda conferir antes de repetir.** O fluxo pode ter sido gravado, e a resposta, perdida. «Tente de novo»
  criaria um segundo.
- **Um endereço antigo com `modelo=storyboard` abre o fluxo normal.** O par pronto continua no Arsenal, em «Fluxo de Storyboard».

## 28/12/2026 · O Arsenal em grupos, e um painel no celular

A fase 2 do [`plano-modulos.md`](plano-modulos.md). O desenho já estava aprovado; aqui, o que se decidiu ao construir.

- **«Criar um clipe» não aparece até existir.** Um atalho sem bloco seria uma promessa vazia.
- **No celular, um painel de baixo, e não o trilho.** O trilho abre com o ponteiro perto, e o dedo não tem ponteiro. O painel fecha antes
  de cada ação, para nada abrir escondido atrás dele.
- **Um «×» no lugar da barrinha de arrastar.** A barrinha promete um gesto que o painel não tem.
- **Os títulos nunca empurram os ícones.** Ao abrir o trilho, nada sobe nem desce: quem já mirou um ícone acerta nele.
- **As linhas foram apertadas para os 7 Inputs voltarem a caber em 900 px.** Foi o que pagou Personagens no alto. Nenhuma ficou com menos
  de 44 px, o tamanho de um dedo.
- **Saiu o aviso de que não há personagem no projeto.** «Nova personagem» e «Adicionar existente», logo ali, já dizem o que fazer.

## 28/12/2026 · O salvamento avisa quando a internet cai

Defeito antigo, achado no teste da fase 2 dos módulos. Sem resposta do servidor, a chamada estourava, ninguém apanhava o erro, e a tela
ficava em «Salvando…». Quem mexesse durante a queda ficava em «Alterações não salvas», sem ninguém tentar de novo.

- **A queda é a mesma falha que o banco já podia devolver.** Mesmo aviso e mesmo botão; nenhum texto novo.
- **A sessão vencida continua sendo do Next.** O erro que leva ao login passa direto; apanhá-lo mostraria uma falha no lugar do login.
- **Trocar de fluxo com a falha na tela tenta salvar mais uma vez.** A internet pode ter voltado. Com «outra aba» ou vínculos ausentes,
  não tenta: gravaria por cima.
- **A tela não tenta sozinha quando a internet volta.** Salva na mudança seguinte, no botão ou ao trocar de fluxo.
- **Quando o servidor salva e só a resposta se perde**, «Tentar de novo» diz que o fluxo mudou em outra aba e pede para recarregar. O que
  foi salvo está lá; o que se mexeu depois da queda, não. Já era assim, e fica anotado.

## 28/12/2026 · O Arsenal rola, e por isso respira

Pedido do dono, vendo a fase 2 no ar: o fundo que acende no ponteiro aparecia incompleto, duas frases terminavam em reticências e as linhas
divisórias encostavam nos títulos. Era o preço de apertar as linhas para os 7 Inputs caberem em 900 px.

- **Caber sem rolar deixou de ser meta.** «Ele foi feito para ter scroll ali dentro». Isto substitui o aperto da entrada do Arsenal em grupos.
- **Toda frase aparece inteira**, quebrando a linha. Nenhum atalho termina em reticências.
- **A folga em volta é da linha, e não de quem a guarda.** O fundo sobra 6 px em volta do ícone e do texto, também com a barra de rolagem
  à vista. Na linha da personagem, acende a linha toda.
- **Cada grupo tem 8 px antes do traço e 9 px ou mais depois.** Aberto ou fechado, os ícones continuam no mesmo lugar.

## 28/12/2026 · Preço de fornecedor muda sem avisar

A fal subiu o Kling 4.5 Preview entre 14 e 26/12, e o botão seguiu com o preço velho. Ninguém foi cobrado: o modelo nunca tinha sido usado.

- **O preço é corrigido por migration**, e não direto no banco: assim a pasta continua contando o preço certo.
- **A troca só acontece sem vídeo na fila.** A cobrança relê o preço no fim, e quem estivesse gerando pagaria diferente do botão.
- **Nenhum reajuste automático.** A equipe propõe reler as fichas toda segunda-feira e trazer a diferença ao dono.

## 28/12/2026 · Trinta dias, com ou sem confirmação

Decisão do dono. Quando o TikTok não confirma que a conta foi desligada, os dados dela saem em até 30 dias depois do pedido, o mesmo prazo
das lojas. Antes, a página dizia que ficavam guardados até a confirmação, sem prazo. Enquanto só ele usa, o controle é dele, toda semana;
abrir a outra pessoa exige o prazo automático. Na janela de publicar, ficou como estava: «Trocar» vale só para aquele vídeo, e a legenda
começa vazia.

## 28/12/2026 · O bloco novo se chama «Criar um vídeo»

Decisão do dono. «Criar um clipe», o nome do desenho, lembrava clipe musical. A equipe recomendou «Criar uma cena» e avisou que «Criar um
vídeo» fica parecido com «Gerar Vídeo», o bloco de produto; ele escolheu o mais direto. Quem separa os dois é o grupo do Arsenal, o ícone e a
frase de baixo. O nome interno (`clip-generator`) não muda: trocá-lo mexeria nos fluxos salvos.

## 28/12/2026 · O que a leitura do Codex mudou no «Criar um vídeo», antes de ir ao ar

Lupa, Iris e Claquete leram o bloco inteiro depois de ele ter passado na dupla e na blindagem. Nada disso chegou ao site.

- **A espera do número do clique ia de um dia para o outro.** A marca do servidor vale 24 horas; a tela guardava a hora do primeiro «pode já ter
  saído» sem prazo. Com a aba aberta até o dia seguinte, um número podia ser solto com um envio ainda no caminho. Agora o toque leva a espera
  consigo, e só o toque mais novo conserva a conta. A primeira correção proposta pela blindagem falhava com toques sobrepostos; o Maestro viu, e uma
  busca nova confirmou. Lição: a busca tem de incluir o relógio, a recarga **e** a sobreposição.
- **`auto_fix` falso no Veo sem imagem.** Nessa rota o padrão da fal é ligado, e ela pode reescrever o pedido, inclusive a fala.
- **Proporção pelos dados, não por nome de modelo.** O Veo só entrega 9:16 e 16:9; o bloco oferecia outras, e a imagem seria recortada duas vezes.
- **A foto pesada é diminuída, não recusada.** A casa já fazia isso no Movimento; passou a valer para o limite de cada modelo.
- **`hdr` ficou fora do pedido.** O padrão da fal já é falso, e mandar o campo daria o mesmo pedido. Se o padrão mudar, a conferência de preços pega.
- **A frase do Arsenal ficou a que o dono aprovou:** «Descreva a cena ou anime uma imagem.»

## 28/12/2026 · A folha de storyboard entra como referência, num pedido só

O dono viu a discussão da voz (narrador a 140 ⚡ contra personagem a 705 ⚡) e disse que não era isso: quer usar o bloco como usaria o Kling ou o Seedance
direto, com uma folha de storyboard, fala e trilha, para qualquer conteúdo.

- **O defeito estava no papel da imagem, não na voz.** O bloco só sabe usar a imagem como primeiro quadro. A rota de referência aceita a folha, a personagem, o
  produto e o cenário, com o som do próprio modelo.
- **O pedido direto e curto é do «Criar um vídeo»; o longo com continuidade é da Máquina de Storyboard.** Divisão do dono, no mesmo dia.
- **Lição:** a equipe comparou preços de peças antes de reler o que o dono faz nas plataformas. A pergunta de partida é «o que ele faria lá?».

## 28/12/2026 · Os três Veo oferecem só os formatos que entregam

No Gerar Vídeo, um 1:1 no Veo fazia a casa recortar a imagem e o modelo recortar de novo. Agora o menu mostra só o que ele entrega, e o servidor recusa o resto antes
de traduzir, enviar ou cobrar. É a terceira exceção do dono à regra de não mexer no bloco de produto.

## 28/12/2026 · A folha larga ganha margem, em vez de recusa

O Kling pede imagem entre 2:5 e 5:2. A primeira versão recusava a folha fora disso, e a blindagem aceitou, por achar que só uma fila de seis quadros em pé
cairia ali. Prumo mostrou o caso comum: seis cenas em 3 por 2, com quadros deitados, dão 2,67. O modelo que abre recusaria uma folha normal.

- **Margem branca até 2,48, só na imagem de consulta e só no Kling.** A imagem dentro do limite sai byte a byte.
- **A imagem de partida continua recusada fora do limite.** Ela é o primeiro quadro, e a margem apareceria no vídeo.
- **Lição:** antes de aceitar uma recusa, medir com o formato que as pessoas usam, e não com o exemplo que veio na pergunta.

## 28/12/2026 · A escolha da pessoa não cai sozinha

Quem marcava «Storyboard» e depois ligava um Movimento perdia a marca sem aviso, e a folha sairia como primeira cena num vídeo pago. Lupa achou; a dupla e a
blindagem já tinham aprovado a versão com o defeito dentro.

- **O papel salvo ficou separado da disponibilidade.** Se o que foi escolhido não pode sair, nada sai: o botão apaga e diz o que fazer.
- **As setas e as notas da folha viraram direção de cena.** O pedido manda segui-las, sem mostrá-las nem lê-las em voz alta. Os guias não garantem que o
  modelo as entenda.
- **Lição:** um estado que depende de outro cartão tem de ser provado nas duas ordens de ligar, e não só no caminho feliz.

## 28/12/2026 · O número de imagens é o do modelo, e não quatro

A equipe tinha desenhado até quatro imagens no «Criar um vídeo», uma por papel. O dono viu a ideia e perguntou por que quatro, se há modelo que aceita muito mais.

- **O limite passa a ser o do modelo escolhido.** Na fal, em 28/12: 10 no Kling 4.0, no 4.0 Flash e no Seedance 2.5 Flash; 30 no Seedance 2.5; 9 no Kling 4.5 Preview e no Seedance 2.0.
- **As fotos vão dentro do pedido, para o balde continuar privado.** Só acima de 13 MB somados elas vão por endereço assinado de 1 hora, como o trecho do Movimento já vai.
  Sem prova: um pedido entre 3,5 e 17,4 MB pela fila do vídeo, e o endereço assinado acima disso.
- **O gesto é duplicar o Input de Imagem e ligar.** Nada de bloco só para muitas imagens, e o papel de cada uma é opcional.
- **Imagem ligada é imagem usada.** Se o modelo aceita menos, o botão apaga e diz por quê, para ninguém pagar por um vídeo sem o produto.
- **O número da imagem é do card e não muda** quando outra sai. Sem isso, «imagem 3» no texto passaria a ser outra foto num vídeo pago. A tela mostra quais imagens o texto cita, para a pessoa ver antes do clique o que o sistema entendeu.
- **Achado na revisão:** o Input de Imagem aceita 400 letras de instrução, e o bloco enviava só 300, sem avisar. Agora vai inteira.
- **Lição:** um limite nosso precisa dizer de onde vem. Este vinha do número de papéis, e não de quem gera o vídeo.

## 28/12/2026 · O teto da rota não sobe sozinho

Com várias imagens e texto longo, preparar o pedido leva mais tempo, e a rota de vídeo precisava de mais que 60 s. A tela solta o número do clique depois de 120 s, e essa
conta só valia porque a rota acabava antes. Subir só a rota abriria a porta para o mesmo clique virar dois vídeos pagos.

- **O prazo fica no servidor.** Ele desiste se passar de 90 s antes de gravar a linha, ou se ela só for confirmada depois de 120 s. Aumentar a espera na tela não
  protegeria uma aba antiga, que continua com o código de antes.
- **As duas conferências são necessárias.** Só com a primeira, a busca de ordens achou 672 casos ruins em 607 mil; com as duas, nenhum.
- **O limite de texto é de quem junta imagens:** 20.000 letras, no lugar de um teto único de 2.500, que era do Kling 2.1 e dos dois Kling 3.0. Subir só o número não bastava: a
  resposta da tradução também tinha teto, e o pedido longo seria recusado sempre. Agora ela vai em partes.
- **Produto e Cenário entram como referência, também sozinhos.** É o que se espera de quem liga um produto para aparecer na cena, e não para abrir o vídeo com a foto dele.
- **Lição:** duas constantes que dependem uma da outra precisam de uma prova que leia as duas. O comentário avisava, e mesmo assim a proposta de subir uma só passou pela
  primeira leitura.

## 29/12/2026 · O site deixa de criar conta

O TKS vai ser por assinatura, então o «Criar conta» levava a um cadastro que já estava fechado, e o avaliador do TikTok ia esbarrar nele. O dono mandou tirar; o que
vier depois será «assinar», com o checkout.

- **Saiu da tela e do servidor.** Um pedido montado à mão com `mode=signup` cai em entrar e gasta tentativa, com 0 pedidos de cadastro ao Supabase.
- **A frase da senha errada ficou menor:** «E-mail ou senha não conferem.» O resto falava do link de confirmação de conta nova.
- **A consulta de senha vazada saiu junto**, porque só o cadastro usava. Volta do histórico quando existir a tela de senha nova. A Privacidade deixou de citar as duas coisas.
- **`/auth/callback` ficou:** nada no site leva a ele, mas atende link que o Supabase mande.

## 29/12/2026 · O TikTok também recebe rascunho

O suporte do TikTok respondeu que a permissão `video.upload` vem sempre com a Content Posting API e tem de aparecer funcionando no vídeo de demonstração; dizer no
texto que não é usada não basta. Isso derruba a decisão 2 do plano (só publicar direto), e o dono aprovou construir o rascunho ([plano, §16](plano-tiktok-contas.md)).

- **O estado novo não entrou na lista de estados.** O código anterior recusa o que não conhece, e um rascunho gravado impediria voltar atrás. Ficou numa coluna à parte.
- **Religar pode perder a permissão de rascunho, e só ela.** Muda uma regra que era de propósito; publicar e o básico continuam sem poder se perder.
- **Lição:** uma permissão que vem de brinde também precisa de tela. A pergunta ao suporte, feita três dias antes, custou menos que uma recusa.

## 29/12/2026 — No celular, os fluxos descem para a linha de baixo

O dono testou no aparelho e achou a faixa de abas mal colocada, solta abaixo do cabeçalho, e a bússola que abria e não fechava mais. Decisão dele: os fluxos vão para baixo, entre o Arsenal e a bússola, num botão só que abre a lista para cima, com o «+» ao lado; e a bússola passa a abrir na vertical.

- **Um botão, e não abas lado a lado:** entre o Arsenal e a bússola cabe um nome. Com a lista, um fluxo ou dez ocupam o mesmo lugar.
- **A bússola não fechava porque o toque finge ser mouse:** o navegador simula o ponteiro entrando e nunca simula a saída. Agora só o mouse de verdade abre ao passar.
- **Um lápis para renomear, só no celular:** dois toques não são um gesto que se descubra.

## 29/12/2026 — O TKS saiu da fase de testes, e a página inicial diz isso

A página inicial dizia «O estúdio está em fase de testes», e as regras de revisão do TikTok recusam aplicativo em teste. A página aparece no começo do vídeo de demonstração. O dono decidiu que o TKS já saiu dos testes, e a frase virou «O acesso ao estúdio é por convite. Quem já tem conta entra com e-mail e senha.»

- **Os Termos (itens 1 e 7) e o Sobre mudaram logo depois,** com o ok do dono: a frase tinha ficado lá e apareceu na primeira gravação. Frase que muda numa página se procura no site inteiro.
- **O convite fica escrito, porque é verdade.** O risco de o TikTok ler o TKS como ferramenta de uso próprio continua, e o texto do pedido não o esconde.
- **O vídeo é só do site no computador.** As regras não pedem versão de celular; o celular entra apenas para mostrar o rascunho chegando ao aplicativo do TikTok.

## 29/12/2026 — O pedido de avaliação foi enviado ao TikTok

O dono clicou, e o portal mostra *In review*. O que foi enviado está no [plano, §15](plano-tiktok-contas.md).

- **O pedido só diz o que é verdade no dia, e não cita número de usuários.** «Beta» ficou de fora: cairia na mesma regra que recusa aplicativo em teste. Se perguntarem, o acesso é por convite.
- **Legendas em inglês no vídeo.** A tela é em português, e o avaliador pode não ler.
- **O arquivo enviado tem 6 MB,** e não 13, porque a ferramenta que anexa pelo navegador para em 10 MB.

## 29/12/2026 — As gerações passam na frente do login, e a Máquina ganha uma trava

Enquanto o TikTok avalia, o dono quer «todo o fluxo de gerações, com todos os modelos prontos de ponta a ponta». O resto da B1 espera, e fecha antes de abrir o TKS a outras pessoas.

- **A Máquina vai escolher modelo, qualidade e som** (fase A1 do [catálogo aberto](plano-catalogo-aberto.md)). O dono autorizou construir e testar sem gastar; publicar pede outro ok. A escolha e o preço ficam presos no clique, e o servidor recusa preço diferente do autorizado.
- **Os botões de vídeo da Máquina esperam a conferência do endereço de retorno.** Um segundo toque durante a conferência não faz nada. Vale para «Animar» e «Reanimar», com 13 de 13 gestos no componente de verdade, e as simulações do teto, da mira e da cadeia verdes.
- **Trava de botão, sozinha, não basta:** `disabled` só vale depois que a tela redesenha. A trava que conta é a que muda na hora.

## 29/12/2026 — A Máquina confere o saldo ao refazer, e não repete cena em andamento

- **O «Reanimar» compara o saldo com o total**, como o «Animar» já fazia. Se não cobre, apaga e diz quantos Sparks faltam.
- **Uma cena, um vídeo em andamento.** Antes de gravar o pedido, o servidor procura vídeo da mesma cena na fila ou gerando, e recusa se achar. A pergunta mora no servidor porque recarregar a página apaga a memória da tela.
- **A obra de modelo, qualidade e som na Máquina espera.** O desenho está pronto, e o dono pediu para segurar: ele tem algo a dizer antes.

## 29/12/2026 — A emenda refeita junto espera o vídeo novo

Ao refazer uma cena e a emenda dela no mesmo clique, a emenda podia partir do último quadro do vídeo antigo, e nascia desatualizada. **O lote agora guarda quais clipes está trocando, e nenhuma emenda parte de um deles.** A pergunta deixou de depender do instante em que o banco mostra a cena de cima «gerando».

## 29/12/2026 — O TikTok aprovou o app

Aprovado horas depois do envio. A aprovação libera o login e as permissões; **o post público ainda pede a auditoria**, um pedido à parte. O dono trocou as chaves do Sandbox pelas de produção e mandou pedir a auditoria no mesmo dia, sem esperar o teste do rascunho, porque a resposta leva de 2 a 4 semanas. O rascunho continua sendo o teste que falta: ele responde se dá para publicar como público pelo aplicativo enquanto a auditoria não sai.

## 29/12/2026 — Os produtos da loja: testar a autorização antes de escrever código

O dono pôs o foco no TikTok e na loja, e deixou a Máquina de Storyboard esperando. A releitura do Partner Center mostrou que buscar produtos e postar vídeo com produto valem para o Brasil na categoria do nosso app, e que a busca do afiliado ordena por mais vendidos. Com isso, a loja de vendedor e o segundo app deixam de ser o caminho da T5.

Sobrou uma dúvida que a documentação não resolve: o guia de autorização do criador não cita o Brasil. Por isso a ordem é ligar os acessos, publicar o app personalizado e abrir o link com a conta de afiliado do dono, antes de qualquer código. Os dois primeiros passos foram feitos no mesmo dia, com o ok dele: oito acessos de criador, entre eles os de promoção em live, que ele pediu; os de vendedor ficaram de fora.

**O Brasil passou, no mesmo dia:** uma conta de afiliado do dono autorizou o app. O código da T5 ganhou [plano próprio](plano-tiktok-produtos.md).

**A foto do anúncio vai para a geração** (decisão do dono, no mesmo dia). O plano propunha usar só a foto da pessoa; ele descartou, porque o afiliado não tem
o produto. A política de dados dos parceiros, em vigor desde 20/12, permite IA generativa com condições, e os termos do vendedor no Brasil licenciam as fotos aos
criadores que divulgam o produto. As condições e as fontes estão no §2 do plano. Isso muda a resposta de 16/12 (dado de loja não vai a fornecedor de IA) só para
a foto e os dados do produto escolhido.

**Sem etapa nova na tela por regra de terceiro** (decisão do dono, à noite). O plano trazia três condições: um aceite ao ligar a conta, um aviso ao TikTok
antes de entrar no ar e a conferência dos modelos da fal um por um. Ele tirou as três: *«Nosso objetivo é vender»*, e as regras do TikTok e das lojas se
cumprem do jeito mais simples. Ficou o básico, que não custa clique: uma frase na Privacidade e nos Termos, o aviso de IA que já sai marcado, a origem da
foto guardada no card e o apagar ao desligar. Se o TikTok notificar, o plano muda ali. Com isso ele liberou o desenho da tela (P0), com a régua de poucos
cliques; o que ele pediu para a tela está no §3 do plano.

E a cobrança dele, que vira hábito: o que uma pesquisa descobre vai para o plano na mesma tarefa, com data e fonte.

## 29/12/2026 — A tela de Produtos: janela no meio, e uma sonda antes da obra

A equipe desenhou a P0 e o dono viu seis telas. **Ele escolheu a janela no meio** (cinco produtos por linha, o mesmo desenho no celular) e liberou a
construção, para fazer e testar, sem ir ao ar.

**O bloco «Criar um vídeo» não nasce ligado ao produto.** A equipe propunha ligá-lo ao escolher o produto, num modelo que aceita a foto. Ele corrigiu:
o caminho dele é Produto → Gerar Imagem (a influencer com o produto) → vídeo a partir dessa imagem, e nem todo modelo de vídeo aceita produto. O bloco
fica limpo, com todos os modelos à escolha, como já é hoje.

**Antes da P1, uma sonda.** A primeira parte da obra punha mais de mil linhas e uma migration na frente da única pergunta que decide o resto: a busca
devolve produtos do Brasil para a conta dele? Um script descartável responde em minutos, sem banco e sem publicar, com ele digitando a chave e o
segredo. Se a resposta for vazia, a P1 espera a conta com a afiliação completa, e ninguém escreveu código à toa. Em paralelo, a equipe faz o que não
depende do TikTok: colar e soltar a foto no card de Produto.

**O link de afiliado ficou de fora.** Ele aprovou ligar o acesso, mas o painel não o oferece à categoria do nosso app. Detalhe e fonte no §1 do
[plano](plano-tiktok-produtos.md).

**E a emenda das duas autorizações espera a auditoria:** ligar a conta de afiliado é um toque à parte, para não mexer na jornada que o TikTok está
avaliando.

## 30/12/2026 — A busca do TikTok Shop devolve produtos do Brasil

O dono rodou a sonda com a conta de afiliado dele e a resposta foi sim: 80 de 80 produtos do Brasil, em reais, a vitrine dele lida inteira e o link do
aplicativo resolvido até o produto. Com isso a P1 começa, em cópia. A conta com afiliação completa deixou de ser condição para a busca; continua sendo
para postar vídeo com produto.

A sonda também corrigiu o desenho antes de ele virar código: o total de resultados não é contagem, a ordem padrão abre com produtos de teste do TikTok,
o limite de chamadas chega rápido e o preço promocional não vem na busca. A tabela está no §8 do [plano](plano-tiktok-produtos.md).

## 30/12/2026 — O acesso da conta de afiliado também mora no banco, cifrado

A regra 1 de Segurança abria uma exceção só, para a conta que publica (24/12). O dono a estendeu à conta de afiliado do TikTok Shop, numa tabela própria,
`affiliate_account_tokens`, com as mesmas condições: cifra feita pelo nosso servidor, chave fora do banco e nada para a pessoa logada.

**Por quê:** a autorização dura 7 dias. Sem guardar o acesso, a pessoa teria de autorizar de novo a cada vez. **Por que não na mesma tabela:** são dois
apps e duas autorizações, e o caminho de publicar está em auditoria no TikTok; ele não pode enxergar uma conta da loja.

## 30/12/2026 — A janela de produtos abre nos mais vendidos, e a foto escolhida vai inteira para o card

Três ordens na primeira versão: mais vendidos, maior comissão em reais e menor preço. A ordem pela taxa de comissão ficou de fora porque, na sonda, foi a que trouxe anúncios com cara de teste. Avaliação do produto e da loja não existe na busca do TikTok; os favoritos entram depois, guardados por nós.

«Usar produto» entrou junto da busca, no mínimo: uma lista que só mostra não ajuda a vender. A foto do anúncio é copiada para a galeria da pessoa, como se ela a tivesse enviado, e o mesmo produto usado de novo reaproveita a cópia. A chamada que leva segredo no endereço não usa `fetch`, porque a hospedagem registra essas chamadas por padrão. Os detalhes estão no [plano dos produtos, §9](plano-tiktok-produtos.md).

**O teste do registro, no mesmo dia.** Um projeto separado na Vercel, só com valores inventados, chamou um servidor de exemplo das duas formas. O segredo e o código que saem no endereço não aparecem em nenhum registro que o plano gratuito mostra. O servidor e o caminho aparecem nas duas: trocar o `fetch` não esconde a chamada, então nada sensível pode ir no caminho.

## 30/12/2026 — Colar a foto dentro do card de Produto

O Ctrl+V sempre criava um card de Imagem solto, e o dono quis colar direto no produto, que tem Frente, Costas, Lado e outras fotos. O ponteiro escolhe o lugar, segurar Ctrl mostra antes onde a foto vai cair, e marcar o lado é opcional. Nada disso acrescenta um clique a quem só quer colar.

O destino é decidido no instante do gesto e conferido de novo quando o arquivo chega, porque o card pode ter mudado no caminho. O que não cabe é cortado antes de subir. As regras estão em [`nodes-geracao.md`](nodes-geracao.md) §3.1.

## 30/12/2026 — A Vercel gratuita guarda 10 GB, e cada publicação gasta uns 100 MB

O dono recebeu o aviso de 75%. O painel mostrou 7,84 GB só do TKS, de perto de 0,1 GB em 10/12. A causa é a quantidade de publicações: 112 commits em vinte dias, 36 deles só de documento, e cada publicação guarda uma cópia do site por 30 dias. Os 100 MB são estimativa: 13 commits em 29/12 somaram 1,3 GB. Pela [regra da Vercel](https://vercel.com/docs/deployment-storage), lida em 30/12/2026, passar de 10 GB apaga na hora as versões antigas e pode travar novas publicações; o texto não fala em cobrança nem em tirar o site do ar. As três últimas versões ficam sempre ([exceções](https://vercel.com/docs/deployment-retention)), então o botão de voltar continua servindo.

Ele não vai assinar o plano pago agora. Desde já, um envio por entrega, com os documentos junto do código. No mesmo dia ele autorizou as outras duas medidas.

- **Versões por 7 dias em vez de 30:** ligado em 30/12 no projeto, nos quatro tipos de versão, e conferido depois de recarregar o painel.
- **Não montar o site quando só documento muda:** o `ignoreCommand` do `vercel.json`, publicado junto da P1. Só pula quando tudo o que mudou desde a última versão pronta é `.md`; na dúvida, monta. O `docs/mapa/mapa.json` conta como código, porque a tela do Mapa o importa, e o botão de refazer a mesma versão continua montando.

O projeto do teste do registro foi apagado no mesmo dia, depois de medir também o acesso que vai no cabeçalho: ele não aparece no registro.

## 30/12/2026 — A P1 dos produtos fecha, com um defeito que a loja de mentira não mostrava

O dono ligou a conta de afiliado pelo site, buscou, usou um produto num card e abriu o anúncio. Com a conferência do banco, dos registros e da tela, a P1 fecha
([plano dos produtos, §10](plano-tiktok-produtos.md)).

**Sem palavra na busca, só «Mais vendidos» funciona.** O TikTok recusa «Maior comissão» e devolve produtos de teste dele em «Menor preço». A sonda da manhã já tinha visto
produtos de teste, na ordem pela taxa, e a leitura foi curta: a taxa saiu da janela, e as outras duas entraram sem ser testadas do mesmo jeito. O que separa o bom do ruim parece
ser a palavra, não a ordem. O conserto é o primeiro de amanhã: o dono pediu para não abrir tarefa nova hoje, e a ordem em que a janela abre funciona.

**A autorização do TikTok não se repete.** Quem já deu o acesso só vê o botão de tirar. O caminho de volta é tirar, fechar e ligar de novo, e o TKS ainda não diz isso.

## 30/12/2026 — O mapa dizia que faltava o que já existia

O dono lembrou que o mapa estava desatualizado. As 76 peças foram relidas contra o código e o banco, e 24 mudaram. O mapa pedia o primeiro vídeo pago com som, que saiu em 26/12, e a
primeira imagem do Muse, que saiu em 18/12. Dizia «na fila» da publicação e da blindagem, que já têm parte no ar. E trocava o Google com a Anthropic: o roteiro é do Gemini, e a
tradução, do Claude. Entrou uma jornada nova, do produto do TikTok ao rascunho.

**Por que ninguém viu:** o `mapa:conferir` prova que o que o mapa cita existe. Ele não sabe se a situação de uma peça ainda é a de hoje, e a peça nova entrava no mapa sem que as
vizinhas fossem relidas. **A lição:** ao fechar uma fase, reler as peças que ela toca, e não só acrescentar a nova.

A mesma releitura fechou três pontos antigos dos planos: os vídeos com som medem 720 × 1280, com áudio estéreo; a peça vestida na personagem veio com o Provador, em 18 e 19/12; e a data
dos textos legais passou de 29 para 30/12, o dia em que eles mudaram.
