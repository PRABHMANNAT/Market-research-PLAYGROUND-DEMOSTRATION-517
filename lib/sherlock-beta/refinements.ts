import type { Result } from "./contracts"

const fields = ["location", "expertise", "industry", "role", "website", "any"] as const
type FilterField = typeof fields[number]
type ResultFilters = Partial<Record<FilterField, string>>
type ResultSort = "name" | "relevance"

export type ResultView = { filters: ResultFilters; sort: ResultSort }
export const defaultResultView: ResultView = { filters: {}, sort: "relevance" }

type Refinement =
  | { type: "filter"; field: FilterField; value: string }
  | { type: "sort"; sort: ResultSort }
  | { type: "reset" }

const fieldLabel = /^(location|expertise|industry|role|source(?: website)?|website)\b(?:\s*[:=]\s*|\s+(?:to\s+)?)(.+)$/iu

export function readResultRefinement(prompt: string): Refinement | null {
  const text = prompt.trim().replace(/[.!?]+$/, "").replace(/^(?:please|can you|could you)\s+/iu, "")
  if (/^(?:show (?:me )?(?:all|everyone|all results|all matches|all profiles)(?: again)?|(?:clear|reset|remove)(?: all)? (?:the )?filters)$/iu.test(text)) {
    return { type: "reset" }
  }
  if (/^(?:sort(?: (?:the )?(?:results|matches|profiles))?(?: by)?|order(?: by)?) (?:name|alphabetically|a[–-]z)$/iu.test(text)) {
    return { type: "sort", sort: "name" }
  }
  if (/^(?:sort(?: (?:the )?(?:results|matches|profiles))?(?: by)?|order(?: by)?) relevance$/iu.test(text)) {
    return { type: "sort", sort: "relevance" }
  }

  const explicit = text.match(/^(?:filter(?: (?:the )?(?:results|matches|profiles))?(?: by)?|show(?: me)?(?: only)?|only show(?: me)?)\s+(.+)$/iu)?.[1]
  const labeled = (explicit ?? text).match(fieldLabel)
  if (labeled) {
    const label = labeled[1].toLowerCase()
    return { type: "filter", field: label.startsWith("source") ? "website" : label as FilterField, value: labeled[2].trim() }
  }

  const phrase = text.match(/^(?:only show(?: me)?|show(?: me)? only|only|just|(?:narrow|filter)(?: (?:the )?results)? to|keep only)\s+(.+)$/iu)?.[1]
    ?? text.match(/^show(?: me)? ((?:(?:people|profiles|matches|results) )?(?:(?:based|located) )?(?:in|from|near|with) .+)$/iu)?.[1]
    ?? text.match(/^show(?: me)? (.+) (?:matches|results)$/iu)?.[1]
  if (!phrase) return null

  const location = phrase.match(/^(?:(?:people|profiles|matches|results) )?(?:(?:based|located) )?(?:in|from|near) (.+)$/iu)?.[1]
  if (location) return { type: "filter", field: "location", value: location }
  const expertise = phrase.match(/^(?:(?:people|profiles|matches|results) )?with (?:expertise in |experience in )?(.+)$/iu)?.[1]
  if (expertise) return { type: "filter", field: "expertise", value: expertise }
  return { type: "filter", field: "any", value: phrase }
}

export function updateResultView(view: ResultView, change: Refinement): ResultView {
  if (change.type === "reset") return { ...view, filters: {} }
  if (change.type === "sort") return { ...view, sort: change.sort }
  return { ...view, filters: { ...view.filters, [change.field]: change.value } }
}

function normalized(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
}

export function refineResults(results: Result[], view: ResultView) {
  const visible = results.filter(({profile}) => fields.every(field => {
    const value = view.filters[field]
    if (!value) return true
    const source = [profile.website, ...(profile.pg_sherlock_sources?.map(item => item.url) ?? [])]
    const targets = field === "any"
      ? [profile.name, profile.role, profile.location, profile.expertise, profile.industry, profile.organization, ...source]
      : field === "website" ? source : [profile[field]]
    const term = normalized(value)
    return targets.some(target => target && normalized(target).includes(term))
  }))
  if (view.sort === "name") visible.sort((a, b) => a.profile.name.localeCompare(b.profile.name))
  return visible
}
