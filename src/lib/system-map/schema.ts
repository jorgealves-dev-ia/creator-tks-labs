import { z } from "zod";

/**
 * The system map's shape — docs/mapa/mapa.json is validated against it by both
 * readers: the `/mapa` screen and `npm run mapa:conferir` (scripts/mapa-conferir.mts).
 *
 * Kept free of `@/` imports on purpose: the conferidor runs under plain Node
 * (type stripping), outside Next's module resolution.
 *
 * Plan: docs/plano-mapa-sistema.md.
 */

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/u, "id em minúsculas, com hífen");

export const NODE_STATUSES = ["done", "partial", "queued", "future", "parked"] as const;

export const nodeStatusSchema = z.enum(NODE_STATUSES);

export const docRefSchema = z.object({
  /** Path from the repository root, e.g. `docs/nodes-geracao.md` or `CLAUDE.md`. */
  file: z.string().min(1),
  /** Text that must appear in one of the file's headings. */
  section: z.string().min(1).optional(),
});

export const mapNodeSchema = z.object({
  id,
  zone: id,
  layers: z.array(id).min(1),
  title: z.string().min(1),
  /** One line, on the card. */
  short: z.string().min(1),
  status: nodeStatusSchema,
  /** The plan file that governs this piece, when there is one. */
  front: z.string().min(1).optional(),
  what: z.string().min(1),
  howToUse: z.string().min(1),
  notes: z.array(z.string().min(1)),
  /** Files from the repository root. */
  code: z.array(z.string().min(1)),
  /** Tables and database functions, by name. */
  db: z.array(z.string().min(1)),
  docs: z.array(docRefSchema),
  /** What is still pending, one line each. */
  missing: z.array(z.string().min(1)).optional(),
  /** The app route the "Abrir" button leads to. */
  screen: z.string().startsWith("/").optional(),
});

export const mapEdgeSchema = z.object({
  from: id,
  to: id,
  /** What travels along this link, in a few words. */
  label: z.string().min(1),
});

export const journeySchema = z.object({
  id,
  title: z.string().min(1),
  goal: z.string().min(1),
  steps: z.array(z.object({ node: id, text: z.string().min(1) })).min(1),
  after: z.string().min(1),
});

export const systemMapSchema = z.object({
  $comment: z.string().optional(),
  version: z.literal(1),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u),
  layers: z
    .array(
      z.object({
        id,
        title: z.string().min(1),
        description: z.string().min(1),
        /** Also draw, as context, the pieces this layer's pieces link to — the Futuro layer shows where each projection plugs in. */
        withNeighbours: z.boolean().optional(),
      }),
    )
    .min(1),
  zones: z.array(z.object({ id, title: z.string().min(1) })).min(1),
  nodes: z.array(mapNodeSchema).min(1),
  edges: z.array(mapEdgeSchema),
  journeys: z.array(journeySchema),
});

export type NodeStatus = z.infer<typeof nodeStatusSchema>;
export type MapNode = z.infer<typeof mapNodeSchema>;
export type MapEdge = z.infer<typeof mapEdgeSchema>;
export type Journey = z.infer<typeof journeySchema>;
export type SystemMap = z.infer<typeof systemMapSchema>;

/** The status words, the same in the screen and in docs/MAPA.md. */
export const STATUS_LABEL: Record<NodeStatus, { mark: string; text: string }> = {
  done: { mark: "✅", text: "feito" },
  partial: { mark: "🟡", text: "parcial" },
  queued: { mark: "⏳", text: "na fila" },
  future: { mark: "◌", text: "projeção" },
  parked: { mark: "⏸", text: "estacionado" },
};

/** Statuses that must not cite code: if the code exists, it is no longer a projection. */
export const STATUSES_WITHOUT_CODE: readonly NodeStatus[] = ["future", "parked"];
