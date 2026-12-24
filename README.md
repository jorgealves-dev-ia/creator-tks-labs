# Creator TKS Labs

Estúdio de criação de conteúdo com IA baseado em **canvas infinito de nodes**, para
gerar imagens, vídeos e influencers de IA com consistência de personagem — criativos
para Instagram, TikTok/TikTok Shop, Shopee, YouTube e anúncios.

O princípio que decide as dúvidas de desenho: **poder de profissional, simplicidade de
leigo.** Os nodes têm nomes de intenção — *Input de Produto*, *Gerar Imagem*, *Máquina
de Storyboard* —, nunca de implementação.

---

## Documentação atual

Comece pelo [estado do projeto](docs/ESTADO.md). Para criar imagens, manter a identidade, usar o provador, animar ou copiar movimentos, consulte o [guia de geração](docs/guia-de-geracao.md). Para localizar implementações e planos, use o [mapa do sistema](docs/MAPA.md). O [roadmap](docs/ROADMAP.md) distingue entregas e propostas.

## Como subir

```bash
npm install
npm run dev            # http://localhost:5599 — porta fixa
npm run probe:keys     # as chaves de cada provedor são aceitas? 0 ⚡, nada impresso
```

Precisa de um `.env.local` com as chaves do Supabase e dos provedores de IA. O
`.env.example` traz a lista com placeholders — **os valores são manuais, por design.**

**Para gerar vídeo, o endereço de retorno do webhook vive NO COMANDO:**

```bash
FAL_WEBHOOK_URL="https://<tunel-de-hoje>.trycloudflare.com/api/webhooks/fal" npm run dev
```

Ele **não mora no `.env.local`**. Não é segredo — é um endereço com validade de
algumas horas, e um valor perecível guardado num arquivo permanente é uma armadilha
que arma sozinha. Já custou quatro vezes; as quatro estão contadas no
[`CLAUDE.md`](CLAUDE.md).

```bash
npm run mapa:conferir  # cobertura e sincronização do mapa
node --test scripts/teste-motion-e6.mjs scripts/teste-provador-p6.mjs
npm run lint           # eslint
npm run typecheck      # next typegen && tsc --noEmit
npm run build          # NUNCA com o dev no ar: os dois escrevem no mesmo .next/
```

Migrations são criadas com `supabase migration new <nome>` e aplicadas por
`npm run db:push` — **o ensaio primeiro, e só as versões nomeadas** —, com a connection
string do Session pooler em `SUPABASE_DB_URL`, no `.env.local`. O ritual está no
[`CLAUDE.md`](CLAUDE.md).

---

## Onde ficam as coisas

```
src/app/                    rotas, Route Handlers e webhooks
src/components/
  canvas/                   o canvas, o trilho lateral, o autosave
  nodes/                    um componente por tipo de node
src/lib/
  canvas/                   store (zustand), grafo salvo, ações
  providers/                os adaptadores de IA — nada chama modelo direto
  generation/               fila, capacidade, cobrança
  storyboard/               roteiro e a Máquina
  sparks/                   dinheiro, em centavos inteiros
  i18n/pt-BR.ts             TODO texto de UI, num lugar só
supabase/
  migrations/               toda mudança de schema
  travas/                   provas reexecutáveis das travas de banco
docs/                       a documentação (abaixo)
```

---

## Para onde ir a seguir

| # | leia | para saber |
|---|---|---|
| 1 | [`docs/ESTADO.md`](docs/ESTADO.md) | **em que pé o projeto está agora.** Uma página, reescrita a cada pausa |
| 2 | [`docs/produto.md`](docs/produto.md) | o que é, para quem, e o roadmap |
| 3 | [`docs/arquitetura.md`](docs/arquitetura.md) | as decisões estruturais **com o porquê de cada uma**, o modelo de dados e a stack |
| 4 | `docs/plano-*.md` | o que falta em cada frente, e o que prova cada fase |
| 5 | [`docs/decisoes.md`](docs/decisoes.md) | **por que** as coisas são como são — diário cronológico |

### Índice por assunto

| Área | Documentos |
|---|---|
| Operação e projeto | [ESTADO](docs/ESTADO.md) · [guia de geracao](docs/guia-de-geracao.md) · [MAPA](docs/MAPA.md) · [ROADMAP](docs/ROADMAP.md) · [pendencias do projeto](docs/pendencias-do-projeto.md) · [produto](docs/produto.md) · [arquitetura](docs/arquitetura.md) · [decisoes](docs/decisoes.md) |
| Personagem e referências | [character sheet](docs/character-sheet.md) · [tela character sheet](docs/tela-character-sheet.md) · [versionamento entidades](docs/versionamento-entidades.md) · [motor extracao](docs/motor-extracao.md) · [geracao canonica](docs/geracao-canonica.md) · [fix produto](docs/plano-fix-produto.md) · [produto diz](docs/plano-produto-diz.md) |
| Canvas e geração | [nodes geracao](docs/nodes-geracao.md) · [clientes fluxos](docs/plano-clientes-fluxos.md) · [mapa sistema](docs/plano-mapa-sistema.md) · [catalogo aberto](docs/plano-catalogo-aberto.md) · [estilos video](docs/plano-estilos-video.md) · [tiktok shop](docs/plano-tiktok-shop.md) |
| Provador e continuidade | [provador virtual](docs/plano-provador-virtual.md) · [provador p6](docs/plano-provador-p6.md) · [produto p61](docs/plano-produto-p61.md) · [provador p62](docs/plano-provador-p62.md) · [provador p63](docs/plano-provador-p63.md) · [video p64](docs/plano-video-p64.md) · [video p65](docs/plano-video-p65.md) |
| Movimento, roteiro e montagem | [motion control](docs/plano-motion-control.md) · [modelos movimento](docs/plano-modelos-movimento.md) · [notas modo take](docs/notas-modo-take.md) · [storyboard c2](docs/plano-storyboard-c2.md) · [storyboard c3](docs/plano-storyboard-c3.md) · [video final](docs/plano-video-final.md) |
| Voz e operação técnica | [voz](docs/plano-voz.md) · [notas voz](docs/notas-voz.md) · [egress](docs/plano-egress.md) · [runbook conta fal](docs/runbook-conta-fal.md) |

**Se você é um agente de IA**, comece por [`AGENTS.md`](AGENTS.md) e
[`CLAUDE.md`](CLAUDE.md): eles trazem as invariantes que o código não pode violar e os
limites do que dá para fazer sem perguntar.

---

## Stack

Next.js (App Router) · TypeScript strict · React Flow (`@xyflow/react`) ·
Tailwind · Supabase (Postgres + Auth + Storage + Realtime, com RLS default-deny) ·
Vercel.

---

## Status

Em desenvolvimento ativo.

**Código proprietário, todos os direitos reservados. Repositório público durante o
desenvolvimento.**
