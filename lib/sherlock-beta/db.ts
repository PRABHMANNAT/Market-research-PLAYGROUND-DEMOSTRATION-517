import "server-only"
import { createClient } from "@supabase/supabase-js"
import { getSessionUser } from "@/lib/auth"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import type { StartupContext } from "./contracts"

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export function dbConfigured() {
  return isSupabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}
export function database() {
  if (!dbConfigured()) throw new ApiError(503,"Sherlock’s database has not been configured.")
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
  })
}
export async function founder() {
  if (!dbConfigured()) throw new ApiError(503,"Sherlock’s database has not been configured.")
  const user = await getSessionUser()
  if (!user) throw new ApiError(401,"Sign in to use Sherlock.")
  return user
}
export async function operator() {
  const user = await founder()
  if (user.app_metadata?.sherlock_ops !== true) throw new ApiError(403,"Playground operations access is required.")
  return user
}
const dbMessages: Record<string,[number,string]> = {
  active_search:[409,"A search is already running. Wait for it to finish or cancel it."],
  not_found:[404,"This record is unavailable."], chat_limit:[429,"You’ve reached today’s search message limit."],
  status_changed:[409,"This request changed. Refresh before updating it."],
  invalid_transition:[400,"This status change is not available."],
  invalid_candidates:[400,"Choose eligible professionals from the search results."],
  invalid_schedule:[400,"Choose a professional and a future time."],
  calendar_conflict:[409,"This time overlaps another confirmed meeting."],
  request_limit:[429,"You’ve reached today’s call request limit."],
}
export function checked<T>(response: {data:T;error:{code?:string;message:string}|null}): T {
  if (!response.error) return response.data
  const mapped = dbMessages[response.error.message]
  if (mapped) throw new ApiError(...mapped)
  console.error("sherlock_database", { code:response.error.code })
  throw new ApiError(503,"The Sherlock database could not complete that request.")
}
export async function startupContext(owner: string) {
  return checked(await database().from("pg_sherlock_context").select("data,completed,updated_at")
    .eq("owner",owner).maybeSingle<{data:StartupContext;completed:boolean;updated_at:string}>())
}
