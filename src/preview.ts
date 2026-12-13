import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { renderDiagrams, type DiagramTheme } from "./mermaid";
import { strings } from "./strings";

const RENDER_DELAY_MS = 150;
const HEADING_ID_PREFIX = "user-content-";

export interface Preview {
  render(source: string): Promise<void>;
  scheduleRender(source: string): void;
}

/** Sanitized HTML of `source`, with its Mermaid diagrams drawn. */
async function renderToFragment(source: string, theme: DiagramTheme): Promise<HTMLElement> {
  const container = document.createElement("div");
  container.innerHTML = await invoke<string>("render_markdown", { source });
  await renderDiagrams(container, theme);
  return container;
}

/** Body of the HTML export, which always uses the light theme. */
export async function exportBody(source: string): Promise<string> {
  return (await renderToFragment(source, "light")).innerHTML;
}

const currentTheme = (): DiagramTheme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function createPreview(element: HTMLElement): Preview {
  let timer: number | undefined;
  let latest = 0;
  let lastSource = "";
  let lastTheme: DiagramTheme | undefined;

  async function render(source: string): Promise<void> {
    window.clearTimeout(timer);
    const request = ++latest;
    lastSource = source;
    lastTheme = currentTheme();
    try {
      // Built off-page so the diagram source never flashes before the diagram.
      const fragment = await renderToFragment(source, lastTheme);
      if (request === latest) element.replaceChildren(...fragment.childNodes);
    } catch (error) {
      if (request === latest) element.textContent = `${strings.previewError} ${error}`;
    }
  }

  element.addEventListener("click", (event) => {
    const link = (event.target as Element).closest("a");
    const href = link?.getAttribute("href");
    if (!href) return;
    event.preventDefault();
    if (href.startsWith("#")) {
      scrollToAnchor(element, decodeURIComponent(href.slice(1)));
    } else if (/^(https?|mailto):/i.test(href)) {
      void openUrl(href);
    }
  });

  // Also covers a render still in flight, such as the first one, made before initTheme runs.
  // The theme is checked as it can be set again to the same value (window focus).
  new MutationObserver(() => {
    if (currentTheme() !== lastTheme) void render(lastSource);
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });

  return {
    render,
    scheduleRender(source) {
      // A theme change before the timer fires renders this newer source.
      lastSource = source;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void render(source), RENDER_DELAY_MS);
    },
  };
}

function scrollToAnchor(root: HTMLElement, id: string): void {
  const target =
    root.querySelector(`[id="${CSS.escape(id)}"]`) ??
    root.querySelector(`[id="${CSS.escape(HEADING_ID_PREFIX + id)}"]`);
  target?.scrollIntoView();
}

export function syncScroll(source: HTMLElement, target: HTMLElement): void {
  source.addEventListener("scroll", () => {
    const ratio = source.scrollTop / Math.max(1, source.scrollHeight - source.clientHeight);
    target.scrollTop = ratio * (target.scrollHeight - target.clientHeight);
  });
}
