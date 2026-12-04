import { describe, expect, it } from "vitest";
import { parseCspReports } from "./csp-report";

describe("parseCspReports", () => {
  it("reads the legacy csp-report envelope", () => {
    const [report, ...rest] = parseCspReports({
      "csp-report": {
        "document-uri": "https://melodialam-website.vercel.app/stories/contoh",
        "violated-directive": "img-src",
        "effective-directive": "img-src",
        "blocked-uri": "https://evil.example/a.png",
        "source-file": "https://melodialam-website.vercel.app/_next/static/app.js",
        "line-number": 42,
        disposition: "enforce",
      },
    });

    expect(rest).toHaveLength(0);
    expect(report).toEqual({
      documentUri: "https://melodialam-website.vercel.app/stories/contoh",
      violatedDirective: "img-src",
      effectiveDirective: "img-src",
      blockedUri: "https://evil.example/a.png",
      sourceFile: "https://melodialam-website.vercel.app/_next/static/app.js",
      lineNumber: 42,
      disposition: "enforce",
    });
  });

  it("reads the Reporting API array shape", () => {
    const reports = parseCspReports([
      {
        type: "csp-violation",
        body: {
          documentURL: "https://melodialam-website.vercel.app/",
          violatedDirective: "script-src-elem",
          effectiveDirective: "script-src-elem",
          blockedURL: "inline",
          lineNumber: 7,
          disposition: "report",
        },
      },
      { type: "deprecation", body: { id: "ignored" } },
    ]);

    expect(reports).toHaveLength(1);
    expect(reports[0]?.blockedUri).toBe("inline");
    expect(reports[0]?.disposition).toBe("report");
  });

  it("drops query strings and fragments from URLs", () => {
    const [report] = parseCspReports({
      "csp-report": {
        "violated-directive": "connect-src",
        "blocked-uri": "https://api.example/path?token=rahasia#frag",
        "document-uri": "https://melodialam-website.vercel.app/preview?secret=abc",
      },
    });

    expect(report?.blockedUri).toBe("https://api.example/path");
    expect(report?.documentUri).toBe("https://melodialam-website.vercel.app/preview");
  });

  it("bounds every field and the number of reports", () => {
    const reports = parseCspReports(
      Array.from({ length: 20 }, () => ({
        type: "csp-violation",
        body: {
          "violated-directive": `img-src${"x".repeat(500)}`,
          "blocked-uri": `https://example.com/${"a".repeat(900)}`,
        },
      })),
    );

    expect(reports).toHaveLength(5);
    expect(reports[0]?.violatedDirective.length).toBeLessThanOrEqual(80);
    expect(reports[0]?.blockedUri.length).toBeLessThanOrEqual(300);
    expect(reports[0]?.violatedDirective).not.toContain("x".repeat(100));
  });

  it("ignores a body with nothing to act on", () => {
    expect(parseCspReports({ hello: "world" })).toEqual([]);
    expect(parseCspReports(null)).toEqual([]);
    expect(parseCspReports("not json")).toEqual([]);
  });
});
