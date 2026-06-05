import React from 'react';
import { Link } from 'react-router-dom';
import '../estilos/adminLayout.css';

const AdminLayout = ({ children, titulo }) => {
  return (
    <div className="admin-contenedor">
      {/* Menú Lateral (Sidebar) */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">EVENTCORE</div>
        <nav className="admin-nav">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/admin/usuarios">Gestión Usuarios</Link>
          <Link to="#">Eventos y Sesiones</Link>
          <Link to="#">Ponentes</Link>
          <Link to="#">Pagos y Reportes</Link>
        </nav>
      </aside>

      {/* Área Principal */}
      <div className="admin-main">
        {/* Barra Superior (Header) */}
        <header className="admin-header">
          <h2 style={{ color: 'var(--frosted-blue)', margin: 0 }}>{titulo}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--frosted-gray)', fontWeight: 'bold' }}>Admin</span>
          </div>
        </header>

        {/* Aquí adentro se inyectará tu Dashboard */}
        <main className="admin-contenido">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;