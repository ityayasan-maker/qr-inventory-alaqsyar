const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = __dirname;
const appApi = path.join(rootDir, 'app', 'api');
const appApiBackup = path.join(rootDir, 'app', '_api_temp_backup');
const nextConfigPath = path.join(rootDir, 'next.config.mjs');

const originalNextConfig = fs.readFileSync(nextConfigPath, 'utf8');

console.log('--- Memulai Persiapan Paket Hostinger ---');

let buildOk = false;

try {
  // 1. Pindahkan API folder sementara
  if (fs.existsSync(appApi)) {
    fs.renameSync(appApi, appApiBackup);
    console.log('✓ app/api dialihkan sementara untuk static export');
  }

  // 2. Terapkan config static export
  const exportConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
`;
  fs.writeFileSync(nextConfigPath, exportConfig, 'utf8');
  console.log('✓ next.config.mjs diset output: export');

  // 3. Jalankan next build
  console.log('✓ Menjalankan Next.js build...');
  execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
  buildOk = true;
} catch (err) {
  console.error('Build export gagal:', err);
} finally {
  // Kembalikan api dan next.config.mjs
  if (fs.existsSync(appApiBackup)) {
    fs.renameSync(appApiBackup, appApi);
    console.log('✓ app/api dikembalikan normal');
  }
  fs.writeFileSync(nextConfigPath, originalNextConfig, 'utf8');
  console.log('✓ next.config.mjs dikembalikan normal');
}

if (!buildOk) {
  console.error('Proses dibatalkan karena build gagal');
  process.exit(1);
}

const outDir = path.join(rootDir, 'out');
if (!fs.existsSync(outDir)) {
  console.error('Folder out/ tidak ditemukan!');
  process.exit(1);
}

// 4. Buat folder api/inventory dan api/rooms dengan PHP handlers
const apiInvDir = path.join(outDir, 'api', 'inventory');
const apiRoomsDir = path.join(outDir, 'api', 'rooms');

fs.mkdirSync(apiInvDir, { recursive: true });
fs.mkdirSync(apiRoomsDir, { recursive: true });

// Salin inventory.json
const sourceJson = path.join(rootDir, 'lib', 'inventory.json');
const targetJson = path.join(apiInvDir, 'inventory.json');
if (fs.existsSync(sourceJson)) {
  fs.copyFileSync(sourceJson, targetJson);
  console.log('✓ inventory.json disalin ke out/api/inventory/');
}

// PHP API Inventory Handler
const phpInventoryScript = `<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (\$_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Auto-restore .htaccess jika terlewat saat ekstraksi ZIP Hostinger
\$rootHtaccess = dirname(dirname(__DIR__)) . '/.htaccess';
if (!file_exists(\$rootHtaccess)) {
    \$autoHtaccess = "Options -Indexes\\nDirectoryIndex index.html index.php\\n<IfModule mod_rewrite.c>\\n  RewriteEngine On\\n  RewriteBase /\\n  RewriteRule ^api/inventory/?$ api/inventory/index.php [QSA,L]\\n  RewriteRule ^api/rooms/?$ api/rooms/index.php [QSA,L]\\n  RewriteCond %{REQUEST_FILENAME} -f\\n  RewriteRule ^ - [L]\\n  RewriteRule ^qr/?$ qr/index.html [L]\\n  RewriteRule ^a/([^/]+)/?$ /a/?kode=$1 [R=302,L,QSA]\\n  RewriteRule ^a/?$ a/index.html [L,QSA]\\n  RewriteRule ^ index.html [L]\\n</IfModule>\\n";
    @file_put_contents(\$rootHtaccess, \$autoHtaccess);
}

\$dataFile = __DIR__ . '/inventory.json';

if (!file_exists(\$dataFile)) {
    @file_put_contents(\$dataFile, json_encode([]));
}

function mergeRepairLogs(\$logsA, \$logsB) {
    \$map = [];
    foreach ([\$logsA, \$logsB] as \$list) {
        if (!is_array(\$list)) continue;
        foreach (\$list as \$log) {
            if (!is_array(\$log)) continue;
            \$key = isset(\$log['id']) && \$log['id'] !== ''
                ? \$log['id']
                : ((isset(\$log['tanggal']) ? \$log['tanggal'] : '') . '-' . (isset(\$log['keterangan']) ? \$log['keterangan'] : ''));
            if (!isset(\$map[\$key])) {
                \$map[\$key] = \$log;
            }
        }
    }
    \$res = array_values(\$map);
    usort(\$res, function(\$a, \$b) {
        \$tA = isset(\$a['tanggal']) ? \$a['tanggal'] : '';
        \$tB = isset(\$b['tanggal']) ? \$b['tanggal'] : '';
        if (\$tA !== \$tB) return strcmp(\$tB, \$tA);
        \$iA = isset(\$a['id']) ? \$a['id'] : '';
        \$iB = isset(\$b['id']) ? \$b['id'] : '';
        return strcmp(\$iB, \$iA);
    });
    return \$res;
}

function mergeInventoryItem(\$existing, \$incoming) {
    \$logsA = isset(\$existing['repairLogs']) ? \$existing['repairLogs'] : [];
    \$logsB = isset(\$incoming['repairLogs']) ? \$incoming['repairLogs'] : [];
    \$timeA = isset(\$existing['updatedAt']) ? (int)\$existing['updatedAt'] : 0;
    \$timeB = isset(\$incoming['updatedAt']) ? (int)\$incoming['updatedAt'] : 0;
    \$merged = (\$timeA > \$timeB) ? array_merge(\$incoming, \$existing) : array_merge(\$existing, \$incoming);
    \$merged['repairLogs'] = mergeRepairLogs(\$logsA, \$logsB);
    return \$merged;
}

function httpRequestJson(\$url, \$method = 'GET', \$bodyData = null) {
    if (function_exists('curl_init')) {
        \$ch = curl_init(\$url);
        curl_setopt(\$ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt(\$ch, CURLOPT_TIMEOUT, 20);
        curl_setopt(\$ch, CURLOPT_FOLLOWLOCATION, true);
        if (\$method === 'POST') {
            curl_setopt(\$ch, CURLOPT_POST, true);
            curl_setopt(\$ch, CURLOPT_POSTFIELDS, json_encode(\$bodyData));
            curl_setopt(\$ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        }
        \$resp = curl_exec(\$ch);
        \$code = curl_getinfo(\$ch, CURLINFO_HTTP_CODE);
        curl_close(\$ch);
        return ['ok' => (\$code >= 200 && \$code < 300), 'body' => \$resp];
    }
    \$opts = ['http' => ['method' => \$method, 'timeout' => 20, 'ignore_errors' => true]];
    if (\$method === 'POST') {
        \$opts['http']['header'] = "Content-Type: application/json\r\n";
        \$opts['http']['content'] = json_encode(\$bodyData);
    }
    \$ctx = stream_context_create(\$opts);
    \$resp = @file_get_contents(\$url, false, \$ctx);
    return ['ok' => (\$resp !== false), 'body' => \$resp];
}

\$method = \$_SERVER['REQUEST_METHOD'];

if (\$method === 'GET') {
    if (isset(\$_GET['action']) && \$_GET['action'] === 'sync') {
        \$vercelUrl = 'https://qr-aset-aqis.vercel.app/api/inventory';
        \$content = file_exists(\$dataFile) ? file_get_contents(\$dataFile) : '[]';
        \$localItems = json_decode(\$content, true);
        if (!is_array(\$localItems)) \$localItems = [];

        \$remoteRes = httpRequestJson(\$vercelUrl, 'GET');
        \$remoteItems = [];
        \$vercelFetched = false;
        if (\$remoteRes['ok'] && \$remoteRes['body']) {
            \$decoded = json_decode(\$remoteRes['body'], true);
            if (is_array(\$decoded)) {
                \$remoteItems = \$decoded;
                \$vercelFetched = true;
            }
        }

        \$map = [];
        foreach (\$localItems as \$it) {
            if (isset(\$it['kode'])) \$map[strtoupper(trim(\$it['kode']))] = \$it;
        }
        foreach (\$remoteItems as \$remIt) {
            if (isset(\$remIt['kode'])) {
                \$k = strtoupper(trim(\$remIt['kode']));
                \$map[\$k] = isset(\$map[\$k]) ? mergeInventoryItem(\$map[\$k], \$remIt) : \$remIt;
            }
        }
        \$merged = array_values(\$map);
        @file_put_contents(\$dataFile, json_encode(\$merged, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        \$pushRes = httpRequestJson(\$vercelUrl, 'POST', \$merged);
        echo json_encode([
            'success' => true,
            'syncedAt' => date('c'),
            'vercelFetched' => \$vercelFetched,
            'vercelPushed' => \$pushRes['ok'],
            'total' => count(\$merged)
        ]);
        exit;
    }

    \$content = file_exists(\$dataFile) ? file_get_contents(\$dataFile) : '[]';
    echo \$content ? \$content : '[]';
    exit;
}

if (\$method === 'POST' || \$method === 'PUT') {
    \$raw = file_get_contents('php://input');
    \$payload = json_decode(\$raw, true);

    if (!\$payload) {
        http_response_code(400);
        echo json_encode(['error' => 'Data tidak valid']);
        exit;
    }

    \$content = file_exists(\$dataFile) ? file_get_contents(\$dataFile) : '[]';
    \$items = json_decode(\$content, true);
    if (!is_array(\$items)) {
        \$items = [];
    }

    // Jika payload berupa array banyak barang (Batch Sync)
    if (isset(\$payload[0]) && is_array(\$payload[0])) {
        \$map = [];
        foreach (\$items as \$it) {
            if (isset(\$it['kode'])) {
                \$map[strtoupper(trim(\$it['kode']))] = \$it;
            }
        }
        foreach (\$payload as \$newIt) {
            if (isset(\$newIt['kode'])) {
                \$k = strtoupper(trim(\$newIt['kode']));
                if (isset(\$map[\$k])) {
                    \$map[\$k] = mergeInventoryItem(\$map[\$k], \$newIt);
                } else {
                    \$map[\$k] = \$newIt;
                }
            }
        }
        \$items = array_values(\$map);
        @file_put_contents(\$dataFile, json_encode(\$items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        echo json_encode(['success' => true, 'batch' => true, 'count' => count(\$payload), 'total' => count(\$items)]);
        exit;
    }

    // Single item
    \$newItem = \$payload;
    if (!isset(\$newItem['kode'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Kode aset wajib diisi']);
        exit;
    }

    \$idxFound = -1;
    \$targetKode = strtoupper(trim(\$newItem['kode']));
    foreach (\$items as \$idx => \$item) {
        if (isset(\$item['kode']) && strtoupper(trim(\$item['kode'])) === \$targetKode) {
            \$idxFound = \$idx;
            break;
        }
    }

    if (\$idxFound >= 0) {
        \$items[\$idxFound] = mergeInventoryItem(\$items[\$idxFound], \$newItem);
    } else {
        array_unshift(\$items, \$newItem);
    }

    @file_put_contents(\$dataFile, json_encode(\$items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo json_encode(['success' => true, 'item' => \$newItem]);
    exit;
}

if (\$method === 'DELETE') {
    \$kode = isset(\$_GET['kode']) ? trim(\$_GET['kode']) : '';
    if (!\$kode) {
        \$raw = file_get_contents('php://input');
        \$body = json_decode(\$raw, true);
        if (isset(\$body['kode'])) {
            \$kode = trim(\$body['kode']);
        }
    }

    if (!\$kode) {
        http_response_code(400);
        echo json_encode(['error' => 'Kode wajib disertakan']);
        exit;
    }

    \$content = file_exists(\$dataFile) ? file_get_contents(\$dataFile) : '[]';
    \$items = json_decode(\$content, true);
    if (!is_array(\$items)) {
        \$items = [];
    }

    \$targetKode = strtoupper(\$kode);
    \$newItems = array_values(array_filter(\$items, function(\$i) use (\$targetKode) {
        return !isset(\$i['kode']) || strtoupper(trim(\$i['kode'])) !== \$targetKode;
    }));

    @file_put_contents(\$dataFile, json_encode(\$newItems, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo json_encode(['success' => true, 'deleted' => \$kode]);
    exit;
}
?>`;

fs.writeFileSync(path.join(apiInvDir, 'index.php'), phpInventoryScript, 'utf8');
console.log('✓ PHP handler untuk /api/inventory dibuat');

// PHP API Rooms Handler
const phpRoomsScript = `<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (\$_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

\$dataFile = __DIR__ . '/rooms.json';

if (!file_exists(\$dataFile)) {
    \$defaultRooms = [
        "Lab TJKT",
        "Lab DKV",
        "Lab MPLB",
        "Lab AKL",
        "Lab PM",
        "Lab SMP",
        "Ruang Server",
        "Kantor Yayasan",
        "Ruang TU Yayasan",
        "Ruang Inventaris",
        "Ruang Keuangan",
        "Ruang PPDB",
        "Bisnis Center",
        "Gudang Utama",
        "Ruang Kelas SMP",
        "Ruang Kelas AKL",
        "Ruang Kelas PM",
        "Ruang Kepala Sekolah",
        "Ruang Guru"
    ];
    file_put_contents(\$dataFile, json_encode(\$defaultRooms, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

if (\$_SERVER['REQUEST_METHOD'] === 'GET') {
    echo file_get_contents(\$dataFile);
    exit;
}

if (\$_SERVER['REQUEST_METHOD'] === 'POST') {
    \$raw = file_get_contents('php://input');
    \$payload = json_decode(\$raw, true);

    if (isset(\$payload['rooms']) && is_array(\$payload['rooms'])) {
        file_put_contents(\$dataFile, json_encode(\$payload['rooms'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        echo json_encode(['success' => true]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['error' => 'Data ruangan tidak valid']);
    exit;
}
?>`;

fs.writeFileSync(path.join(apiRoomsDir, 'index.php'), phpRoomsScript, 'utf8');
console.log('✓ PHP handler untuk /api/rooms dibuat');

// 5. Buat .htaccess Apache / LiteSpeed untuk Hostinger
const htaccessContent = `Options -Indexes
DirectoryIndex index.html index.php

<IfModule mod_headers.c>
  # Cegah browser menyimpan cache file HTML agar update versi terbaru langsung aktif
  <FilesMatch "\\.(html|php)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </FilesMatch>

  # Cache asset statis Next.js dengan aman
  <FilesMatch "\\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # API routes redirection to index.php
  RewriteRule ^api/inventory/?$ api/inventory/index.php [QSA,L]
  RewriteRule ^api/rooms/?$ api/rooms/index.php [QSA,L]

  # Existing files and dirs (melayani static assets, images, /_next/, dsb.)
  RewriteCond %{REQUEST_FILENAME} -f
  RewriteRule ^ - [L]

  # Clean URL fallback untuk /qr
  RewriteRule ^qr/?$ qr/index.html [L]

  # Universal Asset Viewer untuk scan QR (mendukung SEMUA kode aset baik PC maupun Monitor baru/lama)
  # Redirect browser secara bersih ke /a/?kode=$1 agar Next.js menghidrasi route /a tanpa mismatch
  RewriteRule ^a/([^/]+)/?$ /a/?kode=$1 [R=302,L,QSA]
  RewriteRule ^a/?$ a/index.html [L,QSA]
  RewriteRule ^ index.html [L]
</IfModule>
`;

fs.writeFileSync(path.join(outDir, '.htaccess'), htaccessContent, 'utf8');
fs.writeFileSync(path.join(outDir, 'htaccess.txt'), htaccessContent, 'utf8');
console.log('✓ .htaccess & htaccess.txt Hostinger dibuat');

// 6. Buat file arsip ZIP untuk Hostinger dengan Python zipfile (flat format untuk ekstrak ke public_html/inventaris)
console.log('✓ Mempersiapkan arsip ZIP Hostinger...');
const zipName = 'inventaris.zip';
const zipPath = path.join(rootDir, zipName);
const downloadsZipPath = path.join('C:\\Users\\ariel\\Downloads', zipName);
const scratchZipPath = path.join(rootDir, '..', zipName);
const makeZipPy = path.join(rootDir, 'scripts', 'make-zip.py');

try {
  execSync(`python "${makeZipPy}" "${outDir}" "${zipPath}"`, { stdio: 'inherit' });
  console.log('✓ ZIP berhasil dibuat di: ' + zipPath);
  
  try {
    if (fs.existsSync(zipPath)) {
      fs.copyFileSync(zipPath, downloadsZipPath);
      fs.copyFileSync(zipPath, scratchZipPath);
      console.log('✓ ZIP disalin ke: ' + downloadsZipPath);
    }
  } catch (errCopy) {
    console.log('ℹ Salin ke Downloads memerlukan akses shell tersendiri.');
  }
} catch (e) {
  console.error('Gagal membuat ZIP otomatis:', e);
}

console.log('--- SELESAI! Paket Hostinger Siap Diupload ---');
