import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../paginas/usuario/autenticacion/Login";
import Registro from "../paginas/usuario/autenticacion/Registro";

function AppRutas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRutas;
