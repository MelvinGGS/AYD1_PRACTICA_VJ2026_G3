package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"eventcore/config"
	"eventcore/models"
)

// GetEventos devuelve la lista de todos los eventos
func GetEventos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	rows, err := config.DB.Query(`
		SELECT id_evento, nombre, descripcion, fecha_inicio, fecha_fin, 
		       modalidad, ubicacion_fisica, enlace_transmision, categoria, 
		       imagen_banner_url, capacidad_maxima, estado, tipo_inscripcion, 
		       es_gratuito, id_administrador, fecha_creacion, fecha_actualizacion
		FROM Eventos
	`)
	if err != nil {
		http.Error(w, "Error al consultar eventos: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var eventos []models.Evento
	for rows.Next() {
		var e models.Evento
		err := rows.Scan(
			&e.ID, &e.Nombre, &e.Descripcion, &e.FechaInicio, &e.FechaFin,
			&e.Modalidad, &e.UbicacionFisica, &e.EnlaceTransmision, &e.Categoria,
			&e.ImagenBannerURL, &e.CapacidadMaxima, &e.Estado, &e.TipoInscripcion,
			&e.EsGratuito, &e.IDAdministrador, &e.FechaCreacion, &e.FechaActualizacion,
		)
		if err != nil {
			http.Error(w, "Error al procesar eventos: "+err.Error(), http.StatusInternalServerError)
			return
		}
		eventos = append(eventos, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(eventos)
}

// CreateEvento registra un nuevo evento en la base de datos
func CreateEvento(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	var req models.EventoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	// Parseo y validacion de fechas 
	fechaInicio, err := time.Parse("2006-01-02", req.FechaInicio)
	if err != nil {
		http.Error(w, "Formato de fechaInicio invalido. Use YYYY-MM-DD", http.StatusBadRequest)
		return
	}
	fechaFin, err := time.Parse("2006-01-02", req.FechaFin)
	if err != nil {
		http.Error(w, "Formato de fechaFin invalido. Use YYYY-MM-DD", http.StatusBadRequest)
		return
	}

	if fechaFin.Before(fechaInicio) {
		http.Error(w, "La fecha de fin no puede ser anterior a la de inicio", http.StatusBadRequest)
		return
	}

	// Validar capacidad
	if req.Capacidad <= 0 {
		http.Error(w, "La capacidad debe ser mayor a 0", http.StatusBadRequest)
		return
	}

	idAdmin := 1
	var ubicacion *string
	var enlace *string

	if req.Modalidad == "Presencial" || req.Modalidad == "Hibrida" {
		if req.Lugar != "" {
			ubicacion = &req.Lugar
		}
	}
	if req.Modalidad == "Virtual" || req.Modalidad == "Hibrida" {
		if req.Enlace != "" {
			enlace = &req.Enlace
		} else if req.Lugar != "" {
			enlace = &req.Lugar 
		}
	}

	query := `
		INSERT INTO Eventos (
			nombre, descripcion, fecha_inicio, fecha_fin, modalidad, 
			ubicacion_fisica, enlace_transmision, categoria, imagen_banner_url, 
			capacidad_maxima, estado, tipo_inscripcion, es_gratuito, id_administrador
		) OUTPUT INSERTED.id_evento VALUES (
			@p1, @p2, @p3, @p4, @p5, @p6, @p7, @p8, @p9, @p10, @p11, @p12, @p13, @p14
		)
	`
	
	var newID int
	err = config.DB.QueryRow(query,
		req.Nombre, req.Descripcion, fechaInicio, fechaFin, req.Modalidad,
		ubicacion, enlace, req.Categoria, req.ImagenBannerURL,
		req.Capacidad, req.Estado, req.TipoInscripcion, req.EsGratuito, idAdmin,
	).Scan(&newID)

	if err != nil {
		http.Error(w, "Error al insertar evento: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":   "Evento creado exitosamente",
		"id_evento": newID,
	})
}

// UpdateEvento edita la informacion de un evento existente
func UpdateEvento(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de evento requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID de evento invalido", http.StatusBadRequest)
		return
	}

	var req models.EventoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo de la peticion invalido", http.StatusBadRequest)
		return
	}

	fechaInicio, _ := time.Parse("2006-01-02", req.FechaInicio)
	fechaFin, _ := time.Parse("2006-01-02", req.FechaFin)

	var ubicacion *string
	var enlace *string
	if req.Lugar != "" {
		ubicacion = &req.Lugar
	}
	if req.Enlace != "" {
		enlace = &req.Enlace
	}

	query := `
		UPDATE Eventos SET
			nombre = @p1, descripcion = @p2, fecha_inicio = @p3, fecha_fin = @p4, 
			modalidad = @p5, ubicacion_fisica = @p6, enlace_transmision = @p7, 
			categoria = @p8, imagen_banner_url = @p9, capacidad_maxima = @p10, 
			estado = @p11, tipo_inscripcion = @p12, es_gratuito = @p13, 
			fecha_actualizacion = GETDATE()
		WHERE id_evento = @p14
	`

	result, err := config.DB.Exec(query,
		req.Nombre, req.Descripcion, fechaInicio, fechaFin, req.Modalidad,
		ubicacion, enlace, req.Categoria, req.ImagenBannerURL, req.Capacidad,
		req.Estado, req.TipoInscripcion, req.EsGratuito, id,
	)

	if err != nil {
		http.Error(w, "Error al actualizar evento: "+err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Evento no encontrado", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Evento actualizado exitosamente"})
}

// DeleteEvento realiza la cancelacion de un evento
func DeleteEvento(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}

	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID de evento requerido", http.StatusBadRequest)
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID de evento invalido", http.StatusBadRequest)
		return
	}


	result, err := config.DB.Exec("UPDATE Eventos SET estado = 'cancelado', fecha_actualizacion = GETDATE() WHERE id_evento = @p1", id)
	if err != nil {
		http.Error(w, "Error al cancelar el evento: "+err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Evento no encontrado", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Evento cancelado/eliminado exitosamente"})
}
