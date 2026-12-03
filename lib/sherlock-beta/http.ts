export const sherlockApi="/api/playground/sherlock"
export async function sherlockFetch<T>(path:string, value?:unknown):Promise<T> {
  const res=await fetch(sherlockApi+path,value===undefined ? {cache:"no-store"} :
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)})
  const json=await res.json()
  if(!res.ok) throw new Error(typeof json.error==="string" ? json.error : "Sherlock couldn’t complete that request.")
  return json
}
export function errorText(error:unknown) {return error instanceof Error ? error.message : "Something went wrong. Try again."}
