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
	"eventcore/middlewares"
	"eventcore/models"
	"eventcore/utils"
)

// CreateInscripcion maneja POST /api/inscripciones
func CreateInscripcion(w http.ResponseWriter, r *http.Request) {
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

	var req models.InscripcionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	if req.IDEvento == 0 {
		http.Error(w, "id_evento es obligatorio", http.StatusBadRequest)
		return
	}

	// 1. Obtener detalles del evento (incluyendo fecha_inicio y capacidad_maxima)
	var tipoInscripcion string
	var esGratuito bool
	var fechaInicio time.Time
	var capacidadMaxima int
	errE := config.DB.QueryRowContext(r.Context(), "SELECT tipo_inscripcion, es_gratuito, fecha_inicio, capacidad_maxima FROM Eventos WHERE id_evento = @p1", sql.Named("p1", req.IDEvento)).Scan(&tipoInscripcion, &esGratuito, &fechaInicio, &capacidadMaxima)
	if errE != nil {
		if errE == sql.ErrNoRows {
			http.Error(w, "Evento no encontrado", http.StatusNotFound)
			return
		}
		http.Error(w, "Error al consultar evento: "+errE.Error(), http.StatusInternalServerError)
		return
	}

	// 1.1 Validar fecha de inscripción 
	if tipoInscripcion == "abierta" || tipoInscripcion == "Abierta" {
		fechaInicioLocal := time.Date(fechaInicio.Year(), fechaInicio.Month(), fechaInicio.Day(), fechaInicio.Hour(), fechaInicio.Minute(), fechaInicio.Second(), fechaInicio.Nanosecond(), time.Local)
		if fechaInicioLocal.Sub(time.Now()) < 24*time.Hour {
			http.Error(w, "La inscripción para este evento de modalidad abierta ya no está disponible (debe realizarse hasta 24 horas antes del inicio)", http.StatusBadRequest)
			return
		}
	}

	// 1.2 Verificar cupo total del evento
	var totalInscritos int
	config.DB.QueryRowContext(r.Context(), "SELECT COUNT(*) FROM Inscripciones WHERE id_evento = @p1 AND estado NOT IN ('cancelada', 'rechazada')", sql.Named("p1", req.IDEvento)).Scan(&totalInscritos)
	if totalInscritos >= capacidadMaxima {
		http.Error(w, "El evento ha alcanzado su capacidad máxima de asistentes", http.StatusBadRequest)
		return
	}

	// 2. Si es por invitación, validar el código
	var idCodigo int
	if tipoInscripcion == "por_invitacion" || tipoInscripcion == "Por invitación" {
		if req.CodigoInvitacion == "" {
			http.Error(w, "Código de invitación requerido para este evento", http.StatusBadRequest)
			return
		}

		var correoDestinatario string
		var usado bool
		errCode := config.DB.QueryRowContext(r.Context(),
			"SELECT id_codigo, correo_destinatario, usado FROM CodigosInvitacion WHERE id_evento = @p1 AND codigo = @p2",
			sql.Named("p1", req.IDEvento), sql.Named("p2", req.CodigoInvitacion)).Scan(&idCodigo, &correoDestinatario, &usado)
		if errCode != nil {
			if errCode == sql.ErrNoRows {
				http.Error(w, "Código de invitación inválido para este evento", http.StatusBadRequest)
				return
			}
			http.Error(w, "Error al verificar código de invitación: "+errCode.Error(), http.StatusInternalServerError)
			return
		}

		if usado {
			http.Error(w, "Este código de invitación ya ha sido utilizado", http.StatusBadRequest)
			return
		}

		// Obtener correo del usuario actual
		var userEmail string
		config.DB.QueryRowContext(r.Context(), "SELECT correo_electronico FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&userEmail)
		if strings.ToLower(userEmail) != strings.ToLower(correoDestinatario) {
			http.Error(w, "Este código de invitación fue enviado a otro correo electrónico", http.StatusBadRequest)
			return
		}
	}

	// Normalizar ticket_tipo: "sesion" -> "sesion_individual"
	ticketTipo := req.TicketTipo
	if ticketTipo == "sesion" {
		ticketTipo = "sesion_individual"
	}
	if ticketTipo == "" {
		ticketTipo = "general"
	}

	// 2.05 Validar Early Bird (30 días antes del inicio del evento)
	if ticketTipo == "early_bird" {
		fechaInicioLocal := time.Date(fechaInicio.Year(), fechaInicio.Month(), fechaInicio.Day(), fechaInicio.Hour(), fechaInicio.Minute(), fechaInicio.Second(), fechaInicio.Nanosecond(), time.Local)
		if fechaInicioLocal.Sub(time.Now()) < 30*24*time.Hour {
			http.Error(w, "La tarifa Early Bird ya no está disponible (aplica hasta 30 días antes del inicio del evento)", http.StatusBadRequest)
			return
		}
	}

	// 2.1 Validar cantidad de sesiones seleccionadas para tarifa individual
	if ticketTipo == "sesion_individual" {
		if len(req.IDSesiones) != 1 {
			http.Error(w, "Para la tarifa de Sesión Individual debes seleccionar exactamente una sesión", http.StatusBadRequest)
			return
		}
	}

	// 2.2 Validar sesiones (cupos, pertenencia y traslapes)
	type SesInfo struct {
		ID         int
		Titulo     string
		Inicio     time.Time
		Fin        time.Time
		CupoMaximo int
	}
	var sessionsInfo []SesInfo

	for _, sId := range req.IDSesiones {
		var sInfo SesInfo
		errS := config.DB.QueryRowContext(r.Context(),
			"SELECT id_sesion, titulo, fecha_hora_inicio, fecha_hora_fin, cupo_maximo FROM Sesiones WHERE id_sesion = @p1 AND id_evento = @p2 AND activa = 1",
			sql.Named("p1", sId), sql.Named("p2", req.IDEvento)).Scan(&sInfo.ID, &sInfo.Titulo, &sInfo.Inicio, &sInfo.Fin, &sInfo.CupoMaximo)
		if errS != nil {
			if errS == sql.ErrNoRows {
				http.Error(w, fmt.Sprintf("La sesión %d no existe, está inactiva o no pertenece a este evento", sId), http.StatusBadRequest)
				return
			}
			http.Error(w, "Error al consultar sesión: "+errS.Error(), http.StatusInternalServerError)
			return
		}

		// Verificar cupo de la sesión
		var ocupadosSes int
		config.DB.QueryRowContext(r.Context(), `
			SELECT COUNT(*) FROM InscripcionesSesiones iss 
			JOIN Inscripciones i ON iss.id_inscripcion = i.id_inscripcion 
			WHERE iss.id_sesion = @p1 AND i.estado NOT IN ('cancelada', 'rechazada')`,
			sql.Named("p1", sId)).Scan(&ocupadosSes)
		if ocupadosSes >= sInfo.CupoMaximo {
			http.Error(w, fmt.Sprintf("El cupo para la sesión '%s' está agotado", sInfo.Titulo), http.StatusBadRequest)
			return
		}

		sessionsInfo = append(sessionsInfo, sInfo)
	}

	// Validar traslapes entre las sesiones que se quieren inscribir en este request
	for i, s1 := range sessionsInfo {
		for j := i + 1; j < len(sessionsInfo); j++ {
			s2 := sessionsInfo[j]
			if s1.Inicio.Before(s2.Fin) && s2.Inicio.Before(s1.Fin) {
				http.Error(w, fmt.Sprintf("Conflicto de horario: la sesión '%s' se traslapa con '%s'", s1.Titulo, s2.Titulo), http.StatusBadRequest)
				return
			}
		}
	}

	// Validar traslapes con sesiones en las que el usuario ya está inscrito (inscripciones activas)
	rowsUserSes, errUserSes := config.DB.QueryContext(r.Context(), `
		SELECT s.titulo, s.fecha_hora_inicio, s.fecha_hora_fin 
		FROM InscripcionesSesiones iss
		JOIN Inscripciones i ON iss.id_inscripcion = i.id_inscripcion
		JOIN Sesiones s ON iss.id_sesion = s.id_sesion
		WHERE i.id_usuario = @p1 AND i.estado NOT IN ('cancelada', 'rechazada') AND i.id_evento <> @p2`,
		sql.Named("p1", idUsuario), sql.Named("p2", req.IDEvento)) // excluir este evento si es una actualización/reutilización
	if errUserSes == nil {
		defer rowsUserSes.Close()
		for rowsUserSes.Next() {
			var eTitle string
			var eStart, eEnd time.Time
			if errScan := rowsUserSes.Scan(&eTitle, &eStart, &eEnd); errScan == nil {
				for _, sReq := range sessionsInfo {
					if sReq.Inicio.Before(eEnd) && eStart.Before(sReq.Fin) {
						http.Error(w, fmt.Sprintf("Conflicto de horario: estás inscrito en '%s', que se traslapa con '%s'", eTitle, sReq.Titulo), http.StatusBadRequest)
						return
					}
				}
			}
		}
	}

	// 3. Verificar si el usuario ya tiene una inscripcion para este evento
	var existingInscID int
	var existingEstado string
	var reuseInscID int
	errExist := config.DB.QueryRowContext(r.Context(),
		"SELECT id_inscripcion, estado FROM Inscripciones WHERE id_usuario = @p1 AND id_evento = @p2",
		sql.Named("p1", idUsuario), sql.Named("p2", req.IDEvento)).Scan(&existingInscID, &existingEstado)
	if errExist == nil {
		// Ya existe una inscripcion
		if existingEstado == "cancelada" || existingEstado == "rechazada" {
			// Si fue cancelada/rechazada, la reutilizamos actualizándola
			reuseInscID = existingInscID
		} else {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusConflict)
			json.NewEncoder(w).Encode(map[string]interface{}{
				"error":          "Ya estas inscrito en este evento",
				"id_inscripcion": existingInscID,
				"estado":         existingEstado,
			})
			return
		}
	}

	var idTarifa int
	var precio float64
	var disponibilidad sql.NullInt32
	errTarifa := config.DB.QueryRowContext(r.Context(), "SELECT id_tarifa, precio, disponibilidad_maxima FROM TarifasEvento WHERE id_evento = @p1 AND tipo_entrada = @p2", sql.Named("p1", req.IDEvento), sql.Named("p2", ticketTipo)).Scan(&idTarifa, &precio, &disponibilidad)

	if errTarifa != nil {
		if errTarifa == sql.ErrNoRows {
			// Es gratuito o la tarifa no existe
			var countEvent int
			config.DB.QueryRowContext(r.Context(), "SELECT COUNT(*) FROM Eventos WHERE id_evento = @p1 AND es_gratuito = 1", sql.Named("p1", req.IDEvento)).Scan(&countEvent)
			if countEvent == 0 {
				http.Error(w, "El evento no es gratuito y la tarifa no existe", http.StatusBadRequest)
				return
			}
			// Crear una tarifa 0 si es gratuito y no existe
			config.DB.QueryRowContext(r.Context(), "INSERT INTO TarifasEvento (id_evento, tipo_entrada, precio, descripcion) OUTPUT INSERTED.id_tarifa VALUES (@p1, 'general', 0, 'Entrada gratuita')", sql.Named("p1", req.IDEvento)).Scan(&idTarifa)
		} else {
			http.Error(w, "Error al verificar tarifa: "+errTarifa.Error(), http.StatusInternalServerError)
			return
		}
	} else {
		// Verificar disponibilidad de tarifa
		if disponibilidad.Valid {
			var ocupados int
			config.DB.QueryRowContext(r.Context(), "SELECT COUNT(*) FROM Inscripciones WHERE id_tarifa = @p1 AND estado NOT IN ('cancelada','rechazada')", sql.Named("p1", idTarifa)).Scan(&ocupados)
			if ocupados >= int(disponibilidad.Int32) {
				http.Error(w, "Cupo agotado para este tipo de entrada", http.StatusBadRequest)
				return
			}
		}
	}

	var newID int
	estadoInicial := "pendiente"
	if precio == 0 && tipoInscripcion != "con_aprobacion" {
		estadoInicial = "confirmada"
	}

	if reuseInscID > 0 {
		queryUpdate := `
			UPDATE Inscripciones 
			SET id_tarifa = @p1, estado = @p2, fecha_inscripcion = GETDATE(), fecha_actualizacion = GETDATE(), codigo_invitacion = @p3
			WHERE id_inscripcion = @p4
		`
		_, err := config.DB.ExecContext(r.Context(), queryUpdate,
			sql.Named("p1", idTarifa),
			sql.Named("p2", estadoInicial),
			sql.Named("p3", sql.NullString{String: req.CodigoInvitacion, Valid: req.CodigoInvitacion != ""}),
			sql.Named("p4", reuseInscID),
		)
		if err != nil {
			http.Error(w, "Error al actualizar inscripcion: "+err.Error(), http.StatusInternalServerError)
			return
		}
		newID = reuseInscID
		// Limpiar sesiones previas para este registro reutilizado
		config.DB.ExecContext(r.Context(), "DELETE FROM InscripcionesSesiones WHERE id_inscripcion = @p1", newID)
	} else {
		queryInsert := `
			INSERT INTO Inscripciones (id_usuario, id_evento, id_tarifa, fecha_inscripcion, estado, codigo_invitacion)
			OUTPUT INSERTED.id_inscripcion
			VALUES (@p1, @p2, @p3, GETDATE(), @p4, @p5)
		`
		err := config.DB.QueryRowContext(r.Context(), queryInsert,
			sql.Named("p1", idUsuario),
			sql.Named("p2", req.IDEvento),
			sql.Named("p3", idTarifa),
			sql.Named("p4", estadoInicial),
			sql.Named("p5", sql.NullString{String: req.CodigoInvitacion, Valid: req.CodigoInvitacion != ""}),
		).Scan(&newID)

		if err != nil {
			http.Error(w, "Error al crear inscripcion: "+err.Error(), http.StatusInternalServerError)
			return
		}
	}

	// Registrar sesiones seleccionadas
	for _, sId := range req.IDSesiones {
		_, errIS := config.DB.ExecContext(r.Context(), "INSERT INTO InscripcionesSesiones (id_inscripcion, id_sesion) VALUES (@p1, @p2)", newID, sId)
		if errIS != nil {
			http.Error(w, "Error al registrar sesión seleccionada: "+errIS.Error(), http.StatusInternalServerError)
			return
		}
	}

	// 4. Si el código de invitación fue válido y usado, marcarlo en la BD
	if idCodigo > 0 {
		config.DB.ExecContext(r.Context(), "UPDATE CodigosInvitacion SET usado = 1, fecha_uso = GETDATE() WHERE id_codigo = @p1", sql.Named("p1", idCodigo))
	}

	// 5. Correo de confirmación diferido: enviar correo de inscripción solo si el estado inicial es "confirmada" (ej: gratis y abierta)
	if estadoInicial == "confirmada" {
		var nombreUsuario, emailUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace string
		errU := config.DB.QueryRowContext(r.Context(), "SELECT nombre_completo, correo_electronico FROM Usuarios WHERE id_usuario = @p1", sql.Named("p1", idUsuario)).Scan(&nombreUsuario, &emailUsuario)
		errE := config.DB.QueryRowContext(r.Context(), `
			SELECT nombre, 
			       CONVERT(NVARCHAR(10), fecha_inicio, 120) AS fecha_inicio, 
			       ISNULL((
			           SELECT CONVERT(NVARCHAR(8), CAST(MIN(s.fecha_hora_inicio) AS TIME), 108)
			           FROM InscripcionesSesiones iss
			           JOIN Sesiones s ON iss.id_sesion = s.id_sesion
			           WHERE iss.id_inscripcion = @p2
			       ), '08:00:00') AS hora_inicio,
			       COALESCE(enlace_transmision, ubicacion_fisica, modalidad) AS lugar_enlace 
			FROM Eventos 
			WHERE id_evento = @p1
		`, sql.Named("p1", req.IDEvento), sql.Named("p2", newID)).Scan(&nombreEvento, &fechaInicio, &horaInicio, &lugarOEnlace)

		if errU == nil && errE == nil {
			go func() {
				errEmail := utils.EnviarCorreoInscripcion(emailUsuario, nombreUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace, ticketTipo)
				if errEmail != nil {
					fmt.Println("Error enviando email:", errEmail)
				}
			}()
		}
	}

	RegistrarLog(r, "CREAR_INSCRIPCION", "Inscripcion creada para evento ID: "+strconv.Itoa(req.IDEvento), "Inscripciones", 0)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":        "Inscripcion creada exitosamente",
		"id_inscripcion": newID,
	})
}

// GetMisInscripciones maneja GET /api/inscripciones
func GetMisInscripciones(w http.ResponseWriter, r *http.Request) {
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

	query := `
		SELECT 
			i.id_inscripcion, i.id_usuario, i.id_evento, i.fecha_inscripcion, i.estado,
			t.tipo_entrada, t.precio,
			e.nombre, e.imagen_banner_url, CONVERT(NVARCHAR(10), e.fecha_inicio, 120) AS fecha_inicio, e.modalidad, e.categoria
		FROM Inscripciones i
		JOIN Eventos e ON i.id_evento = e.id_evento
		LEFT JOIN TarifasEvento t ON i.id_tarifa = t.id_tarifa
		WHERE i.id_usuario = @p1
		ORDER BY i.fecha_inscripcion DESC
	`

	rows, err := config.DB.QueryContext(r.Context(), query, sql.Named("p1", idUsuario))
	if err != nil {
		http.Error(w, "Error al obtener inscripciones: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var lista []models.Inscripcion
	for rows.Next() {
		var ins models.Inscripcion
		var ticket sql.NullString
		var monto sql.NullFloat64
		var n_ev sql.NullString
		var img sql.NullString
		var f_ini sql.NullString
		var mod sql.NullString
		var cat sql.NullString

		if err := rows.Scan(
			&ins.ID, &ins.IDUsuario, &ins.IDEvento, &ins.FechaInscripcion, &ins.Estado, &ticket, &monto,
			&n_ev, &img, &f_ini, &mod, &cat,
		); err != nil {
			http.Error(w, "Error al procesar resultados: "+err.Error(), http.StatusInternalServerError)
			return
		}

		if ticket.Valid {
			ins.TicketTipo = &ticket.String
		}
		if monto.Valid {
			ins.Monto = &monto.Float64
		}
		if n_ev.Valid {
			ins.NombreEvento = &n_ev.String
		}
		if img.Valid {
			ins.ImagenEvento = &img.String
		}
		if f_ini.Valid {
			ins.FechaInicio = &f_ini.String
		}
		if mod.Valid {
			ins.Modalidad = &mod.String
		}
		if cat.Valid {
			ins.Categoria = &cat.String
		}

		lista = append(lista, ins)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(lista)
}
