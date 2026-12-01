import { NextResponse } from "next/server"
import type { InventoryItem } from "@/lib/inventory"
import { mergeInventoryLists } from "@/lib/sync-utils"
import { getServerMemoryStore, setServerMemoryStore } from "@/lib/server-store"

export async function GET() {
  const data = getServerMemoryStore()
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const current = getServerMemoryStore()

    if (Array.isArray(payload)) {
      const updated = mergeInventoryLists(current, payload as InventoryItem[])
      setServerMemoryStore(updated)
      return NextResponse.json({ success: true, count: payload.length, total: updated.length, data: updated })
    }

    const newItem: InventoryItem = payload
    if (!newItem.kode) {
      return NextResponse.json({ error: "Kode aset wajib diisi" }, { status: 400 })
    }
    const updated = mergeInventoryLists(current, [newItem])
    setServerMemoryStore(updated)
    return NextResponse.json({ success: true, item: newItem, total: updated.length, data: updated })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menambahkan item"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const updatedItem: InventoryItem = await request.json()
    if (!updatedItem.kode) {
      return NextResponse.json({ error: "Kode wajib diisi" }, { status: 400 })
    }
    const current = getServerMemoryStore()
    const updated = mergeInventoryLists(current, [updatedItem])
    setServerMemoryStore(updated)
    return NextResponse.json({ success: true, item: updatedItem, data: updated })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memperbarui item"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const kode = searchParams.get("kode")
    if (!kode) {
      return NextResponse.json({ error: "Kode wajib diisi" }, { status: 400 })
    }
    const current = getServerMemoryStore()
    const filtered = current.filter((i) => i.kode.toUpperCase() !== kode.toUpperCase())
    setServerMemoryStore(filtered)
    return NextResponse.json({ success: true, total: filtered.length, data: filtered })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menghapus item"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
