# Matriz de casos de prueba: RolService

Laboratorio 02 aplicado a `backend/src/rol/rol.service.ts`. Pruebas en `backend/src/rol/rol.service.spec.ts`, ejecutadas con Jest y mocks del repositorio TypeORM (sin PostgreSQL).

| Caso | Método | Escenario | Mock | Resultado Esperado | Aserción | Resultado |
|------|--------|-----------|------|--------------------|----------|-----------|
| C01 | create | Registro correcto | create devuelve entidad; save resuelve | Devuelve el rol creado y guardado | Repo.create y save llamados; retorno Rol | Pasa |
| C02 | findAll | Lista con roles | find devuelve arreglo con un rol | Devuelve la lista de roles | Retorna la lista; find llamado | Pasa |
| C03 | findAll | Sin roles registrados | find devuelve arreglo vacío | Devuelve lista vacía | Retorna []; find llamado | Pasa |
| C04 | update | Actualización correcta | findOneBy devuelve rol; save devuelve la entidad | Devuelve el rol con los datos actualizados | Retorna nombre = 'Bibliotecario'; save llamado con los cambios | Pasa |
| C05 | update | ID inexistente | findOneBy devuelve null | Lanza NotFoundException | save no llamado | Pasa |
| C06 | findOne | ID inexistente | findOneBy devuelve null | Lanza NotFoundException | Lanza NotFoundException; findOneBy llamado con el id | Pasa |
| C07 | findOne | ID existente | findOneBy devuelve rol | Devuelve el rol encontrado | Retorna el rol; findOneBy llamado con el id | Pasa |
| C08 | remove | Eliminación correcta | findOneBy devuelve rol; remove resuelve | Elimina el rol sin devolver valor | remove llamado con el rol | Pasa |
| C09 | remove | ID inexistente | findOneBy devuelve null | Lanza NotFoundException | remove no llamado | Pasa |
| C10 | create | Error de base de datos al guardar | create devuelve entidad; save rechaza con error | Propaga el error de la base de datos | Lanza Error 'fallo de base de datos' | Pasa |

## Resultado de la ejecución

```
npm test -- rol.service.spec.ts
Tests:       10 passed, 10 total
```

## Regresión (defecto controlado)

Con `findOne` devolviendo `null` en lugar de lanzar `NotFoundException`, fallan C05, C06 y C09. Causas:

- **C06:** la promesa se resuelve en lugar de rechazarse (`Received promise resolved instead of rejected`).
- **C05:** `update` llama a `findOne`, que ahora devuelve `null`; `Object.assign` lanza `TypeError: Cannot convert undefined or null to object`.
- **C09:** `remove` tampoco lanza la excepción, así que falla la comprobación de `rejects`.

Después se restauró el código original y se verificó que es idéntico.

## Cobertura de `rol.service.ts`

| Indicador | Valor |
|-----------|-------|
| % Stmts | 100 |
| % Branch | 83.33 |
| % Funcs | 100 |
| % Lines | 100 |

Meta del laboratorio: al menos 80 % de sentencias y ramas. Cumplida.
