import { describe, expect, it } from "vitest";

import { evaluateReleaseReadiness, getPreviewReleaseConfig } from "./check-release.mjs";

describe("release readiness", () => {
  it("blocks the current frontend preview with actionable launch findings", () => {
    const report = evaluateReleaseReadiness(getPreviewReleaseConfig({}));

    expect(report.ready).toBe(false);
    expect(report.findings).toEqual(expect.arrayContaining([
      expect.stringMatching(/SITE_LAUNCH_READY/),
      expect.stringMatching(/site URL/i),
      expect.stringMatching(/placeholder/i),
      expect.stringMatching(/quote gateway/i),
      expect.stringMatching(/contact gateway/i),
    ]));
  });

  it("accepts a complete non-preview release configuration", () => {
    const report = evaluateReleaseReadiness({
      launchReady: "true",
      siteUrl: "https://valet.example",
      placeholderBranding: false,
      quoteGatewayReady: true,
      contactGatewayReady: true,
    });

    expect(report).toEqual({ ready: true, findings: [] });
  });
});
