"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { AssetDetailView } from "@/components/asset-detail-view"
import { getStoredInventory, type InventoryItem } from "@/lib/inventory"

function UniversalAssetViewer() {
  const searchParams = useSearchParams()
  const [kode, setKode] = useState<string>("")
  const [initialItem, setInitialItem] = useState<InventoryItem | null>(null)

  useEffect(() => {
    // 1. Ambil dari query param ?kode=... jika ada
    let targetKode = searchParams.get("kode") || ""

    // 2. Jika tidak ada di query param, ambil dari URL path /a/[kode]
    if (!targetKode && typeof window !== "undefined") {
      const parts = window.location.pathname.split("/").filter(Boolean)
      const aIndex = parts.indexOf("a")
      if (aIndex !== -1 && parts[aIndex + 1]) {
        targetKode = decodeURIComponent(parts[aIndex + 1])
      }
    }

    if (targetKode) {
      setKode(targetKode)
      const stored = getStoredInventory()
      const found = stored.find(
        (i) => i.kode.toUpperCase() === targetKode.toUpperCase()
      )
      if (found) {
        setInitialItem(found)
      }
    }
  }, [searchParams])

  if (!kode) {
    return (
      <div className="flex min-h-svh items-center justify-center p-4">
        <div className="text-center">
          <div className="size-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">Membuka rincian aset...</p>
        </div>
      </div>
    )
  }

  return <AssetDetailView initialItem={initialItem} kode={kode} />
}

export default function UniversalAssetPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-svh items-center justify-center p-4">
          <div className="text-center">
            <div className="size-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-medium">Membaca barcode QR...</p>
          </div>
        </div>
      }
    >
      <UniversalAssetViewer />
    </Suspense>
  )
}
