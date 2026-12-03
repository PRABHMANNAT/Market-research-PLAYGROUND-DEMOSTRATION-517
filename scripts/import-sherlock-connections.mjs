import {readFile} from "node:fs/promises"
import {basename} from "node:path"
import {createClient} from "@supabase/supabase-js"
import {prepareImport} from "./sherlock-csv.mjs"

const [file,...options]=process.argv.slice(2)
if(!file || options.some(option=>!["--dry-run","--authorized-for-search"].includes(option))){
  process.stderr.write("Usage: node scripts/import-sherlock-connections.mjs <file.csv> [--dry-run] [--authorized-for-search]\n")
  process.exit(1)
}
const prepared=prepareImport(await readFile(file,"utf8"))
const approved=options.includes("--authorized-for-search")
if(!options.includes("--dry-run")){
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error("The Supabase URL and service role key are required.")
  const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}})
  const checked=r=>{if(r.error)throw new Error("Sherlock import failed ("+(r.error.code||"database error")+").");return r.data}
  const item=checked(await db.from("pg_sherlock_imports").upsert({fingerprint:prepared.fingerprint,approved,filename:basename(file)},
    {onConflict:"fingerprint,approved"}).select("id").single())
  for(let start=0;start<prepared.records.length;start+=200)checked(await db.rpc("pg_sherlock_ingest",
    {p_import:item.id,p_records:prepared.records.slice(start,start+200)}))
  checked(await db.from("pg_sherlock_imports").update({counts:prepared.counts,errors:prepared.invalid}).eq("id",item.id))
}
console.log(JSON.stringify({mode:options.includes("--dry-run")?"validation":approved?"approved":"staged",...prepared.counts}))
