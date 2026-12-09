import * as XLSX from "xlsx"
import { generateNextCode, getCategoryFromItem, getItemType, type InventoryItem, type ItemType } from "@/lib/inventory"

const EXCEL_COLUMNS_PC = [
  "Jenis Barang",
  "Kategori",
  "Jurusan / Unit",
  "Kode Inventaris",
  "Nama Device / Merek",
  "Serial Number (SN)",
  "Spesifikasi / Prosesor",
  "RAM",
  "Storage",
  "Sistem Operasi / OS",
  "Kelengkapan Keyboard",
  "Kelengkapan Mouse",
  "Monitor",
  "Merek Casing",
  "Motherboard",
  "Kondisi",
  "Lokasi",
  "Catatan",
] as const

const EXCEL_COLUMNS_MONITOR = [
  "Jenis Barang",
  "Kategori",
  "Jurusan / Unit",
  "Kode Inventaris",
  "Nama Monitor / Merek",
  "No PC (Khusus Monitor)",
  "Serial Number (SN)",
  "Ukuran Layar",
  "Resolusi",
  "Jenis Panel",
  "Port Input",
  "Kelengkapan Kabel",
  "Kondisi",
  "Lokasi",
  "Catatan",
] as const

const EXCEL_COLUMNS_NETWORK = [
  "Jenis Barang",
  "Kategori",
  "Jurusan / Unit",
  "Kode Inventaris",
  "Nama Device / Merek",
  "Serial Number (SN)",
  "MAC Address",
  "Tipe Perangkat (Router / Switch)",
  "Jumlah Port LAN / Total Port",
  "Jumlah Port WAN",
  "Port SFP",
  "Standar Wi-Fi",
  "Frekuensi Wi-Fi",
  "Kecepatan Port",
  "Dukungan PoE",
  "IP Address / Manajemen",
  "Firmware / OS",
  "Terhubung ke (Uplink)",
  "Posisi Pemasangan",
  "Kondisi",
  "Lokasi",
  "Catatan",
] as const

const EXCEL_COLUMNS_IT = [
  "Jenis Barang",
  "Kategori",
  "Jurusan / Unit",
  "Kode Inventaris",
  "Nama Device / Merek",
  "No PC (Khusus Monitor)",
  "Serial Number (SN)",
  "Ukuran Layar",
  "Resolusi",
  "Spesifikasi / Prosesor",
  "RAM",
  "Storage",
  "Sistem Operasi / Firmware",
  "Kelengkapan Keyboard",
  "Kelengkapan Mouse",
  "Monitor",
  "Merek Casing",
  "Serial Number / Motherboard",
  "Kondisi",
  "Lokasi",
  "Catatan",
] as const

const EXCEL_COLUMNS_NON_IT = [
  "Jenis Barang",
  "Kategori",
  "Jurusan / Unit",
  "Kode Inventaris",
  "Nama Barang",
  "Merek / Model",
  "Bahan / Warna",
  "Tanggal Perolehan",
  "Harga Perolehan",
  "Penanggung Jawab",
  "Kondisi",
  "Lokasi",
  "Catatan",
] as const

export function exportToExcel(items: InventoryItem[], filename = "Inventaris-Barang-Al-Aqsyar.xlsx") {
  const dataRows = items.map((i) => {
    const type = getItemType(i)
    return {
      "Jenis Barang": type === "NON_IT" ? "Non-IT (HR/GA)" : "IT",
      "Kategori": getCategoryFromItem(i),
      "Jurusan / Unit": i.jurusan || "-",
      "Kode Inventaris": i.kode || "-",
      "Nama Barang / Device": i.namaPc || "-",
      "No PC (Khusus Monitor)": i.noPc || "-",
      "Serial Number (SN)": i.serialNumber || i.motherboard || "-",
      "Ukuran Layar": i.ukuranLayar || "-",
      "Resolusi": i.resolusi || "-",
      "Merek / Model": i.merekModel || "-",
      "Spesifikasi / Prosesor": i.prosesor || "-",
      "RAM": i.ram || "-",
      "Storage": i.storage || "-",
      "Sistem Operasi / Firmware": i.os || "-",
      "Kelengkapan Keyboard": i.keyboard || "-",
      "Kelengkapan Mouse": i.mouse || "-",
      "Bahan / Warna": i.bahanWarna || "-",
      "Tanggal Perolehan": i.tanggalPerolehan || "-",
      "Harga Perolehan": i.hargaPerolehan || "-",
      "Penanggung Jawab": i.penanggungJawab || "-",
      "Riwayat Perbaikan": i.repairLogs ? `${i.repairLogs.length}x` : "0x",
      "Serial Number / Motherboard": i.motherboard || i.serialNumber || "-",
      "Kondisi": i.kondisi || "Baik",
      "Lokasi": i.lokasi || "-",
      "Catatan": i.catatan || "-",
    }
  })

  const worksheet = XLSX.utils.json_to_sheet(dataRows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data Inventaris")
  XLSX.writeFile(workbook, filename)
}

export function downloadTemplateExcelIT() {
  const sampleRows = [
    {
      "Jenis Barang": "IT",
      "Kategori": "PC",
      "Jurusan / Unit": "TJKT",
      "Kode Inventaris": "TJKT-PC-001-26",
      "Nama Device / Merek": "LAB-TJKT-01",
      "No PC (Khusus Monitor)": "-",
      "Serial Number (SN)": "H61-SN991823",
      "Ukuran Layar": "-",
      "Resolusi": "-",
      "Spesifikasi / Prosesor": "Core i5-2400",
      "RAM": "8 GB",
      "Storage": "128 GB SSD",
      "Sistem Operasi / Firmware": "Windows 10 Pro",
      "Kelengkapan Keyboard": "Standard USB Keyboard",
      "Kelengkapan Mouse": "Standard USB Mouse",
      "Monitor": "SAMSUNG 19 INCH",
      "Merek Casing": "Standard ATX",
      "Serial Number / Motherboard": "H61 Motherboard",
      "Kondisi": "Baik",
      "Lokasi": "Lab TJKT",
      "Catatan": "Lengkap keyboard & mouse, kondisi mulus",
    },
    {
      "Jenis Barang": "IT",
      "Kategori": "MON",
      "Jurusan / Unit": "AKL",
      "Kode Inventaris": "AKL-MON-001-26",
      "Nama Device / Merek": "LG 19M38A LED",
      "No PC (Khusus Monitor)": "AKL-PC-001-26",
      "Serial Number (SN)": "604NDTW6T123",
      "Ukuran Layar": "18.5 inci",
      "Resolusi": "1366x768",
      "Spesifikasi / Prosesor": "-",
      "RAM": "-",
      "Storage": "-",
      "Sistem Operasi / Firmware": "-",
      "Kelengkapan Keyboard": "-",
      "Kelengkapan Mouse": "-",
      "Monitor": "-",
      "Merek Casing": "-",
      "Serial Number / Motherboard": "604NDTW6T123",
      "Kondisi": "Baik",
      "Lokasi": "Lab AKL",
      "Catatan": "Terpasang resmi dengan PC AKL-PC-001-26",
    },
    {
      "Jenis Barang": "IT",
      "Kategori": "LAP",
      "Jurusan / Unit": "YAYASAN",
      "Kode Inventaris": "YAYASAN-LAP-001-26",
      "Nama Device / Merek": "Asus Vivobook 14",
      "No PC (Khusus Monitor)": "-",
      "Serial Number (SN)": "K9N0CV1249124",
      "Ukuran Layar": "14 inci",
      "Resolusi": "1920x1080",
      "Spesifikasi / Prosesor": "Intel Core i5-1135G7",
      "RAM": "16 GB",
      "Storage": "512 GB SSD",
      "Sistem Operasi / Firmware": "Windows 11 Home",
      "Kelengkapan Keyboard": "Integrated Keyboard",
      "Kelengkapan Mouse": "Wireless Mouse",
      "Monitor": "Layar 14 Inch FHD",
      "Merek Casing": "-",
      "Serial Number / Motherboard": "SN: K9N0CV1249124",
      "Kondisi": "Baik",
      "Lokasi": "Ruang Yayasan",
      "Catatan": "Laptop inventaris ketua yayasan",
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: [...EXCEL_COLUMNS_IT] })
  worksheet["!cols"] = EXCEL_COLUMNS_IT.map(() => ({ wch: 20 }))

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template IT")
  XLSX.writeFile(workbook, "Template-Impor-Barang-IT.xlsx")
}

export function downloadTemplateExcelPC() {
  const sampleRows = [
    {
      "Jenis Barang": "IT",
      "Kategori": "PC",
      "Jurusan / Unit": "TJKT",
      "Kode Inventaris": "TJKT-PC-001-26",
      "Nama Device / Merek": "LAB-TJKT-01",
      "Serial Number (SN)": "H61-SN991823",
      "Spesifikasi / Prosesor": "Core i5-2400",
      "RAM": "8 GB",
      "Storage": "128 GB SSD",
      "Sistem Operasi / OS": "Windows 10 Pro",
      "Kelengkapan Keyboard": "Standard USB Keyboard",
      "Kelengkapan Mouse": "Standard USB Mouse",
      "Monitor": "SAMSUNG 19 INCH",
      "Merek Casing": "Standard ATX",
      "Motherboard": "H61 Motherboard",
      "Kondisi": "Baik",
      "Lokasi": "Lab TJKT",
      "Catatan": "Lengkap keyboard & mouse, kondisi mulus",
    },
    {
      "Jenis Barang": "IT",
      "Kategori": "LAP",
      "Jurusan / Unit": "YAYASAN",
      "Kode Inventaris": "YAYASAN-LAP-001-26",
      "Nama Device / Merek": "Asus Vivobook 14",
      "Serial Number (SN)": "K9N0CV1249124",
      "Spesifikasi / Prosesor": "Intel Core i5-1135G7",
      "RAM": "16 GB",
      "Storage": "512 GB SSD",
      "Sistem Operasi / OS": "Windows 11 Home",
      "Kelengkapan Keyboard": "Integrated Keyboard",
      "Kelengkapan Mouse": "Wireless Mouse",
      "Monitor": "Layar 14 Inch FHD",
      "Merek Casing": "-",
      "Motherboard": "-",
      "Kondisi": "Baik",
      "Lokasi": "Ruang Yayasan",
      "Catatan": "Laptop inventaris kantor yayasan",
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: [...EXCEL_COLUMNS_PC] })
  worksheet["!cols"] = EXCEL_COLUMNS_PC.map(() => ({ wch: 22 }))
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template PC & Laptop")
  XLSX.writeFile(workbook, "Template-Impor-PC-Laptop.xlsx")
}

export function downloadTemplateExcelMonitor() {
  const sampleRows = [
    {
      "Jenis Barang": "IT",
      "Kategori": "MON",
      "Jurusan / Unit": "AKL",
      "Kode Inventaris": "AKL-MON-001-26",
      "Nama Monitor / Merek": "LG 19M38A LED",
      "No PC (Khusus Monitor)": "AKL-PC-001-26",
      "Serial Number (SN)": "604NDTW6T123",
      "Ukuran Layar": "18.5 inci",
      "Resolusi": "1366x768",
      "Jenis Panel": "LED",
      "Port Input": "VGA, HDMI",
      "Kelengkapan Kabel": "Kabel Daya, Kabel VGA",
      "Kondisi": "Baik",
      "Lokasi": "Lab AKL",
      "Catatan": "Terpasang resmi dengan PC AKL-PC-001-26",
    },
    {
      "Jenis Barang": "IT",
      "Kategori": "MON",
      "Jurusan / Unit": "DKV",
      "Kode Inventaris": "DKV-MON-001-26",
      "Nama Monitor / Merek": "Samsung S22F350",
      "No PC (Khusus Monitor)": "",
      "Serial Number (SN)": "0G2JH4KL9001",
      "Ukuran Layar": "21.5 inci",
      "Resolusi": "1920x1080",
      "Jenis Panel": "IPS",
      "Port Input": "VGA, HDMI",
      "Kelengkapan Kabel": "Kabel Daya, Kabel HDMI",
      "Kondisi": "Baik",
      "Lokasi": "Lab DKV",
      "Catatan": "Monitor cadangan / stok",
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: [...EXCEL_COLUMNS_MONITOR] })
  worksheet["!cols"] = EXCEL_COLUMNS_MONITOR.map(() => ({ wch: 22 }))
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template Monitor")
  XLSX.writeFile(workbook, "Template-Impor-Monitor.xlsx")
}

export function downloadTemplateExcelNetwork() {
  const sampleRows = [
    {
      "Jenis Barang": "IT",
      "Kategori": "RTR",
      "Jurusan / Unit": "TJKT",
      "Kode Inventaris": "TJKT-RTR-001-26",
      "Nama Device / Merek": "MikroTik RB750Gr3 (hEX)",
      "Serial Number (SN)": "SN-MTK-9910234",
      "MAC Address": "DC:2C:6E:11:22:33",
      "Tipe Perangkat (Router / Switch)": "Router Board (mis. MikroTik)",
      "Jumlah Port LAN / Total Port": "4",
      "Jumlah Port WAN": "1",
      "Port SFP": "-",
      "Standar Wi-Fi": "Non-WiFi / Kabel",
      "Frekuensi Wi-Fi": "-",
      "Kecepatan Port": "Gigabit (10/100/1000)",
      "Dukungan PoE": "Tidak",
      "IP Address / Manajemen": "192.168.88.1",
      "Firmware / OS": "RouterOS 7.14",
      "Terhubung ke (Uplink)": "ISP Biznet / Modem Utama",
      "Posisi Pemasangan": "Rak Server",
      "Kondisi": "Baik",
      "Lokasi": "Ruang Server",
      "Catatan": "Router gateway utama Lab TJKT",
    },
    {
      "Jenis Barang": "IT",
      "Kategori": "SW",
      "Jurusan / Unit": "TJKT",
      "Kode Inventaris": "TJKT-SW-001-26",
      "Nama Device / Merek": "TP-Link TL-SG1024D 24-Port",
      "Serial Number (SN)": "SN-TPL-22048811",
      "MAC Address": "50:C7:BF:44:55:66",
      "Tipe Perangkat (Router / Switch)": "Unmanaged",
      "Jumlah Port LAN / Total Port": "24",
      "Jumlah Port WAN": "-",
      "Port SFP": "0",
      "Standar Wi-Fi": "-",
      "Frekuensi Wi-Fi": "-",
      "Kecepatan Port": "Gigabit (10/100/1000)",
      "Dukungan PoE": "Tidak",
      "IP Address / Manajemen": "-",
      "Firmware / OS": "-",
      "Terhubung ke (Uplink)": "TJKT-RTR-001-26",
      "Posisi Pemasangan": "Rak Server",
      "Kondisi": "Baik",
      "Lokasi": "Lab TJKT",
      "Catatan": "Switch distribusi PC siswa Lab TJKT",
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: [...EXCEL_COLUMNS_NETWORK] })
  worksheet["!cols"] = EXCEL_COLUMNS_NETWORK.map(() => ({ wch: 24 }))
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template Jaringan")
  XLSX.writeFile(workbook, "Template-Impor-Perangkat-Jaringan.xlsx")
}

export function downloadTemplateExcelNonIT() {
  const sampleRows = [
    {
      "Jenis Barang": "Non-IT (HR/GA)",
      "Kategori": "MEJA",
      "Jurusan / Unit": "HRGA",
      "Kode Inventaris": "GA-MJA-001-26",
      "Nama Barang": "Meja Kerja Kayu Jati",
      "Merek / Model": "Olympic Executive Desk",
      "Bahan / Warna": "Kayu Cokelat Tua",
      "Tanggal Perolehan": "2024-03-10",
      "Harga Perolehan": "Rp 2.200.000",
      "Penanggung Jawab": "Pak Budi (HR/GA)",
      "Kondisi": "Baik",
      "Lokasi": "Ruang HR / GA",
      "Catatan": "Meja kerja staf HR",
    },
    {
      "Jenis Barang": "Non-IT (HR/GA)",
      "Kategori": "AC",
      "Jurusan / Unit": "YAYASAN",
      "Kode Inventaris": "GA-AC-001-26",
      "Nama Barang": "AC Split 1.5 PK",
      "Merek / Model": "Daikin Inverter FTKM35",
      "Bahan / Warna": "Plastik Putih",
      "Tanggal Perolehan": "2024-02-01",
      "Harga Perolehan": "Rp 5.800.000",
      "Penanggung Jawab": "Pak Dede (Maintenance)",
      "Kondisi": "Baik",
      "Lokasi": "Ruang Yayasan",
      "Catatan": "Service rutin tiap 3 bulan",
    },
  ]

  const worksheet = XLSX.utils.json_to_sheet(sampleRows, { header: [...EXCEL_COLUMNS_NON_IT] })
  worksheet["!cols"] = EXCEL_COLUMNS_NON_IT.map(() => ({ wch: 20 }))

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template Non-IT")
  XLSX.writeFile(workbook, "Template-Impor-Barang-Non-IT.xlsx")
}

export function downloadTemplateExcel() {
  downloadTemplateExcelIT()
}

export async function parseExcelFile(
  file: File,
  existingItems: InventoryItem[],
  targetType?: ItemType
): Promise<InventoryItem[]> {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer, { type: "array" })
  const firstSheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[firstSheetName]
  const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet)

  const items: InventoryItem[] = []
  const currentTotalList = [...existingItems]

  rawData.forEach((row, index) => {
    const getValue = (keys: string[]) => {
      for (const k of keys) {
        if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "") {
          return String(row[k]).trim()
        }
      }
      return ""
    }

    const jenisRaw = getValue(["Jenis Barang", "Jenis", "jenis", "Type", "type"])
    const jurusan = getValue(["Jurusan / Unit", "Jurusan", "jurusan", "Unit", "unit"]) || "TJKT"
    const kategori = getValue(["Kategori", "kategori", "KATEGORI", "Jenis", "jenis"]) || (targetType === "NON_IT" ? "MEJA" : "PC")
    let kode = getValue(["Kode Inventaris", "Kode Aset", "kode", "Kode", "KODE ASET", "KODE"])

    const isNonIT = targetType
      ? targetType === "NON_IT"
      : jenisRaw.toLowerCase().includes("non") ||
        ["MEJA", "KURSI", "AC", "LEMARI", "PAPAN", "SOUND", "ALAT", "LAIN_GA"].includes(kategori.toUpperCase())

    const finalType: ItemType = isNonIT ? "NON_IT" : "IT"

    if (!kode) {
      kode = generateNextCode(jurusan, kategori, [...currentTotalList, ...items], finalType)
    }

    const katUpper = kategori.toUpperCase()
    const isNetwork = ["RTR", "SW", "AP", "MODEM"].includes(katUpper)
    const isComputer = ["PC", "LAP"].includes(katUpper)

    const parsedNoPc = getValue(["No PC (Khusus Monitor)", "No PC", "Pasangan PC", "No. PC", "PC Terhubung", "noPc", "NO PC"])
    const parsedSn = getValue(["Serial Number (SN)", "Serial Number", "SN", "Serial Number / Motherboard", "serialNumber"])
    const parsedUkuran = getValue(["Ukuran Layar", "Ukuran Monitor", "ukuranLayar", "Ukuran"])
    const parsedResolusi = getValue(["Resolusi", "resolusi"])
    const parsedPanel = getValue(["Jenis Panel", "jenisPanel", "Panel"])
    const parsedPortInput = getValue(["Port Input", "portInput"])
    const parsedKabel = getValue(["Kelengkapan Kabel", "kelengkapanKabel"])

    const parsedMac = getValue(["MAC Address", "macAddress", "MAC"])
    const parsedTipeDevice = getValue(["Tipe Perangkat (Router / Switch)", "Tipe Router", "Tipe Switch", "tipeRouter", "tipeSwitch"])
    const parsedPortLan = getValue(["Jumlah Port LAN / Total Port", "Jumlah Port LAN", "Jumlah Port", "portLan", "jumlahPort"])
    const parsedPortWan = getValue(["Jumlah Port WAN", "portWan"])
    const parsedPortSfp = getValue(["Port SFP", "portSfp"])
    const parsedWifi = getValue(["Standar Wi-Fi", "Standar WiFi", "standarWifi"])
    const parsedFreq = getValue(["Frekuensi Wi-Fi", "Frekuensi WiFi", "frekuensiWifi"])
    const parsedSpeed = getValue(["Kecepatan Port", "kecepatanPort"])
    const parsedPoe = getValue(["Dukungan PoE", "dukunganPoe", "PoE"])
    const parsedIp = getValue(["IP Address / Manajemen", "IP Address Default / Manajemen", "IP Address", "ipAddress", "ipManagement"])
    const parsedFirmware = getValue(["Firmware / OS", "Sistem Operasi / Firmware", "Firmware", "firmware"])
    const parsedUplink = getValue(["Terhubung ke (Uplink)", "Uplink", "uplink"])
    const parsedPosisi = getValue(["Posisi Pemasangan", "posisiPemasangan"])

    const splitList = (val: string) =>
      val && val !== "-" ? val.split(/[,;]+/).map((s) => s.trim()).filter(Boolean) : undefined

    const item: InventoryItem = {
      type: finalType,
      jurusan: jurusan.toUpperCase(),
      no: String(index + 1),
      kode: kode,
      kategori: katUpper,
      namaPc: getValue(["Nama Device / Merek", "Nama Monitor / Merek", "Nama Barang / Device", "Nama Barang", "Nama PC", "namaPc", "NAMA PC", "Nama", "nama"]),
      noPc: parsedNoPc && parsedNoPc !== "-" ? parsedNoPc : undefined,
      serialNumber: parsedSn && parsedSn !== "-" ? parsedSn : undefined,
      macAddress: parsedMac && parsedMac !== "-" ? parsedMac : undefined,
      ukuranLayar: parsedUkuran && parsedUkuran !== "-" ? parsedUkuran : undefined,
      resolusi: parsedResolusi && parsedResolusi !== "-" ? parsedResolusi : undefined,
      jenisPanel: parsedPanel && parsedPanel !== "-" ? parsedPanel : undefined,
      portInput: splitList(parsedPortInput),
      kelengkapanKabel: splitList(parsedKabel),
      tipeRouter: katUpper === "RTR" && parsedTipeDevice && parsedTipeDevice !== "-" ? parsedTipeDevice : undefined,
      portLan: katUpper === "RTR" && parsedPortLan && parsedPortLan !== "-" ? parsedPortLan : undefined,
      portWan: katUpper === "RTR" && parsedPortWan && parsedPortWan !== "-" ? parsedPortWan : undefined,
      standarWifi: isNetwork && parsedWifi && parsedWifi !== "-" ? parsedWifi : undefined,
      frekuensiWifi: isNetwork ? splitList(parsedFreq) : undefined,
      ipAddress: katUpper === "RTR" && parsedIp && parsedIp !== "-" ? parsedIp : undefined,
      firmware: isNetwork && parsedFirmware && parsedFirmware !== "-" ? parsedFirmware : undefined,
      uplink: isNetwork && parsedUplink && parsedUplink !== "-" ? parsedUplink : undefined,
      tipeSwitch: katUpper === "SW" && parsedTipeDevice && parsedTipeDevice !== "-" ? parsedTipeDevice : undefined,
      jumlahPort: katUpper === "SW" && parsedPortLan && parsedPortLan !== "-" ? parsedPortLan : undefined,
      kecepatanPort: katUpper === "SW" && parsedSpeed && parsedSpeed !== "-" ? parsedSpeed : undefined,
      portSfp: katUpper === "SW" && parsedPortSfp && parsedPortSfp !== "-" ? parsedPortSfp : undefined,
      dukunganPoe: katUpper === "SW" && parsedPoe && parsedPoe !== "-" ? parsedPoe : undefined,
      ipManagement: katUpper === "SW" && parsedIp && parsedIp !== "-" ? parsedIp : undefined,
      posisiPemasangan: isNetwork && parsedPosisi && parsedPosisi !== "-" ? parsedPosisi : undefined,
      merekModel: getValue(["Merek / Model", "Merek", "merek", "Model", "model"]),
      prosesor: getValue(["Spesifikasi / Prosesor", "Prosesor", "prosesor", "PROSESOR", "Processor"]),
      ram: getValue(["RAM", "ram", "Ram"]),
      storage: getValue(["Storage", "storage", "Penyimpanan", "STORAGE"]),
      os: getValue(["Sistem Operasi / OS", "Sistem Operasi / Firmware", "Sistem Operasi", "os", "OS", "Operating System"]),
      keyboard: getValue(["Kelengkapan Keyboard", "Keyboard", "keyboard"]) || (isComputer ? "Standard USB" : "-"),
      mouse: getValue(["Kelengkapan Mouse", "Mouse", "mouse"]) || (isComputer ? "Standard USB" : "-"),
      bahanWarna: getValue(["Bahan / Warna", "Bahan", "Warna"]),
      tanggalPerolehan: getValue(["Tanggal Perolehan", "Tanggal", "Tgl Perolehan"]),
      hargaPerolehan: getValue(["Harga Perolehan", "Harga", "Harga Beli"]),
      penanggungJawab: getValue(["Penanggung Jawab", "PJ", "Penanggungjawab"]),
      monitor: getValue(["Monitor", "monitor", "MONITOR"]),
      casing: getValue(["Merek Casing", "casing", "Casing", "CASING"]),
      motherboard: parsedSn || getValue(["Motherboard", "Serial Number / Motherboard", "motherboard"]),
      kondisi: getValue(["Kondisi", "kondisi", "KONDISI", "Status", "status"]) || "Baik",
      lokasi: getValue(["Lokasi", "lokasi", "Ruangan", "ruangan"]) || (finalType === "NON_IT" ? "Ruang HR / GA" : `Lab ${jurusan}`),
      catatan: getValue(["Catatan", "catatan", "Keterangan", "keterangan"]),
    }

    items.push(item)
  })

  return items
}
