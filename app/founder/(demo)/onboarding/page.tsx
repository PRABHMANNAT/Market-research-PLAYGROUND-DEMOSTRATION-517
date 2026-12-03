import Link from "next/link"
import { localFounder } from "@/lib/sherlock-beta/local-founder"
import { Onboarding } from "@/components/playground/sherlock-beta/onboarding"
import { workspaceAccess } from "@/lib/sherlock-beta/access"
import { signInHref } from "@/lib/playground/routes"

export const dynamic="force-dynamic"
export const metadata={title:"Startup context"}
export default async function OnboardingPage(){
  const access=await workspaceAccess()
  if(access==="ready" || await localFounder())return <Onboarding/>
  return <section><h1>Startup context</h1>{access==="signin"?
    <Link href={signInHref("founder","/founder/onboarding")}>Sign in to edit your startup context</Link>:
    <p>Connect the workspace database to save your startup context.</p>}</section>
}
