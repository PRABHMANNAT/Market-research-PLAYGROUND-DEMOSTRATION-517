"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"
import { profileById } from "@/lib/playground/sherlock-recruitment"

// Use Sherlock's original session keys so existing bookmarks appear in Connections.
const memory = new Map<string, string>()
const savedEvent = "playground:saved-profiles"
const emptySnapshot = () => "[]"

function read(key: string) {
  const initial = key === "playground:sherlock-brief:jobpitch:saved" ? '["jp-mina","jp-theo","jp-ada"]' : "[]"
  const fallback = memory.get(key)
  if (fallback !== undefined) return fallback
  try { return sessionStorage.getItem(key) ?? initial }
  catch { return "[]" }
}
function parse(raw: string): Set<string> {
  try {
    const ids: unknown = JSON.parse(raw)
    if (Array.isArray(ids)) return new Set(ids.filter((id): id is string => typeof id === "string" && profileById.has(id)))
  } catch { /* A damaged entry starts an empty shortlist. */ }
  return new Set()
}
function subscribe(update: () => void) {
  window.addEventListener(savedEvent, update)
  return () => window.removeEventListener(savedEvent, update)
}
export function useSavedProfiles(productId: string) {
  const key = "playground:sherlock-brief:" + productId + ":saved"
  const snapshot = useCallback(() => read(key), [key])
  const raw = useSyncExternalStore(subscribe, snapshot, emptySnapshot)
  const saved = useMemo(() => parse(raw), [raw])
  function toggle(id: string) {
    const next = parse(read(key))
    if (next.has(id)) next.delete(id)
    else next.add(id)
    const encoded = JSON.stringify([...next])
    try { sessionStorage.setItem(key, encoded); memory.delete(key) }
    catch { memory.set(key, encoded) }
    window.dispatchEvent(new Event(savedEvent))
  }
  return { saved, toggle }
}
