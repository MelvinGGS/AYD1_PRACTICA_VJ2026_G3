import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../paginas/usuario/autenticacion/Login";
import Registro from "../paginas/usuario/autenticacion/Registro";
import ExplorarEventos from "../paginas/usuario/contenido/ExplorarEventos";
import DetalleEvento from "../paginas/usuario/contenido/DetalleEvento";
import PagoEvento from "../paginas/usuario/contenido/PagoEvento";
import MisEventos from "../paginas/usuario/contenido/MisEventos";
import MiPerfil from "../paginas/usuario/contenido/MiPerfil";
import AyudaSoporte from "../paginas/usuario/contenido/Ayuda";


function AppRutas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route
          path="/eventos"
          element={<ExplorarEventos />}
        />

        <Route
          path="/evento/:id"
          element={<DetalleEvento />}
        />

        <Route
          path="/pago-evento/:idEvento"
          element={<PagoEvento />}
        />

        <Route
          path="/mis-eventos"
          element={<MisEventos />}
        />

        <Route
          path="/inscripciones"
          element={<MisEventos />}
        />

        <Route
          path="/perfil"
          element={<MiPerfil />}
        />

        <Route
          path="/ayuda"
          element={<AyudaSoporte />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default AppRutas;
