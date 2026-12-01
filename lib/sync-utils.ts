import type { InventoryItem, RepairLog } from "./inventory"

export const OFFICIAL_HOSTINGER_API = "https://inventaris.alaqsyar.sch.id/api/inventory"
export const VERCEL_APP_API = "https://qr-aset-aqis.vercel.app/api/inventory"

/**
 * Menggabungkan riwayat perbaikan (repairLogs) dari dua sumber tanpa menimpa atau menghilangkan catatan yang sudah ada.
 */
export function mergeRepairLogs(logsA?: RepairLog[], logsB?: RepairLog[]): RepairLog[] {
  const map = new Map<string, RepairLog>()
  const addLogs = (list?: RepairLog[]) => {
    if (!Array.isArray(list)) return
    for (const log of list) {
      if (!log) continue
      const key = log.id || `${log.tanggal || ""}-${log.keterangan || ""}`
      if (!map.has(key)) {
        map.set(key, log)
      }
    }
  }
  addLogs(logsA)
  addLogs(logsB)

  return Array.from(map.values()).sort((a, b) => {
    const tA = (a.tanggal || "").localeCompare(b.tanggal || "")
    if (tA !== 0) return -tA
    return (b.id || "").localeCompare(a.id || "")
  })
}

/**
 * Menggabungkan dua daftar inventaris berdasarkan kode aset (case-insensitive)
 * dengan mempertahankan seluruh riwayat perbaikan dari kedua sisi.
 */
export function mergeInventoryLists(
  baseList: InventoryItem[],
  incomingList: InventoryItem[]
): InventoryItem[] {
  const map = new Map<string, InventoryItem>()

  for (const item of baseList) {
    if (item && item.kode) {
      map.set(item.kode.trim().toUpperCase(), item)
    }
  }

  for (const incoming of incomingList) {
    if (!incoming || !incoming.kode) continue
    const key = incoming.kode.trim().toUpperCase()
    const existing = map.get(key)
    if (existing) {
      const mergedLogs = mergeRepairLogs(existing.repairLogs, incoming.repairLogs)
      map.set(key, {
        ...existing,
        ...incoming,
        repairLogs: mergedLogs,
      })
    } else {
      map.set(key, incoming)
    }
  }

  return Array.from(map.values())
}
