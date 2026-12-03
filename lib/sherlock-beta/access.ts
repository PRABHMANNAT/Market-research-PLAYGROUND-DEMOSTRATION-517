import "server-only"
import { getSessionUser } from "@/lib/auth"
import { dbConfigured } from "./db"
export async function workspaceAccess() {
  if (!dbConfigured()) return "setup" as const
  return await getSessionUser() ? "ready" as const : "signin" as const
}
