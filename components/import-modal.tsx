"use client"

import React, { useState } from "react"
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2, X, Laptop, Armchair, Wifi, Monitor } from "lucide-react"
import {
  parseExcelFile,
  downloadTemplateExcelIT,
  downloadTemplateExcelNonIT,
  downloadTemplateExcelPC,
  downloadTemplateExcelMonitor,
  downloadTemplateExcelNetwork,
} from "@/lib/excel-utils"
import type { InventoryItem, ItemType } from "@/lib/inventory"

interface ImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImportComplete: (items: InventoryItem[], strategy: "merge" | "append") => void
  existingItems: InventoryItem[]
}

export function ImportModal({
  isOpen,
  onClose,
  onImportComplete,
  existingItems,
}: ImportModalProps) {
  const [importType, setImportType] = useState<ItemType>("IT")
  const [itTemplateKind, setItTemplateKind] = useState<"PC" | "MON" | "NET" | "ALL">("PC")
  const [file, setFile] = useState<File | null>(null)
  const [parsedRows, setParsedRows] = useState<InventoryItem[]>([])
  const [strategy, setStrategy] = useState<"merge" | "append">("merge")
  const [busy, setBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const handleTypeSwitch = (type: ItemType) => {
    setImportType(type)
    setFile(null)
    setParsedRows([])
    setErrorMsg(null)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return
    setFile(selectedFile)
    setErrorMsg(null)
    setBusy(true)
    try {
      const rows = await parseExcelFile(selectedFile, existingItems, importType)
      setParsedRows(rows)
    } catch (err: any) {
      console.error("Gagal membaca file Excel:", err)
      setErrorMsg("Gagal membaca file Excel. Pastikan format file .xlsx/.xls valid.")
      setParsedRows([])
    } finally {
      setBusy(false)
    }
  }

  const handleCommit = () => {
    if (parsedRows.length === 0) return
    onImportComplete(parsedRows, strategy)
    handleReset()
    onClose()
  }

  const handleReset = () => {
    setFile(null)
    setParsedRows([])
    setErrorMsg(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative my-8 w-full max-w-3xl rounded-2xl border border-violet-200 bg-card shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileSpreadsheet className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">Impor Data Inventaris Excel</h2>
              <p className="text-xs text-muted-foreground">Pilih kategori barang (IT / Non-IT) sebelum mengunggah file spreadsheet</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-slate-100 hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* TAB PEMISAHAN KATEGORI IMPOR: IT vs NON-IT */}
          <div>
            <label className="block text-xs font-bold text-muted-foreground mb-1.5">
              1. Pilih Kategori Barang yang Akan Diimpor:
            </label>
            <div className="flex rounded-xl border border-border bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTypeSwitch("IT")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                  importType === "IT"
                    ? "bg-violet-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-foreground"
                }`}
              >
                <Laptop className="size-4" />
                <span>Impor Barang IT (Komputer, Laptop, Printer, Router)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch("NON_IT")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                  importType === "NON_IT"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-foreground"
                }`}
              >
                <Armchair className="size-4" />
                <span>Impor Barang Non-IT (Meja, Kursi, AC, Lemari GA)</span>
              </button>
            </div>
          </div>

          {/* Download Template Bar */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  {importType === "IT" ? "Pilih Template Excel Sesuai Jenis Barang IT" : "Template Format Excel (Barang Non-IT)"}
                </p>
                <p className="text-xs text-emerald-700">
                  {importType === "IT"
                    ? itTemplateKind === "NET"
                      ? "Kolom khusus Jaringan: SN, MAC Address, Tipe Router/Switch, Port LAN/WAN/SFP, Wi-Fi, IP, Firmware, Uplink"
                      : itTemplateKind === "MON"
                        ? "Kolom khusus Monitor: No PC Terhubung, SN, Ukuran Layar, Resolusi, Jenis Panel, Port Input, Kabel"
                        : itTemplateKind === "PC"
                          ? "Kolom khusus PC & Laptop: Prosesor, RAM, Storage, OS, Keyboard, Mouse, Monitor, Motherboard"
                          : "Template gabungan semua kategori IT (PC, Monitor, Laptop)"
                    : "Unduh template resmi dengan struktur kolom spesifik HR / GA"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (importType === "NON_IT") return downloadTemplateExcelNonIT()
                  if (itTemplateKind === "NET") return downloadTemplateExcelNetwork()
                  if (itTemplateKind === "MON") return downloadTemplateExcelMonitor()
                  if (itTemplateKind === "PC") return downloadTemplateExcelPC()
                  return downloadTemplateExcelIT()
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Download className="size-4" />
                <span>
                  Unduh Template{" "}
                  {importType === "NON_IT"
                    ? "Non-IT"
                    : itTemplateKind === "NET"
                      ? "Perangkat Jaringan"
                      : itTemplateKind === "MON"
                        ? "Monitor"
                        : itTemplateKind === "PC"
                          ? "PC / Laptop"
                          : "Gabungan IT"}
                </span>
              </button>
            </div>

            {importType === "IT" && (
              <div className="flex flex-wrap gap-2 pt-1 border-t border-emerald-200/70">
                {[
                  { id: "PC", label: "PC / Laptop", icon: Laptop },
                  { id: "MON", label: "Monitor", icon: Monitor },
                  { id: "NET", label: "Perangkat Jaringan (Router / Switch)", icon: Wifi },
                  { id: "ALL", label: "Gabungan IT", icon: FileSpreadsheet },
                ].map((opt) => {
                  const Icon = opt.icon
                  const active = itTemplateKind === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setItTemplateKind(opt.id as "PC" | "MON" | "NET" | "ALL")}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                          : "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-100/70"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Upload Dropzone */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">
              2. Pilih File Spreadsheet (.xlsx / .xls)
            </label>
            <div className="relative flex min-h-36 flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-slate-50/50 p-6 text-center transition-colors hover:border-violet-400">
              <Upload className="size-8 text-emerald-600 mb-2" />
              <p className="text-sm font-medium text-foreground">
                {file ? file.name : `Klik atau seret file Excel ${importType === "IT" ? "Barang IT" : "Barang Non-IT"} ke sini`}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Format didukung: .xlsx, .xls, .csv</p>
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle className="size-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Preview Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">
                  Preview Import ({importType}): <span className="text-emerald-700 font-bold">{parsedRows.length} unit</span> terdeteksi
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <label htmlFor="strategySelect" className="font-semibold">Penanganan Duplikat Kode:</label>
                  <select
                    id="strategySelect"
                    value={strategy}
                    onChange={(e) => setStrategy(e.target.value as "merge" | "append")}
                    className="rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground outline-none"
                  >
                    <option value="merge">Perbarui jika kode sudah ada</option>
                    <option value="append">Selalu tambah baru</option>
                  </select>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto rounded-xl border border-border bg-background">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-100 text-slate-600 uppercase font-semibold">
                    <tr>
                      <th className="px-3 py-2">Kode Aset</th>
                      <th className="px-3 py-2">Jurusan</th>
                      <th className="px-3 py-2">Nama Barang</th>
                      {importType === "IT" ? (
                        <>
                          <th className="px-3 py-2">Prosesor</th>
                          <th className="px-3 py-2">Keyboard</th>
                          <th className="px-3 py-2">Mouse</th>
                        </>
                      ) : (
                        <>
                          <th className="px-3 py-2">Merek / Model</th>
                          <th className="px-3 py-2">Bahan / Warna</th>
                          <th className="px-3 py-2">PJ</th>
                        </>
                      )}
                      <th className="px-3 py-2">Lokasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {parsedRows.slice(0, 50).map((row, idx) => (
                      <tr key={idx} className="hover:bg-violet-50/40">
                        <td className="px-3 py-2 font-mono font-bold text-violet-700">{row.kode}</td>
                        <td className="px-3 py-2 text-foreground">{row.jurusan}</td>
                        <td className="px-3 py-2 text-foreground">{row.namaPc || "-"}</td>
                        {importType === "IT" ? (
                          <>
                            <td className="px-3 py-2 text-muted-foreground">{row.prosesor || "-"}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row.keyboard || "-"}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row.mouse || "-"}</td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-2 text-muted-foreground">{row.merekModel || "-"}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row.bahanWarna || "-"}</td>
                            <td className="px-3 py-2 text-muted-foreground">{row.penanggungJawab || "-"}</td>
                          </>
                        )}
                        <td className="px-3 py-2 text-muted-foreground">{row.lokasi || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-slate-50 hover:text-foreground"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleCommit}
            disabled={parsedRows.length === 0 || busy}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 className="size-4" />
            <span>Impor {parsedRows.length > 0 ? `${parsedRows.length} Data ${importType}` : "Sekarang"}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
