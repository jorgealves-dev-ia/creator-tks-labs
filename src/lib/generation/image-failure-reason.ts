import type { CanvasGenerationFailure } from "@/lib/generation/canvas-contract";
import type { ProviderError } from "@/lib/providers/types";

/**
 * Image adapters also serve the canonical sheet generator. Its "refused" kind
 * controls a fallback there and deliberately includes empty responses. The
 * canvas needs a narrower diagnosis without changing that behaviour.
 *
 * Match error fields or a standalone provider message, not arbitrary words
 * such as "policy" inside input echoed by a provider. Both adapters can pass
 * partial JSON (fal truncates at 400 characters, Google prefixes the status).
 * Only a closed reason code ever leaves this function.
 */
export function imageFailureReason(
  error: Pick<ProviderError, "kind" | "message" | "detail">,
): CanvasGenerationFailure {
  if (error.kind === "not_configured") return "not_configured";
  if (error.kind === "account" || error.kind === "invalid_answer") return "provider_failure";

  const detail = error.detail ?? "";
  const fields = /"(?:code|type|finish_?reason|reason|status|message|msg|detail)"\s*:\s*"([^"\\]*)/gi;
  const signals = [
    detail.trim().replace(/^(?:HTTP )?\d{3}\s+/i, ""),
    ...Array.from(detail.matchAll(fields), (match) => match[1].trim()),
  ];
  const has = (pattern: RegExp) => signals.some((signal) => pattern.test(signal));

  if (
    has(/^(?:content_policy_violation|content_blocked|(?:image_)?(?:safety|prohibited_content|recitation)|blocklist|spii)$/i) ||
    has(/^(?:image generation |request )?blocked (?:by|due to) (?:a |the )?(?:safety|content policy|content filter|prohibited content)\b/i) ||
    has(/^(?:the |your )?(?:input |output )?content (?:was |is )?flagged by a content checker\b/i)
  ) {
    return "refused";
  }
  if (has(/^(?:invalid_image|invalid_image_format|unsupported_image_format|image_parse_error)$/i)) {
    return "invalid_image";
  }
  if (has(/^(?:image_other|(?:image generation |request )?blocked(?: for unspecified reasons)?[.!]?(?:$| Please\b))/i)) {
    return "blocked";
  }
  if (
    has(/^(?:no_image|no_media_generated)$/i) ||
    (error.kind === "refused" && error.message === "the provider returned no image")
  ) {
    return "no_image";
  }
  if (
    has(/^(?:timeout(?:error)?|deadline[_ ]exceeded|gateway timeout|request timed out|the operation was aborted due to timeout|etimedout)\b/i) ||
    /^the provider returned (?:408|504)$/.test(error.message)
  ) {
    return "provider_timeout";
  }
  return "provider_failure";
}
