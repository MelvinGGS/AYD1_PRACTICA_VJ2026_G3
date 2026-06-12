package models

import "time"

// Evento mapea exactamente tabla Eventos 
type Evento struct {
	ID                int       `json:"id_evento"` // Mapeo JSON 
	Nombre            string    `json:"nombre"`
	Descripcion       string    `json:"descripcion"`
	FechaInicio       time.Time `json:"fecha_inicio"`
	FechaFin          time.Time `json:"fecha_fin"`
	Modalidad         string    `json:"modalidad"`
	UbicacionFisica   *string   `json:"ubicacion_fisica,omitempty"`   // Punteros porque pueden ser NULL
	EnlaceTransmision *string   `json:"enlace_transmision,omitempty"` // Punteros porque pueden ser NULL
	Categoria         string    `json:"categoria"`
	ImagenBannerURL   string    `json:"imagen_banner_url"`
	CapacidadMaxima   int       `json:"capacidad_maxima"`
	Estado            string    `json:"estado"`
	TipoInscripcion   string    `json:"tipo_inscripcion"`
	EsGratuito        bool      `json:"es_gratuito"`
	IDAdministrador   int       `json:"id_administrador"`
	FechaCreacion     time.Time `json:"fecha_creacion"`
	FechaActualizacion time.Time `json:"fecha_actualizacion"`
	Tarifas           []TarifaEvento `json:"tarifas,omitempty"`
	Inscritos         int            `json:"inscritos"`
}

type TarifaEvento struct {
	ID                  int     `json:"id_tarifa"`
	IDEvento            int     `json:"id_evento"`
	TipoEntrada         string  `json:"id"` // id as requested by frontend (e.g. "early_bird", "general")
	Nombre              string  `json:"nombre"` // mapped for frontend convenience
	Precio              float64 `json:"precio"`
	DisponibilidadMaxima *int    `json:"disponibilidad_maxima,omitempty"`
}

// EventoRequest define la estructura esperada para el POST/PUT
type EventoRequest struct {
	Nombre            string  `json:"nombre"`
	Descripcion       string  `json:"descripcion"`
	FechaInicio       string  `json:"fecha_inicio"` // String para parsear en el backend 
	FechaFin          string  `json:"fecha_fin"`
	Modalidad         string  `json:"modalidad"`
	Lugar             string  `json:"lugar"`  // Mapea a UbicacionFisica o EnlaceTransmision
	Enlace            string  `json:"enlace"` // Mapea a EnlaceTransmision
	Categoria         string  `json:"categoria"`
	Capacidad         int     `json:"capacidad"`
	Estado            string  `json:"estado"`
	TipoInscripcion   string  `json:"tipo_inscripcion"`
	EsGratuito        bool    `json:"es_gratuito"`
	ImagenBannerURL   string  `json:"imagen_banner_url"`
	Tarifas           []TarifaEvento `json:"tarifas,omitempty"`
}
