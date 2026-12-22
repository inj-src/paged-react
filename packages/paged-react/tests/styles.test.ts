import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const stylesCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../src/styles.css"), "utf8");

function mountSource(hidden: boolean) {
  const style = document.createElement("style");
  style.textContent = stylesCss;
  document.head.appendChild(style);
  const source = document.createElement("div");
  source.setAttribute("data-paged-react-source", "");
  source.setAttribute("data-paged-react-source-hidden", String(hidden));
  document.body.appendChild(source);
  return getComputedStyle(source);
}

describe("styles.css", () => {
  afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
  });

  // The hidden source keeps the whole document after pagination. Without a zero-height clip its
  // content still extends the printed area, and printing only some pages gave blank sheets.
  it("collapses the hidden source so it adds no height to the print", () => {
    const style = mountSource(true);
    expect(Number.parseFloat(style.maxHeight)).toBe(0);
    expect(style.overflow).toBe("hidden");
    expect(style.height).not.toBe("0px");
  });

  it("leaves a shown source (doNotHideSource) at its natural height", () => {
    const style = mountSource(false);
    expect(Number.parseFloat(style.maxHeight)).not.toBe(0);
    expect(style.overflow).not.toBe("hidden");
  });
});
