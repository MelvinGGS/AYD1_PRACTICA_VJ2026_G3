import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import { obtenerEventoPorId } from "../../../datos/eventos";
import "../../../estilos/PagoEvento.css";

function PagoEvento() {

    const { idEvento } = useParams();
    const navigate = useNavigate();
    const evento = obtenerEventoPorId(idEvento);

    const [metodoPago, setMetodoPago] = useState("tarjeta");
    const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState("");
    const [comprobante, setComprobante] = useState(null);

    const tarjetasGuardadas = [
        { id: 1, ultimos4: "4532", tipo: "Débito" },
        { id: 2, ultimos4: "7891", tipo: "Crédito" }
    ];

    const procesarPago = (eventoFormulario) => {
        eventoFormulario.preventDefault();

        if (metodoPago === "tarjeta" && !tarjetaSeleccionada) {
            alert("Por favor selecciona una tarjeta para continuar.");
            return;
        }

        if (metodoPago === "transferencia" && !comprobante) {
            alert("Por favor sube el comprobante de la transferencia bancaria.");
            return;
        }

        if (metodoPago === "transferencia") {
            alert("El comprobante fue subido exitosamente. Tu inscripción queda pendiente de aprobación.");
        } else {
            alert("Pago procesado exitosamente. Tu inscripción ha sido confirmada.");
        }

        navigate("/mis-eventos");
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

                    <form onSubmit={procesarPago}>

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
                                    <p><strong>Monto exacto:</strong> Q. {evento.monto.toFixed(2)}</p>

                                </div>

                                <label htmlFor="comprobanteTransferencia">
                                    Sube el comprobante de transferencia
                                </label>

                                <input
                                    type="file"
                                    id="comprobanteTransferencia"
                                    accept="image/*,.pdf"
                                    onChange={(eventoCambio) =>
                                        setComprobante(eventoCambio.target.files[0] || null)
                                    }
                                />

                                <small>
                                    El administrador revisará el comprobante en un plazo de
                                    24 a 48 horas. Mientras tanto, tu inscripción estará
                                    pendiente.
                                </small>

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
                                {metodoPago === "tarjeta"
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
                        alt={evento.titulo}
                    />

                    <div className="pago-resumen-dato">
                        <span>Evento</span>
                        <strong>{evento.titulo}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Fecha de Inicio</span>
                        <strong>{evento.fechaInicio}</strong>
                    </div>

                    <div className="pago-resumen-dato">
                        <span>Tipo de Entrada</span>
                        <strong>{evento.tipoEntrada}</strong>
                    </div>

                    <div className="pago-total">
                        <span>Total a pagar</span>
                        <strong>Q. {evento.monto.toFixed(2)}</strong>
                    </div>

                </aside>

            </div>

        </UsuarioLayout>
    );
}

export default PagoEvento;
