package routes

import (
	"net/http"

	"eventcore/handlers"
	"eventcore/middlewares"
)

// Esta funcion configura todas las rutas de la aplicación y aplica los middlewares necesarios
func ConfigurarRutas() *http.ServeMux {
	mux := http.NewServeMux()

	// Endpoint raiz
	mux.HandleFunc("/", handlers.RootHandler)

	// Endpoint de health check / ping
	mux.HandleFunc("/api/health", handlers.HealthHandler)

	// Endpoint para verificar la conexion a la BD
	mux.HandleFunc("/api/ping-db", handlers.PingDBHandler)

	// Endpoint autenticación
	// Registro de asistentes
	mux.HandleFunc("/api/auth/registro", handlers.RegistroAsistente)

	// Endpoint para confirmación de correo
	mux.HandleFunc("/api/auth/confirmar", handlers.ConfirmarCorreo)

	// Endpoint para login
	mux.HandleFunc("/api/auth/login", handlers.Login)

	// Endpoint para verificar 2FA del admin
	mux.HandleFunc("/api/auth/verificar-2fa", handlers.VerificarAdmin2FA)

	// Endpoint para solicitar recuperación de contraseña
	mux.HandleFunc("/api/auth/recuperar", handlers.SolicitarRecuperacion)

	// Endpoint para restablecer contraseña
	mux.HandleFunc("/api/auth/restablecer", handlers.RestablecerContrasena)

	// Endpoints de Usuarios (CRUD exclusivo para Administrador)

	// Usuarios (CRUD exclusivo para Administrador)
	mux.HandleFunc("/api/usuarios", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetUsuarios(w, r)
		case http.MethodPost:
			handlers.CreateUsuarioAdmin(w, r)
		case http.MethodPut:
			handlers.UpdateUsuario(w, r)
		case http.MethodDelete:
			handlers.DeleteUsuario(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	// Ponentes (Lectura general, mutación solo para Administrador)
	mux.HandleFunc("/api/ponentes", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetPonentes(w, r)
		case http.MethodPost:
			middlewares.SoloAdmin(handlers.CreatePonente)(w, r)
		case http.MethodPut:
			middlewares.SoloAdmin(handlers.UpdatePonente)(w, r)
		case http.MethodDelete:
			middlewares.SoloAdmin(handlers.DeletePonente)(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Eventos (Lectura general, mutación solo para Administrador)
	mux.HandleFunc("/api/eventos", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetEventos(w, r)
		case http.MethodPost:
			middlewares.SoloAdmin(handlers.CreateEvento)(w, r)
		case http.MethodPut:
			middlewares.SoloAdmin(handlers.UpdateEvento)(w, r)
		case http.MethodDelete:
			middlewares.SoloAdmin(handlers.DeleteEvento)(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Sesiones (Lectura general, mutación solo para Administrador)
	mux.HandleFunc("/api/sesiones", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetSesiones(w, r)
		case http.MethodPost:
			middlewares.SoloAdmin(handlers.CreateSesion)(w, r)
		case http.MethodPut:
			middlewares.SoloAdmin(handlers.UpdateSesion)(w, r)
		case http.MethodDelete:
			middlewares.SoloAdmin(handlers.DeleteSesion)(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Pagos
	mux.HandleFunc("/api/pagos", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetPagos(w, r)
		case http.MethodPost:
			handlers.CreatePago(w, r)
		case http.MethodPut:
			middlewares.SoloAdmin(handlers.UpdatePago)(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Reembolsos (solicitudes)
	mux.HandleFunc("/api/reembolsos", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			middlewares.SoloAdmin(handlers.GetReembolsos)(w, r)
		case http.MethodPost:
			handlers.CreateReembolso(w, r)
		case http.MethodPut:
			middlewares.SoloAdmin(handlers.UpdateReembolso)(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Reportes (admin)
	mux.HandleFunc("/api/reportes/eventos-historial", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.EventosHistorial(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	mux.HandleFunc("/api/reportes/ingresos", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.IngresosDetalle(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	mux.HandleFunc("/api/reportes/ocupacion", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.OcupacionTop(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	mux.HandleFunc("/api/reportes/reembolsos-historial", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.ReembolsosHistorial(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	mux.HandleFunc("/api/reportes/audit-log", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.AuditLog(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	mux.HandleFunc("/api/reportes/dashboard/ingresos-mensual", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.DashboardIngresosMensual(w, r)
		default:
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	return mux
}
