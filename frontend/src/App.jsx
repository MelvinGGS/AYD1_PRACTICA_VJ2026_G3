import { Routes, Route } from "react-router-dom";

import Login from "./paginas/usuario/autenticacion/Login";
import Registro from "./paginas/usuario/autenticacion/Registro";
import DashboardAdmin from "./paginas/admin/DashboardAdmin.jsx";
import GestionUsuarios from "./paginas/admin/GestionUsuarios.jsx";
import GestionEventos from "./paginas/admin/GestionEventos.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="dashboard" element={<DashboardAdmin />} />
      <Route path="/admin/usuarios" element={<GestionUsuarios />} />
      <Route path="/admin/eventos" element={<GestionEventos />} />
    </Routes>
  );
}

export default App;