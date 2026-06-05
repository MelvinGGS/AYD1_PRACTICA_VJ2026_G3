import { Routes, Route } from "react-router-dom";

import Login from "./paginas/usuario/autenticacion/Login";
import Registro from "./paginas/usuario/autenticacion/Registro";
import DashboardAdmin from "./paginas/admin/DashboardAdmin.jsx";
import GestionUsuarios from "./paginas/admin/GestionUsuarios.jsx";
import GestionEventos from "./paginas/admin/GestionEventos.jsx";
import Perfil from "./paginas/usuario/Perfil.jsx";
import MisEventos from "./paginas/usuario/MisEventos.jsx";
import ConfirmacionCorreo from "./paginas/usuario/autenticacion/ConfirmacionCorreo.jsx";
import PagoEvento from "./paginas/usuario/PagoEvento.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/dashboard" element={<DashboardAdmin />} />
      <Route path="/admin/usuarios" element={<GestionUsuarios />} />
      <Route path="/admin/eventos" element={<GestionEventos />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/mis-eventos" element={<MisEventos />} />
      <Route path="/confirmar-correo" element={<ConfirmacionCorreo />} />
      <Route path="/pago-evento/:idEvento" element={<PagoEvento />} />
    </Routes>
  );
}

export default App;