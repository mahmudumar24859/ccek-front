# 1. Clean previous build directory and run a fresh build
Remove-Item -Path "deploy_pkg", "next_cpanel_deploy.zip" -Recurse -ErrorAction SilentlyContinue
npm run build

# 2. Create target deployment directory
New-Item -ItemType Directory -Force -Path deploy_pkg | Out-Null

# 3. Flatten structure if nested under frontend/
if (Test-Path ".next\standalone\frontend") {
    Copy-Item -Path ".next\standalone\frontend\*" -Destination "deploy_pkg" -Recurse -Force
    Get-ChildItem -Path ".next\standalone\frontend" -Hidden | Copy-Item -Destination "deploy_pkg" -Recurse -Force
} else {
    Copy-Item -Path ".next\standalone\*" -Destination "deploy_pkg" -Recurse -Force
    Get-ChildItem -Path ".next\standalone" -Hidden | Copy-Item -Destination "deploy_pkg" -Recurse -Force
}

# 4. FIX: Ensure .next/static is placed correctly inside deploy_pkg/.next/static
New-Item -ItemType Directory -Force -Path "deploy_pkg\.next\static" | Out-Null
Copy-Item -Path ".next\static\*" -Destination "deploy_pkg\.next\static" -Recurse -Force

# 5. Copy public folder to root of deployment
if (Test-Path "public") {
    Copy-Item -Path "public" -Destination "deploy_pkg\public" -Recurse -Force
}

# 6. Compress into zip archive
Compress-Archive -Path "deploy_pkg\*" -DestinationPath "next_cpanel_deploy.zip" -Force
Remove-Item -Path "deploy_pkg" -Recurse -Force

Write-Host "Deployment package created successfully: next_cpanel_deploy.zip" -ForegroundColor Green


#to deploy, run this .\deploy.ps1