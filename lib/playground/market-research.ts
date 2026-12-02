import { market, histories } from "./jobpitch"

export interface MarketCase {
  name: string
  category: string
  observation: string
  question: string
  url: string
}

const hiring: MarketCase[] = [
  {name:"Ashby", category:"Recruiting operations", observation:"Ashby brings applicant tracking, scheduling and analytics into one recruiting platform.", question:"Would recruiters adopt a scorecard tool if their interview schedule already lives in an ATS?", url:"https://www.ashbyhq.com/"},
  {name:"Greenhouse", category:"Interview workflows", observation:"Greenhouse presents sourcing, interviewing and applicant tracking as parts of one hiring system.", question:"Can hiring managers complete a structured debrief without opening a second system?", url:"https://www.greenhouse.com/"},
  {name:"Workable", category:"Recruiting automation", observation:"Workable describes recruiting software that sources, screens and engages candidates inside its ATS.", question:"After screening, where do teams still chase hiring managers for a decision?", url:"https://www.workable.com/"},
]
const health: MarketCase[] = [
  {name:"TytoCare", category:"Virtual care", observation:"TytoCare offers remote physical exams through its Home Smart Clinic.", question:"Who should walk a first-time user through a home exam kit?", url:"https://www.tytocare.com/"},
  {name:"Withings", category:"Remote monitoring", observation:"Withings offers connected monitoring devices alongside logistics, integration and program support.", question:"Which setup and support tasks would a clinic expect its device supplier to own?", url:"https://www.withings.com/en-us/pages/solutions"},
]

export function marketCases(audience: string) {
  if (audience === "career") return [...market, ...histories].map(item=>({
    name:item.name, category:item.detail, observation:item.note, url:item.url,
    question:item.name === "JobPitch Studio" ? "Would someone buy a one-off rehearsal pack for an upcoming interview?" : "What would make a job seeker reuse a confirmed career story instead of starting a new draft?"
  }))
  return audience === "hiring" ? hiring : health
}
