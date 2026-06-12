import { Link } from "react-router-dom";
import "../estilos/usuarioLayout.css";
import eventosIcon from "../assets/iconos/eventos.png";
import ticketIcon from "../assets/iconos/ticket.png";
import perfilIcon from "../assets/iconos/perfil.png";
import ayudaIcon from "../assets/iconos/ayuda.png";
import CerrarIcon from "../assets/iconos/cerrar.png";

function UsuarioLayout({ children }) {
    return (
        <>
            <nav className="navbar navbar-expand-lg navbar-usuario">

                <div className="container">

                    <Link className="navbar-brand fw-bold" to="/eventos">
                        EVENTCORE
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarUsuario"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div
                        className="collapse navbar-collapse"
                        id="navbarUsuario"
                    >

                        <ul className="navbar-nav me-auto">

                            <li className="nav-item">
                                <Link className="nav-link" to="/eventos">

                                    <img
                                        src={eventosIcon}
                                        alt="Eventos"
                                        className="icono-navbar"
                                    />

                                    Explorar Eventos

                                </Link>
                            </li>

                            <li className="nav-item">
                                <Link className="nav-link" to="/inscripciones">

                                    <img
                                        src={ticketIcon}
                                        alt="Inscripciones"
                                        className="icono-navbar"
                                    />

                                    Mis Inscripciones

                                </Link>
                            </li>

                            <li className="nav-item">
                                <Link className="nav-link" to="/perfil">

                                    <img
                                        src={perfilIcon}
                                        alt="Perfil"
                                        className="icono-navbar"
                                    />

                                    Mi Perfil

                                </Link>
                            </li>

                            <li className="nav-item">
                                <Link className="nav-link" to="/ayuda">

                                    <img
                                        src={ayudaIcon}
                                        alt="Ayuda"
                                        className="icono-navbar"
                                    />

                                    Ayuda

                                </Link>
                            </li>

                        </ul>

                        <Link className="nav-link" to="/">
                            <button className="btn btn-cerrar">

                                Cerrar Sesión

                                <img
                                    src={CerrarIcon}
                                    alt="Salir"
                                    className="salir"
                                />

                            </button>
                        </Link>

                    </div>

                </div>

            </nav>

            <main className="container mt-4">
                {children}
            </main>
        </>
    );
}

export default UsuarioLayout;
