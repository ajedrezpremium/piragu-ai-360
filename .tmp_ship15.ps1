$ErrorActionPreference="Continue"
$lines = Get-Content .env.txt
$map=@{}; foreach($l in $lines){ if($l -match '^([^=#]+)=(.*)$'){ $map[$matches[1].Trim()]=$matches[2].Trim() } }
$gh=$map['GITHUB_TOKEN']
$repo = 'https://ajedrezpremium:' + $gh + '@github.com/ajedrezpremium/piragu-ai-360.git'
git remote set-url origin $repo
git push origin main 2>&1 | ForEach-Object { ($_ | Out-String) -replace [regex]::Escape($gh),'***' }
$code=$LASTEXITCODE
git remote set-url origin 'https://github.com/ajedrezpremium/piragu-ai-360.git'
if($code -eq 0){ Write-Host "PUSH_OK" } else { Write-Host "PUSH_FAIL=$code" }
$vt=$map['VERCEL_TOKEN']; $team='team_IkSysRh3oy6ZVu124kMhE1zH'
$h=@{Authorization="Bearer $vt"; 'Content-Type'='application/json'}
$body = @{ name='piragu-ai-360'; project='prj_TqgTmfBoWRE5sgDLubZSaP0bBvoW'; gitSource=@{type='github'; ref='main'; org='ajedrezpremium'; repo='piragu-ai-360'}; target='production' } | ConvertTo-Json -Depth 5
try { $d = Invoke-RestMethod -Method Post -Uri "https://api.vercel.com/v13/deployments?teamId=$team" -Headers $h -Body $body; Write-Host "DEPLOY_ID=$($d.id) READY=$($d.readyState)" } catch { $resp=$_.ErrorDetails.Message; Write-Host "DEPLOY_ERR=$resp" }
