package handlers

import (
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"time"
	"fmt"
	"os"
	"math/big"
	"github.com/golang-jwt/jwt/v5"

	"golang.org/x/crypto/bcrypt"
	
	"eventcore/config" 
	"eventcore/models" 
	"eventcore/utils"

)


type LoginRequest struct {
	CorreoElectronico string `json:"correo_electronico"`
	Contrasena        string `json:"contrasena"`
}

type Validar2FARequest struct {
	CorreoElectronico string `json:"correo_electronico"`
	Codigo2FA         string `json:"codigo_2fa"`
}

// RecuperarRequest define el payload para solicitar la recuperación
type RecuperarRequest struct {
	CorreoElectronico string `json:"correo_electronico"`
}

// RestablecerRequest define el payload para enviar la nueva contraseña
type RestablecerRequest struct {
	CorreoElectronico string `json:"correo_electronico"`
	Codigo            string `json:"codigo"`
	NuevaContrasena   string `json:"nueva_contrasena"`
}

// generarToken crea un string aleatorio de 6 digitos para la confirmación de correo
func generarToken() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", n.Int64()), nil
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

	if req.FotografiaURL == "" {
		req.FotografiaURL = "/uploads/default-profile.png"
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

	// Verificar si ya existe un usuario con ese correo (activo o inactivo)
	var existingID int
	var existingActivo bool
	errCheck := config.DB.QueryRowContext(r.Context(),
		"SELECT id_usuario, activo FROM Usuarios WHERE LOWER(correo_electronico) = LOWER(@p1)",
		sql.Named("p1", req.CorreoElectronico)).Scan(&existingID, &existingActivo)

	if errCheck == nil {
		if existingActivo {
			http.Error(w, "Ya existe una cuenta con ese correo electronico", http.StatusConflict)
			return
		}
		// Usuario inactivo (eliminado logicamente): reactivar con datos nuevos
		queryReactivar := `
			UPDATE Usuarios 
			SET nombre_completo = @p1, contrasena_hash = @p2, telefono = @p3,
			    organizacion = @p4, cargo = @p5, pais_residencia = @p6,
			    fotografia_url = @p7, rol = 'asistente', correo_confirmado = 0,
			    activo = 1, token_confirmacion = @p8, fecha_actualizacion = GETDATE()
			WHERE id_usuario = @p9
		`
		_, err = config.DB.ExecContext(r.Context(), queryReactivar,
			sql.Named("p1", req.NombreCompleto), sql.Named("p2", string(hash)),
			sql.Named("p3", req.Telefono), sql.Named("p4", req.Organizacion),
			sql.Named("p5", req.Cargo), sql.Named("p6", req.PaisResidencia),
			sql.Named("p7", req.FotografiaURL), sql.Named("p8", tokenConfirmacion),
			sql.Named("p9", existingID),
		)
		if err != nil {
			http.Error(w, "Error al reactivar el usuario", http.StatusInternalServerError)
			return
		}
	} else {
		// No existe, insertar nuevo
		query := `
			INSERT INTO Usuarios (
				nombre_completo, correo_electronico, contrasena_hash, telefono,
				organizacion, cargo, pais_residencia, fotografia_url,
				rol, correo_confirmado, activo, token_confirmacion
			)
			VALUES (@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8, 'asistente', 0, 1, @p9)
		`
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
	}

	// enviar correo con token
	errCorreo := utils.EnviarCorreoConfirmacion(req.CorreoElectronico, req.NombreCompleto, tokenConfirmacion)
	if errCorreo != nil {
		// El usuario ya fue creado, logueamos el error pero no bloqueamos el registro
		log.Printf("[ERROR] No se pudo enviar el correo de confirmacion a %s: %v", req.CorreoElectronico, errCorreo)
	}

	RegistrarLog(r, "REGISTRO_USUARIO", "Nuevo registro de asistente: "+req.CorreoElectronico, "Usuarios", 0)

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
	RegistrarLog(r, "CONFIRMAR_CORREO", "Correo confirmado con token", "Usuarios", 0)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"mensaje": "Correo confirmado exitosamente. Ya puedes iniciar sesión.",
	})
}

// generarCodigoOTP crea un código numérico aleatorio de 6 dígitos
func generarCodigoOTP() (string, error) {
	max := big.NewInt(1000000)
	n, err := rand.Int(rand.Reader, max)
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", n.Int64()), nil
}

// Login inicial
func Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req LoginRequest
	json.NewDecoder(r.Body).Decode(&req)

	var idUsuario int
	var hashAlmacenado, rol, nombreCompleto string
	var correoConfirmado bool

	query := `SELECT id_usuario, contrasena_hash, rol, correo_confirmado, nombre_completo 
	          FROM Usuarios WHERE LOWER(correo_electronico) = LOWER(@p1) AND activo = 1`

	err := config.DB.QueryRowContext(r.Context(), query, sql.Named("p1", req.CorreoElectronico)).
		Scan(&idUsuario, &hashAlmacenado, &rol, &correoConfirmado, &nombreCompleto)

	if err != nil || !correoConfirmado {
		http.Error(w, "Credenciales inválidas o correo no confirmado", http.StatusUnauthorized)
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hashAlmacenado), []byte(req.Contrasena)); err != nil {
		http.Error(w, "Credenciales inválidas", http.StatusUnauthorized)
		return
	}

	// lógica administrador doble autenticacion
	if rol == "administrador" {
		codigoOTP, _ := generarCodigoOTP()

		// guardar código temporal en la base de datos (para admin)
		queryUpdate := `UPDATE Usuarios SET token_confirmacion = @p1 WHERE id_usuario = @p2`
		_, errDB := config.DB.ExecContext(r.Context(), queryUpdate, sql.Named("p1", codigoOTP), sql.Named("p2", idUsuario))
		if errDB != nil {
			http.Error(w, "Error al generar código de seguridad", http.StatusInternalServerError)
			return
		}

		// Enviamos el correo con el código OTP usando plantilla HTML
		utils.EnviarCorreo2FA(req.CorreoElectronico, nombreCompleto, codigoOTP)

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusAccepted)
		json.NewEncoder(w).Encode(map[string]interface{}{
			"mensaje":      "Credenciales correctas. Se ha enviado un código de seguridad a su correo.",
			"requiere_2fa": true,
			"rol":          rol,
		})
		return
	}

	// LÓGICA PARA ASISTENTE (Generación directa del JWT)
	RegistrarLog(r, "LOGIN", "Inicio de sesion: "+req.CorreoElectronico, "Usuarios", idUsuario)
	generarYEnviarJWT(w, idUsuario, rol)
}

// 2do PASO: Validar el código del administrador
func VerificarAdmin2FA(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req Validar2FARequest
	json.NewDecoder(r.Body).Decode(&req)

	var idUsuario int
	var rol string

	// Buscamos al usuario usando el correo y el código OTP exacto
	query := `SELECT id_usuario, rol FROM Usuarios 
	          WHERE LOWER(correo_electronico) = LOWER(@p1) AND token_confirmacion = @p2 AND rol = 'administrador'`

	err := config.DB.QueryRowContext(r.Context(), query, 
		sql.Named("p1", req.CorreoElectronico), 
		sql.Named("p2", req.Codigo2FA)).Scan(&idUsuario, &rol)

	if err != nil {
		http.Error(w, "Código de seguridad inválido o expirado", http.StatusUnauthorized)
		return
	}

	// Limpiamos el token de la BD para que no se pueda reutilizar (seguridad)
	config.DB.ExecContext(r.Context(), `UPDATE Usuarios SET token_confirmacion = NULL WHERE id_usuario = @p1`, sql.Named("p1", idUsuario))

	RegistrarLog(r, "LOGIN_ADMIN_2FA", "Verificacion 2FA exitosa: "+req.CorreoElectronico, "Usuarios", idUsuario)

	// Generamos el JWT definitivo
	generarYEnviarJWT(w, idUsuario, rol)
}

// Función auxiliar para no repetir código de generación JWT
func generarYEnviarJWT(w http.ResponseWriter, idUsuario int, rol string) {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"id_usuario": idUsuario,
		"rol":        rol,
		"exp":        time.Now().Add(time.Hour * 24).Unix(),
	})

	secretoJWT := os.Getenv("JWT_SECRET")
	tokenString, _ := token.SignedString([]byte(secretoJWT))

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"mensaje": "Login exitoso",
		"token":   tokenString,
		"rol":     rol,
	})
}


// SolicitarRecuperacion (Paso 1): Genera y envía el código de recuperación
func SolicitarRecuperacion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req RecuperarRequest
	json.NewDecoder(r.Body).Decode(&req)

	var idUsuario int
	var nombreCompleto string

	// Verificar si el correo existe
	err := config.DB.QueryRowContext(r.Context(), "SELECT id_usuario, nombre_completo FROM Usuarios WHERE LOWER(correo_electronico) = LOWER(@p1) AND activo = 1", sql.Named("p1", req.CorreoElectronico)).Scan(&idUsuario, &nombreCompleto)
	if err != nil {
		// Por seguridad, siempre devolvemos el mismo mensaje aunque el correo no exista
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"mensaje": "Si el correo está registrado, recibirás las instrucciones."})
		return
	}

	codigoOTP, _ := generarCodigoOTP()

	// Guardar el token en la db
	_, err = config.DB.ExecContext(r.Context(), "UPDATE Usuarios SET token_confirmacion = @p1 WHERE id_usuario = @p2", sql.Named("p1", codigoOTP), sql.Named("p2", idUsuario))
	if err == nil {
		utils.EnviarCorreoRecuperacion(req.CorreoElectronico, nombreCompleto, codigoOTP)
		RegistrarLog(r, "SOLICITAR_RECUPERACION", "Solicitud de recuperacion de contrasena para: "+req.CorreoElectronico, "Usuarios", idUsuario)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"mensaje": "Si el correo está registrado, recibirás las instrucciones."})
}

// RestablecerContrasena (Paso 2): Valida el código y actualiza la contraseña
func RestablecerContrasena(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Método no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req RestablecerRequest
	json.NewDecoder(r.Body).Decode(&req)

	if req.NuevaContrasena == "" || req.Codigo == "" {
		http.Error(w, "Faltan datos requeridos", http.StatusBadRequest)
		return
	}

	// Verificar que el usuario y el código coincidan
	var idUsuario int
	err := config.DB.QueryRowContext(r.Context(), "SELECT id_usuario FROM Usuarios WHERE LOWER(correo_electronico) = LOWER(@p1) AND token_confirmacion = @p2 AND activo = 1", sql.Named("p1", req.CorreoElectronico), sql.Named("p2", req.Codigo)).Scan(&idUsuario)
	
	if err != nil {
		http.Error(w, "Código inválido o expirado", http.StatusBadRequest)
		return
	}

	// Hashear la nueva contraseña
	hash, err := bcrypt.GenerateFromPassword([]byte(req.NuevaContrasena), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Error al procesar la contraseña", http.StatusInternalServerError)
		return
	}

	// Actualizar la contraseña y limpiar el token
	_, err = config.DB.ExecContext(r.Context(), "UPDATE Usuarios SET contrasena_hash = @p1, token_confirmacion = NULL WHERE id_usuario = @p2", sql.Named("p1", string(hash)), sql.Named("p2", idUsuario))
	
	if err != nil {
		http.Error(w, "Error al actualizar la contraseña", http.StatusInternalServerError)
		return
	}

	RegistrarLog(r, "RESTABLECER_CONTRASENA", "Contrasena restablecida para usuario", "Usuarios", idUsuario)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"mensaje": "Contraseña actualizada correctamente. Ya puedes iniciar sesión."})
}