import { strict as assert } from "node:assert";
import { test } from "node:test";
import { insideDocs, repoPathOf } from "../src/lib/doc-links.ts";

test("links inside docs/ resolve to paths inside docs/", () => {
  assert.equal(repoPathOf("", "config.md"), "docs/config.md");
  assert.equal(repoPathOf("comparison", "../config.md"), "docs/config.md");
  assert.equal(repoPathOf("", "./plugins.md"), "docs/plugins.md");
  assert.equal(insideDocs("docs/config.md"), "config.md");
});

test("links that climb out of docs/ resolve against the repository root", () => {
  // docs/install.md -> ../README.md is the repository README, not docs/README.md.
  assert.equal(repoPathOf("", "../README.md"), "README.md");
  // docs/plugins.md -> ../src/plugins/read/README.md is src/..., not docs/src/...
  assert.equal(repoPathOf("", "../src/plugins/read/README.md"), "src/plugins/read/README.md");
  // docs/comparison/x.md -> ../../plan.md is plan.md at the repository root, not docs/plan.md.
  assert.equal(repoPathOf("comparison", "../../plan.md"), "plan.md");
  assert.equal(repoPathOf("", "../bench/README.md"), "bench/README.md");
  assert.equal(insideDocs("README.md"), null);
  assert.equal(insideDocs("plan.md"), null);
});

test("`..` above the repository root is dropped", () => {
  assert.equal(repoPathOf("", "../../../x.md"), "x.md");
});
