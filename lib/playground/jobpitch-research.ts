import captures from "./jobpitch-captures.json"

export const auditDate = "2 December 2026"
export const signupPath = "/login?mode=signup&next=/onboard/upload"
export const study = {
  title: "From risk controls to an AI governance interview",
  context: "Mina has five days before a panel interview. She has already tailored her CV for an AI governance role after a restructure.",
  claim: "I redesigned our weekly risk review handoff and cut the review cycle from five days to three.",
  probe: "What did you personally change, how did you measure the two days, and who validated the result?",
  decision: "Can JobPitch turn a claim from a submitted application into a rehearsal someone would pay for?",
  hypothesis: "Practise defending a claim you already made in your application.",
  recommendation: "Pilot one claim-led rehearsal with five risk and compliance professionals. Bring the public offer and policies into agreement before asking for payment.",
}

export const sources = {
  home: { title: "JobPitch homepage", url: "https://jobpitch.studio/" },
  guide: { title: "JobPitch AI governance interview guide", url: "https://jobpitch.studio/guides/ai-governance-interview-questions" },
  risk: { title: "JobPitch risk management roles", url: "https://jobpitch.studio/for/risk_management" },
  career: { title: "JobPitch Career Profile", url: "https://jobpitch.studio/features/career-profile" },
  prep: { title: "JobPitch Question Match and Behavioural Q&A", url: "https://jobpitch.studio/features/interview-preparation" },
  fit: { title: "JobPitch Fit Assessor", url: "https://jobpitch.studio/features/fit-assessor" },
  pricing: { title: "JobPitch public pricing", url: "https://jobpitch.studio/pricing" },
  signup: { title: "JobPitch public signup", url: "https://jobpitch.studio" + signupPath },
  privacy: { title: "JobPitch privacy policy", url: "https://jobpitch.studio/privacy" },
  terms: { title: "JobPitch beta terms", url: "https://jobpitch.studio/terms" },
  refunds: { title: "JobPitch refund policy", url: "https://jobpitch.studio/refunds" },
  loop: { title: "GetInterviewLoop story bank and drills", url: "https://getinterviewloop.com/" },
  loopPlans: { title: "GetInterviewLoop pricing", url: "https://getinterviewloop.com/pricing" },
  buddy: { title: "Interview Buddy Australia", url: "https://www.interviewbuddy.com.au/" },
  round: { title: "RoundAlpha behavioural interview", url: "https://www.roundalpha.com/mock-interview/behavioural-interview" },
  ps: { title: "PS Careers 90-minute role-play coaching", url: "https://pscareers.com.au/product/interview-coaching-standard-90-minutes/" },
  apsc: { title: "Australian Public Service Commission interview guide", url: "https://www.apsc.gov.au/working-aps/joining-aps/cracking-code/7-interview-and-other-assessment-cracking-code" },
} as const
export type Source = keyof typeof sources

type Alternative = {
  name: string
  initials: string
  lane: string
  start: string
  practice: string
  offer: string
  implication: string
  sources: Source[]
}

export const alternatives: Alternative[] = [
  {
    name: "JobPitch Studio", initials: "JP", lane: "Current product",
    start: "Confirm roles and achievements in Career Profile. Fit Assessor and Application Builder reuse that record.",
    practice: "Question Match maps questions to confirmed stories. Behavioural Q&A builds a reusable written story bank.",
    offer: "A$1 Trial Day, A$49 for 30 days, plus longer passes. The free plan lists three Question Match checks.",
    implication: "The application is already a useful starting point. Start a pilot from one specific claim in a submitted application and test whether that handoff earns a purchase.",
    sources: ["career", "prep", "pricing"],
  },
  {
    name: "GetInterviewLoop", initials: "IL", lane: "Closest substitute",
    start: "Capture a story from a résumé or from a conversation. Review facts and their fit to the employer’s competencies.",
    practice: "Spoken recall, probing follow-up questions, and metric sourcing. It already tests whether a story holds up under pressure.",
    offer: "One free scored drill. The pricing page lists US$19 monthly Premium and says paid access is opening soon.",
    implication: "A story bank and follow-up drills are already competitive features. Test the value of starting from the specific application claim the panel will have in front of them.",
    sources: ["loop", "loopPlans"],
  },
  {
    name: "Interview Buddy", initials: "IB", lane: "Australian self-serve",
    start: "Choose an employer, interview focus and job title. CV and job ad are optional inputs.",
    practice: "Spoken behavioural practice with a scorecard and model answer.",
    offer: "Three free practice interviews after signup.",
    implication: "Show useful practice before making a CV upload feel mandatory. Compare the time to meaningful practice with the local default.",
    sources: ["buddy"],
  },
  {
    name: "RoundAlpha", initials: "RA", lane: "Single-session pricing",
    start: "Enter the role and CV. Add the company or job post for tailored questions.",
    practice: "A 15-minute behavioural round with probing questions and a report.",
    offer: "Its behavioural page advertises a free first interview and a US$2 one-off option for a full interview.",
    implication: "A one-off purchase is already available elsewhere. A higher price needs a distinct deliverable, such as a traceable story and a useful second attempt.",
    sources: ["round"],
  },
  {
    name: "PS Careers", initials: "PS", lane: "Paid human substitute",
    start: "Bring a target public-service role and your examples to a coach.",
    practice: "90 minutes of coaching and role-play tailored to a government interview.",
    offer: "Book a standalone coaching session.",
    implication: "Ask candidates when a human’s judgement is worth paying for. Treat coached practice as a separate test from self-serve rehearsal.",
    sources: ["ps", "apsc"],
  },
  {
    name: "DIY with a colleague", initials: "DIY", lane: "Free substitute",
    start: "Use the application and job description already on hand.",
    practice: "Pick examples and rehearse against the role with a peer. The APSC recommends both steps.",
    offer: "The public preparation guide is free. A peer needs to be available.",
    implication: "A candidate already has the raw ingredients. Test whether JobPitch makes preparation quicker and gives a better follow-up than a peer’s first question.",
    sources: ["apsc"],
  },
]

export const conclusions: { title: string; evidence: string; implication: string; sources: Source[] }[] = [
  {
    title: "The closest competitor already probes the evidence.",
    evidence: "GetInterviewLoop maps stories to competencies and probes ownership and impact. Generic behavioural practice is also available from Interview Buddy and RoundAlpha.",
    implication: "Show a side-by-side of one exact line from the application, the source fact and the follow-up question. Test whether candidates can see where each came from.",
    sources: ["loop", "buddy", "round", "prep"],
  },
  {
    title: "JobPitch can reach a specific audience it already serves.",
    evidence: "JobPitch publishes a risk management landing page and a founder-written AI governance guide built around concrete examples. The Career Profile captures contributions users confirm.",
    implication: "Recruit through that guide. Screen for an interview within ten days and one redacted claim the candidate is comfortable defending.",
    sources: ["risk", "guide", "career"],
  },
  {
    title: "A$49 is already the price of a broader pass.",
    evidence: "JobPitch lists a 30-day A$49 pass and an A$1 trial day. Alternatives range from free practice to specialist human coaching. Those are different offers and currencies.",
    implication: "Compare a rehearsal included in the existing pass with a proposed A$15 single session after comprehension testing. Record a real booking choice in a later pilot. Treat A$15 as a test price.",
    sources: ["pricing", "round", "loopPlans", "ps"],
  },
]

const scenes: Record<string, { label: string; action: string; note: string; seconds: number; issue?: string }> = {
  guide: { label: "The route into JobPitch", action: "Open the founder’s interview guide", note: "JobPitch already speaks to risk and compliance professionals moving into AI governance.", seconds: 3.8 },
  question: { label: "What the panel will probe", action: "Read the question about ownership", note: "The guide gives Mina a credible first prompt about ownership across teams.", seconds: 4.5 },
  risk: { label: "Who JobPitch serves", action: "Check the risk management landing page", note: "The public page covers model and operational risk roles and explains how confirmed evidence informs Fit Assessor results.", seconds: 3.8 },
  "home-hero": { label: "First impression", action: "Read the opening promise", note: "The opening carries one confirmed claim into interview preparation. The main action starts account creation.", seconds: 4.6, issue: "rehearsal-entry" },
  "home-feature": { label: "Find interview preparation", action: "Scroll to Question Match & Behavioural Q&A", note: "The direct feature link is around 5,700 px down at 1,200 px wide and 10,500 px down at 390 px wide.", seconds: 6.2, issue: "rehearsal-entry" },
  career: { label: "Career Profile", action: "Trace the claim to a confirmed fact", note: "Applicants confirm underlying career information and collect achievement stories here.", seconds: 4.5 },
  fit: { label: "Fit Assessor", action: "Check what the role-fit step evaluates", note: "The feature separates demonstrated competency, career direction and development opportunity.", seconds: 4.1 },
  prep: { label: "Current preparation flow", action: "Open the public interview-preparation page", note: "Question Match selects a suitable confirmed story for an application or interview question.", seconds: 4.3 },
  "prep-scope": { label: "Where rehearsal begins", action: "Read the scope before the signup action", note: "The feature describes story selection and written preparation. The proposed spoken mock is a pilot extension.", seconds: 5.1, issue: "rehearsal-entry" },
  pricing: { label: "Compare the paid offers", action: "Open public pricing", note: "The page lists a free tier, an A$1 trial day and three pass lengths.", seconds: 4.7 },
  "six-month": { label: "Six-month pass", action: "Trace the 180-day offer to its signup link", note: "Pricing lists the 180-day Search Pass at an A$224 founding price.", seconds: 5.8, issue: "pass-handoff" },
  "pass-cta": { label: "Offer to signup handoff", action: "Follow the 180-day pass button", note: "All paid pass buttons point to the same signup URL. Check whether the destination restates the selected offer.", seconds: 4.5, issue: "pass-handoff" },
  signup: { label: "Account creation", action: "Open the signup destination", note: "The public form displays generic account copy, with no selected pass summary. Its main inputs use placeholders and accessible names.", seconds: 6.2, issue: "field-labels" },
  processing: { label: "CV and speech processing", action: "Read the provider disclosures", note: "The policy covers AI context and explains that optional dictation uses the browser’s speech recognition.", seconds: 5.1, issue: "cv-context" },
  deletion: { label: "Retention and deletion", action: "Find what happens to stored career data", note: "The policy says account deletion removes live data immediately and routine backups may persist for up to 30 days.", seconds: 4.5, issue: "cv-context" },
  billing: { label: "Terms on billing", action: "Compare the pass list with pricing", note: "This section describes 30- and 90-day passes. The 180-day offer is missing from this list.", seconds: 5.7, issue: "pass-coverage" },
  liability: { label: "Terms on liability", action: "Read the free-beta wording", note: "The liability paragraph says the beta is free and no fees have been paid, while the billing section describes paid passes.", seconds: 5.9, issue: "payment-terms" },
  refunds: { label: "Refund scope", action: "Cross-check the policy for the 180-day plan", note: "The purchase summary describes 30- and 90-day passes. It separately explains the A$1 trial.", seconds: 5.1, issue: "pass-coverage" },
}

export const checkpoints = captures.flatMap(capture => {
  const scene = scenes[capture.id]
  return scene ? [{ ...capture, ...scene }] : []
})
export const totalReplaySeconds = checkpoints.reduce((sum, point) => sum + point.seconds, 0)

export const specialties = {
  policy: { title: "Commercial policy reviewer", fit: "Australian SaaS subscriptions, one-off passes and customer-facing terms.", brief: "Reconcile the actual offer catalogue with billing, liability and refund wording. Review the copy with the product owner before a paid pilot." },
  product: { title: "Product designer", fit: "Acquisition and onboarding for résumé or career tools.", brief: "Prototype a no-upload rehearsal example and a clear plan handoff. Run a moderated first-click test with an interview-bound candidate." },
  frontend: { title: "Accessibility-minded frontend engineer", fit: "Form semantics, responsive flows and keyboard testing.", brief: "Keep visible field labels through autofill and validation. Verify focus, error announcements and layout at 390 and 1,200 px." },
} as const
export type Specialty = keyof typeof specialties

type Finding = {
  id: string
  priority: "Before payment" | "Before pilot" | "Test in pilot"
  lane: "Offer & policy" | "Discovery" | "Onboarding"
  title: string
  observation: string
  impact: string
  fix: string
  acceptance: string
  owner: Specialty
  pins: string[]
  sources: Source[]
}
export const findings: Finding[] = [
  {
    id: "payment-terms", priority: "Before payment", lane: "Offer & policy", title: "Paid passes conflict with the free-beta liability wording",
    observation: "The billing section describes one-off paid passes. The liability paragraph still says the service is a free beta and no fees have been paid.",
    impact: "A paying customer sees incompatible descriptions of the service in the same document.",
    fix: "Have the owner and a commercial reviewer agree on the wording for free and paid access, then align the liability paragraph and the purchase copy.",
    acceptance: "Review both passages alongside current paid offers. The final language explicitly covers a customer who has paid for a pass.",
    owner: "policy", pins: ["pricing", "billing", "liability"], sources: ["pricing", "terms"],
  },
  {
    id: "pass-coverage", priority: "Before payment", lane: "Offer & policy", title: "Terms and refunds omit the advertised 180-day pass",
    observation: "Pricing displays the 6-Month Search Pass for A$224 at the founding price. Both the Terms billing section and the Refunds purchase summary describe only 30- and 90-day passes.",
    impact: "Someone considering six months has no matching duration in those summaries to refer back to.",
    fix: "Review the currently sold plans and use the same names, durations, renewal language and refund references in pricing, Terms and Refunds.",
    acceptance: "The owner can trace the 180-day pass from its price to its term start, expiry and refund treatment in the public documents.",
    owner: "policy", pins: ["six-month", "billing", "refunds"], sources: ["pricing", "terms", "refunds"],
  },
  {
    id: "pass-handoff", priority: "Before pilot", lane: "Onboarding", title: "The signup handoff loses the selected pass context",
    observation: "The paid pass buttons point to the same public signup route. The destination reads “Create your account” and shows no offer summary.",
    impact: "A visitor who clicked a particular pass cannot confirm their choice on the next public screen.",
    fix: "Carry the selected offer into signup and display its name, price, duration and the next step before asking for account details.",
    acceptance: "Open the 30-, 90- and 180-day entry points in clean sessions. Each shows the corresponding summary, and the free CTA still opens a neutral signup.",
    owner: "product", pins: ["pass-cta", "signup"], sources: ["pricing", "signup"],
  },
  {
    id: "rehearsal-entry", priority: "Before pilot", lane: "Discovery", title: "The direct path to interview prep is hard to find from the opening",
    observation: "The primary homepage CTA leads to signup. The direct Question Match and Behavioural Q&A link sits about 5,700 px down on desktop and 10,500 px down on mobile in the checked viewports.",
    impact: "An interview-bound visitor needs to learn what practice involves before deciding whether an account is worth the effort.",
    fix: "Add “Preview a practice session” near the opening and to the AI governance guide. Show a redacted claim, one follow-up, and a model revision without requiring a CV.",
    acceptance: "At least four of five screened participants find the preview unaided within 45 seconds and can state which claim the follow-up draws on.",
    owner: "product", pins: ["home-hero", "home-feature", "prep-scope", "guide"], sources: ["home", "prep", "guide"],
  },
  {
    id: "field-labels", priority: "Before pilot", lane: "Onboarding", title: "Signup field labels disappear on entry",
    observation: "Name, email and password have accessible names, but the visible labels are placeholders. The input purpose stops being shown beside the value.",
    impact: "A person reviewing autofilled or corrected fields has less context about what each field expects.",
    fix: "Add persistent visible labels tied to the existing controls. Position requirements and error feedback beside the relevant field.",
    acceptance: "With fields filled and autofilled, all three labels stay visible. Tab focus and any validation feedback are clear at 390 and 1,200 px.",
    owner: "frontend", pins: ["signup"], sources: ["signup"],
  },
  {
    id: "cv-context", priority: "Test in pilot", lane: "Onboarding", title: "Test whether CV and speech disclosures reach the decision point",
    observation: "The public signup links to Privacy. The policy explains processing, optional browser dictation and deletion in separate sections. The authenticated upload screen was outside this review.",
    impact: "People in risk roles may hesitate before sharing employer material they cannot disclose.",
    fix: "Prototype a short plain-language note at the CV and microphone prompts. Offer a redacted example, a typed answer and a direct link to deletion information.",
    acceptance: "In a moderated session, ask participants what they would share, what they would redact and where they would go to delete it. Check with the product owner on the real upload screen.",
    owner: "policy", pins: ["signup", "processing", "deletion"], sources: ["signup", "privacy"],
  },
]

export const pilot = {
  screen: "Risk, compliance, audit or controls experience. Interview within ten days. Submitted a tailored application and can bring one redacted achievement.",
  cohort: "Five people. Recruit three direct AI governance movers and two adjacent risk or audit candidates as a contrast.",
  prototype: "A 10-minute rehearsal for one application claim. Read the source, try a 90-second answer, take a probing follow-up and leave with a short revision.",
  success: "Four of five find the sample without prompting within 45 seconds. Four can identify the source claim. At least three improve their second answer with a verifiable detail.",
  payment: "Once those checks pass and the two policy items are cleared, compare including the feature in the existing pass with A$15 for one session. Track bookings at the stated price.",
}

export const marketPhases = [
  { title: "Map the candidate’s journey", detail: "Trace JobPitch’s guide, confirmed career record and Question Match.", seconds: 2.6, source: "guide" },
  { title: "Compare the hardest substitutes", detail: "Check story provenance, role context and follow-up depth.", seconds: 3.2, source: "loop" },
  { title: "Review the purchase decision", detail: "Compare a free rep, a one-off drill, paid passes and a human coach.", seconds: 3.5, source: "pricing" },
  { title: "Draft the pilot decision", detail: "Turn the differences into a claim, a test and an acceptance threshold.", seconds: 2.5, source: "apsc" },
] as const
