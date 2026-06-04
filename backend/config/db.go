// Package config proporciona la configuracion de conexion
// a la base de datos SQL Server para EVENTCORE.
package config

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/microsoft/go-mssqldb"
)

// DB es la instancia global de conexion a la base de datos.
var DB *sql.DB

// ConnectDB lee las variables de entorno y establece la conexion
// con SQL Server en el puerto 1433.
func ConnectDB() {
	// Leer variables de entorno
	dbHost := getEnv("DB_HOST", "localhost")
	dbPort := getEnv("DB_PORT", "1433")
	dbUser := getEnv("DB_USER", "sa")
	dbPassword := getEnv("DB_PASSWORD", "G3_EventCore!")
	dbName := getEnv("DB_NAME", "EVENTCORE")

	// Construir la cadena de conexion para SQL Server
	connString := fmt.Sprintf(
		"sqlserver://%s:%s@%s:%s?database=%s&encrypt=disable",
		dbUser,
		dbPassword,
		dbHost,
		dbPort,
		dbName,
	)

	// Abrir la conexion
	var err error
	DB, err = sql.Open("sqlserver", connString)
	if err != nil {
		log.Fatalf("Error al abrir la conexion a la base de datos: %v", err)
	}

	// Configurar pool de conexiones
	DB.SetMaxOpenConns(10)
	DB.SetMaxIdleConns(5)

	// Verificar la conexion con un ping
	err = DB.Ping()
	if err != nil {
		log.Fatalf("Error al hacer ping a la base de datos: %v", err)
	}

	log.Println("[OK] Conexion exitosa a la base de datos EVENTCORE (SQL Server)")
}

// CloseDB cierra la conexion a la base de datos.
func CloseDB() {
	if DB != nil {
		DB.Close()
		log.Println("[DB] Conexion a la base de datos cerrada")
	}
}

// getEnv obtiene una variable de entorno o retorna un valor por defecto.
func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}
