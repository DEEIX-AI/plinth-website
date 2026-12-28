import assert from "node:assert/strict";
import test from "node:test";
import { withDownloadAttribution } from "../src/lib/attribution.ts";
import { bootstrapScript } from "../src/lib/bootstrap.ts";

test("withDownloadAttribution decorates installer URLs only", () => {
  const attr = { source: "xiaohongshu", medium: "social", campaign: "v012" };
  assert.equal(
    withDownloadAttribution(
      "https://dl.plinthwrite.com/v0.1.2/Plinth-0.1.2-macos-arm64.dmg?src=site",
      attr,
    ),
    "https://dl.plinthwrite.com/v0.1.2/Plinth-0.1.2-macos-arm64.dmg?src=site&ref=xiaohongshu&campaign=v012",
  );
  assert.equal(
    withDownloadAttribution("https://dl.plinthwrite.com/v0.1.2/SHA256SUMS", attr),
    "https://dl.plinthwrite.com/v0.1.2/SHA256SUMS",
  );
  assert.equal(
    withDownloadAttribution(
      "https://dl.plinthwrite.com/v0.1.2/Plinth-0.1.2-macos-arm64.dmg?src=site",
      { source: "direct", medium: "direct", campaign: "" },
    ),
    "https://dl.plinthwrite.com/v0.1.2/Plinth-0.1.2-macos-arm64.dmg?src=site",
  );
});

test("browser bootstrap parses cleanly", () => {
  assert.doesNotThrow(() => new Function(bootstrapScript));
});
