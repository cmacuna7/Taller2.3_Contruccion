# Pruebas REST del recurso Rol (guia 1, con NestJS levantado en localhost:3000)
$base = "http://localhost:3000/rol"

# POST: crear rol
$rol = @{
  nombre = "Bibliotecario"
  descripcion = "Gestiona prestamos y catalogo"
  estado = $true
} | ConvertTo-Json
$creado = Invoke-RestMethod -Uri $base -Method Post -ContentType "application/json" -Body $rol
$creado

# GET: listar roles
Invoke-RestMethod -Uri $base -Method Get

# GET: obtener UUID mediante nombre y consultar rol
$lista = Invoke-RestMethod -Uri $base -Method Get
$id = ($lista | Where-Object { $_.nombre -eq "Bibliotecario" }).id_rol
"ID: $id"
Invoke-RestMethod -Uri "$base/$id" -Method Get

# PATCH: actualizar descripcion y comprobar
$datos = @{
  descripcion = "Gestiona prestamos, reservas y catalogo"
} | ConvertTo-Json
Invoke-RestMethod -Uri "$base/$id" -Method Patch -ContentType "application/json" -Body $datos
Invoke-RestMethod -Uri "$base/$id" -Method Get

# DELETE: eliminar rol y comprobar HTTP 404
Invoke-RestMethod -Uri "$base/$id" -Method Delete
try {
  Invoke-RestMethod -Uri "$base/$id" -Method Get
} catch {
  Write-Host "Codigo HTTP:" ([int]$_.Exception.Response.StatusCode)
  Write-Host "Detalle:" $_.ErrorDetails.Message
}

# Validacion: nombre vacio y descripcion demasiado larga -> HTTP 400
$datos = @{
  nombre = ""
  descripcion = ("x" * 256)
} | ConvertTo-Json
try {
  Invoke-RestMethod -Uri $base -Method Post -ContentType "application/json" -Body $datos
} catch {
  Write-Host "Codigo HTTP:" ([int]$_.Exception.Response.StatusCode)
  Write-Host "Detalle:" $_.ErrorDetails.Message
}
