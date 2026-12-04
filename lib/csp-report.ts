/**
 * Normalises a CSP violation report before it reaches the log.
 *
 * Two wire shapes exist:
 *
 *  - `application/csp-report` — the CSP2 shape, `{ "csp-report": { ... } }`
 *    with kebab-case field names.
 *  - `application/reports+json` — the Reporting API shape, an array of
 *    `{ type: "csp-violation", body: { ... } }` with camelCase field names.
 *
 * The raw report is attacker-controlled. A page can be made to violate CSP
 * with a URL that carries a token, and a crafted request can carry any field at
 * all. Everything that leaves this module is therefore bounded to the fields
 * that identify the violation, and URLs keep only their origin and path —
 * query strings and fragments are dropped.
 */

export interface CspViolation {
  documentUri: string;
  violatedDirective: string;
  effectiveDirective: string;
  blockedUri: string;
  sourceFile: string;
  lineNumber: number | null;
  disposition: string;
}

/** Longest URL kept in a log line. Real document URLs are far shorter. */
const MAX_URL = 300;
/** Longest directive name kept. CSP directive names are short. */
const MAX_DIRECTIVE = 80;
/** One request may carry several reports; keeping five is plenty to act on. */
const MAX_REPORTS = 5;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Keep origin + path for an absolute http(s) URL; drop the query and fragment,
 * which are the parts that can carry a preview secret or a signed token.
 * Non-URL values (`inline`, `eval`, `data:`) are kept as a bounded literal.
 */
function cleanUrl(value: unknown): string {
  const raw = text(value, 1000);
  if (!raw) return "";

  if (/^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      return `${parsed.origin}${parsed.pathname}`.slice(0, MAX_URL);
    } catch {
      // Malformed but still starts with http(s): fall through to the literal.
    }
  }

  return raw.split(/[?#]/)[0].slice(0, MAX_URL);
}

/** Directive names are a small alphabet; anything else is not a directive. */
function directive(value: unknown): string {
  const cleaned = text(value, MAX_DIRECTIVE).replace(/[^a-z0-9-]/gi, "");
  return cleaned || "unknown";
}

function lineNumber(value: unknown): number | null {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : null;
}

/** Reads the first present key from an untrusted record. */
function pick(record: unknown, ...keys: string[]): unknown {
  if (!record || typeof record !== "object" || Array.isArray(record)) return undefined;
  const source = record as Record<string, unknown>;
  for (const key of keys) {
    if (source[key] !== undefined) return source[key];
  }
  return undefined;
}

function normalize(record: unknown): CspViolation | null {
  const documentUri = cleanUrl(pick(record, "document-uri", "documentURL"));
  const violatedDirective = directive(pick(record, "violated-directive", "violatedDirective"));
  const effectiveDirective = directive(pick(record, "effective-directive", "effectiveDirective"));
  const blockedUri = cleanUrl(pick(record, "blocked-uri", "blockedURL"));
  const sourceFile = cleanUrl(pick(record, "source-file", "sourceFile"));

  // A report that names no directive and no blocked resource says nothing
  // about what broke, so it is not worth a log line.
  if (violatedDirective === "unknown" && effectiveDirective === "unknown" && !blockedUri) {
    return null;
  }

  return {
    documentUri,
    violatedDirective,
    effectiveDirective,
    blockedUri,
    sourceFile,
    lineNumber: lineNumber(pick(record, "line-number", "lineNumber")),
    disposition: text(pick(record, "disposition"), 20) || "enforce",
  };
}

/**
 * Extracts the violations from a parsed report body, in either wire shape.
 * Returns at most five; an empty array means the body was not a usable report.
 */
export function parseCspReports(payload: unknown): CspViolation[] {
  if (Array.isArray(payload)) {
    const out: CspViolation[] = [];
    for (const entry of payload) {
      if (out.length >= MAX_REPORTS) break;
      if (pick(entry, "type") !== "csp-violation") continue;
      const violation = normalize(pick(entry, "body"));
      if (violation) out.push(violation);
    }
    return out;
  }

  // The legacy envelope, or a bare report body from a browser that sent one.
  const violation = normalize(pick(payload, "csp-report") ?? payload);
  return violation ? [violation] : [];
}
