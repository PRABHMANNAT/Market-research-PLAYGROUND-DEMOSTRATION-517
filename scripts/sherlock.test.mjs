import { test } from "node:test"
import assert from "node:assert/strict"
import { prepareImport } from "./sherlock-csv.mjs"
import { criteriaFor, identityKey, rankEvidence } from "../lib/sherlock-beta/matching.ts"

test("Australia is preferred unless the request explicitly names another place", () => {
  const local = criteriaFor("Find an experienced regulatory advisor", "")
  const explicit = criteriaFor("Find a GTM expert in Japan", "")
  assert.equal(local.location,"")
  assert.equal(explicit.location,"Japan")
  assert.ok(explicit.words.includes("marketing"))
  assert.equal(criteriaFor("Find someone with experience in pricing strategy","").location,"")
  assert.equal(criteriaFor("Find a GTM expert in Japan","London").location,"London")
  const row = { role:"Regulatory advisor", location:"Sydney", organization:"Example test company", expertise:"regulatory",summary:"" }
  assert.ok(rankEvidence(row,local).score>rankEvidence({...row,location:"Berlin"},local).score)
  assert.equal(rankEvidence(row,explicit),null)
})

test("CSV normalizes names, supports quoted cells and retains no private contact data", () => {
  const raw='First Name,Last Name,Email,Company,Position,Location,Notes\r\nJo,Test,private@example.test,"Example, Inc",Engineer,Sydney,"line 1\r\nline 2"\r\nJo,Test,another@example.test,"Example, Inc",Engineer,Sydney,\r\n,,,Unknown,,,\r\n'
  const result=prepareImport(raw)
  assert.deepEqual(result.counts,{rows:3,valid:1,duplicates:1,invalid:1})
  assert.equal(result.records[0].identity_key,identityKey("Jo Test","Example, Inc"))
  assert.equal(result.records[0].organization,"Example, Inc")
  assert.equal(JSON.stringify(result.records).includes("private@example.test"),false)
  assert.deepEqual(result.invalid,[{row:4,reason:"missing_name"}])
})
