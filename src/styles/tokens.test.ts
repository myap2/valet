import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const tokens = readFileSync(resolve(process.cwd(), "src/styles/tokens.css"), "utf8");
const tokenMap = new Map(
  [...tokens.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]),
);

function resolveColor(token: string): string {
  const value = tokenMap.get(token);
  if (!value) throw new Error(`Missing ${token}`);

  const reference = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return reference ? resolveColor(reference) : value;
}

function luminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)?.map((part) => Number.parseInt(part, 16) / 255);
  if (!channels || channels.length !== 3) throw new Error(`Expected hexadecimal color, received ${hex}`);

  const [red, green, blue] = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("runtime token contrast", () => {
  it("keeps danger ink readable on ticket and mist surfaces", () => {
    const dangerInk = resolveColor("--color-danger-ink");

    expect(contrast(dangerInk, resolveColor("--color-ticket"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dangerInk, resolveColor("--color-mist"))).toBeGreaterThanOrEqual(4.5);
  });

  it("uses a Ticket Stock offset and a visible focus ring on solid action surfaces", () => {
    expect(resolveColor("--focus-offset")).toBe(resolveColor("--color-ticket"));

    for (const surface of ["--color-dispatch", "--color-night"]) {
      expect(contrast(resolveColor("--focus-ring"), resolveColor(surface))).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps the global scrollbar thumb visible against its track", () => {
    expect(contrast(resolveColor("--scrollbar-thumb"), resolveColor("--scrollbar-track"))).toBeGreaterThanOrEqual(3);
  });
});
