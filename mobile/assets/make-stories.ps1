Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
function C($hex) { return [System.Drawing.ColorTranslator]::FromHtml($hex) }
function Fill($g,$color,$x,$y,$w,$h) { $b=[System.Drawing.SolidBrush]::new((C $color)); $g.FillRectangle($b,$x,$y,$w,$h); $b.Dispose() }
function Ellipse($g,$color,$x,$y,$w,$h) { $b=[System.Drawing.SolidBrush]::new((C $color)); $g.FillEllipse($b,$x,$y,$w,$h); $b.Dispose() }
function Word($g,$value,$size,$color,$x,$y,$bold=$false) { $style=if($bold){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}; $f=[System.Drawing.Font]::new('Segoe UI',$size,$style); $b=[System.Drawing.SolidBrush]::new((C $color)); $g.DrawString($value,$f,$b,$x,$y); $f.Dispose(); $b.Dispose() }
for($n=0;$n -lt 3;$n++) {
  $bmp=[System.Drawing.Bitmap]::new(800,900)
  $g=[System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $bg=@('#DDEAFF','#DFF4F7','#E5E9FC')[$n]
  $ink='#14213D'; $blue='#2457FF'; $muted='#64748B'
  $g.Clear((C $bg))
  Ellipse $g '#FFFFFF' -130 -150 490 490
  Ellipse $g '#C5D7FF' 550 490 330 330
  Fill $g $blue 54 54 40 8
  Word $g @('THE ROSTER','MY AVAILABILITY','TEAM UPDATES')[$n] 20 $ink 105 38 $true
  Word $g @('A week in balance','Time that works','Everyone in sync')[$n] 34 $ink 54 111 $true
  if($n -eq 0) {
    Fill $g '#142E66' 54 225 690 530
    Word $g 'Your shared week' 27 '#FFFFFF' 84 254 $true
    Word $g 'A good week starts here.' 19 '#B8D3FF' 86 307
    $days=@('MON','TUE','WED','THU','FRI')
    for($i=0;$i -lt 5;$i++){ $x=84+$i*129; Fill $g '#294677' $x 378 112 308; Word $g $days[$i] 14 '#B8D3FF' ($x+23) 397 $true; Fill $g $(if($i -eq 2){'#DFF7FF'}else{'#83A4FF'}) ($x+9) (459+($i%2)*20) 94 91; Word $g $(if($i -eq 2){'OFF'}else{'09-17'}) 17 '#14213D' ($x+20) (487+($i%2)*20) $true }
    Fill $g '#FFFFFF' 210 723 450 104; Ellipse $g '#2457FF' 228 745 56 56; Word $g '✓' 23 '#FFFFFF' 240 752 $true; Word $g 'Roster ready to share' 20 $ink 303 747 $true; Word $g 'Five days, one shared plan' 14 $muted 304 782
  } elseif($n -eq 1) {
    Fill $g '#FFFFFF' 56 223 688 551
    Word $g 'Your working hours' 25 $ink 83 251 $true
    Word $g 'Make space for life outside work.' 16 $muted 84 300
    $days=@('Monday','Tuesday','Wednesday','Thursday')
    for($i=0;$i -lt 4;$i++){ $y=359+$i*91; Ellipse $g $(if($i -eq 2){'#DFF7FF'}else{'#E9EFFF'}) 85 ($y+6) 45 45; Word $g $days[$i].Substring(0,1) 19 $blue 99 ($y+11) $true; Word $g $days[$i] 18 $ink 152 ($y+6) $true; Word $g $(if($i -eq 2){'Day off'}else{'09:00  -  17:00'}) 14 $muted 153 ($y+38); Fill $g '#E9EFFF' 84 ($y+72) 623 1 }
    Fill $g $blue 124 788 552 63; Word $g 'Your time, your say' 21 '#FFFFFF' 275 802 $true
  } else {
    Fill $g '#FFFFFF' 56 220 688 563
    Word $g 'The team pulse' 25 $ink 84 247 $true
    Word $g 'All the details, in one place.' 16 $muted 85 294
    $names=@('Leave request','Shift published','Attendance updated'); $details=@('Ready for review','Your week is ready','Your record is current'); $icons=@('L','S','A')
    for($i=0;$i -lt 3;$i++){ $y=359+$i*133; Fill $g $(if($i -eq 0){'#E8EDFF'}else{'#F5F8FF'}) 82 $y 635 108; Ellipse $g $(if($i -eq 0){'#2457FF'}else{'#B8EEFF'}) 105 ($y+24) 56 56; Word $g $icons[$i] 22 $(if($i -eq 0){'#FFFFFF'}else{$ink}) 122 ($y+34) $true; Word $g $names[$i] 20 $ink 185 ($y+17) $true; Word $g $details[$i] 15 $muted 186 ($y+55) }
    Ellipse $g '#2457FF' 536 746 172 73; Word $g 'ALL SET' 18 '#FFFFFF' 567 763 $true
  }
  $file=Join-Path $root @('story-roster.png','story-hours.png','story-team.png')[$n]
  $bmp.Save($file,[System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
