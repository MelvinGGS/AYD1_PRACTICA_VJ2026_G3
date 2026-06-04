package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"net/http"

	"golang.org/x/crypto/bcrypt"
	
	// Importamos los paquetes de tu propio proyecto
	"eventcore/config" 
	"eventcore/models" 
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

	// Usamos config.DB directamente, que fue inicializado en main.go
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

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		"mensaje": "Usuario registrado exitosamente. Revisa tu correo.",
	})
}