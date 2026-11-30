$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$toolDirectory = Join-Path $taskRoot '.tools/blender'
$archive = Join-Path $toolDirectory 'blender-4.5.17-windows-x64.zip'
$digest = '282b9bfc14065d6341c0d70d83992f80bde09d99e0099bff260c94bbec93803d'
New-Item -ItemType Directory -Force -Path $toolDirectory | Out-Null
if (-not (Test-Path -LiteralPath $archive)) {
  Invoke-WebRequest -UseBasicParsing -Uri 'https://download.blender.org/release/Blender4.5/blender-4.5.17-windows-x64.zip' -OutFile $archive
}
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $digest) { throw 'Official Blender archive checksum mismatch' }
$executable = Join-Path $toolDirectory 'blender-4.5.17-windows-x64/blender.exe'
if (-not (Test-Path -LiteralPath $executable)) { Expand-Archive -LiteralPath $archive -DestinationPath $toolDirectory }
$mpfbDirectory = Join-Path $taskRoot '.tools/mpfb2'
if (-not (Test-Path -LiteralPath $mpfbDirectory)) {
  git clone --depth 1 --branch v2.0.18 https://github.com/makehumancommunity/mpfb2.git $mpfbDirectory
  if ($LASTEXITCODE -ne 0) { throw 'MPFB checkout failed' }
}
if ((git -C $mpfbDirectory rev-parse HEAD) -ne 'd0a32e57a7f915cb2f2b95410e2117648c7bbb7e') { throw 'Unexpected MPFB source revision; existing directory preserved' }
& $executable --version | Select-Object -First 2
if ($LASTEXITCODE -ne 0) { throw 'Blender version check failed' }
'Pinned character build tooling prepared. It is not a player/runtime dependency.'
