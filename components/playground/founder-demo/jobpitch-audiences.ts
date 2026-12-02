export const audiences = {
  pilot: {label:"Find pilot users",heading:"Find pilot users.",detail:"Recruit applicants with an interview in the next ten days.",results:"Pilot users",scope:"Sydney · Interview prep"},
  tester: {label:"Find product testers",heading:"Find product testers.",detail:"Test how applicants understand signup, privacy and interview practice.",results:"Product testers",scope:"Sydney · Usability testing"},
  industry: {label:"Find industry professionals",heading:"Find industry professionals.",detail:"Explore your CRM for product, technology and consulting perspectives.",results:"Industry professionals",scope:"CRM · Industry contacts"},
} as const
export type Audience = keyof typeof audiences
export function audienceFor(text:string):Audience {
  if(/industry|professionals?|canva|mastercard|deloitte|deepak/i.test(text)) return "industry"
  if(/tester|usability/i.test(text) && !/pilot/i.test(text)) return "tester"
  return "pilot"
}
export type MatchCard = {name:string; role:string; detail:string; portrait:number;company?:string;sourceId?:string;link?:string}
const tasks = [
  ["Zoe Harper","Graduate applicant","First click from interview guide"],
  ["Ryan Mills","Career changer","Compare practice and paid passes"],
  ["Eva Reyes","Product analyst","Track a selected pass through signup"],
  ["Hugo Finch","Research coordinator","Review CV-sharing explanations"],
  ["Ivy Nash","Design researcher","Check comprehension of coach access"],
  ["Arun Blake","Risk analyst","Practise a redacted achievement"],
  ["Lia Ford","Operations associate","Compare refund and pricing summaries"],
  ["Noah Pike","QA analyst","Test keyboard-only signup"],
  ["Maya Vale","Service designer","Find where a practice session starts"],
  ["Oscar Li","Returning applicant","Review saved application data"],
  ["Sara Reed","Business analyst","Check deletion and retention guidance"],
  ["Adam Lane","Support lead","Try signup with autofill"],
]
export const productTesters:MatchCard[] = tasks.map(([name,role,detail],i)=>({name,role,detail,portrait:21+i}))
export function industryContacts(rows:string[][]):MatchCard[] {
  return rows.filter(([id,,,company])=>/^(canva|mastercard)$|deloitte/i.test(company) || id==="c1279f4b1ae17d")
    .sort((a,b)=>a[0].localeCompare(b[0])).map(([id,name,role,company],i)=>({
      sourceId:id,name,role,company,detail:company,portrait:33+i%18,
      link:id==="c1279f4b1ae17d"?"https://www.linkedin.com/in/deepak-upadhyay-25a27517/":undefined,
    }))
}
