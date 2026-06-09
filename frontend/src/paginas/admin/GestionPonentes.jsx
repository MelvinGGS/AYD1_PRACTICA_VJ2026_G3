import React, { useState } from 'react';
import AdminLayout from '../../componentes/AdminLayout.jsx';

const GestionPonentes = () => {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [ponenteEditando, setPonenteEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [ponenteEliminar, setPonenteEliminar] = useState(null);

  const ponentes = [
    { id: 1, nombre: 'Dra. Elena Gómez', correo: 'elena.gomez@tech.com', especialidad: 'Ciberseguridad', institucion: 'Tech Security Corp', biografia: 'Experta en seguridad en la nube con 10 años de experiencia.', redes: 'linkedin.com/in/elenagomez', estado: 'Confirmado' },
    { id: 2, nombre: 'Ing. Marcos Ruiz', correo: 'marcos.r@dev.com', especialidad: 'Inteligencia Artificial', institucion: 'Investigación Independiente', biografia: 'Investigador principal en algoritmos de machine learning.', redes: 'github.com/marcosruiz', estado: 'Pendiente' }
  ];

  const ponentesFiltrados = ponentes.filter(ponente => 
    ponente.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    ponente.especialidad.toLowerCase().includes(busqueda.toLowerCase())
  );

  const abrirModal = (ponente = null) => {
    setPonenteEditando(ponente);
    setModalAbierto(true);
  };
  
  const cerrarModal = () => {
    setPonenteEditando(null);
    setModalAbierto(false);
  };

  const guardarPonente = (e) => {
    e.preventDefault();
    setMensaje("Ponente guardado exitosamente");
    cerrarModal();
  };

  const confirmarEliminar = (ponente) => {
    setPonenteEliminar(ponente);
    setModalEliminar(true);
  };

  const eliminarPonente = () => {
    // Aca iria la logica de eliminacion
    setMensaje("Ponente desactivado exitosamente");
    setModalEliminar(false);
    setPonenteEliminar(null);
  };

  return (
    <AdminLayout titulo="Gestión de Ponentes">
      <div style={{ backgroundColor: 'var(--frosted-white)', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--frosted-blue)', margin: 0 }}>Lista de Ponentes</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            
            <input 
              type="text" 
              placeholder="Buscar ponente o tema..." 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ padding: '8px 15px', borderRadius: '5px', border: '1px solid var(--frosted-gray)', outline: 'none', width: '250px' }} 
            />
            
            <button onClick={() => abrirModal(null)} style={{ backgroundColor: 'var(--frosted-blue)', color: 'var(--frosted-white)', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              + Nuevo Ponente
            </button>
          </div>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--frosted-light)', color: 'var(--text-dark)', textAlign: 'left' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Nombre</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Especialidad</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Correo</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Estado</th>
              <th style={{ padding: '12px', borderBottom: '2px solid var(--frosted-gray)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ponentesFiltrados.map(ponente => (
              <tr key={ponente.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>{ponente.nombre}</td>
                <td style={{ padding: '12px' }}>{ponente.especialidad}</td>
                <td style={{ padding: '12px' }}>{ponente.correo}</td>
                <td style={{ padding: '12px' }}>
                    <span style={{ 
                        backgroundColor: ponente.estado === 'Confirmado' ? '#d4edda' : '#e2e3e5', 
                        color: ponente.estado === 'Confirmado' ? '#155724' : '#383d41', 
                        padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' 
                    }}>
                        {ponente.estado}
                    </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <button onClick={() => abrirModal(ponente)} style={{ marginRight: '10px', padding: '5px 10px', cursor: 'pointer', backgroundColor: 'var(--frosted-gray)', border: 'none', color: 'white', borderRadius: '3px' }}>Editar</button>
                  <button onClick={() => confirmarEliminar(ponente)} style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#E36A6A', border: 'none', color: 'white', borderRadius: '3px' }}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal para Crear/Editar Ponente */}
      {modalAbierto && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '550px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ color: 'var(--frosted-blue)', marginBottom: '20px', borderBottom: '2px solid var(--frosted-light)', paddingBottom: '10px' }}>
              {ponenteEditando ? 'Editar Ponente' : 'Registrar Nuevo Ponente'}
            </h3>
            
            <form onSubmit={guardarPonente} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre completo *</label>
                  <input type="text" required defaultValue={ponenteEditando ? ponenteEditando.nombre : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Especialidad / Temática *</label>
                  <input type="text" required defaultValue={ponenteEditando ? ponenteEditando.especialidad : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Correo electrónico *</label>
                  <input type="email" required defaultValue={ponenteEditando ? ponenteEditando.correo : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  {/* Campo Opcional */}
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Organización / Institución</label>
                  <input type="text" defaultValue={ponenteEditando ? ponenteEditando.institucion : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
                </div>
              </div>
              
              <div>
                {/* Ahora Biografía es obligatoria */}
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Biografía profesional *</label>
                <textarea required rows="4" defaultValue={ponenteEditando ? ponenteEditando.biografia : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)', resize: 'vertical' }}></textarea>
              </div>

              <div>
                {/* Campo Opcional */}
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Redes sociales o sitio web</label>
                <input type="text" placeholder="Ej. linkedin.com/in/usuario" defaultValue={ponenteEditando ? ponenteEditando.redes : ''} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--frosted-gray)' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fotografía {!ponenteEditando && '*'}</label>
                <input type="file" required={!ponenteEditando} accept="image/*" style={{ width: '100%', padding: '8px' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" onClick={cerrarModal} style={{ padding: '10px 15px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                <button type="submit" style={{ padding: '10px 15px', backgroundColor: 'var(--frosted-blue)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Guardar</button>
              </div>
            </form>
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

      {/* MODAL DE CONFIRMACION PARA ELIMINAR */}
      {modalEliminar && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: 'var(--frosted-white)', padding: '30px', borderRadius: '8px', width: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <h3 style={{ color: '#E36A6A', marginBottom: '15px' }}>Eliminar Ponente</h3>
            <p style={{ color: '#333', marginBottom: '25px' }}>
              ¿Estás seguro de que deseas eliminar al ponente <strong>{ponenteEliminar?.nombre}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button onClick={() => { setModalEliminar(false); setPonenteEliminar(null); }} style={{ padding: '10px 20px', backgroundColor: 'var(--frosted-gray)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancelar
              </button>
              <button onClick={eliminarPonente} style={{ padding: '10px 20px', backgroundColor: '#E36A6A', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default GestionPonentes;