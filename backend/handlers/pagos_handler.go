package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"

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
	rows, err := config.DB.QueryContext(r.Context(), "SELECT id_pago, id_inscripcion, monto, metodo_pago, estado, id_tarjeta, comprobante_url, referencia_transaccion, fecha_pago FROM Pagos ORDER BY fecha_pago DESC")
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
		if err := rows.Scan(&p.ID, &p.IDInscripcion, &p.Monto, &p.MetodoPago, &p.Estado, &tarjeta, &comp, &ref, &p.FechaPago); err != nil {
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
	// insertar
	var newID int
	err := config.DB.QueryRowContext(r.Context(), `INSERT INTO Pagos (id_inscripcion, monto, metodo_pago, estado, id_tarjeta, comprobante_url, referencia_transaccion, fecha_pago) OUTPUT INSERTED.id_pago VALUES (@p1,@p2,@p3,@p4,@p5,@p6,@p7,GETDATE())`, sql.Named("p1", req.IDInscripcion), sql.Named("p2", req.Monto), sql.Named("p3", req.MetodoPago), sql.Named("p4", "pendiente"), sql.Named("p5", req.IDTarjeta), sql.Named("p6", req.ComprobanteURL), sql.Named("p7", req.ReferenciaTransaccion)).Scan(&newID)
	if err != nil {
		http.Error(w, "Error al crear pago: "+err.Error(), http.StatusInternalServerError)
		return
	}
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
	res, err := config.DB.ExecContext(r.Context(), "UPDATE Pagos SET estado = @p1 WHERE id_pago = @p2", sql.Named("p1", body.Estado), sql.Named("p2", id))
	if err != nil {
		http.Error(w, "Error al actualizar pago: "+err.Error(), http.StatusInternalServerError)
		return
	}
	ra, _ := res.RowsAffected()
	if ra == 0 {
		http.Error(w, "Pago no encontrado", http.StatusNotFound)
		return
	}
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
	var newID int
	err := config.DB.QueryRowContext(r.Context(), `INSERT INTO SolicitudesCancelacion (id_inscripcion, motivo, monto_reembolso, estado, fecha_solicitud) OUTPUT INSERTED.id_solicitud VALUES (@p1,@p2,@p3,@p4,GETDATE())`, sql.Named("p1", req.IDInscripcion), sql.Named("p2", req.Motivo), sql.Named("p3", req.MontoReembolso), sql.Named("p4", "pendiente")).Scan(&newID)
	if err != nil {
		http.Error(w, "Error al crear solicitud de reembolso: "+err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{"message": "Solicitud creada", "id_solicitud": newID})
}

func GetReembolsos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Metodo no permitido", http.StatusMethodNotAllowed)
		return
	}
	rows, err := config.DB.QueryContext(r.Context(), "SELECT id_solicitud, id_inscripcion, motivo, monto_reembolso, estado, comprobante_reembolso_url, fecha_solicitud, fecha_resolucion FROM SolicitudesCancelacion ORDER BY fecha_solicitud DESC")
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
		if err := rows.Scan(&rmb.IDSolicitud, &rmb.IDInscripcion, &motivo, &monto, &rmb.Estado, &comp, &rmb.FechaSolicitud, &fechaRes); err != nil {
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
			SELECT u.correo_electronico, u.nombre_completo, e.titulo, s.monto_reembolso
			FROM SolicitudesCancelacion s
			JOIN Inscripciones i ON s.id_inscripcion = i.id_inscripcion
			JOIN Usuarios u ON i.id_usuario = u.id_usuario
			JOIN Eventos e ON i.id_evento = e.id_evento
			WHERE s.id_solicitud = @p1
		`
		var correo, nombre, titulo string
		var monto float64
		errEmail := config.DB.QueryRowContext(r.Context(), query, sql.Named("p1", id)).Scan(&correo, &nombre, &titulo, &monto)
		if errEmail == nil {
			linkPDF := "https://drive.google.com/file/d/comprobante-generico-reembolso/view"
			montoStr := fmt.Sprintf("Q. %.2f", monto)
			utils.EnviarCorreoReembolsoProcesado(correo, nombre, titulo, montoStr, linkPDF)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Reembolso actualizado"})
}
