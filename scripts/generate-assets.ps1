# Genera los iconos PWA y la imagen Open Graph de PIRAGU AI 360 (v3.0).
# Uso:  powershell -ExecutionPolicy Bypass -File scripts/generate-assets.ps1
# Requiere Windows PowerShell / PowerShell 7 en Windows (System.Drawing).

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$iconsDir = Join-Path $root "public\icons"
$publicDir = Join-Path $root "public"
New-Item -ItemType Directory -Force -Path $iconsDir | Out-Null

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Add-Wave($g, [float]$x, [float]$y, [float]$w, [float]$amp, [System.Drawing.Pen]$pen) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $seg = $w / 2
  $path.AddBezier($x, $y, $x + $seg * 0.35, $y - $amp, $x + $seg * 0.65, $y - $amp, $x + $seg, $y)
  $path.AddBezier($x + $seg, $y, $x + $seg * 1.35, $y + $amp, $x + $seg * 1.65, $y + $amp, $x + $w, $y)
  $g.DrawPath($pen, $path)
  $path.Dispose()
}

function Draw-Icon([int]$size, [string]$outPath, [bool]$maskable, [bool]$rounded) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::FromArgb(255, 10, 25, 47))

  $bgRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($bgRect, [System.Drawing.Color]::FromArgb(255, 10, 25, 47), [System.Drawing.Color]::FromArgb(255, 17, 60, 100), 55.0)
  if ($rounded -and -not $maskable) {
    $pad = [float]($size * 0.04)
    $radius = [float]($size * 0.22)
    $path = New-RoundedRectPath $pad $pad ($size - 2 * $pad) ($size - 2 * $pad) $radius
    $g.FillPath($bgBrush, $path)
    $path.Dispose()
  } else {
    $g.FillRectangle($bgBrush, $bgRect)
  }

  # Halo / brillo
  $haloBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle(0, 0, $size, [int]($size * 0.55))), [System.Drawing.Color]::FromArgb(70, 0, 212, 255), [System.Drawing.Color]::FromArgb(0, 0, 212, 255), 90.0)
  $g.FillRectangle($haloBrush, 0, 0, $size, [int]($size * 0.55))

  # Contenido centrado (seguro para maskable: ~62% del lienzo)
  $content = if ($maskable) { $size * 0.62 } else { $size * 0.72 }
  $cx = $size / 2.0

  # Ondas
  $wavePen1 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 0, 212, 255), [float]($size * 0.055))
  $wavePen1.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $wavePen1.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $waveW = [float]$content
  $waveX = [float]($cx - $content / 2)
  $waveY1 = [float]($size * 0.72)
  $amp = [float]($size * 0.055)
  Add-Wave $g $waveX $waveY1 $waveW $amp $wavePen1

  $wavePen2 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180, 92, 235, 255), [float]($size * 0.032))
  $wavePen2.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $wavePen2.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  Add-Wave $g ($waveX + $content * 0.10) ($waveY1 + $size * 0.075) ($waveW * 0.8) ([float]($amp * 0.8)) $wavePen2

  # Letras "P" + "360"
  $fontSize = [float]($size * 0.18)
  $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 240, 247, 255))
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $titleRect = New-Object System.Drawing.RectangleF(0, [float]($size * 0.20), $size, [float]($size * 0.26))
  $g.DrawString("PIRAGU", $font, $white, $titleRect, $sf)

  $font2 = New-Object System.Drawing.Font("Segoe UI", [float]($size * 0.135), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $cyan = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 0, 212, 255))
  $subRect = New-Object System.Drawing.RectangleF(0, [float]($size * 0.42), $size, [float]($size * 0.16))
  $g.DrawString("AI 360", $font2, $cyan, $subRect, $sf)

  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $bgBrush.Dispose(); $haloBrush.Dispose(); $wavePen1.Dispose(); $wavePen2.Dispose(); $font.Dispose(); $font2.Dispose(); $white.Dispose(); $cyan.Dispose(); $sf.Dispose()
}

Draw-Icon 192 (Join-Path $iconsDir "icon-192.png") $false $true
Draw-Icon 512 (Join-Path $iconsDir "icon-512.png") $false $true
Draw-Icon 512 (Join-Path $iconsDir "icon-maskable-512.png") $true $false
Draw-Icon 180 (Join-Path $publicDir "apple-touch-icon.png") $false $false

# --- Open Graph 1200x630 ---
$ogW = 1200; $ogH = 630
$og = New-Object System.Drawing.Bitmap($ogW, $ogH)
$g = [System.Drawing.Graphics]::FromImage($og)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$rect = New-Object System.Drawing.Rectangle(0, 0, $ogW, $ogH)
$brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, [System.Drawing.Color]::FromArgb(255, 10, 25, 47), [System.Drawing.Color]::FromArgb(255, 12, 52, 88), 35.0)
$g.FillRectangle($brush, $rect)
$glow = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle(0, 0, $ogW, 300)), [System.Drawing.Color]::FromArgb(80, 0, 212, 255), [System.Drawing.Color]::FromArgb(0, 0, 212, 255), 90.0)
$g.FillRectangle($glow, 0, 0, $ogW, 300)

$white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 240, 247, 255))
$cyan = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 0, 212, 255))
$soft = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(220, 200, 225, 245))
$sf = New-Object System.Drawing.StringFormat

$fKicker = New-Object System.Drawing.Font("Segoe UI", 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fTitle = New-Object System.Drawing.Font("Segoe UI", 86, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fSub = New-Object System.Drawing.Font("Segoe UI", 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fFoot = New-Object System.Drawing.Font("Segoe UI", 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

$g.DrawString("FEGAPI | BFSport | v3.0", $fKicker, $cyan, 70, 62)
$g.DrawString("PIRAGU AI 360", $fTitle, $white, 64, 110)
$g.DrawString("Seguridad en el agua | IPS | Check-in | Turismo | IA", $fSub, $soft, 70, 240)
$g.DrawString("Plataforma agentica para la Federacion Galega de Piraguismo", $fFoot, $soft, 70, 296)

$wavePen1 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 0, 212, 255), 10)
$wavePen1.StartCap = [System.Drawing.Drawing2D.LineCap]::Round; $wavePen1.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
Add-Wave $g 60 500 1080 46 $wavePen1
$wavePen2 = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(170, 92, 235, 255), 6)
Add-Wave $g 180 560 840 32 $wavePen2

$og.Save((Join-Path $publicDir "og-image.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $og.Dispose(); $brush.Dispose(); $glow.Dispose(); $white.Dispose(); $cyan.Dispose(); $soft.Dispose(); $fKicker.Dispose(); $fTitle.Dispose(); $fSub.Dispose(); $fFoot.Dispose(); $wavePen1.Dispose(); $wavePen2.Dispose()

Write-Output "OK: iconos PWA y og-image.png generados en public/"

