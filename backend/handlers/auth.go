package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"log"
	"net/http"

	"golang.org/x/crypto/bcrypt"
	
	"eventcore/config" 
	"eventcore/models" 
	"eventcore/utils"
)

// generarToken crea un string aleatorio para la confirmación de correo
func generarToken() (string, error) {
	bytes := make([]byte, 16)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}

// RegistroAsistente maneja la creación de nuevos usuarios
func RegistroAsistente(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req models.RegistroRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Error al procesar la solicitud JSON", http.StatusBadRequest)
		return
	}

	if req.NombreCompleto == "" || req.CorreoElectronico == "" || req.Contrasena == "" || req.PaisResidencia == "" {
		http.Error(w, "Faltan campos obligatorios", http.StatusBadRequest)
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Contrasena), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Error interno al procesar la contraseña", http.StatusInternalServerError)
		return
	}

	tokenConfirmacion, err := generarToken()
	if err != nil {
		http.Error(w, "Error interno al generar el token", http.StatusInternalServerError)
		return
	}

	query := `
		INSERT INTO Usuarios (
			nombre_completo, correo_electronico, contrasena_hash, telefono,
			organizacion, cargo, pais_residencia, fotografia_url,
			rol, correo_confirmado, activo, token_confirmacion
		)
		VALUES (@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8, 'asistente', 0, 1, @p9)
	`

	// usamos ExecContext para ejecutar la consulta con los parámetros nombrados
	_, err = config.DB.ExecContext(r.Context(), query,
		sql.Named("p1", req.NombreCompleto),
		sql.Named("p2", req.CorreoElectronico),
		sql.Named("p3", string(hash)),
		sql.Named("p4", req.Telefono),
		sql.Named("p5", req.Organizacion),
		sql.Named("p6", req.Cargo),
		sql.Named("p7", req.PaisResidencia),
		sql.Named("p8", req.FotografiaURL),
		sql.Named("p9", tokenConfirmacion),
	)

	if err != nil {
		http.Error(w, "Error al registrar el usuario", http.StatusInternalServerError)
		return
	}

	// enviar correo con token
	errCorreo := utils.EnviarCorreoConfirmacion(req.CorreoElectronico, req.NombreCompleto, tokenConfirmacion)
	if errCorreo != nil {
		// El usuario ya fue creado, logueamos el error pero no bloqueamos el registro
		log.Printf("[ERROR] No se pudo enviar el correo de confirmacion a %s: %v", req.CorreoElectronico, errCorreo)
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		"mensaje": "Usuario registrado exitosamente. Revisa tu correo.",
	})
}

// funcion para confirmar el correo y activar la cuenta
func ConfirmarCorreo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	// esto obtiene el token 
	token := r.URL.Query().Get("token")
	if token == "" {
		http.Error(w, "Token no proporcionado", http.StatusBadRequest)
		return
	}

	// Solo actualizamos si el token coincide y el correo aún no está confirmado
	query := `
		UPDATE Usuarios 
		SET correo_confirmado = 1 
		WHERE token_confirmacion = @p1 AND correo_confirmado = 0
	`

	// ejecutamos consulta
	resultado, err := config.DB.ExecContext(r.Context(), query, sql.Named("p1", token))
	if err != nil {
		http.Error(w, "Error al procesar la confirmación en la base de datos", http.StatusInternalServerError)
		return
	}

	// verificar si se actualizó algún registro (es decir, si el token era válido y el correo no estaba confirmado)
	filasAfectadas, err := resultado.RowsAffected()
	if err != nil || filasAfectadas == 0 {
		http.Error(w, "Token inválido o el correo ya fue confirmado anteriormente", http.StatusBadRequest)
		return
	}

	// respuesta exitosa
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"mensaje": "Correo confirmado exitosamente. Ya puedes iniciar sesión.",
	})
}