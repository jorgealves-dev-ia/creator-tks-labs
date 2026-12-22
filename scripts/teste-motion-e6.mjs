// Offline. The only queue in this process is a recorder.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import ts from "typescript";

registerHooks({
  resolve(id, ctx, next) {
    if (id === "@/lib/supabase/admin") return {shortCircuit:true,url:"data:text/javascript,export const createSupabaseAdminClient=()=>globalThis.fakeDelivery"};
    if (id === "@/lib/supabase/server")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const createSupabaseServerClient=()=>globalThis.fakeStorage",
      };
    if (id === "server-only") return { shortCircuit: true, url: "data:text/javascript,export{}" };
    if (id === "@/lib/providers/fal-queue")
      return {
        shortCircuit: true,
        url:
          "data:text/javascript," +
          encodeURIComponent(
            "export const downloadFile=null,looksRefused=null,readQueueStatus=null,submitToQueue=async req=>req;",
          ),
      };
    if (id.startsWith("@/"))
      return next(
        new URL("../src/" + id.slice(2) + (id.endsWith(".json") ? "" : ".ts"), import.meta.url).href,
        ctx,
      );
    if (id.startsWith(".") && ctx.parentURL?.endsWith(".ts") && !id.endsWith(".ts")) return next(id + ".ts", ctx);
    return next(id, ctx);
  },
  load(url, ctx, next) {
    if (url.endsWith(".json") && url.includes("/src/"))
      return {
        shortCircuit: true,
        format: "module",
        source: "export default " + readFileSync(new URL(url), "utf8"),
      };
    if (!url.endsWith(".ts") || !url.includes("/src/")) return next(url, ctx);
    return {
      shortCircuit: true,
      format: "module",
      source: ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      }).outputText,
    };
  },
});
const { clipPath, categories, motionSeconds, savedSchema } =
  await import("../src/lib/video/motion-control-model.ts");
const { MOTION_MODELS, motionModel } = await import("../src/lib/video/motion-models.ts");
const MOTION_ROUTE = "fal-ai/kling-video/v2.6/standard/motion-control";
const { falVideoProvider } = await import("../src/lib/providers/fal.ts");
const { resolvePortConnection, drawnPort } = await import("../src/lib/canvas/ports.ts");
const { useCanvasStore } = await import("../src/lib/canvas/store.ts");
const { machineVideoModel } = await import("../src/lib/video/machine-model.ts");

test("E6 · limites, categorias e referências privadas", () => {
  for (const s of [3, 30.01, 31, 0, 5.1]) assert.equal(motionSeconds.safeParse(s).success, false);
  for (let s = 4; s <= 30; s++) assert.equal(motionSeconds.parse(s), s);
  for (const c of ["Unboxing", "POV", "No Face"]) assert.ok(categories.includes(c));
  assert.throws(() => clipPath("a", "../b"));
  const id = crypto.randomUUID();
  assert.notEqual(clipPath("a", id), clipPath("b", id));
  const item = {
    name: "Abrir",
    category: "POV",
    clipId: id,
    id,
    seconds: 30,
    angle: "alto",
    hook: "Caixa",
    sequence: "Abrir e mostrar",
    favorite: true,
  };
  assert.deepEqual(savedSchema.parse({ ...item, url: "invalid" }), item);
});
test("E6 · fio único de movimento, preservando a partida", () => {
  const nodes = ["input-motion", "video-generator", "generator", "input-motion"].map((type, i) => ({
    type,
    id: String(i),
    data: i === 1 ? { sourceAssetId: "a" } : {},
    position: { x: 0, y: 0 },
  }));
  const wire = { source: "0", target: "1", targetHandle: "porta-movimento", sourceHandle: null };
  assert.equal(resolvePortConnection(nodes, { ...wire, targetHandle: "porta-texto" }).kind, "refuse");
  const result = resolvePortConnection(nodes, wire);
  assert.equal(result.kind, "pass");
  assert.equal(drawnPort("video-generator", result.connection, nodes[0]).id, "movimento");
  useCanvasStore.setState({ nodes, edges: [] });
  for (const patch of [{ target: "2" }, {}, { source: "3" }])
    useCanvasStore.getState().onConnect({ ...result.connection, ...patch });
  assert.equal(useCanvasStore.getState().edges.length, 1);
  assert.equal(useCanvasStore.getState().nodes[1].data.sourceAssetId, "a");
  for (const { slug } of MOTION_MODELS)
    assert.equal(machineVideoModel([{ status: "ready", models: [{ slug, isDefault: true }] }]), null);
});
test("E6 · fila simulada, orientação pelo vídeo, áudio desligado", async () => {
  const input = {
    motionVideo: "https://storage.example.invalid/clip.mp4?token=mock",
    image: { mimeType: "image/png", base64: "AA==" },
    durationSeconds: 30,
    prompt: "",
    withAudio: false,
    aspectRatio: null,
  };
  const send = (patch = {}, slug = MOTION_ROUTE) =>
    falVideoProvider.submitVideo({ model: { slug }, input: { ...input, ...patch }, webhookUrl: "mock" });
  const req = await send();
  assert.equal(req.endpoint, MOTION_ROUTE);
  assert.deepEqual(req.input, {
    image_url: "data:image/png;base64,AA==",
    video_url: input.motionVideo,
    character_orientation: "video",
    keep_original_sound: false,
  });
  for (const patch of [{ motionVideo: "data:video/mp4;base64,AA==" }, { motionVideo: null }, { durationSeconds: 31 }, { withAudio: true }, { secondView: {} }])
    await assert.rejects(send(patch));
  await assert.rejects(send({}, "other"));
});

test("E6 · biblioteca privada, renomear, favoritar e remover sem quebrar a cópia", async () => {
  const { storeMotion, listMotions, forgetMotion } = await import("../src/lib/video/motion-library-actions.ts");
  let uid = "a";
  const objects = new Map();
  const bucket = {
    exists: async (path) => ({ data: objects.has(path) }),
    upload: async (path, value) => {
      objects.set(path, value);
      return {};
    },
    download: async (path) => ({ data: new Blob([objects.get(path)]) }),
    remove: async (paths) => {
      paths.forEach((p) => objects.delete(p));
      return {};
    },
    list: async (folder) => ({
      data: Array.from(objects.keys())
        .filter((p) => p.startsWith(folder + "/"))
        .map((p) => ({ name: p.split("/").at(-1) })),
    }),
  };
  globalThis.fakeStorage = {
    auth: { getClaims: async () => ({ data: { claims: { sub: uid } } }) },
    storage: { from: () => bucket },
  };
  const item = {
    name: "Abrir",
    category: "Unboxing",
    clipId: crypto.randomUUID(),
    id: crypto.randomUUID(),
    seconds: 30,
    angle: "alto",
    hook: "Caixa",
    sequence: "Abrir e mostrar",
    favorite: false,
  };
  const path = clipPath(uid, item.clipId);
  objects.set(path, "mp4");
  assert.equal(await storeMotion(item), true);
  const [original] = await listMotions();
  assert.deepEqual(original, item);
  uid = "b";
  assert.equal(await storeMotion(item), false);
  assert.deepEqual(await listMotions(), []);
  uid = "a";
  const updated = { ...item, favorite: true, name: "Caixa" };
  assert.equal(await storeMotion(updated), true);
  assert.deepEqual(await listMotions(), [updated]);
  assert.equal(original.name, "Abrir");
  assert.equal(await forgetMotion(item.id), true);
  assert.deepEqual(await listMotions(), []);
  assert.ok(objects.has(path));
});

test("E6 · cópia privada do trecho validado e link HTTPS temporário",async()=>{
 const {motionDeliveryUrl,deliveryPath}=await import("../src/lib/video/motion-delivery-url.ts");
 const id=crypto.randomUUID(),clip=new Blob(["clip"]);
 let uploaded=false;
 const bucket={
  upload:async(path,body,opts)=>{assert.equal(path,deliveryPath(id));assert.equal(body,clip);assert.equal(opts.upsert,false);uploaded=true;return {}},
  createSignedUrl:async(path,ttl)=>{assert.ok(uploaded);assert.equal(ttl,3600);return {data:{signedUrl:"https://storage.example.invalid/"+path}}}
 };
 globalThis.fakeDelivery={storage:{from:()=>bucket}};
 assert.equal(await motionDeliveryUrl(id,clip),"https://storage.example.invalid/"+deliveryPath(id));
 bucket.upload=async()=>({error:true});
 await assert.rejects(motionDeliveryUrl(id,clip));
 assert.throws(()=>deliveryPath("../other"));
});

test("E6 · recorte conserva a base, com coordenadas pares para MP4", async () => {
  const { cropBox } = await import("../src/lib/video/compare-video-player.ts");
  assert.deepEqual(cropBox(720, 1280, 100, 100), { width:720,height:1280,left:0,top:0 });
  assert.deepEqual(cropBox(720, 1280, 114, 100), { width:630,height:1122,left:44,top:158 });
  for (const zoom of [101, 114, 160]) {
    for (const y of [0, 35, 100]) {
      const c = cropBox(1920,1080,zoom,y);
      assert.ok(c.width + c.left <= 1920 && c.height + c.top <= 1080);
      assert.ok(Object.values(c).every(v => v >= 0 && v % 2 === 0));
    }
  }
});

test("E6 · selfie preserva o texto e orienta olhar e telefone", async () => {
  const { selfieDirection } = await import("../src/lib/video/motion-control-model.ts");
  assert.match(selfieDirection(""), /same phone.*same hand.*eyes.*screen.*occlusion/);
  assert.equal(selfieDirection("Turn slowly."), "Turn slowly. " + selfieDirection(""));
});

test("E6 · comparação privada usa o fluxo e o trecho registrados na geração", async () => {
  const { comparisonSources } = await import("../src/lib/video/compare-video-source.ts");
  const id = crypto.randomUUID(), clip = crypto.randomUUID(), prev = crypto.randomUUID();
  const current = { workflow_id:"w",project_id:"p",created_at:"now",params:{ motion_clip_id:clip } };
  const uid = crypto.randomUUID();
  let earlier = prev;
  globalThis.fakeStorage = {
    auth: { getClaims: async () => ({data:{claims:{sub:uid}}}) },
    from(table) {
      const filters = {};
      return {
        eq(k,v){ filters[k] = v;return this; },
        select(){return this;}, not(){return this;}, neq(){return this;},
        lt(k,v){assert.equal(k,"created_at");assert.equal(v,current.created_at);return this;},
        order(k,v){assert.equal(k,"created_at");assert.equal(v.ascending,false);return this;},
        limit(n){assert.equal(n,1);return this;},
        maybeSingle(){ assert.equal(filters.result_asset_id,id);assert.equal(filters.user_id,uid);return {data:current}; },
        then(done){
          assert.equal(table,"generations");
          assert.deepEqual(filters,{user_id:uid,project_id:"p",status:"succeeded",media_kind:"video",workflow_id:"w"});
          done({data: earlier ? [{result_asset_id:earlier}] : []});
        },
        in(k,ids){
          assert.equal(table,"assets");assert.equal(filters.user_id,uid);
          return {data:ids.map(id=>({id,storage_path:uid+"/video/"+id}))};
        }
      };
    },
    storage:{from:()=>({createSignedUrls:async paths=>({data:paths.map(path=>({path,signedUrl:path}))})})}
  };
  assert.deepEqual(await comparisonSources(id),{
    result:uid+"/video/"+id,previous:uid+"/video/"+prev,reference:clipPath(uid,clip)
  });
  earlier=null;
  assert.equal((await comparisonSources(id)).previous,null);
  current.params={};
  assert.equal((await comparisonSources(id)).reference,null);
  globalThis.fakeStorage.auth.getClaims = async () => ({data:null});
  await assert.rejects(comparisonSources(id), /session/);
});

test("M1 · o pedido de cada modelo, campo a campo", async () => {
  const video = "https://storage.example.invalid/clip.mp4?token=mock";
  const image = "data:image/png;base64,AA==";
  const kling = { image_url: image, video_url: video, character_orientation: "video", keep_original_sound: false };
  const wanted = {
    "fal-ai/kling-video/v2.6/standard/motion-control": kling,
    "fal-ai/kling-video/v2.6/pro/motion-control": kling,
    "fal-ai/kling-video/v3/standard/motion-control": kling,
    "fal-ai/kling-video/v3/pro/motion-control": kling,
    "fal-ai/bytedance/dreamactor/v2": { image_url: image, video_url: video, trim_first_second: true },
    "fal-ai/wan-motion": { image_url: image, video_url: video, adapt_motion: true, enhance_identity: false },
  };
  assert.deepEqual(MOTION_MODELS.map((m) => m.slug).sort(), Object.keys(wanted).sort());
  for (const [slug, body] of Object.entries(wanted)) {
    const send = (patch = {}) =>
      falVideoProvider.submitVideo({
        model: { slug },
        input: { motionVideo: video, image: { mimeType: "image/png", base64: "AA==" }, durationSeconds: 8, prompt: "", withAudio: false, aspectRatio: null, ...patch },
        webhookUrl: "mock",
      });
    const req = await send();
    assert.equal(req.endpoint, slug);
    assert.deepEqual(req.input, body);
    if (motionModel(slug).readsText) assert.deepEqual((await send({ prompt: "Look down." })).input, { ...body, prompt: "Look down." });
    else await assert.rejects(send({ prompt: "Look down." }));
    for (const patch of [{ motionVideo: undefined }, { withAudio: true }, { secondView: {} }, { aspectRatio: "9:16" }, { durationSeconds: 3 }, { durationSeconds: 31 }])
      await assert.rejects(send(patch));
    // Kling 3 shares the prefix of a route that takes the back picture. This one does not.
    assert.equal(falVideoProvider.secondViewMention(slug), null);
  }
  assert.equal(falVideoProvider.secondViewMention("fal-ai/kling-video/v3/pro/image-to-video"), "@Element1");
  assert.equal(motionModel("fal-ai/kling-video/v3/pro/image-to-video"), null);
});

test("M1 · a foto cabe no modelo, ou é recusada antes do saldo", async () => {
  const { motionImage } = await import("../src/lib/video/motion-image.ts");
  const { default: sharp } = await import("sharp");
  const make = async (width, height, format = "png", noise = false) => {
    const base = noise
      ? sharp((await import("node:crypto")).randomBytes(width * height * 3), { raw: { width, height, channels: 3 } })
      : sharp({ create: { width, height, channels: 3, background: "#a66" } });
    return { mimeType: "image/" + format, base64: (await base.toFormat(format).toBuffer()).toString("base64") };
  };
  const actor = motionModel("fal-ai/bytedance/dreamactor/v2");
  const std = motionModel(MOTION_ROUTE);
  const small = await make(400, 700);
  assert.equal(await motionImage(small, std), small);
  assert.equal(await motionImage(small, actor), null);
  assert.equal(await motionImage(await make(400, 1100), std), null);
  assert.equal(await motionImage({ mimeType: "image/png", base64: "AA==" }, std), null);
  const webp = await make(720, 1280, "webp");
  assert.equal(await motionImage(webp, std), webp);
  assert.equal((await motionImage(webp, actor)).mimeType, "image/jpeg");
  const heavy = await make(1536, 2752, "png", true);
  const fitted = Buffer.from((await motionImage(heavy, actor)).base64, "base64");
  const meta = await sharp(fitted).metadata();
  assert.ok(fitted.length <= actor.maxImageBytes && meta.height === 1920 && Math.min(meta.width, meta.height) >= 480);
});

test("M1 · o nome da linha na janela de modelos", async () => {
  const { splitModelName } = await import("../src/lib/video/video-options.ts");
  const label = (name, line) => splitModelName(name, line).lineLabel;
  assert.equal(label("Kling 3.0 Motion Control Pro", "kling-motion"), "Kling");
  assert.equal(label("DreamActor 2", "dreamactor-motion"), "DreamActor");
  assert.equal(label("Wan Motion", "wan-motion"), "Wan");
  assert.deepEqual(splitModelName("Kling 4.0 Flash", "kling"), { lineLabel: "Kling", versionLabel: "4.0 Flash" });
});
