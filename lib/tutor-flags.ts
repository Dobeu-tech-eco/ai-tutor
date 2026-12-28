/** Tutor variation V2 (motion). Off unless explicitly set to "1". */
export const TUTOR_V2_ENV = "NEXT_PUBLIC_TUTOR_V2";

export function isTutorV2Enabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_V2 === "1";
}

export function isTutorOverlapEnabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_OVERLAP === "1";
}

/** Same landing motion without GSAP. Off unless explicitly set to "1". */
export function isTutorLightMotionEnabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_LIGHT_MOTION === "1";
}

/** Optional landing motion extras (app/motion.css). Off unless explicitly set to "1". */
export function isTutorMotionIdeasEnabled(): boolean {
  return process.env.NEXT_PUBLIC_TUTOR_MOTION_IDEAS === "1";
}
