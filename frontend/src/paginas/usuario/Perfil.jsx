import React, { useState } from 'react';
import UsuarioLayout from '../../componentes/UsuarioLayout.jsx';

const Perfil = () => {
  const [editando, setEditando] = useState(false);
  const [cambiarPassword, setCambiarPassword] = useState(false);
  const [modalTarjeta, setModalTarjeta] = useState(false);
  const [tarjetaEditando, setTarjetaEditando] = useState(null);

  // Datos de prueba del usuario
  const [usuario, setUsuario] = useState({
    nombre: 'Juan Perez',
    correo: 'juan@ejemplo.com',
    telefono: '45879632',
    organizacion: 'USAC',
    cargo: 'Estudiante',
    pais: 'Guatemala',
    fotografia: ''
  });

  // Datos de prueba de tarjetas
  const [tarjetas, setTarjetas] = useState([
    { id: 1, ultimos4: '4532', tipo: 'Debito', titular: 'Juan Perez', expiracion: '12/2028' },
    { id: 2, ultimos4: '7891', tipo: 'Credito', titular: 'Juan Perez', expiracion: '06/2027' }
  ]);

  // Modal de confirmacion para eliminar tarjeta
  const [modalEliminar, setModalEliminar] = useState(false);
  const [tarjetaEliminar, setTarjetaEliminar] = useState(null);

  const guardarPerfil = (e) => {
    e.preventDefault();
    alert('Perfil actualizado exitosamente');
    setEditando(false);
  };

  const guardarPassword = (e) => {
    e.preventDefault();
    alert('Contrasena actualizada exitosamente');
    setCambiarPassword(false);
  };

  const abrirModalTarjeta = (tarjeta = null) => {
    setTarjetaEditando(tarjeta);
    setModalTarjeta(true);
  };

  const cerrarModalTarjeta = () => {
    setTarjetaEditando(null);
    setModalTarjeta(false);
  };

  const guardarTarjeta = (e) => {
    e.preventDefault();
    alert('Tarjeta guardada exitosamente');
    cerrarModalTarjeta();
  };

  const confirmarEliminarTarjeta = (tarjeta) => {
    setTarjetaEliminar(tarjeta);
    setModalEliminar(true);
  };

  const eliminarTarjeta = () => {
    setTarjetas(tarjetas.filter(t => t.id !== tarjetaEliminar.id));
    setModalEliminar(false);
    setTarjetaEliminar(null);
  };

  return (
    <UsuarioLayout titulo="Mi Perfil">
      {/* Seccion de informacion del perfil */}
      <div style={{ backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--color-primario)', margin: 0 }}>Informacion Personal</h3>
          {!editando && (
            <button onClick={() => setEditando(true)} style={{ backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              Editar Perfil
            </button>
          )}
        </div>

        <form onSubmit={guardarPerfil} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo</label>
              <input type="text" value={usuario.nombre} disabled={!editando} onChange={(e) => setUsuario({...usuario, nombre: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: editando ? 'white' : '#f5f5f5' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electronico</label>
              <input type="email" value={usuario.correo} disabled style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: '#f5f5f5' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Telefono</label>
              <input type="tel" value={usuario.telefono} disabled={!editando} onChange={(e) => setUsuario({...usuario, telefono: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: editando ? 'white' : '#f5f5f5' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Pais de residencia</label>
              <input type="text" value={usuario.pais} disabled={!editando} onChange={(e) => setUsuario({...usuario, pais: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: editando ? 'white' : '#f5f5f5' }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organizacion o institucion</label>
              <input type="text" value={usuario.organizacion} disabled={!editando} onChange={(e) => setUsuario({...usuario, organizacion: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: editando ? 'white' : '#f5f5f5' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cargo o puesto</label>
              <input type="text" value={usuario.cargo} disabled={!editando} onChange={(e) => setUsuario({...usuario, cargo: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)', backgroundColor: editando ? 'white' : '#f5f5f5' }} />
            </div>
          </div>

          {editando && (
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fotografia de perfil</label>
              <input type="file" accept="image/*" style={{ width: '100%', padding: '8px' }} />
            </div>
          )}

          {editando && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <button type="button" onClick={() => setEditando(false)} style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Guardar Cambios
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Seccion de cambio de contrasena */}
      <div style={{ backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--color-primario)', margin: 0 }}>Cambiar Contrasena</h3>
          {!cambiarPassword && (
            <button onClick={() => setCambiarPassword(true)} style={{ backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              Cambiar
            </button>
          )}
        </div>

        {cambiarPassword && (
          <form onSubmit={guardarPassword} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Contrasena actual *</label>
              <input type="password" required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
            </div>
            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nueva contrasena *</label>
                <input type="password" required minLength="8" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Confirmar nueva contrasena *</label>
                <input type="password" required minLength="8" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setCambiarPassword(false)} style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Actualizar Contrasena
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Seccion de tarjetas de pago */}
      <div style={{ backgroundColor: 'var(--color-blanco)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--color-primario)', margin: 0 }}>Mis Tarjetas de Pago</h3>
          <button onClick={() => abrirModalTarjeta(null)} style={{ backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            + Agregar Tarjeta
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-fondo)', color: '#333', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Tipo</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Ultimos 4 Digitos</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Titular</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Vencimiento</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--color-secundario)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {tarjetas.map(tarjeta => (
              <tr key={tarjeta.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px' }}>
                  <span style={{ backgroundColor: tarjeta.tipo === 'Credito' ? '#d4edda' : '#cce5ff', color: tarjeta.tipo === 'Credito' ? '#155724' : '#004085', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                    {tarjeta.tipo}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>**** **** **** {tarjeta.ultimos4}</td>
                <td style={{ padding: '12px' }}>{tarjeta.titular}</td>
                <td style={{ padding: '12px' }}>{tarjeta.expiracion}</td>
                <td style={{ padding: '12px' }}>
                  <button onClick={() => abrirModalTarjeta(tarjeta)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--color-secundario)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                  <button onClick={() => confirmarEliminarTarjeta(tarjeta)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#ff4d4d', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                </td>
              </tr>
            ))}
            {tarjetas.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: 'var(--color-secundario)' }}>No tienes tarjetas registradas</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal para agregar/editar tarjeta */}
      {modalTarjeta && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--color-blanco)', padding: '30px', borderRadius: '8px', width: '450px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            <h3 style={{ color: 'var(--color-primario)', marginBottom: '20px', borderBottom: '2px solid var(--color-fondo)', paddingBottom: '10px' }}>
              {tarjetaEditando ? 'Editar Tarjeta' : 'Agregar Nueva Tarjeta'}
            </h3>

            <form onSubmit={guardarTarjeta} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tipo de tarjeta *</label>
                <select required defaultValue={tarjetaEditando ? tarjetaEditando.tipo : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }}>
                  <option value="">Seleccionar tipo</option>
                  <option value="Debito">Debito</option>
                  <option value="Credito">Credito</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Numero de tarjeta *</label>
                <input type="text" required placeholder="1234 5678 9012 3456" maxLength="19" defaultValue={tarjetaEditando ? '**** **** **** ' + tarjetaEditando.ultimos4 : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre del titular *</label>
                <input type="text" required defaultValue={tarjetaEditando ? tarjetaEditando.titular : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de vencimiento *</label>
                <input type="text" required placeholder="MM/AAAA" maxLength="7" defaultValue={tarjetaEditando ? tarjetaEditando.expiracion : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--color-secundario)' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={cerrarModalTarjeta} style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancelar
                </button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--color-primario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmacion para eliminar tarjeta */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--color-blanco)', padding: '30px', borderRadius: '8px', width: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#ff4d4d', marginBottom: '15px' }}>Eliminar Tarjeta</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              Estas seguro de que deseas eliminar la tarjeta terminada en <strong>{tarjetaEliminar?.ultimos4}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => { setModalEliminar(false); setTarjetaEliminar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--color-secundario)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarTarjeta} style={{ padding: '10px 20px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </UsuarioLayout>
  );
};

export default Perfil;
