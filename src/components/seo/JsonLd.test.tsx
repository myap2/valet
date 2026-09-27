import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { JsonLd } from "./JsonLd";
import { siteStructuredData } from "../../lib/seo/structured-data";

it("prevents script breakout while preserving the original structured data", () => {
  const name = '</script><script>alert("unsafe")</script>';
  const markup = renderToStaticMarkup(<JsonLd id="organization" nonce="test-nonce" data={{
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://example.com/#organization",
    url: "https://example.com/",
    name,
    description: "Test organization",
  }} />);
  const document = new DOMParser().parseFromString(markup, "text/html");
  expect(document.querySelectorAll("script")).toHaveLength(1);
  expect(document.querySelector("script")?.getAttribute("nonce")).toBe("test-nonce");
  expect(JSON.parse(document.querySelector("script")!.textContent!).name).toBe(name);
});

it("connects the website publisher to a stable organization identity", () => {
  const data = siteStructuredData(new URL("https://redrockvalet.com/"));
  expect(data).toMatchObject({
    "@graph": [
      { "@type": "Organization", "@id": "https://redrockvalet.com/#organization" },
      { "@type": "WebSite", publisher: { "@id": "https://redrockvalet.com/#organization" } },
    ],
  });
});
