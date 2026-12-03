"use client"

import { useActionState, useState, useTransition, type ChangeEvent } from "react"
import { Camera, UserRound } from "lucide-react"
import { changePersonalPassword, savePersonalPhoto, savePersonalSettings, type SettingsResult } from "./actions"
import styles from "./profile.module.css"

export function PersonalAvatar({ name, photo }: { name: string; photo: string | null }) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null)
  return <span aria-hidden="true" className={styles.avatar}>
    {photo && failedPhoto !== photo ? (
      <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailedPhoto(photo)} />
    ) : name === "Guest" || name === "Your profile" ? <UserRound size={30} strokeWidth={1.5} /> : (
      name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()
    )}
  </span>
}

function Feedback({ result }: { result: SettingsResult | null }) {
  return result ? <p className={styles.feedback} data-success={result.ok} role={result.ok ? "status" : "alert"}>{result.message}</p> : null
}

async function cropPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  try {
    const side = Math.min(bitmap.width, bitmap.height)
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = Math.min(512, side)
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas unavailable")
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image encoding failed")), "image/jpeg", 0.86))
  } finally { bitmap.close() }
}

export function PhotoControls({ name, photo, hasCustomPhoto }: { name: string; photo: string | null; hasCustomPhoto: boolean }) {
  const [result, setResult] = useState<SettingsResult | null>(null)
  const [pending, startTransition] = useTransition()
  function change(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5_000_000) {
      setResult({ ok: false, message: "Choose a JPEG, PNG or WebP image up to 5 MB." })
      return
    }
    setResult(null)
    startTransition(async () => {
      try {
        const form = new FormData()
        form.set("photo", await cropPhoto(file), "profile.jpg")
        setResult(await savePersonalPhoto(form))
      } catch { setResult({ ok: false, message: "The photo couldn’t be saved. Try a different image." }) }
    })
  }
  function reset() {
    setResult(null)
    startTransition(async () => {
      try {
        const form = new FormData()
        form.set("reset", "true")
        setResult(await savePersonalPhoto(form))
      } catch { setResult({ ok: false, message: "The photo couldn’t be removed. Try again." }) }
    })
  }
  return <div className={styles.photoRow}>
    <PersonalAvatar name={name} photo={photo} />
    <div>
      <div className={styles.photoActions}>
        <label className={styles.secondary}>
          <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Change photo" disabled={pending} onChange={change} />
          <Camera size={16} aria-hidden="true" /> {pending ? "Saving…" : "Change photo"}
        </label>
        {hasCustomPhoto && <button className={styles.textButton} disabled={pending} type="button" onClick={reset}>Use original photo</button>}
      </div>
      <p>JPEG, PNG or WebP, up to 5 MB. Cropped to a square and stored at a public link.</p>
      <Feedback result={result} />
    </div>
  </div>
}

export function ProfileForm({ name, username, contactEmail }: { name: string; username: string; contactEmail: string }) {
  const [draft, setDraft] = useState({ name, username, contactEmail })
  const [result, action, pending] = useActionState(savePersonalSettings, null)
  return <form action={action} className={styles.form}>
    <div className={styles.fields}>
      <label>Display name<input name="name" value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required maxLength={80} autoComplete="name" /></label>
      <label>Username<input name="username" value={draft.username} onChange={event => setDraft({ ...draft, username: event.target.value })} maxLength={24} autoComplete="username" /></label>
      <label className={styles.full}>Contact email
        <span>Optional. Your sign-in email stays the same.</span>
        <input name="contactEmail" type="email" value={draft.contactEmail} onChange={event => setDraft({ ...draft, contactEmail: event.target.value })} maxLength={254} autoComplete="email" placeholder="Add an email address" />
      </label>
    </div>
    <div className={styles.submit}>
      <button className={styles.primary} disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
      <Feedback result={result} />
    </div>
  </form>
}

export function PasswordForm() {
  const [result, action, pending] = useActionState(changePersonalPassword, null)
  return <form action={action} className={styles.form}>
    <p>Use at least 12 characters for your new password.</p>
    <div className={styles.fields}>
      <label className={styles.full}>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={1024} /></label>
      <label>New password<input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} /></label>
      <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} /></label>
    </div>
    <div className={styles.submit}>
      <button className={styles.primary} disabled={pending}>{pending ? "Updating…" : "Update password"}</button>
      <Feedback result={result} />
    </div>
  </form>
}
