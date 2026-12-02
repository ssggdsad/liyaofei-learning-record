# 李垚飞 · 24001010723 · 2026-12-01 整理
param([string]$RuntimePath,[string]$Distribution='Ubuntu-20.04')
$ErrorActionPreference='Stop'
$project=(Resolve-Path (Join-Path $PSScriptRoot '..')).ProviderPath
if(!$RuntimePath){$RuntimePath=Join-Path 'D:\Codex\work' ((Split-Path $project -Leaf)+'\runtime')}
$runtime=[IO.Path]::GetFullPath($RuntimePath)
if($runtime.StartsWith($project,[StringComparison]::OrdinalIgnoreCase)){throw '运行数据必须位于源码目录之外。'}
$version='7.4.9'
$archive=Join-Path $runtime "redis-$version.tar.gz"
$expected='A71A67B47B2705D3448F0400573E3AD5C4C9F8C18236F426DC6ACC7284BF42AD'
$null=New-Item -ItemType Directory -Path $runtime -Force
$wslRoot=$runtime.Replace('\','/') -replace '^([A-Za-z]):',('/mnt/'+$runtime.Substring(0,1).ToLowerInvariant())
if(Test-Path -LiteralPath (Join-Path $runtime "redis-$version\src\redis-server")){
  & wsl -d $Distribution -- "$wslRoot/redis-$version/src/redis-server" --version
  exit $LASTEXITCODE
}
if(!(Test-Path -LiteralPath $archive)){
  & curl.exe -fLsS --retry 2 "https://download.redis.io/releases/redis-$version.tar.gz" -o $archive
  if($LASTEXITCODE -ne 0){throw 'Redis release 下载失败。'}
}
if((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected){throw 'Redis 下载文件 SHA-256 与固定版本不符，未解压。'}
& wsl -d $Distribution -- sh -c 'set -eu; cd "$1"; command -v gcc >/dev/null; command -v make >/dev/null; test -d "$2" || tar xzf "$2.tar.gz"; cd "$2"; make -j 4 MALLOC=libc OPT=-O2 > ../redis-build.log 2>&1; src/redis-server --version' redis-prepare $wslRoot "redis-$version"
if($LASTEXITCODE -ne 0){throw 'WSL 中 Redis 编译未成功。检查 gcc、make 和 redis-build.log。'}
