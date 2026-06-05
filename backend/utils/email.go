package utils

import (
	"fmt"
	"net/smtp"
	"os"
)

// EnviarCorreoConfirmacion conecta con Gmail y envía el token al asistente
func EnviarCorreoConfirmacion(destinatario string, token string) error {
	remitente := os.Getenv("SMTP_USER")
	password := os.Getenv("SMTP_PASS")
	
	// Configuración de Gmail
	host := "smtp.gmail.com"
	puerto := "587"

	// Autenticación
	auth := smtp.PlainAuth("", remitente, password, host)

	// Estructura del correo
	asunto := "Subject: Confirma tu cuenta en EVENTCORE\n"
	mime := "MIME-version: 1.0;\nContent-Type: text/plain; charset=\"UTF-8\";\n\n"
	cuerpo := fmt.Sprintf("¡Hola!\n\nGracias por registrarte en EVENTCORE. Tu código de confirmación es:\n\n%s\n\nCopia y pega este código en la plataforma para activar tu cuenta.", token)
	
	mensaje := []byte(asunto + mime + cuerpo)

	// Envío del correo usando net/smtp
	err := smtp.SendMail(host+":"+puerto, auth, remitente, []string{destinatario}, mensaje)
	return err
}