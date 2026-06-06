import { Link } from "react-router-dom";
import UsuarioLayout from "../../../componentes/UsuarioLayout";
import "../../../estilos/DetalleEvento.css";

function MisEventos() {
    return (
        <UsuarioLayout titulo="Mis Eventos">

            <div className="detalle-evento-vacio">

                <h3>Mis Eventos</h3>

                <p>
                    Aquí apareceren los eventos en los que te hayas inscrito.
                    Después de confirmar un pago, podrás consultar el estado de
                    tu inscripción.
                </p>

                <Link
                    to="/eventos"
                    className="btn btn-detalle-primario"
                >
                    Explorar eventos
                </Link>

            </div>

        </UsuarioLayout>
    );
}

export default MisEventos;
