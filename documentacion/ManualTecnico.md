<div align="center">

# EVENTCORE

### Sistema de Gestión de Eventos y Conferencias

---

### Manual Técnico

**Análisis y Diseño de Sistemas 1**

Facultad de Ingeniería

Universidad de San Carlos de Guatemala

**Grupo 3**

**Primer Semestre 2026**

---

### Equipo de Desarrollo

| Integrante | Carné |
|------------|--------|
| Melvin Geovanni García Sumalá | 202300712 |
| Maria Fernanda Morales Lima | 202300378 |
| Josue David Figueroa Acosta  | 202307378 |
| Bryan Alejandro Anona Paredes | 202307272 |
| Susana Paola González Contreras | 202000576 |



</div>
<br>

---

<div align="center">

# Contenido

</div>

<div align="justify">

1. Información General
2. Objetivos
3. Tecnologías Utilizadas
4. Arquitectura
5. Estructura del Proyecto
6. Instalación y Configuración
7. Base de Datos
8. Comunicación Frontend-Backend
9. GitFlow
10. Merge Conflicts
11. Principios de Nielsen
12. Pruebas
13. Problemas y Soluciones
14. Despliegue
15. Conclusiones
16. Anexos
</div>

<br>

---

<div align="center">

# 1. Información General

</div>

<div align="justify">

EVENTCORE es una plataforma web desarrollada para la gestión de eventos y conferencias.

Permite administrar usuarios, eventos, sesiones, inscripciones y pagos desde una interfaz intuitiva.
</div>

<br>

---
<div align="center">

# 2. Objetivos

</div>

<div align="justify">

### Objetivo General
Desarrollar una plataforma que facilite la organización y administración de eventos.

### Objetivos Específicos
- Gestionar usuarios.
- Administrar eventos.
- Gestionar sesiones.
- Controlar inscripciones.
- Aplicar principios de UX/UI.

</div>

<br>

---
<div align="center">

# 3. Tecnologías Utilizadas

</div>

<div align="justify">

| Tecnología | Uso |
|------------|-----|
| React | Desarrollo de la interfaz de usuario (Frontend) mediante componentes reutilizables y navegación dinámica. |
| React Router DOM | Gestión de rutas y navegación entre las diferentes vistas del sistema. |
| Bootstrap | Desarrollo de interfaces responsivas y utilización de componentes visuales prediseñados. |
| CSS3 | Personalización de estilos, colores, tipografías y diseño visual de la aplicación. |
| Fetch API | Comunicación entre el Frontend y el Backend mediante solicitudes HTTP. |
| Go | Desarrollo de la lógica de negocio y servicios del Backend. |
| SQL Server | Almacenamiento y gestión de la información del sistema mediante una base de datos relacional. |
| JWT (JSON Web Token) | Autenticación y autorización de usuarios mediante tokens de acceso seguros. |
| Middleware CORS | Permitir la comunicación entre el Frontend y Backend ubicados en diferentes dominios o puertos. |
| Git | Control de versiones y seguimiento de cambios durante el desarrollo. |
| GitHub | Gestión colaborativa del repositorio y administración del código fuente. |

<br>

## Justificación de las Tecnologías Utilizadas

Durante el desarrollo de EVENTCORE se seleccionaron distintas tecnologías considerando factores como facilidad de aprendizaje, compatibilidad entre herramientas, rendimiento y facilidad de mantenimiento.

#### React

    Se eligió React para el desarrollo del Frontend debido a que nos permite construir interfaces modernas utilizando componentes reutilizables. Esto nos facilitó la organización del proyecto y nos permitió dividir el trabajo entre los integrantes del equipo. Además, React ofrece una navegación dinámica que mejora la experiencia del usuario al utilizar la plataforma.

#### React Router DOM

    Se utilizó React Router DOM para administrar la navegación entre las diferentes páginas del sistema, permitiendo cambiar entre vistas sin necesidad de recargar completamente la aplicación. Esto hizo posible implementar módulos como inicio de sesión, registro, exploración de eventos, perfil de usuario y administración.

#### Bootstrap

    Bootstrap fue utilizado para agilizar el diseño de la interfaz gráfica. Gracias a sus componentes prediseñados fue posible implementar formularios, tablas, botones, tarjetas y menús responsivos de manera más rápida. Además, nos permitió adaptar la aplicación a diferentes tamaños de pantalla sin realizar grandes modificaciones.

#### CSS3

    Se utilizó CSS3 para personalizar la apariencia visual del sistema, aplicando la identidad gráfica definida para EVENTCORE. Esto nos permitió trabajar con una paleta de colores ya elegida, estilos personalizados y una mejor presentación de la información.

#### Fetch API

    Para la comunicación entre el Frontend y el Backend se utilizó Fetch API. Esta herramienta se encuentra integrada en JavaScript y permite realizar solicitudes HTTP sin necesidad de instalar librerías adicionales. Su uso simplificó la comunicación con los servicios desarrollados en el Backend.

#### Go

    Se seleccionó Go para el desarrollo del Backend debido a su rendimiento, simplicidad y capacidad para manejar múltiples solicitudes concurrentes. Además, Go posee una sintaxis clara y eficiente, lo que facilitó la implementación de servicios REST para la gestión de usuarios, eventos, sesiones e inscripciones.

#### SQL Server

    SQL Server fue elegido como sistema gestor de base de datos por su estabilidad, seguridad y capacidad para manejar información relacional de forma eficiente. Esta herramienta permitió almacenar de manera organizada los datos relacionados con usuarios, eventos, pagos, sesiones y registros del sistema.

#### JWT (JSON Web Token)

    JWT fue utilizado para implementar mecanismos de autenticación y autorización. Su principal ventaja es que permite identificar a los usuarios mediante tokens seguros sin necesidad de almacenar sesiones activas en el servidor.

#### Middleware CORS

    Se implementó un middleware CORS para permitir la comunicación entre el Frontend y el Backend, ya que durante el desarrollo ambos sistemas se ejecutaban en diferentes puertos. Esto evitó restricciones de seguridad impuestas por los navegadores.

#### Git

    Git fue utilizado para el control de versiones del proyecto. Gracias a esta herramienta fue posible llevar un historial de cambios, trabajar mediante ramas y resolver conflictos durante el desarrollo colaborativo.

#### GitHub

    GitHub permitió centralizar el código fuente y facilitar el trabajo en equipo. Mediante el uso de ramas, pull requests y revisiones de código, los integrantes pudieron colaborar de forma organizada y mantener un control adecuado sobre las modificaciones realizadas.

### Conclusión

La combinación de estas tecnologías nos permitió desarrollar una solución moderna, escalable y organizada. Además, nos facilitó la colaboración entre los integrantes del equipo y nos proporcionó una base sólida para futuras mejoras del sistema EVENTCORE.

</div>

<br>

---
<div align="center">

# 4. Arquitectura

</div>

<div align="justify">

La arquitectura implementada sigue el modelo cliente-servidor. El usuario interactúa con una interfaz desarrollada en React, la cual consume servicios REST mediante Fetch API. Las solicitudes son procesadas por el Backend desarrollado en Go, encargado de la lógica de negocio, autenticación mediante JWT y validaciones correspondientes. Finalmente, la información es almacenada y consultada desde SQL Server.


</div>

<div align="center">

![Arquitectura](imagManualT/ArquitecturaSistema.drawio.png)

**Figura 1. Arquitectura general del sistema.**

</div>

<br>

---

<div align="center">

# 5. Estructura del Proyecto

</div>

<div align="justify">

La estructura del proyecto fue dividida en dos componentes principales: Frontend y Backend.

El Frontend fue desarrollado utilizando React y se organizó mediante componentes reutilizables, páginas, estilos y rutas para facilitar el mantenimiento y escalabilidad de la aplicación.

Por otra parte, el Backend fue desarrollado utilizando Go y se estructuró mediante controladores, modelos, servicios y middleware, permitiendo separar adecuadamente las responsabilidades de cada módulo.

Esta organización permitió distribuir el trabajo entre los integrantes del equipo, mejorar la legibilidad del código y facilitar futuras modificaciones al sistema.

### Descripción de Directorios

| Directorio / Archivo | Descripción |
|----------------------|-------------|
| backend | Contiene toda la lógica del servidor desarrollada en Go. |
| backend/config | Archivos de configuración de la aplicación y conexión a servicios. |
| backend/handlers | Controladores encargados de recibir y procesar las solicitudes HTTP. |
| backend/middlewares | Middleware utilizados para autenticación, autorización y configuración CORS. |
| backend/models | Estructuras de datos y modelos utilizados por el sistema. |
| backend/routes | Definición de rutas y endpoints de la API REST. |
| backend/utils | Funciones auxiliares utilizadas en diferentes módulos del Backend. |
| backend/main.go | Punto de entrada principal de la aplicación Backend. |
| database | Contiene los recursos relacionados con la base de datos. |
| database/init.sql | Script encargado de crear e inicializar la base de datos. |
| database/docker-compose.yml | Configuración para desplegar la base de datos mediante Docker. |
| documentacion | Carpeta destinada al almacenamiento de documentación del proyecto. |
| frontend | Contiene toda la aplicación cliente desarrollada en React. |
| frontend/public | Archivos públicos accesibles directamente desde el navegador. |
| frontend/src | Código fuente principal del Frontend. |
| frontend/src/assets | Recursos estáticos como imágenes, iconos y archivos multimedia. |
| frontend/src/componentes | Componentes reutilizables utilizados en diferentes vistas del sistema. |
| frontend/src/datos | Datos temporales o simulados utilizados durante el desarrollo. |
| frontend/src/estilos | Archivos CSS personalizados para la interfaz gráfica. |
| frontend/src/paginas | Vistas principales de la aplicación. |
| frontend/src/paginas/admin | Módulos y vistas destinadas al administrador. |
| frontend/src/paginas/usuario | Módulos y vistas destinadas a los asistentes o usuarios finales. |
| frontend/src/paginas/usuario/autenticacion | Pantallas relacionadas con inicio de sesión, registro y recuperación de acceso. |
| frontend/src/paginas/usuario/contenido | Pantallas relacionadas con eventos, perfil e inscripciones. |
| frontend/src/rutas | Configuración de rutas y navegación de la aplicación. |
| frontend/src/App.jsx | Componente principal del Frontend. |
| frontend/src/main.jsx | Punto de entrada de la aplicación React. |
| package-lock.json | Archivo que registra las versiones exactas de las dependencias instaladas. |
| eslint.config.js | Configuración de reglas de calidad y análisis estático del código. |
| index.html | Archivo HTML principal donde se monta la aplicación React. |

</div>

<br>

<div align="center">

![Estructura](imagManualT/estructura-proyecto.png)

**Figura 2. Organización del proyecto.**

</div>

<br>

---
<div align="center">

# 6. Instalación y Configuración

</div>

<div align="justify">

## 6.1 Requisitos Previos

Antes de ejecutar el sistema es necesario contar con las siguientes herramientas instaladas.

### Frontend

* Node.js v20 o superior
* npm
* Git
* Visual Studio Code

### Backend

* Go 1.24 o superior
* Git
* Visual Studio Code

### Base de Datos

* Docker Desktop
* Docker Compose
* SQL Server 2022

---

## 6.2 Instalación del Frontend

### Clonar el repositorio

```bash
git clone https://github.com/MelvinGGS/AYD1_PRACTICA_VJ2026_G3
```

### Ingresar al proyecto

```bash
cd frontend
```

### Instalar dependencias

```bash
npm install
```

### Instalar Bootstrap

```bash
npm install bootstrap
```

### Instalar React Router DOM

```bash
npm install react-router-dom
```

### Ejecutar la aplicación

```bash
npm run dev
```

La aplicación se ejecutará por defecto en:

```text
http://localhost:5173
```

> Nota: La carpeta node_modules no debe incluirse dentro del repositorio.

---

## 6.3 Instalación del Backend

### Ingresar al directorio backend

```bash
cd backend
```

### Descargar dependencias

```bash
go mod tidy
```

### Ejecutar el servidor

```bash
go run main.go
```

---

## 6.4 Configuración de la Base de Datos

La base de datos se ejecuta mediante contenedores Docker.

### Levantar contenedores

```bash
docker-compose up -d
```

Los contenedores creados son:

* eventcore-db
* eventcore-db-init

### Verificar estado

```bash
docker-compose ps
```

---

## 6.5 Acceso a SQL Server

### Conectarse desde la terminal

```bash
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C
```

### Verificar la base de datos

```sql
USE EVENTCORE;
GO

SELECT name FROM sys.tables;
GO
```

---

## 6.6 Detener los Contenedores

### Detener servicios

```bash
docker-compose down
```

### Eliminar contenedores y volúmenes

```bash
docker-compose down -v
```

> Esta acción elimina todos los datos almacenados en la base de datos.

---

## 6.7 Reconstrucción de la Base de Datos

Si se modifica el archivo init.sql es necesario reconstruir completamente el entorno.

```bash
docker-compose down -v
docker-compose up -d
```

---

## 6.8 Credenciales de la Base de Datos

| Parámetro     | Valor         |
| ------------- | ------------- |
| Host          | localhost     |
| Puerto        | 1433          |
| Usuario       | sa            |
| Password      | G3_EventCore! |
| Base de Datos | EVENTCORE     |

---

## 6.9 Conexión desde el Backend

Cadena de conexión utilizada por el Backend desarrollado en Go:

```text
sqlserver://sa:G3_EventCore!@localhost:1433?database=EVENTCORE&encrypt=disable
```

---

## 6.10 Tablas Principales del Sistema

| #  | Tabla                  | Descripción                                 |
| -- | ---------------------- | ------------------------------------------- |
| 1  | Usuarios               | Información de administradores y asistentes |
| 2  | Ponentes               | Catálogo de ponentes                        |
| 3  | Eventos                | Información general de eventos              |
| 4  | Sesiones               | Sesiones asociadas a eventos                |
| 5  | TarifasEvento          | Tipos de entrada y precios                  |
| 6  | Inscripciones          | Registro de asistentes                      |
| 7  | InscripcionesSesiones  | Inscripciones por sesión                    |
| 8  | TarjetasPago           | Información de tarjetas                     |
| 9  | Pagos                  | Registro de pagos                           |
| 10 | SolicitudesCancelacion | Solicitudes de cancelación                  |
| 11 | CodigosInvitacion      | Códigos para eventos restringidos           |
| 12 | NotificacionesCorreo   | Registro de correos enviados                |
| 13 | LogActividades         | Historial de actividades del sistema        |

---

## 6.11 Verificación del Sistema

### Verificar tablas creadas

```bash
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C -Q "USE EVENTCORE; SELECT name FROM sys.tables;"
```

### Verificar usuarios registrados

```bash
docker exec -it eventcore-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "G3_EventCore!" -C -Q "USE EVENTCORE; SELECT correo_electronico, rol FROM Usuarios;"
```

---

## 6.12 Comunicación Frontend - Backend

La comunicación entre el Frontend desarrollado en React y el Backend desarrollado en Go se realiza mediante Fetch API utilizando servicios REST.

Las solicitudes son intercambiadas utilizando el formato JSON.

Para permitir la comunicación entre aplicaciones ejecutadas en diferentes puertos se implementó un Middleware CORS personalizado en el Backend.

## Ejemplo de Comunicación Frontend - Backend

La comunicación entre el Frontend desarrollado en React y el Backend desarrollado en Go se realiza mediante solicitudes HTTP utilizando la API nativa Fetch de JavaScript.

A continuación se muestra un ejemplo utilizado para realizar el inicio de sesión de un usuario:

```javascript
fetch("http://localhost:3001/api/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    correo_electronico: correo,
    contrasena: password
  })
});
```

En este ejemplo el Frontend envía las credenciales ingresadas por el usuario al Backend para que sean validadas. Posteriormente el servidor responde indicando si el acceso fue autorizado o rechazado.

### Funciones del Middleware CORS

* Permite solicitudes GET, POST, PUT, DELETE y OPTIONS.
* Permite encabezados Content-Type y Authorization.
* Gestiona solicitudes preflight OPTIONS.
* Facilita la integración entre Frontend y Backend durante el desarrollo.


Implementación utilizada:

```go
func CorsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}
```

Este middleware permite:

* Solicitudes GET, POST, PUT, DELETE y OPTIONS.
* Encabezados Content-Type y Authorization.
* Solicitudes preflight OPTIONS.
* Comunicación entre aplicaciones ejecutadas en diferentes puertos.

## Implementación de JWT

Para garantizar la seguridad del sistema se implementó autenticación mediante JSON Web Token (JWT).

JWT permite identificar de manera segura a los usuarios autenticados sin necesidad de almacenar sesiones activas en el servidor.

---

## 6.13 Observaciones

* Ejecutar primero la base de datos antes de iniciar el Backend.
* Verificar que el puerto 1433 esté disponible.
* Verificar que el puerto 5173 esté disponible para React.
* Mantener actualizadas las dependencias mediante npm install y go mod tidy.

</div>

<br>

---

<div align="center">

# 7. Base de Datos

</div>


<div align="center">

![DER](imagManualT/Diagrama-er.jpeg)

**Figura 3. Diagrama entidad relación.**

</div>

<div align="justify">

El Diagrama Entidad Relación (DER) representa la estructura lógica de la base de datos utilizada por el sistema EVENTCORE. En él se muestran las entidades principales, sus atributos y las relaciones existentes entre ellas.

Las entidades más importantes del sistema son:

- **Usuarios:** almacena la información de administradores y asistentes registrados.
- **Eventos:** contiene la información general de cada evento.
- **Sesiones:** registra las sesiones o actividades asociadas a un evento.
- **Ponentes:** almacena la información de los expositores participantes.
- **Inscripciones:** registra la participación de los asistentes en los eventos.
- **Pagos:** almacena la información relacionada con los pagos realizados.
- **TarjetasPago:** registra los métodos de pago asociados a los usuarios.
- **CodigosInvitacion:** permite gestionar eventos con acceso restringido.
- **NotificacionesCorreo:** conserva el historial de correos enviados por el sistema.

La estructura fue diseñada siguiendo principios de normalización para reducir la redundancia de datos y mantener la integridad de la información. Además, las relaciones entre entidades permiten garantizar la consistencia de los registros durante las operaciones de creación, actualización y consulta realizadas por el sistema.

</div>

<br>

---

<div align="center">

# 8. GitFlow

</div>

<div align="justify">

Durante el desarrollo de EVENTCORE se utilizó la metodología GitFlow para organizar el trabajo colaborativo entre los integrantes del equipo. Esta estrategia permitió mantener un control adecuado de versiones, reducir conflictos durante la integración de cambios y facilitar el seguimiento del progreso del proyecto.

Las ramas principales utilizadas fueron:

- **main:** contiene las versiones estables y listas para entrega del proyecto.
- **develop:** utilizada para integrar las funcionalidades desarrolladas por todos los integrantes antes de ser incorporadas a la rama principal.
- **feature/***: empleada para desarrollar funcionalidades específicas de manera aislada, por ejemplo, módulos de autenticación, gestión de eventos o perfil de usuario.
- **release/***: utilizada para preparar versiones previas a una entrega o presentación del proyecto.

<div align="center">

![GitFlow](imagManualT/gitflow.jpeg)

**Figura 4. Flujo GitFlow utilizado durante el desarrollo de EVENTCORE.**

</div>

### Flujo de Trabajo Implementado

1. Cada integrante creó una rama **feature** para desarrollar una funcionalidad específica.
2. Los cambios fueron confirmados localmente mediante commits descriptivos.
3. Una vez finalizada la funcionalidad, se realizó un Pull Request hacia la rama **develop**.
4. Los cambios fueron revisados por los integrantes del equipo antes de ser integrados.
5. Cuando se completó un conjunto de funcionalidades, se preparó una rama **release** para realizar pruebas finales.
6. Finalmente, la versión estable fue fusionada con la rama **main**.

### Beneficios Obtenidos

- Mejor organización del trabajo colaborativo.
- Menor riesgo de afectar funcionalidades ya implementadas.
- Mayor facilidad para identificar errores y revertir cambios.
- Integración controlada de nuevas funcionalidades.
- Seguimiento claro del avance del proyecto mediante ramas independientes.

Gracias al uso de GitFlow, el equipo pudo trabajar simultáneamente en diferentes módulos del sistema, como autenticación, gestión de eventos, perfil de usuario y administración, manteniendo una estructura ordenada durante todo el desarrollo.

</div>

<br>

---

<div align="center">

# 9. Problemas Encontrados y Soluciones Aplicadas

</div>

<div align="justify">

Durante el desarrollo del proyecto se presentaron algunos inconvenientes relacionados con la sincronización del repositorio y la actualización de archivos entre los integrantes del equipo. A continuación se describen los principales problemas y la forma en que fueron solucionados.

---

## Problema 1: Ramas divergentes en Git

### Evidencia

<div align="center">

![Conflicto Git](imagManualT/problema1.jpeg)

**Figura 5. Error al actualizar la rama develop.**

</div>

### Descripción

Durante la integración de cambios desde la rama remota `develop`, Git mostró el siguiente mensaje:

```bash
fatal: Necesita especificar cómo reconciliar las ramas divergentes.
```

Esto ocurrió porque existían cambios tanto en la rama local como en la rama remota, y Git no tenía configurada una estrategia para combinar ambos historiales.

### Solución

```bash
git config pull.rebase false
git pull origin develop
```

### Resultado

La rama local pudo sincronizarse correctamente con la rama remota sin pérdida de información.

<div align="center">

![VSCode](imagManualT/soluproblema1.jpeg)

**Figura 6. Sin error al actualizar la rama develop.**

</div>

<br>

---

## Problema 2: Cambios no reflejados en Visual Studio Code

### Evidencia

<div align="center">

![VSCode](imagManualT/problema2.jpeg)

**Figura 7. Archivos actualizados después de sincronizar Visual Studio Code.**

</div>

<div align="justify">

### Descripción

Después de realizar operaciones de Git y descargar cambios del repositorio, algunos archivos no aparecían actualizados dentro del explorador de Visual Studio Code.

### Solución

- Recarga de la ventana de Visual Studio Code.
- Cierre y reapertura del proyecto.
- Verificación mediante:

```bash
git status
```

### Resultado

Visual Studio Code actualizó correctamente el árbol de archivos y los cambios comenzaron a visualizarse de forma adecuada dentro del proyecto.

<br>

---

## Conclusión de problemas

Los problemas encontrados estuvieron relacionados con la sincronización de cambios en Git y la actualización del entorno de desarrollo. Ambos inconvenientes fueron solucionados sin afectar el avance del proyecto.

</div>

<br>

---
<div align="center">

# 10. Principios de Nielsen

</div>

<div align="justify">

## 1. Visibilidad del Estado del Sistema

Este principio establece que el sistema debe mantener informado al usuario sobre lo que está ocurriendo mediante retroalimentación visual inmediata y mensajes claros.

En EVENTCORE se aplicó este principio mediante:

- Resaltado visual de filtros seleccionados durante la búsqueda de eventos, entre otros.
- Actualización inmediata de los filtros aplicados.
- Ventanas de confirmación antes de realizar acciones importantes.
- Resúmenes de información antes de completar una inscripción.
- Indicaciones claras sobre el tipo de inscripción y el monto a pagar.

<div align="center">

![Filtros](imagManualT/pri1.png)

**Figura 8. El sistema muestra visualmente los filtros seleccionados por el usuario.**

</div>

<div align="center">

![Confirmacion](imagManualT/pri11.png)

**Figura 9. Confirmación previa al proceso de inscripción, mostrando información relevante antes de continuar.**

</div>

Gracias a estos elementos el usuario puede comprender en todo momento qué acciones ha realizado, qué información ha seleccionado y cuál será el siguiente paso dentro del sistema.

## 2. Consistencia entre el sistema y el mundo real

Este principio establece que los elementos de la interfaz deben mantener una apariencia y comportamiento uniforme, permitiendo que los usuarios identifiquen fácilmente las acciones disponibles sin necesidad de aprender nuevas formas de interacción.

En EVENTCORE se aplicó este principio mediante:

- Uso consistente de la misma paleta de colores en todos los módulos del sistema.
- Utilización de botones con estilos uniformes para acciones similares.
- Incorporación de iconos representativos para facilitar la identificación de funcionalidades.
- Diseño homogéneo en tarjetas, formularios y menús de navegación.
- Distribución consistente de los elementos dentro de la interfaz.

Los iconos utilizados permiten asociar rápidamente cada funcionalidad con su propósito:

- Búsqueda de eventos.
- Exploración de eventos.
- Gestión de inscripciones.
- Perfil de usuario.
- Ayuda del sistema.
- Cierre de sesión.

<div align="center">

![Consistencia](imagManualT/pri2.png)

**Figura 10. Aplicación del principio de consistencia y estándares mediante iconografía uniforme, navegación consistente y estilos visuales homogéneos.**

</div>

Gracias a esta consistencia visual, los usuarios pueden reconocer fácilmente las funcionalidades disponibles y navegar por el sistema de forma más intuitiva.


## 3. Control y Libertad del Usuario

Este principio establece que los usuarios deben tener la posibilidad de controlar sus acciones dentro del sistema y corregir decisiones realizadas por error sin sentirse atrapados durante la navegación.

En EVENTCORE se aplicó este principio mediante:

- Eliminación individual de filtros seleccionados.
- Opción para limpiar todos los filtros aplicados con una sola acción.
- Botones de regreso en las diferentes vistas del sistema.
- Posibilidad de cancelar procesos antes de completarlos.
- Cierre voluntario de ventanas de confirmación y ayuda.

Estas funcionalidades permiten que el usuario modifique fácilmente sus criterios de búsqueda y mantenga el control sobre la información que desea visualizar.

<div align="center">

![Control](imagManualT/pri3.png)

**Figura 11. Aplicación del principio de control y libertad del usuario mediante la administración y eliminación de filtros de búsqueda.**

</div>

Gracias a estas opciones, el usuario puede corregir acciones realizadas previamente y adaptar la navegación según sus necesidades sin tener que reiniciar el proceso completo.

## 4. Consistencia y Estándares

Este principio establece que los usuarios no deben preguntarse si diferentes palabras, acciones o elementos visuales significan lo mismo. Las interfaces deben seguir convenciones ampliamente reconocidas para facilitar su uso.

En EVENTCORE se aplicó este principio mediante:

- Uso de iconos universalmente reconocidos, como la lupa para búsqueda y la "X" para cerrar o eliminar elementos.
- Utilización de componentes de Bootstrap que siguen estándares modernos de diseño web.
- Formularios con estilos consistentes en todos los módulos del sistema.
- Mensajes de validación visuales utilizando los colores y formatos comúnmente utilizados en aplicaciones web.
- Uniformidad en botones, campos de entrada y navegación.

Gracias a estas convenciones, los usuarios pueden interactuar con la plataforma utilizando conocimientos adquiridos en otros sistemas similares, reduciendo la curva de aprendizaje.

<div align="center">

![Consistencia](imagManualT/pre4.png)

**Figura 12. Aplicación de estándares de interfaz mediante validaciones visuales e iconografía reconocida por los usuarios.**

</div>

<br>

<div align="center">

![Consistencia](imagManualT/pre44.png)

**Figura 13. Aplicación de estándares de interfaz mediante uniformidad en botones, campos de entrada y navegación.**

</div>

## 5. Prevención de Errores

Este principio establece que el sistema debe ayudar a los usuarios a evitar errores antes de que ocurran, proporcionando validaciones, restricciones y mensajes claros durante la interacción.

En EVENTCORE se implementó la prevención de errores mediante validaciones en tiempo real dentro de los formularios de registro e inicio de sesión. El sistema verifica automáticamente que la información ingresada cumpla con los requisitos establecidos antes de permitir el envío del formulario.

Entre las validaciones implementadas se encuentran:

- Verificación del formato correcto del correo electrónico.
- Validación de números telefónicos con la longitud requerida.
- Comprobación de campos obligatorios.
- Validación de la carga de fotografía de perfil.
- Restricciones sobre la longitud mínima de la contraseña.
- Retroalimentación visual inmediata mediante colores e indicadores de estado.

Gracias a estas validaciones, los usuarios pueden identificar y corregir errores antes de enviar la información, reduciendo fallos en el proceso de registro y mejorando la experiencia de uso.

<div align="center">

![Errores](imagManualT/pre5.png)

**Figura 14. Aplicación del principio de prevención de errores mediante validaciones en tiempo real durante el registro de usuarios.**

</div>

## 6. Diseño Estético y Minimalista

Este principio establece que las interfaces deben mostrar únicamente la información necesaria para que el usuario complete sus tareas de forma eficiente. Los elementos visuales deben aportar valor y evitar distraer al usuario con información innecesaria.

En EVENTCORE se aplicó este principio mediante un diseño limpio y organizado, priorizando la información más relevante para los asistentes durante la búsqueda de eventos.

Las principales características implementadas fueron:

- Distribución clara de filtros y resultados de búsqueda.
- Uso de espacios en blanco para mejorar la legibilidad.
- Presentación resumida de la información de cada evento.
- Uso de colores consistentes y una paleta visual uniforme.
- Eliminación de elementos decorativos innecesarios que pudieran distraer al usuario.
- Organización de las acciones principales en lugares visibles y accesibles.

Durante el diseño se consideraron las siguientes preguntas:

- ¿Qué necesita el usuario para encontrar un evento?
- ¿Qué información es realmente importante para tomar una decisión?
- ¿Qué elementos pueden eliminarse sin afectar la experiencia de uso?

Gracias a este enfoque, la interfaz permite que los usuarios encuentren rápidamente la información relevante y naveguen por la plataforma de forma sencilla y eficiente.

<div align="center">

![Diseño](imagManualT/explorareventos.png)

**Figura 15. Aplicación del principio de diseño estético y minimalista en la pantalla de exploración de eventos.**

</div>

## 7. Ayudar a los usuarios a reconocer, diagnosticar y recuperarse de errores

Este principio establece que los mensajes de error deben comunicarse utilizando un lenguaje claro y comprensible para los usuarios, evitando términos técnicos o códigos difíciles de interpretar. Además, deben indicar el problema detectado y orientar al usuario sobre cómo solucionarlo.

En EVENTCORE se implementaron mensajes informativos y ventanas de advertencia que permiten al usuario identificar rápidamente la causa del error y las acciones necesarias para continuar con el proceso.

Entre los casos implementados se encuentran:

- Validación de códigos de invitación inválidos durante el proceso de inscripción.
- Mensajes de advertencia cuando el usuario intenta continuar un pago sin seleccionar una tarjeta registrada.
- Indicaciones claras sobre la información requerida para completar cada proceso.
- Retroalimentación inmediata antes de que el usuario avance a la siguiente etapa.

Estos mecanismos ayudan a reducir la frustración del usuario y facilitan la corrección de errores sin necesidad de asistencia externa.

<div align="center">

![Ayuda](imagManualT/pre7.png)

**Figura 16. Mensajes de error que ayudan al usuario a identificar y corregir problemas durante la inscripción y el proceso de pago.**

</div>

<br>

<div align="center">

![Ayuda](imagManualT/pre77.png)

**Figura 17. Mensajes de advertencia que ayudan al usuario a identificar y corregir problemas durante la inscripción y el proceso de pago.**

</div>

## 8. Ayuda y Documentación

Este principio establece que, aunque una interfaz debe ser intuitiva y fácil de utilizar, es importante proporcionar mecanismos de ayuda cuando los usuarios necesiten orientación adicional para completar una tarea.

En EVENTCORE se implementó un módulo de ayuda accesible desde la barra de navegación y desde la pantalla de exploración de eventos. Este módulo proporciona instrucciones claras y breves sobre el funcionamiento de las principales funcionalidades del sistema.

Las características implementadas fueron:

- Acceso rápido a la ayuda desde cualquier momento.
- Instrucciones organizadas paso a paso.
- Explicaciones sencillas sobre la búsqueda y filtrado de eventos.
- Orientación sobre cómo consultar información detallada antes de realizar una inscripción.
- Información presentada de forma breve y fácil de comprender.

El objetivo de esta documentación es facilitar el aprendizaje de nuevos usuarios y reducir dudas durante la navegación dentro de la plataforma.

<div align="center">

![Ayuda](imagManualT/pre8.png)

**Figura 18. Módulo de ayuda integrado para orientar a los usuarios durante la exploración de eventos.**

</div>

<div align="center">

![Ayuda](imagManualT/pre88.png)

**Figura 19. Módulo de soporte para contactarse con EVENTCORE.**

</div>

<br>

Gracias a esta funcionalidad, los usuarios pueden resolver dudas rápidamente sin necesidad de consultar documentación externa o solicitar asistencia adicional.

</div>

<br>

---

<div align="center">

# 11. Pruebas Realizadas

</div>

<div align="justify">

Durante el desarrollo del sistema se realizaron pruebas funcionales sobre los principales módulos implementados para verificar el correcto funcionamiento de las funcionalidades disponibles para los usuarios y administradores.

---

### 11.1 Prueba de Registro de Usuario

Se verificó que el sistema permita registrar nuevos usuarios mediante el formulario de registro, validando campos obligatorios, formato de correo electrónico, contraseña segura y carga de fotografía de perfil.

<div align="center">

![Registro](imagManualT/registro.png)

**Figura 20. Prueba de registro de usuario.**

</div>

---

### 11.2 Prueba de Inicio de Sesión

Se comprobó que los usuarios registrados puedan acceder al sistema utilizando sus credenciales, verificando las validaciones de correo electrónico y contraseña.

<div align="center">

![Login](imagManualT/login.png)

**Figura 21. Prueba de inicio de sesión.**

</div>

---

### 11.3 Prueba de Exploración de Eventos

Se validó la visualización de eventos disponibles, así como el funcionamiento de la búsqueda, filtrado por categorías y modalidades, y la interacción con los diferentes elementos de la interfaz.

<div align="center">

![Eventos](imagManualT/explorareventos.png)

**Figura 22. Prueba de exploración de eventos.**

</div>

---

### 11.4 Prueba de Consulta de Detalle de Evento

Se verificó que el usuario pueda consultar toda la información relacionada con un evento, incluyendo descripción, fechas, modalidad, ubicación, capacidad, sesiones y opciones de inscripción.

<div align="center">

![Detalle](imagManualT/detalleevento.png)

**Figura 23. Prueba de detalle de evento.**

</div>

---

### 11.5 Prueba de Proceso de Pago

Se comprobó el funcionamiento del módulo de pago, verificando el ingreso de información de pago y el registro correcto de la inscripción asociada al evento seleccionado.

<div align="center">

![Pago](imagManualT/inscripcion1.png)

**Figura 24. Prueba del proceso de pago.**

</div>

---

### 11.6 Prueba de Gestión de Perfil

Se verificó que el usuario pueda consultar y actualizar su información personal, incluyendo modificación de fotografía de perfil y actualización de contraseña.

<div align="center">

![Perfil](imagManualT/perfil.png)

**Figura 25. Prueba de gestión de perfil.**

</div>

---

### Resultados Generales

Las pruebas realizadas permitieron comprobar el correcto funcionamiento de las principales funcionalidades implementadas en el sistema EVENTCORE. Los resultados obtenidos fueron satisfactorios, verificando que los módulos desarrollados cumplen con los requerimientos funcionales establecidos para el proyecto.

</div>

<br>

---

<div align="center">

# 12. Conclusiones

</div>

<div align="justify">

Durante el desarrollo del sistema **EVENTCORE**, el equipo logró implementar una solución web orientada a la gestión de eventos y conferencias, aplicando buenas prácticas de desarrollo de software, trabajo colaborativo y organización de proyectos.

* El uso de **React** nos permitió desarrollar una interfaz dinámica y modular mediante componentes reutilizables, facilitando el mantenimiento y la escalabilidad del sistema.

* La implementación de **Bootstrap** y estilos personalizados nos permitió construir una interfaz responsiva, intuitiva y consistente con la identidad visual definida para el proyecto.

* La utilización de **Git y GitFlow** nos facilitó el trabajo colaborativo entre los integrantes del equipo, permitiendo desarrollar funcionalidades de forma paralela y mantener un control adecuado de versiones.

* El desarrollo del **Backend en Go** nos permitió construir una API REST organizada, eficiente y preparada para futuras ampliaciones del sistema.

* La integración de **SQL Server** nos proporcionó una estructura de almacenamiento robusta para la gestión de usuarios, eventos, sesiones, inscripciones y pagos, garantizando la integridad de los datos.

* La implementación de **JWT**, validaciones y middleware de seguridad nos permitió fortalecer el control de acceso y la protección de la información almacenada por el sistema.

* La aplicación de principios de diseño de interfaces y usabilidad nos permitió ofrecer una experiencia de usuario más clara y sencilla tanto para administradores como para asistentes.

* El proyecto nos permitió reforzar conocimientos relacionados con desarrollo Full Stack, bases de datos, control de versiones, diseño de interfaces y metodologías de trabajo colaborativo.

En conclusión, EVENTCORE cumple con los requerimientos planteados para la administración de eventos y conferencias, proporcionando una base sólida para futuras mejoras e integraciones.

</div>

<br>


---

<div align="center">

# 13. Anexos

</div>

<div align="justify">

En esta sección se presentan los diagramas y artefactos elaborados durante las etapas de análisis, diseño e implementación del sistema EVENTCORE. Estos elementos complementan la documentación técnica y permiten comprender la estructura, comportamiento y arquitectura de la solución desarrollada.

---

## 13.1 Casos de Uso

Los siguientes diagramas representan las principales funcionalidades identificadas durante el análisis de requerimientos del sistema.

### Caso de Uso 1

<div align="center">

![Caso de Uso 1](imagManualT/casos-de-uso-AYD1-CU-1.jpg)

**Figura 26. Caso de uso correspondiente al proceso de Inscripción a Evento.**

</div>

### Caso de Uso 2

<div align="center">

![Caso de Uso 2](imagManualT/casos-de-uso-AYD1-CU-2.jpg)

**Figura 27. Caso de uso correspondiente a la creación y configuración de eventos.**

</div>

### Caso de Uso 3

<div align="center">

![Caso de Uso 3](imagManualT/casos-de-uso-AYD1-CU-3.jpg)

**Figura 28. Caso de uso correspondiente a la auditoría de pagos y reembolsos.**

</div>

### Caso de Uso 4

<div align="center">

![Caso de Uso 4](imagManualT/casos-de-uso-AYD1-CU-4.jpg)

**Figura 29. Caso de uso correspondiente a la gestión de usuarios y perfil.**

</div>

### Caso de Uso 5

<div align="center">

![Caso de Uso 5](imagManualT/casos-de-uso-AYD1-CU-5.jpg)

**Figura 30. Caso de uso correspondiente a los ponentes y reportes**

</div>

---

## 13.2 Diagrama de Clases

El diagrama de clases presenta la estructura principal del sistema, mostrando las entidades, atributos y relaciones utilizadas durante el desarrollo.

<div align="center">

![Clases](imagManualT/Diagramas-Practica-AYD1-Clases.jpg)

**Figura 31. Diagrama de clases del sistema EVENTCORE.**

</div>

---

## 13.3 Diagrama de Secuencia

El diagrama de secuencia muestra el intercambio de mensajes entre los componentes del sistema durante la ejecución de procesos importantes.

<div align="center">

![Secuencia](imagManualT/diagrama-secuencia1.drawio.png)

**Figura 32. Diagrama de secuencia de Inicio de Sesión con 2FA.**

</div>

<br>

<div align="center">

![Secuencia](imagManualT/diagrama-secuencia2.drawio.png)

**Figura 33. Diagrama de secuencia de Inscripcion a Evento y Pago.**

</div>

---

## 13.4 Diagrama de Componentes

Este diagrama representa la organización lógica de los componentes de software y las dependencias existentes entre ellos.

<div align="center">

![Componentes](imagManualT/diagrama-componentes.png)

**Figura 34. Diagrama de componentes del sistema EVENTCORE.**

</div>

---

## 13.5 Diagrama de Despliegue

El diagrama de despliegue muestra la distribución física de la aplicación y la interacción entre los distintos entornos de ejecución.

<div align="center">

![Despliegue](imagManualT/diagrama-despliegue.jpg)

**Figura 35. Diagrama de despliegue de la arquitectura implementada.**

</div>

---

## 13.6 Diagrama Entidad Relación (DER)

El Diagrama Entidad Relación representa la estructura lógica de la base de datos utilizada por EVENTCORE, incluyendo las entidades principales, sus atributos y las relaciones que permiten gestionar usuarios, eventos, sesiones, pagos e inscripciones.

<div align="center">

![DER](imagManualT/Diagrama-er.jpeg)

**Figura 36. Diagrama Entidad Relación de la base de datos EVENTCORE.**

</div>

---

Los diagramas incluidos en esta sección sirven como referencia para futuras tareas de mantenimiento, ampliación y evolución del sistema, facilitando la comprensión de la solución implementada por parte de desarrolladores y administradores del proyecto.

</div>