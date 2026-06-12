package models

import "time"

// Inscripcion representa un registro en la tabla Inscripciones
type Inscripcion struct {
	ID               int       `json:"id_inscripcion"`
	IDUsuario        int       `json:"id_usuario"`
	IDEvento         int       `json:"id_evento"`
	FechaInscripcion time.Time `json:"fecha_inscripcion"`
	Estado           string    `json:"estado"`
	TicketTipo       *string   `json:"ticket_tipo,omitempty"`
	Monto            *float64  `json:"monto,omitempty"`
	// Datos extendidos del evento para el frontend
	NombreEvento     *string   `json:"nombre_evento,omitempty"`
	ImagenEvento     *string   `json:"imagen_evento,omitempty"`
	FechaInicio      *string   `json:"fecha_inicio,omitempty"`
	Modalidad        *string   `json:"modalidad,omitempty"`
	Categoria        *string   `json:"categoria,omitempty"`
}

// InscripcionRequest se usa para crear una inscripción
type InscripcionRequest struct {
	IDEvento         int     `json:"id_evento"`
	TicketTipo       string  `json:"ticket_tipo"`
	Monto            float64 `json:"monto"`
	CodigoInvitacion string  `json:"codigo_invitacion,omitempty"`
	IDSesiones       []int   `json:"id_sesiones,omitempty"`
}
