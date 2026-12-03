import type { Metadata } from "next"
import { ConnectionsWorkspace } from "@/components/playground/sherlock-beta/connections"
import { workspaceAccess } from "@/lib/sherlock-beta/access"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Connections" }

export default async function ConnectionsPage() {
  const access = await workspaceAccess()
  return <ConnectionsWorkspace access={access} demo={access === "setup" && process.env.NODE_ENV === "development"} />
}
