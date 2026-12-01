import fs from "fs"
import path from "path"
import rawInventory from "@/lib/inventory.json"
import type { InventoryItem } from "@/lib/inventory"

declare global {
  var _globalInventoryStore: InventoryItem[] | undefined
}

const jsonFilePath = path.join(process.cwd(), "lib", "inventory.json")

export function readInitialDataset(): InventoryItem[] {
  try {
    if (fs.existsSync(jsonFilePath)) {
      const data = fs.readFileSync(jsonFilePath, "utf8")
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch (err) {
    console.error("Error reading inventory.json:", err)
  }
  return rawInventory as InventoryItem[]
}

export function getServerMemoryStore(): InventoryItem[] {
  if (!globalThis._globalInventoryStore || globalThis._globalInventoryStore.length === 0) {
    globalThis._globalInventoryStore = readInitialDataset()
  }
  return globalThis._globalInventoryStore
}

export function setServerMemoryStore(data: InventoryItem[]): void {
  globalThis._globalInventoryStore = data
  try {
    if (fs.existsSync(jsonFilePath)) {
      fs.writeFileSync(jsonFilePath, JSON.stringify(data, null, 2), "utf8")
    }
  } catch {
    // Ignore read-only filesystem errors in Vercel serverless
  }
}
