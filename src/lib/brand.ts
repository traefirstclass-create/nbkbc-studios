import type { ThemePreset } from "./themes";

/**
 * Built-in NBKBC PRO logo (transparent PNGs generated from the original black-background JPEG).
 * A logo uploaded in Admin → Site & Brand overrides these.
 */
export const LOGO_ON_LIGHT = "/brand/nbkbc-logo-dark.png";
export const LOGO_ON_DARK = "/brand/nbkbc-logo-light.png";

export function defaultLogo(onDark: boolean) {
  return onDark ? LOGO_ON_DARK : LOGO_ON_LIGHT;
}

export function isDarkPreset(preset: ThemePreset) {
  return preset === "noir" || preset === "slate";
}
