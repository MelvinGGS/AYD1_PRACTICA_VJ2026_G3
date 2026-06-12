package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"eventcore/config"
	"eventcore/middlewares"
	"eventcore/routes"

	"github.com/joho/godotenv"
)

func main() {
	// Cargar variables de entorno desde .env
	err := godotenv.Load()
	if err != nil {
		log.Println("[WARN] No se encontro archivo .env, usando variables de entorno del sistema")
	}

	// Conectar a la base de datos
	config.ConnectDB()
	defer config.CloseDB()

	enrutador := routes.ConfigurarRutas()

	// Obtener el puerto del servidor
	port := os.Getenv("SERVER_PORT")

	/*if port == "" {
		port = "3001"
	}*/

	// Configurar el servidor HTTP
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      middlewares.CorsMiddleware(enrutador), // Aplicar middleware CORS a todas las rutas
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
