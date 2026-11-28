export type PlaybackFocusBodyFadeConfig = {
  disabled: boolean;
  delayMs?: number;
};

export type PlaybackFocusBodyFadeContext = {
  /** The homepage radio section is on screen (it registers radio UI while visible). */
  radioStageVisible: boolean;
  /** Radio audio is actually playing (a loaded-but-paused station never fades the page). */
  radioPlaying: boolean;
  /** Full theatre is mounted and can own the listening viewport. */
  theatreActive?: boolean;
};

/** Keep editing and utility pages visible; theatre may take over listening pages. */
export function getPlaybackFocusBodyFadeConfig(
  pathname: string,
  { radioStageVisible, radioPlaying, theatreActive = false }: PlaybackFocusBodyFadeContext,
): PlaybackFocusBodyFadeConfig {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (theatreActive) {
    const listeningPage = path === "/" || /^\/(search|songs|genres|artists|playlists)(\/|$)/.test(path) || /^\/@[^/]+(\/|$)/.test(path);
    return listeningPage
      ? { disabled: false, delayMs: path === "/search" ? 15000 : 5000 }
      : { disabled: true };
  }
  return path === "/" && radioStageVisible && radioPlaying
    ? { disabled: false, delayMs: 5000 }
    : { disabled: true };
}
