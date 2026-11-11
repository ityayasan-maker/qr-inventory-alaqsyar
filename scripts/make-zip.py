import os
import zipfile
import sys

out_dir = os.path.abspath(sys.argv[1])
zip_path = os.path.abspath(sys.argv[2])

if os.path.exists(zip_path):
    os.remove(zip_path)

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(out_dir):
        for f in files:
            full_path = os.path.join(root, f)
            rel_path = os.path.relpath(full_path, out_dir).replace('\\', '/')
            zf.write(full_path, rel_path)

print(f"ZIP created successfully with {len(zf.namelist())} files: {zip_path}")
