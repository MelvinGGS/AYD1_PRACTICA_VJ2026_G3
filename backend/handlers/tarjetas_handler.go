package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"eventcore/config"
	"eventcore/middlewares"
	"eventcore/utils"
)

// Tarjeta representa un registro en la tabla TarjetasPago
type Tarjeta struct {
	ID              int    `json:"id_tarjeta"`
	IDUsuario       int    `json:"id_usuario"`
	Ultimos4        string `json:"ultimos_4_digitos"`
	TipoTarjeta     string `json:"tipo_tarjeta"`
	NombreTitular   string `json:"nombre_titular"`
	FechaExpiracion string `json:"fecha_expiracion"`
	TokenTarjeta    string `json:"token_tarjeta"`
}

// TarjetaRequest struct para registrar tarjetas
type TarjetaRequest struct {
	NumeroTarjeta   string `json:"numero_tarjeta"`
	TipoTarjeta     string `json:"tipo_tarjeta"`
	NombreTitular   string `json:"nombre_titular"`
	FechaExpiracion string `json:"fecha_expiracion"`
}

// GetMisTarjetas obtiene todas las tarjetas activas de un usuario asistente
func GetMisTarjetas(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	userIDClaim := r.Context().Value(middlewares.ContextUserID)
	if userIDClaim == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}
	idUsuario := int(userIDClaim.(float64))

	rows, err := config.DB.QueryContext(r.Context(), `
		SELECT id_tarjeta, id_usuario, ultimos_4_digitos, tipo_tarjeta, nombre_titular, fecha_expiracion, token_tarjeta 
		FROM TarjetasPago 
		WHERE id_usuario = @p1 AND activa = 1
		ORDER BY fecha_creacion DESC
	`, sql.Named("p1", idUsuario))
	if err != nil {
		http.Error(w, "Error al listar tarjetas: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var tarjetas []Tarjeta
	for rows.Next() {
		var t Tarjeta
		err := rows.Scan(&t.ID, &t.IDUsuario, &t.Ultimos4, &t.TipoTarjeta, &t.NombreTitular, &t.FechaExpiracion, &t.TokenTarjeta)
		if err != nil {
			http.Error(w, "Error al procesar tarjetas: "+err.Error(), http.StatusInternalServerError)
			return
		}
		tarjetas = append(tarjetas, t)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(tarjetas)
}

// CreateTarjeta agrega una tarjeta de pago nueva
func CreateTarjeta(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	userIDClaim := r.Context().Value(middlewares.ContextUserID)
	if userIDClaim == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}
	idUsuario := int(userIDClaim.(float64))

	var req TarjetaRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	numeroClean := strings.ReplaceAll(req.NumeroTarjeta, " ", "")
	numeroClean = strings.ReplaceAll(numeroClean, "-", "")
	if len(numeroClean) < 13 || len(numeroClean) > 19 {
		http.Error(w, "Numero de tarjeta invalido", http.StatusBadRequest)
		return
	}
	ultimos4 := numeroClean[len(numeroClean)-4:]

	tipo := strings.ToLower(req.TipoTarjeta)
	if tipo != "debito" && tipo != "credito" {
		http.Error(w, "Tipo de tarjeta debe ser debito o credito", http.StatusBadRequest)
		return
	}

	if req.NombreTitular == "" || req.FechaExpiracion == "" {
		http.Error(w, "Campos obligatorios faltantes", http.StatusBadRequest)
		return
	}

	token := "TOKEN-" + utils.GenerarToken()

	var newID int
	query := `
		INSERT INTO TarjetasPago (id_usuario, ultimos_4_digitos, tipo_tarjeta, nombre_titular, fecha_expiracion, token_tarjeta, activa, fecha_creacion, fecha_actualizacion)
		OUTPUT INSERTED.id_tarjeta
		VALUES (@p1, @p2, @p3, @p4, @p5, @p6, 1, GETDATE(), GETDATE())
	`
	err := config.DB.QueryRowContext(r.Context(), query,
		sql.Named("p1", idUsuario),
		sql.Named("p2", ultimos4),
		sql.Named("p3", tipo),
		sql.Named("p4", req.NombreTitular),
		sql.Named("p5", req.FechaExpiracion),
		sql.Named("p6", token),
	).Scan(&newID)

	if err != nil {
		http.Error(w, "Error al crear tarjeta: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Obtener datos del usuario para el correo
	var nombreUsuario, emailUsuario string
	config.DB.QueryRowContext(r.Context(), "SELECT nombre_completo, correo_electronico FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&nombreUsuario, &emailUsuario)

	// Enviar correo de alerta asincronamente
	go func() {
		errMail := utils.EnviarCorreoAlertaSeguridad(emailUsuario, nombreUsuario, ultimos4, "Registro de tarjeta")
		if errMail != nil {
			fmt.Println("Error enviando alerta de tarjeta:", errMail)
		}
	}()

	RegistrarLog(r, "REGISTRAR_TARJETA", "Tarjeta registrada exitosamente", "TarjetasPago", 0)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":    "Tarjeta registrada exitosamente",
		"id_tarjeta": newID,
	})
}

// DeleteTarjeta elimina lógicamente una tarjeta
func DeleteTarjeta(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	userIDClaim := r.Context().Value(middlewares.ContextUserID)
	if userIDClaim == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}
	idUsuario := int(userIDClaim.(float64))

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID requerido", http.StatusBadRequest)
		return
	}

	var ultimos4 string
	err := config.DB.QueryRowContext(r.Context(), "SELECT ultimos_4_digitos FROM TarjetasPago WHERE id_tarjeta = @p1 AND id_usuario = @p2 AND activa = 1", sql.Named("p1", idStr), sql.Named("p2", idUsuario)).Scan(&ultimos4)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Tarjeta no encontrada", http.StatusNotFound)
			return
		}
		http.Error(w, "Error al verificar tarjeta: "+err.Error(), http.StatusInternalServerError)
		return
	}

	_, err = config.DB.ExecContext(r.Context(), "UPDATE TarjetasPago SET activa = 0, fecha_actualizacion = GETDATE() WHERE id_tarjeta = @p1 AND id_usuario = @p2", sql.Named("p1", idStr), sql.Named("p2", idUsuario))
	if err != nil {
		http.Error(w, "Error al eliminar tarjeta: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Obtener datos del usuario para el correo
	var nombreUsuario, emailUsuario string
	config.DB.QueryRowContext(r.Context(), "SELECT nombre_completo, correo_electronico FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&nombreUsuario, &emailUsuario)

	// Enviar correo de alerta asincronamente
	go func() {
		errMail := utils.EnviarCorreoAlertaSeguridad(emailUsuario, nombreUsuario, ultimos4, "Eliminación de tarjeta")
		if errMail != nil {
			fmt.Println("Error enviando alerta de tarjeta:", errMail)
		}
	}()

	RegistrarLog(r, "ELIMINAR_TARJETA", "Tarjeta eliminada exitosamente", "TarjetasPago", 0)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Tarjeta eliminada exitosamente"})
}
