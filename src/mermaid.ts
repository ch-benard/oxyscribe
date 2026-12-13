import type { Mermaid } from "mermaid";
import { strings } from "./strings";

export type DiagramTheme = "light" | "dark";

const BLOCK_SELECTOR = "pre > code.language-mermaid";
const CACHE_LIMIT = 50;

let library: Promise<Mermaid> | undefined;
let configuredTheme: DiagramTheme | undefined;
let queue: Promise<unknown> = Promise.resolve();
let nextId = 0;
const cache = new Map<string, Promise<string>>();

/** Mermaid is only downloaded once a document contains a diagram. */
async function load(theme: DiagramTheme): Promise<Mermaid> {
  library ??= import("mermaid").then((module) => module.default);
  const mermaid = await library;
  if (configuredTheme !== theme) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: theme === "dark" ? "dark" : "default",
    });
    configuredTheme = theme;
  }
  return mermaid;
}

async function draw(source: string, theme: DiagramTheme): Promise<string> {
  const mermaid = await load(theme);
  // Parsing first keeps Mermaid from leaving an error graphic in the page.
  await mermaid.parse(source);
  const { svg } = await mermaid.render(`mermaid-${++nextId}`, source);
  return svg;
}

/**
 * Diagrams are drawn one at a time, as the theme is a global Mermaid setting. Each copy of a
 * diagram in a document gets its own drawing, so that the SVG element IDs stay unique.
 */
function toSvg(source: string, theme: DiagramTheme, copy: number): Promise<string> {
  const key = `${theme}\n${copy}\n${source}`;
  let svg = cache.get(key);
  if (!svg) {
    if (cache.size >= CACHE_LIMIT) cache.clear();
    svg = queue.then(() => draw(source, theme));
    queue = svg.catch(() => undefined);
    cache.set(key, svg);
  }
  return svg;
}

/** Replaces the ```mermaid code blocks under `root` with their diagram. */
export async function renderDiagrams(root: ParentNode, theme: DiagramTheme): Promise<void> {
  const blocks = [...root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)];
  const copies = new Map<string, number>();
  await Promise.all(
    blocks.map(async (code) => {
      const pre = code.parentElement!;
      const source = code.textContent ?? "";
      const copy = copies.get(source) ?? 0;
      copies.set(source, copy + 1);
      try {
        const diagram = document.createElement("div");
        diagram.className = "mermaid-diagram";
        diagram.innerHTML = await toSvg(source, theme, copy);
        pre.replaceWith(diagram);
      } catch (error) {
        const message = document.createElement("p");
        message.className = "mermaid-error";
        message.textContent = `${strings.diagramError} ${error instanceof Error ? error.message : error}`;
        pre.after(message);
      }
    }),
  );
}
