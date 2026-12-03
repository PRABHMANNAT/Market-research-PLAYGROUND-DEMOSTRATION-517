import type { Metadata } from "next"
import { Dashboard } from "@/components/playground/sherlock-beta/dashboard"
import { localFounder } from "@/lib/sherlock-beta/local-founder"
import { workspaceAccess } from "@/lib/sherlock-beta/access"
import styles from "@/components/playground/founder-demo/founder-demo.module.css"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Dashboard" }

export default async function FounderPage() {
  const localAccount = await localFounder()
  return <>
    <div className={styles.pageHeading}>
      <div><h1>Dashboard<span>.</span></h1><p>Your startup, Sherlock activity and calendar.</p></div>
    </div>
    <Dashboard access={await workspaceAccess()} localAccount={Boolean(localAccount)} localContext={localAccount?.context?.data} />
  </>
}
