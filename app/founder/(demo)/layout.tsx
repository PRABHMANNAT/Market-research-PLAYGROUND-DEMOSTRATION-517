import type { ReactNode } from "react"
import { FounderDemoWorkspace } from "@/components/playground/founder-demo/workspace"

import { isSupabaseConfigured } from "@/lib/supabase/config"

export default function FounderDemoLayout({ children }: { children: ReactNode }) {
  return <FounderDemoWorkspace showStudies={isSupabaseConfigured()}>{children}</FounderDemoWorkspace>
}
