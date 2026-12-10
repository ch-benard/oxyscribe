import { listen } from "@tauri-apps/api/event";
import { redo, undo } from "@codemirror/commands";
import { openSearchPanel } from "@codemirror/search";
import type { DocumentActions } from "./document";
import type { Editor } from "./editor";
import { onLanguageChange } from "./i18n";
import type { Preferences } from "./preferences";
import type { ThemeController } from "./theme";
import type { Toolbar } from "./toolbar";
import type { ViewController } from "./view";
import { menuItemFor, needsMenuShortcuts } from "./menu-shortcuts";

/** Runs the native menu items (built in `src-tauri/src/menu.rs`). */
export function initMenu(
  actions: DocumentActions,
  editor: Editor,
  theme: ThemeController,
  toolbar: Toolbar,
  preferences: Preferences,
  view: ViewController,
): void {
  // The menu is rebuilt with default check marks when the language changes.
  onLanguageChange(() => {
    theme.syncMenu();
    toolbar.syncMenu();
    view.syncMenu();
  });

  const handlers: Record<string, () => void> = {
    new: actions.newDocument,
    open: actions.open,
    save: actions.save,
    save_as: actions.saveAs,
    export_html: actions.exportHtml,
    quit: actions.quit,
    undo: () => undo(editor.view),
    redo: () => redo(editor.view),
    find: () => openSearchPanel(editor.view),
    preferences: () => preferences.open(),
    toggle_toolbar: () => toolbar.toggle(),
    toggle_editor: () => view.toggleEditor(),
    toggle_preview: () => view.togglePreview(),
    theme_system: () => theme.set("system"),
    theme_light: () => theme.set("light"),
    theme_dark: () => theme.set("dark"),
    cycle_theme: () => theme.cycle(),
  };

  void listen<string>("menu", (event) => handlers[event.payload]?.());
  if (needsMenuShortcuts) {
    document.addEventListener(
      "keydown",
      (event) => {
        const id = menuItemFor(event);
        if (!id) return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) handlers[id]();
      },
      { capture: true },
    );
  }
  void listen("close-requested", () => actions.quit());
}
