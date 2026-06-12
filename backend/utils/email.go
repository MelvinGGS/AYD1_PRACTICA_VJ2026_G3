package utils

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"html/template"
	"log"
	"net/smtp"
	"os"
	"path/filepath"
	"runtime"
)

// GenerarToken crea un string aleatorio
func GenerarToken() string {
	b := make([]byte, 16)
	rand.Read(b)
	return hex.EncodeToString(b)
}

// obtenerRutaPlantillas devuelve la ruta
func obtenerRutaPlantillas() string {
	_, archivoActual, _, _ := runtime.Caller(0)
	dirActual := filepath.Dir(archivoActual)
	return filepath.Join(dirActual, "Plantillas")
}

// EnviarCorreoHTML envia un correo electronico utilizando una plantilla HTML.
func EnviarCorreoHTML(destinatario, asunto, archivoPlantilla string, datos interface{}) error {
	remitente := os.Getenv("SMTP_USER")
	password := os.Getenv("SMTP_PASS")
	host := os.Getenv("SMTP_HOST")
	puerto := os.Getenv("SMTP_PORT")

	if remitente == "" || password == "" {
		return fmt.Errorf("faltan credenciales SMTP: SMTP_USER o SMTP_PASS no configurados en .env")
	}
	if host == "" {
		host = "smtp.gmail.com"
	}
	if puerto == "" {
		puerto = "587"
	}

	// Construir la ruta completa a la plantilla
	rutaPlantilla := filepath.Join(obtenerRutaPlantillas(), archivoPlantilla)

	// Parsear la plantilla HTML
	t, err := template.ParseFiles(rutaPlantilla)
	if err != nil {
		return fmt.Errorf("error al parsear la plantilla %s: %v", archivoPlantilla, err)
	}

	// Ejecutar el template inyectando los datos del struct
	var cuerpoHTML bytes.Buffer
	if err := t.Execute(&cuerpoHTML, datos); err != nil {
		return fmt.Errorf("error al ejecutar la plantilla %s: %v", archivoPlantilla, err)
	}

	// Armar los headers del correo con soporte HTML
	headers := fmt.Sprintf(
		"From: EVENTCORE <%s>\r\nTo: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n",
		remitente, destinatario, asunto,
	)

	mensaje := []byte(headers + cuerpoHTML.String())

	// Autenticacion y envio
	auth := smtp.PlainAuth("", remitente, password, host)
	err = smtp.SendMail(host+":"+puerto, auth, remitente, []string{destinatario}, mensaje)
	if err != nil {
		return fmt.Errorf("error al enviar el correo a %s: %v", destinatario, err)
	}

	log.Printf("[EMAIL] Correo enviado exitosamente a %s (plantilla: %s)", destinatario, archivoPlantilla)
	return nil
}

// EnviarCorreoConfirmacion envia el correo de confirmacion de cuenta
func EnviarCorreoConfirmacion(destinatario, nombreUsuario, token string) error {
	datos := struct {
		NombreUsuario      string
		CodigoConfirmacion string
	}{
		NombreUsuario:      nombreUsuario,
		CodigoConfirmacion: token,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Confirma tu cuenta en EVENTCORE",
		"email-confirmacion-correo.html",
		datos,
	)
}

// EnviarCorreo2FA envía el código de seguridad dinámico al administrador usando plantilla HTML
func EnviarCorreo2FA(destinatario string, nombreUsuario string, codigo string) error {
	datos := struct {
		NombreUsuario string
		Codigo2FA     string
	}{
		NombreUsuario: nombreUsuario,
		Codigo2FA:     codigo,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Código de Seguridad (Administrador) - EVENTCORE",
		"email-2fa.html",
		datos,
	)
}

// EnviarCorreoRecuperacion envía el código temporal para restablecer la contraseña
func EnviarCorreoRecuperacion(destinatario, nombreUsuario, codigo string) error {
	datos := struct {
		NombreUsuario      string
		CodigoRecuperacion string
	}{
		NombreUsuario:      nombreUsuario,
		CodigoRecuperacion: codigo,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Recuperación de Contraseña - EVENTCORE",
		"email-recuperacion.html",
		datos,
	)
}

// EnviarCorreoReembolsoProcesado envía el comprobante genérico de reembolso
func EnviarCorreoReembolsoProcesado(destinatario, nombreUsuario, nombreEvento, monto, linkPDF string) error {
	datos := struct {
		NombreUsuario    string
		NombreEvento     string
		MontoReembolsado string
		LinkPDF          string
	}{
		NombreUsuario:    nombreUsuario,
		NombreEvento:     nombreEvento,
		MontoReembolsado: monto,
		LinkPDF:          linkPDF,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Reembolso Procesado - EVENTCORE",
		"email-reembolso-procesado.html",
		datos,
	)
}

// EnviarCorreoInvitacion envía el código de invitación para un evento
func EnviarCorreoInvitacion(destinatario, nombreUsuario, nombreEvento, fechaInicio, codigoInvitacion string) error {
	datos := struct {
		NombreUsuario    string
		NombreEvento     string
		FechaInicio      string
		CodigoInvitacion string
	}{
		NombreUsuario:    nombreUsuario,
		NombreEvento:     nombreEvento,
		FechaInicio:      fechaInicio,
		CodigoInvitacion: codigoInvitacion,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Invitación Exclusiva - EVENTCORE",
		"email-invitacion-evento.html",
		datos,
	)
}

// EnviarCorreoInscripcion envia el correo de inscripcion usando la plantilla oficial
func EnviarCorreoInscripcion(destinatario, nombreUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace, tipoEntrada string) error {
	datos := struct {
		NombreUsuario string
		NombreEvento  string
		FechaInicio   string
		HoraInicio    string
		LugarOEnlace  string
		TipoEntrada   string
	}{
		NombreUsuario: nombreUsuario,
		NombreEvento:  nombreEvento,
		FechaInicio:   fechaInicio,
		HoraInicio:    horaInicio,
		LugarOEnlace:  lugarOEnlace,
		TipoEntrada:   tipoEntrada,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Inscripción Confirmada - EVENTCORE",
		"email-inscripcion-aprobada.html",
		datos,
	)
}

// EnviarCorreoPagoConfirmado envia el correo de pago
func EnviarCorreoPagoConfirmado(destinatario, nombreUsuario, referencia, nombreEvento, metodoPago, monto string) error {
	datos := struct {
		NombreUsuario         string
		ReferenciaTransaccion string
		NombreEvento          string
		MetodoPago            string
		MontoPagado           string
	}{
		NombreUsuario:         nombreUsuario,
		ReferenciaTransaccion: referencia,
		NombreEvento:          nombreEvento,
		MetodoPago:            metodoPago,
		MontoPagado:           monto,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Pago Confirmado - EVENTCORE",
		"email-pago-confirmado.html",
		datos,
	)
}

// EnviarCorreoAlertaSeguridad envia la alerta de cambio de tarjeta
func EnviarCorreoAlertaSeguridad(destinatario, nombreUsuario, ultimos4, fechaHora string) error {
	datos := struct {
		NombreUsuario   string
		Ultimos4Digitos string
		FechaHoraCambio string
	}{
		NombreUsuario:   nombreUsuario,
		Ultimos4Digitos: ultimos4,
		FechaHoraCambio: fechaHora,
	}

	return EnviarCorreoHTML(
		destinatario,
		"Alerta de Seguridad - Cambio de Tarjeta",
		"email-alerta-seguridad.html",
		datos,
	)
}