<#
  Get finished reels ready for the website.

  Run it from the site folder:
    powershell -ExecutionPolicy Bypass -File tools\prepare-reels.ps1 -In "D:\Finished reels"

  For each video in -In, it writes two files into assets\reels:
    <name>.mp4   H.264 and AAC, longest side 1280 px, at most 30 fps, metadata removed,
                 with fast start so it begins playing before it has fully downloaded
    <name>.jpg   a poster frame, shown until the video loads
  Then it prints the lines to paste into js\content.js.

  Needs ffmpeg. To install it:  winget install Gyan.FFmpeg  (then open a new terminal)
#>
param(
  [Parameter(Mandatory = $true)][string]$In,
  [string]$Out = '',        # default: assets\reels next to this script's folder
  [int]$MaxSide = 1280,     # 1280 covers phones and the popup player; use 1920 for long-form
  [int]$Crf = 24,           # lower = better quality and bigger files (20 to 28 is sensible)
  [double]$PosterAt = 1.0,  # seconds into the video for the poster frame
  [switch]$Force            # redo videos that were already converted
)
$ErrorActionPreference = 'Stop'
# Windows PowerShell 5.1 leaves $PSScriptRoot empty inside param defaults, so resolve it here.
if (-not $Out) { $Out = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..\assets\reels' }

foreach ($tool in 'ffmpeg', 'ffprobe') {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
    throw "$tool was not found. Install it with: winget install Gyan.FFmpeg, then open a new terminal."
  }
}
if (-not (Test-Path -LiteralPath $In -PathType Container)) { throw "Folder not found: $In" }
New-Item -ItemType Directory -Force -Path $Out | Out-Null
$Out = (Resolve-Path -LiteralPath $Out).Path

$exts = '.mp4', '.mov', '.m4v', '.mkv', '.webm', '.avi'
$files = @(Get-ChildItem -LiteralPath $In -File | Where-Object { $exts -contains $_.Extension.ToLower() } | Sort-Object Name)
if ($files.Count -eq 0) { throw "No videos found in $In (looked for $($exts -join ', '))" }

function Get-Slug([string]$s) {
  $s = ($s.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
  if (-not $s) { $s = 'reel' }
  return $s
}
function Get-Duration([string]$path) {
  $d = & ffprobe -v error -show_entries format=duration -of csv=p=0 $path
  $n = 0.0
  if ([double]::TryParse(($d | Select-Object -First 1), [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$n)) { return $n }
  return 0.0
}
function Format-Len([double]$sec) {
  $t = [TimeSpan]::FromSeconds([math]::Round($sec))
  if ($t.TotalHours -ge 1) { return '{0}:{1:00}:{2:00}' -f [int][math]::Floor($t.TotalHours), $t.Minutes, $t.Seconds }
  return '{0}:{1:00}' -f $t.Minutes, $t.Seconds
}

# Fit inside MaxSide x MaxSide without upscaling, keep the aspect ratio, even sizes for H.264.
$vf = "scale=w=min($MaxSide\,iw):h=min($MaxSide\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2"

$lines = @()
$i = 0
foreach ($f in $files) {
  $i++
  $slug = Get-Slug $f.BaseName
  $mp4 = Join-Path $Out "$slug.mp4"
  $jpg = Join-Path $Out "$slug.jpg"
  Write-Host ""
  Write-Host "[$i/$($files.Count)] $($f.Name) -> assets/reels/$slug.mp4" -ForegroundColor Cyan

  if ((Test-Path -LiteralPath $mp4) -and -not $Force) {
    Write-Host "  already done, skipping (use -Force to redo)"
  } else {
    & ffmpeg -hide_banner -loglevel error -stats -y -i $f.FullName `
      -map 0:v:0 -map '0:a:0?' -map_metadata -1 `
      -vf $vf -fpsmax 30 `
      -c:v libx264 -preset slow -crf $Crf -profile:v high -pix_fmt yuv420p `
      -c:a aac -b:a 128k -ac 2 `
      -movflags +faststart $mp4
    if ($LASTEXITCODE -ne 0) { Write-Warning "  ffmpeg failed on $($f.Name), skipped"; continue }
  }

  $dur = Get-Duration $mp4
  $at = [math]::Min($PosterAt, [math]::Max(0, $dur / 2))
  & ffmpeg -hide_banner -loglevel error -y -ss ([string]::Format([Globalization.CultureInfo]::InvariantCulture, '{0:0.###}', $at)) -i $mp4 -frames:v 1 -q:v 3 $jpg
  if ($LASTEXITCODE -ne 0) { Write-Warning "  could not make a poster for $slug" }

  $mb = [math]::Round((Get-Item -LiteralPath $mp4).Length / 1MB, 1)
  $len = Format-Len $dur
  Write-Host "  $len, $mb MB"
  $lines += "  // $($f.Name)"
  $lines += "  src: 'assets/reels/$slug.mp4', poster: 'assets/reels/$slug.jpg', len: '$len',"
}

Write-Host ""
Write-Host "Done. Paste these into the matching entries in js\content.js:" -ForegroundColor Green
$lines | ForEach-Object { Write-Host $_ }
