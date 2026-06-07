import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import { obtenerEventoPorId, puedeInscribirse, puedeCancelarInscripcion, existeTraslape } from "../../../datos/eventos";
import "../../../estilos/DetalleEvento.css";

function DetalleEvento() {

    const { id } = useParams();
    const navigate = useNavigate();
    const evento = obtenerEventoPorId(id);
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
    const [codigoInvitacion, setCodigoInvitacion] = useState("");
    const [sesionesSeleccionadas, setSesionesSeleccionadas] = useState([]);
    const [ticketSeleccionado, setTicketSeleccionado] = useState(evento?.ticketTipos?.[0]?.id || "");
    const [errorMensaje, setErrorMensaje] = useState("");

    const ticketTipos = evento?.ticketTipos || [];
    const ticketActual = ticketTipos.find((ticket) => ticket.id === ticketSeleccionado) || ticketTipos[0] || { nombre: "General", precio: evento?.monto || 0 };
    const puedeInscribir = puedeInscribirse(evento);

    const manejarSeleccionSesion = (sesion) => {
        if (ticketActual.id === "sesion" && !sesionesSeleccionadas.find(s => s.id === sesion.id) && sesionesSeleccionadas.length >= 1) {
            setErrorMensaje("Con Sesión individual solo puedes seleccionar una sesión.");
            return;
        }

        if (sesionesSeleccionadas.find(s => s.id === sesion.id)) {
            setSesionesSeleccionadas(sesionesSeleccionadas.filter(s => s.id !== sesion.id));
        } else {
            if (existeTraslape(sesionesSeleccionadas, sesion)) {
                setErrorMensaje("Esta sesión se traslapa con otra que ya has seleccionado");
                return;
            }
            setSesionesSeleccionadas([...sesionesSeleccionadas, sesion]);
        }
        setErrorMensaje("");
    };

    const validarCodigoInvitacion = (codigo) => {
        return evento.codigosInvitacion.includes(codigo);
    };

    if (!evento) {
        return (
            <UsuarioLayout titulo="Detalle del Evento">
                <div className="detalle-evento-vacio">
                    <h3>Evento no encontrado</h3>
                    <p>El evento que intentas ver ya no está disponible.</p>
                    <Link to="/eventos" className="btn btn-detalle-secundario">
                        Volver a eventos
                    </Link>
                </div>
            </UsuarioLayout>
        );
    }

    const obtenerColorEstado = (estado) => {
        const colores = {
            "Publicado": "#28a745",
            "Borrador": "#ffc107",
            "Cancelado": "#dc3545",
            "Finalizado": "#6c757d"
        };
        return colores[estado] || "#6c757d";
    };

    return (
        <UsuarioLayout titulo="Detalle del Evento">
            <div className="detalle-evento-contenedor">
                <div className="detalle-evento-card shadow-sm">
                    <img
                        src={evento.imagen}
                        alt={evento.nombre}
                        className="detalle-evento-imagen"
                    />

                    <div className="detalle-evento-cuerpo">
                        <div className="detalle-evento-encabezado">
                            <div>
                                <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
                                    <span className="detalle-evento-categoria">
                                        {evento.categoria}
                                    </span>
                                    <span style={{
                                        backgroundColor: obtenerColorEstado(evento.estado),
                                        color: "white",
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontSize: "0.85rem",
                                        fontWeight: "bold"
                                    }}>
                                        {evento.estado}
                                    </span>
                                </div>
                                <h2>{evento.nombre}</h2>
                                <p>{evento.descripcion}</p>
                            </div>
                            <div className="detalle-evento-precio">
                                Q. {ticketActual.precio.toFixed(2)}
                            </div>
                        </div>

                        <div className="detalle-evento-entrada" style={{ marginTop: "20px" }}>
                            <h5>Elige tu tipo de entrada</h5>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginTop: "12px" }}>
                                {ticketTipos.map((ticket) => (
                                    <button
                                        key={ticket.id}
                                        type="button"
                                        className={ticketSeleccionado === ticket.id ? "btn btn-detalle-primario" : "btn btn-detalle-secundario"}
                                        style={{
                                            textAlign: "left",
                                            padding: "16px",
                                            width: "100%",
                                            borderRadius: "var(--radio)",
                                            border: ticketSeleccionado === ticket.id ? "1px solid var(--color-primario)" : "1px solid var(--color-secundario)",
                                            backgroundColor: ticketSeleccionado === ticket.id ? "var(--color-blanco)" : "transparent",
                                            color: "var(--color-primario)"
                                        }}
                                        onClick={() => {
                                            setTicketSeleccionado(ticket.id);
                                            setErrorMensaje("");
                                        }}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <strong>{ticket.nombre}</strong>
                                            <span>Q. {ticket.precio.toFixed(2)}</span>
                                        </div>
                                        <p style={{ margin: "8px 0 0 0", fontSize: "0.85rem", color: "var(--color-secundario)" }}>
                                            {ticket.descripcion}
                                        </p>
                                        <p style={{ margin: "6px 0 0 0", fontSize: "0.8rem", color: "var(--color-secundario)" }}>
                                            {ticket.disponibilidad}
                                        </p>
                                    </button>
                                ))}
                            </div>
                            {ticketActual.id === "sesion" && (
                                <p style={{ marginTop: "12px", color: "var(--color-primario)", fontSize: "0.9rem" }}>
                                    Para Sesión individual debes seleccionar una única sesión. El precio aplica por sesión.
                                </p>
                            )}
                        </div>

                        <div className="detalle-evento-datos">
                            <div>
                                <strong>Modalidad</strong>
                                <span>{evento.modalidad}</span>
                            </div>
                            <div>
                                <strong>Categoría</strong>
                                <span>{evento.categoria}</span>
                            </div>
                            <div>
                                <strong>Fecha inicio</strong>
                                <span>{evento.fechaInicio}</span>
                            </div>
                            <div>
                                <strong>Fecha fin</strong>
                                <span>{evento.fechaFin}</span>
                            </div>
                            <div>
                                <strong>Capacidad máxima</strong>
                                <span>{evento.capacidadMaxima} participantes</span>
                            </div>
                            <div>
                                <strong>Tipo de inscripción</strong>
                                <span>{evento.modalidadInscripcion}</span>
                            </div>
                            <div className="detalle-evento-dato-amplio">
                                <strong>{evento.modalidad === "Virtual" ? "Enlace de transmisión" : "Ubicación física"}</strong>
                                <span>
                                    {evento.enlace ? (
                                        <a href={evento.enlace} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primario)" }}>
                                            {evento.enlace}
                                        </a>
                                    ) : (
                                        evento.ubicacion
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="detalle-evento-sesiones">
                            <h5>Sesiones del evento ({evento.sesiones.length})</h5>
                            <div style={{ marginTop: "15px" }}>
                                {evento.sesiones.map((sesion) => (
                                    <div key={sesion.id} style={{
                                        border: "1px solid var(--color-secundario)",
                                        borderRadius: "var(--radio)",
                                        padding: "12px",
                                        marginBottom: "10px",
                                        backgroundColor: sesionesSeleccionadas.find(s => s.id === sesion.id) ? "var(--color-fondo)" : "var(--color-blanco)"
                                    }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "8px" }}>
                                            <div style={{ flex: 1 }}>
                                                <h6 style={{ margin: "0 0 5px 0", color: "#333" }}>{sesion.titulo}</h6>
                                                <p style={{ margin: "0", fontSize: "0.9rem", color: "#666" }}>
                                                    <strong>Ponente:</strong> {sesion.ponente}
                                                </p>
                                            </div>
                                            {evento.estado === "Publicado" && puedeInscribir && (
                                                <input
                                                    type="checkbox"
                                                    checked={sesionesSeleccionadas.find(s => s.id === sesion.id) ? true : false}
                                                    onChange={() => manejarSeleccionSesion(sesion)}
                                                    style={{ marginTop: "5px", marginLeft: "10px", cursor: "pointer" }}
                                                />
                                            )}
                                        </div>
                                        <div style={{ fontSize: "0.85rem", color: "var(--color-secundario)", marginBottom: "8px" }}>
                                            <p style={{ margin: "3px 0" }}>
                                                <strong>Fecha:</strong> {sesion.fechaInicio} | <strong>Hora:</strong> {sesion.horaInicio} - {sesion.horaFin}
                                            </p>
                                            <p style={{ margin: "3px 0" }}>
                                                <strong>{evento.modalidad === "Virtual" || evento.modalidad === "Híbrida" ? "Enlace" : "Sala"}:</strong> {sesion.sala}
                                            </p>
                                            <p style={{ margin: "3px 0" }}>
                                                <strong>Cupo:</strong> {sesion.cupoMaximo} participantes
                                            </p>
                                            {sesion.materiales && sesion.materiales.length > 0 && (
                                                <div style={{ marginTop: "8px" }}>
                                                    <strong>Materiales:</strong>
                                                    <ul style={{ margin: "5px 0", paddingLeft: "20px" }}>
                                                        {sesion.materiales.map((mat, idx) => (
                                                            <li key={idx}>
                                                                <a href={mat.url} style={{ color: "var(--color-primario)", textDecoration: "none" }}>
                                                                    {mat.nombre}
                                                                </a>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {errorMensaje && (
                            <div style={{
                                backgroundColor: "var(--color-fondo)",
                                color: "var(--color-primario)",
                                padding: "12px",
                                borderRadius: "var(--radio)",
                                marginTop: "10px",
                                border: "1px solid var(--color-secundario)"
                            }}>
                                {errorMensaje}
                            </div>
                        )}

                        <div style={{
                            backgroundColor: "var(--color-blanco)",
                            border: "1px solid var(--color-secundario)",
                            borderRadius: "var(--radio)",
                            padding: "12px",
                            marginTop: "15px",
                            marginBottom: "15px",
                            color: "var(--color-primario)"
                        }}>
                            <strong style={{ display: "block", marginBottom: "8px" }}>Información sobre inscripciones</strong>
                            <ul style={{ margin: "0", paddingLeft: "20px", fontSize: "0.9rem" }}>
                                <li style={{ marginBottom: "6px" }}>
                                    <strong>Plazo de inscripción:</strong> Puedes inscribirte hasta 24 horas antes del inicio del evento.
                                </li>
                                <li style={{ marginBottom: "6px" }}>
                                    <strong>Cancelación:</strong> Puedes cancelar tu inscripción hasta 48 horas antes del evento.
                                </li>
                                <li style={{ marginBottom: "6px" }}>
                                    <strong>Cupo:</strong> La capacidad máxima del evento es de {evento.capacidadMaxima} participantes.
                                </li>
                                {evento.modalidadInscripcion === "Con aprobación" && (
                                    <li style={{ marginBottom: "6px" }}>
                                        <strong>Aprobación:</strong> Tu solicitud será revisada por el administrador y recibirás un correo con la respuesta.
                                    </li>
                                )}
                                {evento.modalidadInscripcion === "Por invitación" && (
                                    <li style={{ marginBottom: "6px" }}>
                                        <strong>Código requerido:</strong> Necesitas un código de invitación válido para completar el registro.
                                    </li>
                                )}
                            </ul>
                        </div>

                        <div className="detalle-evento-acciones">
                            <Link to="/eventos" className="btn btn-detalle-secundario">
                                Volver
                            </Link>
                            {!puedeInscribir && evento.estado === "Publicado" && (
                                <div style={{
                                    backgroundColor: "var(--color-fondo)",
                                    color: "var(--color-primario)",
                                    padding: "10px",
                                    borderRadius: "var(--radio)",
                                    border: "1px solid var(--color-secundario)",
                                    flex: 1,
                                    marginLeft: "10px",
                                    textAlign: "center",
                                    fontSize: "0.9rem"
                                }}>
                                    Las inscripciones cerraron 24 horas antes del evento
                                </div>
                            )}
                            {evento.estado !== "Publicado" && (
                                <div style={{
                                    backgroundColor: "var(--color-fondo)",
                                    color: "var(--color-primario)",
                                    padding: "10px",
                                    borderRadius: "var(--radio)",
                                    border: "1px solid var(--color-secundario)",
                                    flex: 1,
                                    marginLeft: "10px",
                                    textAlign: "center",
                                    fontSize: "0.9rem"
                                }}>
                                    Este evento no está disponible para inscripciones
                                </div>
                            )}
                            <button
                                type="button"
                                className="btn btn-detalle-primario"
                                onClick={() => setMostrarConfirmacion(true)}
                                disabled={!puedeInscribir || evento.estado !== "Publicado" || (ticketActual.id === "sesion" && sesionesSeleccionadas.length !== 1)}
                                style={{ opacity: (!puedeInscribir || evento.estado !== "Publicado" || (ticketActual.id === "sesion" && sesionesSeleccionadas.length !== 1)) ? 0.5 : 1, cursor: (!puedeInscribir || evento.estado !== "Publicado" || (ticketActual.id === "sesion" && sesionesSeleccionadas.length !== 1)) ? "not-allowed" : "pointer" }}
                            >
                                {!puedeInscribir ? "Inscripciones cerradas" : evento.estado !== "Publicado" ? "No disponible" : "Inscribirme"}
                            </button>
                        </div>
                        {ticketActual.id === "sesion" && sesionesSeleccionadas.length !== 1 && (
                            <div style={{
                                marginTop: "10px",
                                color: "var(--color-secundario)",
                                fontSize: "0.9rem"
                            }}>
                                Selecciona una única sesión para continuar con la inscripción individual.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {mostrarConfirmacion && (
                <div className="modal-flotante-fondo">
                    <div className="modal-flotante-card shadow">
                        <span className="modal-flotante-etiqueta">Confirmar inscripción</span>
                        
                        <h4>Inscripción a {evento.nombre}</h4>

                        <div style={{
                            backgroundColor: "var(--color-fondo)",
                            border: "1px solid var(--color-secundario)",
                            borderRadius: "var(--radio)",
                            padding: "10px",
                            marginBottom: "15px",
                            fontSize: "0.9rem",
                            color: "var(--color-primario)"
                        }}>
                            <strong>Modalidad de inscripción:</strong> <span style={{ color: "var(--color-primario)", fontWeight: "bold" }}>{evento.modalidadInscripcion}</span>
                            <p style={{ margin: "5px 0 0 0", fontSize: "0.85rem", color: "var(--color-secundario)" }}>
                                {evento.modalidadInscripcion === "Abierta"
                                    ? "Puedes registrarte directamente a este evento publicado mientras haya cupo disponible. La inscripción puede realizarse hasta 24 horas antes del inicio. Puedes inscribirte a sesiones individuales dentro del evento, respetando los cupos por sesión."
                                    : evento.modalidadInscripcion === "Con aprobación"
                                    ? "Debes enviar una solicitud que el administrador aprobará o rechazará. Recibirás una notificación por correo electrónico con el resultado. Este tipo aplica a eventos con cupo limitado o de acceso restringido. La solicitud quedará pendiente hasta que el administrador responda."
                                    : "El administrador genera y envía códigos de invitación personalizados por correo electrónico. Solo los usuarios con código válido pueden completar su registro al evento."}
                            </p>
                        </div>

                        {evento.modalidadInscripcion === "Por invitación" && (
                            <div style={{ marginBottom: "15px" }}>
                                <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                                    Código de invitación *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ingresa tu código de invitación"
                                    value={codigoInvitacion}
                                    onChange={(e) => {
                                        setCodigoInvitacion(e.target.value);
                                        setErrorMensaje("");
                                    }}
                                    style={{
                                        width: "100%",
                                        padding: "8px",
                                        borderRadius: "var(--radio)",
                                        border: "1px solid var(--color-secundario)",
                                        fontFamily: "inherit",
                                        boxSizing: "border-box",
                                        color: "var(--color-primario)"
                                    }}
                                />
                            </div>
                        )}

                        {sesionesSeleccionadas.length > 0 && (
                            <div style={{
                                backgroundColor: "var(--color-fondo)",
                                padding: "10px",
                                borderRadius: "var(--radio)",
                                marginBottom: "10px",
                                color: "var(--color-primario)"
                            }}>
                                <strong>Sesiones seleccionadas: {sesionesSeleccionadas.length}</strong>
                                <ul style={{ margin: "8px 0 0 0", paddingLeft: "20px", fontSize: "0.9rem" }}>
                                    {sesionesSeleccionadas.map(s => (
                                        <li key={s.id}>{s.titulo} ({s.horaInicio} - {s.horaFin})</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {errorMensaje && (
                            <div style={{
                                backgroundColor: "var(--color-fondo)",
                                color: "var(--color-primario)",
                                padding: "10px",
                                borderRadius: "var(--radio)",
                                marginBottom: "10px",
                                border: "1px solid var(--color-secundario)",
                                fontSize: "0.9rem"
                            }}>
                                {errorMensaje}
                            </div>
                        )}

                        <div className="modal-flotante-resumen">
                            <strong>Entrada seleccionada</strong>
                            <span>{ticketActual.nombre}</span>
                        </div>
                        <div className="modal-flotante-resumen">
                            <strong>Total a pagar</strong>
                            <span>Q. {ticketActual.precio.toFixed(2)}</span>
                        </div>

                        <div className="modal-flotante-acciones">
                            <button
                                type="button"
                                className="btn btn-detalle-secundario"
                                onClick={() => {
                                    setMostrarConfirmacion(false);
                                    setCodigoInvitacion("");
                                    setErrorMensaje("");
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn btn-detalle-primario"
                                onClick={() => {
                                    if (evento.modalidadInscripcion === "Por invitación" && !validarCodigoInvitacion(codigoInvitacion)) {
                                        setErrorMensaje("Código de invitación inválido");
                                        return;
                                    }
                                    navigate(`/pago-evento/${evento.id}?ticket=${ticketActual.id}`);
                                }}
                            >
                                Continuar al pago
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </UsuarioLayout>
    );
}

export default DetalleEvento;
