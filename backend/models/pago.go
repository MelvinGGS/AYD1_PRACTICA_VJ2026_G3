package models

import "time"

// Pago representa la tabla Pagos
type Pago struct {
	ID                    int       `json:"id_pago"`
	IDInscripcion         int       `json:"id_inscripcion"`
	Monto                 float64   `json:"monto"`
	MetodoPago            string    `json:"metodo_pago"`
	Estado                string    `json:"estado"`
	IDTarjeta             *int      `json:"id_tarjeta,omitempty"`
	ComprobanteURL        *string   `json:"comprobante_url,omitempty"`
	ReferenciaTransaccion *string   `json:"referencia_transaccion,omitempty"`
	FechaPago             time.Time `json:"fecha_pago"`
	EventoNombre          string    `json:"evento_nombre,omitempty"`
	TipoEntrada           string    `json:"tipo_entrada,omitempty"`
	UsuarioNombre         string    `json:"usuario_nombre,omitempty"`
}

// PagoRequest para crear pagos
type PagoRequest struct {
	IDInscripcion         int     `json:"id_inscripcion"`
	Monto                 float64 `json:"monto"`
	MetodoPago            string  `json:"metodo_pago"`
	IDTarjeta             *int    `json:"id_tarjeta,omitempty"`
	ComprobanteURL        *string `json:"comprobante_url,omitempty"`
	ReferenciaTransaccion *string `json:"referencia_transaccion,omitempty"`
}

// Reembolso representa SolicitudesCancelacion
type Reembolso struct {
	IDSolicitud     int        `json:"id_solicitud"`
	IDInscripcion   int        `json:"id_inscripcion"`
	Motivo          *string    `json:"motivo,omitempty"`
	MontoReembolso  *float64   `json:"monto_reembolso,omitempty"`
	Estado          string     `json:"estado"`
	ComprobanteURL  *string    `json:"comprobante_reembolso_url,omitempty"`
	FechaSolicitud  time.Time  `json:"fecha_solicitud"`
	FechaResolucion *time.Time `json:"fecha_resolucion,omitempty"`
	EventoNombre    string     `json:"evento_nombre,omitempty"`
	UsuarioNombre   string     `json:"usuario_nombre,omitempty"`
}

// ReembolsoRequest para solicitar reembolso
type ReembolsoRequest struct {
	IDInscripcion  int      `json:"id_inscripcion"`
	Motivo         string   `json:"motivo"`
	MontoReembolso *float64 `json:"monto_reembolso,omitempty"`
}
