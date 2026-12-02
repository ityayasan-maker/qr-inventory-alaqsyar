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
 * Menggabungkan dua daftar inventaris berdasarkan kode aset (case-insensitive).
 * Menggunakan `updatedAt` agar data lama di localStorage browser lain TIDAK menimpa data terbaru di server,
 * sambil tetap mempertahankan seluruh riwayat perbaikan dari kedua sisi.
 */
export function mergeInventoryLists(
  baseList: InventoryItem[],
  incomingList: InventoryItem[],
  preferBaseWhenEqual = true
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
      const baseTime = existing.updatedAt || 0
      const incomingTime = incoming.updatedAt || 0

      // Jika preferBaseWhenEqual = true (mis. baseList adalah Server, incomingList adalah localStorage),
      // maka Server MENANG kecuali localStorage memiliki timestamp updatedAt yang lebih baru.
      const useIncoming = preferBaseWhenEqual
        ? incomingTime > baseTime
        : incomingTime >= baseTime

      const winner = useIncoming
        ? { ...existing, ...incoming, repairLogs: mergedLogs }
        : { ...incoming, ...existing, repairLogs: mergedLogs }

      map.set(key, winner)
    } else {
      map.set(key, incoming)
    }
  }

  return Array.from(map.values())
}
