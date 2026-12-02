# 李垚飞 · 24001010723 · 2026-12-01 整理
param([string]$EvidencePath,[string]$RuntimePath,[switch]$Browser)
$ErrorActionPreference='Stop'
$project=(Resolve-Path (Join-Path $PSScriptRoot '..')).ProviderPath
$leaf=Split-Path $project -Leaf
if(!$RuntimePath){$RuntimePath=Join-Path 'D:\Codex\work' ($leaf+'\runtime')}
if(!$EvidencePath){$EvidencePath=Join-Path 'D:\Codex\outputs' ($leaf+'\evidence')}
$starter=Join-Path $PSScriptRoot 'Start-Local.ps1'
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $starter -TestServer -NoBrowser -RuntimePath $RuntimePath
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
$c=Import-Clixml -LiteralPath (Join-Path $RuntimePath 'local-credentials.clixml')
$env:MOTION_QA_ADMIN=(New-Object System.Net.NetworkCredential('unused',$c.Admin)).Password
$env:MOTION_EVIDENCE_DIR=$EvidencePath
if(!$env:PLAYWRIGHT_PATH){
  $previous='C:\Users\lyf12\Documents\Codex\2026-10-15\kan\work\browser-tools\node_modules\playwright'
  if(Test-Path -LiteralPath $previous){$env:PLAYWRIGHT_PATH=$previous}
}
if(!$env:ATLAS_EDGE_PATH){$env:ATLAS_EDGE_PATH=Join-Path ([Environment]::GetEnvironmentVariable('ProgramFiles(x86)')) 'Microsoft\Edge\Application\msedge.exe'}
$exit=1
try {
  $which=if($Browser){'unified-browser.mjs'}else{'unified-swagger.mjs'}
  & node (Join-Path $project ('tests\'+$which))
  $exit=$LASTEXITCODE
}finally{Remove-Item Env:MOTION_QA_ADMIN -ErrorAction SilentlyContinue}
exit $exit
