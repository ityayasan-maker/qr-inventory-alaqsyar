import json
import os
import re

base_path = "C:/Users/ariel/.gemini/antigravity/scratch/qr-inventory-alaqsyar"
json_path = os.path.join(base_path, "lib", "inventory.json")

with open(json_path, "r", encoding="utf-8") as f:
    items = json.load(f)

existing_kodes = {i["kode"].upper(): i for i in items if "kode" in i}
new_monitors = []

jurusan_configs = [
    ("TJKT", "Lab TJKT", 36),
    ("DKV", "LAB DKV", 28),
    ("AKL", "Lab AKL", 28),
    ("MPLB", "Lab MPLB", 36),
    ("PM", "Lab PM", 35),
    ("SMP", "Lab SMP", 31),
    ("YYS", "Ruang Server", 14),
]

for jur, default_lokasi, count in jurusan_configs:
    for idx in range(1, count + 1):
        num_str = f"{idx:03d}"
        mon_kode = f"{jur}-MON-{num_str}-26"
        pc_kode = f"{jur}-PC-{num_str}-26"
        
        if mon_kode.upper() not in existing_kodes:
            # Cari apakah PC pasangannya ada
            pc_item = existing_kodes.get(pc_kode.upper())
            lokasi = pc_item.get("lokasi", default_lokasi) if pc_item else default_lokasi
            jurusan_name = pc_item.get("jurusan", jur) if pc_item else jur
            mon_name = pc_item.get("monitor", "Monitor LED 19\"") if pc_item else "Monitor LED 19\""
            kondisi = pc_item.get("kondisi", "Baik") if pc_item else "Baik"
            
            mon_entry = {
                "type": "IT",
                "kategori": "MON",
                "jurusan": jurusan_name,
                "kode": mon_kode,
                "namaPc": mon_name,
                "noPc": pc_kode if pc_item else "",
                "ukuranLayar": "19 inci",
                "resolusi": "1366x768",
                "jenisPanel": "LED",
                "portInput": ["VGA", "HDMI"],
                "kondisi": kondisi,
                "lokasi": lokasi,
                "catatan": f"Satu paket resmi dengan PC {pc_kode}" if pc_item else "Monitor Cadangan / Stok",
                "tahunPerolehan": "2024",
                "sumberDana": "BOS (Bantuan Operasional Sekolah)",
                "repairLogs": []
            }
            new_monitors.append(mon_entry)
            existing_kodes[mon_kode.upper()] = mon_entry

print(f"Generated {len(new_monitors)} monitor records.")
all_items = items + new_monitors
print(f"Total inventory items will be: {len(all_items)}")

with open(json_path, "w", encoding="utf-8") as f:
    json.dump(all_items, f, indent=2, ensure_ascii=False)

print("Saved to lib/inventory.json successfully!")
