package models

import "time"

// Ponente representa la tabla Ponentes en SQL Server
type Ponente struct {
	ID                  int        `json:"id_ponente"`
	NombreCompleto      string     `json:"nombre_completo"`
	CorreoElectronico   string     `json:"correo_electronico"`
	FotografiaURL       string     `json:"fotografia_url"`
	Biografia           string     `json:"biografia"`
	AreaEspecializacion string     `json:"area_especializacion"`
	Organizacion        *string    `json:"organizacion,omitempty"`
	RedesSociales       *string    `json:"redes_sociales,omitempty"`
	Activo              bool       `json:"activo"`
	FechaCreacion       time.Time  `json:"fecha_creacion"`
	FechaActualizacion  time.Time  `json:"fecha_actualizacion"`
}

// PonenteRequest es la estructura esperada para el POST y PUT
type PonenteRequest struct {
	NombreCompleto      string  `json:"nombre_completo"`
	CorreoElectronico   string  `json:"correo_electronico"`
	FotografiaURL       string  `json:"fotografia_url"`
	Biografia           string  `json:"biografia"`
	AreaEspecializacion string  `json:"area_especializacion"`
	Organizacion        *string `json:"organizacion"`
	RedesSociales       *string `json:"redes_sociales"`
	Activo              *bool   `json:"activo"`
}
