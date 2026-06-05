package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"eventcore/config"
	"eventcore/models"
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
		
		// Capitalizar el rol para el frontend (Administrador / Asistente)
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

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Usuario actualizado exitosamente"})
}

// DeleteUsuario realiza un borrado logico del usuario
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

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Usuario eliminado exitosamente (borrado logico)"})
}
