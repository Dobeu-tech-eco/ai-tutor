/** Tutor variation V2 (motion). Off unless explicitly set to "1". */
export const TUTOR_V2_ENV = "NEXT_PUBLIC_TUTOR_V2";

export function isTutorV2Enabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_V2 === "1";
}

export function isTutorOverlapEnabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_OVERLAP === "1";
}
