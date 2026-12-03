import type { User } from "@supabase/supabase-js"

export const personalSettingsPath = "/settings/profile"
export const personalSettingsKey = "playground_personal_settings"
export const personalSettingsPhotoKey = "playground_personal_photo"
export const profileMediaBucket = "profile-media"

export type PersonalSettings = {
  name: string
  username: string
  contactEmail: string
  photoPath: string | null
  originalPhoto: string | null
}

function string(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

export function isPersonalPhoto(path: unknown, userId: string): path is string {
  return typeof path === "string" && path.startsWith(userId + "/") &&
    /^personal-[a-f0-9-]{36}\.jpg$/.test(path.slice(userId.length + 1))
}

export function readPersonalSettings(user: User): PersonalSettings {
  const metadata = user.user_metadata ?? {}
  const saved = metadata[personalSettingsKey] ?? {}
  const photoPath = metadata[personalSettingsPhotoKey]
  const sourcePhoto = string(metadata.avatar_url) || string(metadata.picture)
  let originalPhoto: string | null = null
  try {
    const url = new URL(sourcePhoto)
    if (url.protocol === "https:" && !url.username && !url.password) originalPhoto = url.href
  } catch { /* Use initials when the identity does not provide a photo. */ }
  return {
    name: string(saved.name) || string(metadata.full_name) || string(metadata.name),
    username: string(saved.username),
    contactEmail: string(saved.contactEmail),
    photoPath: isPersonalPhoto(photoPath, user.id) ? photoPath : null,
    originalPhoto,
  }
}
