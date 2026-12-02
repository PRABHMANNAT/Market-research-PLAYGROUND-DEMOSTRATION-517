import connections from "./sherlock-data/connections.json"
import specialistsIndex from "./sherlock-data/specialists.json"
import { candidates, specialists } from "./founder-demo-fixtures"
import { founderDemoRoutes as routes } from "./routes"

export type SearchFocus = "claims" | "clinic" | "hardware" | "network"
export type NetworkProfile = {
  id: string; name: string; role: string; company: string; city?: string; expertise?: string
  avatar?: string; href?: string; action?: string
}

export const focusLabels = { claims: "Legal & regulatory", clinic: "Clinical testing", hardware: "Engineering", network: "Network search" }
export function readFocus(text: string): SearchFocus {
  if (/lawyer|counsel|legal|claims?|regulat|consent|solicitor|attorney/i.test(text)) return "claims"
  if (/engineer|technical|tech experts?|developer|firmware|hardware|enclosure|\bCAD\b|prototype|manufactur|3d|suppl(?:y|ier)|equipment design/i.test(text)) return "hardware"
  if (/clinic|nurs|testers?|patients?|physician|doctor|hospital/i.test(text)) return "clinic"
  return "network"
}
export const questions = {
  claims: { artifact: "What can counsel review?", samples: ["Draft device claims", "Pilot consent form"], decision: "Which decision should the review support?", outcomes: ["Revise the product wording", "Set the scope of a clinic pilot"] },
  clinic: { artifact: "What will a participant try?", samples: ["Unbox a working kit", "Walk through the setup screens"], decision: "What would make this pilot worth expanding?", outcomes: ["Staff finish setup unaided", "A clinic commits to a second trial"] },
  hardware: { artifact: "What can the engineer inspect?", samples: ["Enclosure CAD files", "A working bench prototype"], decision: "What could hold up the next build?", outcomes: ["Fit and assembly tolerances", "Component supply and lead times"] },
  network: { artifact: "What experience would help most?", samples: ["Product discovery", "Business operations"], decision: "What would you like to work through together?", outcomes: ["Review a product decision", "Plan a pilot"] },
} as const

export const directory: NetworkProfile[] = [
  ...connections.map(([id, name, role, company]) => ({ id, name, role, company })),
  ...specialistsIndex.map(([id, name, role, company, city, expertise]) => ({ id, name, role, company, city, expertise })),
  ...specialists.map(s => ({ id: s.avatar, name: s.name, role: s.role, company: "", expertise: s.topic, avatar: s.avatar,
    href: routes.connections + "?expert=" + encodeURIComponent(s.role), action: "Plan a call" })),
  ...candidates.map(p => ({ id: p.id, name: p.name, role: p.role, company: p.organization, expertise: p.detail, avatar: p.avatar,
    href: routes.pilots + "?candidate=" + p.id, action: "Open pilot profile" })),
]
export const profileById = new Map(directory.map(p => [p.id, p]))

function normalize(text: string) {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()
}
const index = directory.map(person => ({
  person, title: normalize(person.role), name: normalize(person.name),
  text: normalize([person.name, person.role, person.company, person.city, person.expertise].filter(Boolean).join(" ")),
}))
const stop = new Set("a an and or to for of the our from who with would could can have be their are they that this find look looking need want someone somebody people person me my us please near around in across few check review should help will what tell know before next new set today during also get work pilot find medical technical experts expert testers search network draft decision plan together".split(" "))
const focusTerms: Record<SearchFocus, readonly string[]> = {
  claims: ["legal", "lawyer", "regulatory", "counsel", "solicitor", "attorney", "law firm"],
  clinic: ["clinical", "clinic", "clinician", "physician", "patient", "hospital", "doctor", "nursing", "care coordinator", "home equipment", "human factors"],
  hardware: ["engineer", "hardware", "mechanical", "industrial design", "manufacturing", "component", "embedded", "sourcing", "supply chain", "product design"],
  network: [],
}
const cities = [...new Set(specialistsIndex.map(row => row[4]))]
export function makeSearch(focus: SearchFocus, request: string, detail: string) {
  const raw = normalize(request)
  const all = normalize(request + " " + detail)
  const city = cities.find(c => all.split(" ").includes(c.toLowerCase()))
  const words = (text: string) => [...new Set(text.split(" ").filter(w => w.length >= 2 && !stop.has(w) && w !== city?.toLowerCase()))]
  return { focus, city, terms: words(raw), details: words(all), request: raw }
}
export type ProfileQuery = ReturnType<typeof makeSearch>
export type ProfileMatch = { person: NetworkProfile; score: number; reason: string }
const matchesWord = (text: string, term: string) => (" " + text).includes(" " + term)
export function matchAt(position: number, search: ProfileQuery): ProfileMatch | undefined {
  const row = index[position]
  if (search.city && row.person.city !== search.city) return
  const focus = focusTerms[search.focus].filter(term => matchesWord(row.text, term))
  const terms = search.terms.filter(term => matchesWord(row.text, term))
  const details = search.details.filter(term => !terms.includes(term) && matchesWord(row.text, term))
  const named = row.name.length > 4 && (" " + search.request + " ").includes(" " + row.name + " ")
  if (!named && (search.focus === "network" ? !terms.length : !focus.length)) return
  const score = (named ? 100 : 0) + Math.min(focus.length, 3) * 2 + terms.length * 3 + details.length * 4 +
    [...new Set([...focus, ...terms])].filter(word => matchesWord(row.title, word)).length * 4
  const labels = [...new Set([...details, ...terms, ...focus])]
  const reasons = labels.filter(term => !labels.some(other => other !== term && other.startsWith(term))).slice(0, 3)
  return { person: row.person, score, reason: named ? "Name matches your brief" : "Matched on " + reasons.join(", ") }
}
export function filterProfiles(people: NetworkProfile[], request: string): NetworkProfile[] {
  const terms = normalize(request).split(" ").filter(Boolean)
  if (!terms.length) return people
  return people.filter(person => {
    const text = normalize([person.name, person.role, person.company, person.city, person.expertise].filter(Boolean).join(" "))
    return terms.every(term => text.includes(term))
  })
}
