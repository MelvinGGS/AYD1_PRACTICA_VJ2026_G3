import "../../../estilos/aute.css";

function Login() {
  return (
    <div className="contenedor-auth">

      <div className="panel-info">

        <h1>EVENTCORE</h1>

        <p>
          Sistema de Gestión de Eventos y Conferencias
        </p>

      </div>

      <div className="panel-formulario">

        <div className="tarjeta">

          <h2>Iniciar Sesión</h2>

          <div className="campo">
            <label>Correo Electrónico</label>

            <input
              type="email"
              placeholder="mafer"
            />
          </div>

          <div className="campo">
            <label>Contraseña</label>

            <input
              type="password"
              placeholder="****"
            />
          </div>

          <button type="submit">
            Ingresar
          </button>

        </div>

      </div>

    </div>
  );
}

export default Login;
