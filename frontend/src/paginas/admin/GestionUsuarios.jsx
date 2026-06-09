import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const GestionUsuarios = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(null);

  // Modal de confirmacion para eliminar
  const [modalEliminar, setModalEliminar] = useState(false);
  const [usuarioEliminar, setUsuarioEliminar] = useState(null);

  const [usuarios, setUsuarios] = useState([
    { id: 1, nombre: 'Juan Perez', correo: 'juan@ejemplo.com', telefono: '45879632', institucion: 'USAC', pais: 'Guatemala', rol: 'Asistente', cargo: 'Estudiante' },
    { id: 2, nombre: 'Ana Lopez', correo: 'ana@ejemplo.com', telefono: '54127896', institucion: 'Empresa Privada', pais: 'Guatemala', rol: 'Administrador', cargo: 'Gerente' }
  ]);

  // Logica del buscador
  const usuariosFiltrados = usuarios.filter(user => 
    user.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const abrirModal = (usuario = null) => {
    setUsuarioEditando(usuario);
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setUsuarioEditando(null);
    setModalAbierto(false);
  };

  const guardarUsuario = (e) => {
    e.preventDefault();
    setMensaje("Usuario guardado exitosamente");
    cerrarModal();
  };

  const confirmarEliminar = (usuario) => {
    setUsuarioEliminar(usuario);
    setModalEliminar(true);
  };

  const eliminarUsuario = () => {
    setUsuarios(usuarios.filter(u => u.id !== usuarioEliminar.id));
    setModalEliminar(false);
    setUsuarioEliminar(null);
  };

  return (
    <AdminLayout titulo="Gestion de Usuarios">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Registros</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            
            {/* Buscador de usuarios */}
            <input 
              type="text" 
              placeholder="Buscar usuario..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--frosted-gray)', outline: 'none' }} 
            />
            
            <button onClick={() => abrirModal(null)} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              + Nuevo Usuario
            </button>
          </div>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Correo</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Institucion</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Pais</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Rol</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>

            {usuariosFiltrados.map(user => (
              <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>{user.nombre}</td>
                <td style={{ padding: '12px' }}>{user.correo}</td>
                <td style={{ padding: '12px' }}>{user.institucion}</td>
                <td style={{ padding: '12px' }}>{user.pais}</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ backgroundColor: user.rol === 'Administrador' ? '#cce5ff' : '#d4edda', color: user.rol === 'Administrador' ? '#004085' : '#155724', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                    {user.rol}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <button onClick={() => abrirModal(user)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                  <button onClick={() => confirmarEliminar(user)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#E36A6A', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>

      {/* MODAL CREAR/EDITAR USUARIO */}
      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {usuarioEditando ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
            </h3>

            <form onSubmit={guardarUsuario} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo *</label>
                <input type="text" required defaultValue={usuarioEditando ? usuarioEditando.nombre : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electronico *</label>
                <input type="email" required defaultValue={usuarioEditando ? usuarioEditando.correo : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              {!usuarioEditando && (
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contrasena *</label>
                  <input type="password" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Telefono *</label>
                  <input type="tel" required defaultValue={usuarioEditando ? usuarioEditando.telefono : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Pais de residencia *</label>
                  <input type="text" required defaultValue={usuarioEditando ? usuarioEditando.pais : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organizacion o institucion *</label>
                <input type="text" required defaultValue={usuarioEditando ? usuarioEditando.institucion : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cargo o puesto</label>
                  <input type="text" defaultValue={usuarioEditando ? usuarioEditando.cargo : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rol *</label>
                  <select required defaultValue={usuarioEditando ? usuarioEditando.rol : 'Asistente'} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }}>
                    <option value="Asistente">Asistente</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fotografia de perfil {!usuarioEditando && '*'}</label>
                <input type="file" required={!usuarioEditando} accept="image/*" style={{ width: '100%', padding: '8px' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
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

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Usuario</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              Estas seguro de que deseas eliminar al usuario <strong>{usuarioEliminar?.nombre}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => { setModalEliminar(false); setUsuarioEliminar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarUsuario} style={{ padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE MENSAJE SIMPLE */}
      {mensaje && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px 30px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center', minWidth: '300px' }}>
            <h3 style={{ color: 'var(--frosted-blue)', margin: '0 0 15px 0' }}>Exito</h3>
            <p style={{ color: 'var(--text-dark)', margin: '0 0 20px 0' }}>{mensaje}</p>
            <button onClick={() => setMensaje(null)} style={{ padding: '8px 20px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Entendido</button>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default GestionUsuarios;