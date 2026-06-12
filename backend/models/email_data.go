package models

// DatosConfirmacion contiene los datos para email-confirmacion-correo.html
type DatosConfirmacion struct {
	NombreUsuario      string
	CodigoConfirmacion string
}

// DatosBoleto contiene los datos para email-inscripcion-aprobada.html
type DatosBoleto struct {
	NombreUsuario string
	NombreEvento  string
	TipoEntrada   string
	FechaInicio   string
	HoraInicio    string
	LugarOEnlace  string
}

// DatosReciboPago contiene los datos para email-pago-confirmado.html
type DatosReciboPago struct {
	NombreUsuario         string
	NombreEvento          string
	MontoPagado           string
	MetodoPago            string
	ReferenciaTransaccion string
}

// DatosReembolso contiene los datos para email-reembolso-procesado.html
type DatosReembolso struct {
	NombreUsuario    string
	NombreEvento     string
	MontoReembolsado string
	LinkPDF          string
}

// DatosInvitacion contiene los datos para email-invitacion-evento.html
type DatosInvitacion struct {
	NombreEvento     string
	FechaInicio      string
	CodigoInvitacion string
}

// DatosAlertaSeguridad contiene los datos para email-alerta-seguridad.html
type DatosAlertaSeguridad struct {
	NombreUsuario   string
	Ultimos4Digitos string
	FechaHoraCambio string
}
