package models

import "time"

// Usuario representa el registro en la base de datos SQL Server
type Usuario struct {
	ID                 int       `json:"id_usuario"`
	NombreCompleto     string    `json:"nombre_completo"`
	CorreoElectronico  string    `json:"correo_electronico"`
	ContrasenaHash     string    `json:"-"` // Oculto en las respuestas JSON
	Telefono           string    `json:"telefono"`
	Organizacion       string    `json:"organizacion"`
	Cargo              *string   `json:"cargo,omitempty"` // Puntero para permitir NULL
	PaisResidencia     string    `json:"pais_residencia"`
	FotografiaURL      string    `json:"fotografia_url"`
	Rol                string    `json:"rol"`
	CorreoConfirmado   bool      `json:"correo_confirmado"`
	Activo             bool      `json:"activo"`
	TokenConfirmacion  *string   `json:"-"`
	FechaCreacion      time.Time `json:"fecha_creacion"`
	FechaActualizacion time.Time `json:"fecha_actualizacion"`
}

// RegistroRequest define la carga útil (payload) esperada del frontend
type RegistroRequest struct {
	NombreCompleto    string `json:"nombre_completo"`
	CorreoElectronico string `json:"correo_electronico"`
	Contrasena        string `json:"contrasena"`
	Telefono          string `json:"telefono"`
	Organizacion      string `json:"organizacion"`
	Cargo             string `json:"cargo"`
	PaisResidencia    string `json:"pais_residencia"`
	FotografiaURL     string `json:"fotografia_url"`
}