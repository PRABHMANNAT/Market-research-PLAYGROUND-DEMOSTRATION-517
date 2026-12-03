import { redirect } from "next/navigation"
import { localLanding } from "@/lib/sherlock-beta/local-founder"
import { workspaceHome } from "@/lib/playground/routes"

export default function HomePage() {
  redirect(localLanding ?? workspaceHome.founder)
}
