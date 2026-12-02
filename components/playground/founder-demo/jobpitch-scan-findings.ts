import { checkpoints, findings } from "@/lib/playground/jobpitch-research"

export const specialties = {
  privacy: "privacy reviewers",
  policy: "commercial policy reviewers",
  product: "product designers",
  frontend: "accessibility engineers",
} as const
export type Specialty = keyof typeof specialties

const coachCapture = {
  ...checkpoints.find(point=>point.id==="processing")!,
  id:"coach-sharing", file:"coach-privacy", label:"Coach sharing disclosures",
  width:720,height:234,x:240,y:140,heightPage:630,
}
const coachFinding = {
  ...findings.find(item=>item.id==="cv-context")!,
  id:"coach-sharing", title:"Coach notes can draw on unshared sections",
  observation:"The privacy policy says a shared Fit assessment can include notes derived from Resume Base and career direction even when those sections are withheld.",
  fix:"Show an example of the derived notes before the applicant grants coach access. Ask applicants to predict what their coach will see.",
  sources:["privacy"] as const,
}
const pins=["liability","six-month","signup","home-feature","signup","processing"]
export const scanFindings = [
  {item:coachFinding,point:coachCapture,specialty:"privacy" as Specialty},
  ...findings.map((item,i)=>({
    item, point:checkpoints.find(point=>point.id===pins[i])!,
    specialty:item.id==="cv-context" ? "privacy" as const : item.owner,
  })),
]
export function scanFinding(id?:string) {
  return scanFindings.find(({item})=>item.id===id)
}
