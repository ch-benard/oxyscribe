import { invoke } from "@tauri-apps/api/core";

export interface ViewController {
  /** Hides or shows the editor pane, keeping at least one pane visible. */
  toggleEditor(): void;
  /** Hides or shows the preview pane, keeping at least one pane visible. */
  togglePreview(): void;
  /** Restores the check marks of View → Show Editor / Show Preview. */
  syncMenu(): void;
}

/**
 * Editor and preview visibility. Every change updates the native View menu,
 * whether it comes from the toolbar, the menu itself or a keyboard shortcut.
 */
export function initView(workspace: HTMLElement, focusEditor: () => void): ViewController {
  const syncMenu = () => {
    const editorVisible = !workspace.classList.contains("editor-hidden");
    void invoke("set_view_checked", { id: "toggle_editor", checked: editorVisible });
    const previewVisible = !workspace.classList.contains("preview-hidden");
    void invoke("set_view_checked", { id: "toggle_preview", checked: previewVisible });
  };

  return {
    toggleEditor() {
      const hide = !workspace.classList.contains("editor-hidden");
      if (hide && workspace.classList.contains("preview-hidden")) {
        syncMenu();
        return;
      }
      workspace.classList.toggle("editor-hidden", hide);
      if (!hide) focusEditor();
      syncMenu();
    },
    togglePreview() {
      const hide = !workspace.classList.contains("preview-hidden");
      if (hide && workspace.classList.contains("editor-hidden")) {
        syncMenu();
        return;
      }
      workspace.classList.toggle("preview-hidden", hide);
      syncMenu();
    },
    syncMenu,
  };
}
