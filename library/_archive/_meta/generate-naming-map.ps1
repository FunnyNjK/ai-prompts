$ErrorActionPreference = 'Stop'

Set-Location 'C:/Users/tommy/source/repos/ai-prompts'

$metaDir = 'library/_meta'
New-Item -ItemType Directory -Force -Path $metaDir | Out-Null

$files = Get-ChildItem library -Recurse -File -Filter *.md | Where-Object {
	$_.FullName -notmatch '[\\/](node_modules|_meta)[\\/]'
}

function Get-PathParts([string]$relativePath) {
	return ($relativePath -replace '\\', '/').Split('/')
}

function Get-TargetAi([string[]]$parts) {
	if ($parts -match 'by-tool-and-stack') {
		$index = [Array]::IndexOf($parts, 'by-tool-and-stack')
		if ($index -ge 0 -and $parts.Length -gt ($index + 2)) {
			return $parts[$index + 1]
		}
	}
	if ($parts -match 'by-tool') {
		$index = [Array]::IndexOf($parts, 'by-tool')
		if ($index -ge 0 -and $parts.Length -gt ($index + 1)) {
			return $parts[$index + 1]
		}
	}
	if ($parts -match 'by-stack') {
		$index = [Array]::IndexOf($parts, 'by-stack')
		if ($index -ge 0 -and $parts.Length -gt ($index + 1)) {
			return 'shared'
		}
	}
	if ($parts.Length -ge 2) {
		return $parts[1]
	}
	return 'shared'
}

function Get-Scope([string[]]$parts) {
	if ($parts -match 'by-tool-and-stack') {
		$index = [Array]::IndexOf($parts, 'by-tool-and-stack')
		if ($index -ge 0 -and $parts.Length -gt ($index + 2)) {
			return $parts[$index + 2]
		}
	}
	if ($parts -match 'by-tool') {
		$index = [Array]::IndexOf($parts, 'by-tool')
		if ($index -ge 0 -and $parts.Length -gt ($index + 2)) {
			return $parts[$index + 2]
		}
	}
	if ($parts -match 'by-stack') {
		$index = [Array]::IndexOf($parts, 'by-stack')
		if ($index -ge 0 -and $parts.Length -gt ($index + 1)) {
			return $parts[$index + 1]
		}
	}
	return 'shared'
}

function Get-CanonicalPath([string]$relativePath) {
	$parts = Get-PathParts $relativePath
	if ($parts.Count -lt 3) {
		return $relativePath
	}

	$category = $parts[1]
	$fileName = $parts[-1]
	$targetAi = Get-TargetAi $parts
	$scope = Get-Scope $parts

	if ($relativePath -match '/by-tool-and-stack/') {
		return "library/$category/$targetAi/$scope/$fileName"
	}

	if ($relativePath -match '/by-tool/') {
		return "library/$category/$targetAi/$fileName"
	}

	if ($relativePath -match '/by-stack/') {
		return "library/$category/shared/$scope/$fileName"
	}

	return $relativePath
}

$rows = foreach ($file in $files) {
	$relativePath = [System.IO.Path]::GetRelativePath((Resolve-Path '.').Path, $file.FullName) -replace '\\', '/'
	$content = Get-Content -Raw -Path $file.FullName
	$isAlias = $content -match '^# Alias Document'
	$canonicalPath = if ($isAlias) { $relativePath } else { Get-CanonicalPath $relativePath }
	$action = if ($isAlias) { 'alias' } elseif ($canonicalPath -eq $relativePath) { 'keep' } else { 'rename-folder' }
	$parts = Get-PathParts $relativePath
	[pscustomobject]@{
		CurrentPath = $relativePath
		Category = if ($parts.Length -ge 2) { $parts[1] } else { '' }
		TargetAI = Get-TargetAi $parts
		Scope = Get-Scope $parts
		FileName = $parts[-1]
		IsAlias = $isAlias
		Action = $action
		ProposedCanonicalPath = $canonicalPath
	}
}

$rows | Sort-Object CurrentPath | Export-Csv -NoTypeInformation -Path (Join-Path $metaDir 'naming-map.csv') -Encoding utf8

$summary = $rows | Group-Object Action | Sort-Object Name | ForEach-Object {
	[pscustomobject]@{ Action = $_.Name; Count = $_.Count }
}

$topRenames = @($rows | Where-Object { $_.Action -eq 'rename-folder' } | Sort-Object CurrentPath | Select-Object -First 80)

$lines = @()
$lines += '# Naming Plan'
$lines += ''
$lines += 'Generated on ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
$lines += ''
$lines += '## Summary'
$lines += ''
$lines += '| Action | Count |'
$lines += '|---|---:|'
foreach ($item in $summary) {
	$lines += '| ' + $item.Action + ' | ' + $item.Count + ' |'
}
$lines += ''
$lines += '## Canonical Pattern'
$lines += ''
$lines += 'Canonical paths should follow `library/<category>/<target-ai>/<scope>/<filename>`.'
$lines += ''
$lines += '## Proposed Renames'
$lines += ''
$lines += '| Current Path | Proposed Canonical Path |'
$lines += '|---|---|'
foreach ($row in $topRenames) {
	$lines += '| ' + $row.CurrentPath + ' | ' + $row.ProposedCanonicalPath + ' |'
}
$lines += ''
$lines += '## Notes'
$lines += ''
$lines += '- `keep` means the current path already fits the canonical pattern.'
$lines += '- `alias` means the file is already a provenance-preserving pointer.'
$lines += '- `rename-folder` means the folder hierarchy can be normalized without changing the file role.'

$lines | Set-Content -Path (Join-Path $metaDir 'naming-plan.md') -Encoding utf8

Write-Output "Naming rows: $($rows.Count)"
Write-Output "Aliases seen: $(@($rows | Where-Object { $_.IsAlias }).Count)"
Write-Output "Rename candidates: $(@($rows | Where-Object { $_.Action -eq 'rename-folder' }).Count)"