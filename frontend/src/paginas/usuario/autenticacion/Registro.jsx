import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../../estilos/aute.css";

function Registro() {

    const navigate = useNavigate();
    const [validado, setValidado] = useState(false);

    const manejarSubmit = (e) => {
        const formulario = e.currentTarget;

        e.preventDefault();
        if (!formulario.checkValidity()) {
            e.stopPropagation();
        } else {
            navigate('/confirmar-correo');
        }

        setValidado(true);
    };

    return (
        <div className="container-fluid min-vh-100">
            <div className="row min-vh-100">

                <div className="col-lg-6 d-flex flex-column justify-content-center align-items-center panel-info text-center">
                    <h1>EVENTCORE</h1>
                    <p>Sistema de Gestión de Eventos y Conferencias</p>
                </div>

                <div className="col-lg-6 d-flex justify-content-center align-items-center panel-formulario">

                    <div
                        className="card shadow p-4 w-100"
                        style={{ maxWidth: "550px" }}
                    >

                        <h2 className="text-center mb-4">
                            Crear Cuenta
                        </h2>

                        <form
                            noValidate
                            className={validado ? "was-validated" : ""}
                            onSubmit={manejarSubmit}
                        >

                            <div className="mb-3">
                                <label className="form-label">
                                    Nombre Completo
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Ingresa tu nombre completo"
                                    required
                                />

                                <div className="invalid-feedback">
                                    Se debe ingresar tu nombre completo.
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Correo Electrónico
                                </label>

                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="Ingresa tu correo electrónico"
                                    required
                                />

                                <div className="invalid-feedback">
                                    Ingresa un correo electrónico que sea válido.
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Contraseña
                                </label>

                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="********"
                                    minLength="8"
                                    required
                                />

                                <div className="invalid-feedback">
                                    La contraseña debe tener al menos 8 caracteres.
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Número de Teléfono
                                </label>

                                <input
                                    type="tel"
                                    className="form-control"
                                    placeholder="22224444"
                                    pattern="[0-9]{8}"
                                    required
                                />

                                <div className="invalid-feedback">
                                    Ingresa un número de teléfono válido de 8 dígitos.
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Organización o Institución
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="USAC, etc."
                                    required
                                />

                                <div className="invalid-feedback">
                                    Se debe ingresar una organización o institución.
                                </div>
                            </div>

                            <div className="row">

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">
                                        Cargo o Puesto
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Opcional"
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label">
                                        País de Residencia
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Guatemala"
                                        required
                                    />

                                    <div className="invalid-feedback">
                                        Se debe ingresar tu país de residencia.
                                    </div>
                                </div>

                            </div>

                            <div className="mb-4">
                                <label className="form-label">
                                    Fotografía de Perfil
                                </label>

                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    required
                                />

                                <div className="invalid-feedback">
                                    Se debe seleccionar una fotografía.
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                            >
                                Registrarse
                            </button>

                            <p className="text-center mt-3">
                                ¿Ya tienes una cuenta?{" "}
                                <Link
                                    to="/"
                                    className="link-secondary link-offset-2 link-underline-opacity-25 link-underline-opacity-100-hover"
                                >
                                    Inicia sesión
                                </Link>
                            </p>

                        </form>

                    </div>

                </div>

            </div>
        </div>
    );
}

export default Registro;