import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { markdown } from "@codemirror/lang-markdown";
import { highlightingFor } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { expect, test } from "vitest";
import { markdownHighlighting } from "./highlight";

const state = (dark: boolean) =>
  EditorState.create({
    doc: "# Title\n\n**bold** *italic* [link](https://example.com)\n\n> quote\n\n- item\n",
    extensions: [
      markdown(),
      markdownHighlighting,
      ...(dark ? [EditorView.darkTheme.of(true)] : []),
    ],
  });

test("markdown tags are highlighted in both themes", () => {
  for (const dark of [false, true]) {
    const editor = state(dark);
    for (const tag of [tags.heading, tags.strong, tags.emphasis, tags.link, tags.quote]) {
      expect(highlightingFor(editor, [tag]), String(tag)).toBeTruthy();
    }
  }
});

test("light and dark themes use different highlight classes", () => {
  expect(highlightingFor(state(false), [tags.heading])).not.toBe(
    highlightingFor(state(true), [tags.heading]),
  );
});
