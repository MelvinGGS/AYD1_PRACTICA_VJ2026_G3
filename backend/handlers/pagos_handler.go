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
	"eventcore/models"
	"eventcore/utils"
)

// Listar o obtener pagos
func GetPagos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	// acepta id_pago o id_inscripcion
	idStr := r.URL.Query().Get("id")
	if idStr == "" {
		idStr = r.URL.Query().Get("id_pago")
	}
	if idStr != "" {
		// obtener pago por id
		var p models.Pago
		row := config.DB.QueryRowContext(r.Context(), "SELECT id_pago, id_inscripcion, monto, metodo_pago, estado, id_tarjeta, comprobante_url, referencia_transaccion, fecha_pago FROM Pagos WHERE id_pago = @p1", sql.Named("p1", idStr))
		var tarjeta sql.NullInt64
		var comp sql.NullString
		var ref sql.NullString
		if err := row.Scan(&p.ID, &p.IDInscripcion, &p.Monto, &p.MetodoPago, &p.Estado, &tarjeta, &comp, &ref, &p.FechaPago); err != nil {
			if err == sql.ErrNoRows {
				http.Error(w, "Pago no encontrado", http.StatusNotFound)
				return
			}
			http.Error(w, "Error al consultar pago: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if tarjeta.Valid {
			t := int(tarjeta.Int64)
			p.IDTarjeta = &t
		}
		if comp.Valid {
			p.ComprobanteURL = &comp.String
		}
		if ref.Valid {
			p.ReferenciaTransaccion = &ref.String
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(p)
		return
	}

	// listar todos (simple)
	query := `
		SELECT p.id_pago, p.id_inscripcion, p.monto, p.metodo_pago, p.estado, 
		       p.id_tarjeta, p.comprobante_url, p.referencia_transaccion, p.fecha_pago,
		       e.nombre AS evento_nombre, t.tipo_entrada, u.nombre_completo AS usuario_nombre
		FROM Pagos p
		JOIN Inscripciones i ON p.id_inscripcion = i.id_inscripcion
		JOIN Eventos e ON i.id_evento = e.id_evento
		JOIN Usuarios u ON i.id_usuario = u.id_usuario
		LEFT JOIN TarifasEvento t ON i.id_tarifa = t.id_tarifa
		ORDER BY p.fecha_pago DESC
	`
	rows, err := config.DB.QueryContext(r.Context(), query)
	if err != nil {
		http.Error(w, "Error al listar pagos: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	var list []models.Pago
	for rows.Next() {
		var p models.Pago
		var tarjeta sql.NullInt64
		var comp sql.NullString
		var ref sql.NullString
		var ticket sql.NullString
		if err := rows.Scan(&p.ID, &p.IDInscripcion, &p.Monto, &p.MetodoPago, &p.Estado, &tarjeta, &comp, &ref, &p.FechaPago, &p.EventoNombre, &ticket, &p.UsuarioNombre); err != nil {
			http.Error(w, "Error al procesar pagos: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if tarjeta.Valid {
			t := int(tarjeta.Int64)
			p.IDTarjeta = &t
		}
		if comp.Valid {
			p.ComprobanteURL = &comp.String
		}
		if ref.Valid {
			p.ReferenciaTransaccion = &ref.String
		}
		if ticket.Valid {
			p.TipoEntrada = ticket.String
		}
		list = append(list, p)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(list)
}

// Crear pago (autenticado)
func CreatePago(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	var req models.PagoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}
	if req.IDInscripcion == 0 || req.Monto <= 0 || req.MetodoPago == "" {
		http.Error(w, "Campos obligatorios faltantes", http.StatusBadRequest)
		return
	}
	// Validar metodo_pago contra CHECK constraint
	if req.MetodoPago != "tarjeta" && req.MetodoPago != "transferencia" {
		http.Error(w, "metodo_pago invalido. Use: tarjeta o transferencia", http.StatusBadRequest)
		return
	}

	// Si se envio id_tarjeta, validar que exista en TarjetasPago y este activa.
	// Si no existe o esta inactiva, forzar a nil para evitar error FK_Pagos_Tarjeta (tarjetas de prueba/fake)
	if req.IDTarjeta != nil {
		var exists int
		errCheck := config.DB.QueryRowContext(r.Context(), "SELECT 1 FROM TarjetasPago WHERE id_tarjeta = @p1 AND activa = 1", sql.Named("p1", *req.IDTarjeta)).Scan(&exists)
		if errCheck == sql.ErrNoRows {
			req.IDTarjeta = nil
		}
	}

	// insertar
	var newID int
	err := config.DB.QueryRowContext(r.Context(), `INSERT INTO Pagos (id_inscripcion, monto, metodo_pago, estado, id_tarjeta, comprobante_url, referencia_transaccion, fecha_pago) OUTPUT INSERTED.id_pago VALUES (@p1,@p2,@p3,@p4,@p5,@p6,@p7,GETDATE())`, sql.Named("p1", req.IDInscripcion), sql.Named("p2", req.Monto), sql.Named("p3", req.MetodoPago), sql.Named("p4", "pendiente"), sql.Named("p5", req.IDTarjeta), sql.Named("p6", req.ComprobanteURL), sql.Named("p7", req.ReferenciaTransaccion)).Scan(&newID)
	if err != nil {
		http.Error(w, "Error al crear pago: "+err.Error(), http.StatusInternalServerError)
		return
	}

	// Si el pago es con tarjeta, confirmacion inmediata y automatica (segun enunciado)
	if req.MetodoPago == "tarjeta" {
		config.DB.ExecContext(r.Context(), "UPDATE Pagos SET estado = 'confirmado' WHERE id_pago = @p1", sql.Named("p1", newID))
		config.DB.ExecContext(r.Context(), "UPDATE Inscripciones SET estado = 'confirmada' WHERE id_inscripcion = @p1", sql.Named("p1", req.IDInscripcion))

		// Enviar correo de pago confirmado y de inscripción confirmada
		var correo, nombreUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace string
		var ticketTipo sql.NullString
		var ref sql.NullString
		var monto float64
		errScan := config.DB.QueryRowContext(r.Context(), `
			SELECT u.correo_electronico, u.nombre_completo, e.nombre, p.monto, p.referencia_transaccion,
			       CONVERT(NVARCHAR(10), e.fecha_inicio, 120) AS fecha_inicio,
			       ISNULL((
			           SELECT CONVERT(NVARCHAR(8), CAST(MIN(s.fecha_hora_inicio) AS TIME), 108)
			           FROM InscripcionesSesiones iss
			           JOIN Sesiones s ON iss.id_sesion = s.id_sesion
			           WHERE iss.id_inscripcion = i.id_inscripcion
			       ), '08:00:00') AS hora_inicio,
			       COALESCE(e.enlace_transmision, e.ubicacion_fisica, e.modalidad) AS lugar_enlace, t.tipo_entrada
			FROM Pagos p
			JOIN Inscripciones i ON p.id_inscripcion = i.id_inscripcion
			JOIN Usuarios u ON i.id_usuario = u.id_usuario
			JOIN Eventos e ON i.id_evento = e.id_evento
			LEFT JOIN TarifasEvento t ON i.id_tarifa = t.id_tarifa
			WHERE p.id_pago = @p1
		`, sql.Named("p1", newID)).Scan(&correo, &nombreUsuario, &nombreEvento, &monto, &ref, &fechaInicio, &horaInicio, &lugarOEnlace, &ticketTipo)
		if errScan != nil {
			fmt.Println("Error scan confirmacion de pago:", errScan)
		}

		go func() {
			ref := fmt.Sprintf("PAGO-%d", newID)
			montoStr := fmt.Sprintf("Q. %.2f", monto)
			tTipo := "General"
			if ticketTipo.Valid {
				tTipo = ticketTipo.String
			}
			errMail1 := utils.EnviarCorreoPagoConfirmado(correo, nombreUsuario, ref, nombreEvento, "tarjeta", montoStr)
			if errMail1 != nil {
				fmt.Println("Error enviando correo de pago:", errMail1)
			}
			errMail2 := utils.EnviarCorreoInscripcion(correo, nombreUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace, tTipo)
			if errMail2 != nil {
				fmt.Println("Error enviando correo de inscripción confirmada:", errMail2)
			}
		}()
	}

	RegistrarLog(r, "CREAR_PAGO", "Pago registrado para inscripcion", "Pagos", 0)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"message": "Pago registrado", "id_pago": newID})
}

// Actualizar estado de pago (solo admin)
func UpdatePago(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	id := r.URL.Query().Get("id")
	if id == "" {
		http.Error(w, "ID requerido", http.StatusBadRequest)
		return
	}
	var body struct {
		Estado string `json:"estado"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	// Normalizar estado para que coincida con CHECK constraint de la DB
	estadoDB := body.Estado
	switch strings.ToLower(body.Estado) {
	case "completado", "confirmado":
		estadoDB = "confirmado"
	case "fallido", "rechazado":
		estadoDB = "rechazado"
	case "reembolsado":
		estadoDB = "reembolsado"
	case "pendiente":
		estadoDB = "pendiente"
	default:
		http.Error(w, "Estado invalido. Use: pendiente, confirmado, rechazado, reembolsado", http.StatusBadRequest)
		return
	}

	res, err := config.DB.ExecContext(r.Context(), "UPDATE Pagos SET estado = @p1 WHERE id_pago = @p2", sql.Named("p1", estadoDB), sql.Named("p2", id))
	if err != nil {
		http.Error(w, "Error al actualizar pago: "+err.Error(), http.StatusInternalServerError)
		return
	}
	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Pago no encontrado", http.StatusNotFound)
		return
	}

	// Si el pago es confirmado, marcar la inscripcion como confirmada
	if estadoDB == "confirmado" {
		config.DB.ExecContext(r.Context(), "UPDATE Inscripciones SET estado = 'confirmada' WHERE id_inscripcion = (SELECT id_inscripcion FROM Pagos WHERE id_pago = @p1)", sql.Named("p1", id))
		
		// Enviar correo de pago confirmado y de inscripción confirmada
		var correo, nombreUsuario, nombreEvento, metodoPago, fechaInicio, horaInicio, lugarOEnlace string
		var ticketTipo sql.NullString
		var ref sql.NullString
		var monto float64
		errScan := config.DB.QueryRowContext(r.Context(), `
			SELECT u.correo_electronico, u.nombre_completo, e.nombre, p.metodo_pago, p.monto, p.referencia_transaccion,
			       CONVERT(NVARCHAR(10), e.fecha_inicio, 120) AS fecha_inicio,
			       ISNULL((
			           SELECT CONVERT(NVARCHAR(8), CAST(MIN(s.fecha_hora_inicio) AS TIME), 108)
			           FROM InscripcionesSesiones iss
			           JOIN Sesiones s ON iss.id_sesion = s.id_sesion
			           WHERE iss.id_inscripcion = i.id_inscripcion
			       ), '08:00:00') AS hora_inicio,
			       COALESCE(e.enlace_transmision, e.ubicacion_fisica, e.modalidad) AS lugar_enlace, t.tipo_entrada
			FROM Pagos p
			JOIN Inscripciones i ON p.id_inscripcion = i.id_inscripcion
			JOIN Usuarios u ON i.id_usuario = u.id_usuario
			JOIN Eventos e ON i.id_evento = e.id_evento
			LEFT JOIN TarifasEvento t ON i.id_tarifa = t.id_tarifa
			WHERE p.id_pago = @p1
		`, sql.Named("p1", id)).Scan(&correo, &nombreUsuario, &nombreEvento, &metodoPago, &monto, &ref, &fechaInicio, &horaInicio, &lugarOEnlace, &ticketTipo)
		if errScan != nil {
			fmt.Println("Error scan confirmacion de pago en UpdatePago:", errScan)
		}
		
		go func() {
			refStr := ""
			if ref.Valid {
				refStr = ref.String
			}
			montoStr := fmt.Sprintf("Q. %.2f", monto)
			tTipo := "General"
			if ticketTipo.Valid {
				tTipo = ticketTipo.String
			}
			errMail1 := utils.EnviarCorreoPagoConfirmado(correo, nombreUsuario, refStr, nombreEvento, metodoPago, montoStr)
			if errMail1 != nil {
				fmt.Println("Error enviando correo de pago:", errMail1)
			}
			errMail2 := utils.EnviarCorreoInscripcion(correo, nombreUsuario, nombreEvento, fechaInicio, horaInicio, lugarOEnlace, tTipo)
			if errMail2 != nil {
				fmt.Println("Error enviando correo de inscripción confirmada:", errMail2)
			}
		}()
		
	} else if estadoDB == "rechazado" {
		config.DB.ExecContext(r.Context(), "UPDATE Inscripciones SET estado = 'rechazada' WHERE id_inscripcion = (SELECT id_inscripcion FROM Pagos WHERE id_pago = @p1)", sql.Named("p1", id))
	}

	idPago, _ := strconv.Atoi(id)
	RegistrarLog(r, "ACTUALIZAR_PAGO", "Pago actualizado ID: "+strconv.Itoa(idPago), "Pagos", idPago)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Pago actualizado"})
}

// Reembolsos handlers: crear/listar/actualizar (usar tabla SolicitudesCancelacion)
func CreateReembolso(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	var req models.ReembolsoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}
	if req.IDInscripcion == 0 || req.Motivo == "" {
		http.Error(w, "Campos obligatorios faltantes", http.StatusBadRequest)
		return
	}

	// 1. Obtener precio y fecha de inicio del evento
	var precio float64
	var fechaInicio time.Time
	queryGetInfo := `
		SELECT t.precio, e.fecha_inicio
		FROM Inscripciones i
		JOIN Eventos e ON i.id_evento = e.id_evento
		JOIN TarifasEvento t ON i.id_tarifa = t.id_tarifa
		WHERE i.id_inscripcion = @p1
	`
	errInfo := config.DB.QueryRowContext(r.Context(), queryGetInfo, sql.Named("p1", req.IDInscripcion)).Scan(&precio, &fechaInicio)
	if errInfo != nil {
		http.Error(w, "Error al obtener información de la inscripción: "+errInfo.Error(), http.StatusBadRequest)
		return
	}

	// 2. Validar las 48 horas de anticipación
	fechaInicioLocal := time.Date(fechaInicio.Year(), fechaInicio.Month(), fechaInicio.Day(), fechaInicio.Hour(), fechaInicio.Minute(), fechaInicio.Second(), fechaInicio.Nanosecond(), time.Local)
	diff := fechaInicioLocal.Sub(time.Now())
	if diff < 48*time.Hour {
		http.Error(w, "La inscripción es irrevocable: faltan menos de 48 horas para el inicio del evento", http.StatusBadRequest)
		return
	}

	// 3. Calcular el 80% del precio
	montoReembolso := precio * 0.8

	var newID int
	err := config.DB.QueryRowContext(r.Context(), `
		INSERT INTO SolicitudesCancelacion (id_inscripcion, motivo, monto_reembolso, estado, fecha_solicitud) 
		OUTPUT INSERTED.id_solicitud 
		VALUES (@p1, @p2, @p3, @p4, GETDATE())`, 
		sql.Named("p1", req.IDInscripcion), 
		sql.Named("p2", req.Motivo), 
		sql.Named("p3", montoReembolso), 
		sql.Named("p4", "pendiente")).Scan(&newID)
	if err != nil {
		http.Error(w, "Error al crear solicitud de reembolso: "+err.Error(), http.StatusInternalServerError)
		return
	}

	RegistrarLog(r, "CREAR_REEMBOLSO", "Solicitud de reembolso creada para inscripcion: "+strconv.Itoa(req.IDInscripcion), "SolicitudesCancelacion", newID)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"message": "Solicitud creada", "id_solicitud": newID})
}

func GetReembolsos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	query := `
		SELECT s.id_solicitud, s.id_inscripcion, s.motivo, s.monto_reembolso, s.estado, 
		       s.comprobante_reembolso_url, s.fecha_solicitud, s.fecha_resolucion,
		       e.nombre AS evento_nombre, u.nombre_completo AS usuario_nombre
		FROM SolicitudesCancelacion s
		JOIN Inscripciones i ON s.id_inscripcion = i.id_inscripcion
		JOIN Eventos e ON i.id_evento = e.id_evento
		JOIN Usuarios u ON i.id_usuario = u.id_usuario
		ORDER BY s.fecha_solicitud DESC
	`
	rows, err := config.DB.QueryContext(r.Context(), query)
	if err != nil {
		http.Error(w, "Error al listar reembolsos: "+err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	var list []models.Reembolso
	for rows.Next() {
		var rmb models.Reembolso
		var motivo sql.NullString
		var monto sql.NullFloat64
		var comp sql.NullString
		var fechaRes sql.NullTime
		if err := rows.Scan(&rmb.IDSolicitud, &rmb.IDInscripcion, &motivo, &monto, &rmb.Estado, &comp, &rmb.FechaSolicitud, &fechaRes, &rmb.EventoNombre, &rmb.UsuarioNombre); err != nil {
			http.Error(w, "Error al procesar reembolsos: "+err.Error(), http.StatusInternalServerError)
			return
		}
		if motivo.Valid {
			rmb.Motivo = &motivo.String
		}
		if monto.Valid {
			rmb.MontoReembolso = &monto.Float64
		}
		if comp.Valid {
			rmb.ComprobanteURL = &comp.String
		}
		if fechaRes.Valid {
			rmb.FechaResolucion = &fechaRes.Time
		}
		list = append(list, rmb)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(list)
}

// Solo admin puede cambiar estado de reembolso
func UpdateReembolso(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	id := r.URL.Query().Get("id")
	if id == "" {
		http.Error(w, "ID requerido", http.StatusBadRequest)
		return
	}
	var body struct {
		Estado string `json:"estado"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}
	// actualizar estado y fecha_resolucion
	_, err := config.DB.ExecContext(r.Context(), "UPDATE SolicitudesCancelacion SET estado = @p1, fecha_resolucion = GETDATE() WHERE id_solicitud = @p2", sql.Named("p1", body.Estado), sql.Named("p2", id))
	if err != nil {
		http.Error(w, "Error al actualizar reembolso: "+err.Error(), http.StatusInternalServerError)
		return
	}

	if body.Estado == "aprobado" || body.Estado == "aprobada" || body.Estado == "Aprobado" {
		query := `
			SELECT u.correo_electronico, u.nombre_completo, e.nombre, s.monto_reembolso
			FROM SolicitudesCancelacion s
			JOIN Inscripciones i ON s.id_inscripcion = i.id_inscripcion
			JOIN Usuarios u ON i.id_usuario = u.id_usuario
			JOIN Eventos e ON i.id_evento = e.id_evento
			WHERE s.id_solicitud = @p1
		`
		var correo, nombreUsuario, titulo string
		var monto sql.NullFloat64
		errEmail := config.DB.QueryRowContext(r.Context(), query, sql.Named("p1", id)).Scan(&correo, &nombreUsuario, &titulo, &monto)
		if errEmail == nil {
			linkPDF := "https://drive.google.com/file/d/comprobante-generico-reembolso/view"
			montoValor := 0.0
			if monto.Valid {
				montoValor = monto.Float64
			}
			montoStr := fmt.Sprintf("Q. %.2f", montoValor)
			utils.EnviarCorreoReembolsoProcesado(correo, nombreUsuario, titulo, montoStr, linkPDF)
		} else {
			fmt.Println("Error al enviar email reembolso:", errEmail)
		}
		
		// Marcar inscripción como cancelada
		config.DB.ExecContext(r.Context(), "UPDATE Inscripciones SET estado = 'cancelada' WHERE id_inscripcion = (SELECT id_inscripcion FROM SolicitudesCancelacion WHERE id_solicitud = @p1)", sql.Named("p1", id))
	}

	idSolicitud, _ := strconv.Atoi(id)
	RegistrarLog(r, "ACTUALIZAR_REEMBOLSO", "Solicitud de reembolso ID: "+id+" actualizada a: "+body.Estado, "SolicitudesCancelacion", idSolicitud)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Reembolso actualizado"})
}
