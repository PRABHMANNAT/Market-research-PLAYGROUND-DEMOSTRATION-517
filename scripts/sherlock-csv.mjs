import {createHash} from "node:crypto"

export function parseCsv(raw){
  const rows=[]
  let fields=[],field="",quoted=false
  for(let i=raw.charCodeAt(0)===0xfeff?1:0;i<raw.length;i++){
    const char=raw[i]
    if(quoted){
      if(char==='"' && raw[i+1]==='"'){field+='"';i++}
      else if(char==='"')quoted=false
      else field+=char
    }else if(char==='"' && !field) quoted=true
    else if(char===","){fields.push(field);field=""}
    else if(char==="\n" || char==="\r"){
      if(char==="\r" && raw[i+1]==="\n")i++
      if(field || fields.length)rows.push([...fields,field])
      fields=[];field=""
    }else field+=char
  }
  if(quoted)throw new Error("CSV contains an unclosed quoted field.")
  if(field||fields.length)rows.push([...fields,field])
  return rows
}

const aliases={
  name:["name","full name","display name"],
  first:["first name","given name"], last:["last name","surname","family name"],
  role:["position","role","title","job title","headline"],
  organization:["company","organization","employer","organisation"],
  location:["location","city","country"], industry:["industry","sector","industry category","classification"],
  expertise:["expertise","skills","specialties","professional categories"], linkedin:["linkedin url","linkedin","profile url"],
}
const normalized=value=>value.normalize("NFKD").replace(/\p{Mark}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim()
const digest=value=>createHash("sha256").update(value).digest("hex")
export function prepareImport(raw){
  const parsed=parseCsv(raw)
  const headerIndex=parsed.slice(0,10).findIndex(row=>{
    const fields=row.map(normalized)
    return fields.some(field=>aliases.name.includes(field)) ||
      (fields.some(field=>aliases.first.includes(field)) && fields.some(field=>aliases.last.includes(field)))
  })
  if(headerIndex<0)throw new Error("CSV needs a name or first and last name columns.")
  const header=parsed[headerIndex]
  const rows=parsed.slice(headerIndex+1)
  const headers=header.map(normalized)
  const map=Object.fromEntries(Object.entries(aliases).map(([key,fields])=>[key,fields.map(label=>headers.indexOf(label)).find(index=>index>=0)??-1]))
  if(map.name<0&&(map.first<0||map.last<0))throw new Error("CSV needs a name or first and last name columns.")
  const records=[],invalid=[],identities=new Set(),links=new Set()
  let duplicates=0
  rows.forEach((row,index)=>{
    const get=(key,max=180)=>(row[map[key]]??"").trim().slice(0,max)
    const name=get("name",140)||[get("first",70),get("last",70)].filter(Boolean).join(" ")
    const role=get("role"),organization=get("organization")
    if(row.length!==header.length||normalized(name).length<2||(!role&&!organization)){
      invalid.push({row:headerIndex+index+2,reason:row.length!==header.length?"column_count":!role&&!organization?"missing_professional_context":"missing_name"});return
    }
    const identity=[name,organization].map(normalized).join("|")
    const profileKey=get("linkedin",1000).split(/[?#]/)[0].replace(/\/$/,"").toLowerCase().replace(/^https?:\/\/(?:www\.)?/,"")
    if(identities.has(identity)||(profileKey&&links.has(profileKey))){duplicates++;return}
    identities.add(identity);if(profileKey)links.add(profileKey)
    records.push({identity_key:digest(identity),name,role,organization,location:get("location",140),industry:get("industry",120),expertise:get("expertise",500)})
  })
  return {fingerprint:digest(raw),records,invalid,counts:{rows:rows.length,valid:records.length,duplicates,invalid:invalid.length}}
}
