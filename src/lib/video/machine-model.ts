import { motionModel } from "@/lib/video/motion-models";

/**
 * Which video model the Máquina animates with — one rule, in one place.
 *
 * The Máquina has no model picker yet: it uses the catalogue's default, or the
 * first ready model when none is marked. That sentence used to live only inside
 * `machine-node.tsx`, and it was enough while the catalogue sold one video
 * model. On 2026-12-14 the catalogue opened (Kling 3 and 4, Seedance, Veo), and
 * a second reader appeared: the script engine, which must write scenes only in
 * durations **this** model sells — not in every duration some enabled model
 * happens to sell. A scene of 8 seconds is animable by Veo and dead for a
 * Máquina that animates with a 5-second model.
 *
 * Pure, and typed loosely on purpose: the screen holds `CatalogProvider`s and so
 * does the server, and neither should need a cast to ask the same question.
 */
export function machineVideoModel<Model extends { isDefault: boolean; slug?: string }>(
  providers: readonly { status: string; models: readonly Model[] }[],
): Model | null {
  const models = providers
    .filter((provider) => provider.status === "ready")
    .flatMap((provider) => provider.models).filter((model) => motionModel(model.slug) === null);

  return models.find((model) => model.isDefault) ?? models[0] ?? null;
}
