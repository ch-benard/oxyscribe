import { describe, expect, it } from "vitest";
import { menuItemFor } from "./menu-shortcuts";

type Modifiers = { ctrl?: boolean; shift?: boolean; alt?: boolean };

const press = (key: string, modifiers: Modifiers = {}) => ({
  key,
  ctrlKey: modifiers.ctrl ?? false,
  shiftKey: modifiers.shift ?? false,
  altKey: modifiers.alt ?? false,
  metaKey: false,
});

describe("menuItemFor", () => {
  it("maps menu accelerators to their menu item", () => {
    expect(menuItemFor(press("s", { ctrl: true }))).toBe("save");
    expect(menuItemFor(press("S", { ctrl: true, shift: true }))).toBe("save_as");
    expect(menuItemFor(press("H", { ctrl: true, shift: true }))).toBe("export_html");
    expect(menuItemFor(press("\\", { ctrl: true }))).toBe("toggle_preview");
  });

  it("ignores other keys", () => {
    expect(menuItemFor(press("s"))).toBeUndefined();
    expect(menuItemFor(press("s", { shift: true }))).toBeUndefined();
    expect(menuItemFor(press("z", { ctrl: true }))).toBeUndefined();
    expect(menuItemFor(press("s", { ctrl: true, alt: true }))).toBeUndefined();
    expect(menuItemFor(press("#", { ctrl: true }))).toBeUndefined();
    expect(menuItemFor(press("€", { ctrl: true, alt: true }))).toBeUndefined();
  });
});
