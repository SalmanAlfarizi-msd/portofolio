# Membuang chunk metadata (C2PA/XMP/EXIF) dari semua file .webp di folder public.
# Gambar tetap tampil sama; hanya metadata yang dibuang.
$ErrorActionPreference = "Stop"
$root = Join-Path $PSScriptRoot "..\public"
$buang = @("C2PA", "XMP ", "EXIF")
$jumlah = 0
Get-ChildItem -Path $root -Recurse -Filter *.webp | ForEach-Object {
  $b = [System.IO.File]::ReadAllBytes($_.FullName)
  if ($b.Length -lt 12 -or [Text.Encoding]::ASCII.GetString($b, 0, 4) -ne "RIFF") { return }
  $out = New-Object System.Collections.Generic.List[byte]
  $out.AddRange([byte[]]$b[0..11])
  $i = 12; $ubah = $false
  while ($i + 8 -le $b.Length) {
    $id = [Text.Encoding]::ASCII.GetString($b, $i, 4)
    $size = [BitConverter]::ToUInt32($b, $i + 4)
    $len = 8 + $size + ($size % 2)
    if ($i + $len -gt $b.Length) { $len = $b.Length - $i }
    if ($buang -contains $id) { $ubah = $true }
    else { $out.AddRange([byte[]]$b[$i..($i + $len - 1)]) }
    $i += $len
  }
  if ($ubah) {
    $arr = $out.ToArray()
    # Matikan flag EXIF/XMP di VP8X kalau ada
    if ([Text.Encoding]::ASCII.GetString($arr, 12, 4) -eq "VP8X") { $arr[20] = $arr[20] -band 0xF3 }
    $riff = [BitConverter]::GetBytes([uint32]($arr.Length - 8))
    [Array]::Copy($riff, 0, $arr, 4, 4)
    [System.IO.File]::WriteAllBytes($_.FullName, $arr)
    $jumlah++
  }
}
Write-Output "Metadata dibersihkan dari $jumlah gambar."
