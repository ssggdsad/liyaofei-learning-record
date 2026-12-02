# 李垚飞 · 24001010723 · 2026-12-01 整理
[CmdletBinding()]
param([int]$Port=0,[switch]$NoBrowser,[switch]$TestServer,[switch]$CourseEvidence,[switch]$NoModel,[switch]$Stop,[string]$RuntimePath)
$ErrorActionPreference='Stop'
$project=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).ProviderPath
if(!$RuntimePath){$RuntimePath=Join-Path 'D:\Codex\work' ((Split-Path $project -Leaf)+'\runtime')}
$rt=[IO.Path]::GetFullPath($RuntimePath)
if($rt.StartsWith($project,[StringComparison]::OrdinalIgnoreCase)){throw '运行数据必须放在源代码目录之外。'}
if(!$Port){if($env:AI_PORT){$Port=[int]$env:AI_PORT}else{$Port=8325}}
if($Port -lt 1024 -or $Port -gt 65535){throw '端口须为 1024 到 65535 之间的整数。'}
if($CourseEvidence -and !$TestServer){throw '公开样例取证仅可用于 QA 数据环境。'}
$serverPort=if($TestServer){8787}else{8786}
$base="http://127.0.0.1:$Port"; $marker=Join-Path $rt "ai-$Port.pid"
function PortOpen([int]$n){$s=[Net.Sockets.TcpClient]::new();try{$x=$s.BeginConnect('127.0.0.1',$n,$null,$null);if(!$x.AsyncWaitHandle.WaitOne(350)){return $false};$s.EndConnect($x);return $true}catch{return $false}finally{$s.Dispose()}}
if($Stop){
  if(!(PortOpen $Port)){Write-Host "AI 端口 $Port 未运行。";exit 0}
  $status=try{(Invoke-RestMethod "$base/api/ai/status" -TimeoutSec 2).data}catch{$null}
  $owner=Get-NetTCPConnection -State Listen -LocalAddress '127.0.0.1' -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
  if(!(Test-Path -LiteralPath $marker) -or !$owner -or $status.service -ne 'campus-motion-ai' -or [int](Get-Content -LiteralPath $marker -Raw).Trim() -ne $owner.OwningProcess){throw '无法确认这是本站启动的 AI 进程，不会停止其他程序。'}
  Stop-Process -Id $owner.OwningProcess
  Write-Host '已停止本站 AI 服务。未停止原业务、MySQL 或 Redis。'
  exit 0
}
if(PortOpen $Port){
  $status=try{(Invoke-RestMethod "$base/api/ai/status" -TimeoutSec 2).data}catch{$null}
  if($status.service -ne 'campus-motion-ai' -or $status.qa -ne [bool]$TestServer -or $status.courseMode -ne [bool]$CourseEvidence -or ($NoModel -and $status.modelConfigured)){throw "端口 $Port 已占用，不会停止程序；请用 -Port 指定其他端口。"}
  if(!(PortOpen $serverPort)){throw 'Express 已启动，但业务端口不可用。请先启动原全栈服务。'}
  Write-Host "本站已就绪：$base/index.html"
  if(!$NoBrowser){Start-Process "$base/index.html"}
  exit 0
}
if(!(Get-Command node.exe -ErrorAction SilentlyContinue)){throw '请安装 Node.js 24 或更高版本。'}
$node=(Get-Command node.exe).Source
$version=(& $node --version | Select-Object -First 1)
if($version -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 24){throw '请使用 Node.js 24 或更高版本。'}
$ai=Join-Path $project 'backend\ai'
if(!(Test-Path -LiteralPath (Join-Path $ai 'node_modules\express\package.json'))){
  & npm.cmd --prefix $ai ci --no-audit --no-fund
  if($LASTEXITCODE -ne 0){throw 'Express 依赖未安装；请检查 npm 网络后重试。'}
}
$ps=(Get-Process -Id $PID).Path
$startArgs=@('-NoProfile','-File',(Join-Path $PSScriptRoot 'Start-Local.ps1'),'-RuntimePath',$rt,'-NoBrowser')
if($TestServer){$startArgs+='-TestServer'}
& $ps @startArgs
if($LASTEXITCODE -ne 0){throw '原业务服务未就绪，请先检查原全栈启动说明。'}
$c=Import-Clixml -LiteralPath (Join-Path $rt 'local-credentials.clixml')
$envNames=@('MOTION_DB_PASSWORD','AI_QA','AI_PORT','AI_SPRING_PORT','AI_COURSE_EVIDENCE','AI_DISABLE_MODEL')
$old=@{};foreach($n in $envNames){$old[$n]=[Environment]::GetEnvironmentVariable($n,'Process')}
try{
  $env:MOTION_DB_PASSWORD=[Net.NetworkCredential]::new('unused',$c.Db).Password
  $env:AI_QA=if($TestServer){'1'}else{'0'};$env:AI_PORT=[string]$Port;$env:AI_SPRING_PORT=[string]$serverPort
  $env:AI_COURSE_EVIDENCE=if($CourseEvidence){'1'}else{'0'};$env:AI_DISABLE_MODEL=if($NoModel){'1'}else{'0'}
  $p=Get-Command python.exe -ErrorAction SilentlyContinue | Select-Object -First 1
  if($p -and !$NoModel -and !$env:VALECLOUDS_API_KEY -and !$env:LLM_API_KEY){
    $exe=$p.Source; $arg=@(('"'+(Join-Path $PSScriptRoot 'start-ai-with-local-key.py')+'"'))
  }else{$exe=$node; $arg=@('start.js')}
  $child=Start-Process -FilePath $exe -ArgumentList $arg -WorkingDirectory $ai -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $rt "ai-$Port.log") -RedirectStandardError (Join-Path $rt "ai-$Port-error.log")
}finally{foreach($n in $envNames){[Environment]::SetEnvironmentVariable($n,$old[$n],'Process')}}
$ready=$null
for($i=0;$i -lt 55;$i++){
  if($child.HasExited){break}
  try{$ready=(Invoke-RestMethod "$base/api/ai/status" -TimeoutSec 2).data;if($ready.service -eq 'campus-motion-ai'){break}}catch{}
  Start-Sleep -Milliseconds 250
}
if($child.HasExited -or !$ready){throw "AI 服务未就绪。检查 $rt\ai-$Port-error.log。"}
$listener=Get-NetTCPConnection -State Listen -LocalAddress '127.0.0.1' -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
if($listener){Set-Content -LiteralPath $marker -Value $listener.OwningProcess -Encoding ascii}
Write-Host "完整网站：$base/index.html"
Write-Host "AI 助手：$base/ai.html"
if(!$ready.modelConfigured){Write-Warning '没有可用的本机密钥配置。仍可登录、管理资料或查询本人预约；模型问答会提示配置。'}
if(!$NoBrowser){Start-Process "$base/index.html"}
