import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import ayudaIcon from "../../../assets/iconos/ayuda.png";
import buscarIcon from "../../../assets/iconos/buscar.png";
import logoutIcon from "../../../assets/iconos/logout.png";
import "../../../estilos/ExplorarEventos.css";

function ExplorarEventos() {

    const [eventos, setEventos] = useState([]);
    const [filtros, setFiltros] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const inputBusquedaRef = useRef(null);

    useEffect(() => {
        fetch("http://localhost:3001/api/eventos")
            .then(res => res.json())
            .then(data => {
                const arr = (data && data.results) ? data.results : (Array.isArray(data) ? data : []);
                const mapeados = arr.filter(e => e.estado === 'publicado').map(e => ({
                    id: e.id_evento,
                    nombre: e.nombre,
                    descripcion: e.descripcion,
                    modalidad: e.modalidad,
                    categoria: e.categoria,
                    imagen: e.imagen_banner_url || "https://via.placeholder.com/400x200",
                    es_gratuito: e.es_gratuito,
                    tarifas: e.tarifas || []
                }));
                setEventos(mapeados);
            })
            .catch(console.error);
    }, []);

    const normalizarTexto = (texto) =>
        texto
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();

    const eventosFiltrados = eventos.filter((evento) => {
        const textoBusqueda = normalizarTexto(busqueda.trim());
        const coincideBusqueda =
            textoBusqueda === "" ||
            normalizarTexto(evento.nombre).includes(textoBusqueda) ||
            normalizarTexto(evento.descripcion).includes(textoBusqueda) ||
            normalizarTexto(evento.modalidad).includes(textoBusqueda) ||
            normalizarTexto(evento.categoria).includes(textoBusqueda);

        const coincideFiltros =
            filtros.length === 0 ||
            filtros.every((filtro) => {
                const fNorm = normalizarTexto(filtro);
                return normalizarTexto(evento.modalidad || "").includes(fNorm) ||
                       normalizarTexto(evento.categoria || "").includes(fNorm);
            });

        return coincideBusqueda && coincideFiltros;
    });

    const eliminarFiltro = (filtro) => {
        setFiltros(
            filtros.filter(f => f !== filtro)
        );
    };

    const limpiarFiltros = () => {
        setFiltros([]);
        setBusqueda("");
    };

    const toggleFiltro = (filtro) => {

        if (filtros.includes(filtro)) {
            setFiltros(
                filtros.filter(f => f !== filtro)
            );
        } else {
            setFiltros([...filtros, filtro]);
        }

    };

    return (
        <UsuarioLayout titulo="Explorar Eventos">

            <div className="row">

                <div className="col-lg-3">

                    <div className="card shadow-sm">

                        <div className="card-body">

                            <h5>
                                Buscar Evento
                            </h5>

                            <div className="input-group mb-3">

                                <input
                                    ref={inputBusquedaRef}
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar eventos..."
                                    value={busqueda}
                                    onChange={(evento) =>
                                        setBusqueda(evento.target.value)
                                    }
                                />

                                <span className="input-group-text">

                                    <img
                                        src={buscarIcon}
                                        alt="Buscar"
                                        width="18"
                                        height="18"
                                    />

                                </span>

                            </div>

                            <hr />

                            <div className="d-flex justify-content-between">

                                <strong>
                                    Filtros Aplicados
                                </strong>

                                <button
                                    type="button"
                                    className="btn btn-limpiar"
                                    onClick={limpiarFiltros}
                                >
                                    Limpiar
                                </button>

                            </div>

                            <div className="mb-3">

                                {filtros.length === 0 ? (

                                    <small className="text-secondary">
                                        No hay filtros aplicados
                                    </small>

                                ) : (

                                    filtros.map((filtro) => (

                                        <span
                                            key={filtro}
                                            className="badge filtro-activo me-2 mb-2"
                                        >
                                            {filtro}

                                            <button
                                                type="button"
                                                className="btn-eliminar-filtro"
                                                onClick={() =>
                                                    eliminarFiltro(filtro)
                                                }
                                            >

                                                <img
                                                    src={logoutIcon}
                                                    alt="Eliminar"
                                                    width="12"
                                                    height="12"
                                                />

                                            </button>

                                        </span>

                                    ))

                                )}

                            </div>

                            <hr />

                            <h6>Categoría</h6>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Tecnológico")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Tecnológico")}
                            >
                                Tecnológico
                            </button>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Académico")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Académico")}
                            >
                                Académico
                            </button>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Cultural")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Cultural")}
                            >
                                Cultural
                            </button>

                            <hr />

                            <h6>Modalidad</h6>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Virtual")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Virtual")}
                            >
                                Virtual
                            </button>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Presencial")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Presencial")}
                            >
                                Presencial
                            </button>

                            <button
                                type="button"
                                className={
                                    filtros.includes("Híbrida")
                                        ? "btn btn-filtro btn-filtro-activo w-100 mb-2"
                                        : "btn btn-filtro btn-outline-secondary w-100 mb-2"
                                }
                                onClick={() => toggleFiltro("Híbrida")}
                            >
                                Híbrida
                            </button>

                            <hr />

                            <button
                                type="button"
                                className="btn btn-ayuda w-100"
                                data-bs-toggle="modal"
                                data-bs-target="#modalAyuda"
                            >
                                Ayuda

                                <img
                                    src={ayudaIcon}
                                    alt="Ayuda"
                                    width="15"
                                    className="ayuda"
                                />
                            </button>

                        </div>

                    </div>

                </div>

                <div className="col-lg-9">

                    <div className="row">

                        {eventosFiltrados.length === 0 ? (

                            <div className="col-12">

                                <div className="alert alert-secondary">
                                    No se encontraron eventos
                                </div>

                            </div>

                        ) : eventosFiltrados.map((evento) => (

                            <div
                                className="col-md-6 mb-4"
                                key={evento.id}
                            >

                                <div className="card shadow-sm h-100">

                                    <img
                                        src={evento.imagen}
                                        className="card-img-top"
                                        alt={evento.nombre}
                                    />

                                    <div className="card-body">

                                        <h5>
                                            {evento.nombre}
                                        </h5>

                                        <p>
                                            {evento.descripcion}
                                        </p>

                                        <div className="evento-etiquetas">

                                            <span className="etiqueta-evento">
                                                {evento.modalidad}
                                            </span>

                                            <span className="etiqueta-evento">
                                                {evento.categoria}
                                            </span>

                                            <span className="etiqueta-evento" style={{backgroundColor: "var(--color-primario)", color: "white"}}>
                                                {evento.es_gratuito ? "Gratis" : (evento.tarifas && evento.tarifas.length > 0 ? `Q. ${Math.min(...evento.tarifas.map(t => t.precio)).toFixed(2)}` : "De pago")}
                                            </span>

                                        </div>

                                        <Link
                                            to={`/evento/${evento.id}`}
                                            className="btn btn-ver-detalles w-100"
                                        >
                                            Ver Detalles
                                        </Link>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </div>


            <div
                className="modal fade"
                id="modalAyuda"
                tabIndex="-1"
            >

                <div className="modal-dialog modal-dialog-centered">

                    <div className="modal-content">

                        <div className="modal-header">

                            <h5 className="modal-title">
                                Manual de Usuario
                            </h5>

                            <button
                                type="button"
                                className="btn-close"
                                data-bs-dismiss="modal"
                            ></button>

                        </div>

                        <div className="modal-body">

                            <div className="manual-ayuda">

                                <h6>
                                    Guía para explorar eventos
                                </h6>

                                <p>
                                    En esta pantalla encuentras eventos disponibles,
                                    usar filtros y abrir la información completa antes de
                                    inscribirte.
                                </p>

                                <div className="manual-seccion">

                                    <strong>1. Buscar un evento</strong>

                                    <p>
                                        Escribe una palabra clave en el campo Buscar eventos.
                                        Puedes buscar por nombre, categoría o modalidad.
                                    </p>

                                    <small>
                                        Ejemplo: escribe Tecnologia para encontrar eventos
                                        tecnológicos, o Virtual para ver eventos en línea.
                                    </small>

                                </div>

                                <div className="manual-seccion">

                                    <strong>2. Usar filtros</strong>

                                    <p>
                                        Selecciona una categoría como Tecnológico, Académico o
                                        Cultural. También puedes elegir la modalidad: Virtual,
                                        Presencial o Híbrida.
                                    </p>

                                    <small>
                                        Ejemplo: si eliges Tecnológico y Virtual, solo verás
                                        eventos que cumplan ambas condiciones.
                                    </small>

                                </div>

                                <div className="manual-seccion">

                                    <strong>3. Revisar filtros aplicados</strong>

                                    <p>
                                        Los filtros seleccionados aparecen en Filtros Aplicados.
                                        Puedes quitar uno presionando la X o usar Limpiar para
                                        reiniciar la búsqueda.
                                    </p>

                                </div>

                                <div className="manual-seccion">

                                    <strong>4. Ver detalles del evento</strong>

                                    <p>
                                        Cuando encuentres un evento que te guste, presiona Ver
                                        Detalles para ver más información y continuar con
                                        el proceso.
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn"
                                style={{
                                    backgroundColor: "var(--color-primario)",
                                    color: "white"
                                }}
                                data-bs-dismiss="modal"
                            >
                                Entendido
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </UsuarioLayout>
    );
}

export default ExplorarEventos;
