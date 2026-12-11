export const PRIVACY_SIGNAL_NOTICE =
  "Your browser’s privacy signal was honored. Optional analytics stay off.";

export function hasGlobalPrivacyControl(): boolean {
  return typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function shouldAllowOptionalAnalytics(consented: boolean): boolean {
  return consented && !hasGlobalPrivacyControl();
}
