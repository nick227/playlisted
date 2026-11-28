import { describe, expect, it } from "vitest";
import { buildMainContentClassName, isRadioShellActive } from "./appShellLayout";

describe("docked player layout", () => {
  it("keeps a radio session docked while paused, but not before listening or over the inline radio", () => {
    expect(isRadioShellActive(true, true, false)).toBe(true);
    expect(isRadioShellActive(false, true, false)).toBe(false);
    expect(isRadioShellActive(true, true, true)).toBe(false);
    expect(isRadioShellActive(true, false, false)).toBe(false);
  });

  it("reserves the safe player height on scrolling pages without changing chat scrolling", () => {
    const options = { bodyFocusMode: false, snapReveal: false, contentInputGuarded: false, isChatPage: false, shellHasPlayer: true };
    expect(buildMainContentClassName(options)).toContain("var(--spacing-player-safe-mobile)");
    expect(buildMainContentClassName({ ...options, shellHasPlayer: false })).not.toContain("var(--spacing-player-safe-mobile)");
    expect(buildMainContentClassName({ ...options, isChatPage: true })).toContain("overflow-hidden pb-0");
  });
});
