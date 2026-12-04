[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string] $Out,

    [ValidateRange(1, 600)]
    [int] $Seconds = 10,

    [ValidateRange(1, 60)]
    [int] $Fps = 15,

    [string] $Region,

    [string] $WindowTitle,

    [switch] $Overwrite
)

$ErrorActionPreference = 'Stop'

function Resolve-FfmpegPath {
    $command = Get-Command ffmpeg -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command) { return $command.Source }

    $candidates = @(
        (Join-Path $env:LOCALAPPDATA 'Programs\ffmpeg\bin\ffmpeg.exe'),
        (Join-Path $env:ProgramFiles 'ffmpeg\bin\ffmpeg.exe'),
        'C:\ffmpeg\bin\ffmpeg.exe',
        (Join-Path $env:ChocolateyInstall 'bin\ffmpeg.exe')
    )
    foreach ($candidate in $candidates) {
        if ($candidate -and (Test-Path -LiteralPath $candidate -PathType Leaf)) { return $candidate }
    }
    throw '找不到 ffmpeg。请先安装 ffmpeg（winget install Gyan.FFmpeg）后重试。'
}

$ffmpeg = Resolve-FfmpegPath
$probe = Join-Path (Split-Path -Parent $ffmpeg) 'ffprobe.exe'
if (-not (Test-Path -LiteralPath $probe -PathType Leaf)) { $probe = $null }

$outPath = [System.IO.Path]::GetFullPath($Out)
$outDir = Split-Path -Parent $outPath
if ($outDir -and -not (Test-Path -LiteralPath $outDir)) {
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}
if ((Test-Path -LiteralPath $outPath) -and -not $Overwrite) {
    throw "文件已存在：$outPath（需要覆盖请加 -Overwrite）"
}

$ffArgs = @('-hide_banner', '-loglevel', 'error')
if ($Overwrite) { $ffArgs += '-y' } else { $ffArgs += '-n' }
$ffArgs += @('-f', 'gdigrab', '-framerate', "$Fps")

if ($Region) {
    $parts = $Region -split '[,xX]'
    if ($parts.Count -ne 4) { throw "-Region 需要 4 个数字：x,y,宽,高，例如 0,0,1280,720" }
    $ffArgs += @(
        '-offset_x', "$([int]$parts[0].Trim())",
        '-offset_y', "$([int]$parts[1].Trim())",
        '-video_size', "$([int]$parts[2].Trim())x$([int]$parts[3].Trim())"
    )
}

if ($WindowTitle) {
    $ffArgs += @('-i', "title=$WindowTitle")
} else {
    $ffArgs += @('-i', 'desktop')
}

$ffArgs += @(
    '-t', "$Seconds",
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    $outPath
)

Write-Output "开始录制：${Seconds}s，${Fps}fps → $outPath"
& $ffmpeg @ffArgs
$code = $LASTEXITCODE
if ($code -ne 0) {
    if (Test-Path -LiteralPath $outPath) { Remove-Item -LiteralPath $outPath -Force -ErrorAction SilentlyContinue }
    throw "ffmpeg 退出码 $code，录制失败。"
}
if (-not (Test-Path -LiteralPath $outPath)) { throw 'ffmpeg 正常退出但没有生成文件。' }

$item = Get-Item -LiteralPath $outPath
$durationLine = ''
if ($probe) {
    $rawDuration = & $probe -v error -show_entries format=duration -of 'default=noprint_wrappers=1:nokey=1' $outPath 2>$null
    if ($rawDuration) {
        $durationLine = '，时长：' + [math]::Round([double]$rawDuration, 2) + ' 秒'
    }
}
Write-Output "完成：$outPath"
Write-Output ("大小：" + [math]::Round($item.Length / 1MB, 2) + ' MB' + $durationLine)
