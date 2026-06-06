package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	"eventcore/config"
	"eventcore/handlers"
	"eventcore/middlewares"

	"github.com/joho/godotenv"
)

// HealthResponse estructura para la respuesta del health check
type HealthResponse struct {
	Status    string `json:"status"`
	Message   string `json:"message"`
	Timestamp string `json:"timestamp"`
	Database  string `json:"database"`
}

func main() {
	// Cargar variables de entorno desde .env
	err := godotenv.Load()
	if err != nil {
		log.Println("[WARN] No se encontro archivo .env, usando variables de entorno del sistema")
	}

	// Conectar a la base de datos
	config.ConnectDB()
	defer config.CloseDB()

	// Configurar rutas
	mux := http.NewServeMux()

	// Endpoint de health check / ping
	mux.HandleFunc("/api/health", healthHandler)

	// Endpoint raiz
	mux.HandleFunc("/", rootHandler)

	// Endpoint para verificar la conexion a la BD
	mux.HandleFunc("/api/ping-db", pingDBHandler)

	// Endpoint autenticación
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
    mux.HandleFunc("/api/usuarios", middlewares.ValidarJWT(middlewares.SoloAdmin(func(w http.ResponseWriter, r *http.Request) {
        switch r.Method {
        case http.MethodGet:
            handlers.GetUsuarios(w, r)
        case http.MethodPut:
            handlers.UpdateUsuario(w, r)
        case http.MethodDelete:
            handlers.DeleteUsuario(w, r)
        default:
            http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
        }
    })))

    // Endpoints de Eventos (Lectura para todos, mutación solo para Administrador)
    mux.HandleFunc("/api/eventos", middlewares.ValidarJWT(func(w http.ResponseWriter, r *http.Request) {
        switch r.Method {
        case http.MethodGet:
            // Cualquier usuario con token válido puede ver los eventos
            handlers.GetEventos(w, r)
        case http.MethodPost:
            // Solo los administradores pueden crear
            middlewares.SoloAdmin(handlers.CreateEvento)(w, r)
        case http.MethodPut:
            // Solo los administradores pueden actualizar
            middlewares.SoloAdmin(handlers.UpdateEvento)(w, r)
        case http.MethodDelete:
            // Solo los administradores pueden eliminar
            middlewares.SoloAdmin(handlers.DeleteEvento)(w, r)
        default:
            http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
        }
    }))

	// Obtener el puerto del servidor
	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "3001"
	}

	// Configurar el servidor HTTP
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      corsMiddleware(mux),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("[SERVER] Servidor EVENTCORE corriendo en http://localhost:%s", port)
	log.Printf("[SERVER] Health check: http://localhost:%s/api/health", port)
	log.Printf("[SERVER] Ping DB:      http://localhost:%s/api/ping-db", port)

	// Iniciar el servidor
	if err := server.ListenAndServe(); err != nil {
		log.Fatalf("Error al iniciar el servidor: %v", err)
	}
}

// rootHandler maneja la ruta raiz
func rootHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"app":     "EVENTCORE API",
		"version": "1.0.0",
		"status":  "running",
	})
}

// healthHandler verifica el estado general del servidor
func healthHandler(w http.ResponseWriter, r *http.Request) {
	// Verificar conexion a BD
	dbStatus := "connected"
	if err := config.DB.Ping(); err != nil {
		dbStatus = "disconnected"
	}

	response := HealthResponse{
		Status:    "ok",
		Message:   "EVENTCORE API esta funcionando correctamente",
		Timestamp: time.Now().Format(time.RFC3339),
		Database:  dbStatus,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// pingDBHandler verifica especificamente la conexion a la base de datos
func pingDBHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Intentar hacer ping a la base de datos
	err := config.DB.Ping()
	if err != nil {
		w.WriteHeader(http.StatusServiceUnavailable)
		json.NewEncoder(w).Encode(map[string]string{
			"status":  "error",
			"message": "No se pudo conectar a la base de datos",
			"error":   err.Error(),
		})
		return
	}

	// Ejecutar una consulta simple para verificar que EVENTCORE existe
	var dbName string
	err = config.DB.QueryRow("SELECT DB_NAME()").Scan(&dbName)
	if err != nil {
		w.WriteHeader(http.StatusServiceUnavailable)
		json.NewEncoder(w).Encode(map[string]string{
			"status":  "error",
			"message": "Error al consultar la base de datos",
			"error":   err.Error(),
		})
		return
	}

	// Contar las tablas
	var tableCount int
	err = config.DB.QueryRow("SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE'").Scan(&tableCount)
	if err != nil {
		tableCount = -1
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":      "ok",
		"message":     "Conexion exitosa a la base de datos",
		"database":    dbName,
		"table_count": tableCount,
		"timestamp":   time.Now().Format(time.RFC3339),
	})
}

// corsMiddleware agrega headers CORS para desarrollo
func corsMiddleware(next http.Handler) http.Handler {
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
