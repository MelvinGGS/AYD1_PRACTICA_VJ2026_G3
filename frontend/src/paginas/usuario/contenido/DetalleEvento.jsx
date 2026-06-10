import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import "../../../estilos/DetalleEvento.css";

function DetalleEvento() {

    const { id } = useParams();
    const navigate = useNavigate();
    
    const [evento, setEvento] = useState(null);

    useEffect(() => {
        Promise.all([
            fetch("http://localhost:3001/api/eventos?id=" + id).then(r => r.json()),
            fetch("http://localhost:3001/api/sesiones?id_evento=" + id).then(r => {
                if (!r.ok) return [];
                return r.json().catch(() => []);
            }),
            fetch("http://localhost:3001/api/ponentes", {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            }).then(r => {
                if (!r.ok) return [];
                return r.json().catch(() => []);
            })
        ])
        .then(([data, sesionesData, ponentesData]) => {
            const arrSesiones = Array.isArray(sesionesData) ? sesionesData : (sesionesData?.results || []);
            const arrPonentes = Array.isArray(ponentesData) ? ponentesData : (ponentesData?.results || []);
            
            const arrSesionesMapped = arrSesiones.map(s => {
                const idPonente = s.id_ponente !== undefined ? s.id_ponente : s.IDPonente;
                const pon = arrPonentes.find(p => Number(p.id_ponente || p.ID || p.id) === Number(idPonente));
                const ponNombre = pon ? (pon.nombre_completo || pon.NombreCompleto) : `Ponente #${idPonente}`;
                
                const fInicio = s.fecha_hora_inicio || s.FechaHoraInicio || "";
                const fFin = s.fecha_hora_fin || s.FechaHoraFin || "";
                
                // Formatear fechaHoraInicio (ej: "2026-06-22T08:30:00Z" o similar)
                const partsInicio = fInicio ? fInicio.split(/T| /) : [];
                const partsFin = fFin ? fFin.split(/T| /) : [];
                
                const fechaStr = partsInicio[0] || "";
                const horaIniStr = partsInicio[1] ? partsInicio[1].substring(0, 5) : "";
                const horaFinStr = partsFin[1] ? partsFin[1].substring(0, 5) : "";
                
                return {
                    id: s.id_sesion || s.IDSesion,
                    id_sesion: s.id_sesion || s.IDSesion,
                    titulo: s.titulo || s.Titulo,
                    ponente: ponNombre,
                    fechaInicio: fechaStr,
                    horaInicio: horaIniStr,
                    horaFin: horaFinStr,
                    sala: s.sala || s.Sala,
                    cupoMaximo: s.cupo_maximo !== undefined ? s.cupo_maximo : s.CupoMaximo,
                    materiales: (s.materiales_url || s.MaterialesURL) ? [{ url: s.materiales_url || s.MaterialesURL }] : []
                };
            });

            setEvento({
                ...data,
                id: data.id_evento,
                imagen: data.imagen_banner_url || "https://via.placeholder.com/400x200",
                fechaInicio: data.fecha_inicio ? data.fecha_inicio.substring(0,10) : "",
                fechaFin: data.fecha_fin ? data.fecha_fin.substring(0,10) : "",
                modalidadInscripcion: (data.tipo_inscripcion || "").toLowerCase().includes("invit")
                    ? "por_invitacion"
                    : (data.tipo_inscripcion || "").toLowerCase().includes("aprob")
                    ? "con_aprobacion"
                    : "abierta",
                codigosInvitacion: [],
                monto: data.es_gratuito ? 0 : (data.tarifas && data.tarifas.length > 0 ? data.tarifas[0].precio : 0),
                sesiones: arrSesionesMapped,
                ticketTipos: data.tarifas && data.tarifas.length > 0 
                    ? data.tarifas 
                    : [ { id: "general", nombre: "General", precio: data.es_gratuito ? 0 : (data.precio_base || 0), descripcion: data.es_gratuito ? "Entrada gratuita" : "Entrada general" } ],
                estado: data.estado ? data.estado.charAt(0).toUpperCase() + data.estado.slice(1) : "Publicado",
                esGratuito: data.es_gratuito
            });
        })
        .catch(console.error);
    }, [id]);

    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
    const [codigoInvitacion, setCodigoInvitacion] = useState("");
    const [sesionesSeleccionadas, setSesionesSeleccionadas] = useState([]);
    const [ticketSeleccionado, setTicketSeleccionado] = useState("general");
    const [errorMensaje, setErrorMensaje] = useState("");

    const ticketTipos = evento?.ticketTipos || [];
    const ticketActual = ticketTipos.find((ticket) => ticket.id === ticketSeleccionado) || ticketTipos[0] || { nombre: "General", precio: 0 };
    const puedeInscribir = true; // temporal para permitir inscripcion siempre

    const modIns = (evento?.modalidadInscripcion || "").toLowerCase();
    const esPorInvitacion = modIns === "por_invitacion";
    const esConAprobacion = modIns === "con_aprobacion";
    const esAbierta = modIns === "abierta";

    const manejarSeleccionSesion = (sesion) => {
        if (ticketActual.id === "sesion" && !sesionesSeleccionadas.find(s => s.id === sesion.id) && sesionesSeleccionadas.length >= 1) {
            setErrorMensaje("Con Sesión individual solo puedes seleccionar una sesión.");
            return;
        }

        if (sesionesSeleccionadas.find(s => s.id === sesion.id)) {
            setSesionesSeleccionadas(sesionesSeleccionadas.filter(s => s.id !== sesion.id));
        } else {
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
                                {evento.esGratuito ? "Gratis" : (ticketActual.precio > 0 ? `Q. ${ticketActual.precio.toFixed(2)}` : "De pago")}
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
                                            <span>{evento.esGratuito ? "Gratis" : (ticket.precio > 0 ? `Q. ${ticket.precio.toFixed(2)}` : "De pago")}</span>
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
                                <span>{esPorInvitacion ? "Por invitación" : esConAprobacion ? "Con aprobación" : "Abierta"}</span>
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
                                {evento.sesiones.map((sesion, index) => (
                                    <div key={sesion.id || sesion.id_sesion || index} style={{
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
                                {esConAprobacion && (
                                    <li style={{ marginBottom: "6px" }}>
                                        <strong>Aprobación:</strong> Tu solicitud será revisada por el administrador y recibirás un correo con la respuesta.
                                    </li>
                                )}
                                {esPorInvitacion && (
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
                            <strong>Modalidad de inscripción:</strong> <span style={{ color: "var(--color-primario)", fontWeight: "bold" }}>{esPorInvitacion ? "Por invitación" : esConAprobacion ? "Con aprobación" : "Abierta"}</span>
                            <p style={{ margin: "5px 0 0 0", fontSize: "0.85rem", color: "var(--color-secundario)" }}>
                                {!esPorInvitacion && !esConAprobacion
                                    ? "Puedes registrarte directamente a este evento publicado mientras haya cupo disponible. La inscripción puede realizarse hasta 24 horas antes del inicio. Puedes inscribirte a sesiones individuales dentro del evento, respetando los cupos por sesión."
                                    : esConAprobacion
                                    ? "Debes enviar una solicitud que el administrador aprobará o rechazará. Recibirás una notificación por correo electrónico con el resultado. Este tipo aplica a eventos con cupo limitado o de acceso restringido. La solicitud quedará pendiente hasta que el administrador responda."
                                    : "El administrador genera y envía códigos de invitación personalizados por correo electrónico. Solo los usuarios con código válido pueden completar su registro al evento."}
                            </p>
                        </div>

                        {esPorInvitacion && (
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
                                    {sesionesSeleccionadas.map((s, index) => (
                                        <li key={s.id || s.id_sesion || index}>{s.titulo} ({s.horaInicio} - {s.horaFin})</li>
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
                            <span>{evento.esGratuito ? "Gratis" : (ticketActual.precio > 0 ? `Q. ${ticketActual.precio.toFixed(2)}` : "Pendiente")}</span>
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
                                    if (esPorInvitacion && !codigoInvitacion.trim()) {
                                        setErrorMensaje("Debes ingresar un código de invitación");
                                        return;
                                    }
                                    const codeParam = codigoInvitacion ? `&code=${codigoInvitacion}` : "";
                                    const sessionsParam = sesionesSeleccionadas.length > 0 ? `&sessions=${sesionesSeleccionadas.map(s => s.id).join(",")}` : "";
                                    navigate(`/pago-evento/${evento.id}?ticket=${ticketActual.id || ticketActual.id_tarifa}${codeParam}${sessionsParam}`);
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
