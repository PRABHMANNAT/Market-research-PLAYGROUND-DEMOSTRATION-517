export const sampleStartups = {
  "ingen-student": {
    name: "InGen Student",
    product: "Student career workspace",
    founder: "Asha Mehta",
    location: "Melbourne, Australia",
    stage: "Private beta",
    team: "4 people",
    industry: "Education technology",
    audience: "Final-year students, careers advisers and placement teams",
    business: "Annual university licence after a paid cohort pilot",
    description: "Students turn coursework, volunteering and placements into evidence they can use in internship applications. Careers advisers can review the original example alongside each claim.",
    goal: "Can students create a usable application example from one class project in ten minutes?",
    metric: "A saved example with a clear personal contribution and an outcome",
    campaign: "Final-year application evidence pilot",
    rounds: [
      { reached: 32, interested: 9, note: "Students with a deadline picked a recent team assignment as their first example." },
      { reached: 24, interested: 6, note: "Advisers asked for the original evidence alongside the edited wording." },
      { reached: 18, interested: 5, note: "Students finished more often when the template asked what they personally did first." },
    ],
    persona: "Final-year student applying for a first internship",
    task: "Turn a group assignment into an example for a product analyst application.",
    reaction: "I can explain what our team made. I’m less sure what counts as my individual contribution.",
    finding: "Ask for the student’s own decision before prompting for a result or metric.",
    market: [
      { name: "Career services portals", observation: "Strong at resources and appointment booking. Students often draft examples elsewhere." },
      { name: "Resume builders", observation: "Fast to format a resume. An adviser still needs a way to check the original evidence." },
      { name: "Course portfolios", observation: "Good at storing work. They rarely help students select one example for a specific role." },
    ],
    people: [
      { id: "asha-demo-r01", name: "Mina Rao", role: "Final-year computing student", location: "Melbourne", purpose: "Test whether a capstone becomes a usable internship example." },
      { id: "asha-demo-r02", name: "Daniel Ho", role: "University careers adviser", location: "Sydney", purpose: "Check whether the original evidence is clear enough for feedback." },
      { id: "asha-demo-r03", name: "Leila Nguyen", role: "Placement programme lead", location: "Melbourne", purpose: "Assess fit for an upcoming placement cohort." },
    ],
    meeting: { name: "Careers adviser pilot review", date: "9 December 2026 · 10:30 AEDT", day: "2026-12-09", time: "10:30" },
    atlas: [
      { prompt: "What should we validate next?", answer: "Watch five final-year students turn one group project into an application example. Record whether they can explain their own contribution in ten minutes." },
      { prompt: "Who should we recruit?", answer: "Start with a student who has an internship deadline, then have a careers adviser review the same example. That tests both sides of the handoff." },
      { prompt: "Where can we stand out?", answer: "Own the evidence review between a class project and the resume. Keep the original example visible so advisers can check each claim." },
    ],
  },
  "campus-map": {
    name: "Campus Map",
    product: "Accessible campus wayfinding",
    founder: "Noah Williams",
    location: "Brisbane, Australia",
    stage: "Prototype pilot",
    team: "3 people",
    industry: "Higher education",
    audience: "New students, accessibility teams and university facilities staff",
    business: "Annual campus subscription with a one-time mapping fee",
    description: "A mobile campus map shows the entrance, lift and floor a visitor needs. Facilities staff can flag closures or lift outages and publish alternative routes.",
    goal: "Can a first-time visitor reach the right accessible entrance without asking for help?",
    metric: "A visitor reaches the correct entrance and floor without a staff intervention",
    campaign: "Orientation week route test",
    rounds: [
      { reached: 41, interested: 13, note: "Students searched by class code before looking up the building name." },
      { reached: 27, interested: 8, note: "Several visitors followed a building pin to a door without step-free access." },
      { reached: 20, interested: 7, note: "Showing the entrance name before the route made the destination easier to confirm." },
    ],
    persona: "First-year student who uses a step-free route",
    task: "Find the accessible entrance and the right floor for an orientation session.",
    reaction: "The building pin got me close, but I couldn’t tell which side had the lift.",
    finding: "Put the verified entrance, lift and floor before the turn-by-turn route.",
    market: [
      { name: "General map platforms", observation: "Strong walking directions outdoors. Exact doors, floors and accessibility details vary by building." },
      { name: "University PDF maps", observation: "Easy to distribute. A closure or lift outage can make a downloaded route stale." },
      { name: "Indoor mapping suites", observation: "Detailed building maps. A campus still needs a simple way for staff to own updates." },
    ],
    people: [
      { id: "noah-demo-r01", name: "Samira Chen", role: "First-year student", location: "Brisbane", purpose: "Try a first-visit route using the step-free preference." },
      { id: "noah-demo-r02", name: "Rowan Patel", role: "Campus accessibility coordinator", location: "Brisbane", purpose: "Verify how step-free entrances and lift outages are represented." },
      { id: "noah-demo-r03", name: "Ellis Murphy", role: "University facilities manager", location: "Perth", purpose: "Review who updates a closure and how quickly it reaches students." },
    ],
    meeting: { name: "Accessible entrance walkthrough", date: "10 December 2026 · 09:00 AEST" },
    atlas: [
      { prompt: "What should we validate next?", answer: "Run an entrance-to-room test with first-time visitors. Record wrong doors, missing lift information and whether each person reaches the room without help." },
      { prompt: "Who should we recruit?", answer: "Recruit students who use step-free routes and ask a campus accessibility coordinator to verify the route before the test. Include a facilities owner who can publish updates." },
      { prompt: "Where can we stand out?", answer: "Focus on verified entrances and current closures. A useful campus map answers which door is usable today and who last checked it." },
    ],
  },
} as const

export type SampleStartupId = keyof typeof sampleStartups

export function isSampleStartup(value: string | null): value is SampleStartupId {
  return value !== null && Object.hasOwn(sampleStartups, value)
}
