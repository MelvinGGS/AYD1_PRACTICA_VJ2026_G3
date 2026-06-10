# Historias de Usuario

**Análisis y Diseño de Sistemas 1**

Facultad de Ingeniería

Universidad de San Carlos de Guatemala

**Grupo 3**

**Primer Semestre 2026**

---

## Módulo de Autenticación

### HU-001 Registro de Usuario

**Como:** visitante de la plataforma

**Quiero:** crear una cuenta proporcionando mis datos personales

**Para:** poder acceder a los eventos disponibles y realizar inscripciones.

#### Criterios de Aceptación

- El sistema debe solicitar nombre completo, correo electrónico, contraseña, número de teléfono, organización o institución, cargo o puesto (opcional), país de residencia y fotografía de perfil.
- Todos los campos obligatorios deben completarse antes de enviar el formulario.
- El correo electrónico debe tener un formato válido.
- La contraseña debe contener al menos 8 caracteres.
- La fotografía de perfil debe aceptar únicamente archivos JPG, JPEG o PNG.
- El sistema debe mostrar mensajes de validación cuando existan campos vacíos o incorrectos.
- Al finalizar el registro, el usuario debe poder iniciar sesión utilizando sus credenciales.

**Prioridad:** Alta

**Story Points:** 5

---

### HU-002 Inicio de Sesión

**Como:** usuario registrado

**Quiero:** ingresar mis credenciales

**Para:** acceder a las funcionalidades disponibles de la plataforma.

#### Criterios de Aceptación

- El sistema debe solicitar correo electrónico y contraseña.
- Ambos campos son obligatorios.
- El correo debe tener un formato válido.
- El sistema debe mostrar mensajes de error cuando existan datos faltantes.
- El sistema debe validar las credenciales antes de permitir el acceso.
- Si las credenciales son válidas, el usuario debe ser redireccionado al módulo de eventos.

**Prioridad:** Alta

**Story Points:** 3

---

## Módulo de Exploración de Eventos

### HU-003 Consultar Eventos Disponibles

**Como:** usuario registrado

**Quiero:** visualizar los eventos disponibles

**Para:** conocer las actividades a las que puedo inscribirme.

#### Criterios de Aceptación

- El sistema debe mostrar una lista de eventos disponibles.
- Cada evento debe mostrar imagen, nombre, descripción, categoría y modalidad.
- La información debe mostrarse en tarjetas organizadas visualmente.
- El usuario debe poder acceder a los detalles de cualquier evento.

**Prioridad:** Alta

**Story Points:** 5

---

### HU-004 Buscar Eventos

**Como:** usuario registrado

**Quiero:** buscar eventos mediante un texto

**Para:** encontrar rápidamente un evento específico.

#### Criterios de Aceptación

- El sistema debe proporcionar un campo de búsqueda.
- La búsqueda debe realizarse por nombre del evento.
- Los resultados deben actualizarse automáticamente.
- Si no existen coincidencias, el sistema debe indicarlo al usuario.

**Prioridad:** Media

**Story Points:** 3

---

### HU-005 Filtrar Eventos

**Como:** usuario registrado

**Quiero:** aplicar filtros de búsqueda

**Para:** visualizar únicamente los eventos de mi interés.

#### Criterios de Aceptación

- El usuario debe poder filtrar por categoría.
- El usuario debe poder filtrar por modalidad.
- Los filtros aplicados deben mostrarse visualmente.
- Debe existir la opción de eliminar filtros individuales.
- Debe existir la opción de limpiar todos los filtros.

**Prioridad:** Media

**Story Points:** 5

---

### HU-006 Consultar Ayuda del Módulo

**Como:** usuario registrado

**Quiero:** consultar una guía rápida

**Para:** comprender cómo utilizar el módulo de eventos.

#### Criterios de Aceptación

- Debe existir un botón de ayuda visible.
- El sistema debe mostrar instrucciones paso a paso.
- El usuario debe poder cerrar la ayuda cuando lo desee.

**Prioridad:** Baja

**Story Points:** 2

---

## Módulo de Detalle de Evento

### HU-007 Consultar Detalle de Evento

**Como:** usuario registrado

**Quiero:** visualizar información detallada de un evento

**Para:** decidir si deseo inscribirme.

#### Criterios de Aceptación

- El sistema debe mostrar nombre del evento.
- Debe mostrar descripción.
- Debe mostrar categoría y modalidad.
- Debe mostrar fecha de inicio y fecha de finalización.
- Debe mostrar ubicación o enlace de transmisión.
- Debe mostrar capacidad máxima.
- Debe mostrar estado del evento.
- Debe mostrar las sesiones asociadas al evento.

**Prioridad:** Alta

**Story Points:** 5

---

### HU-008 Consultar Sesiones del Evento

**Como:** usuario registrado

**Quiero:** visualizar las sesiones disponibles dentro de un evento

**Para:** conocer el contenido y programación del mismo.

#### Criterios de Aceptación

- Cada sesión debe mostrar título.
- Debe mostrar ponente asignado.
- Debe mostrar horario.
- Debe mostrar sala o enlace.
- Debe mostrar cupo disponible.

**Prioridad:** Media

**Story Points:** 5

---

## Módulo de Inscripción

### HU-009 Inscribirse a un Evento

**Como:** usuario registrado

**Quiero:** inscribirme a un evento

**Para:** participar en las actividades programadas.

#### Criterios de Aceptación

- El sistema debe permitir confirmar la inscripción.
- Debe mostrar una ventana de confirmación.
- Debe indicar el tipo de inscripción configurado.
- Debe continuar al proceso correspondiente según el tipo de inscripción.

**Prioridad:** Alta

**Story Points:** 8

---

### HU-010 Inscripción por Invitación

**Como:** usuario invitado

**Quiero:** ingresar un código de invitación

**Para:** acceder a eventos restringidos.

#### Criterios de Aceptación

- El sistema debe solicitar el código de invitación.
- El código debe validarse antes de continuar.
- Si el código es inválido, debe mostrarse un mensaje de error.

**Prioridad:** Media

**Story Points:** 5

---

### HU-011 Solicitar Aprobación de Inscripción

**Como:** usuario registrado

**Quiero:** enviar una solicitud de inscripción

**Para:** participar en eventos que requieren aprobación administrativa.

#### Criterios de Aceptación

- El sistema debe registrar la solicitud.
- El estado inicial debe ser Pendiente.
- El usuario debe poder visualizar dicho estado.

**Prioridad:** Media

**Story Points:** 5

---

## Módulo de Pago

### HU-012 Realizar Pago con Tarjeta

**Como:** usuario inscrito

**Quiero:** pagar mi inscripción mediante tarjeta

**Para:** confirmar mi participación en el evento.

#### Criterios de Aceptación

- El sistema debe mostrar un resumen de la compra.
- Debe permitir seleccionar tarjeta de crédito o débito.
- Debe confirmar la operación realizada.
- Debe actualizar el estado de la inscripción.

**Prioridad:** Alta

**Story Points:** 8

---

### HU-013 Realizar Pago por Transferencia

**Como:** usuario inscrito

**Quiero:** enviar un comprobante de transferencia

**Para:** completar el pago de mi inscripción.

#### Criterios de Aceptación

- El sistema debe mostrar los datos bancarios.
- Debe permitir adjuntar un comprobante.
- El sistema debe indicar que el comprobante fue enviado correctamente.
- El estado debe quedar pendiente de validación.

**Prioridad:** Media

**Story Points:** 5

---

## Módulo Mis Eventos

### HU-014 Consultar Mis Eventos

**Como:** usuario registrado

**Quiero:** visualizar mis eventos inscritos

**Para:** dar seguimiento a mi participación.

#### Criterios de Aceptación

- El sistema debe mostrar los eventos inscritos.
- Debe mostrar fecha, modalidad y categoría.
- Debe mostrar el estado de inscripción.
- Debe mostrar el método de pago utilizado.

**Prioridad:** Alta

**Story Points:** 5

---

### HU-015 Cancelar Inscripción

**Como:** usuario inscrito

**Quiero:** cancelar mi inscripción

**Para:** dejar de participar en un evento.

#### Criterios de Aceptación

- El sistema debe solicitar confirmación.
- El evento debe eliminarse de la lista de eventos inscritos.
- El sistema debe mostrar un mensaje informativo sobre la cancelación.

**Prioridad:** Media

**Story Points:** 5

---

## Módulo Perfil

### HU-016 Consultar Perfil

**Como:** usuario registrado

**Quiero:** visualizar mi información personal

**Para:** verificar mis datos dentro del sistema.

#### Criterios de Aceptación

- El sistema debe mostrar fotografía de perfil.
- Debe mostrar nombre completo.
- Debe mostrar correo electrónico.
- Debe mostrar teléfono.
- Debe mostrar organización o institución.
- Debe mostrar cargo o puesto.
- Debe mostrar país de residencia.

**Prioridad:** Alta

**Story Points:** 3

---

### HU-017 Editar Perfil

**Como:** usuario registrado

**Quiero:** actualizar mi información personal

**Para:** mantener mis datos actualizados.

#### Criterios de Aceptación

- El sistema debe permitir modificar los datos registrados.
- Debe validar los campos obligatorios.
- Debe permitir guardar los cambios realizados.
- Debe permitir cancelar la edición.

**Prioridad:** Media

**Story Points:** 5

---

### HU-018 Cambiar Contraseña

**Como:** usuario registrado

**Quiero:** actualizar mi contraseña

**Para:** mejorar la seguridad de mi cuenta.

#### Criterios de Aceptación

- El sistema debe solicitar contraseña actual.
- Debe solicitar nueva contraseña.
- Debe solicitar confirmación de contraseña.
- La nueva contraseña debe contener mínimo 8 caracteres.
- Ambas contraseñas deben coincidir.
- Deben mostrarse mensajes de validación cuando existan errores.

**Prioridad:** Alta

**Story Points:** 5

---

### HU-019 Actualizar Fotografía de Perfil

**Como:** usuario registrado

**Quiero:** cambiar mi fotografía de perfil

**Para:** personalizar mi cuenta.

#### Criterios de Aceptación

- El sistema debe permitir seleccionar una imagen.
- Debe aceptar archivos JPG, JPEG y PNG.
- Debe mostrar una vista previa de la imagen seleccionada.
- Debe permitir guardar los cambios realizados.

**Prioridad:** Baja

**Story Points:** 3

---

### HU-020 Cerrar Sesión

**Como:** usuario autenticado

**Quiero:** cerrar mi sesión

**Para:** finalizar el acceso a la plataforma de forma segura.

#### Criterios de Aceptación

- Debe existir una opción visible para cerrar sesión.
- El sistema debe finalizar la sesión actual.
- El usuario debe ser redireccionado a la pantalla de inicio de sesión.

**Prioridad:** Alta

**Story Points:** 2