import { Routes, Route } from "react-router-dom";

import Login from "./paginas/usuario/autenticacion/Login";
import Registro from "./paginas/usuario/autenticacion/Registro";
import ConfirmacionCorreo from "./paginas/usuario/autenticacion/ConfirmacionCorreo";
import DashboardAdmin from "./paginas/admin/DashboardAdmin.jsx";
import GestionUsuarios from "./paginas/admin/GestionUsuarios.jsx";
import GestionEventos from "./paginas/admin/GestionEventos.jsx";
import ExplorarEventos from "./paginas/usuario/contenido/ExplorarEventos";
import DetalleEvento from "./paginas/usuario/contenido/DetalleEvento";
import PagoEvento from "./paginas/usuario/contenido/PagoEvento";
import MisEventos from "./paginas/usuario/contenido/MisEventos";
import GestionPonentes from "./paginas/admin/GestionPonentes.jsx";
import PagosReportes from "./paginas/admin/PagosReportes.jsx";
import MiPerfil from "./paginas/usuario/contenido/MiPerfil";
import AyudaSoporte from "./paginas/usuario/contenido/Ayuda.jsx";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/confirmar-correo" element={<ConfirmacionCorreo />} />
      <Route path="/dashboard" element={<DashboardAdmin />} />
      <Route path="/admin/usuarios" element={<GestionUsuarios />} />
      <Route path="/admin/eventos" element={<GestionEventos />} />
      <Route path="/eventos" element={<ExplorarEventos />} />
      <Route path="/evento/:id" element={<DetalleEvento />} />
      <Route path="/pago-evento/:idEvento" element={<PagoEvento />} />
      <Route path="/mis-eventos" element={<MisEventos />} />
      <Route path="/inscripciones" element={<MisEventos />} />
      <Route path="/admin/ponentes" element={<GestionPonentes />} />
      <Route path="/admin/pagos" element={<PagosReportes />} />
      <Route path="/perfil" element={<MiPerfil />} />
      <Route path="/ayuda" element={<AyudaSoporte />} />
    </Routes>
  );
}

export default App;