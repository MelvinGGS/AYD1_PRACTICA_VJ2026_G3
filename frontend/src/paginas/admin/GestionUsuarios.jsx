import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const GestionUsuarios = () => {
  const [modalAbierto, setModalAbierto] = useState(false);

  const usuarios = [
    { id: 1, nombre: 'Juan Pérez', correo: 'juan@ejemplo.com', telefono: '45879632', institucion: 'USAC', pais: 'Guatemala', rol: 'Asistente' },
    { id: 2, nombre: 'Ana López', correo: 'ana@ejemplo.com', telefono: '54127896', institucion: 'Empresa Privada', pais: 'Guatemala', rol: 'Administrador' }
  ];

  const abrirModal = () => setModalAbierto(true);
  
  const cerrarModal = () => {
    setModalAbierto(false);
  };

  const guardarUsuario = (e) => {
    e.preventDefault(); // Evita que la página se recargue
    alert("¡Aquí enviaremos los datos al backend de Go!");
    cerrarModal();
  };

  return (
    <AdminLayout titulo="Gestión de Usuarios">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Registros</h3>
          {/* botón para el modal */}
          <button onClick={abrirModal} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Nuevo Usuario
          </button>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Correo</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Institución</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>País</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(user => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{user.nombre}</td>
                <td style={{ padding: '12px' }}>{user.correo}</td>
                <td style={{ padding: '12px' }}>{user.institucion}</td>
                <td style={{ padding: '12px' }}>{user.pais}</td>
                <td style={{ padding: '12px' }}>
                  <button style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                  <button onClick={() => window.confirm('¿Estás seguro de que deseas eliminar este usuario?')} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#ff4d4d', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>

      {/* MODAL EMERGENTE */}
      {modalAbierto && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fondo oscuro semitransparente
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', 
            width: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              Registrar Nuevo Usuario
            </h3>

            <form onSubmit={guardarUsuario} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo *</label>
                <input type="text" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electrónico *</label>
                <input type="email" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contraseña *</label>
                <input type="password" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Teléfono *</label>
                  <input type="tel" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>País de residencia *</label>
                  <input type="text" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organización o institución *</label>
                <input type="text" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cargo o puesto</label>
                <input type="text" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fotografía de perfil *</label>
                <input type="file" required accept="image/*" style={{ width: '100%', padding: '8px' }} />
              </div>

              {/* BOTONES DEL MODAL */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancelar
                </button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Guardar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default GestionUsuarios;