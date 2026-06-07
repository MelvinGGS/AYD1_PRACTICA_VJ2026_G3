import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../estilos/adminLayout.css';

const AdminLayout = ({ children, titulo }) => {
  const navigate = useNavigate();

  // Función para cerrar sesión
  const manejarCerrarSesion = () => {
    // Más adelante, aquí el equipo de backend borrará los tokens de seguridad
    navigate('/'); 
  };

  return (
    <div className="admin-contenedor">
      {/* Menú Lateral (Sidebar) */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">EVENTCORE</div>
        <nav className="admin-nav">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/admin/usuarios">Gestión Usuarios</Link>
          <Link to="/admin/eventos">Eventos y Sesiones</Link>
          <Link to="/admin/ponentes">Ponentes</Link>
          <Link to="#">Pagos y Reportes</Link>
        </nav>
      </aside>

      {/* Área Principal */}
      <div className="admin-main">
        {/* Barra Superior (Header) */}
        <header className="admin-header">
          <h2 style={{ color: 'var(--frosted-blue)', margin: 0 }}>{titulo}</h2>
          
          {/* Aquí agregamos el botón junto al texto de Admin */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ color: 'var(--frosted-gray)', fontWeight: 'bold' }}>Admin</span>
            
            <button 
              onClick={manejarCerrarSesion}
              style={{ 
                backgroundColor: '#ff4d4d', 
                color: 'white', 
                border: 'none', 
                padding: '6px 12px', 
                borderRadius: '5px', 
                cursor: 'pointer', 
                fontWeight: 'bold',
                fontSize: '14px',
                transition: 'background-color 0.3s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#cc0000'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#ff4d4d'}
            >
              Cerrar Sesión
            </button>
          </div>
        </header>

        {/* Aquí adentro se inyecta tu Dashboard o las Tablas */}
        <main className="admin-contenido">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;