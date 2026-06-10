import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../../estilos/aute.css";

function Registro() {

    const navigate = useNavigate();
    const [validado, setValidado] = useState(false);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const manejarSubmit = async (e) => {
        const formulario = e.currentTarget;
        e.preventDefault();

        if (!formulario.checkValidity()) {
            e.stopPropagation();
            setValidado(true);
            return;
        }

        setValidado(true);
        setCargando(true);
        setError("");

        const datos = new FormData(formulario);
        const fotoInput = formulario.querySelector('input[type="file"]');
        const fotoFile = fotoInput && fotoInput.files ? fotoInput.files[0] : null;

        let fotografia_url = "http://localhost:3001/uploads/default-profile.png";

        try {
            if (fotoFile) {
                const uploadData = new FormData();
                uploadData.append("file", fotoFile);

                const uploadRes = await fetch("http://localhost:3001/api/upload", {
                    method: "POST",
                    body: uploadData
                });

                if (!uploadRes.ok) {
                    const errorMsg = await uploadRes.text();
                    throw new Error(errorMsg || "Error al subir la fotografía de perfil.");
                }

                const uploadJson = await uploadRes.json();
                fotografia_url = uploadJson.url;
            }

            const requestData = {
                nombre_completo: datos.get("nombre_completo"),
                correo_electronico: datos.get("correo_electronico"),
                contrasena: datos.get("contrasena"),
                telefono: datos.get("telefono"),
                organizacion: datos.get("organizacion"),
                cargo: datos.get("cargo"),
                pais_residencia: datos.get("pais_residencia"),
                fotografia_url: fotografia_url
            };

            const respuesta = await fetch("http://localhost:3001/api/auth/registro", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (respuesta.ok) {
                // Redirigir a confirmar correo
                navigate('/confirmar-correo');
            } else {
                const texto = await respuesta.text();
                setError(texto || "Error al registrar la cuenta.");
            }
        } catch (err) {
            setError(err.message || "Error de conexion con el servidor.");
        }
        setCargando(false);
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
                                    name="nombre_completo"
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
                                    name="correo_electronico"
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
                                    name="contrasena"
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
                                    name="telefono"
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
                                    name="organizacion"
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
                                        name="cargo"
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
                                        name="pais_residencia"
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

                            {error && (
                                <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px', textAlign: 'center' }}>
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={cargando}
                            >
                                {cargando ? 'Registrando...' : 'Registrarse'}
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