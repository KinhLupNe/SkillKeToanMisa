# May chu nho cho trang duyet cua skill ke-toan-misa.
# Chi mo cho chinh may nay (localhost). Khong can cai them gi: chay bang Windows PowerShell co san.
# File nay chi dung ky tu khong dau de Windows PowerShell 5.1 doc dung o moi may.
#
# Cach chay: bam dup file mo-trang-duyet.bat ben canh.
# Tham so:
#   -DuLieu <duong dan>     thu muc du lieu (mac dinh: lay tu chung/cau-hinh.md cua skill)
#   -Cong <so>              cong bat dau thu (mac dinh 8765)
#   -KhongMoTrinhDuyet      khong tu mo trinh duyet

param(
    [string]$DuLieu = '',
    [int]$Cong = 8765,
    [switch]$KhongMoTrinhDuyet
)

$ErrorActionPreference = 'Stop'
$WebDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SkillDir = Split-Path -Parent $WebDir
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$TenUngDung = 'ke-toan-misa-duyet'

# ---------- tim thu muc du lieu ----------

function Tim-ThuMucDuLieu {
    if ($DuLieu) { return $DuLieu }
    $cauHinh = Join-Path $SkillDir 'chung\cau-hinh.md'
    if (Test-Path -LiteralPath $cauHinh) {
        foreach ($dong in [IO.File]::ReadAllLines($cauHinh, $Utf8)) {
            # dong co dang: "- Thu muc du lieu: <duong dan>" (co dau trong file that)
            if ($dong -match '^\s*-\s*Th\S+\s+m\S+c\s+d\S+\s+li\S+u\s*:\s*(.+?)\s*$') {
                return $Matches[1].Trim('`', '"', "'", ' ')
            }
        }
    }
    return ''
}

$Goc = Tim-ThuMucDuLieu
if ($Goc -and (Test-Path -LiteralPath $Goc)) {
    $Goc = (Resolve-Path -LiteralPath $Goc).Path.TrimEnd('\')
} else {
    $Goc = ''
}

# ---------- tien ich ----------

function Json-Chuoi([string]$s) {
    if ($null -eq $s) { return 'null' }
    return (ConvertTo-Json -InputObject $s -Compress)
}

function Ten-AnToan([string]$s) {
    # ten thu muc / ma: chi chu, so, gach, cham, khoang trang; khong co '..'
    if ([string]::IsNullOrWhiteSpace($s)) { return $false }
    if ($s.Contains('..')) { return $false }
    return ($s -match '^[\p{L}\p{N}][\p{L}\p{N} _.\-]{0,99}$')
}

function Ten-Tep-AnToan([string]$s) {
    if ([string]::IsNullOrWhiteSpace($s)) { return $false }
    if ($s -eq '.' -or $s.Contains('..')) { return $false }
    return ($s.IndexOfAny([char[]]'\/:*?"<>|') -lt 0)
}

function Trong-Goc([string]$duong) {
    $day = [IO.Path]::GetFullPath($duong)
    return $day.StartsWith($Goc + '\', [StringComparison]::OrdinalIgnoreCase)
}

function Doc-ThamSo($req) {
    $kq = @{}
    $raw = $req.RawUrl
    $i = $raw.IndexOf('?')
    if ($i -lt 0) { return $kq }
    foreach ($cap in $raw.Substring($i + 1).Split('&')) {
        if (-not $cap) { continue }
        $j = $cap.IndexOf('=')
        if ($j -lt 0) { $k = $cap; $v = '' } else { $k = $cap.Substring(0, $j); $v = $cap.Substring($j + 1) }
        $kq[[Uri]::UnescapeDataString($k)] = [Uri]::UnescapeDataString($v.Replace('+', ' '))
    }
    return $kq
}

function Doc-Than($req) {
    $doc = New-Object IO.StreamReader($req.InputStream, $Utf8)
    try { return $doc.ReadToEnd() } finally { $doc.Dispose() }
}

function Gui-Bytes($ctx, [int]$ma, [byte[]]$du, [string]$kieu) {
    $res = $ctx.Response
    $res.StatusCode = $ma
    $res.ContentType = $kieu
    $res.Headers['Cache-Control'] = 'no-store'
    $res.Headers['X-Content-Type-Options'] = 'nosniff'
    $res.ContentLength64 = $du.Length
    $res.OutputStream.Write($du, 0, $du.Length)
    $res.OutputStream.Close()
}

function Gui-Json($ctx, [int]$ma, [string]$json) {
    Gui-Bytes $ctx $ma ($Utf8.GetBytes($json)) 'application/json; charset=utf-8'
}

function Gui-Loi($ctx, [int]$ma, [string]$loi) {
    Gui-Json $ctx $ma ('{"loi":' + (Json-Chuoi $loi) + '}')
}

function Ghi-Tep([string]$duong, [string]$noiDung) {
    $thuMuc = Split-Path -Parent $duong
    if (-not (Test-Path -LiteralPath $thuMuc)) { New-Item -ItemType Directory -Force -Path $thuMuc | Out-Null }
    $tam = $duong + '.tam'
    [IO.File]::WriteAllText($tam, $noiDung, $Utf8)
    if (Test-Path -LiteralPath $duong) { Remove-Item -LiteralPath $duong -Force }
    Move-Item -LiteralPath $tam -Destination $duong
}

function Ban-Cua([string]$duong) {
    if (Test-Path -LiteralPath $duong) { return (Get-Item -LiteralPath $duong).LastWriteTimeUtc.Ticks.ToString() }
    return ''
}

function La-Json([string]$s) {
    try { $null = ConvertFrom-Json -InputObject $s; return $true } catch { return $false }
}

function Duong-CongTy($ts) {
    $ct = $ts['ct']
    if (-not (Ten-AnToan $ct)) { throw 'Ma cong ty khong hop le' }
    $d = Join-Path $Goc $ct
    if (-not (Trong-Goc $d)) { throw 'Duong dan ngoai thu muc du lieu' }
    return $d
}

function Duong-Ky($ts) {
    $ky = $ts['ky']
    if ($ky -notmatch '^\d{4}-\d{2}$') { throw 'Ky khong hop le (can dang nam-thang, vi du 2026-11)' }
    return (Join-Path (Duong-CongTy $ts) $ky)
}

function Duong-ChungTu($ts) {
    $ma = $ts['ma']
    if (-not (Ten-AnToan $ma)) { throw 'Ma chung tu khong hop le' }
    return (Join-Path (Join-Path (Duong-Ky $ts) 'chung-tu') ($ma + '.json'))
}

$KieuTep = @{
    '.html' = 'text/html; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.txt'  = 'text/plain; charset=utf-8'
    '.pdf'  = 'application/pdf'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.gif'  = 'image/gif'
    '.webp' = 'image/webp'
    '.svg'  = 'image/svg+xml'
}

# ---------- xu ly tung yeu cau ----------

function Xu-Ly($ctx) {
    $req = $ctx.Request
    $duongUrl = $req.Url.AbsolutePath
    $pt = $req.HttpMethod
    $chuNha = "localhost:$CongThat"
    $chuNha2 = "127.0.0.1:$CongThat"

    # chi nhan yeu cau gui toi dung dia chi cua may nay
    $hostGui = $req.Headers['Host']
    if ($hostGui -ne $chuNha -and $hostGui -ne $chuNha2) { Gui-Loi $ctx 403 'Sai dia chi'; return }
    $nguon = $req.Headers['Origin']
    if ($nguon -and $nguon -ne "http://$chuNha" -and $nguon -ne "http://$chuNha2") { Gui-Loi $ctx 403 'Sai nguon'; return }
    if ($pt -ne 'GET' -and $req.Headers['X-Ke-Toan'] -ne '1') { Gui-Loi $ctx 403 'Thieu dau nhan dien'; return }

    if ($duongUrl -eq '/api/ping') {
        Gui-Json $ctx 200 ('{"ung_dung":"' + $TenUngDung + '"}')
        return
    }

    if ($duongUrl.StartsWith('/api/')) {
        if (-not $Goc) { Gui-Loi $ctx 409 'chua-co-thu-muc-du-lieu'; return }
        $ts = Doc-ThamSo $req
        Xu-Ly-Api $ctx $pt $duongUrl $ts
        return
    }

    # tep tinh cua trang duyet
    if ($pt -ne 'GET') { Gui-Loi $ctx 405 'Khong ho tro'; return }
    $tuongDoi = [Uri]::UnescapeDataString($duongUrl.TrimStart('/'))
    if ($tuongDoi -eq '') { $tuongDoi = 'index.html' }
    $tep = [IO.Path]::GetFullPath((Join-Path $WebDir ($tuongDoi -replace '/', '\')))
    $duoi = [IO.Path]::GetExtension($tep).ToLowerInvariant()
    if (-not $tep.StartsWith($WebDir + '\', [StringComparison]::OrdinalIgnoreCase) -or
        -not $KieuTep.ContainsKey($duoi) -or $duoi -eq '.pdf' -or
        -not (Test-Path -LiteralPath $tep -PathType Leaf)) {
        Gui-Loi $ctx 404 'Khong tim thay'
        return
    }
    Gui-Bytes $ctx 200 ([IO.File]::ReadAllBytes($tep)) $KieuTep[$duoi]
}

function Xu-Ly-Api($ctx, [string]$pt, [string]$duongUrl, $ts) {
    switch ("$pt $duongUrl") {

        'GET /api/cay' {
            $dsCt = New-Object System.Collections.ArrayList
            foreach ($d in (Get-ChildItem -LiteralPath $Goc -Directory | Sort-Object Name)) {
                if ($d.Name.StartsWith('_') -or $d.Name.StartsWith('.')) { continue }
                $dsKy = @(Get-ChildItem -LiteralPath $d.FullName -Directory | Where-Object { $_.Name -match '^\d{4}-\d{2}$' } | Sort-Object Name -Descending | ForEach-Object { Json-Chuoi $_.Name })
                $null = $dsCt.Add('{"ma":' + (Json-Chuoi $d.Name) + ',"ky":[' + ($dsKy -join ',') + ']}')
            }
            Gui-Json $ctx 200 ('{"du_lieu":' + (Json-Chuoi $Goc) + ',"cong_ty":[' + ($dsCt -join ',') + ']}')
        }

        'GET /api/ky' {
            $thuMucKy = Duong-Ky $ts
            if (-not (Test-Path -LiteralPath $thuMucKy)) { Gui-Loi $ctx 404 'Khong co ky nay'; return }
            $tt = 'null'
            $tepTt = Join-Path $thuMucKy 'trang-thai.json'
            if (Test-Path -LiteralPath $tepTt) {
                $raw = [IO.File]::ReadAllText($tepTt, $Utf8)
                if (La-Json $raw) { $tt = $raw }
            }
            $ds = New-Object System.Collections.ArrayList
            $loi = New-Object System.Collections.ArrayList
            $thuMucCt = Join-Path $thuMucKy 'chung-tu'
            if (Test-Path -LiteralPath $thuMucCt) {
                foreach ($f in (Get-ChildItem -LiteralPath $thuMucCt -Filter '*.json' -File | Sort-Object Name)) {
                    $raw = [IO.File]::ReadAllText($f.FullName, $Utf8)
                    if (La-Json $raw) {
                        $null = $ds.Add('{"ban":"' + $f.LastWriteTimeUtc.Ticks + '","du_lieu":' + $raw + '}')
                    } else {
                        $null = $loi.Add((Json-Chuoi $f.Name))
                    }
                }
            }
            Gui-Json $ctx 200 ('{"trang_thai":' + $tt + ',"chung_tu":[' + ($ds -join ',') + '],"tep_hong":[' + ($loi -join ',') + ']}')
        }

        'PUT /api/chung-tu' {
            $tep = Duong-ChungTu $ts
            $than = Doc-Than $ctx.Request
            if (-not (La-Json $than)) { Gui-Loi $ctx 400 'Noi dung khong phai JSON'; return }
            $banHienTai = Ban-Cua $tep
            if ($ts['ban'] -and $banHienTai -and $ts['ban'] -ne $banHienTai) {
                Gui-Loi $ctx 409 'da-thay-doi'
                return
            }
            Ghi-Tep $tep $than
            Gui-Json $ctx 200 ('{"ban":"' + (Ban-Cua $tep) + '"}')
        }

        'DELETE /api/chung-tu' {
            $tep = Duong-ChungTu $ts
            if (-not (Test-Path -LiteralPath $tep)) { Gui-Loi $ctx 404 'Khong co chung tu nay'; return }
            $thuMucKy = Duong-Ky $ts
            $daBo = Join-Path $thuMucKy 'da-bo'
            New-Item -ItemType Directory -Force -Path $daBo | Out-Null
            $banGhi = ConvertFrom-Json -InputObject ([IO.File]::ReadAllText($tep, $Utf8))
            $dau = (Get-Date).ToString('yyyyMMdd-HHmmss')
            if ($banGhi.tep_goc) {
                $phan = ([string]$banGhi.tep_goc) -split '/'
                $hopLe = $true
                foreach ($p in $phan) { if (-not (Ten-Tep-AnToan $p)) { $hopLe = $false } }
                if ($hopLe) {
                    $tepGoc = Join-Path $thuMucKy (($phan -join '\'))
                    if ((Trong-Goc $tepGoc) -and (Test-Path -LiteralPath $tepGoc -PathType Leaf)) {
                        Move-Item -LiteralPath $tepGoc -Destination (Join-Path $daBo ($dau + ' ' + (Split-Path -Leaf $tepGoc)))
                    }
                }
            }
            Move-Item -LiteralPath $tep -Destination (Join-Path $daBo ($dau + ' ' + (Split-Path -Leaf $tep)))
            Gui-Json $ctx 200 '{"xong":true}'
        }

        'PUT /api/trang-thai' {
            $than = Doc-Than $ctx.Request
            if (-not (La-Json $than)) { Gui-Loi $ctx 400 'Noi dung khong phai JSON'; return }
            Ghi-Tep (Join-Path (Duong-Ky $ts) 'trang-thai.json') $than
            Gui-Json $ctx 200 '{"xong":true}'
        }

        'POST /api/nhat-ky' {
            $than = (Doc-Than $ctx.Request).Trim()
            $tep = Join-Path (Duong-Ky $ts) 'nhat-ky.jsonl'
            foreach ($dong in ($than -split "`n")) {
                $dong = $dong.Trim()
                if (-not $dong) { continue }
                if (-not (La-Json $dong)) { Gui-Loi $ctx 400 'Dong nhat ky khong phai JSON'; return }
                [IO.File]::AppendAllText($tep, $dong + "`n", $Utf8)
            }
            Gui-Json $ctx 200 '{"xong":true}'
        }

        'GET /api/khung' {
            $mau = $ts['mau']
            if (-not (Ten-AnToan $mau)) { Gui-Loi $ctx 400 'Ten khung khong hop le'; return }
            $tep = Join-Path (Join-Path (Duong-CongTy $ts) 'khung-o') ($mau + '.json')
            if (Test-Path -LiteralPath $tep) {
                $raw = [IO.File]::ReadAllText($tep, $Utf8)
                if (La-Json $raw) { Gui-Json $ctx 200 $raw; return }
            }
            Gui-Json $ctx 200 'null'
        }

        'PUT /api/khung' {
            $mau = $ts['mau']
            if (-not (Ten-AnToan $mau)) { Gui-Loi $ctx 400 'Ten khung khong hop le'; return }
            $than = Doc-Than $ctx.Request
            if (-not (La-Json $than)) { Gui-Loi $ctx 400 'Noi dung khong phai JSON'; return }
            Ghi-Tep (Join-Path (Join-Path (Duong-CongTy $ts) 'khung-o') ($mau + '.json')) $than
            Gui-Json $ctx 200 '{"xong":true}'
        }

        'GET /api/tep' {
            $thuMucKy = Duong-Ky $ts
            $phan = ([string]$ts['tep']) -split '/'
            foreach ($p in $phan) { if (-not (Ten-Tep-AnToan $p)) { Gui-Loi $ctx 400 'Ten tep khong hop le'; return } }
            $tep = Join-Path $thuMucKy ($phan -join '\')
            $duoi = [IO.Path]::GetExtension($tep).ToLowerInvariant()
            if (-not (Trong-Goc $tep) -or -not $KieuTep.ContainsKey($duoi) -or -not (Test-Path -LiteralPath $tep -PathType Leaf)) {
                Gui-Loi $ctx 404 'Khong tim thay tep'
                return
            }
            Gui-Bytes $ctx 200 ([IO.File]::ReadAllBytes($tep)) $KieuTep[$duoi]
        }

        'DELETE /api/cong-ty' {
            $d = Duong-CongTy $ts
            if (-not (Test-Path -LiteralPath $d)) { Gui-Loi $ctx 404 'Khong co cong ty nay'; return }
            Remove-Item -LiteralPath $d -Recurse -Force
            Gui-Json $ctx 200 '{"xong":true}'
        }

        'DELETE /api/ky' {
            $d = Duong-Ky $ts
            if (-not (Test-Path -LiteralPath $d)) { Gui-Loi $ctx 404 'Khong co ky nay'; return }
            Remove-Item -LiteralPath $d -Recurse -Force
            Gui-Json $ctx 200 '{"xong":true}'
        }

        default { Gui-Loi $ctx 404 'Khong co chuc nang nay' }
    }
}

# ---------- khoi dong ----------

function Da-Chay([int]$cong) {
    try {
        $r = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:$cong/api/ping" -TimeoutSec 2
        return ($r.Content -like "*$TenUngDung*")
    } catch { return $false }
}

$listener = $null
$CongThat = 0
for ($c = $Cong; $c -lt $Cong + 10; $c++) {
    if (Da-Chay $c) {
        Write-Host "Trang duyet dang chay san o http://localhost:$c/"
        if (-not $KhongMoTrinhDuyet) { Start-Process "http://localhost:$c/" }
        exit 0
    }
    try {
        $l = New-Object System.Net.HttpListener
        $l.Prefixes.Add("http://localhost:$c/")
        $l.Start()
        $listener = $l
        $CongThat = $c
        break
    } catch {
        continue
    }
}
if (-not $listener) {
    Write-Host 'Khong mo duoc cong nao tu' $Cong 'den' ($Cong + 9) '. Hay dong bot chuong trinh dang chay roi thu lai.'
    exit 1
}

Write-Host ''
Write-Host '  TRANG DUYET KE TOAN'
Write-Host "  Dia chi  : http://localhost:$CongThat/"
if ($Goc) { Write-Host "  Du lieu  : $Goc" } else { Write-Host '  Du lieu  : CHUA CO. Hay de Claude cai dat skill truoc (lan dau dung).' }
Write-Host '  De tat   : dong cua so nay.'
Write-Host ''

if (-not $KhongMoTrinhDuyet) { Start-Process "http://localhost:$CongThat/" }

try {
    while ($listener.IsListening) {
        $viec = $listener.GetContextAsync()
        while (-not $viec.Wait(300)) { }
        $ctx = $viec.Result
        try {
            Xu-Ly $ctx
        } catch {
            try { Gui-Loi $ctx 500 $_.Exception.Message } catch { }
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
