# Montagem da equipe no Maestri

Roteiro para um agente executar **de dentro de um terminal do Maestri** (o comando `maestri` só responde ali).
O plano, com o porquê de cada escolha, é [`../plano-maestri.md`](../plano-maestri.md). Tudo aqui custa 0 ⚡.

**Antes de começar, três condições, feitas na tela do Maestri** *(feitas em 24/12/2026)*:

1. existe o espaço de trabalho **«Creator TKS Labs»**, apontando para
   `D:\Z - Meus Projetos DevIA\Creator TKS Labs\creatortkslabs`;
2. nele há um terminal chamado **«Maestro»**, com o comando `claude --model opus --effort high`;
3. o **modo Maestro** está ligado nesse terminal (a chave «Maestro» da janela «Novo Terminal»).

A frase que dispara tudo, dita a esse terminal: **«Leia `docs/maestri/montagem.md` e execute as Partes A e B.»**

O terminal nasce sem papel, porque o papel ainda não está registrado no Maestri: **antes de qualquer comando, leia
`docs/maestri/papeis/maestro.md` e trabalhe por ele.**

**Regras para quem executa:**

- **Nunca chute opção de comando.** Antes de usar um comando pela primeira vez, `maestri <comando> --help`. Se a
  opção deste roteiro não existir na versão instalada, use a equivalente e anote a diferença no relatório.
- **Nada se duplica.** Antes de criar preset, papel, nota ou agente, liste (`maestri preset list`,
  `maestri role list`, `maestri list`) e pule o que já existe com o mesmo nome.
- **Nada se apaga.** Nenhum `dismiss`, `note delete`, `preset delete` nem `floor delete` neste roteiro.
- **Nenhum andar** (`floor create`) nesta fase.
- **Nada de `npm run dev`, navegador, `.env*`, commit ou push.**
- Se qualquer comando falhar por conexão: `maestri debug` primeiro, e pare com o que ele disser.

---

## Parte A — preparar o Maestri

Rode a partir da raiz do repositório (`git rev-parse --show-toplevel`), no Bash.

### A1 · Conferir o terreno

```bash
maestri list
maestri preset list
maestri role list
git status --short
git check-ignore -v .maestri/x
```

Esperado: o `git check-ignore` responde com a linha do `.gitignore` que cobre `.maestri/`. **Se não responder,
pare** e avise: a pasta do Maestri entraria no `git status`.

### A2 · Os quatro presets

```bash
maestri preset create "TKS Maestro" --command "claude --model opus --effort high" --maestro on  --quick-start on
maestri preset create "TKS Opus"    --command "claude --model opus --effort high" --maestro off --quick-start on
maestri preset create "TKS Sonnet"  --command "claude --model sonnet --effort high" --maestro off --quick-start on
maestri preset create "TKS Codex"   --command "codex --no-daemon -m gpt-6.3-astra -c model_reasoning_effort=medium" --maestro off --quick-start on
```

Nenhum preset leva opção que pule as permissões.

### A3 · Os sete papéis

O texto de cada papel é o arquivo inteiro. Papéis **só deste espaço de trabalho** (`--scope current`).

```bash
P=docs/maestri/papeis
maestri role create "TKS Maestro"     "$(cat $P/maestro.md)"     --scope current
maestri role create "TKS Backend"     "$(cat $P/backend.md)"     --scope current
maestri role create "TKS Frontend"    "$(cat $P/frontend.md)"    --scope current
maestri role create "TKS Visual"      "$(cat $P/visual.md)"      --scope current
maestri role create "TKS Audiovisual" "$(cat $P/audiovisual.md)" --scope current
maestri role create "TKS Auditor"     "$(cat $P/auditor.md)"     --scope current
maestri role create "TKS Revisor"     "$(cat $P/revisor.md)"     --scope current
```

Confira um deles por inteiro: `maestri role show "TKS Maestro"` tem de terminar em «nada se apaga sem o Jorge.»
Se um papel entrar cortado, regrave com `maestri role write "<nome>" "$(cat <arquivo>)"`.

**Papel já existe e o arquivo mudou?** `maestri role write`, nunca um papel novo com outro nome.

### A4 · Vestir o papel

```bash
maestri role assign me "TKS Maestro"
```

O papel passa a valer sozinho a partir do próximo reinício deste terminal; até lá, vale o arquivo que você leu.
Siga para a Parte B sem parar.

### A5 · As travas

```bash
node scripts/maestri-travas.mjs
```

Um terminal com papel abre em `.maestri/roles/<id>` e **não herda** as proibições do `.claude/settings.json` do
repositório. O script as copia para cada papel e deixa o Supabase e o `npm run db:push` só com o «TKS Backend».
**Rode de novo sempre que um papel for criado**, antes de recrutar.

---

## Parte B — o Maestro (piloto de três)

### B1 · As seis notas

```bash
maestri note create "# brief — o que o Jorge pediu" --name "brief"
maestri note create "# contrato — fatia · dono · arquivos · pronto quando · depende de · toca dinheiro?" --name "contrato"
maestri note create "# workboard — DEV 5599: chat do aplicativo (padrão)" --name "workboard"
maestri note create "# achados — [!] o que — evidência — gravidade — o que quebra — correção" --name "achados"
maestri note create "# para-o-jorge — decisões que só ele toma, com recomendação" --name "para-o-jorge"
maestri note create "# ponte — texto para levar ao chat do aplicativo" --name "ponte"
```

Use o nome exato que cada comando devolver.

### B2 · A ponte em arquivo

Fora do repositório, em `D:\Z - Meus Projetos DevIA\Creator TKS Labs\scratchpad\ponte\` (a pasta já existe).
Grave `do-maestro.md` com a data, a hora e uma linha: «Ponte aberta pelo Maestro.» É o único arquivo que você
escreve.

### B3 · Recrutar o piloto

`maestri list` antes: só recrute quem falta.

```bash
RAIZ="$(git rev-parse --show-toplevel)"
maestri recruit "Alicerce" --preset "TKS Opus"  --role "TKS Backend" --dir "$RAIZ"
maestri recruit "Iris"     --preset "TKS Codex" --role "TKS Visual"  --dir "$RAIZ"
```

### B4 · Ligar os fios

```bash
maestri connect "Alicerce" "Iris"
for n in contrato workboard achados; do maestri connect "$n" "Alicerce"; maestri connect "$n" "Iris"; done
```

`brief`, `para-o-jorge` e `ponte` ficam só com o Maestro.

### B5 · Arrumar o canvas

Com `maestri arrange` (veja `--help` para posição, ícone e cor): as notas numa fileira acima do Maestro, a
`ponte` ao lado dele; Alicerce à esquerda, Iris à direita. O lado esquerdo é do Claude, o direito é do Codex.

### B6 · Provar os canos (os números do §7.1 do plano)

1. `maestri list` → **3 agentes e 6 notas**. Cole a saída.
2. **Claude:** `maestri ask "Alicerce" "Rode git log -1 --oneline na raiz do repositório e me devolva a linha por maestri ask \"Maestro\". Não edite nada."`
3. **Codex:** `maestri ask "Iris" "Leia o AGENTS.md da raiz e me devolva, por maestri ask \"Maestro\", o texto do primeiro título. Não edite nada."` — se a resposta não vier, `maestri ask "Iris" --raw "\r"` e **anote que precisou**.
4. `git status --short` → nada de `.maestri/`.
5. Pergunte a Iris se o terminal dela tem ferramenta de **gerar imagem** pela assinatura do Codex. Só a resposta
   sim ou não, sem gerar nada.

### B7 · Relatório do Maestro

Grave o relatório na nota `ponte` **e** em `do-maestro.md`: os presets e papéis criados (e os que já existiam), os
cinco resultados do B6 em uma linha cada, o que diferiu do roteiro, e o que não deu para conferir. Diga o mesmo ao
Jorge no terminal, em português simples.

O que falta do piloto depois disto é do Jorge: escolher a **primeira fatia de verdade, sem dinheiro**, e dizer ao
Maestro.

---

## Parte C — o time completo (fase O2 — pedida pelo Jorge em 24/12/2026)

Quem executa é o Maestro. `maestri list` antes de tudo: só entra quem falta.

### C1 · Papéis: um novo e quatro regravados

```bash
P=docs/maestri/papeis
maestri role create "TKS Revisor"  "$(cat $P/revisor.md)"  --scope current
maestri role write  "TKS Maestro"  "$(cat $P/maestro.md)"
maestri role write  "TKS Auditor"  "$(cat $P/auditor.md)"
maestri role write  "TKS Backend"  "$(cat $P/backend.md)"
maestri role write  "TKS Frontend" "$(cat $P/frontend.md)"
```

O seu próprio papel mudou: **releia `docs/maestri/papeis/maestro.md`** agora. Alicerce já está de pé com o texto
antigo: diga a ela, por `maestri ask`, para reler `docs/maestri/papeis/backend.md` — sem reiniciar o terminal.

Papel novo pede as travas: rode o A5 de novo antes de recrutar.

### C2 · Recrutar os cinco que faltam

| Nome | Preset | Papel | Fios |
|---|---|---|---|
| Vitrine | `TKS Sonnet` | `TKS Frontend` | Alicerce, Iris, Claquete; `contrato`, `workboard`, `achados` |
| Claquete | `TKS Codex` | `TKS Audiovisual` | Alicerce, Vitrine, Iris; `contrato`, `workboard`, `achados` |
| Lupa | `TKS Codex` | `TKS Auditor` | **Prumo**; `contrato`, `achados` |
| Prumo | `TKS Opus` | `TKS Revisor` | **Lupa**, Iris, Claquete; `contrato`, `achados` |
| Curador | `TKS Sonnet` | `Curador` (global, já existe) | nenhum além do Maestro |

```bash
RAIZ="$(git rev-parse --show-toplevel)"
maestri recruit "Vitrine"  --preset "TKS Sonnet" --role "TKS Frontend"    --dir "$RAIZ"
maestri recruit "Claquete" --preset "TKS Codex"  --role "TKS Audiovisual" --dir "$RAIZ"
maestri recruit "Lupa"     --preset "TKS Codex"  --role "TKS Auditor"     --dir "$RAIZ"
maestri recruit "Prumo"    --preset "TKS Opus"   --role "TKS Revisor"     --dir "$RAIZ"
maestri recruit "Curador"  --preset "TKS Sonnet" --role "Curador"         --dir "$RAIZ"
```

Terminal que nascer parado numa pergunta (os servidores do `.mcp.json`, um anúncio do Codex): responda como no
piloto e anote. Ligue os fios da tabela com `maestri connect` e arrume o canvas: Claude à esquerda (Alicerce,
Vitrine, Prumo, Curador), Codex à direita (Iris, Claquete, Lupa).

### C3 · Provar a dupla

1. `maestri list` → **8 agentes e 6 notas**. Cole a saída.
2. **A dupla conversa:** peça a Prumo que pergunte a Lupa, por `maestri ask`, qual é a primeira das três perguntas
   da diretriz, e que devolva a resposta dela a você. É a prova de que Claude e Codex se falam sem passar pelo
   Maestro.
3. Uma ida e volta curta com Vitrine, com Claquete e com o Curador (só «diga o seu papel em uma linha»).
4. `git status --short` → nada de `.maestri/`.

### C4 · Relatório

Grave em `do-maestro.md` e na nota `ponte`, com a primeira linha «TIME COMPLETO» e a data: os quatro resultados
do C3, quem nasceu parado e em quê, e o que não deu para conferir. Em seguida, sem esperar, comece a ordem que
estiver em `do-app.md`.

Depois, **só a pedido do Jorge**: `maestri partitura create "Creator TKS Labs"`, para guardar o desenho.
