# Requerimientos del Sistema EVENTCORE

A continuación se presentan los requerimientos funcionales y no funcionales identificados para el sistema de Gestión de Eventos y Conferencias **EVENTCORE**.

---

# Requerimientos Funcionales

Los requerimientos funcionales describen las acciones, procesos y servicios que el sistema debe proporcionar a los usuarios y administradores.

| Código | Requerimiento | Descripción |
|----------|----------|----------|
| RF-01 | Registro de Usuarios | El sistema permitirá registrar nuevos asistentes proporcionando nombre completo, correo electrónico, contraseña, número de teléfono, organización o institución, cargo o puesto, país de residencia y fotografía de perfil. |
| RF-02 | Confirmación de Correo Electrónico | El sistema enviará un correo de confirmación al usuario registrado para verificar la autenticidad de la dirección de correo proporcionada. |
| RF-03 | Inicio de Sesión | El sistema permitirá que los usuarios ingresen mediante correo electrónico y contraseña previamente registrados. |
| RF-04 | Recuperación de Contraseña | El sistema permitirá a los usuarios recuperar el acceso a su cuenta mediante un procedimiento de restablecimiento de contraseña. |
| RF-05 | Autenticación de Dos Factores | El sistema solicitará un código de verificación adicional para los usuarios administradores durante el inicio de sesión. |
| RF-06 | Gestión de Perfil | El usuario podrá consultar y actualizar su información personal, incluyendo fotografía de perfil y contraseña. |
| RF-07 | Consulta de Eventos | El sistema mostrará los eventos disponibles para los asistentes registrados. |
| RF-08 | Búsqueda de Eventos | El usuario podrá buscar eventos mediante palabras clave relacionadas con el nombre del evento. |
| RF-09 | Filtrado de Eventos | El sistema permitirá filtrar eventos por categoría y modalidad. |
| RF-10 | Consulta de Detalle de Evento | El usuario podrá visualizar información detallada de cada evento, incluyendo descripción, fechas, modalidad, ubicación, capacidad máxima, estado y sesiones asociadas. |
| RF-11 | Inscripción a Eventos | El sistema permitirá a los asistentes inscribirse en eventos disponibles según el tipo de inscripción configurado. |
| RF-12 | Gestión de Solicitudes de Inscripción | El administrador podrá aprobar o rechazar solicitudes de inscripción cuando el evento requiera aprobación previa. |
| RF-13 | Gestión de Invitaciones | El sistema permitirá generar y validar códigos de invitación para eventos restringidos. |
| RF-14 | Gestión de Pagos | El sistema permitirá registrar pagos realizados mediante tarjeta o transferencia bancaria para eventos que lo requieran. |
| RF-15 | Consulta de Mis Eventos | El usuario podrá visualizar los eventos en los que se encuentra inscrito y consultar el estado de sus inscripciones. |
| RF-16 | Gestión de Usuarios | El administrador podrá consultar, buscar, modificar y deshabilitar usuarios registrados en la plataforma. |
| RF-17 | Gestión de Ponentes | El administrador podrá registrar, modificar y administrar la información de los ponentes participantes. |
| RF-18 | Gestión de Eventos | El administrador podrá crear, modificar, publicar, cancelar y finalizar eventos. |
| RF-19 | Gestión de Sesiones | El administrador podrá registrar sesiones dentro de un evento, asignando horarios, ponentes, cupos y recursos asociados. |
| RF-20 | Gestión de Tipos de Entrada | El administrador podrá definir distintos tipos de entrada para un evento, incluyendo precios y disponibilidad. |
| RF-21 | Notificaciones | El sistema enviará notificaciones relacionadas con inscripciones, aprobaciones, pagos y cambios importantes en eventos. |
| RF-22 | Cierre de Sesión | El sistema permitirá finalizar la sesión activa de manera segura. |

---

# Requerimientos No Funcionales

Los requerimientos no funcionales describen restricciones, características de calidad y condiciones técnicas que debe cumplir el sistema.

| Código | Requerimiento | Descripción |
|----------|----------|----------|
| RNF-01 | Seguridad | El sistema deberá proteger la información de los usuarios mediante mecanismos seguros de autenticación y almacenamiento cifrado de contraseñas. |
| RNF-02 | Control de Acceso | El sistema deberá restringir las funcionalidades según el rol asignado a cada usuario (Administrador o Asistente). |
| RNF-03 | Integridad de Datos | El sistema deberá garantizar la consistencia y validez de la información almacenada en la base de datos. |
| RNF-04 | Validación de Información | Los formularios deberán validar los datos ingresados tanto en el frontend como en el backend antes de ser procesados. |
| RNF-05 | Disponibilidad | El sistema deberá encontrarse disponible para los usuarios durante los períodos de operación definidos por la organización. |
| RNF-06 | Rendimiento | El sistema deberá responder a las solicitudes de los usuarios en tiempos adecuados para garantizar una experiencia fluida. |
| RNF-07 | Responsividad | La interfaz deberá adaptarse correctamente a dispositivos móviles, tabletas y computadoras de escritorio. |
| RNF-08 | Usabilidad | El sistema deberá presentar una interfaz intuitiva que facilite la navegación y el aprendizaje por parte de los usuarios. |
| RNF-09 | Escalabilidad | La arquitectura deberá permitir el crecimiento del número de usuarios, eventos e inscripciones sin afectar significativamente el rendimiento. |
| RNF-10 | Arquitectura Cliente-Servidor | El sistema deberá implementar una arquitectura desacoplada basada en frontend y backend comunicados mediante servicios REST. |
| RNF-11 | Compatibilidad | El sistema deberá funcionar correctamente en los principales navegadores web modernos. |
| RNF-12 | Mantenibilidad | El código fuente deberá estar organizado y documentado para facilitar futuras modificaciones y mejoras. |
| RNF-13 | Respaldo de Información | La base de datos deberá permitir la realización de copias de seguridad para evitar pérdida de información. |
| RNF-14 | Registro de Actividades | El sistema deberá registrar acciones relevantes para fines de auditoría y seguimiento. |
| RNF-15 | Borrado Lógico | La eliminación de registros importantes deberá realizarse mediante desactivación lógica para preservar el historial de información. |