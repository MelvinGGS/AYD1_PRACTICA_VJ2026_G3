import { Link } from "react-router-dom"; //para las rutas entre paginas
import "../../../estilos/aute.css";

function Login() {
  return (
    <div className="container-fluid min-vh-100">
      <div className="row min-vh-100">

        <div className="col-lg-6 d-flex flex-column justify-content-center align-items-center panel-info text-center">
          <h1>EVENTCORE</h1>
          <p>Sistema de Gestión de Eventos y Conferencias</p>
        </div>

        <div className="col-lg-6 d-flex justify-content-center align-items-center panel-formulario">
          <div className="card shadow p-4 w-100" style={{ maxWidth: "450px" }}>

            <h2 className="text-center mb-4">
              Iniciar Sesión
            </h2>
            <form>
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
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Contraseña
                </label>

                <input
                  type="password"
                  className="form-control"
                  placeholder="********"
                  required
                />
              </div>

              <button className="btn btn-primary w-100">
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
