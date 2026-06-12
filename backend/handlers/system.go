package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"eventcore/config"
)

// HealthResponse estructura para la respuesta del health check
type HealthResponse struct {
	Status    string `json:"status"`
	Message   string `json:"message"`
	Timestamp string `json:"timestamp"`
	Database  string `json:"database"`
}

// RootHandler maneja la ruta raiz
func RootHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Println("[DEBUG] RootHandler called:", r.Method, r.URL.Path)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"app":     "EVENTCORE API",
		"version": "1.0.0",
		"status":  "running",
	})
}

// HealthHandler verifica el estado general del servidor
func HealthHandler(w http.ResponseWriter, r *http.Request) {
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

// PingDBHandler verifica especificamente la conexion a la base de datos
func PingDBHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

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

	var dbName string
	config.DB.QueryRow("SELECT DB_NAME()").Scan(&dbName)

	var tableCount int
	config.DB.QueryRow("SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE'").Scan(&tableCount)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":      "ok",
		"message":     "Conexion exitosa a la base de datos",
		"database":    dbName,
		"table_count": tableCount,
		"timestamp":   time.Now().Format(time.RFC3339),
	})
}
