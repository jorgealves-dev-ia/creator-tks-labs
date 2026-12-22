// Offline. Node 22.19+. Resolve the app aliases in this process only.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

import { readFileSync } from "node:fs";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

registerHooks({
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const source = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    return { shortCircuit: true, format: "module", source };
  },
  resolve(id, context, next) {
    if (id === "@/app/studio/preview-commercial-prompt") {
      return { shortCircuit: true, url: "data:text/javascript,export function previewCommercialPrompt(){throw Error()}" };
    }
    if (id === "server-only") return { shortCircuit: true, url: "data:text/javascript,export{}" };
    if (id.startsWith("@/") && id.endsWith(".json")) {
      return { url: new URL("../src/" + id.slice(2), import.meta.url).href, shortCircuit: true, importAttributes: { type: "json" } };
    }
    if (id === "@/components/nodes/choice-controls") {
      return next(new URL("../src/components/nodes/choice-controls.tsx", import.meta.url).href, context);
    }
    if (id === "@/lib/sparks") return next(new URL("../src/lib/sparks/index.ts", import.meta.url).href, context);
    if (id.startsWith("@/")) {
      return next(new URL("../src/" + id.slice(2) + ".ts", import.meta.url).href, context);
    }
    if (id.startsWith(".") && context.parentURL?.includes("/src/") && !context.parentURL.includes("/node_modules/") && !id.endsWith(".ts")) {
      return next(id + ".ts", context);
    }
    return next(id, context);
  },
});

const { commercialPlan } = await import("../src/lib/styles/commercial-mode.ts");
const { buildCanvasPrompt } = await import("../src/lib/prompt/canvas.ts");
const { createEmptySheet } = await import("../src/lib/character-sheet/schema.ts");
const { findMentions, sceneWithoutMentions } = await import("../src/lib/generation/mentions.ts");
const { identityShot, identityImageFor, blockIdentity } = await import("../src/lib/generation/identity-image.ts");
const { imageFailureReason } = await import("../src/lib/generation/image-failure-reason.ts");
const { planReferenceTexts, productDescriptionAt } = await import("../src/lib/generation/product-text.ts");

const { CommercialPreview, FittingControls } = await import("../src/components/nodes/commercial-image-preview.tsx");
const { t } = await import("../src/lib/i18n/pt-BR.ts");
const { FITTING_VIEWS } = await import("../src/lib/styles/commercial-mode.ts");
const copy = t.styles.commercial;
const mode = "provador_virtual";
const photo = (lado, groupId = "roupa") => ({
  lado, groupId, assetId: lado || "foto", kind: "produto", inputType: "input-product",
  instrucao: "", groupLabel: "", instrucaoEn: "", instrucaoPt: "", origem: "input",
});
const front = photo("frente"), back = photo("costas"), side = photo("lado");
const pair = [front, back];
const base = { mode, anchorId: "corpo", hasMention: true };
for (const [references, view] of [
  [[front], "frente"], [[photo("")], "frente"],
  [pair, "frente"], [[back, front], "frente"], [[front, side], "frente"],
  [[side, back, front], "frente"], [[front, photo("costas", "outra")], "frente"],
]) {
  test(references.map(p => p.assetId).join("+") + " → " + view, () => {
    const plan = commercialPlan({ ...base, references });
    assert.equal(plan.issue, null);
    assert.equal(plan.view, view);
  });
}

for (const [view, issue] of [["espelhos","pair"], ["costas","back"], ["lado","side"]]) {
  test("falta referência para " + view, () => {
    assert.equal(commercialPlan({ ...base, references: [front], view }).issue, issue);
  });
}

test("não combina @ e identidade avulsa nem aceita direções opostas", () => {
  assert.equal(commercialPlan({ ...base, references: [...pair, { assetId: "rosto", kind: null, papel: "folha" }] }).issue, "conflict");
  assert.equal(commercialPlan({ ...base, references: pair, view: "frente", scene: "de costas" }).issue, "direction");
});

test("sem segundo espelho e detalhes da renda", () => {
  assert.equal(commercialPlan({ ...base, references: pair, scene: "sem espelho atrás" }).view, "frente");
  assert.equal(commercialPlan({ ...base, references: pair, scene: "mostrando os detalhes da renda" }).view, "detalhe");
});

test("controle e prévia renderizam todas as composições e o aviso", () => {
  for (const view of [null, ...FITTING_VIEWS]) {
    const plan = commercialPlan({ ...base, references: [...pair, side], view });
    const control = renderToStaticMarkup(createElement(FittingControls, {
      value: view, resolved: plan.view, onChange: () => {},
    }));
    const selfie = !view || view === "frente" || view === "espelhos";
    assert.equal(control.includes('type="checkbox"'), selfie);
    assert.equal(control.includes('checked=""'), view === "espelhos");
    assert.equal(control.match(/aria-checked="true"/g)?.length, selfie ? 1 : 2);
    assert.equal(control.includes(copy.views.costas + "</button>"), !selfie);
    const preview = renderToStaticMarkup(createElement(CommercialPreview, { mode, plan, prompt: "@modelo" }));
    assert.ok(preview.includes(copy.shots[plan.view]));
  }
  const plan = commercialPlan({ ...base, references: [front], view: "espelhos" });
  const warning = copy.issues[plan.issue];
  const html = renderToStaticMarkup(createElement(CommercialPreview, { mode, plan, warning }));
  assert.ok(html.includes(warning));
  assert.ok(!html.includes(copy.shots.espelhos));
});

const sheet = createEmptySheet("feminino");
sheet.visuais = [{ chave: "cereja", rosto: "rosto", corpo: "corpo" }];
const shot = identityShot({ commercial: mode, style: null, poseHeard: false });
const anchor = identityImageFor(sheet, shot, "cereja");
const personagem = { handle: "modelo", versionNumber: 2, entityVersionId: "v2", sheet, folhaAssetId: anchor.assetId };
const refs = pair.map(({groupId, ...ref}) => ({ ...ref, grupoId: groupId }));
const prompt = "@modelo";
const cenaPt = sceneWithoutMentions(prompt, findMentions(prompt));
const options = {
  commercial: mode, personagem, referencias: refs, referenciasSilenciadas: [],
  cenaPt, cenaEn: "", estiloKey: null, anguloKey: null, iluminacaoKey: null, expressaoKey: null,
};

test("só @ e duas fotos, versão salva e corpo do visual", () => {
  assert.equal(cenaPt, "");
  const result = buildCanvasPrompt(options);
  assert.deepEqual(result.referenceAssetIds, ["corpo", "frente", "costas"]);
  assert.deepEqual(result, buildCanvasPrompt(options));
  assert.equal(result.structure.receita.versao, "commercial-3");
  assert.equal(result.structure.receita.composicao, "frente");
  assert.equal(result.structure.receita.texto_complementar, false);
  assert.equal(result.structure.receita.espelho, null);
  assert.equal(result.structure.receita.segundo_espelho, false);
  assert.equal(result.structure.receita.captura, "selfie");
  assert.match(result.text, /single fitting-room mirror/);
  assert.doesNotMatch(result.text, /second mirror|rear reflection/i);
  assert.match(result.text, /image 2 shows its front/i);
  assert.match(result.text, /image 3 shows its back/i);
  assert.doesNotMatch(result.text, /extra reflections|match the face|undefined/i);
});

test("nome traduzido uma vez, sem inventar descrição quando vazio", () => {
  assert.equal(planReferenceTexts(pair, new Map()).items.length, 0);
  const texts = planReferenceTexts(pair.map(p => ({ ...p, groupLabel: "Camisola" })), new Map());
  assert.equal(texts.items.length, 1);
  const descricao = productDescriptionAt(texts, 0, { "desc.0": "nightdress" });
  const result = buildCanvasPrompt({ ...options, referencias: [{ ...refs[0], descricao }, refs[1]] });
  assert.equal(result.text.match(/nightdress/g)?.length, 1);
  assert.match(result.text, /Garment in reference images 2 and 3/);
});

test("texto e ajuste substituem o automático sem impor selfie", () => {
  const result = buildCanvasPrompt({ ...options, cenaPt: "de costas", cenaEn: "from behind" });
  assert.equal(result.structure.receita.origem_composicao, "texto");
  assert.doesNotMatch(result.text, /selfie/i);
  const manual = buildCanvasPrompt({ ...options, fittingView: "detalhe" });
  assert.equal(manual.structure.receita.origem_composicao, "ajuste");
  assert.match(manual.text, /Close-up/);
});

test("catálogo e padrão preservados", () => {
  const catalog = buildCanvasPrompt({ ...options, personagem: null, commercial: "catalogo_produto" });
  assert.equal(catalog.structure.receita.versao, "commercial-1");
  assert.match(catalog.text, /Present the product shown in images 1 and 2/);
  assert.equal(buildCanvasPrompt({ ...options, commercial: null }).structure.receita, undefined);
});

for (const [code, result] of [
  ["invalid_image", "invalid_image"], ["content_policy_violation", "refused"],
  ["image_other", "blocked"], ["timeout", "provider_timeout"], ["unknown", "provider_failure"],
  ["no_image", "no_image"],
]) {
  test("diagnóstico " + code, () => {
    assert.equal(imageFailureReason({ kind: "refused", message: "", detail: JSON.stringify({ code }) }), result);
  });
}

const { productContext } = await import("../src/lib/product-reading/product-context.ts");
const { productTitleAt } = await import("../src/lib/generation/product-text.ts");
const { planFill, applyReading } = await import("../src/lib/product-reading/fill.ts");
const { findAudienceTerms } = await import("../src/lib/product-reading/audience-terms.ts");
const contract = await import("../src/lib/product-reading/contract.ts");
const product = (groupLabel, instrucao) => pair.map(ref => ({ ...ref, groupLabel, instrucao, readingId: "r" }));

for (const [name, details, state, count] of [
  [" ", "", "empty", 2], ["Camisola", "", "name", 1],
  ["", "Renda", "description", 1], ["Camisola", "Renda", "both", 0],
]) {
  test("P6.1 · campos preservados e estado " + state, () => {
    const context = productContext(name, details);
    assert.equal(context.status, state);
    assert.ok(t.inputs.product.context[state]);
    const fill = planFill({ nome: !context.title, descricao: !context.details });
    assert.equal(fill.preenchidos, count);
    const result = applyReading({ nome: name, descricao: details }, { nome: "Novo", descricao: "Nova" });
    assert.equal(result.text.nome, name.trim() ? name : "Novo");
    assert.equal(result.text.descricao, details.trim() ? details : "Nova");
    assert.equal(fill.nome, !context.title);
    assert.equal(fill.descricao, !context.details);
  });
}

test("P6.1 · contrato v3 aceita respostas antigas, sem inferir vistas", () => {
  assert.equal(contract.PRODUCT_READING_CONTRACT_VERSION, "v3");
  assert.match(contract.PRODUCT_READING_SYSTEM_PROMPT, /lado oculto/);
  assert.ok(contract.productReadingAnswerSchema.safeParse({
    nome: "Camisola", descricao_pt: "Camisola vermelha", descricao_en: "Red nightdress",
  }).success);
});

test("P6.1 · nome manual e inglês da leitura em um pedido, uma vez", () => {
  const plan = planReferenceTexts(product("Camisola de dormir", "Renda vermelha"),
    new Map([["r", { pt: "Renda vermelha", en: "Red lace" }]]), true);
  assert.deepEqual(plan.items, [{ id: "name.0", text: "Camisola de dormir" }]);
  const en = { "name.0": "Nightdress" };
  const result = buildCanvasPrompt({ ...options, referencias: refs.map((ref, i) => ({
    ...ref, tituloProduto: productTitleAt(plan, i, en), descricao: productDescriptionAt(plan, i, en),
  })) });
  assert.equal(result.text.match(/Nightdress/g)?.length, 1);
  assert.equal(result.text.match(/Red lace/g)?.length, 1);
  const [first, second] = result.structure.referencias;
  assert.equal(first.nome_produto_pt, "Camisola de dormir");
  assert.equal(first.descricao_origem, "leitura");
  assert.equal(second.nome_produto_pt, undefined);
  assert.equal(productTitleAt(plan, 1, en), null);
  assert.throws(() => productTitleAt(plan, 0, {}));
});

test("P6.1 · nome repetido, pontuação e limites de palavras", () => {
  const plan = planReferenceTexts(product("Camisola curta", "CAMISOLA CURTA, em renda"), new Map(), true);
  assert.deepEqual(plan.items.map(item => item.id), ["desc.0"]);
  assert.equal(productContext("Sol", "Solado").repeated, false);
  assert.equal(productContext("Sol", "Modelo Sol").repeated, true);
});

test("P6.1 · prévia com revisão opcional mantém os dois textos visíveis", () => {
  const name = "Camisola feminina vermelha de dormir";
  const details = "Camisola curta feminina em renda";
  assert.ok(findAudienceTerms(details).some(m => m.text === "feminina"));
  const plan = planReferenceTexts(product(name, details), new Map(), true);
  const preview = Object.fromEntries(plan.items.map(({id, text}) => [id, "[PT · " + text + "]"]));
  const result = buildCanvasPrompt({ ...options, referencias: [{
    ...refs[0], tituloProduto: productTitleAt(plan, 0, preview), descricao: productDescriptionAt(plan, 0, preview),
  }, refs[1]] });
  assert.ok(result.text.includes(name) && result.text.includes(details));
  assert.match(t.inputs.product.audience.title, /opcional/);
});

test("P6.1 · não mistura grupos nem altera o plano de outros modos", () => {
  const inputs = [...product("Camisola", "Renda"), { ...photo("lado", "B"), groupLabel: "Bolsa", instrucao: "Azul" }];
  assert.deepEqual(planReferenceTexts(inputs, new Map(), true).items.map(x => x.id),
    ["name.0", "desc.0", "name.2", "desc.2"]);
  assert.deepEqual(planReferenceTexts(inputs, new Map()).items.map(x => x.id), ["desc.0", "desc.2"]);
});

test("P6.1 · edição da descrição invalida tradução anterior", () => {
  const plan = planReferenceTexts(product("Camisola", "Renda azul"),
    new Map([["r", { pt: "Renda vermelha", en: "Red lace" }]]), true);
  assert.equal(plan.items[1].text, "Renda azul");
  assert.equal(productDescriptionAt(plan, 0, { "desc.0": "Blue lace" }).en, "Blue lace");
});

for (const view of ["costas", "lado"]) {
  test("P6.2 · foto única de " + view + " exige a vista correspondente", () => {
    const references = [photo(view)];
    assert.equal(commercialPlan({ ...base, references }).issue, "front");
    assert.equal(commercialPlan({ ...base, references, view }).issue, null);
  });
}

test("P6.2 · escolha explícita do segundo espelho, sem sinal de vídeo", () => {
  const result = buildCanvasPrompt({ ...options, fittingView: "espelhos" });
  assert.equal(result.structure.receita.segundo_espelho, true);
  assert.equal(result.structure.receita.espelho, null);
  assert.match(result.text, /second mirror/);
  assert.doesNotMatch(result.text, /single fitting-room mirror/);
  assert.throws(() => buildCanvasPrompt({ ...options, fittingView: "espelhos", referencias: [refs[0]] }));
  assert.equal(commercialPlan({ ...base, references: [front, photo("costas","B")], view: "espelhos" }).issue, "pair");
});

test("P6.2 · o texto não aciona sozinho o segundo espelho", () => {
  for (const [scene, issue] of [["frente e costas","views"], ["com um segundo espelho","mirror"]]) {
    assert.equal(commercialPlan({ ...base, references: pair, scene }).issue, issue);
    assert.equal(commercialPlan({ ...base, references: pair, scene, view: "espelhos" }).issue, null);
  }
  assert.equal(commercialPlan({ ...base, references: pair, scene: "sem segundo espelho", view: "espelhos" }).issue, "direction");
});

for (const genero of ["masculino", "feminino"]) {
  test("P6.2 · câmera fixa e identidade por vista · " + genero, () => {
    const current = createEmptySheet(genero);
    current.visuais = sheet.visuais;
    current.imagens_canonicas.turnaround_costas = "traseira";
    for (const [view, assetId] of [["frente_fixa","rosto"], ["costas","traseira"], ["frente","corpo"], ["espelhos","corpo"]]) {
      const { shot, visual } = blockIdentity({ commercial: mode, fittingView: view, visual: "cereja" }, "@modelo");
      assert.equal(shot, identityShot({ commercial: mode, fittingView: view }));
      const image = identityImageFor(current, shot, visual);
      assert.equal(image.assetId, assetId);
      const result = buildCanvasPrompt({ ...options, fittingView: view,
        personagem: { ...personagem, sheet: current, folhaAssetId: image.assetId } });
      assert.deepEqual(result.referenceAssetIds, [assetId, "frente", "costas"]);
      assert.equal(result.structure.receita.captura, assetId === "corpo" ? "selfie" : "fixa");
      if (assetId !== "corpo") {
        assert.match(result.text, /Stationary camera/);
        assert.doesNotMatch(result.text, /selfie|second mirror/i);
      }
    }
    assert.equal(blockIdentity({ commercial: mode }, "@modelo de costas").shot, "costas");
  });
}

test("P6.2 · ordem invertida com cenário e pose", () => {
  const result = buildCanvasPrompt({ ...options, referencias: [
    refs[1], { ...refs[0], grupoId: null, lado: null, assetId: "local", inputType: "input-scene", kind: "cenario", papel: "cenario" },
    refs[0], { ...refs[0], grupoId: null, lado: null, assetId: "postura", inputType: "input-pose", kind: "pose", papel: "pose" },
  ] });
  assert.match(result.text, /image 3 only for the setting/);
  assert.match(result.text, /image 5 for stance only/);
  assert.match(result.text, /image 2 shows its back/i);
  assert.match(result.text, /image 4 shows its front/i);
  assert.equal(result.structure.receita.composicao, "frente");
});

const { structureSchema } = await import("../src/lib/generation/prompt-structure.ts");
const { resolvePortConnection } = await import("../src/lib/canvas/ports.ts");

test("P6.2 · histórico preserva a direção congelada e abre receitas antigas", () => {
  for (const view of ["frente", "frente_fixa", "espelhos", "costas"]) {
    const { structure } = buildCanvasPrompt({ ...options, fittingView: view });
    const stored = structureSchema.parse(structure);
    assert.equal(stored.receita.composicao, view);
    assert.equal(stored.receita.captura, structure.receita.captura);
    assert.equal(stored.receita.segundo_espelho, view === "espelhos");
    assert.ok(structureSchema.safeParse({ ...structure, receita: { versao: "commercial-1", estilo: mode } }).success);
  }
});

test("P6.2 · Resultado, costas e texto nas portas existentes do vídeo", () => {
  const nodes = [{ id: "video", type: "video-generator" }, { id: "foto", type: "result" },
    { id: "produto", type: "input-product" }, { id: "frase", type: "input-prompt" }];
  for (const [source, targetHandle, expected] of [
    ["foto", "porta-partida", null], ["foto", "costas", "costas"],
    ["produto", "costas", "costas"], ["frase", "porta-texto", null],
  ]) {
    const result = resolvePortConnection(nodes, { source, target: "video", targetHandle });
    assert.equal(result.kind, "pass");
    assert.equal(result.connection.targetHandle, expected);
  }
});

const { fittingSource } = await import("../src/lib/canvas/fitting-source.ts");
const { backViewPlan, fittingBackBlock, isBackResult } = await import("../src/lib/canvas/back-view.ts");
const ids = Array.from({length: 6}, () => crypto.randomUUID());
const productRefs = pair.map((r, i) => ({ ...r, assetId: ids[i], groupId: ids[2] }));
const original = buildCanvasPrompt({ ...options, referencias: productRefs.map(({groupId, ...ref}) => ({ ...ref, grupoId: groupId })) });
const row = { model_id: ids[3], result_asset_id: ids[4],
  params: { commercial: mode, preset_id: "vertical", image_size: "1K" },
  prompt_compiled: { structure: { ...original.structure, visual: "cereja" } } };
const saved = fittingSource(row);
const source = { id: "gerador", type: "generator", data: { commercial: mode, modelId: "mudou",
  prompt: "@outra", quantity: 4, references: [...productRefs, { papel: "pose", assetId: ids[5] }] } };
const result = { id: "frontal", type: "result", data: { assetId: ids[4], sourceNodeId: source.id, generationId: "geracao" } };
const graph = { id: "traseira", source, result, nodes: [source, result], position: {x:0,y:0},
  edges: [{ source: ids[2], target: source.id }, { source: "texto", target: source.id }] };

test("P6.3 · Resultado anterior sem etiqueta usa dados da geração", () => {
  assert.equal(backViewPlan(graph.nodes, result).state, "ready");
  assert.equal(saved.prompt, "@modelo@v2");
  assert.equal(saved.view, "frente");
  assert.equal(fittingSource({}), null);
  assert.equal(saved.prompt_compiled, undefined);
  const { node, edges } = fittingBackBlock(graph, saved);
  assert.equal(node.data.modelId, ids[3]);
  assert.equal(node.data.quantity, 1);
  assert.equal(node.data.prompt, saved.prompt);
  assert.equal(node.data.visual, "cereja");
  assert.equal(node.data.imageSize, "1K");
  assert.equal(node.data.presetId, "vertical");
  assert.deepEqual(edges.map(e => e.source), [ids[2], result.id]);
  assert.equal(backViewPlan([...graph.nodes, node], result).state, "exists");
});

test("P6.3 · produto trocado, fio ausente ou origem incompatível bloqueiam a preparação", () => {
  assert.equal(fittingBackBlock(graph, { ...saved, view: "espelhos" }), null);
  assert.equal(fittingBackBlock(graph, { ...saved, assetId: ids[0] }), null);
  assert.equal(fittingBackBlock({ ...graph, edges: [] }, saved), null);
  const other = structuredClone(graph);
  other.source.data.references[1].assetId = ids[5];
  assert.equal(fittingBackBlock(other, saved), null);
  other.source.data.references = [productRefs[0]];
  assert.equal(backViewPlan([other.source], result).state, "no_back_photo");
});

test("P6.3 · continuidade com e sem @, sem copiar a selfie no quadro", () => {
  const { node } = fittingBackBlock(graph, saved);
  const referencias = node.data.references.map(({groupId, ...ref}) => ({
    ...ref, grupoId: groupId, instrucaoPt: "", instrucaoEn: "",
  }));
  for (const actor of [personagem, null]) {
    const prompt = buildCanvasPrompt({ ...options, personagem: actor, referencias, fittingView: "costas" });
    assert.match(prompt.text, /Turn only the person 180 degrees/);
    assert.match(prompt.text, actor ? /image 4 as the original/ : /image 3 as the original/);
    assert.doesNotMatch(prompt.text, /mirror selfie|Simple neutral background/);
    assert.equal(prompt.structure.referencias.at(-1).papel, "frente");
    assert.equal(prompt.structure.receita.espelho, null);
  }
  assert.throws(() => buildCanvasPrompt({ ...options, referencias, fittingView: "frente" }));
  const changed = structuredClone(referencias);
  changed[1].assetId = ids[5];
  assert.equal(commercialPlan({ ...base, references: changed, view: "costas" }).issue, "changedProduct");
});

test("P6.3 · somente vista traseira segue para a segunda porta", () => {
  assert.equal(isBackResult(result), false);
  assert.equal(isBackResult({ ...result, data: { fittingView: "espelhos" } }), false);
  assert.equal(isBackResult({ ...result, data: { fittingView: "costas" } }), true);
});

const { videoViewPair, originalFrontNode } = await import("../src/lib/canvas/video-view-pair.ts");

test("P6.4 · recupera o par do pedido traseiro sem confundir a frente do produto", () => {
  const { node } = fittingBackBlock(graph, saved);
  const referencias = node.data.references.map(({groupId, ...ref}) => ({
    ...ref, grupoId: groupId, instrucaoPt: "", instrucaoEn: "",
  }));
  const rear = buildCanvasPrompt({ ...options, referencias, fittingView: "costas" });
  const found = fittingSource({ ...row, result_asset_id: ids[5], prompt_compiled: rear });
  assert.equal(found.frontAssetId, saved.assetId);
  assert.equal(saved.frontAssetId, null);
  assert.equal(videoViewPair(saved.assetId, found.frontAssetId, ids[5]), "match");
  assert.equal(videoViewPair(ids[0], found.frontAssetId, ids[5]), "different");
  assert.equal(videoViewPair(null, found.frontAssetId, ids[5]), "empty");
});

test("P6.4 · não sugere reconexão com outra foto, vídeo ou costas", () => {
  assert.equal(originalFrontNode(graph.nodes, ids[4]), result.id);
  assert.equal(originalFrontNode(graph.nodes, ids[0]), null);
  assert.equal(originalFrontNode([{...result, data:{ ...result.data, kind:"video" }}], ids[4]), null);
  assert.equal(originalFrontNode([{...result, data:{ ...result.data, fittingView:"costas" }}], ids[4]), null);
  assert.equal(videoViewPair(ids[4], null, ids[5]), "unknown");
  assert.equal(videoViewPair(ids[4], ids[5], ids[5]), "unknown");
});

const { FITTING_ACTIONS, readFittingAction, fittingMotionIssue, motionPreview } =
  await import("../src/lib/styles/fitting-motion.ts");
const { composeFittingMotion } = await import("../src/lib/styles/compose-fitting-motion.ts");
const { ChoiceRow } = await import("../src/components/nodes/choice-controls.tsx");

test("P6.5 · fluxo original sem chave e seleção acessível", () => {
  assert.equal(readFittingAction(undefined), null);
  assert.equal(readFittingAction("livre"), null);
  assert.equal(fittingMotionIssue(null, false), null);
  const labels = t.videoNode.fittingMotion;
  const rendered = renderToStaticMarkup(createElement(ChoiceRow, {
    label: labels.label, auto: labels.off, options: FITTING_ACTIONS, labels: labels.actions, value: null,
  }));
  assert.equal(rendered.match(/role="radio"/g)?.length, 6);
  assert.equal(rendered.match(/aria-checked="true"/g)?.length, 1);
  assert.ok(rendered.includes(labels.off));
});

for (const action of FITTING_ACTIONS) {
  test("P6.5 · " + action + " com e sem segunda vista", () => {
    for (const back of [null, "@Element1"]) {
      const output = composeFittingMotion(action, 5, "", back);
      const required = action === "costas" || action === "giro";
      assert.equal(output.ok, !required || !!back);
      assert.equal(!!fittingMotionIssue(action, !!back), !output.ok);
      if (!output.ok) continue;
      assert.ok(t.videoNode.fittingMotion.preview[output.audit.gesto]);
      assert.equal(output.audit.acao, action);
      assert.match(output.text, /5-second/);
      assert.equal(output.text.includes("@Element1"), !!back);
      assert.equal(output.text.includes("half turn"), action === "costas");
      assert.equal(output.text.includes("Turn once"), action === "giro");
      assert.match(output.text, /same hand/);
      const extra = composeFittingMotion(action, 8, "Move slowly.", back);
      assert.equal(extra.text.match(/Move slowly/g)?.length, 1);
      assert.equal(extra.audit.gesto, motionPreview(action, true));
      if (action === "auto") assert.doesNotMatch(extra.text, /Shift weight/);
    }
  });
}

test("P6.5 · teto do pedido preserva a instrução sem truncar", () => {
  const result = composeFittingMotion("lado", 4, "x".repeat(2480), null);
  assert.deepEqual(result, { ok: false, reason: "prompt_too_long" });
});

test("Gerar Vídeo · saldo, preço e diferença sem oferecer compra inexistente", async () => {
  const { VideoBalanceNotice } = await import("../src/components/nodes/block-parts.tsx");
  const render = balance => renderToStaticMarkup(createElement(VideoBalanceNotice, { balance, price: 420 }));
  const html = render(10);
  for (const label of ["Saldo insuficiente", "10 ⚡", "420 ⚡", "410 ⚡", 'href="/conta"']) assert.ok(html.includes(label));
  for (const balance of [null,420,9130]) assert.equal(render(balance),"");
  assert.ok(render(0).includes("Faltam"));
});
