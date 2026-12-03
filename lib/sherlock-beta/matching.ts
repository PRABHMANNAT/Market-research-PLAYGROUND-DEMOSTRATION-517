import { createHash } from "node:crypto"
import type { StartupContext } from "./contracts"

const stop = new Set("find search looking need someone some who can for the our with want help from my me and into based people professionals person expert suitable potential would could looking looking to an i of a in on at that by this is be experienced let please".split(" "))
const aliases: Record<string, string[]> = {
  gtm: ["growth","sales","marketing","commercial"], lawyer: ["counsel","legal","solicitor"],
  pilot: ["tester","buyer","customer","operations"], tester: ["usability","research","testing"],
  rag: ["retrieval","language","llm"], engineer: ["engineering","developer"], pricing: ["monetisation","commercial"],
}
export function searchWords(value: string) {
  return [...new Set((value.toLowerCase().match(/[a-z0-9]{2,40}/g) ?? []).filter(word=>!stop.has(word)))].slice(0,12)
}
const geography = /\b(?:based in|located in|in|near|across)\s+([\p{L}\p{N}][\p{L}\p{N} .'-]{0,60}?)(?=\s+(?:with|who|for|that|working|to help)\b|[,.!?;]|$)/iu
export type Criteria = { words: string[]; location: string; industry: string; purpose: string; stage: string }
export function criteriaFor(prompt: string, location: string, context?: StartupContext | null): Criteria {
  const candidate = prompt.match(geography)
  const places = /^(sydney|melbourne|brisbane|perth|adelaide|hobart|canberra|australia|london|singapore|japan|tokyo|india|usa|us|united states|uk|united kingdom|europe|new zealand|canada|germany|france|dubai|new york|san francisco|toronto)$/i
  const located = candidate && (/^(based|located|near)\b/i.test(candidate[0]) ||
    places.test(candidate[1].trim()) || /^[A-Z][a-z]+(?:[ -][A-Z][a-z]+)*$/.test(candidate[1].trim())) ? candidate : null
  const promptTerms = searchWords(located ? prompt.replace(located[0],"") : prompt)
  const targetMarket = /\b(?:our|my) target market\b/i.test(prompt) ? context?.markets.split(/[,;\n]/)[0].trim() : ""
  const words = [...new Set([...promptTerms, ...promptTerms.flatMap(word=>aliases[word] ?? []),
    ...(promptTerms.length < 3 ? searchWords(context?.industry ?? "") : [])])].slice(0,18)
  return { words, location: location || located?.[1]?.trim() || targetMarket || "", industry: context?.industry ?? "",
    purpose: promptTerms.slice(0,5).join(" "), stage: context?.stage ?? "" }
}
export function rankEvidence(profile: {role:string; organization:string; location:string; expertise:string; summary:string}, criteria: Criteria) {
  const searchable = [profile.role,profile.organization,profile.expertise,profile.summary].join(" ").toLowerCase()
  const terms = criteria.words.filter(word=>new RegExp("\\b"+word+"\\b","i").test(searchable))
  const location = profile.location.toLowerCase()
  if (!terms.length || (criteria.location && !location.includes(criteria.location.toLowerCase()))) return null
  const geographyScore = criteria.location ? 0.15 : location.includes("sydney") ? 0.12 :
    location.includes("melbourne") ? 0.1 : location.includes("brisbane") ? 0.08 :
    /australia|perth|adelaide|hobart|canberra|darwin|gold coast/.test(location) ? 0.05 : 0
  return { score: Math.min(0.8,terms.length*0.085+geographyScore), reason: "Relevant source terms: "+terms.slice(0,5).join(", ") }
}
export function identityKey(name: string, organization: string) {
  const normalized=[name,organization].map(v=>v.normalize("NFKD").replace(/\p{Mark}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()).join("|")
  return createHash("sha256").update(normalized).digest("hex")
}
