type MainContentLayoutOptions = {
  bodyFocusMode: boolean;
  snapReveal: boolean;
  contentInputGuarded: boolean;
  isChatPage: boolean;
  shellHasPlayer: boolean;
};

export function isRadioShellActive(
  hasRadioPlaybackSession: boolean,
  hasRadioNowPlaying: boolean,
  radioUiMounted: boolean,
): boolean {
  return hasRadioPlaybackSession && hasRadioNowPlaying && !radioUiMounted;
}

export function buildMainContentClassName({
  bodyFocusMode,
  snapReveal,
  contentInputGuarded,
  isChatPage,
  shellHasPlayer,
}: MainContentLayoutOptions): string {
  const visibility = [
    "player-shell-transition px-2 play-focus-content flex-1 min-h-0 min-w-0 overflow-x-clip md:px-8 flex flex-col",
    // Paint the entire viewport, including gutters and short-page empty space.
    "bg-[var(--color-canvas)]/80",
    bodyFocusMode ? "is-play-focus-hidden" : "",
    snapReveal ? "is-play-focus-revealing" : "",
    contentInputGuarded ? "is-play-focus-input-guarded" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (isChatPage) {
    return `${visibility} flex min-h-0 flex-col overflow-hidden pb-0`;
  }

  const padding = shellHasPlayer
    ? "pb-[calc(var(--spacing-player-safe-mobile)+1.5rem)] md:pb-[calc(var(--spacing-player)+1.5rem)]"
    : "pb-6";

  return `${visibility} overflow-y-auto ${padding}`;
}

export function buildRevealShieldClassName(withPlayer: boolean): string {
  return `play-focus-theatre-hit-area${withPlayer ? "" : " play-focus-theatre-hit-area--no-player"}`;
}
