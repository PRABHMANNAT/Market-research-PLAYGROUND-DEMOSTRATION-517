import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, LogOut, ShieldCheck, UserRound } from "lucide-react"
import { signOutOfPlayground } from "@/app/login/actions"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { getWorkspaceSession } from "@/lib/playground/session"
import { personalSettingsPath, profileMediaBucket, readPersonalSettings } from "@/lib/playground/personal-settings"
import { signInHref } from "@/lib/playground/routes"
import { createClient } from "@/lib/supabase/server"
import { PasswordForm, PersonalAvatar, PhotoControls, ProfileForm } from "./profile-forms"
import styles from "./profile.module.css"

export const metadata: Metadata = { title: "Personal settings" }

export default async function PersonalSettingsPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  const [session, params] = await Promise.all([getWorkspaceSession(), searchParams])
  const isPassword = params.section === "password"
  const profile = session ? readPersonalSettings(session.user) : null
  const avatar = profile?.photoPath
    ? (await createClient()).storage.from(profileMediaBucket).getPublicUrl(profile.photoPath).data.publicUrl
    : profile?.originalPhoto ?? null
  const name = profile?.name || (session ? "Your profile" : "Guest")
  const canChangePassword = session?.user.identities?.some(identity => identity.provider === "email") ?? false
  const passwordPath = personalSettingsPath + "?section=password"

  return (
    <PlaygroundWorkspace workspace="founder" signedIn={Boolean(session)}>
      <div className={styles.page}>
        <Link className={styles.back} href="/settings"><ArrowLeft size={15} aria-hidden="true" /> Workspace settings</Link>
        <header className={styles.heading}>
          <div><h1>Personal settings<span>.</span></h1><p>Manage your profile and password.</p></div>
          {session && <form action={signOutOfPlayground}>
            <button className={styles.secondary}><LogOut size={16} aria-hidden="true" /> Sign out</button>
          </form>}
        </header>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <div className={styles.identity}>
              <PersonalAvatar name={name} photo={avatar} />
              <div><h2>{name}</h2><p>{profile?.username ? "@" + profile.username : session ? "Playground account" : "Founder workspace"}</p></div>
            </div>
            <nav aria-label="Personal settings" className={styles.tabs}>
              <Link href={personalSettingsPath} aria-current={!isPassword ? "page" : undefined}><UserRound size={17} aria-hidden="true" /> Profile &amp; preferences</Link>
              <Link href={passwordPath} aria-current={isPassword ? "page" : undefined}><ShieldCheck size={17} aria-hidden="true" /> Password</Link>
            </nav>
          </aside>
          <section className={styles.panel} aria-labelledby="personal-section">
            <h2 id="personal-section">{isPassword ? "Password" : "Profile & preferences"}</h2>
            {isPassword ? (
              session ? canChangePassword ? <PasswordForm /> : <p>Manage your password with the provider you use to sign in.</p>
                : <SignIn next={passwordPath} />
            ) : <>
              {session && profile ? <>
                <PhotoControls name={name} photo={avatar} hasCustomPhoto={Boolean(profile.photoPath)} />
                <ProfileForm name={profile.name} username={profile.username} contactEmail={profile.contactEmail} />
              </> : <SignIn next={personalSettingsPath} />}
            </>}
          </section>
        </div>
      </div>
    </PlaygroundWorkspace>
  )
}

function SignIn({ next }: { next: string }) {
  return <div className={styles.signIn}>
    <p>Sign in to manage your Playground account.</p>
    <Link className={styles.primary} href={signInHref("founder", next)}>Sign in</Link>
  </div>
}
