import Link from "next/link"
import { ChevronRight, LogOut } from "lucide-react"
import { personalSettingsPath } from "@/lib/playground/personal-settings"
import { signOutOfPlayground } from "@/app/login/actions"
import { getWorkspaceSession } from "@/lib/playground/session"
import { AppearanceSettings } from "./appearance-settings"

export async function WorkspaceSettings({ personalSettings = false }: { personalSettings?: boolean }) {
  const session = await getWorkspaceSession()

  return (
    <div className="pg-settings">
      <header className="pg-page-heading">
        <h1>Settings</h1>
        <p>Choose how Playground looks on this device.</p>
      </header>
      {personalSettings && <section className="pg-settings-panel" id={session ? undefined : "account"} aria-labelledby="personal-settings-title">
        <div><h2 id="personal-settings-title">Personal settings</h2><p>Profile details, preferences and password.</p></div>
        <Link className="pg-button pg-button-secondary" href={personalSettingsPath}>Open personal settings <ChevronRight size={16} aria-hidden="true" /></Link>
      </section>}
      {session && <section className="pg-settings-panel" id="account" aria-labelledby="account-title">
        <div><h2 id="account-title">Account</h2><p>{session.email}</p></div>
        <form action={signOutOfPlayground}>
          <button className="pg-button pg-button-secondary" type="submit">Sign out <LogOut size={16} aria-hidden="true" /></button>
        </form>
      </section>}
      <section className="pg-settings-panel" aria-labelledby="appearance-title">
        <div>
          <h2 id="appearance-title">Appearance</h2>
          <p>Choose your preferred theme.</p>
        </div>
        <AppearanceSettings />
      </section>
    </div>
  )
}
