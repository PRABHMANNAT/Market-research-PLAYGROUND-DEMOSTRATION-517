import type { ReactNode } from "react"
import { FounderDemoWorkspace } from "@/components/playground/founder-demo/workspace"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { getSessionUser } from "@/lib/auth"
import { isIndustryId } from "@/lib/playground/product-industries"

export default async function FounderDemoLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser()
  const industry = user?.user_metadata?.industry
  return <FounderDemoWorkspace key={user?.id ?? "guest"} accountId={user?.id}
    founderIndustry={isIndustryId(industry) ? industry : undefined}
    showStudies={isSupabaseConfigured()}>{children}</FounderDemoWorkspace>
}
