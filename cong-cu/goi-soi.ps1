# Goi bo soi tep Excel theo luat MISA (soi-misa-<ban>.exe) ma khong can dang ky gi voi Claude.
# Chay bang Windows PowerShell co san tren may:
#   powershell -NoProfile -ExecutionPolicy Bypass -File goi-soi.ps1 -Ban 2017 -Ra <tep ket qua.json>
#       -> ghi loi huong dan va danh sach cong cu kem tham so (doc cai nay truoc)
#   powershell -NoProfile -ExecutionPolicy Bypass -File goi-soi.ps1 -Ban 2017 -CongCu kiem_tep -ThamSo <tham so.json> -Ra <tep ket qua.json>
#       -> goi mot cong cu. Tep tham so la mot doi tuong JSON, bang ma UTF-8, vi du {"duong_dan":"D:\\...\\tep.xls","danh_muc":["D:\\...\\CONGTY"]}
# Tep ket qua la JSON, bang ma UTF-8. File lenh nay chi viet bang ky tu khong dau.
param(
  [Parameter(Mandatory)][string]$Ban,
  [string]$CongCu = 'mo-ta',
  [string]$ThamSo,
  [Parameter(Mandatory)][string]$Ra
)
$ErrorActionPreference = 'Stop'
$exe = Join-Path $PSScriptRoot ("soi-misa-" + $Ban + ".exe")
if (-not (Test-Path -LiteralPath $exe)) { throw ("Khong co bo soi cho ban MISA '" + $Ban + "' (thieu " + $exe + ")") }
if ($CongCu -notmatch '^[a-z_-]+$') { throw "Ten cong cu khong hop le" }
$u8 = New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.Web.Extensions
$js = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$js.MaxJsonLength = [int]::MaxValue; $js.RecursionLimit = 1000

$thamSoJson = '{}'
if ($ThamSo) {
  $thamSoJson = ([IO.File]::ReadAllText($ThamSo, $u8)).Trim() -replace "[`r`n]+", ' '
  $thuDoc = $js.DeserializeObject($thamSoJson)
  if ($thuDoc -isnot [System.Collections.IDictionary]) { throw "Tep tham so phai la mot doi tuong JSON" }
}
$dong = New-Object System.Collections.Generic.List[string]
$dong.Add('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}')
if ($CongCu -eq 'mo-ta') { $dong.Add('{"jsonrpc":"2.0","id":2,"method":"tools/list"}') }
else { $dong.Add('{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"' + $CongCu + '","arguments":' + $thamSoJson + '}}') }

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $exe; $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true
$psi.RedirectStandardInput = $true; $psi.RedirectStandardOutput = $true; $psi.StandardOutputEncoding = $u8
$p = [System.Diagnostics.Process]::Start($psi)
try {
  $b = $u8.GetBytes((($dong.ToArray()) -join "`n") + "`n")
  $p.StandardInput.BaseStream.Write($b, 0, $b.Length); $p.StandardInput.BaseStream.Flush(); $p.StandardInput.Close()
  $out = $p.StandardOutput.ReadToEnd()
  $p.WaitForExit()
} finally { if (-not $p.HasExited) { $p.Kill() } }

$mo = $null; $tl = $null
foreach ($l in ($out -split "`n")) {
  $l = $l.Trim(); if ($l -eq '') { continue }
  $o = $js.DeserializeObject($l)
  if ($o['id'] -eq 1) { $mo = $o['result'] }
  if ($o['id'] -eq 2) { $tl = $o }
}
if ($null -eq $tl) { throw "Bo soi khong tra loi" }
if ($tl.ContainsKey('error')) { throw ("Bo soi bao loi: " + $js.Serialize($tl['error'])) }

if ($CongCu -eq 'mo-ta') {
  $kq = @{ ban = $Ban; phien_ban = $mo['serverInfo']; huong_dan = $mo['instructions']; cong_cu = $tl['result']['tools'] }
  [IO.File]::WriteAllText($Ra, $js.Serialize($kq), $u8)
  "Da ghi mo ta bo soi ban " + $Ban + " vao: " + $Ra
  exit 0
}
$chu = [string]$tl['result']['content'][0]['text']
[IO.File]::WriteAllText($Ra, $chu, $u8)
if ($tl['result']['isError']) { "CONG CU BAO LOI, noi dung trong: " + $Ra; exit 1 }
"Da ghi ket qua vao: " + $Ra
try {
  $v = $js.DeserializeObject($chu)
  if ($v -is [System.Collections.IDictionary]) {
    foreach ($k in $v.Keys) {
      $x = $v[$k]
      if ($x -is [array]) { "  " + $k + ": " + $x.Length + " muc" }
      elseif ($x -is [bool] -or $x -is [int] -or $x -is [long]) { "  " + $k + ": " + $x }
    }
  }
} catch { }
