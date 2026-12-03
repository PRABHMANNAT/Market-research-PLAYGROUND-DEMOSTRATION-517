import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import { signInHref } from "@/lib/playground/routes"
import { workspaceAccess } from "@/lib/sherlock-beta/access"
import { startupContext } from "@/lib/sherlock-beta/db"
import { localFounder, localLanding } from "@/lib/sherlock-beta/local-founder"
import { Onboarding } from "@/components/playground/sherlock-beta/onboarding"

export const dynamic = "force-dynamic"
export const metadata = { title: "Set up your workspace" }

export default async function FounderStart({ searchParams }: { searchParams: Promise<{ question?: string }> }) {
  if (localLanding) {
    const account = await localFounder()
    if (!account) redirect(localLanding + "/sign-in")
    if (account.context?.completed) redirect("/founder?workspace=mine")
    return <Onboarding startupName={account.product} firstQuestion={account.question} entry />
  }
  const access = await workspaceAccess()
  if (access === "setup") return <p>Workspace setup is unavailable. Please try again later.</p>
  const user = await getSessionUser()
  if (!user) redirect(signInHref("founder", "/founder/start"))
  if ((await startupContext(user.id))?.completed) redirect("/founder?workspace=mine")
  const fromDemo = (await searchParams).question === "signup"
  return <Onboarding founderName={typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : ""}
    firstQuestion={fromDemo ? "Can a first-time visitor get through signup?" : ""} entry />
}
