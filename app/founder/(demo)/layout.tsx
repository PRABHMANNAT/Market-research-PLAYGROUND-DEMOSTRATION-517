import type { ReactNode } from "react"
import { FounderDemoWorkspace } from "@/components/playground/founder-demo/workspace"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { localFounder } from "@/lib/sherlock-beta/local-founder"
import { getSessionUser } from "@/lib/auth"
import { dbConfigured, startupContext } from "@/lib/sherlock-beta/db"
import { audienceForIndustry, findIndustryId } from "@/lib/playground/product-industries"

export default async function FounderDemoLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser()
  const localAccount = !user ? await localFounder() : null
  const accountId = user?.id ?? localAccount?.id
  const record = localAccount?.context ?? (user && dbConfigured() ? await startupContext(user.id).catch(() => null) : null)
  const context = record?.completed ? record.data : null
  const industry = findIndustryId(context?.industry) ?? findIndustryId(user?.user_metadata?.industry)
  return <FounderDemoWorkspace key={accountId ?? "guest"} accountId={accountId}
    defaultSample={accountId && accountId === process.env.PLAYGROUND_INGEN_DEMO_ACCOUNT_ID ? "ingen-student" : null}
    founderIndustry={industry}
    startupProject={context ? { name: context.startupName, goal: context.priorities || context.description,
      industry, audience: industry ? audienceForIndustry(industry) : "home" } : undefined}
    showStudies={isSupabaseConfigured()}>{children}</FounderDemoWorkspace>
}
