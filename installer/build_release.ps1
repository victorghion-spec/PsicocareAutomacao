<#
build_release.ps1
Uso: execute a partir da raiz do repositório (PowerShell)
Este script prepara a pasta `installer\release` com o executável do backend e arquivos necessários.
#>
Set-StrictMode -Version Latest
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$ReleaseDir = Join-Path $RepoRoot 'installer\release'
if (-not (Test-Path $ReleaseDir)) { New-Item -ItemType Directory -Path $ReleaseDir -Force | Out-Null }

Write-Host "[1/4] Preparando release em: $ReleaseDir"

# Build do backend (API)
$ApiPath = Join-Path $RepoRoot 'PsicoCare-API-main'
if (-not (Test-Path $ApiPath)) { Write-Error "Pasta API não encontrada: $ApiPath"; exit 1 }

Push-Location $ApiPath
Write-Host "[2/4] Instalando dependências do backend (npm ci)"
npm ci

Write-Host "[3/4] Verificando pkg (para empacotar em .exe)"
if (-not (Get-Command pkg -ErrorAction SilentlyContinue)) {
    Write-Host "pkg não encontrado globalmente. Instalando..."
    npm i -g pkg
}

Write-Host "[4/4] Gerando psicocare-api.exe (node18-win-x64)"
# Saída para a pasta installer\release
$OutExe = Join-Path $ReleaseDir 'psicocare-api.exe'
pkg src/app.js --targets node18-win-x64 --output $OutExe

Write-Host "Copiando arquivos auxiliares para release"
# Copia .env.example se existir
if (Test-Path '.env.example') { Copy-Item -Path '.env.example' -Destination $ReleaseDir -Force }
if (Test-Path '.env') { Copy-Item -Path '.env' -Destination $ReleaseDir -Force }

# copiar schema.sql se existir em src
if (Test-Path 'src\schema.sql') { Copy-Item -Path 'src\schema.sql' -Destination $ReleaseDir -Force }
elseif (Test-Path 'schema.sql') { Copy-Item -Path 'schema.sql' -Destination $ReleaseDir -Force }

Pop-Location

Write-Host "Release pronto em: $ReleaseDir"
Write-Host "Agora abra o Inno Setup e compile 'installer\PsicoCareInstaller.iss'"
