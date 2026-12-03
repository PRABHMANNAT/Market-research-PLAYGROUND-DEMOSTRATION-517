import type { Metadata } from "next"
import { SherlockWorkspace } from "@/components/playground/sherlock-beta/workspace"
import { workspaceAccess } from "@/lib/sherlock-beta/access"

export const dynamic="force-dynamic"
export const metadata:Metadata={title:"Sherlock"}
export default async function SherlockPage(){
  const access = await workspaceAccess()
  return <SherlockWorkspace access={access} demo={access === "setup" && process.env.NODE_ENV === "development"} />
}
