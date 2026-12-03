import "server-only"

function number(name: string, fallback: number, max: number, min = 0) {
  const raw = process.env[name]
  const value = raw ? Number(raw) : fallback
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}
export function sherlockConfig() {
  return {
    connectionsLimit: Math.floor(number("SHERLOCK_CONNECTIONS_LIMIT",5,5,1)),
    resultLimit: Math.floor(number("MAX_RESULTS_PER_SEARCH",100,100,1)),
    dailySearches: Math.floor(number("DAILY_SEARCH_LIMIT_PER_USER",3,100)),
    dailyMessages: Math.floor(number("DAILY_CHAT_LIMIT_PER_USER",20,1000)),
    concurrentJobs: Math.floor(number("MAX_CONCURRENT_RESEARCH_JOBS",3,20,1)),
    cacheHours: number("SEARCH_CACHE_TTL_HOURS",168,720),
    dailyBudget: number("AI_DAILY_BUDGET_USD",1,10000),
    monthlyBudget: number("AI_MONTHLY_BUDGET_USD",15,100000),
    groqKey: process.env.GROQ_API_KEY, groqModel: process.env.SHERLOCK_GROQ_MODEL || process.env.GROQ_MODEL,
    openaiKey: process.env.OPENAI_API_KEY, openaiModel: process.env.SHERLOCK_OPENAI_MODEL || process.env.OPENAI_MODEL,
    openaiEnabled: process.env.OPENAI_FALLBACK_ENABLED === "true",
    domains: (process.env.SHERLOCK_RESEARCH_DOMAINS ?? "").split(",").map(x=>x.trim().toLowerCase())
      .filter(x=>/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(x) && !/(^|\.)linkedin\.com$/.test(x)).slice(0,25),
    groqReservation: number("SHERLOCK_GROQ_MAX_CALL_USD",0.015,10,0.000001),
    openaiReservation: number("SHERLOCK_OPENAI_MAX_CALL_USD",0.12,20,0.000001),
    groqPerMinute: Math.floor(number("SHERLOCK_GROQ_CALLS_PER_MINUTE",6,120,1)),
    openaiPerMinute: Math.floor(number("SHERLOCK_OPENAI_CALLS_PER_MINUTE",3,120,1)),
    groqInput: number("SHERLOCK_GROQ_INPUT_PER_MILLION",0,1000),
    groqOutput: number("SHERLOCK_GROQ_OUTPUT_PER_MILLION",0,1000),
    openaiInput: number("SHERLOCK_OPENAI_INPUT_PER_MILLION",0,1000),
    openaiOutput: number("SHERLOCK_OPENAI_OUTPUT_PER_MILLION",0,1000),
    openaiSearch: number("SHERLOCK_OPENAI_WEB_SEARCH_USD",0,10),
  }
}
export function externalEnabled(c = sherlockConfig()) {
  return Boolean(c.openaiEnabled && c.openaiKey && c.openaiModel && c.domains.length)
}
