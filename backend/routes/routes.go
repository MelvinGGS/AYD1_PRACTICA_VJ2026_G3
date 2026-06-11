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

	// Servir archivos estaticos subidos en /uploads/
	mux.Handle("/uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads"))))

	// Endpoint de subida de archivos
	mux.HandleFunc("/api/upload", handlers.UploadHandler)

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

	// Mi perfil
	mux.HandleFunc("/api/usuarios/me", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			handlers.GetMiPerfil(w, r)
		} else if r.Method == http.MethodPut {
			handlers.UpdateMiPerfil(w, r)
		} else {
			http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Mi contraseña
	mux.HandleFunc("/api/usuarios/me/password", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPut {
			handlers.UpdateMiContrasena(w, r)
		} else {
			http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Mi tarjeta
	mux.HandleFunc("/api/usuarios/me/tarjeta", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPut {
			handlers.CambiarTarjeta(w, r)
		} else {
			http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		}
	}))

	// Tarjetas (CRUD para Asistente)
	mux.HandleFunc("/api/tarjetas", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetMisTarjetas(w, r)
		case http.MethodPost:
			handlers.CreateTarjeta(w, r)
		case http.MethodDelete:
			handlers.DeleteTarjeta(w, r)
		default:
			http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		}
	}))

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

	// Ponentes
	mux.HandleFunc("/api/ponentes", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			handlers.GetPonentes(w, r)
			return
		}
		middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
			switch r.Method {
			case http.MethodPost:
				middlewares.SoloAdmin(handlers.CreatePonente)(w, r)
			case http.MethodPut:
				middlewares.SoloAdmin(handlers.UpdatePonente)(w, r)
			case http.MethodDelete:
				middlewares.SoloAdmin(handlers.DeletePonente)(w, r)
			default:
				http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
			}
		})(w, r)
	})

	// Eventos
	mux.HandleFunc("/api/eventos", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			handlers.GetEventos(w, r)
			return
		}
		middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
			switch r.Method {
			case http.MethodPost:
				middlewares.SoloAdmin(handlers.CreateEvento)(w, r)
			case http.MethodPut:
				middlewares.SoloAdmin(handlers.UpdateEvento)(w, r)
			case http.MethodDelete:
				middlewares.SoloAdmin(handlers.DeleteEvento)(w, r)
			default:
				http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
			}
		})(w, r)
	})

	// Invitaciones a Eventos (Admin)
	mux.HandleFunc("/api/eventos/invitaciones", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			handlers.SendInvitacion(w, r)
		} else {
			http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		}
	})))

	// Sesiones
	mux.HandleFunc("/api/sesiones", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			handlers.GetSesiones(w, r)
			return
		}
		middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
			switch r.Method {
			case http.MethodPost:
				middlewares.SoloAdmin(handlers.CreateSesion)(w, r)
			case http.MethodPut:
				middlewares.SoloAdmin(handlers.UpdateSesion)(w, r)
			case http.MethodDelete:
				middlewares.SoloAdmin(handlers.DeleteSesion)(w, r)
			default:
				http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
			}
		})(w, r)
	})

	// Inscripciones
	mux.HandleFunc("/api/inscripciones", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			handlers.GetMisInscripciones(w, r)
		case http.MethodPost:
			handlers.CreateInscripcion(w, r)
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
		case http.MethodPost:
			handlers.GuardarLogActividad(w, r)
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
