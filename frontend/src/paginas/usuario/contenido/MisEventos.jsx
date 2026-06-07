import { useState } from "react";
import { Link } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import { obtenerEventoPorId, puedeCancelarInscripcion } from "../../../datos/eventos";
import "../../../estilos/DetalleEvento.css";
import "../../../estilos/MisEventos.css";

function MisEventos() {

    const misEventos = JSON.parse(
        localStorage.getItem("misEventos") || "[]"
    );

    const [mostrarConfirmacionCancelacion, setMostrarConfirmacionCancelacion] = useState(false);
    const [eventoACancelar, setEventoACancelar] = useState(null);

    const handleCancelarInscripcion = (eventoGuardado) => {
        setEventoACancelar(eventoGuardado);
        setMostrarConfirmacionCancelacion(true);
    };

    const confirmarCancelacion = () => {
        if (eventoACancelar) {
            const nuevosEventos = misEventos.filter(e => e.id !== eventoACancelar.id);
            localStorage.setItem("misEventos", JSON.stringify(nuevosEventos));
            setMostrarConfirmacionCancelacion(false);
            setEventoACancelar(null);
            window.location.reload();
        }
    };

    return (
        <UsuarioLayout titulo="Mis Eventos">

            {misEventos.length === 0 ? (

                <div className="detalle-evento-vacio">

                    <h3>Mis Eventos</h3>

                    <p>
                        Aquí aparecerán los eventos en los que te hayas inscrito.
                        Después de confirmar un pago, podrás consultar el estado de
                        tu inscripción.
                    </p>

                    <Link
                        to="/eventos"
                        className="btn btn-detalle-primario"
                    >
                        Explorar eventos
                    </Link>

                </div>

            ) : (

                <div className="mis-eventos-contenedor">

                    <div className="mis-eventos-encabezado">

                        <div>
                            <h3>Mis Eventos</h3>
                            <p>
                                Consulta tus inscripciones confirmadas o pendientes.
                            </p>
                        </div>

                        <Link
                            to="/eventos"
                            className="btn btn-detalle-secundario"
                        >
                            Explorar más
                        </Link>

                    </div>

                    <div className="mis-eventos-grid">

                        {misEventos.map((evento) => {
                            const eventoCompleto = obtenerEventoPorId(evento.id);
                            const puedeCancelar = eventoCompleto ? puedeCancelarInscripcion(eventoCompleto) : false;

                            return (
                                <div
                                    className="mis-evento-card shadow-sm"
                                    key={evento.id}
                                >

                                    <img
                                        src={evento.imagen}
                                        alt={evento.nombre}
                                    />

                                    <div className="mis-evento-cuerpo">

                                        <div className="mis-evento-superior">
                                            <span className="mis-evento-categoria">
                                                {evento.categoria}
                                            </span>

                                            <span
                                                className={
                                                    evento.estado === "Confirmada"
                                                        ? "mis-evento-estado confirmado"
                                                        : "mis-evento-estado pendiente"
                                                }
                                            >
                                                {evento.estado}
                                            </span>
                                        </div>

                                        <h5>{evento.nombre}</h5>

                                        <div className="mis-evento-info">
                                            <span>{evento.fechaInicio}</span>
                                            <span>{evento.modalidad}</span>
                                            <span>{evento.ticketTipo || "General"}</span>
                                        </div>

                                        <div className="mis-evento-total">
                                            <span>Total pagado</span>
                                            <strong>Q. {evento.monto.toFixed(2)}</strong>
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
                                                    Cancelar inscripción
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
                            ¿Deseas cancelar tu inscripción a <strong>{eventoACancelar.nombre}</strong>?
                        </p>

                        <div style={{
                            backgroundColor: "var(--color-fondo)",
                            border: "1px solid var(--color-secundario)",
                            borderRadius: "var(--radio)",
                            padding: "10px",
                            marginBottom: "15px",
                            fontSize: "0.9rem",
                            color: "var(--color-primario)"
                        }}>
                            Esta acción no se puede deshacer. Deberás registrarte nuevamente si deseas volver a asistir.
                        </div>

                        <div className="modal-flotante-resumen">
                            <strong>Evento</strong>
                            <span>{eventoACancelar.nombre}</span>
                        </div>

                        <div className="modal-flotante-acciones">
                            <button
                                type="button"
                                className="btn btn-detalle-secundario"
                                onClick={() => {
                                    setMostrarConfirmacionCancelacion(false);
                                    setEventoACancelar(null);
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
                                Cancelar inscripción
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </UsuarioLayout>
    );
}

export default MisEventos;
