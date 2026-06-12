package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"eventcore/config"
	"eventcore/models"
)

// GetPonentes obtiene la lista de todos los ponentes
func GetPonentes(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr != "" {
		id, err := strconv.Atoi(idStr)
		if err != nil {
			http.Error(w, "ID invalido", http.StatusBadRequest)
			return
		}

		row := config.DB.QueryRowContext(r.Context(), `
			SELECT id_ponente, nombre_completo, correo_electronico, fotografia_url, 
			       biografia, area_especializacion, organizacion, redes_sociales, 
			       activo, fecha_creacion, fecha_actualizacion
			FROM Ponentes WHERE id_ponente = @p1`, sql.Named("p1", id))

		var p models.Ponente
		var org, redes sql.NullString
		err = row.Scan(
			&p.ID, &p.NombreCompleto, &p.CorreoElectronico, &p.FotografiaURL,
			&p.Biografia, &p.AreaEspecializacion, &org, &redes,
			&p.Activo, &p.FechaCreacion, &p.FechaActualizacion,
		)
		if err == sql.ErrNoRows {
			http.Error(w, "Ponente no encontrado", http.StatusNotFound)
			return
		}
		if err != nil {
			http.Error(w, "Error al consultar ponente: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if org.Valid {
			p.Organizacion = &org.String
		}
		if redes.Valid {
			p.RedesSociales = &redes.String
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(p)
		return
	}

	rows, err := config.DB.QueryContext(r.Context(), `
		SELECT id_ponente, nombre_completo, correo_electronico, fotografia_url, 
			   biografia, area_especializacion, organizacion, redes_sociales, 
			   activo, fecha_creacion, fecha_actualizacion
		FROM Ponentes ORDER BY nombre_completo ASC`)
	if err != nil {
		http.Error(w, "Error al listar ponentes: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var ponentes []models.Ponente
	for rows.Next() {
		var p models.Ponente
		var org, redes sql.NullString
		if err := rows.Scan(
			&p.ID, &p.NombreCompleto, &p.CorreoElectronico, &p.FotografiaURL,
			&p.Biografia, &p.AreaEspecializacion, &org, &redes,
			&p.Activo, &p.FechaCreacion, &p.FechaActualizacion,
		); err != nil {
			http.Error(w, "Error al procesar ponentes: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if org.Valid {
			p.Organizacion = &org.String
		}
		if redes.Valid {
			p.RedesSociales = &redes.String
		}
		ponentes = append(ponentes, p)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(ponentes)
}

// CreatePonente registra un nuevo ponente en la bd
func CreatePonente(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req models.PonenteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	// Validaciones requeridas
	if strings.TrimSpace(req.NombreCompleto) == "" || strings.TrimSpace(req.CorreoElectronico) == "" || strings.TrimSpace(req.AreaEspecializacion) == "" || strings.TrimSpace(req.Biografia) == "" {
		http.Error(w, "Faltan campos obligatorios (nombre_completo, correo_electronico, area_especializacion, biografia)", http.StatusBadRequest)
		return
	}

	// Verificar si el correo ya existe
	var cnt int
	err := config.DB.QueryRowContext(r.Context(), "SELECT COUNT(1) FROM Ponentes WHERE correo_electronico = @p1", sql.Named("p1", req.CorreoElectronico)).Scan(&cnt)
	if err == nil && cnt > 0 {
		http.Error(w, "El correo ya está registrado para otro ponente", http.StatusBadRequest)
		return
	}

	query := `
		INSERT INTO Ponentes (
			nombre_completo, correo_electronico, fotografia_url, biografia, 
			area_especializacion, organizacion, redes_sociales, activo
		) OUTPUT INSERTED.id_ponente VALUES (
			@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8
		)
	`
	var newID int
	activo := 1
	if req.Activo != nil && !*req.Activo {
		activo = 0
	}

	err = config.DB.QueryRowContext(r.Context(), query,
		sql.Named("p1", req.NombreCompleto), sql.Named("p2", req.CorreoElectronico), sql.Named("p3", req.FotografiaURL),
		sql.Named("p4", req.Biografia), sql.Named("p5", req.AreaEspecializacion), sql.Named("p6", req.Organizacion),
		sql.Named("p7", req.RedesSociales), sql.Named("p8", activo),
	).Scan(&newID)

	if err != nil {
		http.Error(w, "Error al crear ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}

	RegistrarLog(r, "CREAR_PONENTE", "Ponente creado: "+req.NombreCompleto, "Ponentes", newID)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"message": "Ponente creado exitosamente", "id_ponente": newID})
}

// UpdatePonente actualiza datos
func UpdatePonente(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de ponente requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID invalido", http.StatusBadRequest)
		return
	}

	var req models.PonenteRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(req.NombreCompleto) == "" || strings.TrimSpace(req.CorreoElectronico) == "" || strings.TrimSpace(req.AreaEspecializacion) == "" || strings.TrimSpace(req.Biografia) == "" {
		http.Error(w, "Faltan campos obligatorios", http.StatusBadRequest)
		return
	}

	activo := 1
	if req.Activo != nil && !*req.Activo {
		activo = 0
	}

	query := `
		UPDATE Ponentes SET 
			nombre_completo=@p1, correo_electronico=@p2, fotografia_url=@p3, biografia=@p4,
			area_especializacion=@p5, organizacion=@p6, redes_sociales=@p7, activo=@p8,
			fecha_actualizacion=GETDATE()
		WHERE id_ponente=@p9
	`
	res, err := config.DB.ExecContext(r.Context(), query,
		sql.Named("p1", req.NombreCompleto), sql.Named("p2", req.CorreoElectronico), sql.Named("p3", req.FotografiaURL),
		sql.Named("p4", req.Biografia), sql.Named("p5", req.AreaEspecializacion), sql.Named("p6", req.Organizacion),
		sql.Named("p7", req.RedesSociales), sql.Named("p8", activo), sql.Named("p9", id),
	)

	if err != nil {
		http.Error(w, "Error al actualizar ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}

	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Ponente no encontrado", http.StatusNotFound)
		return
	}

	RegistrarLog(r, "ACTUALIZAR_PONENTE", "Ponente actualizado: "+req.NombreCompleto, "Ponentes", id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Ponente actualizado exitosamente"})
}

// DeletePonente realiza borrado lógico si no tiene sesiones asignadas
func DeletePonente(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de ponente requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID invalido", http.StatusBadRequest)
		return
	}

	// Validacion critica: No eliminar si tiene sesiones confirmadas/asignadas
	var countSesiones int
	err = config.DB.QueryRowContext(r.Context(), "SELECT COUNT(1) FROM Sesiones WHERE id_ponente = @p1 AND activa = 1", sql.Named("p1", id)).Scan(&countSesiones)
	if err != nil {
		http.Error(w, "Error al verificar sesiones del ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if countSesiones > 0 {
		http.Error(w, "No se puede desactivar al ponente porque tiene sesiones activas asignadas", http.StatusConflict)
		return
	}

	// Proceder al borrado logico
	res, err := config.DB.ExecContext(r.Context(), "UPDATE Ponentes SET activo = 0, fecha_actualizacion = GETDATE() WHERE id_ponente = @p1", sql.Named("p1", id))
	if err != nil {
		http.Error(w, "Error al desactivar al ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}

	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Ponente no encontrado", http.StatusNotFound)
		return
	}

	RegistrarLog(r, "ELIMINAR_PONENTE", "Ponente desactivado ID: "+strconv.Itoa(id), "Ponentes", id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Ponente desactivado exitosamente"})
}
