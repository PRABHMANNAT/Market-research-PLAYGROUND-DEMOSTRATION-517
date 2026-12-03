import type { StartupContext } from "./contracts"
import { criteriaFor, searchWords, type Criteria } from "./matching"

const lowSignal=new Set("startup business product software platform company team people skill service services users user professionals industry help tool app solution technology validate testing support".split(" "))
const categories: Record<string,string[]> = {
  healthcare:["healthcare","clinic","hospital","nursing","medical","reception","procurement"],
  fintech:["fintech","finance","financial","banking","payments","compliance","treasury","risk"],
  education:["education","university","student","school","teacher","adviser"],
  logistics:["logistics","warehouse","supply","transport","fleet"],
  cybersecurity:["cybersecurity","security","privacy","governance"],
}
const intentWords: Record<string,string[]> = {
  testers:["usability","researcher","tester"], customers:["buyer","procurement","operator"],
  experts:["specialist","practitioner"], developers:["engineer","developer","architect"],
  marketing:["growth","sales","commercial"], advisors:["advisor","mentor"], investors:["investment","venture"], partners:["partnerships","alliances"],
}
function words(value:string){return searchWords(value).filter(word=>!lowSignal.has(word))}
export function recommendationTerms(context: StartupContext | null, latest?: Criteria) {
  const industry=words([context?.industry,context?.subIndustry].filter(Boolean).join(" "))
  const related=Object.entries(categories).filter(([key,terms])=>industry.includes(key)||terms.some(term=>industry.includes(term))).flatMap(([,terms])=>terms)
  const audience=words([context?.customers,context?.description].filter(Boolean).join(" "))
  const priorities=words([context?.priorities,context?.challenges,context?.acquisition,context?.validation,context?.expansion].filter(Boolean).join(" "))
  const needs=(context?.connections??[]).flatMap(value=>Object.entries(intentWords).filter(([key])=>value.toLowerCase().includes(key)).flatMap(([,group])=>group))
  const sector=[...new Set([...industry,...related])]
  const primary=latest ? latest.words.filter(word=>!lowSignal.has(word)) :
    context ? (sector.length ? sector : audience).slice(0,22) : []
  const market=context?.markets?.split(/[,;\n]/)[0].trim()??""
  const marketLocation=market ? criteriaFor("Find professionals in "+market,"").location : ""
  return {primary,support:[...new Set([...industry,...needs,...audience,...priorities])].slice(0,20),
    location:latest ? latest.location : marketLocation && !/^(australia|australian)$/i.test(marketLocation) ? marketLocation : ""}
}
