// Package routes define las rutas de la API REST de EVENTCORE.
// Aquí se agrupan y registran todos los endpoints del servidor.
package routes

// En tu archivo main.go
http.HandleFunc("/api/auth/registro", handlers.RegistroAsistente(db))