import { z } from "zod"

const text = (max: number) => z.string().trim().max(max)
const required = (max: number) => text(max).min(1)
export const uuid = z.string().uuid()
export const timezone = required(80).refine(value => {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true } catch { return false }
}, "Use an IANA timezone such as Australia/Sydney.")
const url = text(800).refine(value => !value || safeUrl(value) !== null)
export const contextSchema = z.object({
  founderName: text(120), role: text(120), country: text(100), city: text(100), timezone,
  background: text(1200), experience: text(1200), startupName: text(140), website: url,
  description: text(1800), industry: text(120), subIndustry: text(120), businessModel: text(120),
  customers: text(1000), markets: text(400), stage: text(100), teamSize: text(50), maturity: text(100),
  competitors: text(1000), challenges: text(1200), priorities: text(1200), acquisition: text(1200),
  validation: text(1200), expansion: text(1200), fundraising: text(1200), connections: z.array(text(80)).max(10),
})
export type StartupContext = z.infer<typeof contextSchema>
export const searchSchema = z.object({
  prompt: required(1200), location: text(100).default(""), conversation: uuid.nullable().default(null),
  requestKey: uuid, comprehensive: z.boolean().default(true),
})
export const callSchema = z.object({
  job: uuid, requestKey: uuid, profiles: z.array(uuid).max(7).default([]),
  mode: z.enum(["specific", "flexible"]), purpose: required(300), topics: required(1200),
  preferences: required(1000), timezone, duration: z.coerce.number().int().min(15).max(90),
  instructions: text(1200).default(""), alternatives: z.boolean(),
})
export const statuses = ["requested","under_review","outreach","awaiting_response","availability_confirmed",
  "alternative_proposed","scheduled","rescheduled","completed","declined","unavailable","cancelled"] as const
export const statusLabel: Record<typeof statuses[number], string> = {
  requested: "Requested", under_review: "Under review", outreach: "Outreach in progress",
  awaiting_response: "Awaiting response", availability_confirmed: "Availability confirmed",
  alternative_proposed: "Alternative proposed", scheduled: "Meeting scheduled", rescheduled: "Rescheduled",
  completed: "Completed", declined: "Declined", unavailable: "Unavailable", cancelled: "Cancelled",
}
export const transitions: Partial<Record<typeof statuses[number], Array<typeof statuses[number]>>> = {
  requested:["under_review","declined","cancelled"],
  under_review:["outreach","alternative_proposed","unavailable","declined","cancelled"],
  outreach:["awaiting_response","availability_confirmed","alternative_proposed","unavailable","declined","cancelled"],
  awaiting_response:["availability_confirmed","alternative_proposed","unavailable","declined","cancelled"],
  unavailable:["alternative_proposed","declined","cancelled"],
  alternative_proposed:["outreach","availability_confirmed","declined","cancelled"],
  availability_confirmed:["scheduled","declined","cancelled"],
  scheduled:["rescheduled","completed","cancelled"], rescheduled:["rescheduled","completed","cancelled"],
}
export const transitionSchema = z.object({
  expected: z.enum(statuses), status: z.enum(statuses), profile: uuid.nullable().default(null),
  note: text(2000).default(""), startsAt: z.string().datetime({ offset: true }).nullable().default(null),
  meetSessionId: text(160).optional(), meetJoinUrl: url.optional(), assignee: uuid.optional(),
})
export function safeUrl(input: string): string | null {
  try {
    const url = new URL(input)
    return url.protocol === "https:" && !url.username && !url.password && !!url.hostname ? url.href : null
  } catch { return null }
}
export type Profile = {
  id: string; name: string; role: string; organization: string; location: string; industry: string; expertise: string;
  summary: string; website: string | null; linkedin: string | null; photo: string | null; availability: string;
  verified_at: string | null; pg_sherlock_sources?: Array<{ label: string; url: string | null; evidence: string }>
}
export type Result = { profile: Profile; reason: string; saved: boolean }
export type Conversation = { id: string; title: string; updated_at: string }
export type Job = { id: string; conversation: string; state: string; stage: string }
export type SearchSnapshot = { job: Job | null; messages: Array<{seq: number; role: string; body: string}>; results: Result[] }
export type CalendarEntry = {
  id: string; purpose: string; preferences: string; timezone: string; status: typeof statuses[number]; proposed_at: string | null;
  pg_sherlock_meetings: { starts_at: string; ends_at: string; status: string; meet_join_url: string | null } | null
}
export type ConnectionPerson = { profile: Profile; reason: string; savedAt: string | null }
export type ConnectionSearch = {
  id: string; conversation: string; prompt: string; criteria: import("./matching").Criteria;
  state: string; created_at: string; discovered: number; shortlisted: number; requests: number
}
export type ConnectionCall = CalendarEntry & {
  job: string | null; duration: number; created_at: string; updated_at: string; change_requested_at: string | null;
  confirmed_profile: string | null; update: {label: string;created_at: string} | null;
  pg_sherlock_call_candidates: Array<{profile:string;alternative:boolean;
    pg_sherlock_profiles: (Pick<Profile,"id"|"name"|"role"|"organization"> & {permission?:string}) | null}>
}
export type ConnectionWorkspace = {
  startup: string; industry: string; onboarded: boolean; saved: ConnectionPerson[];
  recommendations: ConnectionPerson[]; searches: ConnectionSearch[]; calls: ConnectionCall[]
}
export type Notice = { id: string; request: string; label: string; read_at: string | null; created_at: string }
