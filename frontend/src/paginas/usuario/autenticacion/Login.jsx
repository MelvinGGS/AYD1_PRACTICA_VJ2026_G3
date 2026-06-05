import { useNavigate } from 'react-router-dom';
import { useState } from "react";
import { Link } from "react-router-dom";
import "../../../estilos/aute.css";

function Login() {

  const navigate = useNavigate();

  const [validado, setValidado] = useState(false);

  const manejarSubmit = (e) => {
    const formulario = e.currentTarget;

    if (!formulario.checkValidity()) {
      e.preventDefault();
      e.stopPropagation();
    }

    setValidado(true);
    navigate('/dashboard');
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
            style={{ maxWidth: "450px" }}
          >

            <h2 className="text-center mb-4">
              Iniciar Sesión
            </h2>

            <form
              noValidate
              className={validado ? "was-validated" : ""}
              onSubmit={manejarSubmit}
            >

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
                  Se debe ingresar un correo electrónico válido.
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

              <button
                type="submit"
                className="btn btn-primary w-100"
              >
                Ingresar
              </button>

              <p className="text-center mt-3">
                No tienes una cuenta?{" "}
                <Link
                  to="/registro"
                  className="link-secondary link-offset-2 link-underline-opacity-25 link-underline-opacity-100-hover"
                >
                  Regístrate aquí
                </Link>
              </p>

            </form>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;