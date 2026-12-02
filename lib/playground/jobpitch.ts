export const market = [
  {name:"JobPitch Studio", detail:"Free during beta", note:"A person confirms their career facts, checks role fit, then reuses those facts in an application and interview practice.", url:"https://jobpitch.studio/"},
  {name:"Teal", detail:"Free tier · $13 weekly option", note:"Resume tailoring and job tracking sit in one workspace. A weekly plan gives job seekers a short purchase window.", url:"https://www.tealhq.com/pricing"},
  {name:"Kickresume", detail:"Free and paid plans", note:"Resume templates, writing tools and an ATS check give applicants several ways to prepare a document.", url:"https://www.kickresume.com/en/pricing/"},
]
export const histories = [
  {name:"LinkedIn", detail:"2016 · Acquisition", note:"Microsoft acquired LinkedIn. A durable professional profile is one reference point for a career record that outlasts a single application.", url:"https://news.microsoft.com/facts-about-microsoft/"},
  {name:"Stack Overflow Developer Story", detail:"2022 · Product sunset", note:"Stack Overflow retired Developer Story and its original Jobs offering. Its team described the difficulty of differentiating in direct hiring.", url:"https://meta.stackoverflow.com/questions/415293/sunsetting-jobs-developer-story"},
]
export const people = [
  {id:"jp-mina", name:"Mina Patel", role:"Operations lead", fit:"Interviewing after a restructure", avatar:"vibrent_1", fact:"Redesigned a weekly handoff and cut the review cycle from five days to three.", task:"Prepare a story about reducing delays.", gap:"Budget ownership is absent from the career record.", response:"I can explain those two days. Keep the original numbers beside the draft.", limit:29},
  {id:"jp-theo", name:"Theo Walsh", role:"Returning analyst", fit:"Preparing a first interview after a career break", avatar:"vibrent_8", fact:"Built a monthly reconciliation checklist used by six analysts.", task:"Prepare a story about improving data quality.", gap:"A financial saving has not been documented.", response:"The checklist is mine. I want to remove the implied cost saving before I practise.", limit:15},
  {id:"jp-ada", name:"Ada Chen", role:"Independent consultant", fit:"Turning contract work into interview examples", avatar:"vibrent_9", fact:"Ran discovery workshops across three client teams and delivered one shared rollout plan.", task:"Prepare a story about aligning stakeholders.", gap:"Headcount responsibility has not been confirmed.", response:"I’d use this for a client interview if I could keep their name private.", limit:9},
] as const
export const offers = [9,19,49]
export function signal(limit:number, price:number) {
  if (price <= limit) return "Join pilot"
  if (price <= limit + 10) return "Change offer"
  return "Decline"
}
export function decision(count:number, yes:number, conditional:number) {
  if (count < 3) return {title:"Insufficient evidence", next:"Complete three distinct pilot interviews before making a product decision."}
  if (yes >= 2) return {title:"Build", next:"Pilot one paid interview-prep pack. Track whether customers reuse the same story in their next application."}
  if (yes || conditional) return {title:"Pivot", next:"Retest a smaller one-interview pack. Ask participants which parts they would pay to keep."}
  return {title:"Kill this offer", next:"Retire this price and package. Keep the confirmed career record and investigate a different use case."}
}
