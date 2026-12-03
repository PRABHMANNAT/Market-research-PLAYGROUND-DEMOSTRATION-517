import {setTimeout as delay} from "node:timers/promises"

const base=process.env.SHERLOCK_WORKSPACE_URL||"http://localhost:5189"
const token=process.env.SHERLOCK_WORKER_SECRET
if(!token)throw new Error("SHERLOCK_WORKER_SECRET is required.")
const target=new URL("/api/playground/sherlock/worker",base)
if(target.protocol!=="https:"&&!["localhost","127.0.0.1","[::1]"].includes(target.hostname))
  throw new Error("Use HTTPS for hosted workers.")
do {
  try {
    const response=await fetch(target,{method:"POST",headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(62000)})
    if(!response.ok)throw new Error("Worker HTTP "+response.status)
    const {claimed}=await response.json()
    if(claimed)console.log("Sherlock job processed.")
    else if(!process.argv.includes("--once"))await delay(4000)
  }catch(error){
    console.error(error instanceof Error?error.message:"Sherlock worker request failed.")
    if(process.argv.includes("--once"))process.exitCode=1
    else await delay(8000)
  }
}while(!process.argv.includes("--once"))
