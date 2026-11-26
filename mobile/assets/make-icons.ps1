Add-Type -AssemblyName System.Drawing
$assets = Split-Path -Parent $MyInvocation.MyCommand.Path
$web = Join-Path (Split-Path -Parent (Split-Path -Parent $assets)) 'frontend\public'
$blue = [System.Drawing.ColorTranslator]::FromHtml('#2457FF')
$ice = [System.Drawing.ColorTranslator]::FromHtml('#DFF7FF')

function New-Mark {
  $upper = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $upper.StartFigure()
  $upper.AddBezier(20,55, 8,47, 13,23, 31,20)
  $upper.AddLine(31,20,79,20); $upper.AddLine(79,20,70,31); $upper.AddLine(70,31,35,31)
  $upper.AddBezier(35,31,26,31,24,36,24,40)
  $upper.AddBezier(24,40,24,47,30,50,38,50)
  $upper.AddLine(38,50,49,50); $upper.AddLine(49,50,57,61); $upper.AddLine(57,61,38,61)
  $upper.AddBezier(38,61,31,61,25,59,20,55); $upper.CloseFigure()
  $lower = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $lower.StartFigure()
  $lower.AddBezier(80,45,92,53,87,77,69,80)
  $lower.AddLine(69,80,21,80); $lower.AddLine(21,80,30,69); $lower.AddLine(30,69,65,69)
  $lower.AddBezier(65,69,74,69,76,64,76,60)
  $lower.AddBezier(76,60,76,53,70,50,62,50)
  $lower.AddLine(62,50,51,50); $lower.AddLine(51,50,43,39); $lower.AddLine(43,39,62,39)
  $lower.AddBezier(62,39,69,39,75,41,80,45); $lower.CloseFigure()
  return @($upper,$lower)
}

function Save-Icon($file,$size,$adaptive) {
  $bitmap = [System.Drawing.Bitmap]::new($size,$size)
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear($(if($adaptive){[System.Drawing.Color]::Transparent}else{$blue}))
  $brush = [System.Drawing.SolidBrush]::new($ice)
  $g.ScaleTransform($size / 100, $size / 100)
  $paths = New-Mark
  foreach($path in $paths) {
    if($adaptive) {
      $matrix = [System.Drawing.Drawing2D.Matrix]::new(.68,0,0,.68,16,16)
      $path.Transform($matrix); $matrix.Dispose()
    }
    $g.FillPath($brush,$path)
    $path.Dispose()
  }
  $bitmap.Save($file,[System.Drawing.Imaging.ImageFormat]::Png)
  $brush.Dispose(); $g.Dispose(); $bitmap.Dispose()
}

Save-Icon (Join-Path $assets 'icon.png') 1024 $false
Save-Icon (Join-Path $assets 'adaptive-icon.png') 1024 $true
Save-Icon (Join-Path $web 'favicon-32.png') 32 $false
Save-Icon (Join-Path $web 'apple-touch-icon.png') 180 $false
