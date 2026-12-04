<#
.SYNOPSIS
    Locally build the iPad Obsidian vault and PDF bundle into dist/mirror/.
#>
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$ScriptDir = $PSScriptRoot
$MirrorDir = Join-Path $RepoRoot "dist\mirror"
$ObsidianDir = Join-Path $MirrorDir "obsidian"
$PdfDir = Join-Path $MirrorDir "pdf"
$ManifestPath = Join-Path $RepoRoot "dist\pdf-manifest.json"

Write-Host "[1/3] Converting Markdown notes to Obsidian vault..." -ForegroundColor Cyan
python (Join-Path $ScriptDir "convert_obsidian.py") --source $RepoRoot --output $ObsidianDir --clean

if (-not (Test-Path (Join-Path $ScriptDir "node_modules"))) {
    Write-Host "[2/3] Installing Node.js PDF build dependencies..." -ForegroundColor Cyan
    Push-Location $ScriptDir
    try {
        npm install
    } finally {
        Pop-Location
    }
}

Write-Host "[2/3] Rendering per-note PDFs and full combined PDF..." -ForegroundColor Cyan
$ShortSha = (git -C $RepoRoot rev-parse --short HEAD 2>$null)
if (-not $ShortSha) { $ShortSha = "local" }
node (Join-Path $ScriptDir "build_pdfs.mjs") --input $ObsidianDir --output $PdfDir --manifest $ManifestPath --commit $ShortSha

Write-Host "[3/3] Generating mirror README.md..." -ForegroundColor Cyan
python (Join-Path $ScriptDir "generate_mirror_readme.py") --manifest $ManifestPath --output (Join-Path $MirrorDir "README.md")

Write-Host "`nDone! Output ready at: $MirrorDir" -ForegroundColor Green
