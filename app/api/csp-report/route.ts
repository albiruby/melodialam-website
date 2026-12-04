import { NextResponse } from "next/server";
import { parseCspReports } from "@/lib/csp-report";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Receives CSP violation reports.
 *
 * The endpoint is public by necessity: a browser posts here when a page tries
 * to load something the policy blocks. That makes it a free write into the log,
 * so it is bounded on three sides — a per-client rate limit, a body cap, and a
 * normaliser that keeps only the fields that identify the violation. The raw
 * report is never logged: its URLs can carry a preview secret or a signed
 * token, and a crafted one can carry anything at all.
 *
 * Every accepted report answers 204. Browsers do not retry a failed report, so
 * a detailed error would only tell a scanner how the parser works.
 */

/** A CSP report is well under a kilobyte; 16 KB leaves room for a batch. */
const MAX_BODY_BYTES = 16 * 1024;

/**
 * Reports arrive in bursts when one page breaks. Thirty a minute from one
 * client is enough to see the violation without letting a script fill the log.
 */
const REPORTS_PER_WINDOW = 30;
const WINDOW_MS = 60 * 1000;

const NO_STORE = { "cache-control": "no-store" } as const;

/**
 * Reads at most `cap` bytes. A declared Content-Length is checked first, and
 * the stream is counted as it is read so a chunked body without that header
 * cannot grow the buffer past the cap.
 */
async function readCapped(request: Request, cap: number): Promise<string | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > cap) return null;

  const body = request.body;
  if (!body) return "";

  const reader = body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let value = "";

  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > cap) {
        await reader.cancel();
        return null;
      }
      value += decoder.decode(chunk.value, { stream: true });
    }
    return value + decoder.decode();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const limit = await rateLimit(`csp:${clientIp(request)}`, REPORTS_PER_WINDOW, WINDOW_MS);
  if (!limit.ok) {
    return new NextResponse(null, {
      status: 429,
      headers: { ...NO_STORE, "retry-after": String(limit.retryAfter) },
    });
  }

  const raw = await readCapped(request, MAX_BODY_BYTES);
  if (raw === null) {
    return new NextResponse(null, { status: 413, headers: NO_STORE });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new NextResponse(null, { status: 400, headers: NO_STORE });
  }

  const reports = parseCspReports(payload);
  if (reports.length > 0) {
    console.warn("[csp-report]", JSON.stringify(reports));
  }

  return new NextResponse(null, { status: 204, headers: NO_STORE });
}
