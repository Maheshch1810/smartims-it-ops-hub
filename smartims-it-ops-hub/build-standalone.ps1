$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$template = Get-Content (Join-Path $root 'index.modular.html') -Raw -Encoding UTF8

$tokensCss = Get-Content (Join-Path $root 'styles\tokens.css') -Raw -Encoding UTF8
$mainCss = Get-Content (Join-Path $root 'styles\main.css') -Raw -Encoding UTF8

$jsOrder = @(
  'js\config.js',
  'js\data\mockData.js',
  'js\services\apiService.js',
  'js\components\icons.js',
  'js\components\charts.js',
  'js\components\copilot.js',
  'js\components\modals.js',
  'js\components\widgets.js',
  'js\app.js'
)

$jsBundle = ($jsOrder | ForEach-Object {
  $p = Join-Path $root $_
  "/* === $_ === */`n" + (Get-Content $p -Raw -Encoding UTF8)
}) -join "`n"

$styleBlock = "<style>`n$tokensCss`n$mainCss`n</style>"
$scriptBlock = "<script>`n$jsBundle`n</script>"

$out = [regex]::Replace(
  $template,
  '<link rel="stylesheet" href="styles/tokens\.css" />\s*<link rel="stylesheet" href="styles/main\.css" />',
  [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $styleBlock }
)
$out = [regex]::Replace(
  $out,
  '<!-- Ordered Classic Scripts[\s\S]*?<script defer src="js/app\.js"></script>',
  [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $scriptBlock }
)

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $root 'index.html'), $out, $utf8NoBom)
Write-Output "Built standalone index.html ($($out.Length) chars)"
