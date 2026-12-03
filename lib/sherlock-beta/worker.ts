import "server-only"
import { createHash } from "node:crypto"
import { externalEnabled, sherlockConfig } from "./config"
import { checked, database } from "./db"
import { groqCriteria, openAICriteria, openAIResearch, rankBatch, type DiscoveryResult } from "./providers"
import type { Criteria } from "./matching"

type Claimed = {id:string;lease_token:string;criteria:Criteria;stage:string;attempts:number}
export function workerEnabled() {
  const config = sherlockConfig()
  return Boolean(process.env.SHERLOCK_WORKER_SECRET && ((config.groqKey && config.groqModel) ||
    (config.openaiEnabled && config.openaiKey && config.openaiModel)))
}
export async function runResearchJob() {
  const db = database()
  const config = sherlockConfig()
  checked(await db.rpc("pg_sherlock_reminders"))
  if (!workerEnabled()) return false
  const job = checked(await db.rpc("pg_sherlock_claim",{p_limit:config.concurrentJobs,p_lease_seconds:75})) as Claimed | null
  if (!job?.id) return false
  const lease = {p_job:job.id,p_lease:job.lease_token}
  async function reserve(provider:"groq"|"openai") {
    const ceiling = provider==="groq"
      ? (config.groqInput*4000+config.groqOutput*420)/1e6
      : (config.openaiInput*32000+config.openaiOutput*3600)/1e6 + config.openaiSearch*2
    return checked(await db.rpc("pg_sherlock_reserve",{...lease,p_provider:provider,
      p_cost:Math.max(ceiling,provider==="groq"?config.groqReservation:config.openaiReservation),
      p_daily:config.dailyBudget,p_monthly:config.monthlyBudget,
      p_per_minute:provider==="groq"?config.groqPerMinute:config.openaiPerMinute})) as string|null
  }
  async function measure(id:string,tokens:{input:number;output:number},provider:"groq"|"openai",searches=0){
    const prices = provider==="groq"?[config.groqInput,config.groqOutput]:[config.openaiInput,config.openaiOutput]
    const amount = (tokens.input*prices[0]+tokens.output*prices[1])/1e6 + searches*config.openaiSearch
    checked(await db.from("pg_sherlock_usage").update({
      input_tokens:tokens.input,output_tokens:tokens.output,
      ...(tokens.input>0 && prices.every(price=>price>0) && (provider==="groq" || config.openaiSearch>0)
        ? {amount_usd:Math.ceil(amount*1e6)/1e6} : {}),
    }).eq("id",id))
  }
  const finish = (state:string,stage:string,message:string) =>
    db.rpc("pg_sherlock_finish",{...lease,p_state:state,p_stage:stage,p_message:message}).then(checked)
  const criteria = job.criteria
  try{
    const hash=(value:string)=>createHash("sha256").update(value).digest("hex")
    const scope=hash(JSON.stringify([criteria.location.toLowerCase(),[...config.domains].sort()]))
    const wordKeys=criteria.words.map(hash).sort()
    const key=hash(JSON.stringify([scope,wordKeys]))
    const cutoff=new Date(Date.now()-config.cacheHours*3600000).toISOString()
    const cached=checked(await db.rpc("pg_sherlock_cached",{p_key:key,p_scope:scope,p_words:wordKeys,p_cutoff:cutoff})) as DiscoveryResult["profiles"]|null
    const reusable=cached && rankBatch(cached,criteria)
    if(reusable?.length){
      checked(await db.rpc("pg_sherlock_add_results",{...lease,p_profiles:reusable,p_cap:config.resultLimit}))
      await finish("complete","Research complete","I reused recent public research for this brief. Open a profile to review the evidence.")
      return true
    }
    let focused = ["Company and university biographies", "Professional events and startup communities"]
    let refined = criteria
    const inference = [
      {name:"groq" as const, enabled:Boolean(config.groqKey&&config.groqModel), refine:groqCriteria},
      {name:"openai" as const, enabled:Boolean(config.openaiEnabled&&config.openaiKey&&config.openaiModel), refine:openAICriteria},
    ]
    for (const provider of inference.filter(item=>item.enabled)) {
      const reservation = await reserve(provider.name)
      if(!reservation) continue
      try{
        const answer=await provider.refine(criteria,AbortSignal.timeout(6500))
        await measure(reservation,answer.tokens,provider.name)
        refined={...criteria,words:[...new Set([...criteria.words,...answer.words])].slice(0,18)}
        if(answer.focus.length) focused=answer.focus
        checked(await db.rpc("pg_sherlock_refine",{...lease,p_words:refined.words,p_location:refined.location,p_cap:config.resultLimit}))
        break
      } catch { console.warn("sherlock_inference_unavailable",{job:job.id,provider:provider.name}) }
    }
    const collected:DiscoveryResult["profiles"]=[]
    let incomplete=false
    if(externalEnabled(config)){
      const provider=openAIResearch()
      for(const focus of focused.slice(0,2)){
        const reservation=await reserve("openai")
        if(!reservation){incomplete=true;break}
        try{
          const batch=await provider.find(refined,focus,AbortSignal.timeout(15500))
          await measure(reservation,batch.tokens,"openai",batch.searches)
          collected.push(...batch.profiles)
          checked(await db.rpc("pg_sherlock_add_results",{...lease,p_profiles:rankBatch(batch.profiles,criteria),p_cap:config.resultLimit}))
        }catch{
          incomplete=true
          console.warn("sherlock_research_partial",{job:job.id})
        }
      }
    }
    if(collected.length && !incomplete) checked(await db.from("pg_sherlock_cache").upsert({cache_key:key,scope,word_keys:wordKeys,results:collected,updated_at:new Date().toISOString()}))
    await finish(incomplete?"partial":"complete",incomplete?"Research partially available":"Search complete",
      incomplete?"I couldn’t finish checking every source. Any available matches are shown here.":"Search complete. Open a profile to see why it matched, or try refining your brief.")
  }catch{
    console.error("sherlock_worker_failed",{job:job.id})
    await finish("partial","Search interrupted","I couldn’t finish this search. Any matches already found remain available.")
  }
  return true
}
