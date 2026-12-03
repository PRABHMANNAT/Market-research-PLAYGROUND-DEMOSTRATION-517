import { audiences, benchTests, candidates, personas, reactions, sampleRounds, scenarios, specialists, type Audience, type BenchmarkId, type BenchTestId, type CampaignMethod, type CandidateId, type PersonaId, type ScenarioId } from "./founder-demo-fixtures"
import { founderDemoRoutes } from "./routes"
import type { IndustryId } from "./product-industries"

export type ProductDraft = { name: string; audience: Audience; goal: string; industry?: IndustryId }
export type CampaignDraft = { name: string; audience: Audience; method: CampaignMethod; assumption: string; target: number }
export type CampaignStatus = "draft" | "running" | "completed"
export type PilotStage = "shortlisted" | "invited" | "confirmed"
export type EvidenceSource = "campaign" | "simulation" | "pilot"

type CampaignRound = { id: string; at: string; reached: number; interested: number; note: string }
export type Campaign = CampaignDraft & {
  id: string
  status: CampaignStatus
  rounds: CampaignRound[]
  sourceRunId?: string
}

export type SimulationBrief =
  | { mode?: "validation"; persona: PersonaId; scenario: ScenarioId; assumption: string }
  | { mode: "preproduction"; check: BenchTestId; assumption: string }
export type SimulationRun = SimulationBrief & { id: string; at: string }

export function describeBrief(brief: SimulationBrief) {
  if (brief.mode === "preproduction") {
    const test = benchTests[brief.check]
    return { title: test.title, subject: test.instrument, observation: test.observation,
      finding: test.finding, nextTest: test.nextTest, method: "usability" as const }
  }
  const scene = scenarios[brief.scenario]
  const reaction = reactions[brief.scenario][brief.persona]
  return { title: scene.title, subject: personas[brief.persona].label, observation: reaction.quote,
    finding: reaction.friction, nextTest: brief.persona === "applicant" ? "Ask a job seeker to rehearse one confirmed achievement, then offer a single interview pack." : brief.persona === "recruiter" ? "Ask a recruiter to collect feedback on one role and time the handoff to the hiring manager." : scene.nextTest, method: scene.method }
}
type PilotEvent = { candidateId: CandidateId; stage: PilotStage; at: string }
export type DemoCall = {
  specialistRole: string
  date: string
  time: string
  participant?: { id: string; name: string; avatar?: string }
}

export function callParticipant(call: DemoCall) {
  if (call.participant) return call.participant
  const expert = specialists.find(({ role }) => role === call.specialistRole)
  return { id: expert?.avatar, name: expert?.name ?? call.specialistRole, avatar: expert?.avatar }
}

export type DemoProduct = ProductDraft & {
  id: string
  campaigns: Campaign[]
  runs: SimulationRun[]
  pilotEvents: PilotEvent[]
}

export type DemoState = {
  version: 1
  productId: string
  products: DemoProduct[]
  watchlist: BenchmarkId[]
  snapshot: number
  callRequests: string[]
  calls: DemoCall[]
  agendas?: Record<string, {calls:DemoCall[]; callRequests:string[]}>
}

export const pilotStages = {
  shortlisted: "Shortlisted",
  invited: "Demo invite logged",
  confirmed: "Confirmed",
} satisfies Record<PilotStage, string>
const pilotNotes = {
  shortlisted: "This prospect matches the audience for the product.",
  invited: "A sample pilot invitation was logged.",
  confirmed: "A commitment to try the product was recorded in the demo.",
} satisfies Record<PilotStage, string>

export const campaignStatuses = { draft: "Draft", running: "Running", completed: "Completed" } as const
export const evidenceSources = { campaign: "Campaign responses", simulation: "Simulation", pilot: "Pilot recruitment" } as const

const hiringUsabilityRounds = [
  {reached: 6, interested: 2, note: "Interviewers asked where to enter evidence for each score."},
  {reached: 8, interested: 4, note: "Panel leads spotted missing reviews after trying the shared summary."},
  {reached: 5, interested: 3, note: "Three recruiters offered to repeat the workflow on their next role."},
]

const baselineCampaignId = "kit-interest-check"

export const hiringProduct: DemoProduct = {
  id: "panelgrove", name: "Panelgrove Hiring", audience: "hiring",
  goal: "Can interview panels hand in a complete scorecard before the hiring debrief?",
  runs: [], pilotEvents: [],
  campaigns: [{ id: "panel-debrief", name: "Interview scorecard pilot", method: "interview",
    status: "running", audience: "hiring", target: 30,
    assumption: "Recruiters will pilot a shared scorecard on one open role.",
    rounds: [{id: "panel-first", at: "2026-12-01T10:00:00Z", reached: 12, interested: 5,
      note: "Five recruiting leads wanted to trial the scorecard. Their first question was whether it works with their existing interview rubric."}] }]
}

export const jobPitchProduct: DemoProduct = {
  id:"jobpitch", name:"JobPitch Studio", audience:"career",
  goal:"Will job seekers pay for an interview pack built from their own confirmed career stories?",
  runs:[{id:"jp-story-run",mode:"validation",persona:"applicant",scenario:"setup",assumption:"A career changer can trace each interview answer back to a confirmed achievement.",at:"2026-12-01T10:00:00Z"}],
  campaigns:[{id:"jp-offer",name:"Single interview pack",method:"interview",status:"completed",audience:"career",target:60,
    assumption:"At least two of three participants would join a $19 interview-prep pilot.",sourceRunId:"jp-story-run",
    rounds:[{id:"jp-offer-round",at:"2026-12-02T09:00:00Z",reached:3,interested:1,note:"At $19, Mina accepted. Theo and Ada wanted a different offer."}]}],
  pilotEvents:[{candidateId:"jp-mina",stage:"confirmed",at:"2026-12-02T09:30:00Z"}]
}

export const startupName = (product: DemoProduct) => product.id === "home-monitoring-kit" ? "Swasth MedTech" : product.id === hiringProduct.id ? "Panelgrove" : product.name

export const initialDemoState: DemoState = {
  version: 1,
  productId: "home-monitoring-kit",
  products: [{
    id: "home-monitoring-kit",
    name: "Home monitoring kit",
    audience: "clinic",
    goal: "Find out if clinic teams can set up the kit and tell when it’s ready for handoff.",
    runs: [],
    pilotEvents: [],
    campaigns: [{
      id: baselineCampaignId,
      name: "Product page interest check",
      method: "waitlist",
      status: "completed",
      audience: "clinic",
      assumption: "Clinic teams will ask to learn more after seeing how the kit fits into a handoff.",
      target: 15,
      rounds: [
        { id: "kit-interest-first", at: "2026-11-19T10:00:00Z", reached: 58, interested: 11, note: "Clinic leads asked where they could see the device’s handoff status." },
        { id: "kit-interest-second", at: "2026-11-24T10:00:00Z", reached: 38, interested: 7, note: "Prospects wanted to know who supports the kit during the first week." },
      ],
    }],
  }, hiringProduct, jobPitchProduct],
  watchlist: ["harbor"],
  snapshot: 0,
  callRequests: [],
  calls: [],
}

export const demoStorageKey = "playground:founder-demo:1"

export function restoreDemoState(raw: string | null): DemoState {
  if (!raw) return initialDemoState

  const stored: Partial<DemoState> | null = JSON.parse(raw)
  if (stored?.version !== 1 || !Array.isArray(stored.products) ||
      !stored.products.some((product) => product.id === stored.productId) ||
      !stored.products.every((product) => Array.isArray(product.campaigns) &&
        Array.isArray(product.runs) && Array.isArray(product.pilotEvents)) ||
      !Array.isArray(stored.watchlist) || !Array.isArray(stored.calls) ||
      !Number.isInteger(stored.snapshot)) return initialDemoState

  const products = [...stored.products, ...[hiringProduct, jobPitchProduct].filter(seed => !stored.products!.some(p => p.id === seed.id))]
  return { ...stored, products, callRequests: Array.isArray(stored.callRequests) ? stored.callRequests : [] } as DemoState
}

export type DemoAction =
  | { type: "restore"; state: DemoState }
  | { type: "select-product"; id: string }
  | { type: "save-product"; id: string; product: ProductDraft }
  | { type: "save-campaign"; productId: string; id: string; campaign: CampaignDraft; sourceRunId?: string }
  | { type: "campaign-status"; productId: string; id: string; status: "running" | "completed" }
  | { type: "campaign-round"; productId: string; campaignId: string; id: string; at: string }
  | { type: "save-run"; productId: string; run: SimulationRun }
  | { type: "pilot-stage"; productId: string; event: PilotEvent }
  | { type: "toggle-watch"; id: BenchmarkId }
  | { type: "set-snapshot"; snapshot: number }
  | { type: "request-call" | "cancel-request"; profileId: string }
  | { type: "plan-call"; call: DemoCall }
  | { type: "remove-call"; date: string; time: string }

function updateProduct(state: DemoState, id: string, update: (product: DemoProduct) => DemoProduct): DemoState {
  return { ...state, products: state.products.map((product) => product.id === id ? update(product) : product) }
}

function updateCampaign(state: DemoState, productId: string, id: string, update: (campaign: Campaign) => Campaign): DemoState {
  return updateProduct(state, productId, (product) => ({
    ...product, campaigns: product.campaigns.map((campaign) => campaign.id === id ? update(campaign) : campaign),
  }))
}

export function stageFor(product: DemoProduct, candidateId: CandidateId) {
  return product.pilotEvents.find((event) => event.candidateId === candidateId)?.stage
}

function selectProduct(state:DemoState, id:string): DemoState {
  if (id === state.productId) return state
  const agendas = {...state.agendas, [state.productId]:{calls:state.calls, callRequests:state.callRequests}}
  const agenda = agendas[id] ?? {calls:[], callRequests:id === "jobpitch" ? ["jp-theo"] : []}
  return {...state, productId:id, agendas, ...agenda}
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "restore":
      return action.state
    case "select-product":
      return state.products.some(({ id }) => id === action.id) ? selectProduct(state, action.id) : state
    case "save-product":
      if (state.products.some(({ id }) => id === action.id)) {
        return updateProduct(state, action.id, (product) => ({ ...product, ...action.product }))
      }
      return {
        ...selectProduct(state, action.id),
        products: [...state.products, { id: action.id, ...action.product, campaigns: [], runs: [], pilotEvents: [] }],
      }
    case "save-campaign":
      return updateProduct(state, action.productId, (product) => {
        const existing = product.campaigns.find((campaign) => campaign.id === action.id)
        if (existing) {
          return existing.status === "draft" ? {
            ...product,
            campaigns: product.campaigns.map((campaign) =>
              campaign.id === action.id ? { ...campaign, ...action.campaign } : campaign),
          } : product
        }
        if (action.sourceRunId && product.campaigns.some((campaign) => campaign.sourceRunId === action.sourceRunId)) return product
        return {
          ...product,
          campaigns: [{
            ...action.campaign, id: action.id, sourceRunId: action.sourceRunId, status: "draft", rounds: [],
          }, ...product.campaigns],
        }
      })
    case "campaign-status":
      return updateCampaign(state, action.productId, action.id, (campaign) => {
        const from = action.status === "running" ? "draft" : "running"
        return campaign.status === from ? { ...campaign, status: action.status } : campaign
      })
    case "campaign-round":
      return updateCampaign(state, action.productId, action.campaignId, (campaign) => {
        const careerRound = [
          {reached:3,interested:1,note:"Participants asked to inspect the original story before rehearsing."},
          {reached:4,interested:2,note:"Two participants volunteered a second story to try on their next application."},
          {reached:3,interested:2,note:"Two participants agreed to a follow-up interview-prep session."},
        ]
        const nextRound = action.productId === "jobpitch" ? careerRound[campaign.rounds.length] : state.products.find(p => p.id === action.productId)?.audience === "hiring" && campaign.method === "usability"
          ? hiringUsabilityRounds[campaign.rounds.length] : sampleRounds[campaign.method][campaign.rounds.length]
        if (campaign.status !== "running" || !nextRound) return campaign
        return { ...campaign, rounds: [...campaign.rounds, { ...nextRound, id: action.id, at: action.at }] }
      })
    case "save-run":
      return updateProduct(state, action.productId, (product) => ({ ...product, runs: [action.run, ...product.runs] }))
    case "pilot-stage":
      return updateProduct(state, action.productId, (product) => {
        const current = stageFor(product, action.event.candidateId)
        const next = current === "shortlisted" ? "invited" : current === "invited" ? "confirmed" : "shortlisted"
        if (!current && !candidates.some(({ id, audience }) => id === action.event.candidateId && audience === product.audience)) return product
        if (current === "confirmed" || next !== action.event.stage) return product
        return { ...product, pilotEvents: [action.event, ...product.pilotEvents] }
      })
    case "toggle-watch":
      return {
        ...state,
        watchlist: state.watchlist.includes(action.id)
          ? state.watchlist.filter((id) => id !== action.id)
          : [...state.watchlist, action.id],
      }
    case "set-snapshot":
      return { ...state, snapshot: action.snapshot }
    case "request-call":
      if (state.callRequests.includes(action.profileId)) return state
      return { ...state, callRequests: [...state.callRequests, action.profileId] }
    case "cancel-request":
      return { ...state, callRequests: state.callRequests.filter(id => id !== action.profileId) }
    case "plan-call":
      if (state.calls.some(({ date, time }) => date === action.call.date && time === action.call.time)) return state
      return {
        ...state,
        callRequests: state.callRequests.filter(id => id !== callParticipant(action.call).id),
        calls: [...state.calls, action.call].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
      }
    case "remove-call":
      return { ...state, calls: state.calls.filter(({ date, time }) => date !== action.date || time !== action.time) }
  }
}

export function summarizeRounds(rounds: CampaignRound[]) {
  let reached = 0
  let interested = 0
  for (const round of rounds) {
    reached += round.reached
    interested += round.interested
  }
  return { reached, interested, interestRate: percent(interested, reached) }
}

export function percent(part: number, total: number) {
  return total ? Math.round(100 * part / total) : null
}

export function formatRate(rate: number | null) {
  return rate === null ? "—" : rate + "%"
}

export function productMetrics(product: DemoProduct) {
  const stages = candidates.map(({ id }) => stageFor(product, id))
  const confirmed = stages.filter((stage) => stage === "confirmed").length
  const invited = confirmed + stages.filter((stage) => stage === "invited").length
  return {
    ...summarizeRounds(product.campaigns.flatMap((campaign) => campaign.rounds)),
    shortlisted: stages.filter((stage) => stage === "shortlisted").length,
    invited,
    confirmed,
  }
}

export type EvidenceRecord = { id: string; at: string; source: EvidenceSource; title: string; detail: string; context: string; href: string }

export function campaignHref(id: string) {
  return founderDemoRoutes.campaigns + "?campaign=" + encodeURIComponent(id)
}

export function simulationHref(id: string) {
  return founderDemoRoutes.sandbox + "?run=" + encodeURIComponent(id)
}

export function evidenceFor(product: DemoProduct): EvidenceRecord[] {
  const campaignRecords = product.campaigns.flatMap((campaign): EvidenceRecord[] =>
    campaign.rounds.map((round) => ({
      id: round.id, at: round.at, source: "campaign", title: campaign.name,
      context: `${round.interested} of ${round.reached} showed interest`,
      detail: round.note, href: campaignHref(campaign.id),
    })))
  const simulationRecords = product.runs.map((run): EvidenceRecord => {
    const result = describeBrief(run)
    return {
      id: run.id, at: run.at, source: "simulation", title: result.title,
      context: result.subject, detail: result.finding, href: simulationHref(run.id),
    }
  })
  const pilotRecords = product.pilotEvents.flatMap((event): EvidenceRecord[] => {
    const candidate = candidates.find(({ id }) => id === event.candidateId)
    if (!candidate) return []
    return [{
      id: candidate.id + "-" + event.stage, at: event.at, source: "pilot",
      title: candidate.name + " · " + pilotStages[event.stage],
      context: candidate.organization, detail: pilotNotes[event.stage],
      href: founderDemoRoutes.pilots + "?candidate=" + encodeURIComponent(candidate.id),
    }]
  })
  return [...campaignRecords, ...simulationRecords, ...pilotRecords].sort((a, b) => b.at.localeCompare(a.at))
}

const evidenceDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })

export function shortDate(date: string) {
  return evidenceDate.format(new Date(date))
}

export function nextDecision(product: DemoProduct) {
  const metrics = productMetrics(product)
  const running = product.campaigns.find(({ status, rounds }) => status === "running" && !rounds.length)
  const latestRun = product.runs[0]
  const campaignFromRun = latestRun && product.campaigns.find(({ sourceRunId }) => sourceRunId === latestRun.id)
  const draft = campaignFromRun?.status === "draft" ? campaignFromRun : product.campaigns.find(({ status }) => status === "draft")
  const hasNewResponses = product.campaigns.some(({ id, rounds }) => id !== baselineCampaignId && rounds.length > 0)

  if (running) return {
    title: "Collect the first campaign responses",
    detail: `${running.name} is running in the demo. Add a sample response batch to see how the outcome reads.`,
    action: "Open running campaign",
    href: campaignHref(running.id),
  }
  if (draft) return {
    title: "Set the threshold before you launch",
    detail: `Your draft uses a ${draft.target}% interest target. Decide what you’ll do if the results fall short.`,
    action: "Review campaign draft",
    href: campaignHref(draft.id),
  }
  if (latestRun && !campaignFromRun) return {
    title: "Test the simulation finding with people",
    detail: describeBrief(latestRun).finding,
    action: "Use the simulation",
    href: simulationHref(latestRun.id),
  }
  if (metrics.invited > metrics.confirmed) return {
    title: "Ask for a pilot commitment",
    detail: "A prospect who agrees to try the product is a stronger signal. Ask who will own the trial and when they can start.",
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  if (metrics.shortlisted) return {
    title: "Decide who gets a pilot invite",
    detail: "Review the shortlist for a prospect who can run the trial and report back.",
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  if (metrics.confirmed) return {
    title: "Review what turned interest into commitment",
    detail: `${metrics.confirmed} demo ${metrics.confirmed === 1 ? "pilot is" : "pilots are"} confirmed. Read the feedback before changing your offer.`,
    action: "Review evidence",
    href: founderDemoRoutes.evidence,
  }
  if (hasNewResponses) return {
    title: "Find a prospect who can run a pilot",
    detail: `Look for someone in ${audiences[product.audience].toLowerCase()} who can own a trial and report back.`,
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  return {
    title: "Test your riskiest assumption",
    detail: "Start with one thing customers need to understand, want or do. Try it with a sample persona.",
    action: "Open Sherlock Sandbox",
    href: founderDemoRoutes.sandbox,
  }
}
