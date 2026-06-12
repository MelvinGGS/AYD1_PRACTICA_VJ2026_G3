import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import Swal from "sweetalert2";

import "../../../estilos/DetalleEvento.css";
import "../../../estilos/MisEventos.css";

function MisEventos() {
    const [misEventos, setMisEventos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const [mostrarConfirmacionCancelacion, setMostrarConfirmacionCancelacion] = useState(false);
    const [eventoACancelar, setEventoACancelar] = useState(null);
    const [motivoCancelacion, setMotivoCancelacion] = useState("");

    useEffect(() => {
        cargarInscripciones();
    }, []);

    const cargarInscripciones = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No hay sesión activa");

            const res = await fetch("http://localhost:3001/api/inscripciones", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error al obtener inscripciones");
            
            const data = await res.json();
            setMisEventos(data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    };

    const handleCancelarInscripcion = (inscripcion) => {
        setEventoACancelar(inscripcion);
        setMotivoCancelacion("");
        setMostrarConfirmacionCancelacion(true);
    };

    const confirmarCancelacion = async () => {
        if (!eventoACancelar || !motivoCancelacion.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Por favor ingresa un motivo de cancelación.',
                confirmButtonColor: 'var(--color-primario)'
            });
            return;
        }

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:3001/api/reembolsos", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json", 
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    id_inscripcion: eventoACancelar.id_inscripcion,
                    motivo: motivoCancelacion
                })
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Error al procesar la cancelación");
            }

            setMostrarConfirmacionCancelacion(false);
            setEventoACancelar(null);
            setMotivoCancelacion("");
            
            Swal.fire({
                icon: 'success',
                title: 'Cancelación Procesada',
                text: 'Tu solicitud de cancelación ha sido procesada con éxito.',
                confirmButtonColor: 'var(--color-primario)'
            });

            cargarInscripciones(); // Recargar datos
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error al cancelar',
                text: err.message,
                confirmButtonColor: 'var(--color-primario)'
            });
        }
    };

    return (
        <UsuarioLayout titulo="Mis Eventos">

            {cargando ? (
                <div style={{textAlign: "center", padding: "40px"}}>Cargando inscripciones...</div>
            ) : error ? (
                <div style={{color: "red", textAlign: "center", padding: "40px"}}>{error}</div>
            ) : misEventos.length === 0 ? (
                <div className="detalle-evento-vacio">
                    <h3>Mis Eventos</h3>
                    <p>
                        Aquí aparecerán los eventos en los que te hayas inscrito.
                        Después de confirmar un pago, podrás consultar el estado de
                        tu inscripción.
                    </p>
                    <Link to="/eventos" className="btn btn-detalle-primario">
                        Explorar eventos
                    </Link>
                </div>
            ) : (
                <div className="mis-eventos-contenedor">
                    <div className="mis-eventos-encabezado">
                        <div>
                            <h3>Mis Eventos</h3>
                            <p>Consulta tus inscripciones confirmadas o pendientes.</p>
                        </div>
                        <Link to="/eventos" className="btn btn-detalle-secundario">
                            Explorar más
                        </Link>
                    </div>

                    <div className="mis-eventos-grid">
                        {misEventos.map((evento) => {
                            // Solo se puede cancelar si el evento no ha pasado (simplificado)
                            // o si la inscripción no está ya rechazada.
                            const puedeCancelar = evento.estado !== "rechazada" && evento.estado !== "cancelada";

                            return (
                                <div className="mis-evento-card shadow-sm" key={evento.id_inscripcion}>
                                    <img src={evento.imagen_evento || "https://via.placeholder.com/400x200?text=Evento"} alt={evento.nombre_evento} />
                                    <div className="mis-evento-cuerpo">
                                        <div className="mis-evento-superior">
                                            <span className="mis-evento-categoria">
                                                {evento.categoria}
                                            </span>
                                            <span className={
                                                    evento.estado === "confirmada"
                                                        ? "mis-evento-estado confirmado"
                                                        : "mis-evento-estado pendiente"
                                                }
                                            >
                                                {evento.estado}
                                            </span>
                                        </div>

                                        <h5>{evento.nombre_evento}</h5>

                                        <div className="mis-evento-info">
                                            <span>{evento.fecha_inicio}</span>
                                            <span>{evento.modalidad}</span>
                                            <span>{evento.ticket_tipo || "General"}</span>
                                        </div>

                                        <div className="mis-evento-total">
                                            <span>Monto</span>
                                            <strong>Q. {evento.monto ? evento.monto.toFixed(2) : "0.00"}</strong>
                                        </div>

                                        <div style={{ marginTop: "10px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                            {puedeCancelar ? (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm"
                                                    style={{
                                                        backgroundColor: "var(--color-primario)",
                                                        color: "var(--color-blanco)",
                                                        border: "none",
                                                        borderRadius: "var(--radio)",
                                                        padding: "6px 12px",
                                                        fontSize: "0.85rem",
                                                        cursor: "pointer",
                                                        flex: 1
                                                    }}
                                                    onClick={() => handleCancelarInscripcion(evento)}
                                                >
                                                    Solicitar Cancelación
                                                </button>
                                            ) : (
                                                <div style={{
                                                    backgroundColor: "var(--color-fondo)",
                                                    color: "var(--color-secundario)",
                                                    padding: "6px 12px",
                                                    borderRadius: "var(--radio)",
                                                    fontSize: "0.85rem",
                                                    textAlign: "center",
                                                    flex: 1
                                                }}>
                                                    Cancelación no disponible
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {mostrarConfirmacionCancelacion && eventoACancelar && (
                <div className="modal-flotante-fondo">
                    <div className="modal-flotante-card shadow">
                        <span className="modal-flotante-etiqueta">Cancelar inscripción</span>
                        <h4>¿Estás seguro?</h4>
                        <p style={{ marginBottom: "15px", color: "#555" }}>
                            ¿Deseas solicitar el reembolso o cancelación para <strong>{eventoACancelar.nombre_evento}</strong>?
                        </p>
                        
                        <div style={{ marginBottom: "15px" }}>
                            <label style={{display: "block", marginBottom: "5px", fontSize: "0.9rem", fontWeight: "bold"}}>Motivo de Cancelación:</label>
                            <textarea 
                                style={{width: "100%", padding: "8px", borderRadius: "var(--radio)", border: "1px solid var(--color-secundario)"}}
                                rows="3"
                                value={motivoCancelacion}
                                onChange={(e) => setMotivoCancelacion(e.target.value)}
                                placeholder="Explica brevemente el motivo de la cancelación..."
                            />
                        </div>

                        <div className="modal-flotante-acciones">
                            <button
                                type="button"
                                className="btn btn-detalle-secundario"
                                onClick={() => {
                                    setMostrarConfirmacionCancelacion(false);
                                    setEventoACancelar(null);
                                    setMotivoCancelacion("");
                                }}
                            >
                                Mantener inscripción
                            </button>
                            <button
                                type="button"
                                className="btn"
                                style={{
                                    backgroundColor: "var(--color-primario)",
                                    color: "var(--color-blanco)",
                                    border: "none",
                                    borderRadius: "var(--radio)",
                                    padding: "8px 16px",
                                    cursor: "pointer"
                                }}
                                onClick={confirmarCancelacion}
                            >
                                Enviar Solicitud
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </UsuarioLayout>
    );
}

export default MisEventos;
