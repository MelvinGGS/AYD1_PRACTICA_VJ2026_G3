import { Link, useParams } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import { obtenerEventoPorId } from "../../../datos/eventos";
import "../../../estilos/DetalleEvento.css";

function DetalleEvento() {

    const { id } = useParams();
    const evento = obtenerEventoPorId(id);

    if (!evento) {
        return (
            <UsuarioLayout titulo="Detalle del Evento">

                <div className="detalle-evento-vacio">

                    <h3>Evento no encontrado</h3>

                    <p>
                        El evento que intentas ver ya no está disponible.
                    </p>

                    <Link
                        to="/eventos"
                        className="btn btn-detalle-secundario"
                    >
                        Volver a eventos
                    </Link>

                </div>

            </UsuarioLayout>
        );
    }

    return (
        <UsuarioLayout titulo="Detalle del Evento">

            <div className="detalle-evento-contenedor">

                <div className="detalle-evento-card shadow-sm">

                    <img
                        src={evento.imagen}
                        alt={evento.titulo}
                        className="detalle-evento-imagen"
                    />

                    <div className="detalle-evento-cuerpo">

                        <div className="detalle-evento-encabezado">

                            <div>

                                <span className="detalle-evento-categoria">
                                    {evento.categoria}
                                </span>

                                <h2>
                                    {evento.titulo}
                                </h2>

                                <p>
                                    {evento.descripcion}
                                </p>

                            </div>

                            <div className="detalle-evento-precio">
                                Q. {evento.monto.toFixed(2)}
                            </div>

                        </div>

                        <div className="detalle-evento-datos">

                            <div>
                                <strong>Modalidad</strong>
                                <span>{evento.modalidad}</span>
                            </div>

                            <div>
                                <strong>Fecha</strong>
                                <span>{evento.fechaInicio}</span>
                            </div>

                            <div>
                                <strong>Hora</strong>
                                <span>{evento.hora}</span>
                            </div>

                            <div>
                                <strong>Capacidad</strong>
                                <span>{evento.capacidad} participantes</span>
                            </div>

                            <div className="detalle-evento-dato-amplio">
                                <strong>Ubicación</strong>
                                <span>{evento.ubicacion}</span>
                            </div>

                            <div>
                                <strong>Entrada</strong>
                                <span>{evento.tipoEntrada}</span>
                            </div>

                        </div>

                        <div className="detalle-evento-sesiones">

                            <h5>Programa del evento</h5>

                            <ul>
                                {evento.sesiones.map((sesion) => (
                                    <li key={sesion}>
                                        {sesion}
                                    </li>
                                ))}
                            </ul>

                        </div>

                        <div className="detalle-evento-acciones">

                            <Link
                                to="/eventos"
                                className="btn btn-detalle-secundario"
                            >
                                Volver
                            </Link>

                            <Link
                                to={`/pago-evento/${evento.id}`}
                                className="btn btn-detalle-primario"
                            >
                                Inscribirme
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        </UsuarioLayout>
    );
}

export default DetalleEvento;
