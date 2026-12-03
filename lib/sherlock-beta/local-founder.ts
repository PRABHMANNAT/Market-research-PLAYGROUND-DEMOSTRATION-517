import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import type { StartupContext } from "./contracts"

const origin = process.env.PLAYGROUND_LOCAL_LANDING_ORIGIN
// Both localhost apps use the landing site's HttpOnly session cookie.
export const localLanding = process.env.NODE_ENV === "development" && !isSupabaseConfigured()
  && origin && /^http:\/\/localhost:\d+$/.test(origin) ? origin : null

type LocalAccount = {
  id: string
  product: string
  question: string
  context: { data: StartupContext; completed: boolean } | null
}

async function localRequest(method: "GET" | "POST" | "DELETE", value?: unknown) {
  const token = (await cookies()).get("pg_session")?.value
  if (!localLanding || !token || !/^[a-f0-9]{64}$/.test(token)) return null
  const result = await fetch(localLanding + "/api/local-founder", {
    method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { Cookie: "pg_session=" + token, "Content-Type": "application/json" },
    body: value === undefined ? undefined : JSON.stringify(value),
  })
  if (result.status === 401) return null
  if (!result.ok) throw new Error("The local founder account could not be loaded.")
  return result
}
export const localFounder = cache(async (): Promise<LocalAccount | null> => {
  const response = await localRequest("GET")
  return response ? response.json() : null
})
export async function saveLocalContext(value: { data: StartupContext; completed: boolean }) {
  return Boolean(await localRequest("POST", value))
}
export async function signOutLocalFounder() {
  await localRequest("DELETE")
  const jar = await cookies()
  jar.delete("pg_session")
}
