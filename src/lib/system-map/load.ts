import raw from "../../../docs/mapa/mapa.json";

import { systemMapSchema, type SystemMap } from "./schema";

/**
 * The map, read from its single source and validated. A map that does not parse
 * is a build-time problem, not something to render around: `parse` throws, and
 * `npm run mapa:conferir` would have said the same thing first.
 */
export function loadSystemMap(): SystemMap {
  return systemMapSchema.parse(raw);
}
