# 李垚飞 · 24001010723 · 2026-12-01 整理
[CmdletBinding()]
param([switch]$NoBrowser,[switch]$Rebuild,[switch]$CopyAdminPassword,[switch]$Stop,[switch]$TestServer,
      [string]$RuntimePath)
$ErrorActionPreference='Stop'
$project=(Resolve-Path (Join-Path $PSScriptRoot '..')).ProviderPath
if(!$RuntimePath){$RuntimePath=Join-Path 'D:\Codex\work' ((Split-Path $project -Leaf)+'\runtime')}
$runtime=[IO.Path]::GetFullPath($RuntimePath)
if($runtime.StartsWith($project,[StringComparison]::OrdinalIgnoreCase)){throw '运行数据必须位于交付源码目录之外。'}
$credentialFile=Join-Path $runtime 'local-credentials.clixml'
$driver='Ubuntu-20.04'
$redisPort=6387;$dbPort=3317;$appPort=8786
$appKind='spring';$schema='campus_motion'
if($TestServer){$appPort=8787;$appKind='spring-qa';$schema='campus_motion_qa'}
$dbBin=Join-Path $env:ProgramFiles 'MySQL\MySQL Server 8.0\bin'
$javaRoot=if($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\javac.exe'))){$env:JAVA_HOME}else{Join-Path $env:ProgramFiles 'Java\jdk-17'}
$java=Join-Path $javaRoot 'bin\java.exe'
$mysql=Join-Path $dbBin 'mysql.exe';$mysqld=Join-Path $dbBin 'mysqld.exe'
$base='http://127.0.0.1:'+$appPort
$jar=Join-Path $project 'backend\target\campus-motion-1.0.0.jar'
function Plain($secret){(New-Object System.Net.NetworkCredential('unused',$secret)).Password}
function New-Secret($length=33){$b=[byte[]]::new($length);$rng=[Security.Cryptography.RandomNumberGenerator]::Create();try{$rng.GetBytes($b)}finally{$rng.Dispose()};[Convert]::ToBase64String($b)}
function Alive($port){$s=New-Object Net.Sockets.TcpClient;try{$r=$s.BeginConnect('127.0.0.1',$port,$null,$null);if(!$r.AsyncWaitHandle.WaitOne(350)){return $false};$s.EndConnect($r);return $true}catch{return $false}finally{$s.Dispose()}}
function WslPath($win){$win.Replace('\','/') -replace '^([A-Za-z]):',('/mnt/'+$win.Substring(0,1).ToLowerInvariant())}
function OwnedPid($kind,$port){$marker=Join-Path $runtime "$kind.pid";if(!(Test-Path -LiteralPath $marker) -or !(Alive $port)){return $null};$pidValue=[int](Get-Content -LiteralPath $marker -Raw).Trim();if(!(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue|Where-Object OwningProcess -eq $pidValue)){return $null};$pidValue}
function MySql-Run($account,$password,$sql,[switch]$AllowExpired){
  $was=$env:MYSQL_PWD
  try {
    $env:MYSQL_PWD=$password
    # The SQL is supplied on stdin, never through argv; password material is not logged.
    $opt=@('--no-defaults','--protocol=TCP','--host=127.0.0.1',"--port=$dbPort",'--get-server-public-key','--default-character-set=utf8mb4','--batch','--skip-column-names',"--user=$account")
    if($AllowExpired){$opt+='--connect-expired-password'}
    $output=$sql | & $mysql @opt
    if($LASTEXITCODE -ne 0){throw '无法配置隔离 MySQL。请检查当前项目的运行目录和端口，不要重置已有 MySQL 服务。'}
    $output
  }finally{$env:MYSQL_PWD=$was}
}
$redisInWsl=WslPath (Join-Path $runtime 'redis-7.4.9\src')
if($CopyAdminPassword){
  if(!(Test-Path -LiteralPath $credentialFile)){throw '请先启动全栈项目。'}
  $c=Import-Clixml -LiteralPath $credentialFile
  Set-Clipboard -Value (Plain $c.Admin)
  Write-Host '已把本机课程管理员密码复制到剪贴板。账号：campus_admin。粘贴登录后请清空剪贴板。'
  exit
}
if($Stop){
  $app=OwnedPid $appKind $appPort
  if($app){Stop-Process -Id $app}
  if($TestServer){exit}
  if(OwnedPid 'spring-qa' 8787){throw '请先使用 -Stop -TestServer 停止验收服务。'}
  if(Test-Path -LiteralPath $credentialFile){
    $c=Import-Clixml -LiteralPath $credentialFile
    if(OwnedPid 'mysql' $dbPort){MySql-Run root (Plain $c.Root) 'SHUTDOWN;' | Out-Null}
  }
  if(Test-Path -LiteralPath (Join-Path $runtime 'redis-data\redis.pid')){
    $expected=(Get-Content -LiteralPath (Join-Path $runtime 'redis-data\redis.pid') -Raw).Trim()
    $redisInfo=(& wsl -d $driver -- "$redisInWsl/redis-cli" -h 127.0.0.1 -p $redisPort --raw INFO server | Out-String)
    if($redisInfo -match "(?m)^process_id:$expected\s*$"){& wsl -d $driver -- "$redisInWsl/redis-cli" -h 127.0.0.1 -p $redisPort SHUTDOWN SAVE}
  }
  exit
}
foreach($f in @($mysql,$mysqld,$java)){if(![IO.File]::Exists($f)){throw "需要 JDK 17 和 MySQL Server 8.0：$f 不存在。"}}
$null=New-Item -ItemType Directory -Path $runtime -Force
$old=OwnedPid $appKind $appPort
if($old -and !$Rebuild){if(!$NoBrowser){Start-Process "$base/index.html"};Write-Host "全栈已运行：$base/index.html";exit}
if($old -and $Rebuild){Stop-Process -Id $old; Wait-Process -Id $old -Timeout 8 -ErrorAction SilentlyContinue; for($i=0;(Alive $appPort) -and $i -lt 30;$i++){Start-Sleep -Milliseconds 150}}
if(Alive $appPort){throw "端口 $appPort 已被其他程序占用；不会停止或覆盖。"}
if(!(Test-Path -LiteralPath (Join-Path $runtime 'redis-7.4.9\src\redis-server'))){
  throw "缺少 WSL Redis。先在 $runtime 备好 Redis 7.4.9 目录，参见项目启动说明。"
}
$redisData=Join-Path $runtime 'redis-data'
$null=New-Item -ItemType Directory -Path $redisData -Force
$redisDataWsl=WslPath $redisData
if(Alive $redisPort){
  $logPid=Join-Path $redisData 'redis.pid'
  if(!(Test-Path -LiteralPath $logPid)){throw "端口 $redisPort 已被其他程序占用。"}
  $p=(Get-Content -LiteralPath $logPid -Raw).Trim()
  $redisInfo=(& wsl -d $driver -- "$redisInWsl/redis-cli" -h 127.0.0.1 -p $redisPort --raw INFO server | Out-String)
  if($redisInfo -notmatch "(?m)^process_id:$p\s*$"){throw "端口 $redisPort 已被其他进程使用。"}
}else{
  & wsl -d $driver -- "$redisInWsl/redis-server" --bind 127.0.0.1 --port $redisPort --protected-mode yes --daemonize yes --pidfile "$redisDataWsl/redis.pid" --dir $redisDataWsl --logfile "$redisDataWsl/redis.log"
  if($LASTEXITCODE -ne 0){throw 'WSL Redis 未启动。'}
}
for($i=0;!(Alive $redisPort) -and $i -lt 50;$i++){Start-Sleep -Milliseconds 180}
if(!(Alive $redisPort)){throw "Windows 无法访问 WSL Redis 的本机端口 $redisPort。请检查 WSL 本机端口转发。"}
$mysqlDir=Join-Path $runtime 'mysql-data'
$initLog=Join-Path $runtime 'mysql-bootstrap.log'
if(!(Test-Path -LiteralPath $mysqlDir)){
  if(Alive $dbPort){throw "端口 $dbPort 已被其他程序占用；不会初始化。"}
  & $mysqld --no-defaults --initialize "--datadir=$mysqlDir" "--log-error=$initLog"
  if($LASTEXITCODE -ne 0){throw '隔离 MySQL 初始化失败。'}
}
if(!(OwnedPid 'mysql' $dbPort)){
  if(Alive $dbPort){throw "端口 $dbPort 已被其他程序占用。"}
  $db=Start-Process -FilePath $mysqld -ArgumentList @('--no-defaults',('--datadir="'+$mysqlDir+'"'),('--log-error="'+(Join-Path $runtime 'mysql.log')+'"'),('--pid-file="'+(Join-Path $runtime 'mysql.pid')+'"'),('--port='+$dbPort),'--bind-address=127.0.0.1','--mysqlx=OFF') -WindowStyle Hidden -PassThru
  # The Windows launcher process can fork; mysqld writes the actual listening PID.
  for($i=0;!(Alive $dbPort) -and $i -lt 70;$i++){Start-Sleep -Milliseconds 180}
  if(!(OwnedPid 'mysql' $dbPort)){throw '隔离 MySQL 没有成功监听，请查看运行目录下 mysql.log。'}
}
if(!(Test-Path -LiteralPath $credentialFile)){
  if(!(Test-Path -LiteralPath $initLog)){throw '初始化凭据缺失；不会删除现存数据。'}
  $line=Select-String -LiteralPath $initLog -Pattern 'temporary password is generated for root@localhost: (.+)$'|Select-Object -Last 1
  if(!$line){throw '初始化密码无法读取；不会重置数据库。'}
  $first=$line.Matches[0].Groups[1].Value.Trim()
  $rootSecret=New-Secret;$dbSecret=New-Secret;$admin=New-Secret 24;$jwt=New-Secret 48
  $sql=@"
ALTER USER 'root'@'localhost' IDENTIFIED BY '$rootSecret';
CREATE DATABASE IF NOT EXISTS campus_motion CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER IF NOT EXISTS 'motion_app'@'127.0.0.1' IDENTIFIED BY '$dbSecret';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON campus_motion.* TO 'motion_app'@'127.0.0.1';
"@
  MySql-Run root $first $sql -AllowExpired | Out-Null
  [pscustomobject]@{Root=(ConvertTo-SecureString $rootSecret -AsPlainText -Force);Db=(ConvertTo-SecureString $dbSecret -AsPlainText -Force);Admin=(ConvertTo-SecureString $admin -AsPlainText -Force);Jwt=(ConvertTo-SecureString $jwt -AsPlainText -Force)} | Export-Clixml -LiteralPath $credentialFile
  # The bootstrap log contains the now-invalid temporary password. It is not a report artifact.
}
$c=Import-Clixml -LiteralPath $credentialFile
if($TestServer){MySql-Run root (Plain $c.Root) "CREATE DATABASE IF NOT EXISTS campus_motion_qa CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci; GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON campus_motion_qa.* TO 'motion_app'@'127.0.0.1';" | Out-Null}
MySql-Run motion_app (Plain $c.Db) "USE $schema; SELECT 1;" | Out-Null
if($Rebuild -or !(Test-Path -LiteralPath $jar)){
  $mvn=(Get-Command mvn.cmd -ErrorAction SilentlyContinue).Source
  if(!$mvn){$mvn=(Get-ChildItem -LiteralPath (Join-Path $env:ProgramFiles 'JetBrains') -Filter mvn.cmd -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 1).FullName}
  if(!$mvn){throw '未找到 Maven。安装 Maven 或使用 IntelliJ 自带 Maven。'}
  $env:JAVA_HOME=$javaRoot
  & $mvn -B -ntp -f (Join-Path $project 'backend\pom.xml') package
  if($LASTEXITCODE -ne 0){throw '后端打包失败。'}
}
$env:MOTION_DB_PASSWORD=Plain $c.Db
$env:MOTION_ADMIN_PASSWORD=Plain $c.Admin
$env:MOTION_JWT_SECRET=Plain $c.Jwt
$env:MOTION_MEDIA_DIR=Join-Path $runtime ($appKind+'-media')
$env:MOTION_PORT=[string]$appPort
$env:MOTION_DB_URL='jdbc:mysql://127.0.0.1:'+$dbPort+'/'+$schema+'?serverTimezone=Asia/Shanghai&characterEncoding=UTF-8&sslMode=DISABLED&allowPublicKeyRetrieval=true'
$env:SPRING_DATA_REDIS_DATABASE=if($TestServer){'1'}else{'0'}
if($TestServer){$sha=[Security.Cryptography.SHA256]::Create();try{$env:MOTION_JWT_SECRET=[Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes((Plain $c.Jwt)+'|qa')))}finally{$sha.Dispose()}}
$liveJar=Join-Path $runtime ($appKind+'-live.jar')
# A running JVM on Windows may lock the archive. Keep Maven's build output independent.
Copy-Item -LiteralPath $jar -Destination $liveJar -Force
try { $app=Start-Process -FilePath $java -ArgumentList @('-Dfile.encoding=UTF-8','-jar',('"'+$liveJar+'"')) -WorkingDirectory $project -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime ($appKind+'.log')) -RedirectStandardError (Join-Path $runtime ($appKind+'-error.log')) }
finally {Remove-Item Env:MOTION_DB_PASSWORD,Env:MOTION_ADMIN_PASSWORD,Env:MOTION_JWT_SECRET,Env:MOTION_MEDIA_DIR,Env:MOTION_PORT,Env:MOTION_DB_URL,Env:SPRING_DATA_REDIS_DATABASE -ErrorAction SilentlyContinue}
Set-Content -LiteralPath (Join-Path $runtime ($appKind+'.pid')) -Value $app.Id -Encoding ascii
$up=$false
for($i=0;$i -lt 90;$i++){
  if($app.HasExited){break}
  try{$x=Invoke-RestMethod -TimeoutSec 2 -Uri "$base/api/venues";if($x.code -eq 200){$up=$true;break}}catch{}
  Start-Sleep -Milliseconds 220
}
if(!$up){throw "后端未就绪。请查看 $runtime\$appKind.log；不要公开里面的本机配置。"}
Write-Host "网页：$base/index.html"
Write-Host "Swagger：$base/swagger-ui/index.html"
if(!$NoBrowser){Start-Process "$base/index.html"}
