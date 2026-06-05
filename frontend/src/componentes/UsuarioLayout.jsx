import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../estilos/usuarioLayout.css';

const UsuarioLayout = ({ children, titulo }) => {
  const navigate = useNavigate();

  const manejarCerrarSesion = () => {
    // Mas adelante, aqui se borraran los tokens de seguridad
    navigate('/');
  };

  return (
    <div className="usuario-contenedor">
      {/* Menu Lateral (Sidebar) */}
      <aside className="usuario-sidebar">
        <div className="usuario-sidebar-header">EVENTCORE</div>
        <nav className="usuario-nav">
          <Link to="/explorar-eventos">Explorar Eventos</Link>
          <Link to="/mis-eventos">Mis Eventos</Link>
          <Link to="/perfil">Mi Perfil</Link>
        </nav>
      </aside>

      {/* Area Principal */}
      <div className="usuario-main">
        {/* Barra Superior (Header) */}
        <header className="usuario-header">
          <h2 style={{ color: 'var(--color-primario)', margin: 0 }}>{titulo}</h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ color: 'var(--color-secundario)', fontWeight: 'bold' }}>Usuario</span>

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
              Cerrar Sesion
            </button>
          </div>
        </header>

        {/* Contenido principal */}
        <main className="usuario-contenido">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UsuarioLayout;
