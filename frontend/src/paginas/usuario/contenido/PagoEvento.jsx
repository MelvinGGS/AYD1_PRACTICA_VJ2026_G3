import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import { obtenerEventoPorId } from "../../../datos/eventos";
import "../../../estilos/PagoEvento.css";

function PagoEvento() {

    const { idEvento } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const evento = obtenerEventoPorId(idEvento);

    const ticketId = new URLSearchParams(location.search).get("ticket");
    const ticketTipos = evento?.ticketTipos || [];
    const ticketActual = ticketTipos.find((ticket) => ticket.id === ticketId) || ticketTipos[0] || { nombre: "General", precio: evento?.monto || 0 };
    const requierePago = ticketActual.precio > 0;

    const [metodoPago, setMetodoPago] = useState("tarjeta");
    const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState("");
    const [comprobante, setComprobante] = useState(null);
    const [mensajePago, setMensajePago] = useState(null);

    const tarjetasGuardadas = [
        { id: 1, ultimos4: "4532", tipo: "Débito" },
        { id: 2, ultimos4: "7891", tipo: "Crédito" }
    ];

    const handleSubirComprobante = (eventoCambio) => {
        const file = eventoCambio.target.files[0];
        if (!file) {
            setComprobante(null);
            return;
        }
        if (file.name.endsWith('.txt')) {
            const reader = new FileReader();
            reader.onload = (e) => setComprobante(e.target.result);
            reader.readAsText(file);
        } else {
            setComprobante("Archivo adjunto: " + file.name);
        }
    };

    const procesarPago = (eventoFormulario) => {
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

        const esInscripcionAprobacion = evento.modalidadInscripcion === "Con aprobación";
        const estadoInscripcion = esInscripcionAprobacion || (requierePago && metodoPago === "transferencia") ? "Pendiente" : "Confirmada";

        const inscripcion = {
            id: evento.id,
            nombre: evento.nombre,
            imagen: evento.imagen,
            fechaInicio: evento.fechaInicio,
            modalidad: evento.modalidad,
            categoria: evento.categoria,
            monto: ticketActual.precio,
            ticketTipo: ticketActual.nombre,
            estado: estadoInscripcion,
            metodoPago: requierePago ? (metodoPago === "transferencia" ? "Transferencia" : "Tarjeta") : "Gratis"
        };

        const inscripcionesGuardadas = JSON.parse(
            localStorage.getItem("misEventos") || "[]"
        );

        const nuevasInscripciones = [
            inscripcion,
            ...inscripcionesGuardadas.filter((item) => item.id !== evento.id)
        ];

        localStorage.setItem(
            "misEventos",
            JSON.stringify(nuevasInscripciones)
        );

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

                        {requierePago ? (
                            <>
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
                                            <p><strong>Monto exacto:</strong> Q. {ticketActual.precio.toFixed(2)}</p>

                                        </div>

                                        <label htmlFor="comprobanteTransferencia">
                                            Sube el comprobante de transferencia
                                        </label>

                                        <input
                                            type="file"
                                            id="comprobanteTransferencia"
                                            accept="image/*,.pdf,.txt"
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
                        src={evento.imagen}
                        alt={evento.nombre}
                    />

                    <div className="pago-resumen-dato">
                        <span>Evento</span>
                        <strong>{evento.nombre}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Fecha de Inicio</span>
                        <strong>{evento.fechaInicio}</strong>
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
                        <strong>Q. {ticketActual.precio.toFixed(2)}</strong>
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
                                <span>Q. {evento.monto.toFixed(2)}</span>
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
