import {
  HighlightStyle,
  defaultHighlightStyle,
  syntaxHighlighting,
  type TagStyle,
} from "@codemirror/language";
import { oneDarkHighlightStyle } from "@codemirror/theme-one-dark";
import { tags } from "@lezer/highlight";

/**
 * Markdown-specific colours, layered over the base palette so headings,
 * emphasis and markup marks stand out without changing fenced code colours.
 * The actual values live in `styles.css` so they follow the app theme.
 */
const markdownStyles: TagStyle[] = [
  {
    tag: tags.heading,
    color: "var(--syntax-heading)",
    fontWeight: "700",
    textDecoration: "none",
  },
  { tag: tags.strong, color: "var(--syntax-strong)", fontWeight: "700" },
  { tag: tags.emphasis, color: "var(--syntax-emphasis)", fontStyle: "italic" },
  {
    tag: tags.strikethrough,
    color: "var(--syntax-strike)",
    textDecoration: "line-through",
  },
  { tag: tags.link, color: "var(--syntax-link)", textDecoration: "underline" },
  { tag: tags.url, color: "var(--syntax-url)" },
  {
    tag: [tags.processingInstruction, tags.contentSeparator],
    color: "var(--syntax-marker)",
  },
  { tag: tags.quote, color: "var(--syntax-quote)", fontStyle: "italic" },
  { tag: [tags.labelName, tags.character], color: "var(--syntax-label)" },
  { tag: tags.escape, color: "var(--syntax-escape)" },
];

/** The default light palette plus the Markdown-specific styles. */
const lightStyle = HighlightStyle.define(
  [...defaultHighlightStyle.specs, ...markdownStyles],
  { themeType: "light" },
);

/** The One Dark palette (used for embedded code) plus the Markdown styles. */
const darkStyle = HighlightStyle.define(
  [...oneDarkHighlightStyle.specs, ...markdownStyles],
  { themeType: "dark" },
);

/** Markdown highlighting for both app themes (see `editor.ts`). */
export const markdownHighlighting = [
  syntaxHighlighting(lightStyle),
  syntaxHighlighting(darkStyle),
];
