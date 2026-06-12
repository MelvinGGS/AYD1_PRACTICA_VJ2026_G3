package handlers

import (
	"database/sql"
	"encoding/csv"
	"encoding/json"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"eventcore/config"
	"eventcore/middlewares"
)

func obtenerIDUsuarioLog(r *http.Request) interface{} {
	if r == nil {
		return nil
	}

	id := r.Context().Value(middlewares.ContextUserID)
	switch v := id.(type) {
	case float64:
		return int(v)
	case int:
		return v
	case string:
		if parsed, err := strconv.Atoi(v); err == nil {
			return parsed
		}
	}

	return nil
}

func obtenerIPCliente(r *http.Request) string {
	if r == nil {
		return ""
	}

	if forwardedFor := r.Header.Get("X-Forwarded-For"); forwardedFor != "" {
		return strings.TrimSpace(strings.Split(forwardedFor, ",")[0])
	}

	if realIP := r.Header.Get("X-Real-IP"); realIP != "" {
		return realIP
	}

	host := r.RemoteAddr
	if ip, _, err := net.SplitHostPort(r.RemoteAddr); err == nil {
		host = ip
	}

	return host
}

// RegistrarLog guarda una actividad del sistema en LogActividades.
func RegistrarLog(r *http.Request, accion, descripcion, entidad string, idEntidad int) error {
	var idEntidadParam interface{}
	if idEntidad > 0 {
		idEntidadParam = idEntidad
	}

	_, err := config.DB.ExecContext(
		r.Context(),
		`INSERT INTO LogActividades (id_usuario, accion, descripcion, entidad_afectada, id_entidad_afectada, ip_origen)
		 VALUES (@id_usuario, @accion, @descripcion, @entidad, @id_entidad, @ip)`,
		sql.Named("id_usuario", obtenerIDUsuarioLog(r)),
		sql.Named("accion", accion),
		sql.Named("descripcion", descripcion),
		sql.Named("entidad", entidad),
		sql.Named("id_entidad", idEntidadParam),
		sql.Named("ip", obtenerIPCliente(r)),
	)

	return err
}

// GuardarLogActividad permite registrar un log manualmente desde un endpoint protegido.
func GuardarLogActividad(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Accion          string `json:"accion"`
		Descripcion     string `json:"descripcion"`
		EntidadAfectada string `json:"entidad_afectada"`
		IDEntidad       int    `json:"id_entidad_afectada"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Cuerpo invalido", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(req.Accion) == "" || strings.TrimSpace(req.Descripcion) == "" {
		http.Error(w, "accion y descripcion son obligatorios", http.StatusBadRequest)
		return
	}

	if err := RegistrarLog(r, req.Accion, req.Descripcion, req.EntidadAfectada, req.IDEntidad); err != nil {
		http.Error(w, "Error al guardar log: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"message": "Log registrado correctamente"})
}

// EventosHistorial devuelve historial de eventos con asistentes e ingresos
func EventosHistorial(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	desde := q.Get("desde")
	hasta := q.Get("hasta")
	page := q.Get("page")
	limit := q.Get("limit")

	if desde == "" {
		desde = time.Now().UTC().AddDate(-1, 0, 0).Format("2006-01-02")
	}
	if hasta == "" {
		hasta = time.Now().UTC().Format("2006-01-02")
	}
	p := 1
	l := 20
	if page != "" {
		if v, err := strconv.Atoi(page); err == nil && v > 0 {
			p = v
		}
	}
	if limit != "" {
		if v, err := strconv.Atoi(limit); err == nil && v > 0 {
			l = v
		}
	}
	offset := (p - 1) * l

	query := `
SELECT e.id_evento, e.nombre, e.fecha_inicio, e.fecha_fin, e.estado AS estado_final,
       COUNT(DISTINCT i.id_inscripcion) AS numero_asistentes,
       ISNULL(SUM(pago.monto),0) AS ingresos_totales,
       ISNULL(SUM(sc.monto_reembolso),0) AS reembolsos_totales
FROM Eventos e
LEFT JOIN Inscripciones i ON i.id_evento = e.id_evento AND i.estado IN ('aprobada','confirmada')
LEFT JOIN Pagos pago ON pago.id_inscripcion = i.id_inscripcion AND pago.estado = 'confirmado'
LEFT JOIN SolicitudesCancelacion sc ON sc.id_inscripcion = i.id_inscripcion AND sc.estado IN ('aprobada','procesada')
WHERE e.fecha_inicio >= @desde AND e.fecha_inicio < DATEADD(DAY, 1, @hasta)
GROUP BY e.id_evento, e.nombre, e.fecha_inicio, e.fecha_fin, e.estado
ORDER BY e.fecha_inicio DESC
OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
`

	rows, err := config.DB.Query(query, sql.Named("desde", desde), sql.Named("hasta", hasta), sql.Named("offset", offset), sql.Named("limit", l))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Item struct {
		IDEvento          int       `json:"id_evento"`
		Nombre            string    `json:"nombre"`
		FechaInicio       time.Time `json:"fecha_inicio"`
		FechaFin          time.Time `json:"fecha_fin"`
		EstadoFinal       string    `json:"estado_final"`
		NumeroAsistentes  int       `json:"numero_asistentes"`
		IngresosTotales   float64   `json:"ingresos_totales"`
		ReembolsosTotales float64   `json:"reembolsos_totales"`
	}

	var results []Item
	for rows.Next() {
		var it Item
		if err := rows.Scan(&it.IDEvento, &it.Nombre, &it.FechaInicio, &it.FechaFin, &it.EstadoFinal, &it.NumeroAsistentes, &it.IngresosTotales, &it.ReembolsosTotales); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		results = append(results, it)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(results)
}

// IngresosDetalle agrupa ingresos por tipo_entrada y metodo_pago
func IngresosDetalle(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	desde := q.Get("desde")
	hasta := q.Get("hasta")
	mes := q.Get("mes")
	args := []interface{}{}
	filtroFecha := "pago.fecha_pago >= DATEADD(MONTH, -1, GETDATE()) AND pago.fecha_pago < DATEADD(DAY, 1, CAST(GETDATE() AS DATE))"

	if mes != "" && desde == "" && hasta == "" {
		fechaMes, err := time.Parse("2006-01", mes)
		if err != nil {
			http.Error(w, "mes invalido. Use formato YYYY-MM", http.StatusBadRequest)
			return
		}
		desde = fechaMes.Format("2006-01-02")
		hasta = fechaMes.AddDate(0, 1, -1).Format("2006-01-02")
	}
	if desde != "" || hasta != "" {
		if desde == "" {
			desde = time.Now().UTC().AddDate(0, -1, 0).Format("2006-01-02")
		}
		if hasta == "" {
			hasta = time.Now().UTC().Format("2006-01-02")
		}
		filtroFecha = "pago.fecha_pago >= @desde AND pago.fecha_pago < DATEADD(DAY, 1, @hasta)"
		args = append(args, sql.Named("desde", desde), sql.Named("hasta", hasta))
	}

	query := `
SELECT t.tipo_entrada, pago.metodo_pago, COUNT(*) AS cantidad_transacciones, ISNULL(SUM(pago.monto),0) AS monto_total,
       ISNULL(SUM(sc.monto_reembolso),0) AS monto_reembolsado
FROM Pagos pago
JOIN Inscripciones i ON i.id_inscripcion = pago.id_inscripcion
JOIN TarifasEvento t ON t.id_tarifa = i.id_tarifa
LEFT JOIN SolicitudesCancelacion sc ON sc.id_inscripcion = i.id_inscripcion AND sc.estado IN ('aprobada','procesada')
WHERE ` + filtroFecha + `
GROUP BY t.tipo_entrada, pago.metodo_pago
ORDER BY monto_total DESC
`
	rows, err := config.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Item struct {
		TipoEntrada      string  `json:"tipo_entrada"`
		MetodoPago       string  `json:"metodo_pago"`
		Cantidad         int     `json:"cantidad_transacciones"`
		MontoTotal       float64 `json:"monto_total"`
		MontoReembolsado float64 `json:"monto_reembolsado"`
	}
	var results []Item
	for rows.Next() {
		var it Item
		if err := rows.Scan(&it.TipoEntrada, &it.MetodoPago, &it.Cantidad, &it.MontoTotal, &it.MontoReembolsado); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		results = append(results, it)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(results)
}

// OcupacionTop devuelve sesiones con mayor porcentaje de ocupacion
func OcupacionTop(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	top := 10
	if v := q.Get("top"); v != "" {
		if vi, err := strconv.Atoi(v); err == nil && vi > 0 {
			top = vi
		}
	}

	query := `
SELECT TOP (@top) s.id_sesion, s.titulo, s.cupo_maximo, COUNT(i.id_inscripcion) AS asistentes,
       CASE WHEN s.cupo_maximo = 0 THEN 0 ELSE CAST(COUNT(i.id_inscripcion) * 1.0 / s.cupo_maximo * 100 AS DECIMAL(5,2)) END AS porcentaje
FROM Sesiones s
LEFT JOIN InscripcionesSesiones ibs ON ibs.id_sesion = s.id_sesion
LEFT JOIN Inscripciones i ON ibs.id_inscripcion = i.id_inscripcion AND i.estado NOT IN ('cancelada', 'rechazada')
GROUP BY s.id_sesion, s.titulo, s.cupo_maximo
ORDER BY porcentaje DESC
`
	rows, err := config.DB.Query(query, sql.Named("top", top))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Item struct {
		IDS        int     `json:"id_sesion"`
		Titulo     string  `json:"titulo"`
		CupoMaximo int     `json:"cupo_maximo"`
		Asistentes int     `json:"asistentes"`
		Porcentaje float64 `json:"porcentaje"`
	}
	var res []Item
	for rows.Next() {
		var it Item
		if err := rows.Scan(&it.IDS, &it.Titulo, &it.CupoMaximo, &it.Asistentes, &it.Porcentaje); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		res = append(res, it)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

// ReembolsosHistorial retorna solicitudes de cancelacion
func ReembolsosHistorial(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	estado := q.Get("estado")
	desde := q.Get("desde")
	hasta := q.Get("hasta")

	if desde == "" {
		desde = time.Now().UTC().AddDate(-1, 0, 0).Format("2006-01-02")
	}
	if hasta == "" {
		hasta = time.Now().UTC().Format("2006-01-02")
	}

	query := `
SELECT sc.id_solicitud, sc.id_inscripcion, u.nombre_completo, sc.monto_reembolso, sc.estado, sc.fecha_solicitud, sc.fecha_resolucion, sc.motivo
FROM SolicitudesCancelacion sc
LEFT JOIN Inscripciones i ON i.id_inscripcion = sc.id_inscripcion
LEFT JOIN Usuarios u ON u.id_usuario = i.id_usuario
WHERE sc.fecha_solicitud >= @desde AND sc.fecha_solicitud < DATEADD(DAY, 1, @hasta)
`
	if estado != "" {
		query += " AND sc.estado = @estado"
	}

	rows, err := config.DB.Query(query, sql.Named("desde", desde), sql.Named("hasta", hasta), sql.Named("estado", estado))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Item struct {
		IDS             int            `json:"id_solicitud"`
		IDInscripcion   int            `json:"id_inscripcion"`
		Usuario         string         `json:"usuario"`
		Monto           float64        `json:"monto_reembolso"`
		Estado          string         `json:"estado"`
		FechaSolicitud  time.Time      `json:"fecha_solicitud"`
		FechaResolucion sql.NullTime   `json:"fecha_resolucion"`
		Motivo          sql.NullString `json:"motivo"`
	}
	var res []Item
	for rows.Next() {
		var it Item
		if err := rows.Scan(&it.IDS, &it.IDInscripcion, &it.Usuario, &it.Monto, &it.Estado, &it.FechaSolicitud, &it.FechaResolucion, &it.Motivo); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		res = append(res, it)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

// AuditLog devuelve logs de actividades
func AuditLog(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	actor := q.Get("actor")
	accion := q.Get("tipo_accion")
	desde := q.Get("desde")
	hasta := q.Get("hasta")

	if desde == "" {
		desde = time.Now().UTC().AddDate(-1, 0, 0).Format("2006-01-02")
	}
	if hasta == "" {
		hasta = time.Now().UTC().Format("2006-01-02")
	}

	query := `
SELECT l.id_log, l.id_usuario, u.correo_electronico, l.accion, l.descripcion, l.entidad_afectada, l.id_entidad_afectada, l.ip_origen, l.fecha
FROM LogActividades l
LEFT JOIN Usuarios u ON u.id_usuario = l.id_usuario
WHERE l.fecha >= @desde AND l.fecha < DATEADD(DAY, 1, @hasta)
`
	if actor != "" {
		query += " AND (u.correo_electronico = @actor OR l.id_usuario = @actor)"
	}
	if accion != "" {
		query += " AND l.accion = @accion"
	}
	query += " ORDER BY l.fecha DESC, l.id_log DESC"

	rows, err := config.DB.Query(query, sql.Named("desde", desde), sql.Named("hasta", hasta), sql.Named("actor", actor), sql.Named("accion", accion))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Item struct {
		IDLog       int            `json:"id_log"`
		IDUsuario   sql.NullInt32  `json:"id_usuario"`
		Email       sql.NullString `json:"actor_email"`
		Accion      string         `json:"accion"`
		Descripcion string         `json:"descripcion"`
		Entidad     string         `json:"entidad_afectada"`
		EntidadID   sql.NullInt32  `json:"id_entidad_afectada"`
		IP          sql.NullString `json:"ip"`
		Fecha       time.Time      `json:"fecha"`
	}
	var res []Item
	for rows.Next() {
		var it Item
		if err := rows.Scan(&it.IDLog, &it.IDUsuario, &it.Email, &it.Accion, &it.Descripcion, &it.Entidad, &it.EntidadID, &it.IP, &it.Fecha); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		res = append(res, it)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

// DashboardIngresosMensual devuelve series para graficos y CSV
func DashboardIngresosMensual(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	n := 6
	if v := q.Get("ultimo_n_meses"); v != "" {
		if vi, err := strconv.Atoi(v); err == nil && vi > 0 {
			n = vi
		}
	}

	// pagos confirmados por mes
	queryPagos := `
SELECT FORMAT(fecha_pago,'yyyy-MM') AS mes, ISNULL(SUM(monto),0) AS total
FROM Pagos
WHERE fecha_pago >= DATEADD(MONTH, -@n + 1, CAST(GETDATE() AS DATE)) AND estado = 'confirmado'
GROUP BY FORMAT(fecha_pago,'yyyy-MM')
ORDER BY mes
`

	rows, err := config.DB.Query(queryPagos, sql.Named("n", n))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	labels := []string{}
	ingresos := []float64{}
	for rows.Next() {
		var mes string
		var total float64
		if err := rows.Scan(&mes, &total); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		labels = append(labels, mes)
		ingresos = append(ingresos, total)
	}

	// reembolsos por mes
	queryReemb := `
SELECT FORMAT(ISNULL(fecha_resolucion, fecha_solicitud),'yyyy-MM') AS mes, ISNULL(SUM(monto_reembolso),0) AS total
FROM SolicitudesCancelacion
WHERE fecha_solicitud >= DATEADD(MONTH, -@n + 1, CAST(GETDATE() AS DATE))
GROUP BY FORMAT(ISNULL(fecha_resolucion, fecha_solicitud),'yyyy-MM')
ORDER BY mes
`
	rows2, err := config.DB.Query(queryReemb, sql.Named("n", n))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows2.Close()
	reembolsosMap := map[string]float64{}
	for rows2.Next() {
		var mes string
		var total float64
		if err := rows2.Scan(&mes, &total); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		reembolsosMap[mes] = total
	}

	// align arrays
	reembolsos := make([]float64, len(labels))
	neto := make([]float64, len(labels))
	for i, m := range labels {
		r := reembolsosMap[m]
		reembolsos[i] = r
		neto[i] = ingresos[i] - r
	}

	// if client requests CSV
	if r.URL.Query().Get("format") == "csv" {
		w.Header().Set("Content-Type", "text/csv")
		w.Header().Set("Content-Disposition", "attachment; filename=ingresos_mensual.csv")
		writer := csv.NewWriter(w)
		writer.Write([]string{"mes", "ingresos", "reembolsos", "neto"})
		for i, m := range labels {
			writer.Write([]string{m, strconv.FormatFloat(ingresos[i], 'f', 2, 64), strconv.FormatFloat(reembolsos[i], 'f', 2, 64), strconv.FormatFloat(neto[i], 'f', 2, 64)})
		}
		writer.Flush()
		return
	}

	resp := map[string]interface{}{
		"labels":     labels,
		"ingresos":   ingresos,
		"reembolsos": reembolsos,
		"neto":       neto,
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}
