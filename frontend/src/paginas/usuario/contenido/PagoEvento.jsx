import { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import Swal from "sweetalert2";

import "../../../estilos/PagoEvento.css";

function PagoEvento() {

    const { idEvento } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    
    const [evento, setEvento] = useState(null);
    const [metodoPago, setMetodoPago] = useState("tarjeta");
    const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState("");
    const [comprobante, setComprobante] = useState(null);
    const [carnetEstudiante, setCarnetEstudiante] = useState(null);
    const [mensajePago, setMensajePago] = useState(null);
    const [tarjetas, setTarjetas] = useState([]);
    const [codigoInvitacion, setCodigoInvitacion] = useState(new URLSearchParams(location.search).get("code") || "");

    useEffect(() => {
        fetch("http://localhost:3001/api/eventos?id=" + idEvento)
            .then(r => r.json())
            .then(data => {
                setEvento({
                    ...data,
                    id: data.id_evento,
                    modalidadInscripcion: (data.tipo_inscripcion || "").toLowerCase().includes("invit")
                        ? "por_invitacion"
                        : (data.tipo_inscripcion || "").toLowerCase().includes("aprob")
                        ? "con_aprobacion"
                        : "abierta",
                    ticketTipos: data.tarifas || []
                });
            })
            .catch(console.error);

        fetch("http://localhost:3001/api/tarjetas", {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        })
        .then(r => r.json())
        .then(data => {
            if (Array.isArray(data)) {
                setTarjetas(data);
            }
        })
        .catch(console.error);
    }, [idEvento]);

    const ticketId = new URLSearchParams(location.search).get("ticket");
    const ticketTipos = evento?.ticketTipos || [];
    const ticketActual = ticketTipos.find((ticket) => String(ticket.id || ticket.id_tarifa) === String(ticketId)) || ticketTipos[0] || { nombre: "General", precio: 0 };
    const requierePago = ticketActual.precio > 0;

    if (!evento) return <UsuarioLayout titulo="Cargando..."><p>Cargando evento...</p></UsuarioLayout>;

    const modIns = (evento?.modalidadInscripcion || "").toLowerCase();
    const esPorInvitacion = modIns === "por_invitacion";
    const esConAprobacion = modIns === "con_aprobacion";

    const tarjetasGuardadas = tarjetas.map(t => ({
        id: t.id_tarjeta,
        ultimos4: t.ultimos_4_digitos,
        tipo: t.tipo_tarjeta === "debito" ? "Débito" : "Crédito"
    }));

    const handleSubirComprobante = (eventoCambio) => {
        const file = eventoCambio.target.files[0];
        if (!file) {
            setComprobante(null);
            return;
        }
        if (!file.name.toLowerCase().endsWith('.txt')) {
            Swal.fire({
                title: "Formato no permitido",
                text: "Solo se permiten comprobantes en formato de texto (.txt)",
                confirmButtonColor: "var(--color-primario)"
            });
            eventoCambio.target.value = ""; // Clear file input
            setComprobante(null);
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => setComprobante(e.target.result);
        reader.readAsText(file);
    };

    const procesarPago = async (eventoFormulario) => {
        eventoFormulario.preventDefault();
        const requierePago = ticketActual.precio > 0;

        if (requierePago && metodoPago === "tarjeta" && !tarjetaSeleccionada) {
            setMensajePago({
                tipo: "error",
                titulo: "Selecciona una tarjeta",
                texto: "Para continuar con el pago, elige una tarjeta guardada."
            });
            return;
        }

        if (requierePago && metodoPago === "transferencia" && !comprobante) {
            setMensajePago({
                tipo: "error",
                titulo: "Comprobante requerido",
                texto: "Sube el comprobante de transferencia para enviar tu inscripción."
            });
            return;
        }

        if (ticketActual.id === "estudiante" && !carnetEstudiante) {
            setMensajePago({
                tipo: "error",
                titulo: "Carné requerido",
                texto: "Sube tu carné de estudiante para acceder a esta tarifa."
            });
            return;
        }

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No tienes una sesión activa");

            // 1. Crear Inscripción
            const sessionsParam = new URLSearchParams(location.search).get("sessions") || "";
            const idSesiones = sessionsParam ? sessionsParam.split(",").map(Number).filter(id => id > 0) : [];

            const reqInscripcion = {
                id_evento: evento.id,
                ticket_tipo: ticketActual.tipo_entrada || ticketActual.id,
                monto: ticketActual.precio,
                codigo_invitacion: codigoInvitacion || undefined,
                id_sesiones: idSesiones
            };

            const resIns = await fetch("http://localhost:3001/api/inscripciones", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json", 
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify(reqInscripcion)
            });

            if (!resIns.ok) throw new Error(await resIns.text() || "Error al registrar la inscripción");
            const dataIns = await resIns.json();
            const idInscripcion = dataIns.id_inscripcion;

            // 2. Si requiere pago, enviarlo a /api/pagos
            if (requierePago) {
                const reqPago = {
                    id_inscripcion: idInscripcion,
                    monto: ticketActual.precio,
                    metodo_pago: metodoPago,
                    id_tarjeta: metodoPago === "tarjeta" ? parseInt(tarjetaSeleccionada) : null,
                    // Si es transferencia y hay comprobante, idealmente se subiría a la nube, 
                    // aquí simulamos una URL temporal
                    comprobante_url: metodoPago === "transferencia" ? "https://storage.dummy/comprobante_" + idInscripcion + ".jpg" : null,
                    referencia_transaccion: metodoPago === "transferencia" ? "REF-" + Math.floor(Math.random() * 1000000) : null
                };

                const resPago = await fetch("http://localhost:3001/api/pagos", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json", 
                        "Authorization": `Bearer ${token}` 
                    },
                    body: JSON.stringify(reqPago)
                });

                if (!resPago.ok) throw new Error(await resPago.text() || "Error al procesar el pago");
            }

            const esInscripcionAprobacion = esConAprobacion;
            
            setMensajePago({
                tipo: "exito",
                titulo: !requierePago
                    ? "Inscripción confirmada"
                    : esInscripcionAprobacion
                    ? "Solicitud enviada"
                    : metodoPago === "transferencia"
                    ? "Comprobante enviado"
                    : "Pago confirmado",
                texto: !requierePago
                    ? "Tu inscripción gratuita fue confirmada. Ya puedes verla en Mis Eventos."
                    : esInscripcionAprobacion
                    ? "Tu solicitud quedó pendiente de aprobación. Ya puedes verla en Mis Eventos. Recibirás un correo cuando el administrador responda."
                    : metodoPago === "transferencia"
                    ? "Tu inscripción quedó pendiente de aprobación. Ya puedes verla en Mis Eventos."
                    : "Tu inscripción fue confirmada correctamente. Ya puedes verla en Mis Eventos."
            });

        } catch (error) {
            setMensajePago({
                tipo: "error",
                titulo: "Error en el proceso",
                texto: error.message
            });
        }
    };

    if (!evento) {
        return (
            <UsuarioLayout titulo="Finalizar Inscripción">

                <div className="pago-vacio">

                    <h3>Evento no encontrado</h3>

                    <p>
                        No pudimos encontrar el evento para generar el pago.
                    </p>

                    <Link
                        to="/eventos"
                        className="btn btn-pago-primario"
                    >
                        Volver a eventos
                    </Link>

                </div>

            </UsuarioLayout>
        );
    }

    return (
        <UsuarioLayout titulo="Finalizar Inscripción">

            <div className="pago-evento-contenedor">

                <section className="pago-panel shadow-sm">

                    <div className="pago-panel-header">

                        <h3>Método de Pago</h3>

                        <p>
                            Selecciona cómo deseas confirmar tu inscripción.
                        </p>

                    </div>

                    <form onSubmit={procesarPago}>

                        {esPorInvitacion && (
                            <div style={{ marginBottom: "20px", padding: "15px", border: "1px solid var(--frosted-blue)", borderRadius: "8px", backgroundColor: "rgba(0,123,255,0.05)" }}>
                                <label htmlFor="codigoInvitacion" style={{ fontWeight: "bold", display: "block", marginBottom: "10px", color: "var(--frosted-blue)" }}>
                                    Código de Invitación *
                                </label>
                                <input
                                    type="text"
                                    id="codigoInvitacion"
                                    value={codigoInvitacion}
                                    onChange={(e) => setCodigoInvitacion(e.target.value)}
                                    placeholder="Ingresa tu código de invitación"
                                    style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ccc", color: "#333", backgroundColor: "#fff" }}
                                    required
                                />
                                <small style={{ display: "block", marginTop: "5px", color: "#666" }}>Requisito obligatorio para completar el registro.</small>
                            </div>
                        )}

                        {requierePago ? (
                            <>
                                {ticketActual.id === "estudiante" && (
                                    <div style={{ marginBottom: "20px", padding: "15px", border: "1px solid var(--frosted-blue)", borderRadius: "8px", backgroundColor: "rgba(0,123,255,0.05)" }}>
                                        <label htmlFor="carnetEstudiante" style={{ fontWeight: "bold", display: "block", marginBottom: "10px", color: "var(--frosted-blue)" }}>
                                            Sube tu carné de estudiante vigente *
                                        </label>
                                        <input
                                            type="file"
                                            id="carnetEstudiante"
                                            accept="image/*,.pdf"
                                            onChange={(e) => setCarnetEstudiante(e.target.files[0])}
                                            style={{ width: "100%", padding: "10px", borderRadius: "4px", border: "1px solid #ccc" }}
                                            required
                                        />
                                        <small style={{ display: "block", marginTop: "5px", color: "#666" }}>Requisito obligatorio para acceder a esta tarifa.</small>
                                    </div>
                                )}
                                <div className="pago-metodos">

                                    <label
                                        className={
                                            metodoPago === "tarjeta"
                                                ? "pago-metodo pago-metodo-activo"
                                                : "pago-metodo"
                                        }
                                    >
                                        <input
                                            type="radio"
                                            name="metodo"
                                            value="tarjeta"
                                            checked={metodoPago === "tarjeta"}
                                            onChange={() => setMetodoPago("tarjeta")}
                                        />

                                        Tarjeta de Crédito / Débito
                                    </label>

                                    <label
                                        className={
                                            metodoPago === "transferencia"
                                                ? "pago-metodo pago-metodo-activo"
                                                : "pago-metodo"
                                        }
                                    >
                                        <input
                                            type="radio"
                                            name="metodo"
                                            value="transferencia"
                                            checked={metodoPago === "transferencia"}
                                            onChange={() => setMetodoPago("transferencia")}
                                        />

                                        Transferencia Bancaria
                                    </label>

                                </div>

                                {metodoPago === "tarjeta" && (

                                    <div className="pago-formulario">

                                        <label htmlFor="tarjeta">
                                            Selecciona una tarjeta guardada
                                        </label>

                                        <select
                                            id="tarjeta"
                                            value={tarjetaSeleccionada}
                                            onChange={(eventoCambio) =>
                                                setTarjetaSeleccionada(eventoCambio.target.value)
                                            }
                                        >
                                            <option value="">Elige tu tarjeta</option>

                                            {tarjetasGuardadas.map((tarjeta) => (
                                                <option
                                                    key={tarjeta.id}
                                                    value={tarjeta.id}
                                                >
                                                    {tarjeta.tipo} - Terminada en **** {tarjeta.ultimos4}
                                                </option>
                                            ))}
                                        </select>

                                        <small>
                                            El pago se procesará de forma segura al confirmar.
                                            Tu inscripción quedará en estado Confirmada.
                                        </small>

                                    </div>

                                )}

                                {metodoPago === "transferencia" && (

                                    <div className="pago-formulario">

                                        <div className="pago-transferencia">

                                            <h4>Datos para Transferencia</h4>

                                            <p><strong>Banco:</strong> Banco Industrial</p>
                                            <p><strong>Cuenta Monetaria:</strong> 1234567890</p>
                                            <p><strong>A nombre de:</strong> EVENTCORE Guatemala</p>
                                            <p><strong>Monto exacto:</strong> Q. {Number(ticketActual?.precio || 0).toFixed(2)}</p>

                                        </div>

                                        <label htmlFor="comprobanteTransferencia">
                                            Sube el comprobante de transferencia
                                        </label>

                                        <input
                                            type="file"
                                            id="comprobanteTransferencia"
                                            accept=".txt"
                                            onChange={handleSubirComprobante}
                                        />

                                        <small>
                                            El administrador revisará el comprobante en un plazo de
                                            24 a 48 horas. Mientras tanto, tu inscripción estará
                                            pendiente.
                                        </small>

                                    </div>

                                )}
                            </>
                        ) : (
                            <div style={{
                                backgroundColor: "var(--color-fondo)",
                                border: "1px solid var(--color-secundario)",
                                borderRadius: "var(--radio)",
                                padding: "16px",
                                marginBottom: "16px",
                                color: "var(--color-primario)"
                            }}>
                                <strong>Evento gratuito</strong>
                                <p style={{ margin: "8px 0 0 0", color: "var(--color-secundario)" }}>
                                    No se requiere pago. Solo confirma tu inscripción para completar el registro.
                                </p>
                            </div>
                        )}

                        <div className="pago-acciones">

                            <Link
                                to={`/evento/${evento.id}`}
                                className="btn btn-pago-secundario"
                            >
                                Cancelar
                            </Link>

                            <button
                                type="submit"
                                className="btn btn-pago-primario"
                            >
                                {!requierePago
                                    ? "Confirmar inscripción gratis"
                                    : metodoPago === "tarjeta"
                                    ? "Pagar y Confirmar Inscripción"
                                    : "Enviar Comprobante"}
                            </button>

                        </div>

                    </form>

                </section>

                <aside className="pago-resumen shadow-sm">

                    <h3>Resumen del Pedido</h3>

                    <img
                        src={evento.imagen_banner_url || evento.imagen}
                        alt={evento.nombre}
                    />

                    <div className="pago-resumen-dato">
                        <span>Evento</span>
                        <strong>{evento.nombre}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Fecha de Inicio</span>
                        <strong>{evento.fecha_inicio ? new Date(evento.fecha_inicio).toLocaleDateString() : '-'}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Tipo de Entrada</span>
                        <strong>{ticketActual.nombre}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Descripción</span>
                        <strong>{ticketActual.descripcion}</strong>
                    </div>

                    <div className="pago-total">
                        <span>Total a pagar</span>
                        <strong>Q. {Number(ticketActual?.precio || 0).toFixed(2)}</strong>
                    </div>

                </aside>

            </div>

            {mensajePago && (

                <div className="pago-modal-fondo">

                    <div className="pago-modal-card shadow">

                        <span
                            className={
                                mensajePago.tipo === "exito"
                                    ? "pago-modal-estado pago-modal-exito"
                                    : "pago-modal-estado pago-modal-error"
                            }
                        >
                            {mensajePago.tipo === "exito" ? "Listo" : "Atención"}
                        </span>

                        <h4>
                            {mensajePago.titulo}
                        </h4>

                        <p>
                            {mensajePago.texto}
                        </p>

                        {mensajePago.tipo === "exito" && (

                            <div className="pago-modal-resumen">
                                <strong>{evento.nombre}</strong>
                                <span>Q. {Number(ticketActual?.precio || 0).toFixed(2)}</span>
                            </div>

                        )}

                        <div className="pago-modal-acciones">

                            {mensajePago.tipo === "error" ? (

                                <button
                                    type="button"
                                    className="btn btn-pago-primario"
                                    onClick={() => setMensajePago(null)}
                                >
                                    Entendido
                                </button>

                            ) : (

                                <button
                                    type="button"
                                    className="btn btn-pago-primario"
                                    onClick={() => navigate("/mis-eventos")}
                                >
                                    Ver Mis Eventos
                                </button>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </UsuarioLayout>
    );
}

export default PagoEvento;
