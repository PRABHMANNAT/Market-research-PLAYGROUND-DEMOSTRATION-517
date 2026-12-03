import { notFound } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import { SherlockOperations } from "@/components/playground/sherlock-beta/operations"
import { dbConfigured } from "@/lib/sherlock-beta/db"

export const dynamic="force-dynamic"
export const metadata={title:"Sherlock operations"}
export default async function OperationsPage(){
  if(!dbConfigured() || (await getSessionUser())?.app_metadata?.sherlock_ops!==true) notFound()
  return <SherlockOperations/>
}
