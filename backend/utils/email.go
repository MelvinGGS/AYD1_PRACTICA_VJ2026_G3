package utils

import (
	"bytes"
	"fmt"
	"html/template"
	"log"
	"net/smtp"
	"os"
	"path/filepath"
	"runtime"
)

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