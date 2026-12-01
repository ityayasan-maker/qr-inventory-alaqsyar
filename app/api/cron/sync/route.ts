import { NextResponse } from "next/server"
import type { InventoryItem } from "@/lib/inventory"
import { mergeInventoryLists, OFFICIAL_HOSTINGER_API } from "@/lib/sync-utils"
import { getServerMemoryStore, setServerMemoryStore } from "@/lib/server-store"

export const dynamic = "force-dynamic"

async function runTwoWaySync() {
  const vercelItems = getServerMemoryStore()
  let hostingerItems: InventoryItem[] = []
  let hostingerFetchOk = false

  try {
    const res = await fetch(OFFICIAL_HOSTINGER_API, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data)) {
        hostingerItems = data
        hostingerFetchOk = true
      }
    }
  } catch (err) {
    console.error("Failed to fetch from Hostinger API:", err)
  }

  // Gabungkan data Hostinger + Vercel (pertahankan semua repairLogs)
  const merged = mergeInventoryLists(hostingerItems, vercelItems)
  setServerMemoryStore(merged)

  let hostingerPushOk = false
  try {
    const pushRes = await fetch(OFFICIAL_HOSTINGER_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged),
    })
    hostingerPushOk = pushRes.ok
  } catch (err) {
    console.error("Failed to push merged data to Hostinger API:", err)
  }

  return {
    success: true,
    syncedAt: new Date().toISOString(),
    scheduleWIB: "04:00 WIB (21:00 UTC)",
    vercelCountBefore: vercelItems.length,
    hostingerCountBefore: hostingerItems.length,
    mergedTotal: merged.length,
    hostingerFetchOk,
    hostingerPushOk,
  }
}

export async function GET() {
  const result = await runTwoWaySync()
  return NextResponse.json(result)
}

export async function POST() {
  const result = await runTwoWaySync()
  return NextResponse.json(result)
}
