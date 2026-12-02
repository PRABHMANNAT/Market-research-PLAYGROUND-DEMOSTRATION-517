export const stages = ["brief","market","browser","testers","theatre","creative","meet","report"] as const
export type Stage = typeof stages[number]
export type Surface = Exclude<Stage,"brief">

export const script: Record<Stage,{title:string;prompt:string;reply:string;match:RegExp}> = {
  brief: {
    title:"Decision", prompt:"Which paid feature should JobPitch test with candidates after they land an interview?",
    reply:"Test a single practice session built from the application the employer already has. Start with risk and compliance candidates who have an interview booked. The business question is whether they would buy that session on its own or expect it in their pass.",
    match:/should.*(?:build|paid)|set the decision|interview in five days/i,
  },
  market: {
    title:"Research", prompt:"Why would an applicant pay JobPitch for rehearsal when they can already practise elsewhere?",
    reply:"The hard comparison is GetInterviewLoop. It already stores stories and tests follow-ups. JobPitch’s test is narrower: start with the exact claim the panel has read, then show where the follow-up and revision come from.",
    match:/market|competit|competat|compar.*(?:tools|coach|alternatives)|positioning|interviewloop/i,
  },
  browser: {
    title:"Browser", prompt:"@Sherlock follow Mina through the real JobPitch site. Check the prep journey, signup, pricing, Terms and Refunds.",
    reply:"I’ll replay the public path from the AI governance guide to pricing and signup. Watch the 180-day pass and the two billing descriptions in Terms. Those are the first fixes to discuss with the owner.",
    match:/@sherlock|website|browser|audit|check.*(?:privacy|terms|pricing|site)|jobpitch\.studio/i,
  },
  testers: {
    title:"People", prompt:"Find a tester and the right specialists for these findings.",
    reply:"I’d recruit someone with an interview in the next ten days and a redacted claim they can defend. Route the terms and refund discrepancies to a commercial reviewer, the rehearsal preview to a designer, and the form labels to a frontend engineer.",
    match:/tester|recruit|shortlist|find.*(?:people|person|help|candidate)|specialist|who can fix/i,
  },
  theatre: {
    title:"Observation Room", prompt:"Simulate a returning analyst trying the practice session. Which claims can he safely use?",
    reply:"Watch whether the applicant can distinguish what their record supports from what they still need to verify. Switch cases in the observation room, then use the debrief to plan a human test.",
    match:/observation|simulat|first (?:visit|rehearsal)|run.*rehearsal/i,
  },
  creative: {
    title:"Creative", prompt:"Draft two homepage messages for this rehearsal. Show me what the first click should open.",
    reply:"Compare the exact-claim message with the AI governance panel message. Both previews open the same example, so a participant’s response tells us which promise they understood.",
    match:/creative|hero|variants|marketing|homepage messages/i,
  },
  meet: {
    title:"Meet", prompt:"Open Playground Meet and give me a 15-minute guide for the selected tester.",
    reply:"Ask for context, watch their first click, then give them the same panel follow-up twice. Afterwards ask what they last paid for and what they'd book for the upcoming interview.",
    match:/meet|interview guide|15.minute|connect/i,
  },
  report: {
    title:"Fix report", prompt:"Write the decision and fix report. What does Krish need to do before charging?",
    reply:"The report puts the two policy fixes first and links to each passage. Then prototype the rehearsal preview, test it with five interview-bound candidates and decide whether to run a paid follow-up.",
    match:/report|before charging|paid feature|remediation|next step|verdict/i,
  },
}

export const variants = [
  "Practise defending a claim you already made.",
  "Be ready for your AI governance panel’s follow-up.",
] as const

export const guide = [
  ["0–3 min","Set the context","What is the role, and which claim in your application do you expect to be asked about? Share a redacted version."],
  ["3–6 min","Watch the first click","Starting at the homepage, find where you would practise that claim. Tell me what you think you will get."],
  ["6–12 min","Run two attempts","Answer the same follow-up twice. On the second attempt, use the source claim and include one verifiable detail about your contribution."],
  ["12–15 min","Ask about a real purchase","What did you last pay for to prepare for an interview? What did you get? Would you book this as part of a pass or as a single session?"],
]

const intentOrder: Stage[] = ["report","testers","creative","meet","theatre","browser","market","brief"]
export function resolveStage(text:string):Stage|null {
  const exact = stages.find(stage=>script[stage].prompt.toLowerCase()===text.toLowerCase())
  if (exact) return exact
  if (/^\s*@sherlock\b/i.test(text)) return "browser"
  return intentOrder.find(stage=>script[stage].match.test(text)) ?? null
}
export function nextStage(stage:Stage):Stage | null {
  return stages[stages.indexOf(stage)+1] ?? null
}
export function isSurface(stage:Stage):stage is Surface {
  return stage!=="brief"
}
