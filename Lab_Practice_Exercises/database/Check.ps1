# Test scripts against a new private, non-networked Windows MySQL instance.
param([string]$Bin="C:\Program Files\MySQL\MySQL Server 8.0\bin")
$ErrorActionPreference="Stop"
$instance="Campus"+[guid]::NewGuid().ToString("N")
$data=Join-Path $env:TEMP $instance
$server=Join-Path $Bin 'mysqld.exe'
$client=Join-Path $Bin 'mysql.exe'
$connection=@('--no-defaults','--protocol=MEMORY',"--shared-memory-base-name=$instance",'-uroot')
& $server --no-defaults --initialize-insecure "--datadir=$data"
if ($LASTEXITCODE) {throw "Initialization failed"}
$process=Start-Process -WindowStyle Hidden -PassThru -FilePath $server -ArgumentList @('--no-defaults',"--datadir=`"$data`"",'--skip-networking','--mysqlx=OFF','--shared-memory',"--shared-memory-base-name=$instance")
try {
    Start-Sleep 10
    if ($process.HasExited) {throw "Server failed to start"}
    $sql="CREATE USER 'campus'@'%' ACCOUNT LOCK;`n"+(Get-Content "$PSScriptRoot/init.sql" -Raw)+@"
INSERT INTO studentdb.student(student_name,department,email,marks) VALUES ('Mira','CS','mira@example.org',82);
INSERT INTO coursedb.course(course_name) VALUES ('Java');
INSERT INTO marksdb.mark(student_id,course_id,score) VALUES (1,1,90);
"@
    $sql+"`n"+(Get-Content "$PSScriptRoot/verify.sql" -Raw) | & $client @connection
    if ($LASTEXITCODE) {throw "SQL check failed"}
} finally {
    if (!$process.HasExited) {
        & $client @connection -e SHUTDOWN
        if (!$process.WaitForExit(30000)) {$process.Kill()}
    }
    Write-Host "Temporary test files: $data"
}

