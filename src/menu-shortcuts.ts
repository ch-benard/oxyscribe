/**
 * Accelerators of the native menu items handled by the frontend (see `src-tauri/src/menu.rs`).
 * On Windows, WebView2 handles key presses in its own process, so the native menu never
 * sees them while the page has focus. Undo, redo, find and print are left to CodeMirror
 * and WebView2.
 */
const MENU_SHORTCUTS: Record<string, string> = {
  new: "Ctrl+N",
  open: "Ctrl+O",
  save: "Ctrl+S",
  save_as: "Ctrl+Shift+S",
  export_html: "Ctrl+Alt+E",
  quit: "Ctrl+Q",
  cycle_theme: "Ctrl+Shift+T",
  toggle_editor: "Ctrl+Shift+P",
  toggle_preview: "Ctrl+Backslash",
};

type KeyPress = Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey">;

function describe(event: KeyPress): string {
  const key = event.code === "Backslash" ? "Backslash" : event.key.toUpperCase();
  return [event.ctrlKey && "Ctrl", event.altKey && "Alt", event.shiftKey && "Shift", key]
    .filter(Boolean)
    .join("+");
}

/** Id of the menu item whose accelerator is pressed, if any. */
export function menuItemFor(event: KeyPress): string | undefined {
  if (event.metaKey) return undefined;
  const pressed = describe(event);
  return Object.keys(MENU_SHORTCUTS).find((id) => MENU_SHORTCUTS[id] === pressed);
}

/** Windows only: the native menu receives its accelerators on Linux and macOS. */
export const needsMenuShortcuts = /Windows/.test(navigator.userAgent);
