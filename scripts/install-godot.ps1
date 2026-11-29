$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$workspace = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$pins = Get-Content -LiteralPath (Join-Path $workspace 'toolchain.json') -Raw | ConvertFrom-Json
$toolDirectory = Join-Path $workspace '.tools\godot'
New-Item -ItemType Directory -Force -Path $toolDirectory | Out-Null
$base = 'https://github.com/godotengine/godot-builds/releases/download/' + $pins.godot.release
$editorArchive = Join-Path $toolDirectory 'editor.zip'
$templatesArchive = Join-Path $toolDirectory 'templates.tpz'
if (-not (Test-Path -LiteralPath $editorArchive)) {
  Invoke-WebRequest -UseBasicParsing -Uri ($base + '/Godot_v' + $pins.godot.release + '_win64.exe.zip') -OutFile $editorArchive
}
if ((Get-FileHash -LiteralPath $editorArchive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pins.godot.windowsArchiveSha256) { throw 'Editor checksum mismatch; no extraction performed.' }
Expand-Archive -LiteralPath $editorArchive -DestinationPath $toolDirectory -Force
if (-not (Test-Path -LiteralPath $templatesArchive)) {
  Write-Output 'Downloading the official matching Standard template archive (approximately 1.3 GB).'
  Invoke-WebRequest -UseBasicParsing -Uri ($base + '/Godot_v' + $pins.godot.release + '_export_templates.tpz') -OutFile $templatesArchive
}
if ((Get-FileHash -LiteralPath $templatesArchive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pins.godot.templatesArchiveSha256) { throw 'Template checksum mismatch; no installation performed.' }
$destination = Join-Path $env:APPDATA ('Godot\export_templates\' + $pins.godot.templatesVersion)
New-Item -ItemType Directory -Force -Path $destination | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::OpenRead($templatesArchive)
try {
  foreach ($entry in $archive.Entries) {
    if ($entry.FullName -match '(web.*\.zip|version.txt)$') {
      [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Join-Path $destination $entry.Name), $true)
    }
  }
} finally { $archive.Dispose() }
if ((Get-FileHash -LiteralPath (Join-Path $destination 'web_nothreads_release.zip') -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pins.godot.webReleaseTemplateSha256) { throw 'Installed Web release template checksum mismatch.' }
if ((Get-FileHash -LiteralPath (Join-Path $destination 'web_nothreads_debug.zip') -Algorithm SHA256).Hash.ToLowerInvariant() -ne $pins.godot.webDebugTemplateSha256) { throw 'Installed Web debug template checksum mismatch.' }
Write-Output ('Godot Standard ' + $pins.godot.version + ' editor and matching Web templates verified. Browser visitors need no Godot installation.')
