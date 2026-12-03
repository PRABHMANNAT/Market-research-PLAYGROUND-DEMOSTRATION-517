"use client"

import type { ReactNode } from "react"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"

const LegacyWorkspaceShell = dynamic(() => import("./global-workspace-shell"))

export default function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isPlayground =
    ["/", "/founder", "/tester", "/login", "/student/login", "/settings", "/settings/profile"].includes(pathname) ||
    pathname === "/demo/jobpitch" ||
    pathname.startsWith("/founder/") ||
    pathname.startsWith("/tester/")

  return isPlayground ? children : <LegacyWorkspaceShell>{children}</LegacyWorkspaceShell>
}
