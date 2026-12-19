"use client";

import { useEffect, useState } from "react";

import { getCharacterVersionSheet, listCharacterVersions } from "@/lib/entities/actions";
import { useEntitiesStore } from "@/lib/entities/store";
import type { CharacterEntity } from "@/lib/entities/types";
import { identityImageFor, type IdentityShot } from "@/lib/generation/identity-image";
import type { Mention } from "@/lib/generation/mentions";
import { t } from "@/lib/i18n/pt-BR";
import type { CommercialMode } from "@/lib/styles/commercial-mode";

type Anchor = {
  assetId: string | null;
  versionId: string | null;
  warning: string | null;
};

const empty: Anchor = { assetId: null, versionId: null, warning: null };
const copy = t.styles.commercial;
const errors = t.generation.errors;

/**
 * Only the active snapshot travels with the character. An explicit older
 * version must never display that snapshot while its own picture loads.
 * This advisory ID only numbers thumbnails and previews. As before, the
 * server resolves the mention independently at the time of generation.
 */
export function useCommercialAnchor(
  mode: CommercialMode | null,
  mentions: readonly Mention[],
  character: CharacterEntity | null,
  visual: string | null,
  shot: IdentityShot,
): Anchor {
  const first = mentions[0];
  const number = first?.versionNumber ?? null;
  const linked = useEntitiesStore((state) =>
    mode === "provador_virtual" && !!character && state.linkedIds.has(character.id),
  );
  const many = mentions.some((m) => m.handle !== first.handle);
  const mixed = mentions.some((m) => m.versionNumber === 0 || m.versionNumber !== number);
  const active = character?.activeVersion;
  const entityId = linked && !many && !mixed && number !== null && number !== active?.number
    ? character?.id ?? null
    : null;

  const [record, setRecord] = useState<{
    entityId: string;
    number: number;
    shot: IdentityShot;
    visual: string | null;
    anchor: Anchor;
  } | null>(null);

  useEffect(() => {
    if (!entityId || number === null) return;
    let cancelled = false;
    // A person typing @name@v12 should not pay a round trip for @name@v1.
    const timer = setTimeout(async () => {
      const fail = () => {
        if (!cancelled) {
          setRecord({ entityId, number, shot, visual, anchor: { ...empty, warning: copy.versionFailed } });
        }
      };
      try {
        const cached = useEntitiesStore.getState().versions[entityId];
        const byNumber = (row: { number: number }) => row.number === number;
        const version = cached?.find(byNumber) ??
          (await listCharacterVersions(entityId)).find(byNumber);
        if (cancelled) return;
        if (!version) return fail();
        const result = await getCharacterVersionSheet(version.id);
        if (cancelled) return;
        if (!result.ok) return fail();

        setRecord({
          entityId,
          number,
          shot,
          visual,
          anchor: {
            versionId: version.id,
            // Re-evaluate the selected angle against this frozen version.
            assetId: identityImageFor(
              result.sheet,
              shot,
              visual !== null && result.sheet.visuais.some((entry) => entry.chave === visual)
                ? visual
                : null,
            )?.assetId ?? null,
            warning: null,
          },
        });
      } catch {
        fail();
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [entityId, number, visual, shot]);

  if (!mode || !first || mode === "catalogo_produto") return empty;
  if (many) return { ...empty, warning: errors.multipleCharacters };
  if (mixed) return { ...empty, warning: copy.mixedVersions };
  if (!character || !linked) {
    const [prefix, suffix] = character
      ? [errors.notLinkedPrefix, errors.notLinkedSuffix]
      : [errors.unknownHandlePrefix, errors.unknownHandleSuffix];
    return { ...empty, warning: `${prefix} @${first.handle} ${suffix}` };
  }
  if (entityId) {
    return record?.entityId === entityId && record.number === number && record.shot === shot && record.visual === visual
      ? record.anchor
      : { ...empty, warning: copy.versionLoading };
  }
  if (!active) {
    return {
      ...empty,
      warning: `${errors.noVersionPrefix} @${first.handle} ${errors.noVersionSuffix}`,
    };
  }
  return {
    versionId: active.id,
    assetId: identityImageFor(active.sheet, shot, visual)?.assetId ?? null,
    warning: null,
  };
}
