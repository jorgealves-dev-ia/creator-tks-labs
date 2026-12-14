/**
 * MAPA:CONFERIR — o mapa do sistema contra a realidade. 0 ⚡, sem rede, só lê.
 *
 *   npm run mapa:conferir                 # confere; vermelho se o mapa envelheceu
 *   npm run mapa:conferir -- --escrever   # confere e regera docs/MAPA.md
 *
 * Opções de ensaio (a prova vermelho→verde do plano usa as duas):
 *   --mapa <caminho>   confere outro arquivo no lugar de docs/mapa/mapa.json
 *   --sem-texto        não compara o docs/MAPA.md
 *
 * Por que existe: um mapa que pode ficar velho sem ninguém perceber é pior que nenhum,
 * porque é lido com confiança — e uma frase («atualize o mapa») não é trava. Este script
 * fica vermelho quando o mapa cita arquivo, seção, tabela ou função que não existe, quando
 * nasce rota, node, plano, tabela ou função de cobrança sem peça no mapa, e quando o
 * docs/MAPA.md não é o que o mapa geraria. Entra no ritual de fechamento da regra 8.
 *
 * Plano: docs/plano-mapa-sistema.md.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argumentos = process.argv.slice(2);
const opcao = (nome: string) => {
  const i = argumentos.indexOf(nome);
  return i >= 0 ? argumentos[i + 1] : undefined;
};
const ESCREVER = argumentos.includes("--escrever");
const SEM_TEXTO = argumentos.includes("--sem-texto");
const ARQUIVO_MAPA = resolve(RAIZ, opcao("--mapa") ?? "docs/mapa/mapa.json");
const ARQUIVO_TEXTO = join(RAIZ, "docs", "MAPA.md");

// O esquema é o mesmo da tela. Importado pelo caminho, porque este script roda no Node puro.
const esquema = (await import(new URL("../src/lib/system-map/schema.ts", import.meta.url).href)) as typeof import("../src/lib/system-map/schema");
const { STATUS_LABEL, STATUSES_WITHOUT_CODE, systemMapSchema } = esquema;
type SystemMap = import("../src/lib/system-map/schema").SystemMap;
type MapNode = import("../src/lib/system-map/schema").MapNode;

const falhas: string[] = [];
const falha = (texto: string) => falhas.push(texto);
const lerTexto = (caminho: string) => readFileSync(caminho, "utf8").replace(/\r\n/gu, "\n");
const barra = (caminho: string) => caminho.split("\\").join("/");

function arquivos(pasta: string, filtro: (nome: string) => boolean): string[] {
  const saida: string[] = [];
  const andar = (atual: string) => {
    for (const nome of readdirSync(atual)) {
      const completo = join(atual, nome);
      if (statSync(completo).isDirectory()) andar(completo);
      else if (filtro(nome)) saida.push(barra(relative(RAIZ, completo)));
    }
  };
  andar(join(RAIZ, pasta));
  return saida.sort();
}

// ── 1 · O arquivo lê? ───────────────────────────────────────────────────────
const lido = systemMapSchema.safeParse(JSON.parse(lerTexto(ARQUIVO_MAPA)));
if (!lido.success) {
  console.error(`✗ ${barra(relative(RAIZ, ARQUIVO_MAPA))} não segue o esquema:\n`);
  for (const problema of lido.error.issues) console.error(`  · ${problema.path.join(".")}: ${problema.message}`);
  process.exit(1);
}
const mapa: SystemMap = lido.data;

// ── 2 · Coerência interna ────────────────────────────────────────────────────
const repetidos = (lista: string[]) => lista.filter((x, i) => lista.indexOf(x) !== i);
for (const id of repetidos(mapa.nodes.map((n) => n.id))) falha(`peça repetida: \`${id}\``);
for (const id of repetidos(mapa.journeys.map((j) => j.id))) falha(`jornada repetida: \`${id}\``);
const pecas = new Map(mapa.nodes.map((n) => [n.id, n]));
const camadas = new Set(mapa.layers.map((l) => l.id));
const zonas = new Set(mapa.zones.map((z) => z.id));
for (const n of mapa.nodes) {
  if (!zonas.has(n.zone)) falha(`\`${n.id}\`: zona \`${n.zone}\` não existe`);
  for (const c of n.layers) if (!camadas.has(c)) falha(`\`${n.id}\`: camada \`${c}\` não existe`);
  if (STATUSES_WITHOUT_CODE.includes(n.status) && n.code.length > 0) {
    falha(`\`${n.id}\` está como «${STATUS_LABEL[n.status].text}» e cita código — se o código existe, não é mais projeção`);
  }
}
for (const l of mapa.layers) if (!mapa.nodes.some((n) => n.layers.includes(l.id))) falha(`camada \`${l.id}\` sem nenhuma peça`);
for (const e of mapa.edges) {
  if (!pecas.has(e.from)) falha(`ligação de \`${e.from}\`, que não existe`);
  if (!pecas.has(e.to)) falha(`ligação para \`${e.to}\`, que não existe`);
  if (e.from === e.to) falha(`ligação de \`${e.from}\` para ela mesma`);
}
for (const id of repetidos(mapa.edges.map((e) => `${e.from}→${e.to}`))) falha(`ligação repetida: ${id}`);
for (const j of mapa.journeys) for (const p of j.steps) if (!pecas.has(p.node)) falha(`jornada \`${j.id}\`: peça \`${p.node}\` não existe`);
for (const n of mapa.nodes) {
  const ligada = mapa.edges.some((e) => e.from === n.id || e.to === n.id);
  if (!ligada) falha(`\`${n.id}\` não tem ligação nenhuma — peça solta não explica nada`);
}

// ── 3 · O mapa contra o repositório ──────────────────────────────────────────
const migrations = readdirSync(join(RAIZ, "supabase", "migrations")).filter((f) => f.endsWith(".sql")).map((f) => lerTexto(join(RAIZ, "supabase", "migrations", f))).join("\n");
const nomesDoBanco = new Set<string>();
for (const m of migrations.matchAll(/create\s+(?:or\s+replace\s+)?(?:function|table)\s+(?:if\s+not\s+exists\s+)?public\.([a-z_][a-z0-9_]*)/giu)) nomesDoBanco.add(m[1].toLowerCase());
const tabelas = new Set<string>();
for (const m of migrations.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z_][a-z0-9_]*)/giu)) tabelas.add(m[1].toLowerCase());

const titulosPorArquivo = new Map<string, string[]>();
const titulos = (arquivo: string) => {
  if (!titulosPorArquivo.has(arquivo)) {
    titulosPorArquivo.set(arquivo, lerTexto(join(RAIZ, arquivo)).split("\n").filter((l) => /^#{1,6}\s/u.test(l)));
  }
  return titulosPorArquivo.get(arquivo) ?? [];
};

for (const n of mapa.nodes) {
  for (const c of n.code) if (!existsSync(join(RAIZ, c))) falha(`\`${n.id}\` cita \`${c}\`, que não existe`);
  for (const d of n.db) if (!nomesDoBanco.has(d.toLowerCase())) falha(`\`${n.id}\` cita \`${d}\` no banco, e nenhuma migration a cria`);
  const docs = [...n.docs, ...(n.front ? [{ file: n.front }] : [])];
  for (const d of docs) {
    if (!existsSync(join(RAIZ, d.file))) {
      falha(`\`${n.id}\` cita o doc \`${d.file}\`, que não existe`);
      continue;
    }
    if ("section" in d && d.section && !titulos(d.file).some((t) => t.includes(d.section as string))) {
      falha(`\`${n.id}\` cita a seção «${d.section}» de \`${d.file}\`, e nenhum título a tem`);
    }
  }
}

// ── 4 · O repositório contra o mapa: nada nasce sem peça ─────────────────────
const citadoEmCodigo = new Set(mapa.nodes.flatMap((n) => n.code));
const citadoNoBanco = new Set(mapa.nodes.flatMap((n) => n.db.map((d) => d.toLowerCase())));
const citadoEmDoc = new Set(mapa.nodes.flatMap((n) => [...n.docs.map((d) => d.file), ...(n.front ? [n.front] : [])]));

for (const rota of arquivos("src/app", (nome) => nome === "page.tsx" || nome === "route.ts")) {
  if (!citadoEmCodigo.has(rota)) falha(`a rota \`${rota}\` não tem peça no mapa`);
}
for (const node of arquivos("src/components/nodes", (nome) => nome.endsWith("-node.tsx"))) {
  if (!citadoEmCodigo.has(node)) falha(`o node \`${node}\` não tem peça no mapa`);
}
for (const plano of readdirSync(join(RAIZ, "docs")).filter((f) => /^plano-.*\.md$/u.test(f))) {
  if (!citadoEmDoc.has(`docs/${plano}`)) falha(`o plano \`docs/${plano}\` não tem peça no mapa`);
}
for (const tabela of [...tabelas].sort()) {
  if (!citadoNoBanco.has(tabela)) falha(`a tabela \`${tabela}\` não tem peça no mapa`);
}
const travaLedger = lerTexto(join(RAIZ, "supabase", "travas", "escritores-do-ledger.sql"));
const listaFechada = /array\s*\[([^\]]*)\]/iu.exec(travaLedger)?.[1] ?? "";
const escritores = [...listaFechada.matchAll(/'([a-z_]+)'/gu)].map((m) => m[1]);
if (escritores.length === 0) falha("não achei a lista fechada de quem escreve no ledger em `supabase/travas/escritores-do-ledger.sql`");
for (const funcao of escritores) {
  if (!mapa.nodes.some((n) => n.layers.includes("dinheiro") && n.db.includes(funcao))) {
    falha(`\`${funcao}\` escreve no ledger e não tem peça na camada Dinheiro`);
  }
}

// ── 5 · O texto para os agentes ──────────────────────────────────────────────
const texto = gerarTexto(mapa);
if (ESCREVER) {
  writeFileSync(ARQUIVO_TEXTO, texto);
} else if (!SEM_TEXTO) {
  const atual = existsSync(ARQUIVO_TEXTO) ? lerTexto(ARQUIVO_TEXTO) : "";
  if (atual !== texto) falha("`docs/MAPA.md` não é o que o mapa geraria — rode `npm run mapa:conferir -- --escrever`");
}

// ── O relatório ──────────────────────────────────────────────────────────────
const contagem = `${mapa.nodes.length} peças · ${mapa.edges.length} ligações · ${mapa.journeys.length} jornadas · ${mapa.layers.length} camadas`;
const cobertura = `cobre ${arquivos("src/app", (nome) => nome === "page.tsx" || nome === "route.ts").length} rotas, ${arquivos("src/components/nodes", (nome) => nome.endsWith("-node.tsx")).length} nodes, ${tabelas.size} tabelas e ${escritores.length} funções que escrevem no ledger`;
if (falhas.length > 0) {
  console.error(`✗ MAPA VERMELHO — ${falhas.length} problema(s) · ${contagem}\n`);
  for (const f of falhas) console.error(`  · ${f}`);
  process.exit(1);
}
console.log(`✓ mapa verde · ${contagem} · ${cobertura}${ESCREVER ? " · docs/MAPA.md regerado" : ""}`);

// ─────────────────────────────────────────────────────────────────────────────

function gerarTexto(m: SystemMap): string {
  const l: string[] = [];
  const nome = (id: string) => m.nodes.find((n) => n.id === id)?.title ?? id;
  const link = (file: string, section?: string) => {
    const destino = file.startsWith("docs/") ? file.slice("docs/".length) : `../${file}`;
    return `[\`${file}\`](${destino})${section ? ` § ${section}` : ""}`;
  };

  l.push(
    "# MAPA DO SISTEMA",
    "",
    "> **Gerado de [`docs/mapa/mapa.json`](mapa/mapa.json) por `npm run mapa:conferir -- --escrever`. Não editar à mão** —",
    "> editar o JSON e regerar. A trava acusa quando este arquivo e o JSON divergem, e quando o código, o banco ou os docs",
    "> mudam sem o mapa acompanhar. Plano: [`plano-mapa-sistema.md`](plano-mapa-sistema.md).",
    "",
    `**Atualizado em ${m.updated}** · ${m.nodes.length} peças · ${m.edges.length} ligações · ${m.journeys.length} jornadas.`,
    "",
    "**Status:** " + Object.values(STATUS_LABEL).map((s) => `${s.mark} ${s.text}`).join(" · "),
    "",
    "## As camadas",
    "",
    "| camada | o que mostra | peças |",
    "|---|---|---|",
    ...m.layers.map((c) => `| **${c.title}** | ${c.description} | ${m.nodes.filter((n) => n.layers.includes(c.id)).length} |`),
    "",
  );

  const pendentes = m.nodes.filter((n) => n.status !== "done" || (n.missing?.length ?? 0) > 0);
  l.push("## O que falta", "", "| peça | status | o que falta |", "|---|---|---|");
  for (const n of pendentes) {
    const falta = n.missing?.length ? n.missing.join(" · ") : "—";
    l.push(`| [${n.title}](#${n.id}) | ${STATUS_LABEL[n.status].mark} ${STATUS_LABEL[n.status].text} | ${falta} |`);
  }
  l.push("");

  for (const z of m.zones) {
    const daZona = m.nodes.filter((n) => n.zone === z.id);
    if (daZona.length === 0) continue;
    l.push(`## ${z.title}`, "");
    for (const n of daZona) l.push(...peca(n));
  }

  l.push("## Jornadas", "");
  for (const j of m.journeys) {
    l.push(`### ${j.title}`, "", `*${j.goal}*`, "");
    j.steps.forEach((p, i) => l.push(`${i + 1}. **${nome(p.node)}** — ${p.text}`));
    l.push("", `**Depois:** ${j.after}`, "");
  }
  return `${l.join("\n").trimEnd()}\n`;

  function peca(n: MapNode): string[] {
    const s = STATUS_LABEL[n.status];
    const saem = m.edges.filter((e) => e.from === n.id).map((e) => `→ **${nome(e.to)}** (${e.label})`);
    const chegam = m.edges.filter((e) => e.to === n.id).map((e) => `← **${nome(e.from)}** (${e.label})`);
    const camadasDaPeca = n.layers.map((id) => m.layers.find((c) => c.id === id)?.title ?? id).join(", ");
    const linhas = [
      `<a id="${n.id}"></a>`,
      `### ${n.title} — ${s.mark} ${s.text}`,
      "",
      `*${n.short}* · camadas: ${camadasDaPeca}${n.screen ? ` · tela: \`${n.screen}\`` : ""}${n.front ? ` · frente: ${link(n.front)}` : ""}`,
      "",
      `**O que é.** ${n.what}`,
      "",
      `**Como usar.** ${n.howToUse}`,
      "",
    ];
    if (n.notes.length) linhas.push(...n.notes.map((x) => `- ${x}`), "");
    if (n.missing?.length) linhas.push("**Falta:**", ...n.missing.map((x) => `- ${x}`), "");
    if (saem.length || chegam.length) linhas.push(`**Ligações:** ${[...chegam, ...saem].join(" · ")}`, "");
    if (n.code.length) linhas.push(`**Código:** ${n.code.map((c) => `\`${c}\``).join(" · ")}`, "");
    if (n.db.length) linhas.push(`**Banco:** ${n.db.map((d) => `\`${d}\``).join(" · ")}`, "");
    if (n.docs.length) linhas.push(`**Docs:** ${n.docs.map((d) => link(d.file, d.section)).join(" · ")}`, "");
    return linhas;
  }
}
