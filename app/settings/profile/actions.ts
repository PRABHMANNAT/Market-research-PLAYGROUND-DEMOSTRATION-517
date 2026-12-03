"use server"

import { revalidatePath } from "next/cache"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/config"
import { personalSettingsKey, personalSettingsPath, personalSettingsPhotoKey, profileMediaBucket, readPersonalSettings } from "@/lib/playground/personal-settings"

export type SettingsResult = { message: string; ok: boolean }
const failure = (message: string): SettingsResult => ({ message, ok: false })
const success = (message: string): SettingsResult => ({ message, ok: true })

async function account() {
  if (!isSupabaseConfigured()) return null
  const client = await createClient()
  const { data: { user } } = await client.auth.getUser()
  return user ? { client, user } : null
}

const fields = z.object({
  name: z.string().trim().min(1, "Add a display name.").max(80),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,24}$/, "Use 3–24 letters, numbers or underscores for your username.").or(z.literal("")),
  contactEmail: z.string().trim().email("Enter a valid contact email.").max(254).or(z.literal("")),
})

export async function savePersonalSettings(_: SettingsResult | null, form: FormData): Promise<SettingsResult> {
  const session = await account()
  if (!session) return failure("Sign in to save your profile.")
  const value = fields.safeParse({ name: form.get("name"), username: form.get("username"), contactEmail: form.get("contactEmail") })
  if (!value.success) return failure(value.error.issues[0].message)
  const { error } = await session.client.auth.updateUser({ data: { [personalSettingsKey]: value.data } })
  if (error) return failure("Your profile couldn’t be saved. Try again.")
  revalidatePath(personalSettingsPath)
  return success("Profile saved.")
}

export async function savePersonalPhoto(form: FormData): Promise<SettingsResult> {
  const session = await account()
  if (!session) return failure("Sign in to change your photo.")
  const { client, user } = session
  const { photoPath } = readPersonalSettings(user)
  const file = form.get("photo")
  let path: string | null = null
  const bucket = client.storage.from(profileMediaBucket)

  if (form.get("reset") !== "true") {
    if (!(file instanceof File) || file.type !== "image/jpeg" || file.size < 4 || file.size > 800_000)
      return failure("Use a JPEG, PNG or WebP image up to 5 MB.")
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255)
      return failure("The photo couldn’t be read. Choose a different image.")
    path = user.id + "/personal-" + crypto.randomUUID() + ".jpg"
    const upload = await bucket.upload(path, bytes, { contentType: "image/jpeg", upsert: false })
    if (upload.error) return failure("Your photo couldn’t be uploaded. Try again.")
  }

  const { error } = await client.auth.updateUser({ data: { [personalSettingsPhotoKey]: path } })
  if (error) {
    if (path) await bucket.remove([path])
    return failure("Your photo couldn’t be saved. Try again.")
  }
  if (photoPath) await bucket.remove([photoPath])
  revalidatePath(personalSettingsPath)
  return success(path ? "Photo updated." : "Custom photo removed.")
}

export async function changePersonalPassword(_: SettingsResult | null, form: FormData): Promise<SettingsResult> {
  const session = await account()
  if (!session?.user.email) return failure("Sign in with email to update your password.")
  const { client, user } = session
  if (!user.identities?.some(identity => identity.provider === "email"))
    return failure("Change your password with the provider you use to sign in.")
  const current = form.get("currentPassword"), next = form.get("newPassword")
  if (typeof current !== "string" || !current || current.length > 1024 || typeof next !== "string" || next.length < 12 || next.length > 72)
    return failure("Enter your current password and a new one between 12 and 72 characters.")
  if (next !== form.get("confirmPassword")) return failure("The new passwords don’t match.")
  if (current === next) return failure("Choose a different new password.")
  const { url, anonKey } = getSupabaseEnv()
  const verifier = createSupabaseClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const verification = await verifier.auth.signInWithPassword({ email: user.email!, password: current })
  if (verification.error) return failure("The current password couldn’t be verified. Try again.")
  if (verification.data.user.id !== user.id) {
    await verifier.auth.signOut({ scope: "local" })
    return failure("The current password couldn’t be verified.")
  }
  try {
    const { error } = await verifier.auth.updateUser({ password: next, current_password: current })
    if (error) return failure("The new password was rejected. Choose a stronger password and try again.")
  } finally {
    await verifier.auth.signOut({ scope: "local" })
  }
  await client.auth.refreshSession()
  return success("Password updated.")
}
