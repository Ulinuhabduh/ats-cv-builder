import type { PhotoFrame } from "./types";

export const MAX_PROFILE_PHOTO_FILE_SIZE = 8 * 1024 * 1024;
export const MAX_PROFILE_PHOTO_DATA_URL_LENGTH = 220_000;
export const MIN_PROFILE_PHOTO_SIZE = 40;
export const MAX_PROFILE_PHOTO_SIZE = 96;
export const PROFILE_PHOTO_SIZE_STEP = 8;
export const DEFAULT_PROFILE_PHOTO_SIZE = 56;

export const PHOTO_FRAMES: { value: PhotoFrame; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "rounded", label: "Rounded" },
  { value: "square", label: "Square" },
  { value: "polaroid", label: "Polaroid" },
];

const JPEG_DATA_URL_PATTERN = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;

export function isProfilePhotoDataUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_PROFILE_PHOTO_DATA_URL_LENGTH &&
    JPEG_DATA_URL_PATTERN.test(value)
  );
}

export function isPhotoFrame(value: unknown): value is PhotoFrame {
  return PHOTO_FRAMES.some((frame) => frame.value === value);
}

export function normalizeProfilePhotoSize(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_PROFILE_PHOTO_SIZE;

  const clamped = Math.max(MIN_PROFILE_PHOTO_SIZE, Math.min(MAX_PROFILE_PHOTO_SIZE, value));
  return MIN_PROFILE_PHOTO_SIZE +
    Math.round((clamped - MIN_PROFILE_PHOTO_SIZE) / PROFILE_PHOTO_SIZE_STEP) * PROFILE_PHOTO_SIZE_STEP;
}
