# May chu nho cho trang duyet cua skill ke-toan-misa.
# Chi mo cho chinh may nay (localhost). Khong can cai them gi: chay bang Windows PowerShell co san.
# File nay chi dung ky tu khong dau de Windows PowerShell 5.1 doc dung o moi may.
#
# Cach chay: bam dup file mo-trang-duyet.bat ben canh. Chay an, khong co cua so nao.
# Tu tat khi khong con trang nao mo (xem phan "tu tat" ben duoi).
# Loi khoi dong va loi nang ghi vao %TEMP%\trang-duyet-ke-toan.log, khong ghi noi dung chung tu.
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

# ---------- nhat ky va bao loi ----------

$TepNhatKy = Join-Path ([IO.Path]::GetTempPath()) 'trang-duyet-ke-toan.log'

function Ghi-NhatKy([string]$chu) {
    try {
        if ((Test-Path -LiteralPath $TepNhatKy) -and (Get-Item -LiteralPath $TepNhatKy).Length -gt 200KB) { Remove-Item -LiteralPath $TepNhatKy -Force }
        [IO.File]::AppendAllText($TepNhatKy, (Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + " [$PID] $chu`r`n", $Utf8)
    } catch { }
}

# Khong co cua so de xem loi, nen loi khong mo duoc phai hien thanh hop thong bao.
# $mau viet dang \uXXXX vi file nay chi duoc chua ky tu khong dau.
function Bao-Loi([string]$mau, [string]$chiTiet) {
    Ghi-NhatKy "KHONG MO DUOC: $chiTiet"
    if ($KhongMoTrinhDuyet) { return }
    try {
        Add-Type -AssemblyName System.Windows.Forms
        $chu = [regex]::Unescape($mau) + "`r`n`r`n" + [regex]::Unescape('Chi ti\u1ebft l\u1ed7i n\u1eb1m trong t\u1ec7p: ') + $TepNhatKy
        $chuNhan = New-Object System.Windows.Forms.Form
        $chuNhan.TopMost = $true
        $null = $chuNhan.Handle   # tao cua so chu that, de hop thong bao nam tren cung
        $null = [System.Windows.Forms.MessageBox]::Show($chuNhan, $chu, [regex]::Unescape('Trang duy\u1ec7t k\u1ebf to\u00e1n'), 'OK', 'Error')
        $chuNhan.Dispose()
    } catch { Ghi-NhatKy ('Khong hien duoc hop thong bao: ' + $_.Exception.Message) }
}

trap {
    Bao-Loi 'Kh\u00f4ng m\u1edf \u0111\u01b0\u1ee3c trang duy\u1ec7t v\u00ec g\u1eb7p l\u1ed7i. H\u00e3y b\u1ea5m \u0111\u00fap l\u1ea1i l\u1ea7n n\u1eefa. N\u1ebfu v\u1eabn b\u1ecb, nh\u1edd Claude xem gi\u00fap.' ($_.Exception.GetType().Name + ': ' + $_.Exception.Message + ' ' + $_.InvocationInfo.PositionMessage)
    exit 1
}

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
    '.ico'  = 'image/x-icon'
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

    # trang bao con mo, va bao vua dong
    if ($duongUrl -eq '/api/nhip' -or $duongUrl -eq '/api/dong-trang') {
        if ($pt -ne 'POST') { Gui-Loi $ctx 405 'Khong ho tro'; return }
        $id = [string](Doc-ThamSo $req)['id']
        if ($id -notmatch '^[A-Za-z0-9\-]{8,64}$') { Gui-Loi $ctx 400 'Ma trang khong hop le'; return }
        if ($duongUrl -eq '/api/nhip') { Nhan-Nhip $id } else { Nhan-DongTrang $id }
        Gui-Json $ctx 200 '{"xong":true}'
        return
    }

    if ($duongUrl -eq '/api/ping') {
        # nguoi dung vua bam dup lan nua: trinh duyet co the mat mot luc moi mo len
        if ((Doc-ThamSo $req)['mo'] -eq '1') { $script:HanMo = $script:DongHo + $CHO_MO }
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

# ---------- tu tat ----------
# Moi trang dang mo gui nhip ve deu dan, va bao ngay khi dong. Khong con trang nao thi tat.
# Trinh duyet bop hen gio cua tab nam nen con khoang mot lan moi phut, nen cho nhip phai dai hon han.

$CHO_MO = 180      # giay: vua khoi dong, cho trang dau tien ket noi
$CHO_NHIP = 300    # giay: trang im lang lau hon muc nay thi coi nhu trinh duyet da chet
$CHO_DONG = 12     # giay: trang cuoi vua dong, cho phong khi la bam tai lai

# Dong ho chi chay khi may thuc: quang may ngu khong tinh la mat nhip.
$DongHo = 0.0
$KimDongHo = [Diagnostics.Stopwatch]::StartNew()
$LanTruoc = 0.0
$DangMo = @{}      # ma trang -> luc nhan nhip gan nhat
$DaDong = @{}      # ma trang da bao dong: nhip den tre khong lam no song lai
$HanMo = [double]$CHO_MO
$HanDong = 0.0

function Chay-DongHo {
    $nay = $script:KimDongHo.Elapsed.TotalSeconds
    $qua = $nay - $script:LanTruoc
    $script:LanTruoc = $nay
    if ($qua -gt 30) {
        # may vua ngu day: cho moi trang gui nhip lai tu dau
        foreach ($k in @($script:DangMo.Keys)) { $script:DangMo[$k] = $script:DongHo }
        return
    }
    $script:DongHo += $qua
}

function Nhan-Nhip([string]$id) {
    if ($script:DaDong.ContainsKey($id)) { return }
    if (-not $script:DangMo.ContainsKey($id)) { $script:HanMo = 0.0 }
    $script:DangMo[$id] = $script:DongHo
}

function Nhan-DongTrang([string]$id) {
    $script:DaDong[$id] = $true
    $script:DangMo.Remove($id)
    $script:HanDong = $script:DongHo + $CHO_DONG
}

function Nen-Tat {
    foreach ($k in @($script:DangMo.Keys)) {
        if ($script:DongHo - $script:DangMo[$k] -gt $CHO_NHIP) { $script:DangMo.Remove($k) }
    }
    return ($script:DangMo.Count -eq 0 -and $script:DongHo -gt $script:HanMo -and $script:DongHo -gt $script:HanDong)
}

# ---------- khoi dong ----------

function Da-Chay([int]$cong) {
    try {
        $r = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:$cong/api/ping?mo=1" -TimeoutSec 3
        return ($r.Content -like "*$TenUngDung*")
    } catch { return $false }
}

$listener = $null
$CongThat = 0
$loiCuoi = ''
for ($c = $Cong; $c -lt $Cong + 10; $c++) {
    try {
        $l = New-Object System.Net.HttpListener
        $l.Prefixes.Add("http://localhost:$c/")
        $l.Start()
        $listener = $l
        $CongThat = $c
        break
    } catch {
        $loiCuoi = $_.Exception.Message
    }
    # cong dang co nguoi dung: neu la chinh trang duyet thi chi mo lai trinh duyet
    if (Da-Chay $c) {
        Write-Host "Trang duyet dang chay san o http://localhost:$c/"
        if (-not $KhongMoTrinhDuyet) { Start-Process "http://localhost:$c/" }
        exit 0
    }
}
if (-not $listener) {
    Write-Host 'Khong mo duoc cong nao tu' $Cong 'den' ($Cong + 9) '.'
    Bao-Loi 'Kh\u00f4ng m\u1edf \u0111\u01b0\u1ee3c trang duy\u1ec7t: m\u00e1y \u0111ang b\u1eadn qu\u00e1 nhi\u1ec1u ch\u01b0\u01a1ng tr\u00ecnh. H\u00e3y t\u1eaft b\u1edbt ho\u1eb7c kh\u1edfi \u0111\u1ed9ng l\u1ea1i m\u00e1y r\u1ed3i b\u1ea5m \u0111\u00fap l\u1ea1i.' "het cong tu $Cong den $($Cong + 9): $loiCuoi"
    exit 1
}

Write-Host "Trang duyet: http://localhost:$CongThat/"
if (-not $Goc) { Ghi-NhatKy 'Chua co thu muc du lieu, trang se chi nguoi dung cach cai dat.' }

try {
    if (-not $KhongMoTrinhDuyet) { Start-Process "http://localhost:$CongThat/" }
    # Mot luong duy nhat: chi xet tat trong luc ngoi cho, nen khong bao gio tat khi dang ghi do mot tep.
    while ($listener.IsListening) {
        $viec = $listener.GetContextAsync()
        $tat = $false
        while (-not $viec.Wait(300)) {
            Chay-DongHo
            if (Nen-Tat) { $tat = $true; break }
        }
        if ($tat) { break }
        Chay-DongHo
        $ctx = $viec.Result
        try {
            Xu-Ly $ctx
        } catch {
            # chi ghi loai loi va viec dang lam, khong ghi ten tep hay noi dung
            Ghi-NhatKy ('Loi khi xu ly ' + $ctx.Request.HttpMethod + ' ' + $ctx.Request.Url.AbsolutePath + ': ' + $_.Exception.GetType().Name + ' dong ' + $_.InvocationInfo.ScriptLineNumber)
            try { Gui-Loi $ctx 500 $_.Exception.Message } catch { }
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
