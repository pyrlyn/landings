// Repository paths of files a docs page links to.

/**
 * Path inside the product repository of `rel`, linked from the docs file in `dir` (both relative to
 * the product's docs/ folder). `..` segments climb out of docs/ into the repository root, so
 * `../README.md` from `docs/install.md` is `README.md` and `../../plan.md` from
 * `docs/comparison/x.md` is `plan.md`. A result outside docs/ never starts with `docs/`.
 */
export function repoPathOf(dir: string, rel: string): string {
  const out: string[] = ["docs", ...(dir ? dir.split("/") : [])];
  for (const part of rel.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

/** Path of `repoPath` inside docs/, or null when it is outside the docs/ folder. */
export function insideDocs(repoPath: string): string | null {
  return repoPath.startsWith("docs/") ? repoPath.slice("docs/".length) : null;
}
