-- Script de Inicializacion de Base de Datos
-- =====================================================

-- Crear la base de datos
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'EVENTCORE')
BEGIN
    CREATE DATABASE EVENTCORE;
END
GO

USE EVENTCORE;
GO

-- TABLA: Usuarios
-- Almacena administradores y asistentes
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Usuarios')
BEGIN
    CREATE TABLE Usuarios (
        id_usuario          INT IDENTITY(1,1) PRIMARY KEY,
        nombre_completo     NVARCHAR(150)   NOT NULL,
        correo_electronico  NVARCHAR(200)   NOT NULL UNIQUE,
        contrasena_hash     NVARCHAR(256)   NOT NULL,
        telefono            NVARCHAR(20)    NOT NULL,
        organizacion        NVARCHAR(200)   NOT NULL,
        cargo               NVARCHAR(100)   NULL,
        pais_residencia     NVARCHAR(100)   NOT NULL,
        fotografia_url      NVARCHAR(500)   NOT NULL,
        rol                 NVARCHAR(20)    NOT NULL DEFAULT 'asistente'
            CHECK (rol IN ('administrador', 'asistente')),
        correo_confirmado   BIT             NOT NULL DEFAULT 0,
        activo              BIT             NOT NULL DEFAULT 1,
        token_confirmacion  NVARCHAR(256)   NULL,
        fecha_creacion      DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion DATETIME2       NOT NULL DEFAULT GETDATE()
    );
END
GO

-- TABLA: Ponentes
-- Catalogo de ponentes (entidad independiente)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Ponentes')
BEGIN
    CREATE TABLE Ponentes (
        id_ponente              INT IDENTITY(1,1) PRIMARY KEY,
        nombre_completo         NVARCHAR(150)   NOT NULL,
        correo_electronico      NVARCHAR(200)   NOT NULL UNIQUE,
        fotografia_url          NVARCHAR(500)   NOT NULL,
        biografia               NVARCHAR(MAX)   NOT NULL,
        area_especializacion    NVARCHAR(200)   NOT NULL,
        organizacion            NVARCHAR(200)   NULL,
        redes_sociales          NVARCHAR(500)   NULL,
        activo                  BIT             NOT NULL DEFAULT 1,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion     DATETIME2       NOT NULL DEFAULT GETDATE()
    );
END
GO

-- TABLA: Eventos
-- Informacion principal de cada evento
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Eventos')
BEGIN
    CREATE TABLE Eventos (
        id_evento               INT IDENTITY(1,1) PRIMARY KEY,
        nombre                  NVARCHAR(200)   NOT NULL,
        descripcion             NVARCHAR(MAX)   NOT NULL,
        fecha_inicio            DATETIME2       NOT NULL,
        fecha_fin               DATETIME2       NOT NULL,
        modalidad               NVARCHAR(20)    NOT NULL
            CHECK (modalidad IN ('presencial', 'virtual', 'hibrida')),
        ubicacion_fisica        NVARCHAR(300)   NULL,
        enlace_transmision      NVARCHAR(500)   NULL,
        categoria               NVARCHAR(30)    NOT NULL
            CHECK (categoria IN ('academico', 'corporativo', 'cultural', 'tecnologico', 'otro')),
        imagen_banner_url       NVARCHAR(500)   NOT NULL,
        capacidad_maxima        INT             NOT NULL
            CHECK (capacidad_maxima > 0),
        estado                  NVARCHAR(20)    NOT NULL DEFAULT 'borrador'
            CHECK (estado IN ('borrador', 'publicado', 'cancelado', 'finalizado')),
        tipo_inscripcion        NVARCHAR(30)    NOT NULL DEFAULT 'abierta'
            CHECK (tipo_inscripcion IN ('abierta', 'con_aprobacion', 'por_invitacion')),
        es_gratuito             BIT             NOT NULL DEFAULT 1,
        id_administrador        INT             NOT NULL,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion     DATETIME2       NOT NULL DEFAULT GETDATE(),

        -- La fecha de fin debe ser posterior a la de inicio
        CONSTRAINT CK_Eventos_Fechas CHECK (fecha_fin > fecha_inicio),

        CONSTRAINT FK_Eventos_Administrador FOREIGN KEY (id_administrador)
            REFERENCES Usuarios(id_usuario)
    );
END
GO

-- TABLA: Sesiones
-- Sesiones individuales dentro de un evento
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Sesiones')
BEGIN
    CREATE TABLE Sesiones (
        id_sesion               INT IDENTITY(1,1) PRIMARY KEY,
        id_evento               INT             NOT NULL,
        titulo                  NVARCHAR(200)   NOT NULL,
        id_ponente              INT             NOT NULL,
        fecha_hora_inicio       DATETIME2       NOT NULL,
        fecha_hora_fin          DATETIME2       NOT NULL,
        sala                    NVARCHAR(150)   NOT NULL,
        cupo_maximo             INT             NOT NULL
            CHECK (cupo_maximo > 0),
        materiales_url          NVARCHAR(500)   NULL,
        activa                  BIT             NOT NULL DEFAULT 1,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),

        -- La hora de fin debe ser posterior a la de inicio
        CONSTRAINT CK_Sesiones_Fechas CHECK (fecha_hora_fin > fecha_hora_inicio),

        CONSTRAINT FK_Sesiones_Evento FOREIGN KEY (id_evento)
            REFERENCES Eventos(id_evento),
        CONSTRAINT FK_Sesiones_Ponente FOREIGN KEY (id_ponente)
            REFERENCES Ponentes(id_ponente)
    );
END
GO

-- TABLA: TarifasEvento
-- Tarifas definidas para cada evento (Early Bird, General, etc.)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TarifasEvento')
BEGIN
    CREATE TABLE TarifasEvento (
        id_tarifa               INT IDENTITY(1,1) PRIMARY KEY,
        id_evento               INT             NOT NULL,
        tipo_entrada            NVARCHAR(30)    NOT NULL
            CHECK (tipo_entrada IN ('early_bird', 'general', 'estudiante', 'sesion_individual', 'vip')),
        descripcion             NVARCHAR(300)   NOT NULL,
        precio                  DECIMAL(10,2)   NOT NULL
            CHECK (precio >= 0),
        disponibilidad_maxima   INT             NULL
            CHECK (disponibilidad_maxima IS NULL OR disponibilidad_maxima > 0),
        activa                  BIT             NOT NULL DEFAULT 1,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_TarifasEvento_Evento FOREIGN KEY (id_evento)
            REFERENCES Eventos(id_evento)
    );
END
GO

-- TABLA: Inscripciones
-- Registro de inscripciones de asistentes a eventos
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Inscripciones')
BEGIN
    CREATE TABLE Inscripciones (
        id_inscripcion          INT IDENTITY(1,1) PRIMARY KEY,
        id_usuario              INT             NOT NULL,
        id_evento               INT             NOT NULL,
        id_tarifa               INT             NOT NULL,
        estado                  NVARCHAR(20)    NOT NULL DEFAULT 'pendiente'
            CHECK (estado IN ('pendiente', 'aprobada', 'rechazada', 'cancelada', 'confirmada')),
        codigo_invitacion       NVARCHAR(100)   NULL,
        carnet_estudiante_url   NVARCHAR(500)   NULL,
        fecha_inscripcion       DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion     DATETIME2       NOT NULL DEFAULT GETDATE(),

        -- Un usuario no puede inscribirse dos veces al mismo evento
        CONSTRAINT UQ_Inscripcion_Usuario_Evento UNIQUE (id_usuario, id_evento),

        CONSTRAINT FK_Inscripciones_Usuario FOREIGN KEY (id_usuario)
            REFERENCES Usuarios(id_usuario),
        CONSTRAINT FK_Inscripciones_Evento FOREIGN KEY (id_evento)
            REFERENCES Eventos(id_evento),
        CONSTRAINT FK_Inscripciones_Tarifa FOREIGN KEY (id_tarifa)
            REFERENCES TarifasEvento(id_tarifa)
    );
END
GO

-- TABLA: InscripcionesSesiones
-- Registro de inscripciones a sesiones individuales
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'InscripcionesSesiones')
BEGIN
    CREATE TABLE InscripcionesSesiones (
        id_inscripcion_sesion   INT IDENTITY(1,1) PRIMARY KEY,
        id_inscripcion          INT             NOT NULL,
        id_sesion               INT             NOT NULL,
        fecha_inscripcion       DATETIME2       NOT NULL DEFAULT GETDATE(),

        -- Un asistente no puede inscribirse dos veces a la misma sesion
        CONSTRAINT UQ_InscripcionSesion UNIQUE (id_inscripcion, id_sesion),

        CONSTRAINT FK_InscSesion_Inscripcion FOREIGN KEY (id_inscripcion)
            REFERENCES Inscripciones(id_inscripcion),
        CONSTRAINT FK_InscSesion_Sesion FOREIGN KEY (id_sesion)
            REFERENCES Sesiones(id_sesion)
    );
END
GO

-- TABLA: TarjetasPago
-- Tarjetas registradas por los asistentes
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'TarjetasPago')
BEGIN
    CREATE TABLE TarjetasPago (
        id_tarjeta              INT IDENTITY(1,1) PRIMARY KEY,
        id_usuario              INT             NOT NULL,
        ultimos_4_digitos       CHAR(4)         NOT NULL
            CHECK (LEN(ultimos_4_digitos) = 4),
        tipo_tarjeta            NVARCHAR(20)    NOT NULL
            CHECK (tipo_tarjeta IN ('debito', 'credito')),
        nombre_titular          NVARCHAR(150)   NOT NULL,
        fecha_expiracion        NVARCHAR(7)     NOT NULL,  -- formato MM/YYYY
        token_tarjeta           NVARCHAR(256)   NOT NULL,  -- token seguro, nunca almacenar numero completo
        activa                  BIT             NOT NULL DEFAULT 1,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion     DATETIME2       NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_Tarjetas_Usuario FOREIGN KEY (id_usuario)
            REFERENCES Usuarios(id_usuario)
    );
END
GO

-- TABLA: Pagos
-- Registro de pagos realizados
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Pagos')
BEGIN
    CREATE TABLE Pagos (
        id_pago                 INT IDENTITY(1,1) PRIMARY KEY,
        id_inscripcion          INT             NOT NULL,
        monto                   DECIMAL(10,2)   NOT NULL
            CHECK (monto > 0),
        metodo_pago             NVARCHAR(30)    NOT NULL
            CHECK (metodo_pago IN ('tarjeta', 'transferencia')),
        estado                  NVARCHAR(20)    NOT NULL DEFAULT 'pendiente'
            CHECK (estado IN ('pendiente', 'confirmado', 'rechazado', 'reembolsado')),
        id_tarjeta              INT             NULL,
        comprobante_url         NVARCHAR(500)   NULL,
        referencia_transaccion  NVARCHAR(200)   NULL,
        fecha_pago              DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion     DATETIME2       NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_Pagos_Inscripcion FOREIGN KEY (id_inscripcion)
            REFERENCES Inscripciones(id_inscripcion),
        CONSTRAINT FK_Pagos_Tarjeta FOREIGN KEY (id_tarjeta)
            REFERENCES TarjetasPago(id_tarjeta)
    );
END
GO

-- TABLA: SolicitudesCancelacion
-- Solicitudes de cancelacion e inscripcion con reembolso
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SolicitudesCancelacion')
BEGIN
    CREATE TABLE SolicitudesCancelacion (
        id_solicitud            INT IDENTITY(1,1) PRIMARY KEY,
        id_inscripcion          INT             NOT NULL,
        motivo                  NVARCHAR(500)   NULL,
        monto_reembolso         DECIMAL(10,2)   NULL
            CHECK (monto_reembolso IS NULL OR monto_reembolso >= 0),
        estado                  NVARCHAR(20)    NOT NULL DEFAULT 'pendiente'
            CHECK (estado IN ('pendiente', 'aprobada', 'rechazada', 'procesada')),
        comprobante_reembolso_url NVARCHAR(500) NULL,
        fecha_solicitud         DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_resolucion        DATETIME2       NULL,

        CONSTRAINT FK_Cancelacion_Inscripcion FOREIGN KEY (id_inscripcion)
            REFERENCES Inscripciones(id_inscripcion)
    );
END
GO

-- TABLA: CodigosInvitacion
-- Codigos de invitacion para inscripcion por invitacion
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'CodigosInvitacion')
BEGIN
    CREATE TABLE CodigosInvitacion (
        id_codigo               INT IDENTITY(1,1) PRIMARY KEY,
        id_evento               INT             NOT NULL,
        codigo                  NVARCHAR(100)   NOT NULL UNIQUE,
        correo_destinatario     NVARCHAR(200)   NOT NULL,
        usado                   BIT             NOT NULL DEFAULT 0,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),
        fecha_uso               DATETIME2       NULL,

        CONSTRAINT FK_Codigos_Evento FOREIGN KEY (id_evento)
            REFERENCES Eventos(id_evento)
    );
END
GO

-- TABLA: NotificacionesCorreo
-- Registro de todos los correos enviados por el sistema.
-- Permite generar reportes de notificaciones enviadas,
-- rastrear reembolsos, confirmaciones, invitaciones, etc.
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'NotificacionesCorreo')
BEGIN
    CREATE TABLE NotificacionesCorreo (
        id_notificacion         INT IDENTITY(1,1) PRIMARY KEY,
        id_usuario              INT             NULL,
        tipo                    NVARCHAR(50)    NOT NULL
            CHECK (tipo IN (
                'confirmacion_correo',
                'inscripcion_aprobada',
                'inscripcion_rechazada',
                'invitacion_evento',
                'pago_confirmado',
                'pago_rechazado',
                'reembolso_procesado',
                'cambio_tarjeta',
                'cancelacion_evento',
                'recordatorio_evento',
                'otro'
            )),
        asunto                  NVARCHAR(300)   NOT NULL,
        destinatario_correo     NVARCHAR(200)   NOT NULL,
        cuerpo_resumen          NVARCHAR(MAX)   NULL,
        estado                  NVARCHAR(20)    NOT NULL DEFAULT 'pendiente'
            CHECK (estado IN ('pendiente', 'enviado', 'fallido')),
        id_entidad_referencia   INT             NULL,
        tipo_entidad_referencia NVARCHAR(50)    NULL
            CHECK (tipo_entidad_referencia IS NULL OR tipo_entidad_referencia IN (
                'evento', 'inscripcion', 'pago', 'cancelacion', 'invitacion'
            )),
        fecha_envio             DATETIME2       NULL,
        fecha_creacion          DATETIME2       NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_Notificaciones_Usuario FOREIGN KEY (id_usuario)
            REFERENCES Usuarios(id_usuario)
    );
END
GO

-- TABLA: LogActividades
-- Log de todas las actividades del sistema
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LogActividades')
BEGIN
    CREATE TABLE LogActividades (
        id_log                  INT IDENTITY(1,1) PRIMARY KEY,
        id_usuario              INT             NULL,
        accion                  NVARCHAR(100)   NOT NULL,
        descripcion             NVARCHAR(500)   NOT NULL,
        entidad_afectada        NVARCHAR(100)   NULL,
        id_entidad_afectada     INT             NULL,
        ip_origen               NVARCHAR(45)    NULL,
        fecha                   DATETIME2       NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_Log_Usuario FOREIGN KEY (id_usuario)
            REFERENCES Usuarios(id_usuario)
    );
END
GO

-- INDICES para mejorar rendimiento
-- =====================================================

CREATE NONCLUSTERED INDEX IX_Eventos_Estado_Fecha
    ON Eventos(estado, fecha_inicio);
GO

CREATE NONCLUSTERED INDEX IX_Sesiones_Evento
    ON Sesiones(id_evento);
GO

CREATE NONCLUSTERED INDEX IX_Sesiones_Ponente
    ON Sesiones(id_ponente, fecha_hora_inicio, fecha_hora_fin);
GO

CREATE NONCLUSTERED INDEX IX_Inscripciones_Usuario
    ON Inscripciones(id_usuario);
GO

CREATE NONCLUSTERED INDEX IX_Inscripciones_Evento
    ON Inscripciones(id_evento);
GO

CREATE NONCLUSTERED INDEX IX_Pagos_Inscripcion
    ON Pagos(id_inscripcion);
GO

CREATE NONCLUSTERED INDEX IX_Log_Fecha
    ON LogActividades(fecha DESC);
GO

CREATE NONCLUSTERED INDEX IX_Notificaciones_Tipo
    ON NotificacionesCorreo(tipo, fecha_creacion);
GO

CREATE NONCLUSTERED INDEX IX_Notificaciones_Usuario
    ON NotificacionesCorreo(id_usuario);
GO

-- DATOS INICIALES
-- Credenciales: admin@eventcore.com / admin
-- =====================================================
INSERT INTO Usuarios (
    nombre_completo,
    correo_electronico,
    contrasena_hash,
    telefono,
    organizacion,
    cargo,
    pais_residencia,
    fotografia_url,
    rol,
    correo_confirmado,
    activo
) VALUES (
    'Administrador EVENTCORE',
    'eventcoreg3@gmail.com',
    '$2a$10$czIGiWEMsAZwe2USiA6BYOrKYyw4DyqysbyZZUfgOhOiK3kgU4ATC',
    '50212345678',
    'EVENTCORE',
    'Administrador del Sistema',
    'Guatemala',
    '/uploads/default-admin.png',
    'administrador',
    1,
    1
);
GO

PRINT '=====================================================';
PRINT 'Base de datos EVENTCORE creada.';
PRINT 'Tablas creadas: 13';
PRINT '  - Usuarios';
PRINT '  - Ponentes';
PRINT '  - Eventos';
PRINT '  - Sesiones';
PRINT '  - TarifasEvento';
PRINT '  - Inscripciones';
PRINT '  - InscripcionesSesiones';
PRINT '  - TarjetasPago';
PRINT '  - Pagos';
PRINT '  - SolicitudesCancelacion';
PRINT '  - CodigosInvitacion';
PRINT '  - NotificacionesCorreo';
PRINT '  - LogActividades';
PRINT 'Admin: admin@eventcore.com / admin';
PRINT '=====================================================';
GO
