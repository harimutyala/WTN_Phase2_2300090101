param([switch]$Distributed)
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
function New-LabPassword {
    $bytes = New-Object byte[] 32
    $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
    $generator.GetBytes($bytes)
    $generator.Dispose()
    [Convert]::ToBase64String($bytes)
}
if (!$env:JWT_SECRET) { $env:JWT_SECRET=New-LabPassword }
foreach ($role in 'ADMIN','FACULTY','STUDENT') {
    $name=$role+'_PASSWORD'
    if (![Environment]::GetEnvironmentVariable($name)) {
        $value=New-LabPassword
        [Environment]::SetEnvironmentVariable($name,$value)
        Write-Host "$role local password $value"
    }
}
if ($Distributed) {
    $env:MONO=$null
    $env:DB_URL=$null
    if (!$env:DB_PASSWORD) {throw 'Set DB_PASSWORD to the campus database password first'}
    $modules='eureka-server','course-service','marks-service','student-service','api-gateway'
} else {
    $env:DB_URL='jdbc:h2:mem:lab'
    $env:DB_PASSWORD=New-LabPassword
    $env:MONO='1'
    $modules=@('monolith')
}
$processes=@()
try {
    foreach ($module in $modules){
        $jar="backend/$module/target/$module-1.0.jar"
        if (!(Test-Path $jar)){throw 'Run mvn -f backend/pom.xml package first'}
        $processes+=Start-Process -FilePath (Join-Path $env:JAVA_HOME "bin/java.exe") -ArgumentList @('-jar',$jar,'--server.address=127.0.0.1','--eureka.instance.hostname=127.0.0.1') -WindowStyle Hidden -RedirectStandardOutput "$module.log" -RedirectStandardError "$module-error.log" -PassThru
    }
    Write-Host 'Wait for startup in the module logs. Press Ctrl+C to end the session.'
    Set-Location frontend
    npm.cmd run dev
} finally {
    Pop-Location
    foreach($process in $processes){if (!$process.HasExited){$process.Kill()}}
}


