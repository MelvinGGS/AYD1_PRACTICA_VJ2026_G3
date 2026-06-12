## Comandos para Levantar la Base de Datos

### 1. Levantar los contenedores

```bash
docker-compose up -d
```

Esto levanta dos contenedores:
- `eventcore-db`: SQL Server 2022 en el puerto **1433**
- `eventcore-db-init`: Ejecuta el script `init.sql` y luego se detiene

### 2. Verificar que los contenedores esten corriendo

```bash
docker-compose ps
```

### 3. Verificar los logs de inicializacion

```bash
# Ver logs del servidor
docker logs eventcore-db

# Ver logs de la inicializacion (script SQL)
docker logs eventcore-db-init
```

### 4. Conectarse a SQL Server desde la terminal

```bash
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C
```

Una vez dentro, puedes verificar la base de datos:

```sql
USE EVENTCORE;
GO

SELECT name FROM sys.tables;
GO
```

### 5. Detener los contenedores

```bash
docker-compose down
```

### 6. Detener y eliminar todos los datos (volumenes)

```bash
docker-compose down -v
```

> Esto elimina todos los datos de la base de datos.

### 7. Reconstruir desde cero

Si modificas el `init.sql`, necesitas recrear todo:

```bash
docker-compose down -v
docker-compose up -d
```

## Credenciales de Acceso

### SQL Server (conexion a la BD)

| Parametro | Valor |
|-----------|-------|
| **Host** | `localhost` |
| **Puerto** | `1433` |
| **Usuario** | `sa` |
| **Password** | `G3_EventCore!` |
| **Base de datos** | `EVENTCORE` |


### Administrador de la plataforma web

| Parametro | Valor |
|-----------|-------|
| **Email** | `admin@eventcore.com` |
| **Password** | `admin` |

Este usuario se crea automaticamente con el `init.sql`. El equipo de backend debe implementar hashing en el login.

## Conexion desde el Backend (Go)

La cadena de conexion para el backend en Go:

```
sqlserver://sa:G3_EventCore!@localhost:1433?database=EVENTCORE&encrypt=disable
```

## Tablas Creadas (13)

| # | Tabla | Descripcion |
|---|-------|-------------|
| 1 | `Usuarios` | Administradores y asistentes |
| 2 | `Ponentes` | Catalogo de ponentes |
| 3 | `Eventos` | Informacion de eventos |
| 4 | `Sesiones` | Sesiones dentro de eventos |
| 5 | `TarifasEvento` | Tipos de entrada y precios |
| 6 | `Inscripciones` | Inscripciones a eventos |
| 7 | `InscripcionesSesiones` | Inscripciones a sesiones individuales |
| 8 | `TarjetasPago` | Tarjetas de los asistentes |
| 9 | `Pagos` | Registro de pagos |
| 10 | `SolicitudesCancelacion` | Cancelaciones y reembolsos |
| 11 | `CodigosInvitacion` | Codigos para inscripcion por invitacion |
| 12 | `NotificacionesCorreo` | Registro de correos enviados (confirmaciones, reembolsos, invitaciones) |
| 13 | `LogActividades` | Log de actividades del sistema |

## Verificacion rapida

Despues de levantar los contenedores, espera ~60 segundos y ejecuta:

```bash
# Verificar que la BD se creo
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C -Q "USE EVENTCORE; SELECT name FROM sys.tables;"

# Verificar que el admin existe
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C -Q "USE EVENTCORE; SELECT correo_electronico, rol FROM Usuarios;"
```
