package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"eventcore/config"
	"eventcore/middlewares"
	"eventcore/models"
	"eventcore/utils"

	"golang.org/x/crypto/bcrypt"
)

// GetUsuarios obtiene la lista de usuarios activos
func GetUsuarios(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	rows, err := config.DB.Query(`
		SELECT id_usuario, nombre_completo, correo_electronico, telefono, 
		       organizacion, ISNULL(cargo, ''), pais_residencia, fotografia_url, 
		       rol, correo_confirmado, activo, fecha_creacion, fecha_actualizacion
		FROM Usuarios 
		WHERE activo = 1
	`)
	if err != nil {
		http.Error(w, "Error al consultar usuarios: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var usuarios []models.Usuario
	for rows.Next() {
		var u models.Usuario
		var cargo string
		err := rows.Scan(
			&u.ID, &u.NombreCompleto, &u.CorreoElectronico, &u.Telefono,
			&u.Organizacion, &cargo, &u.PaisResidencia, &u.FotografiaURL,
			&u.Rol, &u.CorreoConfirmado, &u.Activo, &u.FechaCreacion, &u.FechaActualizacion,
		)
		if err != nil {
			http.Error(w, "Error al procesar usuarios: "+err.Error(), http.StatusInternalServerError)
			return
		}
		
		u.Cargo = &cargo
		
		// rol para el frontend (Administrador / Asistente)
		u.Rol = strings.Title(u.Rol)
		
		usuarios = append(usuarios, u)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(usuarios)
}

// UpdateUsuario actualiza los datos de un usuario
func UpdateUsuario(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	// Extraer ID de la URL (ej. /api/usuarios?id=5)
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de usuario requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID de usuario invalido", http.StatusBadRequest)
		return
	}

	var u models.Usuario
	if err := json.NewDecoder(r.Body).Decode(&u); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	// Actualizar en base de datos
	query := `
		UPDATE Usuarios 
		SET nombre_completo = @p1, 
		    telefono = @p2, 
		    organizacion = @p3, 
		    cargo = @p4, 
		    pais_residencia = @p5, 
		    rol = @p6,
		    fecha_actualizacion = GETDATE()
		WHERE id_usuario = @p7
	`
	
	rolDB := strings.ToLower(u.Rol)
	if rolDB != "administrador" && rolDB != "asistente" {
		rolDB = "asistente" // Valor por defecto seguro
	}

	if rolDB == "administrador" {
		var currentRol string
		config.DB.QueryRowContext(r.Context(), "SELECT rol FROM Usuarios WHERE id_usuario = @p1", id).Scan(&currentRol)
		if strings.ToLower(currentRol) != "administrador" {
			var activeAdmins int
			config.DB.QueryRowContext(r.Context(), "SELECT COUNT(1) FROM Usuarios WHERE LOWER(rol) = 'administrador' AND activo = 1").Scan(&activeAdmins)
			if activeAdmins >= 1 {
				http.Error(w, "Solo puede haber un administrador en el sistema", http.StatusBadRequest)
				return
			}
		}
	}

	var cargoVal string
	if u.Cargo != nil {
		cargoVal = *u.Cargo
	}

	result, err := config.DB.Exec(query, 
		u.NombreCompleto, u.Telefono, u.Organizacion, cargoVal, 
		u.PaisResidencia, rolDB, id,
	)
	
	if err != nil {
		http.Error(w, "Error al actualizar usuario: "+err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Usuario no encontrado", http.StatusNotFound)
		return
	}

	RegistrarLog(r, "ACTUALIZAR_USUARIO", "Usuario actualizado: "+u.NombreCompleto, "Usuarios", id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Usuario actualizado exitosamente"})
}

// DeleteUsuario borra un usuario
func DeleteUsuario(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de usuario requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID de usuario invalido", http.StatusBadRequest)
		return
	}

	// Borrado logico
	result, err := config.DB.Exec("UPDATE Usuarios SET activo = 0 WHERE id_usuario = @p1", id)
	if err != nil {
		http.Error(w, "Error al eliminar usuario: "+err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Usuario no encontrado", http.StatusNotFound)
		return
	}

	RegistrarLog(r, "ELIMINAR_USUARIO", "Usuario eliminado (borrado logico) ID: "+strconv.Itoa(id), "Usuarios", id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Usuario eliminado exitosamente (borrado logico)"})
}

// CreateUsuarioAdmin permite al admin crear usuarios directamente
func CreateUsuarioAdmin(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		NombreCompleto    string `json:"nombre_completo"`
		CorreoElectronico string `json:"correo_electronico"`
		Contrasena        string `json:"contrasena"`
		Telefono          string `json:"telefono"`
		Organizacion      string `json:"organizacion"`
		Cargo             string `json:"cargo"`
		PaisResidencia    string `json:"pais_residencia"`
		FotografiaURL     string `json:"fotografia_url"`
		Rol               string `json:"rol"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	if req.NombreCompleto == "" || req.CorreoElectronico == "" || req.Contrasena == "" {
		http.Error(w, "Faltan campos obligatorios", http.StatusBadRequest)
		return
	}

	if req.FotografiaURL == "" {
		req.FotografiaURL = "/uploads/default-profile.png"
	}
	if req.Telefono == "" {
		req.Telefono = "00000000"
	}
	if req.Organizacion == "" {
		req.Organizacion = "N/A"
	}
	if req.PaisResidencia == "" {
		req.PaisResidencia = "Guatemala"
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Contrasena), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Error interno al procesar la contrasena", http.StatusInternalServerError)
		return
	}

	rolDB := strings.ToLower(req.Rol)
	if rolDB != "administrador" && rolDB != "asistente" {
		rolDB = "asistente" // Valor por defecto seguro
	}

	if rolDB == "administrador" {
		var activeAdmins int
		config.DB.QueryRowContext(r.Context(), "SELECT COUNT(1) FROM Usuarios WHERE LOWER(rol) = 'administrador' AND activo = 1").Scan(&activeAdmins)
		if activeAdmins >= 1 {
			http.Error(w, "Solo puede haber un administrador en el sistema", http.StatusBadRequest)
			return
		}
	}

	// Verificar si ya existe un usuario inactivo con ese correo (eliminado logicamente)
	var existingID int
	var existingActivo bool
	errCheck := config.DB.QueryRowContext(r.Context(),
		"SELECT id_usuario, activo FROM Usuarios WHERE correo_electronico = @p1",
		sql.Named("p1", req.CorreoElectronico)).Scan(&existingID, &existingActivo)

	if errCheck == nil {
		if existingActivo {
			// El usuario ya existe y esta activo
			http.Error(w, "Ya existe un usuario activo con ese correo electronico", http.StatusConflict)
			return
		}
		// El usuario existe pero esta inactivo: reactivar y actualizar datos
		queryReactivar := `
			UPDATE Usuarios 
			SET nombre_completo = @p1, contrasena_hash = @p2, telefono = @p3,
			    organizacion = @p4, cargo = @p5, pais_residencia = @p6, 
			    fotografia_url = @p7, rol = @p8, correo_confirmado = 1, 
			    activo = 1, fecha_actualizacion = GETDATE()
			WHERE id_usuario = @p9
		`
		_, err = config.DB.ExecContext(r.Context(), queryReactivar,
			sql.Named("p1", req.NombreCompleto), sql.Named("p2", string(hash)),
			sql.Named("p3", req.Telefono), sql.Named("p4", req.Organizacion),
			sql.Named("p5", req.Cargo), sql.Named("p6", req.PaisResidencia),
			sql.Named("p7", req.FotografiaURL), sql.Named("p8", rolDB),
			sql.Named("p9", existingID),
		)
		if err != nil {
			http.Error(w, "Error al reactivar usuario: "+err.Error(), http.StatusInternalServerError)
			return
		}
	} else {
		// No existe, insertar nuevo
		query := `
			INSERT INTO Usuarios (
				nombre_completo, correo_electronico, contrasena_hash, telefono,
				organizacion, cargo, pais_residencia, fotografia_url,
				rol, correo_confirmado, activo
			)
			VALUES (@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8, @p9, 1, 1)
		`
		_, err = config.DB.ExecContext(r.Context(), query,
			sql.Named("p1", req.NombreCompleto), sql.Named("p2", req.CorreoElectronico),
			sql.Named("p3", string(hash)), sql.Named("p4", req.Telefono),
			sql.Named("p5", req.Organizacion), sql.Named("p6", req.Cargo),
			sql.Named("p7", req.PaisResidencia), sql.Named("p8", req.FotografiaURL),
			sql.Named("p9", rolDB),
		)
		if err != nil {
			http.Error(w, "Error al crear el usuario en la BD: "+err.Error(), http.StatusInternalServerError)
			return
		}
	}

	RegistrarLog(r, "CREAR_USUARIO_ADMIN", "Usuario creado por admin: "+req.NombreCompleto, "Usuarios", 0)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Usuario creado exitosamente",
	})
}

func GetMiPerfil(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	idUsuario := r.Context().Value(middlewares.ContextUserID)
	if idUsuario == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}

	query := `SELECT id_usuario, nombre_completo, correo_electronico, telefono, organizacion, cargo, pais_residencia, fotografia_url, rol, fecha_creacion FROM Usuarios WHERE id_usuario = @p1`
	var u models.Usuario
	var foto sql.NullString
	err := config.DB.QueryRowContext(r.Context(), query, sql.Named("p1", idUsuario)).Scan(
		&u.ID, &u.NombreCompleto, &u.CorreoElectronico, &u.Telefono, &u.Organizacion, &u.Cargo, &u.PaisResidencia, &foto, &u.Rol, &u.FechaCreacion,
	)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Usuario no encontrado", http.StatusNotFound)
			return
		}
		http.Error(w, "Error al consultar base de datos", http.StatusInternalServerError)
		return
	}
	if foto.Valid {
		u.FotografiaURL = foto.String
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(u)
}

func UpdateMiPerfil(w http.ResponseWriter, r *http.Request) {
	idUsuario := r.Context().Value(middlewares.ContextUserID)
	if idUsuario == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}

	var req struct {
		Nombre       string `json:"nombre"`
		Telefono     string `json:"telefono"`
		Organizacion string `json:"organizacion"`
		Cargo        string `json:"cargo"`
		Pais         string `json:"pais"`
		FotografiaURL string `json:"fotografia_url,omitempty"`
		FotoPerfil   string `json:"fotoPerfil,omitempty"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo inválido", http.StatusBadRequest)
		return
	}

	// Usar fotografia_url si se envía, sino fotoPerfil (compatibilidad)
	fotoURL := req.FotografiaURL
	if fotoURL == "" {
		fotoURL = req.FotoPerfil
	}

	query := `
		UPDATE Usuarios 
		SET nombre_completo = @p1, telefono = @p2, organizacion = @p3, cargo = @p4, pais_residencia = @p5, fotografia_url = @p6, fecha_actualizacion = GETDATE()
		WHERE id_usuario = @p7
	`

	_, err := config.DB.ExecContext(r.Context(), query, sql.Named("p1", req.Nombre), sql.Named("p2", req.Telefono), sql.Named("p3", req.Organizacion), sql.Named("p4", req.Cargo), sql.Named("p5", req.Pais), sql.Named("p6", fotoURL), sql.Named("p7", idUsuario))
	if err != nil {
		http.Error(w, "Error al actualizar perfil: "+err.Error(), http.StatusInternalServerError)
		return
	}

	RegistrarLog(r, "ACTUALIZAR_PERFIL", "Perfil propio actualizado", "Usuarios", 0)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Perfil actualizado correctamente"})
}

// CambiarTarjeta (Simulacion de actualizacion de tarjeta para flujo de correo)
func CambiarTarjeta(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	userIDClaim := r.Context().Value(middlewares.ContextUserID)
	if userIDClaim == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}
	idUsuario := int(userIDClaim.(float64))

	var req struct {
		Ultimos4 string `json:"ultimos_4_digitos"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	// Obtener datos del usuario
	var nombreUsuario, emailUsuario string
	config.DB.QueryRowContext(r.Context(), "SELECT nombre_completo, correo_electronico FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&nombreUsuario, &emailUsuario)

	// Enviar correo de alerta de forma asincrona
	go func() {
		errEmail := utils.EnviarCorreoAlertaSeguridad(emailUsuario, nombreUsuario, req.Ultimos4, "Ahora mismo")
		if errEmail != nil {
			fmt.Println("Error enviando correo de seguridad:", errEmail)
		}
	}()

	RegistrarLog(r, "ACTUALIZAR_TARJETA_PERFIL", "Actualizacion de tarjeta: ****"+req.Ultimos4, "Usuarios", idUsuario)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Tarjeta actualizada"})
}

func UpdateMiContrasena(w http.ResponseWriter, r *http.Request) {
	idUsuario := r.Context().Value(middlewares.ContextUserID)
	if idUsuario == nil {
		http.Error(w, "No autorizado", http.StatusUnauthorized)
		return
	}

	var req struct {
		Actual    string `json:"actual"`
		Nueva     string `json:"nueva"`
		Confirmar string `json:"confirmar"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo inválido", http.StatusBadRequest)
		return
	}

	if req.Nueva != req.Confirmar {
		http.Error(w, "Las contraseñas no coinciden", http.StatusBadRequest)
		return
	}

	var hashActual string
	err := config.DB.QueryRowContext(r.Context(), "SELECT contrasena_hash FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&hashActual)
	if err != nil {
		http.Error(w, "Error al obtener datos del usuario", http.StatusInternalServerError)
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hashActual), []byte(req.Actual)); err != nil {
		http.Error(w, "La contraseña actual es incorrecta", http.StatusUnauthorized)
		return
	}

	hashNueva, err := bcrypt.GenerateFromPassword([]byte(req.Nueva), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Error al generar hash", http.StatusInternalServerError)
		return
	}

	_, err = config.DB.ExecContext(r.Context(), "UPDATE Usuarios SET contrasena_hash = @p1, fecha_actualizacion = GETDATE() WHERE id_usuario = @p2", sql.Named("p1", string(hashNueva)), sql.Named("p2", idUsuario))
	if err != nil {
		http.Error(w, "Error al actualizar contraseña", http.StatusInternalServerError)
		return
	}

	RegistrarLog(r, "CAMBIAR_CONTRASENA", "Contrasena cambiada exitosamente", "Usuarios", 0)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Contraseña actualizada exitosamente"})
}
