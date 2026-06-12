package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"eventcore/config"
)

// Estructuras locales para request/response
type SesionReq struct {
	IDEvento        int    `json:"id_evento"`
	Titulo          string `json:"titulo"`
	IDPonente       int    `json:"id_ponente"`
	FechaHoraInicio string `json:"fecha_hora_inicio"` // ISO
	FechaHoraFin    string `json:"fecha_hora_fin"`    // ISO
	Sala            string `json:"sala"`
	CupoMaximo      int    `json:"cupo_maximo"`
	MaterialesURL   string `json:"materiales_url"`
	Activa          *bool  `json:"activa,omitempty"`
}

type SesionResp struct {
	IDSesion        int       `json:"id_sesion"`
	IDEvento        int       `json:"id_evento"`
	Titulo          string    `json:"titulo"`
	IDPonente       int       `json:"id_ponente"`
	FechaHoraInicio time.Time `json:"fecha_hora_inicio"`
	FechaHoraFin    time.Time `json:"fecha_hora_fin"`
	Sala            string    `json:"sala"`
	CupoMaximo      int       `json:"cupo_maximo"`
	MaterialesURL   *string   `json:"materiales_url,omitempty"`
	Activa          bool      `json:"activa"`
	FechaCreacion   time.Time `json:"fecha_creacion"`
}

// GetSesiones soporta obtener por id_sesion/id, o lista con filtros y paginación
func GetSesiones(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	fmt.Println("[DEBUG] GetSesiones called:", r.Method, r.URL.Path, r.URL.RawQuery)

	// aceptar id / id_sesion
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		idStr = r.URL.Query().Get("id_sesion")
	}
	if idStr != "" {
		id, err := strconv.Atoi(idStr)
		if err != nil {
			http.Error(w, "ID invalido", http.StatusBadRequest)
			return
		}

		row := config.DB.QueryRowContext(r.Context(), `
            SELECT id_sesion, id_evento, titulo, id_ponente, fecha_hora_inicio, fecha_hora_fin, sala, cupo_maximo, materiales_url, activa, fecha_creacion
            FROM Sesiones WHERE id_sesion = @p1`, sql.Named("p1", id))

		var s SesionResp
		var mat sql.NullString
		err = row.Scan(&s.IDSesion, &s.IDEvento, &s.Titulo, &s.IDPonente, &s.FechaHoraInicio, &s.FechaHoraFin, &s.Sala, &s.CupoMaximo, &mat, &s.Activa, &s.FechaCreacion)
		if err == sql.ErrNoRows {
			http.Error(w, "Sesion no encontrada", http.StatusNotFound)
			return
		}
		if err != nil {
			http.Error(w, "Error al consultar sesion: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if mat.Valid {
			s.MaterialesURL = &mat.String
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(s)
		return
	}

	// Lista con filtros
	page := 1
	limit := 20
	if p := r.URL.Query().Get("page"); p != "" {
		if v, err := strconv.Atoi(p); err == nil && v > 0 {
			page = v
		}
	}
	if l := r.URL.Query().Get("limit"); l != "" {
		if v, err := strconv.Atoi(l); err == nil && v > 0 && v <= 200 {
			limit = v
		}
	}
	offset := (page - 1) * limit

	var where []string
	var params []interface{}
	idx := 1
	addParam := func(val interface{}) string {
		name := fmt.Sprintf("p%d", idx)
		idx++
		params = append(params, sql.Named(name, val))
		return "@" + name
	}

	if idEvento := strings.TrimSpace(r.URL.Query().Get("id_evento")); idEvento != "" {
		if v, err := strconv.Atoi(idEvento); err == nil {
			where = append(where, fmt.Sprintf("id_evento = %s", addParam(v)))
		}
	}
	if idPon := strings.TrimSpace(r.URL.Query().Get("id_ponente")); idPon != "" {
		if v, err := strconv.Atoi(idPon); err == nil {
			where = append(where, fmt.Sprintf("id_ponente = %s", addParam(v)))
		}
	}
	if sala := strings.TrimSpace(r.URL.Query().Get("sala")); sala != "" {
		where = append(where, fmt.Sprintf("sala = %s", addParam(sala)))
	}
	if desde := strings.TrimSpace(r.URL.Query().Get("desde")); desde != "" {
		if t, err := time.Parse("2006-01-02", desde); err == nil {
			where = append(where, fmt.Sprintf("fecha_hora_inicio >= %s", addParam(t)))
		} else {
			http.Error(w, "Fecha 'desde' invalida", http.StatusBadRequest)
			return
		}
	}
	if hasta := strings.TrimSpace(r.URL.Query().Get("hasta")); hasta != "" {
		if t, err := time.Parse("2006-01-02", hasta); err == nil {
			where = append(where, fmt.Sprintf("fecha_hora_fin <= %s", addParam(t)))
		} else {
			http.Error(w, "Fecha 'hasta' invalida", http.StatusBadRequest)
			return
		}
	}

	base := `SELECT id_sesion, id_evento, titulo, id_ponente, fecha_hora_inicio, fecha_hora_fin, sala, cupo_maximo, materiales_url, activa, fecha_creacion FROM Sesiones`
	if len(where) > 0 {
		base += " WHERE " + strings.Join(where, " AND ")
	}
	base += fmt.Sprintf(" ORDER BY fecha_hora_inicio DESC OFFSET %s ROWS FETCH NEXT %s ROWS ONLY", addParam(offset), addParam(limit))

	rows, err := config.DB.QueryContext(r.Context(), base, params...)
	if err != nil {
		http.Error(w, "Error al listar sesiones: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var list []SesionResp
	for rows.Next() {
		var s SesionResp
		var mat sql.NullString
		if err := rows.Scan(&s.IDSesion, &s.IDEvento, &s.Titulo, &s.IDPonente, &s.FechaHoraInicio, &s.FechaHoraFin, &s.Sala, &s.CupoMaximo, &mat, &s.Activa, &s.FechaCreacion); err != nil {
			http.Error(w, "Error al procesar sesiones: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if mat.Valid {
			s.MaterialesURL = &mat.String
		}
		list = append(list, s)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"page": page, "limit": limit, "results": list})
}

// CreateSesion crea una nueva sesion con validaciones (fechas dentro del evento, solapamiento)
func CreateSesion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	var req SesionReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	// Validaciones basicas
	if req.IDEvento == 0 || strings.TrimSpace(req.Titulo) == "" || req.IDPonente == 0 || strings.TrimSpace(req.FechaHoraInicio) == "" || strings.TrimSpace(req.FechaHoraFin) == "" || strings.TrimSpace(req.Sala) == "" || req.CupoMaximo <= 0 {
		http.Error(w, "Campos requeridos faltantes o invalidos", http.StatusBadRequest)
		return
	}

	inicio, err := time.Parse(time.RFC3339, req.FechaHoraInicio)
	if err != nil {
		http.Error(w, "Formato fecha_hora_inicio invalido, usar ISO 8601", http.StatusBadRequest)
		return
	}
	fin, err := time.Parse(time.RFC3339, req.FechaHoraFin)
	if err != nil {
		http.Error(w, "Formato fecha_hora_fin invalido, usar ISO 8601", http.StatusBadRequest)
		return
	}
	if !fin.After(inicio) {
		http.Error(w, "fecha_hora_fin debe ser posterior a fecha_hora_inicio", http.StatusBadRequest)
		return
	}

	// Verificar que el evento existe y las fechas de la sesion estén dentro del evento
	var evInicio, evFin time.Time
	err = config.DB.QueryRowContext(r.Context(), "SELECT fecha_inicio, fecha_fin FROM Eventos WHERE id_evento = @p1", sql.Named("p1", req.IDEvento)).Scan(&evInicio, &evFin)
	if err == sql.ErrNoRows {
		http.Error(w, "Evento no encontrado", http.StatusBadRequest)
		return
	}
	if err != nil {
		http.Error(w, "Error al verificar evento: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if inicio.Before(evInicio) || fin.After(evFin) {
		http.Error(w, "La sesion debe estar dentro del rango de fechas del evento", http.StatusBadRequest)
		return
	}

	// Comprobar solapamiento en misma sala para el mismo evento
	var cnt int
	err = config.DB.QueryRowContext(r.Context(), `
        SELECT COUNT(1) FROM Sesiones
        WHERE id_evento = @p1 AND sala = @p2
          AND NOT (fecha_hora_fin <= @p3 OR fecha_hora_inicio >= @p4)
    `, sql.Named("p1", req.IDEvento), sql.Named("p2", req.Sala), sql.Named("p3", inicio), sql.Named("p4", fin)).Scan(&cnt)
	if err != nil {
		http.Error(w, "Error al comprobar solapamiento: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if cnt > 0 {
		http.Error(w, "Solapamiento detectado en la misma sala para el evento", http.StatusBadRequest)
		return
	}

	// Comprobar disponibilidad del ponente
	err = config.DB.QueryRowContext(r.Context(), `
        SELECT COUNT(1) FROM Sesiones
        WHERE id_ponente = @p1
          AND NOT (fecha_hora_fin <= @p2 OR fecha_hora_inicio >= @p3)
    `, sql.Named("p1", req.IDPonente), sql.Named("p2", inicio), sql.Named("p3", fin)).Scan(&cnt)
	if err != nil {
		http.Error(w, "Error al comprobar ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if cnt > 0 {
		http.Error(w, "El ponente tiene otra sesion en ese horario", http.StatusBadRequest)
		return
	}

	// Insertar
	var newID int
	query := `INSERT INTO Sesiones (id_evento, titulo, id_ponente, fecha_hora_inicio, fecha_hora_fin, sala, cupo_maximo, materiales_url, activa) OUTPUT INSERTED.id_sesion VALUES (@p1,@p2,@p3,@p4,@p5,@p6,@p7,@p8,@p9)`
	activa := 1
	if req.Activa != nil && !*req.Activa {
		activa = 0
	}
	err = config.DB.QueryRowContext(r.Context(), query,
		sql.Named("p1", req.IDEvento), sql.Named("p2", req.Titulo), sql.Named("p3", req.IDPonente), sql.Named("p4", inicio), sql.Named("p5", fin), sql.Named("p6", req.Sala), sql.Named("p7", req.CupoMaximo), sql.Named("p8", req.MaterialesURL), sql.Named("p9", activa)).Scan(&newID)
	if err != nil {
		http.Error(w, "Error al crear sesion: "+err.Error(), http.StatusInternalServerError)
		return
	}

	_ = RegistrarLog(r, "CREAR_SESION", "Sesion creada: "+req.Titulo, "Sesiones", newID)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"message": "Sesion creada", "id_sesion": newID})
}

// UpdateSesion actualiza una sesion existente (valida solapamientos excluyendo la propia sesion)
func UpdateSesion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID requerido", http.StatusBadRequest)
		return
	}
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID invalido", http.StatusBadRequest)
		return
	}

	var req SesionReq
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	if req.IDEvento == 0 || strings.TrimSpace(req.Titulo) == "" || req.IDPonente == 0 || strings.TrimSpace(req.FechaHoraInicio) == "" || strings.TrimSpace(req.FechaHoraFin) == "" || strings.TrimSpace(req.Sala) == "" || req.CupoMaximo <= 0 {
		http.Error(w, "Campos requeridos faltantes o invalidos", http.StatusBadRequest)
		return
	}

	inicio, err := time.Parse(time.RFC3339, req.FechaHoraInicio)
	if err != nil {
		http.Error(w, "Formato fecha_hora_inicio invalido, usar ISO 8601", http.StatusBadRequest)
		return
	}
	fin, err := time.Parse(time.RFC3339, req.FechaHoraFin)
	if err != nil {
		http.Error(w, "Formato fecha_hora_fin invalido, usar ISO 8601", http.StatusBadRequest)
		return
	}
	if !fin.After(inicio) {
		http.Error(w, "fecha_hora_fin debe ser posterior a fecha_hora_inicio", http.StatusBadRequest)
		return
	}

	// Verificar evento
	var evInicio, evFin time.Time
	err = config.DB.QueryRowContext(r.Context(), "SELECT fecha_inicio, fecha_fin FROM Eventos WHERE id_evento = @p1", sql.Named("p1", req.IDEvento)).Scan(&evInicio, &evFin)
	if err == sql.ErrNoRows {
		http.Error(w, "Evento no encontrado", http.StatusBadRequest)
		return
	}
	if err != nil {
		http.Error(w, "Error al verificar evento: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if inicio.Before(evInicio) || fin.After(evFin) {
		http.Error(w, "La sesion debe estar dentro del rango de fechas del evento", http.StatusBadRequest)
		return
	}

	// Comprobar solapamiento en la misma sala excluyendo esta sesion
	var cnt int
	err = config.DB.QueryRowContext(r.Context(), `
        SELECT COUNT(1) FROM Sesiones
        WHERE id_evento = @p1 AND sala = @p2
          AND NOT (fecha_hora_fin <= @p3 OR fecha_hora_inicio >= @p4)
          AND id_sesion <> @p5
    `, sql.Named("p1", req.IDEvento), sql.Named("p2", req.Sala), sql.Named("p3", inicio), sql.Named("p4", fin), sql.Named("p5", id)).Scan(&cnt)
	if err != nil {
		http.Error(w, "Error al comprobar solapamiento: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if cnt > 0 {
		http.Error(w, "Solapamiento detectado en la misma sala para el evento", http.StatusBadRequest)
		return
	}

	// Comprobar disponibilidad del ponente excluyendo esta sesion
	err = config.DB.QueryRowContext(r.Context(), `
        SELECT COUNT(1) FROM Sesiones
        WHERE id_ponente = @p1
          AND NOT (fecha_hora_fin <= @p2 OR fecha_hora_inicio >= @p3)
          AND id_sesion <> @p4
    `, sql.Named("p1", req.IDPonente), sql.Named("p2", inicio), sql.Named("p3", fin), sql.Named("p4", id)).Scan(&cnt)
	if err != nil {
		http.Error(w, "Error al comprobar ponente: "+err.Error(), http.StatusInternalServerError)
		return
	}
	if cnt > 0 {
		http.Error(w, "El ponente tiene otra sesion en ese horario", http.StatusBadRequest)
		return
	}

	// Actualizar
	activa := 1
	if req.Activa != nil && !*req.Activa {
		activa = 0
	}
	q := `UPDATE Sesiones SET id_evento=@p1, titulo=@p2, id_ponente=@p3, fecha_hora_inicio=@p4, fecha_hora_fin=@p5, sala=@p6, cupo_maximo=@p7, materiales_url=@p8, activa=@p9 WHERE id_sesion=@p10`
	res, err := config.DB.ExecContext(r.Context(), q, sql.Named("p1", req.IDEvento), sql.Named("p2", req.Titulo), sql.Named("p3", req.IDPonente), sql.Named("p4", inicio), sql.Named("p5", fin), sql.Named("p6", req.Sala), sql.Named("p7", req.CupoMaximo), sql.Named("p8", req.MaterialesURL), sql.Named("p9", activa), sql.Named("p10", id))
	if err != nil {
		http.Error(w, "Error al actualizar sesion: "+err.Error(), http.StatusInternalServerError)
		return
	}
	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Sesion no encontrada", http.StatusNotFound)
		return
	}
	_ = RegistrarLog(r, "ACTUALIZAR_SESION", "Sesion actualizada: "+req.Titulo, "Sesiones", id)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Sesion actualizada"})
}

// DeleteSesion hace soft-delete (activa = 0)
func DeleteSesion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		http.Error(w, "ID requerido", http.StatusBadRequest)
		return
	}
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "ID invalido", http.StatusBadRequest)
		return
	}

	res, err := config.DB.ExecContext(r.Context(), "UPDATE Sesiones SET activa = 0 WHERE id_sesion = @p1", sql.Named("p1", id))
	if err != nil {
		http.Error(w, "Error al cancelar sesion: "+err.Error(), http.StatusInternalServerError)
		return
	}
	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Sesion no encontrada", http.StatusNotFound)
		return
	}
	_ = RegistrarLog(r, "ELIMINAR_SESION", "Sesion cancelada ID: "+strconv.Itoa(id), "Sesiones", id)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Sesion cancelada"})
}
