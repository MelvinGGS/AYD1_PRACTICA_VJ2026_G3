package handlers

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"eventcore/config"
	"eventcore/models"
	"eventcore/utils"
)

// GetEventos devuelve la lista de todos los eventos
func GetEventos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	// Debug: print query string para verificar qué parámetros llegan
	fmt.Println("GetEventos query:", r.URL.RawQuery)
	// Soporte para obtener un evento por id (acepta `id` o `id_evento`)
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		idStr = r.URL.Query().Get("id_evento")
	}
	if idStr != "" {
		id, err := strconv.Atoi(idStr)
		if err != nil {
			http.Error(w, "ID invalido", http.StatusBadRequest)
			return
		}

		row := config.DB.QueryRowContext(r.Context(), `
			SELECT id_evento, nombre, descripcion, fecha_inicio, fecha_fin,
				   modalidad, ubicacion_fisica, enlace_transmision, categoria,
				   imagen_banner_url, capacidad_maxima, estado, tipo_inscripcion,
				   es_gratuito, id_administrador, fecha_creacion, fecha_actualizacion,
				   (SELECT COUNT(*) FROM Inscripciones WHERE id_evento = Eventos.id_evento AND estado NOT IN ('cancelada', 'rechazada')) AS inscritos
			FROM Eventos WHERE id_evento = @p1`, sql.Named("p1", id))

		var e models.Evento
		err = row.Scan(
			&e.ID, &e.Nombre, &e.Descripcion, &e.FechaInicio, &e.FechaFin,
			&e.Modalidad, &e.UbicacionFisica, &e.EnlaceTransmision, &e.Categoria,
			&e.ImagenBannerURL, &e.CapacidadMaxima, &e.Estado, &e.TipoInscripcion,
			&e.EsGratuito, &e.IDAdministrador, &e.FechaCreacion, &e.FechaActualizacion,
			&e.Inscritos,
		)
		if err == sql.ErrNoRows {
			http.Error(w, "Evento no encontrado", http.StatusNotFound)
			return
		}
		if err != nil {
			http.Error(w, "Error al consultar evento: "+err.Error(), http.StatusInternalServerError)
			return
		}

		if !e.EsGratuito {
			e.Tarifas = fetchTarifasForEvento(r.Context(), e.ID)
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(e)
		return
	}

	// Paginacion y filtros
	page := 1
	limit := 20
	if p := r.URL.Query().Get("page"); p != "" {
		if v, err := strconv.Atoi(p); err == nil && v > 0 {
			page = v
		}
	}
	if l := r.URL.Query().Get("limit"); l != "" {
		if v, err := strconv.Atoi(l); err == nil && v > 0 && v <= 100 {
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

	if estado := strings.TrimSpace(r.URL.Query().Get("estado")); estado != "" {
		where = append(where, fmt.Sprintf("estado = %s", addParam(strings.ToLower(estado))))
	}
	if categoria := strings.TrimSpace(r.URL.Query().Get("categoria")); categoria != "" {
		where = append(where, fmt.Sprintf("categoria = %s", addParam(strings.ToLower(categoria))))
	}
	if q := strings.TrimSpace(r.URL.Query().Get("q")); q != "" {
		where = append(where, fmt.Sprintf("nombre LIKE %s", addParam("%"+q+"%")))
	}
	if desde := strings.TrimSpace(r.URL.Query().Get("desde")); desde != "" {
		if t, err := time.Parse("2006-01-02", desde); err == nil {
			where = append(where, fmt.Sprintf("fecha_inicio >= %s", addParam(t)))
		} else {
			http.Error(w, "Fecha 'desde' invalida, use YYYY-MM-DD", http.StatusBadRequest)
			return
		}
	}
	if hasta := strings.TrimSpace(r.URL.Query().Get("hasta")); hasta != "" {
		if t, err := time.Parse("2006-01-02", hasta); err == nil {
			where = append(where, fmt.Sprintf("fecha_fin <= %s", addParam(t)))
		} else {
			http.Error(w, "Fecha 'hasta' invalida, use YYYY-MM-DD", http.StatusBadRequest)
			return
		}
	}

	baseQuery := `SELECT id_evento, nombre, descripcion, fecha_inicio, fecha_fin,
				   modalidad, ubicacion_fisica, enlace_transmision, categoria,
				   imagen_banner_url, capacidad_maxima, estado, tipo_inscripcion,
				   es_gratuito, id_administrador, fecha_creacion, fecha_actualizacion,
				   (SELECT COUNT(*) FROM Inscripciones WHERE id_evento = Eventos.id_evento AND estado NOT IN ('cancelada', 'rechazada')) AS inscritos
			FROM Eventos`

	if len(where) > 0 {
		baseQuery = baseQuery + " WHERE " + strings.Join(where, " AND ")
	}

	// Pagination (SQL Server OFFSET .. FETCH)
	baseQuery = baseQuery + fmt.Sprintf(" ORDER BY fecha_inicio DESC OFFSET %s ROWS FETCH NEXT %s ROWS ONLY", addParam(offset), addParam(limit))

	rows, err := config.DB.QueryContext(r.Context(), baseQuery, params...)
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
			&e.Inscritos,
		)
		if err != nil {
			http.Error(w, "Error al procesar eventos: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if !e.EsGratuito {
			e.Tarifas = fetchTarifasForEvento(r.Context(), e.ID)
		}
		eventos = append(eventos, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"page":    page,
		"limit":   limit,
		"results": eventos,
	})
}

func fetchTarifasForEvento(ctx context.Context, idEvento int) []models.TarifaEvento {
	var tarifas []models.TarifaEvento
	rowsT, errT := config.DB.QueryContext(ctx, "SELECT id_tarifa, id_evento, tipo_entrada, precio, disponibilidad_maxima FROM TarifasEvento WHERE id_evento = @p1", sql.Named("p1", idEvento))
	if errT == nil {
		defer rowsT.Close()
		for rowsT.Next() {
			var t models.TarifaEvento
			var disp sql.NullInt32
			if err := rowsT.Scan(&t.ID, &t.IDEvento, &t.TipoEntrada, &t.Precio, &disp); err == nil {
				t.Nombre = t.TipoEntrada // map nicely later
				switch t.TipoEntrada {
				case "early_bird":
					t.Nombre = "Early Bird"
				case "general":
					t.Nombre = "General"
				case "estudiante":
					t.Nombre = "Estudiante"
				case "sesion_individual":
					t.Nombre = "Sesion individual"
				case "vip":
					t.Nombre = "VIP / Patrocinador"
				}

				if disp.Valid {
					d := int(disp.Int32)
					t.DisponibilidadMaxima = &d
				}
				tarifas = append(tarifas, t)
			}
		}
	}
	return tarifas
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


	// Validaciones básicas y parseo de fechas
	if strings.TrimSpace(req.Nombre) == "" || strings.TrimSpace(req.Descripcion) == "" {
		http.Error(w, "Nombre y descripcion son obligatorios", http.StatusBadRequest)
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

	// Validar modalidad y campos relacionados
	modalidad := strings.ToLower(strings.TrimSpace(req.Modalidad))
	if modalidad != "presencial" && modalidad != "virtual" && modalidad != "hibrida" {
		http.Error(w, "Modalidad invalida (presencial, virtual, hibrida)", http.StatusBadRequest)
		return
	}

	var ubicacion *string
	var enlace *string
	switch modalidad {
	case "presencial":
		if strings.TrimSpace(req.Lugar) == "" {
			http.Error(w, "Lugar obligatorio para modalidad presencial", http.StatusBadRequest)
			return
		}
		ubicacion = &req.Lugar
	case "virtual":
		if strings.TrimSpace(req.Enlace) == "" {
			http.Error(w, "Enlace obligatorio para modalidad virtual", http.StatusBadRequest)
			return
		}
		enlace = &req.Enlace
	default: // hibrida
		if strings.TrimSpace(req.Lugar) == "" && strings.TrimSpace(req.Enlace) == "" {
			http.Error(w, "Lugar o enlace obligatorio para modalidad hibrida", http.StatusBadRequest)
			return
		}
		if strings.TrimSpace(req.Lugar) != "" {
			ubicacion = &req.Lugar
		}
		if strings.TrimSpace(req.Enlace) != "" {
			enlace = &req.Enlace
		}
	}

	// Validar categoria e imagen
	categoria := strings.ToLower(strings.TrimSpace(req.Categoria))
	allowedCat := map[string]bool{"academico": true, "corporativo": true, "cultural": true, "tecnologico": true, "otro": true}
	if !allowedCat[categoria] {
		http.Error(w, "Categoria invalida (academico, corporativo, cultural, tecnologico, otro)", http.StatusBadRequest)
		return
	}
	if strings.TrimSpace(req.ImagenBannerURL) == "" {
		http.Error(w, "imagenBannerURL es obligatorio", http.StatusBadRequest)
		return
	}

	// Validar estado
	estado := strings.ToLower(strings.TrimSpace(req.Estado))
	allowed := map[string]bool{"borrador": true, "publicado": true, "cancelado": true, "finalizado": true}
	if !allowed[estado] {
		http.Error(w, "Estado invalido (borrador, publicado, cancelado, finalizado)", http.StatusBadRequest)
		return
	}

	idAdmin := 1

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
	// Normalizar tipo de inscripcion
	tipoIns := strings.ToLower(strings.TrimSpace(req.TipoInscripcion))
	allowedTipo := map[string]bool{"abierta": true, "con_aprobacion": true, "por_invitacion": true}
	if !allowedTipo[tipoIns] {
		// si viene vacío, usar por defecto 'abierta'
		if tipoIns == "" {
			tipoIns = "abierta"
		} else {
			http.Error(w, "Tipo de inscripcion invalido (abierta, con_aprobacion, por_invitacion)", http.StatusBadRequest)
			return
		}
	}

	err = config.DB.QueryRow(query,
		req.Nombre, req.Descripcion, fechaInicio, fechaFin, modalidad,
		ubicacion, enlace, categoria, req.ImagenBannerURL,
		req.Capacidad, estado, tipoIns, req.EsGratuito, idAdmin,
	).Scan(&newID)

	if err != nil {
		http.Error(w, "Error al insertar evento: "+err.Error(), http.StatusInternalServerError)
		return
	}

	if !req.EsGratuito && len(req.Tarifas) > 0 {
		for _, tarifa := range req.Tarifas {
			var disp interface{}
			if tarifa.DisponibilidadMaxima != nil {
				disp = *tarifa.DisponibilidadMaxima
			} else {
				disp = sql.NullInt32{}
			}

			// Normalizar tipo_entrada para que coincida con el CHECK constraint de la DB
			tipoEntrada := tarifa.TipoEntrada
			if tipoEntrada == "sesion" {
				tipoEntrada = "sesion_individual"
			}

			tarifaQuery := `
				INSERT INTO TarifasEvento (id_evento, tipo_entrada, precio, disponibilidad_maxima, descripcion)
				VALUES (@p1, @p2, @p3, @p4, @p5)
			`
			_, errT := config.DB.Exec(tarifaQuery, newID, tipoEntrada, tarifa.Precio, disp, "Tarifa de tipo "+tipoEntrada)
			if errT != nil {
				// Solo loggeamos el error pero el evento se crea
				fmt.Println("Error insertando tarifa:", errT)
			}
		}
	}

	_ = RegistrarLog(r, "CREAR_EVENTO", "Evento creado: "+req.Nombre, "Eventos", newID)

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

	// Validaciones
	if strings.TrimSpace(req.Nombre) == "" || strings.TrimSpace(req.Descripcion) == "" {
		http.Error(w, "Nombre y descripcion son obligatorios", http.StatusBadRequest)
		return
	}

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

	if req.Capacidad <= 0 {
		http.Error(w, "La capacidad debe ser mayor a 0", http.StatusBadRequest)
		return
	}

	modalidad := strings.ToLower(strings.TrimSpace(req.Modalidad))
	if modalidad != "presencial" && modalidad != "virtual" && modalidad != "hibrida" {
		http.Error(w, "Modalidad invalida (presencial, virtual, hibrida)", http.StatusBadRequest)
		return
	}

	var ubicacion *string
	var enlace *string
	switch modalidad {
	case "presencial":
		if strings.TrimSpace(req.Lugar) == "" {
			http.Error(w, "Lugar obligatorio para modalidad presencial", http.StatusBadRequest)
			return
		}
		ubicacion = &req.Lugar
	case "virtual":
		if strings.TrimSpace(req.Enlace) == "" {
			http.Error(w, "Enlace obligatorio para modalidad virtual", http.StatusBadRequest)
			return
		}
		enlace = &req.Enlace
	default: // hibrida
		if strings.TrimSpace(req.Lugar) == "" && strings.TrimSpace(req.Enlace) == "" {
			http.Error(w, "Lugar o enlace obligatorio para modalidad hibrida", http.StatusBadRequest)
			return
		}
		if strings.TrimSpace(req.Lugar) != "" {
			ubicacion = &req.Lugar
		}
		if strings.TrimSpace(req.Enlace) != "" {
			enlace = &req.Enlace
		}
	}

	if strings.TrimSpace(req.Categoria) == "" || strings.TrimSpace(req.ImagenBannerURL) == "" {
		http.Error(w, "Categoria e imagenBannerURL son obligatorios", http.StatusBadRequest)
		return
	}

	estado := strings.ToLower(strings.TrimSpace(req.Estado))
	allowed := map[string]bool{"borrador": true, "publicado": true, "cancelado": true, "finalizado": true}
	if !allowed[estado] {
		http.Error(w, "Estado invalido (borrador, publicado, cancelado, finalizado)", http.StatusBadRequest)
		return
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

	// Normalizar campos antes de actualizar
	modalidadDB := modalidad
	categoriaDB := strings.ToLower(strings.TrimSpace(req.Categoria))
	tipoIns := strings.ToLower(strings.TrimSpace(req.TipoInscripcion))
	allowedTipo := map[string]bool{"abierta": true, "con_aprobacion": true, "por_invitacion": true}
	if tipoIns == "" {
		tipoIns = "abierta"
	} else if !allowedTipo[tipoIns] {
		http.Error(w, "Tipo de inscripcion invalido (abierta, con_aprobacion, por_invitacion)", http.StatusBadRequest)
		return
	}

	result, err := config.DB.Exec(query,
		req.Nombre, req.Descripcion, fechaInicio, fechaFin, modalidadDB,
		ubicacion, enlace, categoriaDB, req.ImagenBannerURL, req.Capacidad,
		estado, tipoIns, req.EsGratuito, id,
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

	_ = RegistrarLog(r, "ACTUALIZAR_EVENTO", "Evento actualizado ID: "+strconv.Itoa(id), "Eventos", id)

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

	_ = RegistrarLog(r, "ELIMINAR_EVENTO", "Evento eliminado ID: "+strconv.Itoa(id), "Eventos", id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Evento cancelado/eliminado exitosamente"})
}

func SendInvitacion(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		IDEvento  int `json:"id_evento"`
		IDUsuario int `json:"id_usuario"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}
	if req.IDEvento <= 0 || req.IDUsuario <= 0 {
		http.Error(w, "Datos faltantes", http.StatusBadRequest)
		return
	}

	// Obtener datos para correo PRIMERO
	var email, nombre, eventoNombre, fechaInicio string
	err := config.DB.QueryRowContext(r.Context(), "SELECT u.correo_electronico, u.nombre_completo, e.nombre, CONVERT(NVARCHAR(10), e.fecha_inicio, 120) FROM Usuarios u, Eventos e WHERE u.id_usuario = @p1 AND e.id_evento = @p2", sql.Named("p1", req.IDUsuario), sql.Named("p2", req.IDEvento)).Scan(&email, &nombre, &eventoNombre, &fechaInicio)
	if err != nil {
		http.Error(w, "Error obteniendo datos para correo de invitacion: "+err.Error(), http.StatusInternalServerError)
		return
	}

	codigo, _ := generarCodigoOTP()

	// Guardar en DB
	_, err = config.DB.ExecContext(r.Context(), "INSERT INTO CodigosInvitacion (id_evento, codigo, correo_destinatario) VALUES (@p1, @p2, @p3)", sql.Named("p1", req.IDEvento), sql.Named("p2", codigo), sql.Named("p3", email))
	if err != nil {
		http.Error(w, "Error al generar codigo: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Enviar correo
	utils.EnviarCorreoInvitacion(email, nombre, eventoNombre, fechaInicio, codigo)

	_ = RegistrarLog(r, "ENVIAR_INVITACION", "Invitacion enviada para evento: "+eventoNombre+" a usuario: "+email, "Eventos", req.IDEvento)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Invitacion enviada"})
}
